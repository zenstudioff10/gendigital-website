// Shared pieces for every page: data, icons, images, header and footer.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
export const site = read('site.json'), projects = read('projects.json'), team = read('team.json'), videos = read('videos.json'), articles = read('articles.json'), branches = read('branches.json'), teamLight = read('team-light.json');
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const icon = (n, c = '') => fs.readFileSync(path.join(root, 'assets/icons', n + '.svg'), 'utf8').replace('<svg', `<svg class="i ${c}" aria-hidden="true" focusable="false"`).replace(/<\?xml.*?\?>/, '');
export const num = n => n.toLocaleString('en-US');
const dims = {};
export const size = f => { // read width and height from a WebP header, so pages never jump while loading
  if (dims[f]) return dims[f];
  const b = fs.readFileSync(path.join(root, f)), k = b.toString('ascii', 12, 16);
  return dims[f] = k === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : k === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
export const img = (f, alt, o = {}) => {
  const s = size(f), small = f.replace('.webp', '-s.webp'), has = f.includes('/photos/') && fs.existsSync(path.join(root, small));
  return `<img src="${o.base || ''}${f}"${has ? ` srcset="${o.base || ''}${small} 720w, ${o.base || ''}${f} ${s[0]}w" sizes="${o.sizes || '(max-width: 760px) 92vw, 46vw'}"` : ''} width="${s[0]}" height="${s[1]}" alt="${esc(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.pos ? ` style="object-position:${o.pos}"` : ''}>`;
};
export const photo = (n, alt, o) => img(`assets/img/photos/${n}.webp`, alt, o);
// The tab of a folder. With a label the tab grows to fit the words, and the slope on its right keeps its shape.
export const tab = (label = '', attr = '') => `<span class="tab"${attr}>${label}<svg width="34" height="34" viewBox="0 0 34 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34V0C9 0 13 4 17 12L22 22C26 30 28 34 34 34Z"/></svg></span>`;
export const btn = (href, text, o = {}) => `<a class="btn ${o.ghost ? 'btn-ghost' : ''}" href="${href}"${o.ext ? ' target="_blank" rel="noopener"' : ''}><span>${text}</span>${icon(o.icon || 'arrow-right')}</a>`;

export const SECTIONS = [['record', 'Track record', 'Track <em>record</em>', 'Governments, companies, universities and large NGOs we have worked with.'], ['service', 'Service and outreach', 'Service and <em>outreach</em>', 'Classes for children and communities who grow up without access to technology.'], ['community', 'Community engagement', 'Community <em>engagement</em>', 'Hackathons, seminars and open days that bring students, schools and professionals together.']];
// Contact is the button on the right of the header, so the list itself stays short.
const NAV = [['Home', 'index.html'], ['Our Work', 'work.html', [...SECTIONS.map(s => [s[1], `work.html#${s[0]}`]), ['Fundraising', 'fundraising.html']]], ['What We Teach', 'learn.html', [['Topics', 'learn.html#topics'], ['Video lessons', 'learn.html#watch'], ['Articles', 'learn.html#read']]], ['Growth', 'growth.html'], ['Team', 'team.html', [['Jakarta', 'team.html'], ['Bandung and Yogyakarta', 'team.html#branches'], ['Join us', 'team.html#join']]]];
// The 2025 learners per branch as circles. The areas are true to the numbers.
export const rings = () => { const y = site.year, max = Math.max(...y.branches.map(b => b[1])); return `<ul class="orbs">${y.branches.map(([n, v], i) => `<li class="orb o${i}" style="--d:${Math.sqrt(v / max).toFixed(3)}" data-rise="${i * 2}"><b>${v}</b><span>${n}</span></li>`).join('')}</ul>`; };

export function page({ file, title, desc, active, light = '', scripts = [], body, base = '', cls = '', head = '' }) {
  const on = h => (h === active ? ' aria-current="page"' : '');
  const links = NAV.map(([t, h, sub]) => sub
    ? `<li class="nav-drop"><a href="${base}${h}"${on(h)}>${t}</a><button type="button" aria-expanded="false" aria-label="More in ${t}">${icon('caret-down')}</button><ul class="glass">${sub.map(([a, b]) => `<li><a href="${base}${b}">${a}</a></li>`).join('')}</ul></li>`
    : `<li><a href="${base}${h}"${on(h)}>${t}</a></li>`).join('');
  const html = `<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#101922">
<link rel="canonical" href="${site.url}/${file === 'index.html' ? '' : file}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="GenDigital Academy"><meta property="og:url" content="${site.url}/${file === 'index.html' ? '' : file}"><meta property="og:image" content="${site.url}/assets/img/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Raised to raise, taught to teach, changed to change. GenDigital Academy.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}assets/img/favicon.png" type="image/png">
<link rel="preload" href="${base}assets/fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}assets/fonts/rosarivo-latin-400-italic.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.className='js';try{if(!sessionStorage.getItem('gd-opened'))document.documentElement.className='js loading'}catch(e){}setTimeout(function(){if(!window.GD||!GD.ready)document.documentElement.className='no-js'},5000)</script>
<link rel="stylesheet" href="${base}assets/css/site.css">
${head}${['vendor/gsap.min', 'vendor/ScrollTrigger.min', 'vendor/lenis.min', 'core', 'motion', ...scripts].map(s => `<script defer src="${base}assets/js/${s}.js"></script>`).join('\n')}
<script defer src="${base}data/config.js"></script>
<script defer src="${base}assets/js/live.js"></script>
</head>
<body class="${cls}" data-base="${base}">
<div id="load" role="status"><img src="${base}assets/img/logo-white.png" width="444" height="163" alt=""><canvas aria-hidden="true"></canvas><span class="sr">Loading</span></div>
<script src="${base}assets/js/load.js" onerror="document.documentElement.classList.remove('loading')"></script>
<a class="skip" href="#main">Skip to content</a>
<canvas id="light" aria-hidden="true"></canvas><div class="grain" aria-hidden="true"></div>
<header class="bar"><nav class="nav glass" aria-label="Main">
<a class="logo" href="${base}index.html" aria-label="GenDigital Academy, home"><img src="${base}assets/img/logo-white.png" width="444" height="163" alt=""></a>
<ul class="nav-links"><li class="nav-pill" aria-hidden="true"></li>${links}</ul>
<div class="nav-end"><a class="nav-partner" href="${base}contact.html"${on('contact.html')}>Partner with us</a><button class="nav-menu" type="button" aria-haspopup="dialog" aria-label="Menu">${icon('list')}</button></div>
</nav></header>
<dialog id="menu" aria-label="Menu">
<div class="menu-top"><a class="logo" href="${base}index.html"><img src="${base}assets/img/logo-white.png" width="444" height="163" alt="GenDigital Academy, home"></a><button class="nav-menu" data-close type="button" aria-label="Close menu" autofocus>${icon('x')}</button></div>
<ul class="menu-list">${NAV.map(([t, h, sub], i) => `<li style="--i:${i}"${sub && h === active ? ' class="open"' : ''}><a href="${base}${h}"${on(h)}>${t}</a>${sub ? `<button type="button" aria-expanded="${h === active}" aria-controls="menu-${i}" aria-label="More in ${t}">${icon('caret-down')}</button><div class="menu-sub" id="menu-${i}"><ul>${sub.map(([a, b]) => `<li><a href="${base}${b}">${a}${icon('arrow-right')}</a></li>`).join('')}</ul></div>` : ''}</li>`).join('')}</ul>
<div class="menu-end">${btn(base + 'contact.html', 'Partner with us')}<a class="link" href="mailto:${site.email}">${icon('envelope-simple')}${site.email}</a></div>
</dialog>
<main id="main">
${body}
</main>
${footer(base, active)}
</body>
</html>
`.replace(/\n{2,}/g, '\n');
  const out = path.join(root, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return file;
}

function footer(b, active) {
  return `<footer class="foot"${active === 'contact.html' ? '' : ' data-light="0.45,2.7,-0.46,0.56" data-from="30%"'}>
${active === 'contact.html' ? '' : `<div class="wrap foot-cta"><h2 data-tone-text>Help us raise the <em>next</em> generation</h2><p data-rise="1">Fund a programme, share your tools or bring us to a community that needs a class.</p><p data-rise="2">${btn(b + 'contact.html', 'Partner with us')}</p></div>`}
<div class="wrap foot-links">
<ul>${[...NAV.slice(1), ['Fundraising', 'fundraising.html'], ['Contact', 'contact.html']].map(([t, h]) => `<li><a href="${b}${h}"${h === active ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
${active === 'contact.html' ? '' : `<ul class="social"><li><a href="${site.instagram}" target="_blank" rel="noopener">${icon('instagram-logo')}Instagram</a></li><li><a href="${site.youtube}" target="_blank" rel="noopener">${icon('youtube-logo')}YouTube</a></li><li><a href="${site.linkedin}" target="_blank" rel="noopener">${icon('linkedin-logo')}LinkedIn</a></li><li><a href="mailto:${site.email}">${icon('envelope-simple')}${site.email}</a></li></ul>`}
</div>
<div class="wordmark" aria-hidden="true"><span class="wm-line">gendigital</span><span class="wm-fill">gendigital</span></div>
<p class="wrap legal">&copy; 2018-${new Date().getFullYear()} GenDigital Academy. A non-profit run by students in Jakarta, Bandung and Yogyakarta.</p>
</footer>`;
}

