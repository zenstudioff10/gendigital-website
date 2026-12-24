import { page, site, branches, icon, rings, esc } from '../lib.mjs';
const places = [['Medan', 98.67, 3.59], ['Jakarta', 106.83, -6.2], ['Semarang and Salatiga', 110.42, -7.1], ['Yogyakarta', 110.37, -7.8], ['West Kalimantan', 109.33, 0], ['East Nusa Tenggara', 123.6, -10.17], ['Phnom Penh', 104.92, 11.56]];
const branch = (b, i) => `<section class="branch${i % 2 ? ' flip' : ''}" id="${b.name.toLowerCase()}" data-light="${i ? '0.7,2.4,-0.3,0.9' : '0.7,-0.6,-0.25,0.95'}"><div class="wrap branch-in">
<div class="spot" data-lon="${b.lon}" data-lat="${b.lat}"><canvas role="img" aria-label="Map of Java with ${b.name} lit up"></canvas></div>
<div class="branch-text"><h2 data-tone-text>${b.name}</h2><p class="lead">${b.intro}</p>
<ul class="did">${b.work.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
<p class="led"><span>Led by</span> ${b.team.filter(t => /President/.test(t[1])).map(t => `<strong>${esc(t[0])}</strong>, ${t[1]}`).join(' and ')}</p>
<p class="btns"><a class="link" href="team.html#branches">See the whole team ${icon('arrow-right')}</a><a class="link" href="${site.social[b.name]}" target="_blank" rel="noopener">Instagram ${icon('arrow-up-right')}</a></p></div></div></section>`;
export default () => page({
  file: 'growth.html', active: 'growth.html', scripts: ['map-dots', 'pages'], image: 'assets/img/photos/cover-national-webinar-2026.webp',
  title: 'Growth | GenDigital Academy', desc: 'GenDigital Academy has branches in Jakarta, Bandung and Yogyakarta. See what each branch does and who leads it.',
  body: `
<section class="top grow-top" data-light="0.9,-0.3,0.02,1,1"><div class="wrap"><h1 data-tone-text>One idea, three <em>cities</em></h1><p class="lead">In February 2025 we opened branches in Bandung and Yogyakarta. Together with Jakarta they taught ${site.year.total} new learners in ${site.year.sessions} sessions that year.</p>${rings()}</div></section>
${branches.map(branch).join('')}
<section class="nat" data-light="0.9,0.6,0.03,1,1"><div class="wrap"><h2 data-tone-text>Then they went <em>national</em></h2><p class="lead">On 2 May 2026 both branches ran our first national webinar, Raising a Generation of Digital Learners.</p>
<ul class="nat-n"><li data-rise="0"><b>290+</b><span>people registered</span></li><li data-rise="2"><b>150+</b><span>institutions</span></li><li data-rise="4"><b>5+</b><span>islands</span></li></ul><p><a class="link" href="work.html#national-webinar-2026">Open the project ${icon('arrow-right')}</a></p></div></section>
<section class="where" data-light="0.3,0.8,-0.8,0.5"><div class="wrap"><h2 data-tone-text>Where we have <em>taught</em></h2></div>
<div class="where-map"><canvas aria-hidden="true"></canvas><ul>${places.map(p => `<li data-lon="${p[1]}" data-lat="${p[2]}"><span>${p[0]}</span></li>`).join('')}</ul></div></section>`
});
