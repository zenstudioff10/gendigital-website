import { page, site, photo, icon } from '../lib.mjs';
const col = a => `<div class="reel-col"><div class="reel-run">${[...a, ...a].map((p, i) => `<span${i >= a.length ? ' aria-hidden="true"' : ''}>${photo(p, '', { sizes: '(max-width:760px) 44vw, 22vw' })}</span>`).join('')}</div></div>`;
// The first choice of the form. The four ways to work together explain themselves, the other two are short.
const about = [
  ['csr', 'Fund a programme', 'CSR partnership with GenDigital Academy', 'Pay for a class series, a roadshow or a hackathon, and see who it reached.'],
  ['funding', 'Give tools or credits', 'Tools or credits for GenDigital Academy', 'Laptops, software licences or AI credits for our classes and student projects.'],
  ['class', 'Bring us to a community', 'A class for our community', 'Connect us with a school, foundation or village that needs a class.'],
  ['people', 'Lend us your people', 'Speakers, mentors or judges for GenDigital Academy', 'Speak, mentor or judge, as Skystar Capital and Hacktiv8 did at Code the Future.'],
  ['media', 'Media', 'Media request'], ['join', 'Join the team', 'I want to join GenDigital'],
];
export default () => page({
  file: 'contact.html', active: 'contact.html', scripts: ['pages'], title: 'Contact | GenDigital Academy', desc: 'Partner with GenDigital Academy: CSR programmes, funding, AI credits, classes and media. Write to us.',
  body: `
<section class="contact wrap" data-light="0.8,-0.45,-0.15,0.8"><div class="contact-main"><h1 data-tone-text>Partner with <em>us</em></h1><p class="lead">Tell us what you have in mind and we will write back.</p>
<form id="form" class="glass" action="mailto:${site.email}" method="post" enctype="text/plain" novalidate data-to="${site.email}">
<fieldset class="about"><legend>What would you like to do?</legend>${about.map((a, i) => `<label${a[3] ? ' class="way"' : ''}><input type="radio" name="about" value="${a[0]}" data-subject="${a[2]}"${i ? '' : ' checked'}><span>${a[3] ? `<b>${a[1]}</b>${a[3]}` : a[1]}</span></label>`).join('')}</fieldset>
<div class="two"><p class="field"><label for="first">Name</label><input id="first" name="first" autocomplete="name" required></p><p class="field"><label for="org">Organisation (optional)</label><input id="org" name="org" autocomplete="organization"></p></div>
<p class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></p>
<p class="field"><label for="message">Message</label><textarea id="message" name="message" rows="5" required></textarea></p>
<p class="send"><button class="btn" type="submit"><span>Write the email</span>${icon('arrow-right')}</button><span class="form-note" role="status">This opens your email app with everything filled in.</span></p></form></div>
<div class="reel" aria-hidden="true">${col(['laptop-yellow', 'payon-certificates', 'story-circle', 'sidomuncul-25', 'sahabat-anak'])}${col(['ysbm', 'team-wall', 'roadshow-24', 'first-tablets', 'isco'])}</div></section>
<section class="find" data-light="0.7,-0.6,-0.4,0.5"><div class="wrap"><h2 data-tone-text>Find <em>us</em></h2>
<ul class="find-in"><li><a href="mailto:${site.email}">${icon('envelope-simple')}<span>Email</span><strong>${site.email}</strong></a></li>${Object.entries(site.social).map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${icon('instagram-logo')}<span>Instagram, ${n}</span><strong>@${u.split('/')[3]}</strong></a></li>`).join('')}<li><a href="${site.youtube}" target="_blank" rel="noopener">${icon('youtube-logo')}<span>YouTube</span><strong>Free video lessons</strong></a></li><li><a href="${site.linkedin}" target="_blank" rel="noopener">${icon('linkedin-logo')}<span>LinkedIn</span><strong>GenDigital Academy</strong></a></li></ul></div></section>`
});
