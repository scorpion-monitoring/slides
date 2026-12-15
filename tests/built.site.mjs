// Opens the built site in a browser, served like GitHub Pages. Run `pnpm build` first with the same SITE_BASE.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-chromium'
import { loadDecks, loadValidDecks } from '../scripts/lib/decks.mjs'
import { createPagesServer } from '../scripts/lib/pages-server.mjs'
import { DIST, ROOT, siteBase, siteRepository } from '../scripts/lib/site.mjs'

const base = siteBase()
const { decks, sharedSlides } = await loadValidDecks()
let browser, origin, server

before(async () => {
  server = createPagesServer(DIST, base)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  origin = `http://127.0.0.1:${server.address().port}`
  browser = await chromium.launch()
})
after(async () => {
  await browser?.close()
  server?.close()
})

/** Opens a page and records script errors, failed requests and requests to other hosts. */
async function open(t, url) {
  const page = await browser.newPage()
  t.after(() => page.close())
  const faults = []
  page.on('pageerror', (error) => {
    // Slidev asks to keep the screen on, which a headless browser refuses.
    if (!error.message.includes('Wake Lock')) faults.push(error.message)
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(origin)) faults.push(`external: ${r.url()}`)
  })
  page.on('response', (r) => {
    if (r.status() >= 400 && !r.request().isNavigationRequest()) faults.push(`${r.status()} ${r.url()}`)
  })
  await page.goto(origin + base + url)
  return { page, faults }
}

test('the landing page lists every deck and filters', async (t) => {
  const { page, faults } = await open(t, '')
  assert.equal(await page.locator('.cards > li').count(), decks.length)
  await page.getByRole('searchbox').fill('no deck has this text')
  await page.getByText('No deck matches').waitFor()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await page.getByRole('checkbox').first().check()
  assert.match(page.url(), /\?audience=/)
  assert.deepEqual(faults, [])
})

/** Checks a deck file like `pnpm check` does, in a copy of the hub that has no other deck. */
async function checkDeck(t, id, text) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'slides-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  for (const name of ['facets.yaml', 'slides']) fs.cpSync(path.join(ROOT, name), path.join(root, name), { recursive: true })
  fs.mkdirSync(path.join(root, 'decks', id), { recursive: true })
  fs.writeFileSync(path.join(root, 'decks', id, 'slides.md'), text)
  return loadDecks(root)
}

test('a deck is put together and handed to GitHub', async (t) => {
  const { page, faults } = await open(t, '')
  const button = (name) => page.getByRole('button', { name, exact: true })
  await page.getByRole('link', { name: 'Create a deck' }).click()

  // Every shared slide has an image. A missing one is also a fault below, but only once it is visible.
  const images = await page.locator('.slide-images img').evaluateAll((all) => all.map((image) => image.src))
  assert.equal(images.length, sharedSlides.flatMap(({ titles }) => titles).length)
  for (const image of images) assert.equal((await page.request.get(image)).status(), 200, image)

  // Nothing filled in: no GitHub page, and the focus goes to what is missing.
  await button('Open on GitHub').click()
  await page.getByText('Something is still missing').waitFor()
  assert.match(await page.evaluate(() => document.activeElement.textContent), /Add at least one slide/)

  await button('Add What is Scorpion?').click()
  await button('Add Get started').click()
  await button('Add own slide').click()
  await page.keyboard.type('Our centre') // the new slide has the focus
  await page.getByLabel('Bullet points').fill('First\nSecond')
  await button('Move Our centre up').press('Enter')
  await page.keyboard.press('Enter') // the focus stays with the moved slide
  assert.equal(await page.evaluate(() => document.activeElement.ariaLabel), 'Move Our centre down')
  await page.keyboard.press('Enter')

  await page.getByLabel('Title', { exact: true }).fill('A test: deck')
  await page.getByLabel('Description').fill('For the test')
  await page.getByLabel('Date of the talk').fill('2026-12-15')
  await page.getByLabel('Author').fill('Tester')
  await page.getByLabel('Developers').check()
  await page.getByRole('checkbox', { name: 'Operations' }).check()
  await page.reload() // the draft is kept

  await page.context().route('https://github.com/**', (route) => route.fulfill({ body: 'GitHub' }))
  const popup = page.waitForEvent('popup')
  await button('Open on GitHub').click()
  const github = await popup
  await github.waitForURL('https://github.com/**')
  const url = new URL(github.url())
  assert.equal(url.origin + url.pathname, `${siteRepository()}/new/main`)
  assert.equal(url.searchParams.get('filename'), 'decks/a-test-deck/slides.md')

  const text = url.searchParams.get('value')
  const result = await checkDeck(t, 'a-test-deck', text)
  assert.deepEqual([result.problems, result.unfinished], [[], []])
  assert.equal(result.decks[0].title, 'A test: deck')
  const order = ['what-is-scorpion.md', '# Our centre', '- First\n- Second', 'get-started.md'].map((part) => text.indexOf(part))
  assert.ok(order[0] > 0)
  assert.deepEqual(order, order.toSorted((a, b) => a - b))
  assert.deepEqual(faults, [])
})

for (const { id, title } of decks)
  test(`deck ${id} opens from the landing page and by slide link`, async (t) => {
    const { page, faults } = await open(t, '')
    await page.getByRole('link', { name: title, exact: true }).click()
    await page.waitForURL(`**${base}${id}/#/1`)
    await page.locator('.slidev-layout:visible').first().waitFor()
    const icon = await page.locator('link[rel="icon"]').evaluate((link) => link.href)
    assert.match(icon, /^http.*favicon/)
    assert.equal((await page.request.get(icon)).status(), 200)
    assert.deepEqual(faults, [])

    // The link form of history routing: 404.html redirects it.
    const old = await open(t, `${id}/2?clicks=1`)
    await old.page.waitForURL(`**${base}${id}/#/2?clicks=1`)
    await old.page.locator('.slidev-page-2 .slidev-layout').waitFor()
    assert.deepEqual(old.faults, [])
  })

test('an unknown address shows the 404 page', async (t) => {
  for (const url of ['nope/', 'nope/3', 'a/b/c']) {
    const { page } = await open(t, url)
    await page.getByRole('heading', { name: 'Page not found' }).waitFor()
  }
})
