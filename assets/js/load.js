/* Loading screen, shown once per visit (one browser tab session).
   The logo starts as large pixels and sharpens as the page really loads. Then the screen breaks into squares and
   the page takes over. GD.opened is a promise: page animations wait for it, so none of them plays behind the screen. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {}), root = document.documentElement, box = document.getElementById('load'), open;
  GD.opened = new Promise(function (done) { open = done; });
  function end() { root.classList.remove('loading', 'opening'); if (box) box.remove(); open(); }
  if (!box || !root.classList.contains('loading')) { end(); return; }
  try { sessionStorage.setItem('gd-opened', '1'); } catch (e) {}

  var MIN = 1500, SOFT = 2600, MAX = 5000; // shortest time, time after which pictures no longer hold it up, longest time
  var cv = box.querySelector('canvas'), c = cv.getContext('2d'), logo = box.querySelector('img');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK = '#101922', TINT = ['#ffffff', '#ffffff', '#ffffff', '#abbfd6', '#719cbc'];
  var need = 5, got = 0, pictures = false, t0 = 0, shown = 0, last = 0, W, H, D, maps = null, gone = 0;

  function step() { got++; }
  if (document.fonts && document.fonts.load) ['700 1em "Inter Tight"', 'italic 400 1em Rosarivo', '400 1em Poppins'].forEach(function (f) { document.fonts.load(f).then(step, step); }); else got += 3;
  if (logo.complete) step(); else { logo.onload = step; logo.onerror = step; }
  document.addEventListener('DOMContentLoaded', step);
  addEventListener('load', function () { pictures = true; });
  ['wheel', 'touchmove'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false }); });

  function size() { D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); maps = null; }
  function rnd(a, b) { var s = Math.sin(a * 41.3 + b * 289.1) * 43758.5; return s - Math.floor(s); }

  /* How much of the logo falls in each square, for three square sizes: 4c, 2c and c. */
  function measure() {
    var w = Math.min(340, W * 0.66), h = w * 163 / 444, u = Math.max(3, Math.round(w / 68));
    maps = { w: w, h: h, u: u, cols: Math.ceil(w / (u * 4)), rows: Math.ceil(h / (u * 4)), lv: [4, 2, 1].map(function (k) {
      var z = u * k, n = Math.ceil(w / (u * 4)) * 4 / k, m = Math.ceil(h / (u * 4)) * 4 / k, s = document.createElement('canvas'), a = [], i, j, x, y, q = 4;
      s.width = n * q; s.height = m * q; var g = s.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(logo, 0, 0, w / z * q, h / z * q);
      var d = g.getImageData(0, 0, n * q, m * q).data;
      for (j = 0; j < m; j++) for (i = 0; i < n; i++) { var t = 0; for (y = 0; y < q; y++) for (x = 0; x < q; x++) t += d[((j * q + y) * n * q + i * q + x) * 4 + 3]; a.push(t / (q * q * 255)); }
      return { z: z, n: n, a: a };
    }) };
  }

  function drawLogo(p, t, fade) {
    if (!maps) { if (!logo.naturalWidth) return; measure(); }
    var M = maps, ox = Math.round((W - M.w) / 2), oy = Math.round((H - M.h) / 2), big = M.u * 4, beat = Math.floor(t / 170);
    c.globalAlpha = fade;
    for (var j = 0; j < M.rows; j++) for (var i = 0; i < M.cols; i++) {
      // Each large square sharpens on its own, left ones first.
      var q = p * 1.75 - i / M.cols * 0.6 - rnd(i, j) * 0.15, x = ox + i * big, y = oy + j * big;
      if (q <= 0) continue;
      if (q >= 1) { c.save(); c.beginPath(); c.rect(x, y, big, big); c.clip(); c.drawImage(logo, ox, oy, M.w, M.h); c.restore(); continue; }
      var L = q < 0.34 ? 0 : q < 0.67 ? 1 : 2, m = M.lv[L], k = big / m.z;
      for (var b = 0; b < k; b++) for (var a = 0; a < k; a++) {
        var gx = i * k + a, gy = j * k + b, v = m.a[gy * m.n + gx]; if (v < 0.07) continue;
        var s = m.z * (0.45 + 0.55 * Math.min(1, v / 0.55)) - 1, r = rnd(gx + L, gy + (rnd(gy, gx) > 0.72 ? beat : 0));
        c.fillStyle = TINT[Math.floor(r * TINT.length)]; c.globalAlpha = fade * (0.55 + 0.45 * Math.min(1, v / 0.4));
        c.fillRect(x + a * m.z + (m.z - s) / 2, y + b * m.z + (m.z - s) / 2, s, s); c.globalAlpha = fade;
      }
    }
    c.globalAlpha = 1;
  }

  /* The screen comes apart in squares, top left first, the same way the slogan then comes together. */
  function drawExit(k) {
    var z = Math.max(34, Math.round(W / 26)), n = Math.ceil(W / z), m = Math.ceil(H / z);
    for (var j = 0; j < m; j++) for (var i = 0; i < n; i++) {
      var q = k * 1.6 - (i / n * 0.6 + j / m * 0.25) * 0.95 - rnd(i, j) * 0.22;
      if (q <= 0) { c.fillStyle = INK; c.fillRect(i * z, j * z, z + 0.5, z + 0.5); continue; }
      if (q >= 0.42) continue;
      var r = rnd(j + 3, i), s = z * (1 - q / 0.42); c.fillStyle = r < 0.62 ? INK : r < 0.8 ? '#194766' : r < 0.92 ? '#719cbc' : '#abbfd6';
      c.fillRect(i * z + (z - s) / 2, j * z + (z - s) / 2, s, s);
    }
  }

  function frame(t) {
    if (!root.classList.contains('loading') && !root.classList.contains('opening')) { end(); return; } // the no-script fallback took over
    if (!t0) { t0 = last = t; size(); }
    var dt = Math.min(60, t - last), age = t - t0; last = t;
    if (!gone) {
      var ready = got >= need && (pictures || age > SOFT) || age > MAX, goal = ready ? 1 : 0.12 + 0.7 * got / need;
      shown = Math.min(goal, shown + dt / MIN); // never faster than MIN, never ahead of what has loaded
      if (still) { if (ready) { end(); return; } }
      else { c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = INK; c.fillRect(0, 0, W, H); drawLogo(shown, age, 1); }
      if (shown >= 1) { gone = t + 260; root.classList.replace('loading', 'opening'); open(); }
    } else {
      var k = (t - gone) / 950; if (k >= 1) { end(); return; }
      if (k > 0) { box.style.background = 'none'; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); drawExit(k); if (k < 0.24) drawLogo(1, 0, 1 - k / 0.24); }
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', function () { if (t0) size(); });
  requestAnimationFrame(frame);
})();
