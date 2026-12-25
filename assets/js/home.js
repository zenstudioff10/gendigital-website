/* Home page choreography. Uses the helpers in core.js. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {});
  GD.page = function () {
    var $ = GD.$, $$ = GD.$$, mm = window.gsap && gsap.matchMedia();
    hero(); partner(); words(); film(); ring(); runs(); snaps();
    if (!GD.reduce && mm) { bang(mm); route(); drawer(mm); stage(mm); }

    /* Hero: the slogan sharpens out of pixels, and breaks back into them under the cursor. */
    function hero() {
      var h = $('.slogan'), sub = $('.hero-sub');
      Promise.all([document.fonts.ready, GD.opened]).then(function () { GD.pixelText(h, $('.hero')); setTimeout(function () { sub.classList.add('on'); $('.cue').classList.add('on'); }, GD.reduce ? 0 : 1300); });
      if (GD.reduce || !window.gsap) return;
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: 0.4 } }).to('.hero-in', { yPercent: -14, opacity: 0.15, ease: 'none' }, 0).to('.cue a', { opacity: 0, ease: 'none', duration: 0.2 }, 0);
    }

    /* The hero has its own partner button, so the one in the header waits until that one is out of sight. */
    function partner() {
      var bar = $('.bar'), b = $('.hero .btns'); if (!('IntersectionObserver' in window)) { bar.classList.add('ask'); return; }
      new IntersectionObserver(function (e) { bar.classList.toggle('ask', !e[e.length - 1].isIntersecting); }).observe(b);
    }

    /* Bang, bang, bang: three giant numbers, one for each swipe. The first swipe glides to the scene and shows the first number.
       The page then stays still: the next swipe files that number into its folder and shows the next one. After the third, the folders
       settle by themselves and the page scrolls on as usual. A swipe back up goes one number back. */
    function bang(mm) {
      var sec = $('.bang'), root = document.documentElement, at = 0, landed = false, ready = false, held = false, auto = false, swipe = 0, finger = null, late = false, stepped = 0, go = function () {};
      var now = function () { return performance.now(); }, top = function () { return sec.getBoundingClientRect().top + scrollY; };

      /* One wheel or trackpad swipe is a stream of small movements that fades out over a second or two. It must count once, also when the stream is uneven.
         So look at the distance covered in the last 150 ms: a new swipe comes after a pause, or when that distance clearly grows again after fading. */
      var swiped = (function () {
        var list = [], peak = 0, low = Infinity, last = -1e4, size = 0, calm = 0, since = 0, begin = -1e4, last0 = -1e4, need = 60;
        return function (t, d) {
          var from = last, was = size, gap = t - from, sum = 0; last = t; size = d;
          if (gap > 60) calm = t + 160; // right after a gap the speed says little
          if (gap > 400) {
            list = []; since = t;
            if (gap < 2000 && was > 12 && d > 40 && d !== was) low = Infinity; // cut off at speed and back at speed: the page froze during one swipe. A new swipe starts gently, wheel clicks are all the same size
            else { peak = low = 0; need = 20; if (gap > 2000 || d >= 40) from = t - 16; }
          }
          if (t - last0 < 5) from = begin; else begin = from;
          last0 = t; list.push([from, t, d]); while (list[0][1] < t - 150) list.shift();
          list.forEach(function (m) { var len = Math.max(1, m[1] - m[0]); sum += m[2] * Math.min(1, (m[1] - Math.max(m[0], t - 150) + 1) / len); }); // a busy browser bundles movements: spread them over the time they took
          if (sum > low * 2.2 && sum - low > need) { peak = sum; low = Infinity; need = 60; since = t; return 'new'; }
          peak = Math.max(peak, sum); if (sum < peak * 0.7 && t > calm) low = Math.min(low, sum);
          if (sum < 40 || sum < peak * 0.45) since = t;
          return t - since > 1000 ? 'going' : '';
        };
      })();
      addEventListener('wheel', function (e) {
        var d = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? innerHeight : 1); if (!d) return;
        var s = swiped(e.timeStamp, d), ago = e.timeStamp - stepped; swipe = now();
        if (s === 'new' && ago > 800 || s === 'going' && ago > 1300) step(e.deltaY > 0 ? 1 : -1); // going: a mouse wheel turned without stopping
      }, { passive: true });
      addEventListener('touchstart', function (e) { finger = { y: e.touches[0].clientY, used: false }; late = false; }, { passive: true });
      addEventListener('touchmove', function (e) { swipe = now(); if (!finger || finger.used || !ready) return; var d = finger.y - e.touches[0].clientY; if (Math.abs(d) > 32) { finger.used = true; step(d > 0 ? 1 : -1); } }, { passive: true });
      addEventListener('touchend', function () { finger = null; if (late) { late = false; glide(); } }, { passive: true });
      addEventListener('touchcancel', function () { finger = null; }, { passive: true });
      addEventListener('click', function () { swipe = 0; if (held) free(); }, true); // links go where they point
      addEventListener('keydown', function (e) {
        if (!held || e.metaKey || e.ctrlKey || e.altKey) return; var on = e.target.closest && e.target.closest('a,button,input');
        var d = { ArrowDown: 1, PageDown: 1, ' ': on ? 0 : e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
        if (d) { e.preventDefault(); step(d); } else if (/^(Tab|Home|End|Escape)$/.test(e.key)) free();
      });
      addEventListener('resize', function () { if (ready) scrollTo(0, top()); });

      var still = function (e) { if (e.cancelable) e.preventDefault(); };
      /* The page itself is locked while it is held: browsers do not let a script cancel every wheel movement, so stopping the smooth scroll alone is not enough. */
      function hold() { held = true; root.style.scrollbarGutter = 'stable'; root.style.overflow = 'hidden'; if (GD.lenis) return; sec.style.touchAction = 'none'; addEventListener('touchmove', still, { passive: false }); }
      function free() { held = ready = false; root.style.overflow = root.style.scrollbarGutter = ''; if (GD.lenis) GD.lenis.start(); else { sec.style.touchAction = ''; removeEventListener('touchmove', still); } }
      function glide() {
        if (finger) { late = true; return; } // never pull the page out from under a finger
        var gap = top() - scrollY; if (landed || at > 3 || auto || !swipe || now() - swipe > 1500 || gap < -innerHeight * 0.5 || gap > innerHeight) return; // a long swipe may end a little past it
        landed = true; hold(); stepped = now(); go(Math.max(at, 1));
        var end = function () { if (!held) return; if (GD.lenis) GD.lenis.stop(); ready = true; };
        if (GD.lenis) { GD.lenis.scrollTo(top(), { duration: 0.85, lock: true, force: true, onComplete: end }); return; }
        var from = scrollY, k = { v: 0 }; gsap.to(k, { v: 1, duration: 0.7, ease: 'power3.out', onUpdate: function () { if (held) scrollTo(0, from + (top() - from) * k.v); }, onComplete: end });
      }
      function step(d) {
        if (!ready || now() - stepped < 800) return; stepped = now();
        if (d > 0) { if (at < 4) go(at + 1); return; }
        if (at > 3) return; if (at > 1) { go(at - 1); return; }
        free(); landed = false; swipe = 0; if (!GD.lenis) GD.scrollTo(Math.max(0, top() - innerHeight * 0.7));
      }

      mm.add({ wide: '(min-width: 761px)', slim: '(max-width: 760px)' }, function () {
        var pin = $('.bang-pin'), cards = $$('.stat'), bigs = $$('.big'), layer = $('.bang-big'), tw, back = false; layer.style.display = 'block';
        var counters = bigs.map(function () { return { v: 1 }; });
        var paint = function (i) {
          var t = $('b', bigs[i]), n = (GD.numbers || {})[t.dataset.live] || +t.textContent.replace(/\D/g, '');
          if (!bigs[i]._n || (GD.numbers || {})[t.dataset.live]) bigs[i]._n = n;
          var from = Math.pow(10, String(bigs[i]._n).length - 1); // same number of digits from start to end, so nothing jumps sideways
          t.textContent = Math.round(from + (bigs[i]._n - from) * counters[i].v).toLocaleString('en-US') + '+';
        };
        var tl = gsap.timeline({ paused: true });
        var low = function () { return pin.offsetHeight * 0.5; };
        gsap.set(cards, { opacity: 0, y: function () { return low() + 160; }, rotateX: -38, transformPerspective: 1100, transformOrigin: '50% 100%' });
        gsap.set(bigs, { opacity: 0 });
        bigs.forEach(function (b, i) {
          var t = i * 1.5;
          if (i) file(i - 1, t);
          tl.set(b, { opacity: 1 }, t + (i ? 0.3 : 0.01))
            .fromTo(b, { scale: 2.6, rotation: i % 2 ? 5 : -5 }, { scale: 1, rotation: 0, duration: 0.42, ease: 'power4.in', immediateRender: false }, t + (i ? 0.3 : 0.01))
            .call(function () { if (!back) GD.light.flash(0.85); }, null, t + (i ? 0.72 : 0.42))
            .fromTo(pin, { y: 0 }, { keyframes: { y: [14, -8, 4, 0] }, duration: 0.34, ease: 'power1.out', immediateRender: false }, t + (i ? 0.72 : 0.42))
            .fromTo(counters[i], { v: 0 }, { v: 1, duration: 0.85, ease: 'power3.out', onUpdate: paint, onUpdateParams: [i], immediateRender: false }, t + (i ? 0.4 : 0.1))
            .addLabel('s' + (i + 1), t + 1.4);
        });
        file(2, 4.5); tl.to(cards, { y: 0, rotateX: 0, duration: 0.95, ease: 'expo.inOut', stagger: 0.07 }, 4.9)
          .addLabel('seated', 5.9).fromTo(cards, { '--load': 0 }, { '--load': 1, duration: 1.1, ease: 'power2.inOut', stagger: 0.12 }, 5.3);
        function file(i, t) {
          tl.to(bigs[i], { x: function () { var r = $('.stat-num b', cards[i]).getBoundingClientRect(), p = pin.getBoundingClientRect(); return r.left + r.width / 2 - p.left - p.width / 2; }, y: function () { return low() + 40; }, scale: 0.17, duration: 0.62, ease: 'power3.inOut' }, t)
            .to(bigs[i], { opacity: 0, duration: 0.16 }, t + 0.5)
            .to(cards[i], { opacity: 1, duration: 0.2 }, t + 0.18).to(cards[i], { y: low, rotateX: -12, duration: i < 2 ? 0.7 : 0.25, ease: 'expo.out' }, t + 0.18);
        }
        var settle = gsap.delayedCall(1.4, function () { go(4); }).pause(), seated = gsap.delayedCall(1, function () { if (held) free(); }).pause();
        var run = function (time, sec, done) { if (tw) tw.kill(); tw = gsap.to(tl, { time: time, duration: sec, ease: 'none', onComplete: done }); };
        go = function (n) {
          if (n === at || auto) return; back = n < at; at = n; settle.pause();
          var to = n > 3 ? tl.duration() : tl.labels['s' + n], gap = Math.abs(to - tl.time());
          if (n > 3) seated.delay(Math.max(0.1, (tl.labels.seated - tl.time()) / 1.15)).restart(true);
          run(to, back ? Math.min(0.7, gap / 2) : gap / 1.15, n === 3 && !back ? function () { settle.restart(true); } : null);
        };
        var play = function (speed) { if (at > 3 && speed < 2) return; auto = true; at = 4; back = false; settle.pause(); run(tl.duration(), (tl.duration() - tl.time()) / speed); if (held) free(); }; // all three without swipes
        if (at > 3) { tl.progress(1, true); bigs.forEach(function (b, i) { counters[i].v = 1; paint(i); }); } // the window changed size after it had played
        else if (at) { tl.time(tl.labels['s' + at], true); bigs.forEach(function (b, i) { counters[i].v = 1; paint(i); }); }

        var land = function (s) { if (!landed && s.direction === 1) glide(); };
        ScrollTrigger.create({ trigger: sec, start: 'top 92%', end: 'top top', onEnter: land, onUpdate: land });
        var wait = gsap.delayedCall(0.45, function () { if (!at) go(1); }).pause();
        ScrollTrigger.create({ trigger: sec, start: 'top 55%', onEnter: function () { wait.restart(true); }, onLeaveBack: function () { wait.pause(); } }); // stopped with the section half in view
        var hurry = gsap.delayedCall(0.12, function () { if (sec.getBoundingClientRect().bottom < innerHeight * 0.45) play(9); }).pause();
        ScrollTrigger.create({
          trigger: sec, start: 'top 22%', end: 'bottom 40%',
          onEnter: function () { if (!landed && !finger && now() - swipe > 1500) play(1.2); }, // came by keyboard, link or scroll bar: nothing to swipe, so it plays through
          onLeave: function () { hurry.restart(true); }, onEnterBack: function () { hurry.pause(); } // scrolled on: folders must not stay half way
        });
        return function () { [settle, seated, wait, hurry].forEach(function (d) { d.kill(); }); if (tw) tw.kill(); tl.kill(); if (held) { free(); setTimeout(function () { scrollTo(0, top()); }, 120); } landed = false; layer.style.display = ''; };
      });
    }

    /* The statement lights up word by word. */
    function words() {
      $$('[data-words]').forEach(function (p) {
        p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
        if (!GD.reduce && window.gsap) gsap.to($$('.w', p), { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: true } });
      });
    }

    /* Class video painted in dots. The cursor is a lens, scrolling brings the whole picture online. */
    function film() {
      var box = $('#film'), v = $('video', box), b = $('.film-btn', box), seen = false, want = !GD.reduce;
      var label = function () { box.classList.toggle('paused', v.paused); b.setAttribute('aria-label', v.paused ? 'Play the video' : 'Pause the video'); };
      ['play', 'pause'].forEach(function (e) { v.addEventListener(e, label); }); box.classList.add('paused');
      b.addEventListener('click', function () { want = v.paused; if (want) v.play().catch(function () {}); else v.pause(); });
      var cv, ctx, tex, bad = !GD.tone || GD.reduce, m = { x: 0, y: 0, r: 0, t: 0 }, st = { p: 0 };
      new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) { if (want) v.play().catch(function () {}); if (!bad) requestAnimationFrame(frame); } else v.pause(); }, { rootMargin: '120px' }).observe(box);
      if (bad) return;
      cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d'); box.insertBefore(cv, b);
      var size = function () { var d = Math.min(1.25, devicePixelRatio || 1); cv.width = box.clientWidth * d; cv.height = box.clientHeight * d; cv._d = d; }; size(); addEventListener('resize', size);
      var poster = new Image(); poster.src = v.poster;
      gsap.to(st, { p: 1, ease: 'none', scrollTrigger: { trigger: '.who-stage', start: 'top 45%', end: 'bottom 85%', scrub: 0.5 } });
      if (GD.fine) { box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width * cv.width; m.y = (e.clientY - r.top) / r.height * cv.height; m.t = 230 * cv._d; }); box.addEventListener('pointerleave', function () { m.t = 0; }); }
      var n = 0, mid = document.createElement('canvas'), mx2 = mid.getContext('2d');
      function frame() {
        if (!seen || bad) return; requestAnimationFrame(frame); m.r += (m.t - m.r) * 0.12; if (n++ % 2) return;
        var src = v.readyState >= 2 ? v : poster.complete && poster.naturalWidth ? poster : null; if (!src) return;
        if (src === v) { if (!mid.width || mid.width !== Math.min(1280, v.videoWidth)) { mid.width = Math.min(1280, v.videoWidth); mid.height = mid.width * v.videoHeight / v.videoWidth; } mx2.drawImage(v, 0, 0, mid.width, mid.height); src = mid; }
        try { tex = GD.tone.texture(src, tex); } catch (e) { bad = true; cv.remove(); return; }
        GD.tone.draw(ctx, tex, { p: st.p, cell: 17 * cv._d, sw: v.videoWidth || poster.naturalWidth, sh: v.videoHeight || poster.naturalHeight, posY: 0.35, mx: m.x, my: m.y, mr: m.r > 6 ? m.r : 0 });
      }
    }

    /* Map: a camera flies from place to place, and every place we taught stays lit. */
    function route() {
      var sec = $('.route'), pin = $('.route-pin'), cv = $('.map'), ctx = cv.getContext('2d'), D = GD.mapDots; if (!D) return;
      sec.classList.add('is-route'); pin.classList.add('stick');
      var stops = $$('.stop').map(function (el) { return { el: el, x: +el.dataset.lon, y: +el.dataset.lat, wide: 'wide' in el.dataset }; }), N = stops.length;
      var btns = $$('.years button'), now = $('.years-now');
      var P = [], X = [], Y = [], G = [];
      ['indonesia', 'others'].forEach(function (k, g) { D[k].split(';').forEach(function (row) { var a = row.split(':'), j = +a[0]; a[1].split(',').forEach(function (s) { var q = s.split('-'), e = +(q[1] || q[0]); for (var i = +q[0]; i <= e; i++) { X.push(D.x0 + i * D.s + (j % 2 ? D.s / 2 : 0)); Y.push(D.y0 + j * D.h); G.push(g); } }); }); });
      var n = X.length, W = stops.map(function (s) { var a = new Float32Array(n); for (var i = 0; i < n; i++) { var dx = X[i] - s.x, dy = Y[i] - s.y; a[i] = s.wide ? Math.sqrt((X[i] - 106.8) * (X[i] - 106.8) + dy * dy) : Math.exp(-(dx * dx + dy * dy) / 1.1); } return a; });
      var ttl = $('h2', pin), box = { l: 0, r: 0, t: 0, b: 0 }, w, h, d, slim, pos = 0, target = 0, seen = false, t0 = 0;
      function size() { sec.style.height = 100 + N * (innerWidth < 761 ? 40 : 58) + 'vh'; d = Math.min(1.75, devicePixelRatio || 1); w = pin.clientWidth; h = pin.clientHeight; cv.width = w * d; cv.height = h * d; slim = w < 761; var pr = pin.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(ttl); var tr = g.getBoundingClientRect(); box = { l: tr.left - pr.left, r: tr.right - pr.left, t: tr.top - pr.top, b: tr.bottom - pr.top + 50 }; }
      size();
      var zoom = function (s) { return s.wide ? Math.min(w / (slim ? 47 : 62), h / 24) : Math.min(w, 1500) / (slim ? 13 : 20); };
      var BK = 10, buckets = []; for (var k = 0; k <= BK; k++) buckets.push([]);
      var col = []; for (k = 0; k <= BK; k++) { var f = k / BK, a = [70, 109, 138], b2 = [255, 255, 255]; col.push('rgba(' + a.map(function (v, i) { return Math.round(v + (b2[i] - v) * Math.pow(f, 0.8)); }) + ',' + (0.5 + 0.5 * f).toFixed(2) + ')'); }
      function arc(x, y, r, al) { ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); }
      function frame(t) {
        if (!seen) return; requestAnimationFrame(frame); var dt = Math.min(0.05, (t - t0) / 1000); t0 = t; pos += (target - pos) * (1 - Math.pow(0.0004, dt));
        var i = Math.min(N - 1, Math.floor(pos)), j = Math.min(N - 1, i + 1), fr = pos - i, e = GD.ease(fr), A = stops[i], B = stops[j];
        var far = Math.sqrt(Math.pow(A.x - B.x, 2) + Math.pow(A.y - B.y, 2)), za = zoom(A), zb = zoom(B), z = Math.exp(GD.lerp(Math.log(za), Math.log(zb), e)) * (1 - Math.sin(e * Math.PI) * Math.min(0.5, far * 0.03));
        var cx = GD.lerp(A.x, B.x, e), cy = GD.lerp(A.y, B.y, e), ox = w * (slim ? 0.5 : 0.66), oy = h * (slim ? 0.39 : 0.47), s = Math.max(0.62, z * D.s * 0.33);
        var lit = stops.map(function (_, q) { return GD.clamp(pos - q + 1, 0, 1); });
        ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h); buckets.forEach(function (b) { b.length = 0; });
        for (var p = 0; p < n; p++) {
          var x = (X[p] - cx) * z + ox; if (x < -9 || x > w + 9) continue; var y = -(Y[p] - cy) * z + oy; if (y < -9 || y > h + 9) continue;
          var L = 0; for (var q = 0; q < N; q++) if (lit[q] > 0) { var v; if (stops[q].wide) { if (G[p]) continue; var wave = lit[q] * 40, wd = W[q][p]; v = wd < wave ? 0.6 + 0.4 * Math.exp(-(wave - wd) * 0.35) : 0; } else v = W[q][p] * lit[q]; if (v > L) L = v; }
          var hx = Math.max(box.l - x, 0, x - box.r), hy = Math.max(box.t - y, 0, y - box.b), hq = hx * hx + hy * hy; if (hq < 4900) L *= Math.sqrt(hq) / 70; // land goes dim behind the title, so it stays easy to read
          buckets[Math.round(Math.min(1, L) * BK)].push(x, y, G[p] ? s * 0.72 : s);
        }
        for (var b = 0; b <= BK; b++) { var a = buckets[b]; if (!a.length) continue; ctx.fillStyle = col[b]; ctx.beginPath(); for (p = 0; p < a.length; p += 3) { var r = a[p + 2] * (0.8 + b / BK * 0.5); ctx.moveTo(a[p] + r, a[p + 1]); ctx.arc(a[p], a[p + 1], r, 0, 6.29); } ctx.fill(); }
        var sx = function (c) { return (c.x - cx) * z + ox; }, sy = function (c) { return -(c.y - cy) * z + oy; };
        ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.75)';
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.rect(box.l - 14, 0, box.r - box.l + 28, box.b + 8); ctx.clip('evenodd'); // flight lines and pins never cross the title
        for (q = 0; q < N - 1; q++) {
          var m = GD.ease(GD.clamp(pos - q, 0, 1)); if (!m || stops[q].wide || stops[q + 1].wide) continue; var x1 = sx(stops[q]), y1 = sy(stops[q]), x2 = sx(stops[q + 1]), y2 = sy(stops[q + 1]), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.28 - 20;
          ctx.globalAlpha = q < i - 1 ? 0.3 : 0.85; ctx.beginPath(); ctx.moveTo(x1, y1); for (var g = 0.04; g <= m + 0.001; g += 0.04) ctx.lineTo((1 - g) * (1 - g) * x1 + 2 * (1 - g) * g * mx + g * g * x2, (1 - g) * (1 - g) * y1 + 2 * (1 - g) * g * my + g * g * y2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        stops.forEach(function (c, q) {
          if (c.wide || lit[q] <= 0) return; var x = sx(c), y = sy(c), near = 1 - Math.min(1, Math.abs(pos - q) * 2.2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3 + near * 4, 0, 6.29); ctx.fill();
          if (near > 0) { ctx.lineWidth = 4; for (var g = 0; g < 3; g++) { var ph = (t / 1500 + 1 - g * 0.16) % 1; arc(x, y, 17 + g * 12, (near * (0.25 + 0.75 * Math.pow(1 - ph, 2))).toFixed(2)); } ctx.lineWidth = 2; }
        });
        ctx.restore();
      }
      var act = -1;
      function set(i) { if (i === act) return; act = i; stops.forEach(function (s, q) { s.el.classList.toggle('is', q === i); s.el.classList.toggle('past', q < i); }); btns.forEach(function (b, q) { b.classList.toggle('is', q === i); if (q === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
      set(0);
      var tr = ScrollTrigger.create({
        trigger: sec, start: 'top top', end: 'bottom bottom', onRefreshInit: size,
        onUpdate: function (s) { var u = s.progress * (N - 0.45), i = Math.min(N - 1, Math.floor(u)), f = GD.clamp((u - i - 0.45) / 0.55, 0, 1); target = Math.min(N - 1, i + f); set(Math.min(N - 1, Math.round(target))); now.style.transform = 'translateX(' + target / N * (now.parentNode.clientWidth - 2 * parseFloat(getComputedStyle(now.parentNode).paddingLeft)) + 'px)'; }
      });
      btns.forEach(function (b, i) { b.addEventListener('click', function () { GD.scrollTo(tr.start + (tr.end - tr.start) * (i + 0.2) / (N - 0.45)); }); });
      new IntersectionObserver(function (e) { var was = seen; seen = e[e.length - 1].isIntersecting; if (seen && !was) requestAnimationFrame(function (t) { t0 = t; frame(t); }); }).observe(pin);
    }

    /* File drawer: each project slides over the last one. */
    function drawer(mm) {
      mm.add('(min-width: 761px)', function () {
        var f = $$('.file'); f.forEach(function (el, i) { gsap.fromTo($('figure img', el), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 18%', scrub: 0.3 } }); if (f[i + 1]) gsap.to(el, { scale: 0.94 + i * 0.012, ease: 'none', scrollTrigger: { trigger: f[i + 1], start: 'top bottom', end: 'top 25%', scrub: true } }); });
      });
    }

    /* The film comes forward as you reach it, and the partner tiles come together from all sides. */
    function stage(mm) {
      gsap.fromTo('.film', { scale: 0.74, rotationX: 16, transformPerspective: 1300, transformOrigin: '50% 0%' }, { scale: 1, rotationX: 0, ease: 'none', scrollTrigger: { trigger: '.who-stage', start: 'top 98%', end: 'top 20%', scrub: 0.4 } });
      mm.add('(min-width: 761px)', function () {
        var from = [[-150, 90, -7], [190, -20, 8], [210, 90, -6], [-170, 170, 7], [140, 190, -5]];
        $$('.bento > li').forEach(function (li, i) { var o = from[i % 5]; gsap.fromTo(li, { x: o[0], y: o[1], rotation: o[2], scale: 0.9 }, { x: 0, y: 0, rotation: 0, scale: 1, ease: 'power1.out', scrollTrigger: { trigger: '.bento', start: (i > 2 ? 42 : 0) + '% 96%', end: (i > 2 ? 42 : 0) + '% 40%', scrub: 0.5 } }); });
      });
    }

    /* Photos of community classes: they start as one pile and spread over the table. With a mouse you can pick them up and move them. */
    function snaps() {
      var u = $('.pile'), all = $$('.snap', u), z = 4; if (!u || GD.reduce || !mm) return;
      mm.add('(min-width: 761px)', function () {
        var tl = gsap.timeline({ scrollTrigger: { trigger: u, start: 'top 48%', end: 'top -45%', scrub: 0.6, invalidateOnRefresh: true } });
        all.forEach(function (li, i) {
          li.removeAttribute('data-rise');
          tl.fromTo(li, { x: function () { return u.clientWidth / 2 - li.offsetLeft - li.offsetWidth / 2; }, y: function () { return 30 - li.offsetTop + i * 6; }, rotation: [9, -12, 6, -8, 13, -5][i % 6] }, { x: 0, y: 0, rotation: 0, duration: 0.5, ease: 'power2.inOut', immediateRender: true }, i * 0.1);
        });
      });
      if (!GD.fine) return; var held = null;
      all.forEach(function (li) {
        var p = { x: 0, y: 0, vx: 0, vy: 0 }, moved = false;
        li.addEventListener('dragstart', function (e) { e.preventDefault(); });
        li.addEventListener('pointerdown', function (e) { if (e.button || e.pointerType !== 'mouse') return; held = { p: p, li: li, x: e.clientX, y: e.clientY }; moved = false; });
        li.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
        p.move = function (e) { var dx = e.clientX - held.x, dy = e.clientY - held.y; if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return; if (!moved) { moved = true; li.style.zIndex = ++z; li.classList.add('held'); } p.vx = dx; p.vy = dy; p.x += dx; p.y += dy; held.x = e.clientX; held.y = e.clientY; p.set(); };
        p.set = function () { li.style.translate = p.x.toFixed(1) + 'px ' + p.y.toFixed(1) + 'px'; };
        p.drop = function () { li.classList.remove('held'); if (!moved) return; var glide = function () { if (held && held.p === p) return; p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx; p.y += p.vy; p.set(); if (Math.abs(p.vx) + Math.abs(p.vy) > 0.4) requestAnimationFrame(glide); }; glide(); };
      });
      addEventListener('pointermove', function (e) { if (held) held.p.move(e); }); addEventListener('pointerup', function () { if (!held) return; var h = held; held = null; h.p.drop(); });
    }

    /* Discs on a turntable. Drag, use the arrows, or tap a disc. */
    function ring() {
      var r = $('.ring'), ds = $$('.disc', r), items = $$('.ring-item'), n = ds.length, rot = GD.reduce ? 0 : 1.2, to = 0, on = 0, seen = false, drag = null, moved = 0, met = false, speed = 0;
      function show(i) { if (i === on) return; items[on].classList.remove('is'); on = i; items[i].classList.add('is'); }
      function draw() {
        var W = r.clientWidth, R = Math.min(W * 0.36, 560), flat = W < 761 ? 0.62 : 1; R = W < 761 ? W * 0.5 : R;
        ds.forEach(function (d, i) { var a = (i - rot) / n * Math.PI * 2, z = Math.cos(a), x = Math.sin(a); var k = 0.5 + 0.5 * (z + 1) / 2; d.style.transform = 'translate3d(' + x * R * flat + 'px,' + -(1 - z) * 34 + 'px,0) perspective(1200px) rotateY(' + -x * 46 + 'deg) scale(' + k.toFixed(3) + ')'; d.style.zIndex = Math.round(z * 10) + 10; d.firstChild.style.transform = 'rotate(' + (rot * 150 + i * 40) + 'deg)'; d.firstChild.style.setProperty('--spin', -rot * 90 + 'deg'); d.style.opacity = 0.35 + 0.65 * (z + 1) / 2; });
      }
      function loop() { if (!seen) return; var dl = to - rot; if (Math.abs(dl) > 0.0004) { rot += dl * 0.085; draw(); } requestAnimationFrame(loop); }
      function turn(v) { to = v; show(((Math.round(v) % n) + n) % n); if (GD.reduce) { rot = to; draw(); } }
      $$('[data-turn]').forEach(function (b) { b.addEventListener('click', function () { turn(Math.round(to) + +b.dataset.turn); }); });
      r.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, v: to }; moved = 0; });
      addEventListener('pointermove', function (e) { if (!drag) return; moved = Math.abs(e.clientX - drag.x); var was = to; to = drag.v - (e.clientX - drag.x) / 260; speed = speed * 0.6 + (to - was) * 0.4; });
      var up = function () { if (!drag) return; drag = null; turn(Math.round(to + GD.clamp(speed * 9, -2.4, 2.4))); speed = 0; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
      ds.forEach(function (d, i) { d.addEventListener('click', function () { if (moved > 8) return; var c = Math.round(to), k = ((i - c) % n + n) % n; turn(c + (k > n / 2 ? k - n : k)); }); });
      draw(); addEventListener('resize', draw); if (GD.reduce) return;
      new IntersectionObserver(function (e) { var was = seen; seen = e[e.length - 1].isIntersecting; if (seen && !met) { met = true; rot = to - 3.4; } if (seen && !was) loop(); }, { threshold: 0.12 }).observe(r);
    }

    /* Partner rows: they rest while off screen, and the button stops them. */
    function runs() {
      var u = $('.runs'), b = $('[data-run]'); if (!u || GD.reduce || !('IntersectionObserver' in window)) return;
      new IntersectionObserver(function (e) { var on = e[e.length - 1].isIntersecting; u.classList.toggle('off', !on); if (on) $$('img', u).forEach(function (i) { i.loading = 'eager'; }); }, { rootMargin: '500px 0px' }).observe(u);
      b.addEventListener('click', function () { b.setAttribute('aria-label', u.classList.toggle('still') ? 'Move the partners again' : 'Pause the moving partners'); });
    }
  };
})();
