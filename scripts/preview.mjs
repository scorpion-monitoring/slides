// Serves dist/ like GitHub Pages does. Use the same SITE_BASE as for the build.
import fs from 'node:fs'
import path from 'node:path'
import { createPagesServer } from './lib/pages-server.mjs'
import { DIST, siteBase } from './lib/site.mjs'

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/ is empty. Run `pnpm build` first.')
  process.exit(1)
}
const base = siteBase()
const port = Number(process.env.PORT ?? 4173)
createPagesServer(DIST, base).listen(port, '127.0.0.1', () =>
  console.log(`http://localhost:${port}${base}`),
)
