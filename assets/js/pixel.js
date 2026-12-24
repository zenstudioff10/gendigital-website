/* Pixel text.
   The slogan starts as loose square pixels that sharpen into words. After that the cursor (or a finger)
   breaks the letters it crosses back into pixels, pushes them along, and they settle again.
   Every other big heading does the same once the cursor touches it.
   The real heading stays in the page the whole time, so it can be read, selected and translated. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {});
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D s,h;uniform vec2 r,g;uniform float c,px;' +
    'vec4 H(vec2 q){return texture2D(h,q/(g*c));}' +
    'float rnd(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}' +
    'void main(){vec2 q=vec2(v.x,1.-v.y)*r;float S=c*4.,z=0.;vec4 e=H((floor(q/S)+.5)*S);' +
    'if(e.r>.6)z=S;else{e=H((floor(q/S*2.)+.5)*S*.5);if(e.r>.3)z=S*.5;else{e=H((floor(q/c)+.5)*c);if(e.r>.05)z=c;}}' +
    'if(z<1.){gl_FragColor=texture2D(s,q/r);return;}' +
    'vec2 id=floor(q/z),m=(id+.5)*z,l=abs(fract(q/z)-.5);float n=rnd(id+z);' +
    'vec2 o=m-(e.gb-.5)*2.*e.r*S*(.5+1.5*n);float a=0.;' +
    'for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture2D(s,(o+(vec2(float(i),float(j))-1.5)*z*.25)/r).a;a/=16.;' +
    'float k=.5*mix(.45,1.,smoothstep(.08,.6,a))-px/z;float on=step(.09,a)*step(max(l.x,l.y),k)*step(.5,e.a);' +
    'vec3 col=n<.6?vec3(1.):n<.86?vec3(.671,.749,.839):vec3(.443,.612,.737);' +
    'float al=on*mix(.55,1.,smoothstep(.15,.5,a));gl_FragColor=vec4(col*al,al);}';

  function surface() {
    var cv = document.createElement('canvas'), gl = null, pr;
    try { gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true }); pr = gl && GD.program(gl, FS); } catch (e) { gl = null; }
    if (gl) cv.addEventListener('webglcontextlost', function () { cv.lost = true; });
    return gl ? { cv: cv, gl: gl, pr: pr } : null;
  }
  var hub = null; // headings share one drawing surface, because a browser only allows a few

  GD.pixelText = function (el, zone, quiet) {
    if (GD.reduce || !GD.program || !el.offsetWidth) { el.classList.add('on'); return; }
    var S = quiet ? hub || (hub = surface()) : surface();
    if (!S || S.cv.lost) { el.classList.add('on'); return; }
    var gl = S.gl, pr = S.pr, cv = quiet ? document.createElement('canvas') : S.cv, ctx = quiet ? cv.getContext('2d') : null;
    cv.className = 'tone-ink'; cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
    var tex = gl.createTexture(), map = gl.createTexture();
    [tex, map].forEach(function (t) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
    var c, pad, W, H, gw, gh, heat, vx, vy, img, live = false, last = 0, at = null, width = 0, words = '';

    function build() {
      var fs = parseFloat(getComputedStyle(el).fontSize), d = Math.min(window.devicePixelRatio || 1, 2), box = el.getBoundingClientRect();
      width = innerWidth; words = el.textContent; c = Math.max(4, Math.round(fs / (quiet ? 13 : 17))); pad = c * 8;
      gw = Math.ceil((box.width + pad * 2) / c); gh = Math.ceil((box.height + pad * 2) / c); W = gw * c; H = gh * c;
      heat = new Float32Array(gw * gh); vx = new Float32Array(gw * gh); vy = new Float32Array(gw * gh); img = new Uint8Array(gw * gh * 4);
      var src = GD.paintText(el, pad, d, W, H).canvas;
      cv.width = src.width; cv.height = src.height; cv.style.cssText = 'width:' + W + 'px;height:' + H + 'px;left:' + -pad + 'px;top:' + -pad + 'px';
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
    function show(v) { live = v; cv.style.visibility = v ? 'visible' : 'hidden'; el.classList.toggle('px', v); if (v) { last = 0; requestAnimationFrame(frame); } }
    function frame(t) {
      if (!live) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, any = false, w = cv.width, hh = cv.height; last = t;
      for (var i = 0, n = heat.length; i < n; i++) {
        var h = heat[i]; if (h > 0) { any = true; h = heat[i] = h - dt * 0.95; if (h < 0) h = heat[i] = 0; var f = Math.exp(-dt * 2.2); vx[i] *= f; vy[i] *= f; }
        img[i * 4] = Math.min(1, h) * 255; img[i * 4 + 1] = 127.5 + vx[i] * 127; img[i * 4 + 2] = 127.5 + vy[i] * 127; img[i * 4 + 3] = h > 1.25 ? 0 : 255;
      }
      if (quiet) { if (S.cv.width < w) S.cv.width = w; if (S.cv.height < hh) S.cv.height = hh; }
      gl.viewport(0, 0, w, hh);
      gl.uniform1i(pr.u('s'), 0); gl.uniform1i(pr.u('h'), 1); gl.uniform2f(pr.u('r'), W, H); gl.uniform2f(pr.u('g'), gw, gh); gl.uniform1f(pr.u('c'), c); gl.uniform1f(pr.u('px'), 0.6);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, map); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (quiet) { ctx.clearRect(0, 0, w, hh); ctx.drawImage(S.cv, 0, S.cv.height - hh, w, hh, 0, 0, w, hh); }
      if (any) requestAnimationFrame(frame); else { el.classList.add('on'); show(false); }
    }
    function stamp(x, y, dx, dy, power) {
      var R = c * 8, sp = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / sp, uy = dy / sp, hit = false;
      for (var j = Math.max(0, Math.floor((y - R) / c)), je = Math.min(gh - 1, Math.floor((y + R) / c)); j <= je; j++)
        for (var i = Math.max(0, Math.floor((x - R) / c)), ie = Math.min(gw - 1, Math.floor((x + R) / c)); i <= ie; i++) {
          var a = (i + 0.5) * c - x, b = (j + 0.5) * c - y, q = 1 - Math.sqrt(a * a + b * b) / R; if (q <= 0) continue;
          var k = j * gw + i, v = Math.min(1.1, q * 1.45) * power; hit = true;
          if (v > heat[k]) { heat[k] = v; vx[k] = ux * power; vy[k] = uy * power; }
        }
      if (hit && !live) show(true);
    }
    function glide(x, y) { // fill the gap between two pointer positions, so fast moves leave no holes
      if (at) { var dx = x - at.x, dy = y - at.y, sp = Math.sqrt(dx * dx + dy * dy); if (sp < 1) return; var n = Math.min(24, Math.ceil(sp / (c * 3))), pw = GD.clamp(0.5 + sp / 50, 0, 1); for (var i = 1; i <= n; i++) stamp(at.x + dx * i / n, at.y + dy * i / n, dx, dy, pw); }
      at = { x: x, y: y };
    }
    function move(e) {
      if (width !== innerWidth || words !== el.textContent) { if (!quiet || live) return; build(); cv.style.visibility = 'hidden'; }
      var b = el.getBoundingClientRect(); ghost = true; glide(e.clientX - b.left + pad, e.clientY - b.top + pad);
    }
    var ghost = false;

    build();
    zone.addEventListener('pointermove', move, { passive: true });
    zone.addEventListener('pointerleave', function () { at = null; });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); show(false); el.classList.add('on'); zone.removeEventListener('pointermove', move); });
    if (quiet) { cv.style.visibility = 'hidden'; return; }

    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) { var k = j * gw + i; heat[k] = 1.3 + i / gw * 0.75 + j / gh * 0.5 + Math.random() * 0.14; }
    show(true);
    zone.addEventListener('pointerdown', function (e) { at = null; var b = el.getBoundingClientRect(); stamp(e.clientX - b.left + pad, e.clientY - b.top + pad, 0, -1, 1.1); }, { passive: true });
    // One pass across the words, so people without a mouse see it and people with one get the idea.
    setTimeout(function () {
      if (ghost || document.hidden || scrollY > 8) return; at = null;
      GD.run(1500, function (t) { if (ghost || scrollY > 8) return; glide(pad + (W - pad * 2) * (-0.05 + 1.1 * t), H * (0.32 + 0.36 * t + 0.06 * Math.sin(t * 9))); }, function () { at = null; });
    }, 4200);
    var rs; addEventListener('resize', function () { if (innerWidth === width) return; show(false); el.classList.add('on'); clearTimeout(rs); rs = setTimeout(build, 200); });
  };

  /* Every other big heading: built the first time the cursor touches it. */
  GD.touchText = function () {
    if (GD.reduce || !GD.fine) return;
    GD.$$('main h1, main h2, .foot h2').forEach(function (h) {
      if (h.closest('dialog,.book,.pg') || h.classList.contains('slogan') || h.classList.contains('sr')) return;
      h.addEventListener('pointerenter', function go() {
        if (GD.$('.tone-ink', h) || (h.hasAttribute('data-tone-text') && !h.classList.contains('on'))) return;
        h.removeEventListener('pointerenter', go);
        if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
        GD.pixelText(h, h, true);
      });
    });
  };
})();
