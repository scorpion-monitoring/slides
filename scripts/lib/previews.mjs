// Renders an image of every shared slide for the "Create a deck" page: builds one deck that imports all of
// them and takes pictures of its print page. `slidev export` would be shorter, but it uses a development
// server and sometimes exported an error message instead of a slide.
// The result is kept in .previews/<hash>/ until a slide, the theme or a dependency changes.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { createPagesServer } from './pages-server.mjs'
import { ROOT } from './site.mjs'

const CACHE = path.join(ROOT, '.previews')
const SOURCES = ['slides', 'theme', 'branding', 'pnpm-lock.yaml', 'scripts/lib/previews.mjs']

const filesIn = (file) =>
  fs.statSync(file).isDirectory()
    ? fs.readdirSync(file).sort().flatMap((name) => filesIn(path.join(file, name)))
    : [file]

function sourceHash() {
  const hash = createHash('sha256')
  for (const file of SOURCES.flatMap((source) => filesIn(path.join(ROOT, source))))
    hash.update(`${path.relative(ROOT, file)}\0`).update(fs.readFileSync(file)).update('\0')
  return hash.digest('hex').slice(0, 16)
}

/** Takes a picture of every slide of a built deck. `fileOf(index)` says where it goes. */
async function takePictures(dist, count, fileOf) {
  // Loaded late: the development server works without it.
  const { chromium } = await import('playwright-chromium')
  const server = createPagesServer(dist, '/')
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  let browser
  try {
    browser = await chromium.launch()
    const page = await browser.newPage({ viewport: { width: 980, height: 552 }, colorScheme: 'light' })
    const failed = []
    page.on('requestfailed', (request) => failed.push(request.url()))
    page.on('response', (response) => response.status() >= 400 && failed.push(response.url()))
    await page.goto(`http://127.0.0.1:${server.address().port}/?print=true#/print`)

    // The signs Slidev's own exporter waits for.
    const slides = page.locator('.print-slide-container')
    await slides.first().waitFor()
    await page.waitForFunction(
      () => !document.querySelector('.slidev-slide-loading, [data-slidev-export-pending]'),
    )
    for (const element of await page.locator('[data-waitfor]').all()) {
      const selector = await element.getAttribute('data-waitfor')
      if (selector) await element.locator(selector).first().waitFor()
    }
    await page.waitForLoadState('networkidle')

    if (failed.length) throw new Error(`Could not load ${failed.join(', ')}`)
    const broken = slides.filter({ hasText: /Failed to fetch this slide|An error occurred on this slide/ })
    if (await broken.count()) throw new Error(`Slidev could not show ${await broken.count()} shared slide(s)`)
    if ((await slides.count()) !== count)
      throw new Error(`The preview deck has ${await slides.count()} slides instead of ${count}`)
    for (let index = 0; index < count; index++) {
      fs.mkdirSync(path.dirname(fileOf(index)), { recursive: true })
      await slides.nth(index).screenshot({ path: fileOf(index) })
    }
  } finally {
    await browser?.close()
    server.close()
  }
}

async function render(sharedSlides, target) {
  // Below .previews/, so that the relative paths work; a name of its own, because a build and the
  // development server may render at the same time.
  const work = `${target}-${process.pid}`
  const dist = path.join(work, 'dist')
  const images = path.join(work, 'images')
  fs.mkdirSync(work, { recursive: true })
  try {
    const imports = sharedSlides.map((slide) => `\n---\nsrc: ../../slides/${slide.path}\n---\n`)
    // `download: auto` includes the print page in the build.
    const headmatter = 'theme: ../../theme\ndownload: auto'
    fs.writeFileSync(path.join(work, 'slides.md'), `---\n${headmatter}\n---\n\n# Previews\n${imports.join('')}`)
    // The slide number would count the slides of this deck.
    fs.writeFileSync(path.join(work, 'style.css'), '.scorpion-footer span { visibility: hidden; }\n')
    await promisify(execFile)(
      path.join(ROOT, 'node_modules/.bin/slidev'),
      ['build', path.join(work, 'slides.md'), '--out', dist, '--base', '/', '--router-mode', 'hash'],
      { cwd: ROOT, maxBuffer: 2 ** 26 },
    )
    const names = sharedSlides.flatMap((slide) =>
      slide.titles.map((_, index) => `${slide.path.replace(/\.md$/, '')}-${index + 1}.png`),
    )
    // The first slide is the preview deck's own.
    await takePictures(dist, names.length + 1, (index) => path.join(images, names[index - 1] ?? '../own.png'))
    if (!fs.existsSync(target)) fs.renameSync(images, target)
  } finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}

const running = new Map()

/** Returns the folder with the images, `<path without .md>-<n>.png`. Renders them if they are outdated. */
export async function previewImages(sharedSlides) {
  const hash = sourceHash()
  const target = path.join(CACHE, hash)
  if (fs.existsSync(target)) return target
  // A failed attempt is remembered too: the page asks for many images at once.
  if (!running.has(hash)) running.set(hash, render(sharedSlides, target))
  try {
    await running.get(hash)
  } catch (error) {
    throw new Error(`Cannot render the slide previews. ${error.message}`, { cause: error })
  }
  for (const name of fs.readdirSync(CACHE))
    if (/^[0-9a-f]{16}$/.test(name) && name !== hash) fs.rmSync(path.join(CACHE, name), { recursive: true, force: true })
  return target
}
