#!/usr/bin/env node
/**
 * Yalnız lokal yoxlama üçün kiçik statik fayl serveri (development köməkçisi).
 * Bu fayl saytın bir hissəsi deyil və Render build/deploy zamanı istifadə olunmur.
 *   npm run serve   →  http://localhost:3000
 * Qovluq indekslərini (index.html), uzantısız .html URL-lərini və 404-ü dəstəkləyir.
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { join, extname, normalize } from 'node:path'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const PORT = Number(process.env.PORT || 3000)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon'
}

async function isFile(p) {
  try {
    const s = await stat(p)
    return s.isFile()
  } catch {
    return false
  }
}

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
    const rel = normalize(urlPath).replace(/^(\.\.[/\\])+/, '').replace(/^\/+/, '')
    let file = join(ROOT, rel)

    if (!file.startsWith(ROOT)) {
      res.writeHead(403).end('Forbidden')
      return
    }

    // qovluq indeksi
    if (await isFile(file) === false) {
      if (await isFile(join(file, 'index.html'))) {
        file = join(file, 'index.html')
      } else if (!extname(file) && (await isFile(`${file}.html`))) {
        file = `${file}.html`
      } else if (await isFile(`${file}/index.html`)) {
        file = `${file}/index.html`
      }
    }

    if (!(await isFile(file))) {
      const notFound = join(ROOT, '404.html')
      const body = (await isFile(notFound)) ? await readFile(notFound) : '404'
      res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(body)
      return
    }

    const ext = extname(file).toLowerCase()
    const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream' }
    if (ext === '.mp4' || ext === '.jpg' || ext === '.svg') {
      headers['Cache-Control'] = 'public, max-age=86400'
    }
    const body = await readFile(file)
    res.writeHead(200, headers).end(body)
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' }).end('Server error')
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Static server: http://localhost:${PORT}  (root: public/)`)
})
