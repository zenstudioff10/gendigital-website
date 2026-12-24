import fs from 'node:fs';
import path from 'node:path';
import { page, btn, root } from '../lib.mjs';
export default () => {
  const file = page({ file: '404.html', active: '', scripts: [], title: 'Page not found | GenDigital Academy', desc: 'This page is offline.',
    body: `<section class="top lost" data-light="0.6,-0.5,-0.15,0.95"><div class="wrap"><h1 data-tone-text>This page is <em>offline</em></h1><p class="lead">The address may have changed when we built the new site.</p><p>${btn('index.html', 'Go home')}</p></div></section>` });
  // This page can be shown at any address, so its links start from the site's root: "/" on a domain, "/repo-name/" on github.io.
  const out = path.join(root, file);
  const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('404: not found: ' + a); return s.replace(a, b); };
  let html = fs.readFileSync(out, 'utf8');
  html = swap(html, '<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="/">\n<script>if(/\\.github\\.io$/.test(location.hostname))document.querySelector('base').href='/'+location.pathname.split('/')[1]+'/'</script>`);
  html = swap(html, '<a class="skip" href="#main">', `<a class="skip" href="#main" onclick="var m=document.getElementById('main');m.tabIndex=-1;m.focus();return false">`);
  fs.writeFileSync(out, html);
};
