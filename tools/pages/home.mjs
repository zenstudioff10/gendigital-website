import { page, site, projects, photo, img, icon, tab, btn, esc, num, rings, size } from '../lib.mjs';
const N = site.numbers;
const stat = (k, label, ph, alt, i) => `<li class="folder stat" data-stat="${i}">${tab()}<div class="folder-in"><div class="stat-photo">${img(`assets/img/photos/${ph}.webp`, alt, { sizes: '(max-width:760px) 60vw, 24vw' })}</div><div class="glow" aria-hidden="true">${img(`assets/img/photos/${ph}.webp`, '', { sizes: '(max-width:760px) 60vw, 24vw' })}</div><div class="frost"><p class="stat-num"><b data-live="${k}">${num(N[k])}+</b><span>${label}</span></p><div class="load" aria-hidden="true"><i></i></div></div></div></li>`;
const by = k => projects.find(p => p.slug === k);
const record = [['asean-youth-summit', 'ASEAN'], ['code-the-future-2026', 'Hackathon'], ['tokopedia-academy', 'Tokopedia'], ['kola80rasi-2025', 'AI classes']];
// Five topics we taught most in 2025, each with a free lesson or article that shows the level.
const discs = [
  ['AI, chatbots and LLMs', 'How a chatbot differs from a search engine, how to write a good prompt, and when not to trust the answer.', 'learn/don-t-trust-your-eyes-deepfakes-part-1.html', 'Read about deepfakes', 'photos/kpmg-group'],
  ['Digital literacy', 'What a computer is made of, how to browse safely and how to check whether something is true.', 'learn.html#watch', 'Watch the lessons', 'photos/laptop-yellow'],
  ['Content creation', 'Telling a story with pictures, sound and CapCut, then publishing it responsibly.', 'learn/digital-creativity-remix-culture.html', 'Read about remix culture', 'photos/story-circle'],
  ['Google Workspace', 'Docs, Sheets, Slides, Drive and email. The tools a first job will ask for.', 'learn.html#watch', 'Watch the lessons', 'photos/workshop-room'],
  ['Digital etiquette', 'The trail you leave behind online, and how to treat the people on the other side of the screen.', 'learn/digital-footprints-1.html', 'Read about footprints', 'photos/sahabat-anak'],
];
const pile = [['isco', 'isco'], ['saab-shares-2025'], ['ysbm'], ['sahabat-anak'], ['payon-citi', 'payon-certificates'], ['genera81-digital-2026']];
/* Partners run past in two rows. Every logo gets the same visual weight: wide ones are lower, square ones taller. */
const logo = p => { const f = `assets/img/logos/${p.logo}.webp`, [w, h] = size(f); return `<li${p.fill ? ' class="fill"' : ` style="--h:${Math.min(0.64, Math.sqrt(0.4 * h / w)).toFixed(3)}"`}>${img(f, p.name)}</li>`; };
/* Organisations without a logo file come from the projects, so a new project adds its partner here by itself. */
const others = [...new Set(projects.map(p => p.partner || '').filter(n => n && !/^(GenDigital|Independence Day)/.test(n)).flatMap(n => n.replace(/ \(.*\)/, '').split(' and ')))].filter(n => !site.partners.some(p => n.startsWith(p.name)));
/* Three copies make the loop seamless on any screen. Only the first one is read out. */
const run = (cls, label, items) => `<div class="run ${cls}">${[0, 1, 2].map(i => `<ul${i ? ' aria-hidden="true"' : ` aria-label="${label}"`}>${items.join('')}</ul>`).join('')}</div>`;
export default () => page({
  file: 'index.html', active: 'index.html', cls: 'home', scripts: ['cases', 'map-dots', 'pixel', 'home'],
  title: 'GenDigital Academy | Raised to raise, taught to teach, changed to change',
  desc: 'A student-run non-profit teaching AI, coding and digital literacy to underprivileged children across Indonesia. 8,300+ learners since 2018.',
  body: `
<section class="hero" data-light="0.9,-0.35,0,1,1">
 <div class="wrap hero-in">
  <h1 class="slogan" data-hold><span>Raised to <em>raise,</em></span> <span>taught to <em>teach,</em></span> <span>changed to <em>change.</em></span></h1>
  <div class="hero-sub"><p>Students giving underprivileged children across Indonesia their first real look at technology.</p><div class="btns">${btn('contact.html', 'Partner with us')}${btn('work.html', 'See our work', { ghost: 1 })}</div></div>
 </div>
</section>

<section class="bang" data-light="0.72,0.35,-0.28,1.05" aria-labelledby="bang-h"><div class="bang-pin">
 <h2 id="bang-h" class="sr">What we have reached so far</h2>
 <div class="bang-big" aria-hidden="true">${[['learners', 'learners'], ['collaborations', 'collaborations'], ['locations', 'locations']].map(([k, l]) => `<div class="big"><b data-live="${k}">${num(N[k])}+</b><span>${l}</span></div>`).join('')}</div>
 <ul class="stats wrap">${stat('learners', 'learners', 'roadshow-24', 'A crowd of children and mentors cheering under a red tent', 0)}${stat('collaborations', 'collaborations', 'kpmg-group', 'Children and mentors posing together after a class', 1)}${stat('locations', 'locations', 'pendopo', 'A large group in a wooden hall in Central Java', 2)}</ul>
 <p class="live-note" data-live-status hidden>Live from our records</p>
</div></section>

<section class="who" data-light="0.3,-0.9,-0.2,0.95">
 <div class="wrap who-text"><h2 data-tone-text>Who are <em>we?</em></h2>
 <p class="lead" data-words>GenDigital Academy is a group of students who care about digital literacy. We give children who grow up without technology a chance to discover it, and to use it safely.</p></div>
 <div class="wrap who-stage"><div class="film" id="film"><video muted loop playsinline preload="none" poster="assets/video/classroom-poster.webp" aria-label="A mentor teaching children in one of our classes"><source src="assets/video/classroom.mp4" type="video/mp4"></video><button type="button" class="round film-btn" aria-label="Pause the video">${icon('pause', 'pa')}${icon('play', 'pl')}</button></div>
 <div class="vm"><article class="note folder" data-rise="0"><h3>${tab('Vision')}</h3><p class="frost">Propelling Indonesia's youth into the digital age.</p></article><article class="note folder" data-rise="2"><h3>${tab('Mission')}</h3><p class="frost">Fostering a digitally literate society for every Indonesian citizen in 2030.</p></article></div></div>
</section>

<section class="done" data-light="0.8,-0.35,-0.3,0.8">
 <div class="wrap done-head"><h2 data-tone-text>Our track <em>record</em></h2></div>
 <div class="drawer wrap">${record.map(([k, t], i) => { const p = by(k); return `<article class="file folder" style="--i:${i}">${tab(t, ' aria-hidden="true"')}<div class="folder-in"><div class="glow" aria-hidden="true">${photo(p.photo, '', { sizes: '240px' })}</div><div class="file-text frost"><ul class="facts">${p.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><a class="link" href="work.html#${p.slug}">Open the project ${icon('arrow-right')}</a></div><figure data-tone>${photo(p.photo, p.cover ? '' : `${p.title}: group photo from the project`, { sizes: '(max-width:760px) 92vw, 56vw' })}</figure></div></article>`; }).join('')}</div>
</section>

<section class="press" data-light="0.8,0.2,-0.42,0.95">
 <div class="wrap"><h2 data-tone-text>In the <em>news</em></h2>
 <ul class="bubbles">${site.press.map((p, i) => `<li class="bubble b${i}" data-rise="${i * 3}"><a href="${p.url}" target="_blank" rel="noopener"><strong>${p.outlet}, ${p.year}</strong><span>${esc(p.title)}</span>${icon('arrow-up-right')}</a></li>`).join('')}</ul></div>
</section>

<section class="trust" data-light="0.9,0.5,0.06,0.95,1" aria-labelledby="trust-h">
 <div class="wrap"><h2 id="trust-h" data-tone-text>Partners who trust <em>us</em></h2>
 <ul class="bento">
  <li class="c-muri"><a href="work.html#imfi-record"><figure data-tone>${photo('imfi', 'Children and mentors at the record-setting online class with Indomobil Finance', { sizes: '(max-width:760px) 92vw, 56vw' })}</figure><h3>4,000 children in one class</h3><p>With Indomobil Finance we taught 208 cities at the same time and set a national MURI record.</p></a></li>
  <li class="c-umn"><a href="work.html#umn"><b>396</b><h3>Train the Trainer with UMN</h3><p>120 university students joined us to teach 396 primary school pupils.</p></a></li>
  <li class="c-sido"><a href="work.html#sido-muncul-2025"><figure data-tone>${photo('sidomuncul-25', 'Mentors and learners holding a GenDigital Academy and Sido Muncul banner', { sizes: '(max-width:760px) 92vw, 36vw' })}</figure><h3>Sido Muncul, since 2023</h3><p>Street vendors, farmers and village children in Semarang.</p></a></li>
  <li class="c-faye"><a href="work.html#rumah-faye"><h3>Rumah Faye</h3><p>Twelve Saturdays of classes about digital footprints and staying safe on the internet.</p></a></li>
  <li class="c-wvi"><a href="work.html#wvi-ntt"><figure data-tone>${photo('ntt', 'An online class with students in East Nusa Tenggara', { sizes: '(max-width:760px) 92vw, 30vw' })}</figure><div><h3>Wahana Visi Indonesia</h3><p>More than 240 students in East Nusa Tenggara and West Kalimantan.</p></div></a></li>
 </ul></div>
 <div class="runs">${run('run-logos', 'Organisations we have worked with', site.partners.map(logo))}${run('run-names', 'More organisations we have worked with', others.map(n => `<li>${esc(n)}</li>`))}
 <button class="round" type="button" data-run aria-label="Pause the moving partners">${icon('pause')}${icon('play')}</button></div>
</section>

<section class="pile-sec" data-light="0.8,-0.7,-0.2,0.95"><div class="wrap"><h2 data-tone-text>Classes in the <em>community</em></h2></div>
 <ul class="pile wrap">${pile.map(([k, ph], i) => { const p = by(k); return `<li class="snap s${i}" data-rise="${i}"><a href="work.html#${p.slug}"><span class="snap-ph${p.cover ? ' is-cover' : ''}">${photo(ph || p.photo, '', { sizes: '(max-width:760px) 80vw, 36vw' })}</span><span class="snap-t"><strong>${esc(p.partner)}</strong><span>${esc(p.summary)}</span></span></a></li>`; }).join('')}</ul>
 <p class="wrap pile-more" data-rise="0">${btn('work.html', 'See our work')}</p>
</section>

<section class="route" data-light="0.3,0.9,-0.75,0.6" aria-labelledby="route-h"><div class="route-pin">
 <canvas class="map" role="img" aria-label="Map of South East Asia lighting up at each place we have taught"></canvas>
 <h2 id="route-h" class="wrap">From one city to <em>three</em></h2>
 <ol class="stops wrap">${site.timeline.map((s, i) => `<li class="stop folder" data-lon="${s.lon}" data-lat="${s.lat}"${s.wide ? ' data-wide' : ''} data-year="${s.year}">${tab()}<div class="folder-in"><div class="stop-photo${/cover/.test(s.photo) || projects.some(p => p.cover && p.photo === s.photo) ? ' is-cover' : ''}">${photo(s.photo, '', { sizes: '(max-width:760px) 40vw, 380px' })}</div><div class="frost"><p class="stop-when">${esc(s.when)}<span>${esc(s.where)}</span></p><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></div></li>`).join('')}</ol>
 <div class="years wrap">${site.timeline.map((s, i) => `<button type="button" data-go="${i}" aria-label="${esc(s.when)}, ${esc(s.where)}"><span>${i && site.timeline[i - 1].year === s.year ? '' : s.year}</span></button>`).join('')}<i class="years-now"></i></div>
</div></section>

<section class="year" data-light="0.9,-0.2,0.03,1,1"><div class="wrap">
 <h2 data-tone-text>${site.year.total} new learners in <em>${site.year.year}</em></h2>
 ${rings()}
 <p class="lead" data-rise="1">Bandung and Yogyakarta taught more than a third of them in their first year.</p>
 <p data-rise="2">${btn('growth.html', 'Meet the branches')}</p>
</div></section>

<section class="learn" data-light="0.8,2.2,-0.1,0.72" aria-labelledby="learn-h">
 <div class="wrap learn-head"><h2 id="learn-h" data-tone-text>What we <em>teach</em></h2></div>
 <div class="ring" role="group" aria-label="Our five most taught topics">${discs.map((d, i) => `<div class="disc" data-i="${i}"><div class="disc-face">${img(`assets/img/${d[4]}${d[4].startsWith('photos/') ? '-s' : ''}.webp`, '')}</div></div>`).join('')}</div>
 <div class="wrap ring-ui"><button class="round" type="button" data-turn="-1" aria-label="Previous topic">${icon('arrow-left')}</button><div class="ring-text" aria-live="polite">${discs.map((d, i) => `<div class="ring-item${i ? '' : ' is'}"><h3>${d[0]}</h3><p>${d[1]}</p><a class="link" href="${d[2]}">${d[3]} ${icon('arrow-right')}</a></div>`).join('')}</div><button class="round" type="button" data-turn="1" aria-label="Next topic">${icon('arrow-right')}</button></div>
</section>`
});
