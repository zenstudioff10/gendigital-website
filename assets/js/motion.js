/* Motion shared by every page, on top of core.js. Each effect answers the visitor or shows what the content means.
   Nothing here runs for people who asked their device for less motion. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {});
  GD.motion = function () {
    var $ = GD.$, $$ = GD.$$; if (GD.reduce) return;
    bar(); entrances(); counts(); shelves(); work(); foot(); if (GD.fine) { magnets(); depth(); }

    /* The menu steps aside while reading down and comes back on the way up, so it never covers a heading. */
    function bar() {
      var el = $('.bar'); if (!el || !window.ScrollTrigger) return; var base = 0, dir = 0, away = false;
      var set = function (v) { if (v !== away) { away = v; el.classList.toggle('away', v); } };
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { var y = s.scroll(); if (s.direction !== dir) { dir = s.direction; base = y; } if (y < 260) set(false); else if (Math.abs(y - base) > (dir > 0 ? 90 : 40)) set(dir > 0 && !el.contains(document.activeElement) && !$('.nav-drop.open', el)); } });
      el.addEventListener('focusin', function () { set(false); });
    }

    /* Groups come in the way the real thing would: folders open, cards are dealt, records slide out of sleeves. */
    function entrances() {
      [['.pf', 2], ['.ways-in > li', 4], ['.crew-one', 2], ['.path > li', 4], ['.sleeve', 6], ['.post', 4], ['.clip-list > li', 3], ['.find-in > li', 3], ['.faq > details', 4]].forEach(function (g) {
        $$(g[0]).forEach(function (el) { var i = Array.prototype.indexOf.call(el.parentNode.children, el) % g[1]; el.removeAttribute('data-rise'); el.setAttribute('data-enter', ''); el.style.setProperty('--n', i); });
      });
      $$('.paper').forEach(function (d) { d.setAttribute('data-enter', ''); d.style.setProperty('--n', 2); });
    }

    /* Big numbers count up the first time they are seen. */
    function counts() {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); GD.countUp(e.target, 1700); }); }, { threshold: 0.6 });
      Promise.resolve(GD.opened).then(function () { $$('.say-line b,.c-umn b,.nat-n b').forEach(function (b) { io.observe(b); }); });
    }

    /* Record shelves: drag with the mouse, and the records turn as the shelf moves. */
    function shelves() {
      $$('.shelf-row').forEach(function (row) {
        row.addEventListener('scroll', function () { row.style.setProperty('--spin', (row.scrollLeft * 0.35).toFixed(0) + 'deg'); }, { passive: true });
        if (!GD.fine) return; var hold = null, moved = 0, v = 0;
        row.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; hold = { x: e.clientX, s: row.scrollLeft }; moved = 0; v = 0; });
        addEventListener('pointermove', function (e) { if (!hold) return; var dx = e.clientX - hold.x; if (!moved && Math.abs(dx) > 5) { row.classList.add('held'); } if (Math.abs(dx) > 5) moved = 1; if (moved) { var n = hold.s - dx; v = n - row.scrollLeft; row.scrollLeft = n; } });
        addEventListener('pointerup', function () { if (!hold) return; hold = null; if (!moved) return; var f = function () { row.scrollLeft += v; v *= 0.93; if (Math.abs(v) > 0.6 && !hold) requestAnimationFrame(f); else row.classList.remove('held'); }; f(); });
        row.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true); row.addEventListener('dragstart', function (e) { e.preventDefault(); });
      });
    }

    /* Project folders: every second one moves at its own speed, so the wall has depth. */
    function work() {
      if (!window.gsap) return;
      gsap.matchMedia().add('(min-width: 761px)', function () {
        $$('.yr').forEach(function (y) { var c = y.classList.contains('yr-service') ? 3 : 2; $$('.pf', y).forEach(function (li, i) { if (i % c !== 1) return; var b = c === 3 ? 40 : 0; gsap.fromTo(li, { y: b + 46 }, { y: b - 46, ease: 'none', scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom top', scrub: 0.5 } }); }); });
      });
    }

    /* The name rises behind the footer like a sunrise. */
    function foot() { var w = $('.wordmark'); if (w && window.gsap) gsap.fromTo($$('span', w), { yPercent: 62 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom bottom', scrub: 0.4 } }); }

    /* Buttons lean towards the cursor. */
    function magnets() {
      $$('.btn,.round').forEach(function (b) {
        if (b.closest('dialog')) return; var k = b.classList.contains('round') ? 0.3 : 0.2;
        b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * k).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * k * 1.3).toFixed(1) + 'px'; });
        b.addEventListener('pointerleave', function () { b.style.translate = ''; });
      });
    }

    /* Photos have depth: the picture slides a little behind its frame. */
    function depth() {
      document.addEventListener('pointermove', function (e) {
        var f = e.target.closest && e.target.closest('figure[data-tone],.post-cover,.sleeve-cover,.snap-ph,.duo'); if (!f) return;
        var r = f.getBoundingClientRect(); f.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); f.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }, { passive: true });
    }
  };

  /* Count up without changing the number of digits, so nothing jumps sideways. */
  GD.countUp = function (el, ms) {
    var m = /[\d,]+/.exec(el.textContent); if (!m || GD.reduce) return; var end = +m[0].replace(/,/g, ''), from = Math.pow(10, String(end).length - 1), tail = el.textContent.slice(m.index + m[0].length), live = el.dataset.live;
    var put = function (v) { el.textContent = Math.round(v).toLocaleString('en-US') + tail; };
    GD.run(ms || 1500, function (k) { put(GD.lerp(from, end, GD.expo(k))); }, function () { put(live && GD.numbers && GD.numbers[live] || end); });
  };
})();
