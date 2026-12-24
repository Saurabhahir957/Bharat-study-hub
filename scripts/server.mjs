import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { headers } from './headers.mjs'
const types = {
  '.json': 'application/json; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
}
const root = resolve('dist')
createServer((req, res) => {
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405)
    res.end()
    return
  }
  let path
  try {
    path = new URL(req.url, 'http://localhost').pathname
  } catch {
    res.writeHead(400)
    res.end()
    return
  }
  let file = resolve(root, '.' + path)
  if (!file.startsWith(root + '/') && file !== root) {
    res.writeHead(400)
    res.end()
    return
  }
  if (!extname(file)) file += '/index.html'
  if (!types[extname(file)] || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
    file = root + '/404.html'
    res.statusCode = 404
  }
  res.setHeader('Content-Type', types[extname(file)])
  res.setHeader(
    'Cache-Control',
    path.startsWith('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache',
  )
  if (req.method === 'HEAD') res.end()
  else
    createReadStream(file)
      .on('error', () => res.destroy())
      .pipe(res)
}).listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('Serving dist'))
