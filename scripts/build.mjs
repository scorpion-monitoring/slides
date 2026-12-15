// Builds the landing page to dist/ and every deck to dist/<deck-id>/.
// SITE_BASE sets the public base path, for example SITE_BASE=/slides/ (default /).
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { loadValidDecks } from './lib/decks.mjs'
import { previewImages } from './lib/previews.mjs'
import { DIST, ROOT, siteBase } from './lib/site.mjs'

function run(...args) {
  const { status } = spawnSync('pnpm', ['exec', ...args], { cwd: ROOT, stdio: 'inherit' })
  if (status !== 0) process.exit(status ?? 1)
}

const base = siteBase()
const { decks, sharedSlides } = await loadValidDecks()

run('vite', 'build', 'app') // first: it empties dist/
console.log('\nRendering the previews of the shared slides')
fs.cpSync(await previewImages(sharedSlides), path.join(DIST, 'create/previews'), { recursive: true })
for (const { id } of decks) {
  console.log(`\nBuilding deck ${id}`)
  // One build per deck, an absolute --out and hash routing are all needed; see CLAUDE.md.
  run(
    'slidev', 'build', `decks/${id}/slides.md`,
    '--out', path.join(DIST, id),
    '--base', `${base}${id}/`,
    '--router-mode', 'hash',
  )
}
console.log(`\nBuilt ${decks.length} deck(s) for base ${base}`)
