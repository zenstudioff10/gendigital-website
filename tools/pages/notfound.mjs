import { page, btn } from '../lib.mjs';
export default () => page({ file: '404.html', active: '', base: '/', scripts: [], title: 'Page not found | GenDigital Academy', desc: 'This page is offline.',
  body: `<section class="top lost" data-light="0.6,-0.5,-0.15,0.95"><div class="wrap"><h1 data-tone-text>This page is <em>offline</em></h1><p class="lead">The address may have changed when we built the new site.</p><p>${btn('/index.html', 'Go home')}</p></div></section>` });
