import { page, projects, photo, icon, btn, esc } from '../lib.mjs';
export default () => {
  const f = projects.filter(p => p.mode === 'Fundraising');
  // Each leaf has a front and a back. Page order: cover | photo, text | photo, text | last page.
  const sides = [`<div class="pg cover"><h2>Fund<br>raising</h2><p>GenDigital Academy</p></div>`];
  f.forEach(p => sides.push(`<div class="pg pg-photo"><span class="tape">${photo(p.photo, p.title)}</span></div>`, `<div class="pg"><span class="tape slim">${photo(p.photo, '')}</span><h2>${esc(p.title)}</h2><p class="pg-when">${esc(p.date)}</p>${p.body.map(b => `<p>${esc(b)}</p>`).join('')}</div>`));
  sides.push(`<div class="pg pg-blank"><p class="script">The next page is empty.</p></div>`, `<div class="pg"><h2>Fill it with us</h2><p>Run a fundraiser with us or support a class. Tell us what you have in mind.</p><p>${btn('contact.html?about=funding', 'Partner with us')}</p></div>`);
  if (sides.length % 2) sides.push('<div class="pg"></div>');
  const leaves = []; for (let i = 0; i < sides.length; i += 2) leaves.push(`<li class="leaf"><div class="side front">${sides[i]}</div><div class="side rear">${sides[i + 1]}</div></li>`);
  page({
    file: 'fundraising.html', active: 'work.html', scripts: ['pages'], title: 'Fundraising | GenDigital Academy', desc: 'The events that raise funds for our projects, collected in one notebook.', image: 'assets/img/photos/typing-test.webp',
    body: `
<section class="top fund" data-light="0.72,-0.4,-0.3,0.8"><div class="wrap"><h1 data-tone-text>How we pay for <em>it</em></h1><p class="lead">Everything we raise goes into our future projects.</p></div>
<div class="book-stage"><ol class="book" tabindex="0" aria-label="Fundraising notebook. Use the arrow keys to turn the pages.">${leaves.join('')}</ol><div class="book-ui"><button class="round" type="button" data-flip="-1" aria-label="Previous page">${icon('arrow-left')}</button><button class="round" type="button" data-flip="1" aria-label="Next page">${icon('arrow-right')}</button></div></div></section>`
  });
};
