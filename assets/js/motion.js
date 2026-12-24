/* Motion shared by every page, on top of core.js. Each effect answers the visitor or shows what the content means.
   Nothing here runs for people who asked their device for less motion. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {});
  GD.motion = function () {
    var $ = GD.$, $$ = GD.$$; if (GD.reduce) return;
    bar(); entrances(); counts(); orbs(); shelves(); work(); foot(); if (GD.fine) { magnets(); depth(); } if (GD.touchText) GD.touchText();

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
      $$('.who-card .duo,.letter figure').forEach(function (d) { d.setAttribute('data-tone', ''); });
      $$('.paper').forEach(function (d) { d.setAttribute('data-enter', ''); d.style.setProperty('--n', 2); });
    }

    /* Big numbers count up the first time they are seen. */
    function counts() {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); GD.countUp(e.target, 1700); }); }, { threshold: 0.6 });
      Promise.resolve(GD.opened).then(function () { $$('.say-line b,.c-umn b,.nat-n b').forEach(function (b) { io.observe(b); }); });
    }

    /* Circles made of people: one dot per learner falls into place, then the circle closes.
       Pointing at a circle opens it again and shows the dots it is made of. */
    function orbs() {
      $$('.orbs').forEach(function (u) {
        var lis = $$('.orb', u), host = document.createElement('li'), cv = document.createElement('canvas'), c = cv.getContext('2d'), dots = [], rings = [], t0 = 0, seen = false, begun = false, busy = false, W, H, top = 260, side = 120, d;
        host.className = 'orb-dots'; host.setAttribute('aria-hidden', 'true'); host.appendChild(cv); u.appendChild(host); u.classList.add('is-dots');
        var INK = [['#ffffff', '#abbfd6', '#719cbc'], ['#ffffff', '#eaeff5', '#abbfd6'], ['#719cbc', '#abbfd6', '#719cbc']];
        lis.forEach(function (li, i) { li.removeAttribute('data-rise'); var r = { li: li, b: $('b', li), n: parseInt($('b', li).textContent, 10) || 0, o: 0, to: 0, i: i }; rings.push(r); li.addEventListener('pointerenter', function () { if (begun) { r.to = 1; li.classList.add('open'); go(); } }); li.addEventListener('pointerleave', function () { r.to = 0; li.classList.remove('open'); go(); }); });
        rings.forEach(function (r) { for (var k = 0; k < r.n; k++) dots.push({ r: r, a: k * 2.39996, q: Math.sqrt((k + 0.5) / r.n), x: Math.random(), y: Math.random(), w: Math.random(), c: INK[r.i % 3][Math.random() * 3 | 0] }); });
        function size() { d = Math.min(2, devicePixelRatio || 1); side = innerWidth < 761 ? 16 : 120; W = u.clientWidth + side * 2; H = u.clientHeight + top + 90; cv.width = W * d; cv.height = H * d; cv.style.cssText = 'width:' + W + 'px;height:' + H + 'px;left:' + -side + 'px;top:' + -top + 'px'; rings.forEach(function (r) { r.x = r.b.offsetLeft + r.b.offsetWidth / 2 + side; r.y = r.b.offsetTop + r.b.offsetHeight / 2 + top; r.R = r.b.offsetWidth / 2; }); }
        function draw(t) {
          var age = begun ? (t - t0) / 1000 : 0, more = age < 3.2, i; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
          rings.forEach(function (r) { r.o += (r.to - r.o) * 0.1; if (Math.abs(r.to - r.o) > 0.002 || r.o > 0.002) more = true; r.s = GD.clamp((age - 1.75 - r.i * 0.18) / 0.55, 0, 1); r.b.style.opacity = r.s; r.b.nextElementSibling.style.opacity = r.s; });
          for (i = 0; i < dots.length; i++) {
            var p = dots[i], r = p.r; if (r.s >= 1 && r.o < 0.004) continue;
            var k = GD.clamp((age - p.w * 0.9 - r.i * 0.12) / 1.05, 0, 1); if (k <= 0) continue; var e = 1 - Math.pow(1 - k, 3.2), a = p.a + (1 - e) * 2.2 + r.o * t / 5200 * (1.3 - p.q), R = r.R * p.q * 0.965 * (1 + r.o * (0.42 + 0.16 * p.w));
            var x = GD.lerp(p.x * W, r.x + Math.cos(a) * R, e), y = GD.lerp(-20 - p.y * 80, r.y + Math.sin(a) * R, e), s = Math.max(1.6, r.R / Math.sqrt(r.n) * 1.32) * (0.75 + 0.25 * e);
            c.globalAlpha = Math.min(1, k * 4); c.fillStyle = p.c; c.fillRect(x - s / 2, y - s / 2, s, s);
          }
          c.globalAlpha = 1; return more;
        }
        function loop(t) { if (!seen) { busy = false; return; } if (draw(t)) requestAnimationFrame(loop); else busy = false; }
        function go() { if (!busy && seen) { busy = true; requestAnimationFrame(loop); } }
        size(); rings.forEach(function (r) { r.b.style.opacity = 0; r.b.nextElementSibling.style.opacity = 0; });
        var rs; addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { size(); if (begun) draw(performance.now()); }, 150); }); document.fonts.ready.then(size);
        Promise.resolve(GD.opened).then(function () { new IntersectionObserver(function (es) { var e = es[es.length - 1]; seen = e.isIntersecting; if (seen && !begun && e.intersectionRatio > 0.45) { begun = true; t0 = performance.now(); size(); } if (seen) go(); }, { threshold: [0, 0.5] }).observe(u); });
      });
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
