/* Servidor local mínimo: npm run serve → http://localhost:5173/ */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.txt': 'text/plain' };
createServer(async (req, res) => {
  let ruta = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[\/\])+/, '');
  if (ruta.endsWith('/') || ruta.endsWith('\')) ruta = join(ruta, 'index.html');
  try { const d = await readFile(join(process.cwd(), ruta)); res.writeHead(200, { 'Content-Type': tipos[extname(ruta)] || 'application/octet-stream' }); res.end(d); }
  catch { try { const d = await readFile('404.html'); res.writeHead(404, { 'Content-Type': tipos['.html'] }); res.end(d); } catch { res.writeHead(404); res.end(); } }
}).listen(5173, () => console.log('http://localhost:5173/'));
