// Local preview:  node tools/serve.mjs   then open http://localhost:4173
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), port = +process.env.PORT || 4173;
const T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp4: 'video/mp4', csv: 'text/csv; charset=utf-8', xml: 'application/xml' };
http.createServer((q, r) => {
  let f = path.normalize(path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(root)) { r.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  let code = 200; if (!fs.existsSync(f)) { f = path.join(root, '404.html'); code = 404; if (!fs.existsSync(f)) { r.writeHead(404).end(); return; } }
  const size = fs.statSync(f).size, h = { 'Content-Type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || '');
  if (m && code === 200) { const a = m[1] ? +m[1] : 0, b = Math.min(m[2] ? +m[2] : size - 1, size - 1); r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  else { r.writeHead(code, { ...h, 'Content-Length': size }); fs.createReadStream(f).pipe(r); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
