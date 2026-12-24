/* One pixel for every learner.
   Scrolling breaks the slogan into exactly as many pixels as there are learners. The same pixels then build
   the learners number, gather as one group per collaboration, build that number, spread over the map of
   Indonesia with the locations number, and finally land as the three photos.
   Scroll drives it in both directions. When the visitor stops, the pixels finish the shape they were closest to. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {});
  var VS = 'attribute vec3 A,B;attribute vec4 C,D,N;uniform vec2 R,oA,oB,M;uniform float T,K,Z,F,G,L;varying vec4 v;' +
    'void main(){float e=clamp(K*1.5-(N.x*.62+.38*clamp(A.x/R.x,0.,1.))*.5,0.,1.);e=e*e*(3.-2.*e);float air=sin(e*3.14159);' +
    'vec2 a=A.xy+oA,b=B.xy+oB,w=b-a,p=mix(a,b,e);p+=air*vec2(-w.y,w.x)*(N.y-.5)*.6;' +
    'vec2 q=p*.0042;p+=air*(30.+110.*N.z)*vec2(sin(q.y*3.1+T*.7+N.w*2.),cos(q.x*2.7-T*.6+N.y*2.));' +
    'vec2 o=p-M;float l=length(o)+.001,f=max(0.,1.-l/F);p+=o/l*f*f*G*(.3+N.z);' +
    // a few pixels pass close to the camera while they travel, which gives the cloud its depth
    'float s=mix(A.z,B.z,e)*(1.+air*N.w*N.w*N.w*3.2);gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=max(1.,s*Z);' +
    'v=mix(C,D,e);v.a*=L*(.9+.1*sin(T*2.2+N.w*40.))*(1.-.35*air*N.y);v.rgb*=v.a;}';
  var FS = 'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}';
  var TONES = [[255, 255, 255], [171, 191, 214], [113, 156, 188]];

  GD.swarm = function () {
    var $ = GD.$, $$ = GD.$$, h = $('.slogan'), sec = $('.bang'), pin = $('.bang-pin'), layer = $('.bang-big'), bigs = $$('.big'), cards = $$('.stat');
    if (GD.reduce || !sec || !GD.program) return;
    var cv = document.createElement('canvas'), gl, pr;
    try { gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true }); pr = gl && GD.program(gl, FS, VS); } catch (e) { gl = null; }
    if (!gl) return;
    cv.id = 'swarm'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    sec.classList.add('is-swarm'); pin.classList.add('stick');
    var loc = {}; ['A', 'B', 'C', 'D', 'N'].forEach(function (k) { loc[k] = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(loc[k]); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var STEPS = [1, 3, 4]; // which shape belongs to which number
    var n = 0, W, H, d, shapes = [], seed = gl.createBuffer(), tint, ready = false, on = false, pos = 0, last = 0, still = 0, lastY = -1, heroTop = 0, top = 0, room = 1, pinH = 0, hit = -1, width = 0;
    var mouse = { x: -999, y: -999, tx: -999, ty: -999, g: 0, f: 130 };
    var photos = cards.map(function (c) { return $('.stat-photo img', c); }), boxes = cards.map(function (c) { return $('.stat-photo', c); });
    var value = function (k) { return (GD.numbers || {})[k] || parseInt($('.stat-num [data-live="' + k + '"]').textContent.replace(/\D/g, ''), 10); };

    /* Spread n points evenly over the ink of a painted text. */
    function ink(src, want) {
      var w = src.width, hh = src.height, data = src.getContext('2d').getImageData(0, 0, w, hh).data, area = 0, i, pts, s, x, y;
      for (i = 3; i < data.length; i += 4) if (data[i] > 110) area++;
      s = Math.sqrt(area / want) * 0.985;
      for (var t = 0; t < 14; t++) { pts = []; for (y = s / 2; y < hh; y += s) for (x = s / 2; x < w; x += s) if (data[((y | 0) * w + (x | 0)) * 4 + 3] > 110) pts.push([x, y]); if (pts.length <= want) break; s *= 1.008; }
      var full = pts.length; while (pts.length > want) pts.splice(Math.random() * pts.length | 0, 1);
      while (pts.length < want) { var p = pts[Math.random() * full | 0] || [w / 2, hh / 2]; pts.push([p[0] + (Math.random() - 0.5) * s, p[1] + (Math.random() - 0.5) * s]); }
      return { pts: pts, s: s };
    }
    function word(el, want, dx, dy) { var box = el.getBoundingClientRect(), r = ink(GD.paintText(el, 0, 1, 0, 0, '#fff').canvas, want); r.pts.forEach(function (p) { p[0] += box.left + dx + (Math.random() - 0.5) * r.s * 0.3; p[1] += box.top + dy + (Math.random() - 0.5) * r.s * 0.3; p[2] = r.s * 0.94; }); return r.pts; }
    /* Same order from left to right in every shape, with some mixing, so the cloud flows instead of exploding. */
    function put(i, pts) {
      pts.forEach(function (p) { p.k = p[0] + (Math.random() - 0.5) * W * 0.3; }); pts.sort(function (a, b) { return a.k - b.k; });
      var P = new Float32Array(n * 3), C = new Uint8Array(n * 4);
      for (var j = 0; j < n; j++) { var p = pts[j], c = p[3] || TONES[tint[j]]; P[j * 3] = p[0]; P[j * 3 + 1] = p[1]; P[j * 3 + 2] = p[2]; C[j * 4] = c[0]; C[j * 4 + 1] = c[1]; C[j * 4 + 2] = c[2]; C[j * 4 + 3] = c[3] == null ? 255 : c[3]; }
      var s = shapes[i] || (shapes[i] = { p: gl.createBuffer(), c: gl.createBuffer() });
      gl.bindBuffer(gl.ARRAY_BUFFER, s.p); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, s.c); gl.bufferData(gl.ARRAY_BUFFER, C, gl.STATIC_DRAW);
    }
    function inPin(el) { var x = 0, y = 0; for (var e = el; e && e !== pin; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight }; }

    function measure() { heroTop = $('.hero').offsetTop; top = sec.offsetTop; pinH = pin.offsetHeight; room = Math.max(1, sec.offsetHeight - pinH); }
    function build() {
      width = innerWidth; W = cv.clientWidth; H = cv.clientHeight; d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); measure();
      var want = GD.clamp(value('learners'), 1500, 16000), i;
      if (want !== n) {
        n = want; tint = new Uint8Array(n); var N = new Uint8Array(n * 4);
        for (i = 0; i < n * 4; i++) N[i] = Math.random() * 256; for (i = 0; i < n; i++) { var r = Math.random(); tint[i] = r < 0.7 ? 0 : r < 0.9 ? 1 : 2; }
        gl.bindBuffer(gl.ARRAY_BUFFER, seed); gl.bufferData(gl.ARRAY_BUFFER, N, gl.STATIC_DRAW);
      }
      layer.style.transform = 'none'; var pb = pin.getBoundingClientRect();
      put(0, word(h, n, 0, scrollY));
      put(1, word($('b', bigs[0]), n, -pb.left, -pb.top));
      put(3, word($('b', bigs[1]), n, -pb.left, -pb.top));

      // One round group per collaboration.
      var groups = GD.clamp(value('collaborations'), 12, 120), each = n / groups, rad = Math.min(W, pinH) * 0.3 / Math.sqrt(groups), pts = [];
      for (i = 0; i < n; i++) { var g = Math.floor(i / each), q = (i % each) / each, ga = g * 2.39996, gr = Math.sqrt((g + 0.5) / groups), a = i * 2.39996, rr = Math.sqrt(q) * rad; pts.push([W / 2 + Math.cos(ga) * gr * W * 0.45 + Math.cos(a) * rr, pinH / 2 + Math.sin(ga) * gr * pinH * 0.42 + Math.sin(a) * rr, rad * 1.5 / Math.sqrt(each)]); }
      put(2, pts);

      // The map: every land dot of Indonesia gets one pixel, with the number standing under it.
      var nb = $('b', bigs[2]), nbTop = nb.getBoundingClientRect().top - pb.top, D = GD.mapDots, land = [], sky = Math.min(96, pinH * 0.12), z = Math.min(W * 0.94 / 46.5, Math.max(120, nbTop - sky) / 16.2), mid = Math.max(sky + (nbTop - sky) / 2, nbTop - 8.1 * z - 34);
      if (D) D.indonesia.split(';').forEach(function (row) {
        var s = row.split(':'), j = +s[0], y = mid - (D.y0 + j * D.h + 2.6) * z;
        s[1].split(',').forEach(function (u) { u = u.split('-'); for (var c = +u[0]; c <= +(u[1] || u[0]); c++) land.push([W / 2 + (D.x0 + c * D.s + (j % 2 ? D.s / 2 : 0) - 118) * z, y, Math.max(1, z * D.s * 0.74)]); });
      });
      if (land.length > n * 0.7) land = land.filter(function () { return Math.random() < n * 0.7 / land.length; });
      put(4, land.concat(word(nb, n - land.length, -pb.left, -pb.top)));
      snaps(); ready = true;
    }
    /* The photos, cut into pixels that carry the photo's own colours. */
    function snaps() {
      var pts = [], part = Math.floor(n / boxes.length);
      boxes.forEach(function (b, k) {
        var r = inPin(b), s = Math.sqrt(r.w * r.h / part), cols = Math.max(1, Math.round(r.w / s)), rows = Math.max(1, Math.floor(part / cols)), cw = r.w / cols, ch = r.h / rows, im = photos[k], data = null;
        if (im.complete && im.naturalWidth) { var c = document.createElement('canvas'), x = c.getContext('2d'), f = Math.max(cols / im.naturalWidth, rows * (cw && ch / cw) / im.naturalHeight), ar = r.w / r.h, iw = im.naturalWidth, ih = im.naturalHeight, sw = Math.min(iw, ih * ar), sh = Math.min(ih, iw / ar); c.width = cols; c.height = rows; x.imageSmoothingQuality = 'high'; x.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, cols, rows); data = x.getImageData(0, 0, cols, rows).data; }
        for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) { var o = (j * cols + i) * 4; pts.push([r.x + (i + 0.5) * cw, r.y + (j + 0.5) * ch, Math.max(cw, ch) * 1.06, data ? [data[o], data[o + 1], data[o + 2]] : [25, 71, 102]]); }
      });
      var full = pts.length; while (pts.length < n) pts.push(pts[Math.random() * full | 0].slice()); put(5, pts);
    }

    /* Where the scroll position says we should be, in shapes. */
    function aim(y) {
      var g = (y - heroTop) / Math.max(1, top - heroTop); if (g < 1) return GD.clamp((g - 0.03) / 0.85, 0, 1);
      var p = GD.clamp((y - top) / room, 0, 1), f = function (a, b) { return GD.clamp((p - a) / (b - a), 0, 1); };
      return 1 + f(0.1, 0.36) * 2 + f(0.46, 0.66) + f(0.76, 0.95);
    }
    function rest(t) { var r = Math.round(t); return r === 2 ? (t >= 2 ? 3 : 1) : r; }

    function dress(pinTop) {
      h.style.opacity = pos > 0 ? Math.max(0, 1 - pos / 0.05) : '';
      layer.style.transform = 'translateY(' + -Math.max(0, pinTop) + 'px)';
      bigs.forEach(function (b, i) { var v = GD.clamp(1.25 - Math.abs(pos - STEPS[i]) / 0.3, 0, 1), s = b._l || (b._l = $('span', b)); s.style.opacity = v; s.style.transform = 'translateY(' + ((1 - v) * 36).toFixed(1) + 'px)'; });
      var c = pos - 4;
      cards.forEach(function (k, i) { var v = GD.expo(GD.clamp(c * 1.55 - i * 0.13, 0, 1)); k.style.opacity = GD.clamp(c * 5 - i * 0.6, 0, 1); k.style.transform = v < 1 ? 'perspective(1100px) translateY(' + ((1 - v) * H * 0.6).toFixed(1) + 'px) rotateX(' + (-34 * (1 - v)).toFixed(2) + 'deg)' : 'none'; k.style.setProperty('--load', GD.clamp(c * 1.5 - 0.42 - i * 0.05, 0, 1).toFixed(3)); photos[i].style.opacity = GD.clamp((pos - 4.86) / 0.08, 0, 1); });
      cv.style.visibility = pos > 0 && pos < 5 ? 'visible' : 'hidden';
    }
    function frame(t) {
      if (!on) return; requestAnimationFrame(frame); if (!ready) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016), y = scrollY, pinTop = Math.max(0, top - y); last = t;
      if (y !== lastY) { lastY = y; still = t; }
      var to = aim(y); if (t - still > 170) to = rest(to);
      var was = pos, step = (to - pos) * (1 - Math.exp(-dt * 7)); pos += GD.clamp(step, -3.4 * dt, 3.4 * dt); if (Math.abs(to - pos) < 0.0006) pos = to;
      if (y > top + room + H * 0.4) pos = 5;
      if (was !== pos || frame.first) { dress(pinTop); frame.first = false; } else if (pinTop > 0) layer.style.transform = 'translateY(' + -pinTop + 'px)';
      var r = rest(pos); if (Math.abs(pos - r) < 0.03 && r !== hit) { hit = r; if (r && r < 5) GD.light.flash(0.3); }
      if (pos <= 0 || pos >= 5) return;
      var m = mouse, e = 1 - Math.exp(-dt * 11); m.x += (m.tx - m.x) * e; m.y += (m.ty - m.y) * e; m.f += (130 - m.f) * (1 - Math.exp(-dt * 2.4)); m.g += ((m.tx > -900 ? 52 : 0) - m.g) * (1 - Math.exp(-dt * 3));
      var i = Math.min(4, Math.floor(pos)), A = shapes[i], B = shapes[i + 1];
      var bind = function (buf, k, size, type, norm) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(loc[k], size, type, norm, 0, 0); };
      bind(A.p, 'A', 3, gl.FLOAT, false); bind(B.p, 'B', 3, gl.FLOAT, false); bind(A.c, 'C', 4, gl.UNSIGNED_BYTE, true); bind(B.c, 'D', 4, gl.UNSIGNED_BYTE, true); bind(seed, 'N', 4, gl.UNSIGNED_BYTE, true);
      gl.uniform2f(pr.u('R'), W, H); gl.uniform2f(pr.u('oA'), 0, i ? 0 : -y); gl.uniform2f(pr.u('oB'), 0, 0); gl.uniform2f(pr.u('M'), m.x, m.y);
      gl.uniform1f(pr.u('T'), t / 1000 % 1000); gl.uniform1f(pr.u('K'), pos - i); gl.uniform1f(pr.u('Z'), d); gl.uniform1f(pr.u('F'), m.f); gl.uniform1f(pr.u('G'), m.g); gl.uniform1f(pr.u('L'), Math.min(GD.clamp(pos / 0.05, 0, 1), GD.clamp((5 - pos) / 0.05, 0, 1)));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, n);
    }
    function wake(v) { if (v === on) return; on = v; if (on) { last = performance.now(); frame.first = true; requestAnimationFrame(frame); } else cv.style.visibility = 'hidden'; }

    if (GD.fine) { addEventListener('pointermove', function (e) { if (mouse.tx < -900) { mouse.x = e.clientX; mouse.y = e.clientY; } mouse.tx = e.clientX; mouse.ty = e.clientY; }, { passive: true }); document.documentElement.addEventListener('pointerleave', function () { mouse.tx = -999; }); }
    pin.addEventListener('pointerdown', function (e) { mouse.x = mouse.tx = e.clientX; mouse.y = mouse.ty = e.clientY; mouse.f = 420; mouse.g = 260; if (!GD.fine) setTimeout(function () { mouse.tx = -999; }, 500); }, { passive: true });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ready = false; cv.remove(); pos = 5; dress(0); h.style.opacity = ''; sec.classList.remove('is-swarm'); pin.classList.remove('stick'); });

    var seen = [0, 0], io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target === sec ? 1 : 0] = e.isIntersecting; }); wake(!!(seen[0] || seen[1])); }, { rootMargin: '10% 0px' });
    var redo = function () { if (!document.fonts || on || !ready) build(); else build(); frame.first = true; };
    Promise.all([document.fonts.ready, GD.opened]).then(function () {
      setTimeout(function () {
        photos.forEach(function (im) { im.loading = 'eager'; if (!im.complete) im.addEventListener('load', function () { if (ready) snaps(); }, { once: true }); });
        build(); pos = aim(scrollY); if (scrollY > top + room) pos = 5; dress(Math.max(0, top - scrollY)); io.observe($('.hero')); io.observe(sec);
      }, 60);
    });
    var rs; addEventListener('resize', function () { if (innerWidth === width) return; clearTimeout(rs); rs = setTimeout(redo, 220); });
    if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', function () { if (ready) measure(); });
    GD.onNumbers = redo; // called when the Google Sheet brings new numbers
    GD.swarmState = function () { return { pos: pos, n: n, ready: ready }; };
  };
})();
