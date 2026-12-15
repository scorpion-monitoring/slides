// Vite plugin: provides the decks and shared slides as `virtual:decks`, and in development starts the Slidev server
// of a deck the first time its link is opened and serves the previews of the shared slides.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { loadValidDecks } from '../scripts/lib/decks.mjs'
import { previewImages } from '../scripts/lib/previews.mjs'
import { ROOT, siteRepository } from '../scripts/lib/site.mjs'

const ID = 'virtual:decks'
const RESOLVED = `\0${ID}`

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    server.listen(0, () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

async function startDeck(id, children) {
  const port = await freePort()
  const url = `http://localhost:${port}/`
  const child = spawn(
    path.join(ROOT, 'node_modules/.bin/slidev'),
    [`decks/${id}/slides.md`, '--port', String(port)],
    { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] },
  )
  children.add(child)
  let exited = false
  child.once('error', () => (exited = true))
  child.once('exit', () => (exited = true))
  for (let i = 0; i < 120 && !exited; i++) {
    if (await fetch(url).then((r) => r.ok, () => false)) return { url, child }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  child.kill()
  throw new Error(`The Slidev server of ${id} did not start`)
}

export function deckIndex() {
  let base = '/'
  return {
    name: 'scorpion-deck-index',
    configResolved(config) {
      base = config.base
    },
    resolveId(id) {
      if (id === ID) return RESOLVED
    },
    async load(id) {
      if (id !== RESOLVED) return
      const { decks, facets, sharedSlides } = await loadValidDecks()
      const values = { decks, facetLabels: facets, sharedSlides, repository: siteRepository() }
      return Object.entries(values)
        .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)}`)
        .join('\n')
    },
    configureServer(server) {
      const sources = [path.join(ROOT, 'decks'), path.join(ROOT, 'slides'), path.join(ROOT, 'facets.yaml')]
      server.watcher.add(sources)
      server.watcher.on('all', (_event, file) => {
        if (!sources.some((source) => file === source || file.startsWith(source + path.sep))) return
        const module = server.moduleGraph.getModuleById(RESOLVED)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      })

      const children = new Set()
      const running = new Map()
      const stop = () => children.forEach((child) => child.kill())
      server.httpServer?.once('close', stop)
      process.once('exit', stop)

      server.middlewares.use(async (request, response, next) => {
        const { pathname } = new URL(request.originalUrl ?? request.url, 'http://localhost')
        const previews = `${base}create/previews/`
        if (pathname.startsWith(previews)) {
          try {
            const dir = await previewImages((await loadValidDecks()).sharedSlides)
            const file = path.join(dir, decodeURIComponent(pathname.slice(previews.length)))
            if (!file.startsWith(dir + path.sep) || !fs.existsSync(file)) return response.writeHead(404).end()
            response.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'no-cache' })
            response.end(fs.readFileSync(file))
          } catch (error) {
            // The page works without the images, so do not cover it with an error.
            server.config.logger.warnOnce(error.message)
            response.writeHead(500).end()
          }
          return
        }
        const id = pathname.startsWith(base) && pathname.slice(base.length).match(/^([a-z0-9-]+)\/$/)?.[1]
        if (!id) return next()
        try {
          if (!(await loadValidDecks()).decks.some((deck) => deck.id === id)) return next()
          if (!running.has(id)) {
            const starting = startDeck(id, children)
            running.set(id, starting)
            starting.then(
              ({ child }) => child.once('exit', () => running.delete(id)),
              () => running.delete(id),
            )
          }
          response.writeHead(302, { location: (await running.get(id)).url }).end()
        } catch (error) {
          next(error)
        }
      })
    },
  }
}
