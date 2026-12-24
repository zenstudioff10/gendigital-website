// Turns the files in /data into plain HTML pages. Run:  node tools/build.mjs
// No packages needed. The published site never needs Node.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, site, articles } from './lib.mjs';

const pages = path.join(root, 'tools/pages');
let n = 0;
for (const f of fs.readdirSync(pages).filter(f => f.endsWith('.mjs')).sort()) { const m = await import(pathToFileURL(path.join(pages, f)).href); await m.default(); n++; }
const urls = fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== '404.html').concat(articles.map(a => `learn/${a.slug}.html`));
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${site.url}/${u === 'index.html' ? '' : u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${urls.length + 1} pages.`);
