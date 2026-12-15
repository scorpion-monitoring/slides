// Opens the built site in a browser, served like GitHub Pages. Run `pnpm build` first with the same SITE_BASE.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-chromium'
import { loadValidDecks } from '../scripts/lib/decks.mjs'
import { createPagesServer } from '../scripts/lib/pages-server.mjs'
import { DIST, siteBase } from '../scripts/lib/site.mjs'

const base = siteBase()
const { decks } = await loadValidDecks()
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
