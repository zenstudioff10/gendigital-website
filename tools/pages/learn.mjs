import { page, site, articles, videos, img, photo, tab, icon, esc } from '../lib.mjs';
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const segs = ['Says', 'Education', 'News'];
const card = (a, b = '') => `<li class="post" data-seg="${a.segment}"><a href="${b}learn/${a.slug}.html"><span class="post-cover">${img(`assets/img/articles/${a.cover}.webp`, '', { base: b })}</span><strong>${esc(a.title)}</strong><span class="post-meta">GenDigital ${a.segment}, ${a.minutes} min read</span></a></li>`;
const topics = [
  ['AI, chatbots and LLMs', 'Search engine or chatbot, clear prompts, spotting AI images, and when not to trust the answer.', 'kpmg-group'],
  ['Digital literacy', 'Hardware, safe browsing, and telling facts from fakes.', 'laptop-yellow'],
  ['Content creation', 'Visuals, sound and storytelling in CapCut and Canva.', 'story-circle'],
  ['Google Workspace', 'Docs, Sheets, Forms and formal emails.', 'workshop-room'],
  ['Digital etiquette', 'Digital footprints, anonymity and respect online.', 'sahabat-anak'],
];
export default () => {
  const total = videos.reduce((n, s) => n + s.videos.length, 0);
  page({
    file: 'learn.html', active: 'learn.html', scripts: ['pages'], title: 'What we teach | GenDigital Academy', desc: `AI, digital literacy, content creation, Google Workspace and digital etiquette, with ${total} free video lessons made by students.`,
    body: `
<section class="top" data-light="0.8,-0.5,-0.1,0.95"><div class="wrap"><h1 data-tone-text>What we <em>teach</em></h1><p class="lead">These are the five topics we taught most in ${site.year.year}. We also teach Python, Scratch, robotics and virtual reality.</p></div></section>
<section class="wrap topics" id="topics" data-light="0.6,0.5,-0.3,0.46"><ol>${topics.map(t => `<li><h2>${t[0]}</h2><p>${t[1]}</p>${photo(t[2], '', { sizes: '92vw' })}</li>`).join('')}</ol>
<div class="stage" aria-hidden="true"><div class="folder">${tab()}<div class="folder-in"><div class="stage-ph">${topics.map((t, i) => photo(t[2], '', { sizes: '40vw', eager: 0 }).replace('<img', `<img data-i="${i}"${i ? '' : ' class="is"'}`)).join('')}</div><div class="frost"></div></div></div></div></section>
<section class="lessons" id="lessons" data-light="0.8,-0.5,-0.2,0.6"><div class="wrap"><h2 data-tone-text>Try it <em>yourself</em></h2><p class="lead">Free lessons and articles, made by our students for anyone who wants to learn.</p>
<div class="switch" role="tablist" aria-label="Choose videos or articles"><button role="tab" id="tab-watch" aria-controls="watch" aria-selected="true" type="button">Watch</button><button role="tab" id="tab-read" aria-controls="read" aria-selected="false" tabindex="-1" type="button">Read</button><i aria-hidden="true"></i></div></div></section>
<section id="read" class="wrap panel" role="tabpanel" aria-labelledby="tab-read" data-light="0.5,0.4,-0.35,0.44">
<div class="chips" role="group" aria-label="Filter articles"><button type="button" class="chip" data-seg="All" aria-pressed="true">All</button>${segs.map(s => `<button type="button" class="chip" data-seg="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
<ul class="posts">${articles.map(a => card(a)).join('')}</ul><p class="more"><button class="btn" type="button" id="more"><span>Show more</span></button></p></section>
<section id="watch" class="panel" role="tabpanel" aria-labelledby="tab-watch" data-light="0.5,0.4,-0.35,0.44">
<p class="wrap watch-lead">The videos are in Bahasa Indonesia.</p>
${videos.map(s => `<div class="shelf"><h2 class="wrap">${esc(s.shelf)}</h2><ul class="shelf-row" tabindex="0" aria-label="${esc(s.shelf)} videos">${s.videos.map(v => `<li class="sleeve"><a href="https://www.youtube.com/watch?v=${v.id}" data-video="${v.id}"><span class="sleeve-disc" aria-hidden="true"></span><span class="sleeve-cover">${img(`assets/img/videos/${v.id}.webp`, '')}<span class="round">${icon('play')}</span></span><strong>${esc(v.title)}</strong><span class="post-meta">${v.length} minutes</span></a></li>`).join('')}</ul></div>`).join('')}</section>
<dialog class="player" id="player" aria-label="Video lesson"><button class="round" type="button" data-close aria-label="Close video">${icon('x')}</button><div class="player-frame"></div></dialog>`
  });
  articles.forEach((a, i) => {
    const same = articles.filter(x => x.segment === a.segment && x !== a), next = [0, 1, 2].map(k => same[(same.findIndex(x => x.date <= a.date) + k + same.length) % same.length]);
    page({
      file: `learn/${a.slug}.html`, base: '../', active: 'learn.html', cls: 'reading', scripts: ['pages'], title: `${a.title} | GenDigital ${a.segment}`, desc: a.excerpt,
      body: `
<article class="wrap story" data-light="0.5,-0.5,-0.3,0.5"><div class="story-side"><a class="link back" href="../learn.html?segment=${a.segment}#read">${icon('arrow-left')} GenDigital ${a.segment}</a><figure>${img(`assets/img/articles/${a.cover}.webp`, `Cover of ${a.title}`, { base: '../', eager: 1 })}</figure></div>
<div class="story-main"><h1>${esc(a.title)}</h1><p class="story-meta">By ${esc(a.author)}<span>${fmt(a.date)}</span><span>${a.minutes} min read</span></p><div class="prose">${a.body.replace(/<a /g, '<a rel="noopener" ')}</div></div></article>
<section class="wrap keep" data-light="0.5,0.5,-0.4,0.5"><h2>Keep <em>reading</em></h2><ul class="posts">${next.map(x => card(x, '../')).join('')}</ul></section>`
    });
  });
};
