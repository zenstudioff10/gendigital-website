/* Project folders. Every page that links to a project opens it in place: the folder grows out of the card you clicked.
   Work has the folders in its own markup. Other pages fetch them from work.html once, while the page is idle. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {}), $ = GD.$, $$ = GD.$$;
  var here = !!$('#cases'), busy = false, pushed = false, opener = null, loading = null, extra = [];
  var OUT = 'cubic-bezier(.2,.8,.2,1)';
  var warm = function (d) { return Promise.race([Promise.all($$('img', d).map(function (i) { i.loading = 'eager'; return i.decode().catch(function () {}); })), new Promise(function (r) { setTimeout(r, 600); })]); };
  var get = function (slug) { var d = slug && document.getElementById(slug); return d && d.classList.contains('case') ? d : null; };
  var address = function (slug) { if (here) history.replaceState(null, '', slug ? '#' + slug : location.pathname + location.search); };
  /* The moving light rests behind an open folder, so the blur does not have to be worked out again on every frame. */
  var rest = function (on) { if (GD.light && GD.light.rest) GD.light.rest(on); if (GD.lenis) GD.lenis[on ? 'stop' : 'start'](); };

  /* Until the large photo has arrived, the folder shows the one that is already on the card. */
  function stand(d, from) {
    var f = $('figure', d), big = f && $('img', f), small = from && ($('figure img', from) || $('img', from)); if (!big || !small || !small.currentSrc || (big.complete && big.naturalWidth)) return;
    f.style.background = 'url("' + small.currentSrc + '") ' + (getComputedStyle(big).objectPosition || '50% 50%') + ' / cover no-repeat';
    big.decode().catch(function () {}).then(function () { f.style.background = ''; });
  }

  function open(slug, from, link) {
    var d = get(slug); if (!d || $('.case[open]')) return;
    var a = from && from.getBoundingClientRect(); opener = link || null; // Safari does not focus a link on click, so remember it here
    stand(d, from); rest(true); d.showModal(); d.scrollTop = 0; address(slug);
    if (!here) { history.pushState({ project: slug }, ''); pushed = true; }
    if (GD.reduce) return;
    var b = d.getBoundingClientRect(), s = a ? GD.clamp(a.width / b.width, 0.45, 1) : 0.96;
    var x = a ? a.left + a.width / 2 - b.left - b.width / 2 : 0, y = a ? GD.clamp(a.top + a.height / 2 - b.top - b.height / 2, -innerHeight / 2, innerHeight / 2) : 26;
    d.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')' }, { transform: 'none' }], { duration: 460, easing: OUT });
    d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'linear' });
  }

  /* Next and previous flick through the folders. On Work, only through the ones the filter is showing. */
  function step(d, dir) {
    var all = here ? $$('.pf').filter(function (c) { return !c.closest('.yr').hidden; }).map(function (c) { return c.dataset.slug; }) : $$('.case').map(function (c) { return c.id; });
    var n = get(all[(all.indexOf(d.id) + dir + all.length) % all.length]);
    if (busy || !n || n === d) return; busy = true;
    warm(n).then(function () {
      if (!d.open || d.classList.contains('closing')) { busy = false; return; }
      n.classList.add('swap'); n.showModal(); n.scrollTop = 0; $('[data-step="' + dir + '"]', n).focus({ preventScroll: true }); address(n.id);
      var end = function () { var f = document.activeElement; n.classList.remove('swap'); d.close(); if (n.open && n.contains(f)) f.focus({ preventScroll: true }); busy = false; };
      if (GD.reduce) { end(); return; }
      d.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + dir * -70 + 'px)' }], { duration: 200, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished.then(function (m) { end(); m.cancel(); });
      n.animate([{ opacity: 0, transform: 'translateX(' + dir * 90 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: OUT });
    });
  }

  function wire(d) {
    GD.dialog(d);
    d.addEventListener('close', function () {
      if ($('.case[open]')) return;
      address(''); rest(false); if (opener && opener.isConnected) opener.focus({ preventScroll: true });
      if (pushed) { pushed = false; history.back(); }
    });
    $$('[data-step]', d).forEach(function (b) { b.addEventListener('click', function () { step(d, +b.dataset.step); }); });
    d.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); step(d, k); } });
  }
  /* The back button closes the folder instead of leaving the page. */
  addEventListener('popstate', function () { if (!pushed) return; pushed = false; $$('.case[open]').forEach(GD.close); });

  /* One row of the Google Sheet into its folder. All text goes in as text, never as HTML. Returns the folder. */
  function fill(p) {
    var old = get(p.slug), d = old || $('.case').cloneNode(true), set = function (el, t) { if (el && t) el.textContent = t; };
    if (!old) {
      d.id = p.slug; d.removeAttribute('open'); d.className = 'case'; $('h2', d).id = 't-' + p.slug; d.setAttribute('aria-labelledby', 't-' + p.slug); $('.case-in', d).classList.remove('is-cover');
      if (!p.photo) p.photo = 'assets/img/photos/team-wall.webp';
      wire(d); $('#cases').appendChild(d);
    }
    set($('h2', d), p.title); set($('.case-date', d), p.date); set($('.case-who b', d), p.partner || (old ? '' : 'GenDigital Academy')); set($('.case-place b', d), p.place); if (p.place || !old) $('.case-place', d).hidden = !p.place;
    if (p.photo) $$('img', d).forEach(function (im) { im.removeAttribute('srcset'); im.src = p.photo; im.alt = im.closest('figure') ? p.title : ''; });
    if (p.summary) { $$('.case-text > p:not(.case-meta)', d).forEach(function (x) { x.remove(); }); p.summary.split(/\n+/).forEach(function (t) { var x = document.createElement('p'); x.textContent = t; $('.case-text', d).insertBefore(x, $('.facts', d)); }); if (!old) $('.facts', d).replaceChildren(); }
    if (p.facts) $('.facts', d).replaceChildren.apply($('.facts', d), p.facts.split(/[;|]/).map(function (f) { var x = document.createElement('li'); x.textContent = f.trim(); return x; }));
    return d;
  }

  GD.cases = { open: open, fill: fill };
  if (here) {
    $$('.case').forEach(wire);
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.pf a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(a.hash.slice(1), $('.folder-in', a) || a, a); });
    document.addEventListener('pointerover', function (e) { var a = e.target.closest && e.target.closest('.pf a'), d = a && get(a.hash.slice(1)); if (d) warm(d); }, { passive: true });
    return;
  }

  var links = $$('a[href^="work.html#"]').filter(function (a) { return !/#(record|service|community)$/.test(a.hash); });
  if (!links.length || !window.DOMParser) return;
  var load = function () {
    return loading || (loading = fetch('work.html').then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (t) {
      var box = document.importNode(new DOMParser().parseFromString(t, 'text/html').getElementById('cases'), true);
      document.body.appendChild(box); $$('.case', box).forEach(wire); extra.forEach(fill);
    }).catch(function (e) { loading = null; throw e; }));
  };
  GD.addProjects = function (rows) { extra = rows; if ($('#cases')) rows.forEach(fill); };
  var soon = function () { load().catch(function () {}); };
  addEventListener('load', function () { setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(soon, { timeout: 3000 }); else soon(); }, 1500); });
  /* Fetch a project's photo when its card comes into view, so it is there before the click. Not on a data saver. */
  var seen = 'IntersectionObserver' in window && !(navigator.connection && navigator.connection.saveData) && new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { seen.unobserve(e.target); e.target.dispatchEvent(new Event('near')); } }); });
  links.forEach(function (a) {
    if (seen) seen.observe(a);
    var slug = a.hash.slice(1), ready = function () { load().then(function () { var d = get(slug); if (d) warm(d); }).catch(function () {}); };
    a.addEventListener('near', ready); a.addEventListener('pointerenter', ready); a.addEventListener('focus', ready); a.addEventListener('touchstart', ready, { passive: true });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="work.html#"]');
    if (!a || links.indexOf(a) < 0 || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); var slug = a.hash.slice(1), go = function () { location.href = a.href; };
    /* A slow connection never leaves a dead click: after 1.2 seconds the Work page opens instead. */
    Promise.race([load(), new Promise(function (r, no) { setTimeout(no, 1200); })]).then(function () { if (get(slug)) open(slug, a.closest('.folder') || a.closest('.snap') || a, a); else go(); }, go);
  });
})();
