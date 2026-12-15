// A static server that behaves like GitHub Pages: no fallback to index.html, and only the 404.html at
// the site root is used. `vite preview` is more forgiving and would hide broken links.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false

function resolve(dir, base, url) {
  let pathname
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname)
  } catch {
    return null
  }
  if (!pathname.startsWith(base) || pathname.includes('\0')) return null
  const file = path.resolve(dir, pathname.slice(base.length))
  if (file !== dir && !file.startsWith(dir + path.sep)) return null
  if (isFile(file)) return file
  return isFile(path.join(file, 'index.html')) ? path.join(file, 'index.html') : null
}

export function createPagesServer(dir, base) {
  return http.createServer((request, response) => {
    if (base !== '/' && request.url === '/') {
      response.writeHead(302, { location: base }).end()
      return
    }
    const found = resolve(dir, base, request.url)
    const file = found ?? path.join(dir, '404.html')
    response.writeHead(found ? 200 : 404, {
      'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream',
    })
    response.end(fs.readFileSync(file))
  })
}
