// Local preview of dist/ at http://localhost:4173
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.zip': 'application/zip' }
const port = Number(process.env.PORT ?? 4173)
createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  try { const b = await readFile(join('dist', p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': T[extname(p)] ?? T['.html'] }).end(b) }
  catch { r.writeHead(404).end('Not found') }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`))
