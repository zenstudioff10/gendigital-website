/* GenDigital Academy: shared motion system.
   One idea runs through the whole site: things go from offline to online.
   Text, photos and places start as coarse dots, then light passes over and they turn sharp. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {});
  var root = document.documentElement;
  var $ = (GD.$ = function (s, c) { return (c || document).querySelector(s); });
  var $$ = (GD.$$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); });
  GD.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  GD.fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  GD.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  GD.lerp = function (a, b, t) { return a + (b - a) * t; };
  GD.ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  GD.expo = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  var dpr = function () { return Math.min(window.devicePixelRatio || 1, 2); };

  function program(gl, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}'], [gl.FRAGMENT_SHADER, fs]].forEach(function (d) {
      var s = gl.createShader(d[0]);
      gl.shaderSource(s, d[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'q');
    var loc = gl.getAttribLocation(p, 'q');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var cache = {};
    p.u = function (n) { return n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n)); };
    return p;
  }

  GD.program = program;

  /* 1. The light: a fixed background of curved, glowing sheets.
     Sections steer it with data-light="brightness,angle,position,strength,centred(0 or 1)". */
  GD.light = (function () {
    var api = { set: function () {}, flash: function () {}, rest: function () {}, ok: false };
    var cv = $('#light'); if (!cv) return api;
    var gl; try { gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) {}
    if (!gl) return api;
    // n: on narrow screens text fills the width, so the beams are dimmer there.
    // Colours are the five from the brand PDF, in order: near black, #101922, #194766, #719cbc, #abbfd6, white.
    var FS = 'precision highp float;varying vec2 v;uniform vec2 r;uniform vec3 c;uniform float t,b,a,o,k,f,m;' +
      'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
      'vec3 pal(float x){vec3 c=mix(vec3(.027,.039,.059),vec3(.063,.098,.133),smoothstep(0.,.16,x));' +
      'c=mix(c,vec3(.098,.278,.4),smoothstep(.12,.42,x));c=mix(c,vec3(.443,.612,.737),smoothstep(.4,.7,x));' +
      'c=mix(c,vec3(.671,.749,.839),smoothstep(.66,.86,x));return mix(c,vec3(.95,.957,.98),smoothstep(.84,1.06,x));}' +
      // one broad curved beam: bright core, long soft fall on one side, short fall on the other
      'float beam(vec2 p,float off,float bend,float lo,float hi){float d=p.y-(off+bend*p.x*p.x+.05*sin(p.x*1.9+t*.5));float w=d>0.?hi:lo;return exp(-d*d/(w*w));}' +
      'void main(){vec2 p=(v-.5)*vec2(r.x/r.y,1.),u=p-c.xy;float near=c.z*exp(-dot(u,u)*7.);p-=u*near;float s=sin(a),g=cos(a);vec2 q=mat2(g,-s,s,g)*p;' +
      'float side=k*(beam(q,o+.04*sin(t*.3),.38,.2,.5)*.98+beam(q*vec2(1.,-1.),o+.78,.22,.09,.26)*.3);' +
      // centred pages: a dark lens in the middle with the beam bent around it, as on the PDF poster
      'float d=length((q-vec2(.16,.1+.03*sin(t*.4)))*vec2(.62,1.))-(.62+o+.02*sin(q.x*2.+t*.5));float ring=k*1.08*exp(-d*d/(d>0.?.09:.05));' +
      // words sit on the dark part: left aligned pages keep the bright core to the right
      'side*=mix(.5,1.,smoothstep(.42,.98,v.x)*smoothstep(.1,.8,v.y));ring*=mix(.42,1.,clamp(smoothstep(.43,.52,abs(v.x-.5))+smoothstep(.3,.02,v.y)*smoothstep(.12,.5,abs(v.x-.5))+smoothstep(.9,1.,v.y)*.3,0.,1.));' +
      'float n=smoothstep(1.1,.7,r.x/r.y);side*=1.-.5*n;ring*=1.-.16*n;float x=b*.1*(.4+.8*v.y)+mix(side,ring,m)+f*exp(-dot(p,p)*2.2)+near*.07;' +
      'gl_FragColor=vec4(pal(x)+(h(gl_FragCoord.xy+t)-.5)*.02,1.);}';
    var pr; try { pr = program(gl, FS); } catch (e) { return api; }
    var cur = { b: 1, a: -0.5, o: 0, k: 1, m: 0 }, to = { b: 1, a: -0.5, o: 0, k: 1, m: 0 }, flash = 0, last = 0, T = 20, vis = true, lean = 0, pt = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
    function size() {
      var s = Math.min(0.5, 900 / innerWidth);
      cv.width = Math.max(2, Math.round(innerWidth * s)); cv.height = Math.max(2, Math.round(innerHeight * s));
      gl.viewport(0, 0, cv.width, cv.height); if (GD.reduce) draw();
    }
    function draw() {
      gl.uniform2f(pr.u('r'), cv.width, cv.height); gl.uniform1f(pr.u('t'), T);
      gl.uniform1f(pr.u('b'), cur.b); gl.uniform1f(pr.u('a'), cur.a + lean); gl.uniform3f(pr.u('c'), pt.x, pt.y, pt.z); gl.uniform1f(pr.u('o'), cur.o);
      gl.uniform1f(pr.u('k'), cur.k); gl.uniform1f(pr.u('m'), cur.m); gl.uniform1f(pr.u('f'), flash); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    var still = false;
    function tick(now) {
      if (!vis) return;
      requestAnimationFrame(tick);
      if (still || now - last < 30) return;
      var dt = Math.min(0.1, (now - last) / 1000); last = now; T += dt * 0.35;
      var e = 1 - Math.pow(0.04, dt);
      for (var n in cur) cur[n] += (to[n] - cur[n]) * e;
      flash *= Math.pow(0.015, dt);
      var w = 1 - Math.pow(0.006, dt); pt.x += (pt.tx - pt.x) * w; pt.y += (pt.ty - pt.y) * w; pt.z += (pt.tz - pt.z) * w * 0.6; pt.tz += (0.3 - pt.tz) * w * 0.25 * (pt.tz ? 1 : 0);
      lean += ((GD.lenis ? GD.clamp(GD.lenis.velocity * 0.0045, -0.16, 0.16) : 0) - lean) * w * 0.7; draw();
    }
    api.ok = true;
    api.set = function (b, a, o, k, m) { to = { b: b, a: a, o: o, k: k, m: m || 0 }; if (GD.reduce) { cur = to; draw(); } };
    api.rest = function (on) { still = on; last = performance.now(); };
    api.flash = function (v) { if (!GD.reduce) flash = Math.max(flash, v); };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); vis = false; cv.style.display = 'none'; });
    addEventListener('resize', size); size();
    if (GD.fine && !GD.reduce) addEventListener('pointermove', function (e) { pt.tx = (e.clientX / innerWidth - 0.5) * innerWidth / innerHeight; pt.ty = 0.5 - e.clientY / innerHeight; pt.tz = Math.min(0.62, Math.max(pt.tz, 0.3) + (Math.abs(e.movementX) + Math.abs(e.movementY)) * 0.004); }, { passive: true });
    var first = $('[data-light]'); if (first) { var d = first.dataset.light.split(',').map(Number); cur = { b: d[0], a: d[1], o: d[2], k: d[3], m: d[4] || 0 }; to = cur; cur = Object.assign({}, cur); }
    if (GD.reduce) draw();
    else {
      requestAnimationFrame(tick);
      document.addEventListener('visibilitychange', function () { var was = vis; vis = !document.hidden; if (vis && !was) { last = performance.now(); requestAnimationFrame(tick); } });
    }
    return api;
  })();

  /* 2. Halftone: one hidden WebGL canvas paints dots for every photo, video and heading. */
  var tone = (function () {
    var cv = document.createElement('canvas'), gl;
    try { gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true }); } catch (e) {}
    if (!gl) return null;
    var FS = 'precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 r,m,cs,co;uniform float p,cell,mr,ink,ln,st,duo,pd;' +
      'vec4 tx(vec2 u){return texture2D(s,vec2(u.x,1.-u.y)*cs+co);}' +
      'vec3 du(float l){vec3 c=mix(vec3(.063,.098,.133),vec3(.098,.278,.4),smoothstep(0.,.36,l));c=mix(c,vec3(.443,.612,.737),smoothstep(.3,.68,l));return mix(c,vec3(.95,.957,.98),smoothstep(.62,1.,l));}' +
      'void main(){vec2 px=v*r;float line=clamp(floor((1.-v.y-pd)/(1.-2.*pd)*ln),0.,ln-1.);float pp=clamp(p*(1.+st*(ln-1.))-line*st,0.,1.);' +
      'float fr=pp*1.5-.05;float w=v.x+.05*sin(v.y*5.+line);float q=smoothstep(fr,fr-.36,w);' +
      'if(mr>0.)q=max(q,smoothstep(mr,mr*.45,distance(px,m)));' +
      'float sz=max(cell*pow(.5,floor(q*3.2)),2.);mat2 R=mat2(.7071,-.7071,.7071,.7071);vec2 g=R*px;vec2 c=(floor(g/sz)+.5)*sz;vec2 cpx=c*R;' +
      'vec4 a=tx(clamp(cpx/r,0.,1.));float d=distance(g,c);vec4 sharp=tx(v);float sw=smoothstep(.55,1.,q);' +
      'float head=smoothstep(fr-.42,fr-.1,w)*smoothstep(fr+.06,fr-.1,w)*step(.001,pp)*step(pp,.999);' +
      'if(ink>.5){float rad=sz*.74*sqrt(a.a)*smoothstep(0.,.3,q+pp*.12);float o=smoothstep(rad+.7,rad-.7,d)*step(.02,a.a);vec3 col=a.rgb/max(a.a,.001);' +
      'vec4 dots=vec4(col,1.)*o;gl_FragColor=mix(dots,sharp,sw);}' +
      'else{float l=dot(a.rgb,vec3(.299,.587,.114));float rad=sz*.72*sqrt(clamp(l*1.12,0.,1.));float o=smoothstep(rad+.8,rad-.8,d);' +
      'vec3 dots=mix(vec3(.063,.098,.133),du(l*.75+.3),o);float sl=dot(sharp.rgb,vec3(.299,.587,.114));vec3 fin=mix(sharp.rgb,du(sl),duo);' +
      'gl_FragColor=vec4(mix(dots,fin,sw)+head*.16*vec3(.671,.749,.839),1.);}}';
    var pr; try { pr = program(gl, FS); } catch (e) { return null; }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    return {
      texture: function (src, old) {
        var x = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return x;
      },
      free: function (x) { gl.deleteTexture(x); },
      draw: function (ctx, tex, o) {
        var w = ctx.canvas.width, h = ctx.canvas.height;
        if (cv.width < w) cv.width = w; if (cv.height < h) cv.height = h;
        gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        var sx = 1, sy = 1;
        if (o.sw) { var ra = w / h, rs = o.sw / o.sh; if (rs > ra) sx = ra / rs; else sy = rs / ra; }
        var px = o.posX == null ? 0.5 : o.posX, py = o.posY == null ? 0.5 : o.posY;
        gl.uniform2f(pr.u('cs'), sx, sy); gl.uniform2f(pr.u('co'), (1 - sx) * px, (1 - sy) * py);
        gl.uniform2f(pr.u('r'), w, h); gl.uniform1f(pr.u('p'), o.p); gl.uniform1f(pr.u('cell'), o.cell);
        gl.uniform2f(pr.u('m'), o.mx || 0, h - (o.my || 0)); gl.uniform1f(pr.u('mr'), o.mr || 0);
        gl.uniform1f(pr.u('ink'), o.ink ? 1 : 0); gl.uniform1f(pr.u('ln'), o.lines || 1); gl.uniform1f(pr.u('st'), o.stagger || 0); gl.uniform1f(pr.u('duo'), o.duo || 0); gl.uniform1f(pr.u('pd'), o.pad || 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.clearRect(0, 0, w, h); ctx.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
      }
    };
  })();
  GD.tone = tone;

  function run(ms, step, done) {
    var t0; function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); }
    requestAnimationFrame(f);
  }
  GD.run = run;

  function focal(img) {
    var p = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
    return { x: (isNaN(p[0]) ? 50 : p[0]) / 100, y: (isNaN(p[1]) ? 50 : p[1]) / 100 };
  }

  /* Photo goes online. */
  GD.toneImage = function (fig, ms) {
    var img = $('img', fig); if (!img || fig._toned) return; fig._toned = 1;
    var end = function () { fig.classList.add('on'); };
    if (GD.reduce || !tone) return end();
    // Decode and shrink the photo off the main thread first, so scrolling never waits for it.
    var go = function () {
      if (!window.createImageBitmap || !img.naturalWidth) return paint(img);
      var k = Math.min(1, fig.clientWidth * 1.5 / img.naturalWidth) || 1;
      createImageBitmap(img, { resizeWidth: Math.max(1, Math.round(img.naturalWidth * k)), resizeHeight: Math.max(1, Math.round(img.naturalHeight * k)), resizeQuality: 'medium' }).then(paint, function () { paint(img); });
    };
    var paint = function (src) {
      var w = fig.clientWidth, h = fig.clientHeight; if (!w || !h || !img.naturalWidth) return end();
      var tex; try { tex = tone.texture(src); } catch (e) { return end(); }
      var c = document.createElement('canvas'), d = Math.min(dpr(), 1.5); c.width = w * d; c.height = h * d; c.className = 'tone'; c.setAttribute('aria-hidden', 'true');
      var ctx = c.getContext('2d'), f = focal(img); fig.appendChild(c); fig.classList.add('toning');
      run(ms || 1500, function (k) { tone.draw(ctx, tex, { p: GD.ease(k), cell: Math.max(14, w / 26) * d, sw: img.naturalWidth, sh: img.naturalHeight, posX: f.x, posY: f.y }); },
        function () { end(); c.remove(); tone.free(tex); fig.classList.remove('toning'); });
    };
    if (img.complete) go(); else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', end, { once: true }); }
    img.loading = 'eager';
  };

  /* Draw a heading's words into a canvas, exactly where the browser placed them. */
  GD.paintText = function (el, pad, d, W, H, color) {
    var box = el.getBoundingClientRect(), src = document.createElement('canvas'), mids = [], R = document.createRange(), n;
    W = W || box.width + pad * 2; H = H || box.height + pad * 2; src.width = W * d; src.height = H * d;
    var x = src.getContext('2d'); x.scale(d, d); x.textBaseline = 'alphabetic';
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while ((n = tw.nextNode())) {
      var cs = getComputedStyle(n.parentNode); if (cs.position === 'absolute') continue;
      x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      x.fillStyle = color || cs.color;
      var re = /\S+/g, m;
      while ((m = re.exec(n.data))) {
        R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); var b = R.getClientRects()[0]; if (!b) continue;
        var word = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0], mt = x.measureText(word);
        var as = mt.fontBoundingBoxAscent, ds = mt.fontBoundingBoxDescent;
        x.fillText(word, b.left - box.left + pad, b.top - box.top + pad + (b.height - as - ds) / 2 + as);
        mids.push(b.top + b.height / 2);
      }
    }
    return { canvas: src, w: W, h: H, mids: mids };
  };

  /* Heading goes online: read each word's position, paint it once, then resolve it from dots. */
  GD.toneText = function (el, opt) {
    opt = opt || {}; if (el._toned && !opt.again) return Promise.resolve(); el._toned = 1;
    return new Promise(function (ok) {
      var end = function () { el.classList.add('on'); ok(); };
      if (GD.reduce || !tone || !el.offsetWidth) return end();
      var pad = 0.25 * parseFloat(getComputedStyle(el).fontSize), d = dpr(), pt = GD.paintText(el, pad, d, 0, 0, opt.color), W = pt.w, H = pt.h, src = pt.canvas, mids = pt.mids;
      // Words whose middles sit within half a letter height share a line, even when the fonts differ.
      var gap = pad * 2, count = mids.sort(function (a, b) { return a - b; }).reduce(function (n, y, i) { return i && y - mids[i - 1] > gap ? n + 1 : n; }, 1), tex; try { tex = tone.texture(src); } catch (e) { return end(); }
      var c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.className = 'tone-ink'; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'width:' + W + 'px;height:' + H + 'px;left:' + -pad + 'px;top:' + -pad + 'px';
      el.appendChild(c); var ctx = c.getContext('2d'), cell = GD.clamp(parseFloat(getComputedStyle(el).fontSize) / 7, 5, 15) * d;
      setTimeout(function () {
        run(opt.ms || 1100 + count * 220, function (k) { tone.draw(ctx, tex, { pad: pad / H, p: opt.linear ? k : GD.ease(k) * 0.6 + k * 0.4, cell: cell, ink: 1, lines: count, stagger: opt.stagger == null ? 0.35 : opt.stagger }); },
          function () { end(); c.remove(); tone.free(tex); });
      }, opt.delay || 0);
    });
  };

  /* 3. Smooth scroll, shared clock with GSAP. */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    if (!GD.reduce && window.Lenis && GD.fine) {
      var len = (GD.lenis = new Lenis({ lerp: 0.12, anchors: { offset: -90 }, prevent: function (n) { return !!(n.closest && n.closest('dialog')); } }));
      len.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { len.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
    }
  }
  GD.scrollTo = function (y) { if (GD.lenis) GD.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: GD.reduce ? 'auto' : 'smooth' }); };

  /* 4. Page wiring. */
  function nav() {
    var bar = $('.nav-links'); if (!bar) return;
    var pill = $('.nav-pill', bar), cur = $('[aria-current]', bar);
    function to(a, quick) {
      if (!a) { pill.style.opacity = 0; return; }
      if (quick) pill.style.transition = 'none';
      pill.style.opacity = 1; pill.style.width = a.offsetWidth + 'px'; pill.style.transform = 'translateX(' + (a.offsetLeft + a.parentNode.offsetLeft) + 'px)';
      if (quick) { pill.offsetWidth; pill.style.transition = ''; }
    }
    to(cur, true); document.fonts.ready.then(function () { to(cur, true); }); addEventListener('resize', function () { to(cur, true); });
    $$('.nav-links > li > a', document).forEach(function (a) { a.addEventListener('pointerenter', function () { to(a); }); });
    bar.addEventListener('pointerleave', function () { to(cur); });
    $$('.nav-drop > button').forEach(function (b) {
      var li = b.parentNode;
      var set = function (v) { li.classList.toggle('open', v); b.setAttribute('aria-expanded', v); };
      b.addEventListener('click', function () { set(!li.classList.contains('open')); });
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(true); }); li.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') set(false); });
      li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) set(false); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); b.focus(); } });
    });
    var menu = $('#menu'); $('.nav-menu').addEventListener('click', function () { menu.showModal(); });
    GD.dialog(menu);
    /* One group of small links open at a time, so the whole menu stays in view. */
    var rows = $$('.menu-list > li > button', menu);
    rows.forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('aria-expanded') !== 'true';
        rows.forEach(function (o) { var on = o === b && v; o.setAttribute('aria-expanded', on); o.parentNode.classList.toggle('open', on); });
        if (v) setTimeout(function () { b.parentNode.scrollIntoView({ block: 'nearest', behavior: GD.reduce ? 'auto' : 'smooth' }); }, GD.reduce ? 0 : 280);
      });
    });
    menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) GD.close(menu); }); // a link to a place on this page
  }

  GD.dialog = function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) GD.close(d); });
    d.addEventListener('cancel', function (e) { e.preventDefault(); GD.close(d); });
  };
  GD.close = function (d) {
    if (!d.open) return; if (GD.reduce) { d.close(); return; }
    d.classList.add('closing'); setTimeout(function () { d.classList.remove('closing'); d.close(); }, 240);
  };

  function reveals() {
    var lit = $$('[data-light]');
    var line = function (s) { return s && s.dataset.from || '55%'; }; // where on the screen this section's light takes over from the one above
    if (lit.length && window.ScrollTrigger) lit.forEach(function (s, i) {
      var d = s.dataset.light.split(',').map(Number), f = function () { GD.light.set(d[0], d[1], d[2], d[3], d[4]); };
      ScrollTrigger.create({ trigger: s, start: 'top ' + line(s), end: 'bottom ' + line(lit[i + 1]), onEnter: f, onEnterBack: f, refreshPriority: -1 });
    });
    if (!('IntersectionObserver' in window)) { root.classList.remove('js'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target); var el = e.target;
        if (el.hasAttribute('data-tone-text')) GD.toneText(el); else if (el.hasAttribute('data-tone')) GD.toneImage(el);
        else { if (el.dataset.rise) el.style.transitionDelay = el.dataset.rise * 70 + 'ms'; el.classList.add('on'); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    GD.watch = function (c) { $$('[data-tone-text],[data-tone],[data-rise],[data-enter]', c).forEach(function (el) { if (!el.hasAttribute('data-hold')) io.observe(el); }); };
    Promise.all([document.fonts.ready, GD.opened]).then(function () { GD.watch(document); });
  }

  function wordmark() {
    var w = $('.wordmark'); if (!w || GD.reduce) return;
    if (GD.fine) w.addEventListener('pointermove', function (e) { var b = w.getBoundingClientRect(); w.style.setProperty('--x', e.clientX - b.left + 'px'); w.style.setProperty('--y', e.clientY - b.top + 'px'); w.classList.add('lit'); });
    else if (window.ScrollTrigger) gsap.fromTo(w, { '--x': '-20%' }, { '--x': '115%', ease: 'none', onStart: function () { w.classList.add('lit'); }, scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  function press() {
    if (!GD.fine || GD.reduce) return;
    $$('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--gx', e.clientX - r.left + 'px'); b.style.setProperty('--gy', e.clientY - r.top + 'px'); });
    });
  }

  GD.ready = true;
  /* A page change can skip its transition, for example on a slow phone. That is fine and not an error. */
  ['pagereveal', 'pageswap'].forEach(function (n) { addEventListener(n, function (e) { var t = e.viewTransition; if (t) [t.ready, t.finished].forEach(function (p) { p.catch(function () {}); }); }); });

  function init() { nav(); if (GD.page) GD.page(); if (GD.motion) GD.motion(); reveals(); wordmark(); press(); if (window.ScrollTrigger) { document.fonts.ready.then(function () { ScrollTrigger.refresh(); }); addEventListener('load', function () { ScrollTrigger.refresh(); }); } }
  if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', init); else init();
})();
