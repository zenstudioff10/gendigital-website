/* Behaviour for Work, Learn, Growth, Team, Contact and Fundraising. Each block only runs where its markup exists. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {});
  GD.page = function () {
    var $ = GD.$, $$ = GD.$$, q = new URLSearchParams(location.search);
    var morph = function (fn) { if (!document.startViewTransition || GD.reduce) { fn(); return null; } var t = document.startViewTransition(fn); t.ready.catch(function () {}); return t; };
    var refresh = function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); };
    function tabs(list, on) {
      var ts = $$('[role=tab]', list);
      var pick = function (t, focus) { ts.forEach(function (x) { var y = x === t; x.setAttribute('aria-selected', y); x.tabIndex = y ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !y; }); if (focus) t.focus(); if (on) on(t); };
      ts.forEach(function (t, i) { t.addEventListener('click', function () { morph(function () { pick(t); }); setTimeout(refresh, 60); }); t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(ts[(i + d + ts.length) % ts.length], true); } }); });
      return pick;
    }

    /* Work: filter, open a folder, deep links. */
    if ($('.years-list')) {
      var chips = $$('.chip'), sect = 'all';
      var filter = function () { var n = 0; $$('.pf').forEach(function (c) { if (sect === 'all' || c.dataset.section === sect) n++; }); $$('.yr').forEach(function (y) { y.hidden = sect !== 'all' && y.id !== sect; }); $('#count').textContent = n + ' projects shown'; };
      var choose = function (s) { sect = s; chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.section === s); }); };
      chips.forEach(function (b) { b.addEventListener('click', function () { choose(b.dataset.section); morph(filter); setTimeout(refresh, 60); }); });
      /* A menu link to a section must work even when a filter is hiding it. */
      addEventListener('hashchange', function () { var y = document.getElementById(location.hash.slice(1)); if (y && y.hidden) { choose('all'); filter(); refresh(); y.scrollIntoView(); } });
      var openCase = function (slug, card) {
        var d = document.getElementById(slug); if (!d || d.tagName !== 'DIALOG' || d.open) return;
        var im = card && $('.pf-photo', card), fig = $('figure', d), t;
        if (im) im.style.viewTransitionName = 'case';
        t = morph(function () { if (im) im.style.viewTransitionName = ''; fig.style.viewTransitionName = 'case'; d.showModal(); });
        if (t) t.finished.then(function () { fig.style.viewTransitionName = ''; }); else fig.style.viewTransitionName = '';
        history.replaceState(null, '', '#' + slug); if (GD.lenis) GD.lenis.stop();
      };
      var wire = function (d) { GD.dialog(d); d.addEventListener('close', function () { if ($('.case[open]')) return; history.replaceState(null, '', location.pathname + location.search); if (GD.lenis) GD.lenis.start(); });
        $$('[data-step]', d).forEach(function (b) { b.addEventListener('click', function () { step(d, +b.dataset.step); }); });
        d.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); step(d, k); } });
      };
      /* Next and previous flick through the folders that the filter is showing. */
      var busy = false, html = document.documentElement;
      var warm = function (d) { return Promise.race([Promise.all($$('img', d).map(function (i) { i.loading = 'eager'; return i.decode().catch(function () {}); })), new Promise(function (r) { setTimeout(r, 600); })]); };
      var step = function (d, dir) {
        var all = $$('.pf').filter(function (c) { return !c.closest('.yr').hidden; }).map(function (c) { return c.dataset.slug; });
        var n = document.getElementById(all[(all.indexOf(d.id) + dir + all.length) % all.length]);
        if (busy || !n || n === d) return; busy = true;
        warm(n).then(function () {
          if (!d.open) { busy = false; return; }
          var a = $('.case-fold', d), b = $('.case-fold', n); html.dataset.step = dir > 0 ? 'next' : 'prev'; a.style.viewTransitionName = 'sheet'; n.classList.add('swap');
          var t = morph(function () { a.style.viewTransitionName = ''; b.style.viewTransitionName = 'sheet'; n.showModal(); d.close(); n.scrollTop = 0; $('[data-step="' + dir + '"]', n).focus({ preventScroll: true }); history.replaceState(null, '', '#' + n.id); });
          var end = function () { b.style.viewTransitionName = ''; n.classList.remove('swap'); delete html.dataset.step; busy = false; };
          if (t) t.finished.then(end, end); else end();
        });
      };
      $$('.case').forEach(wire);
      document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.pf a'); if (!a) return; e.preventDefault(); openCase(a.hash.slice(1), a.parentNode); });
      if (location.hash.length > 1) { var s0 = decodeURIComponent(location.hash.slice(1)), c0 = $('.pf[data-slug="' + CSS.escape(s0) + '"]'); Promise.resolve(GD.opened).then(function () { setTimeout(function () { if (c0) c0.scrollIntoView({ block: 'center' }); openCase(s0, c0); }, 350); }); }

      /* Projects from the Google Sheet. All text goes in as text, never as HTML. */
      GD.addProjects = function (rows) {
        rows.forEach(function (p) {
          var old = $('.pf[data-slug="' + CSS.escape(p.slug) + '"]'), base = $('.pf'), cs = $('.case');
          var li = old || base.cloneNode(true), d = old ? document.getElementById(p.slug) : cs.cloneNode(true);
          if (!old) {
            li.removeAttribute('data-enter'); li.removeAttribute('style'); // the copied folder may still be waiting for its entrance
            li.dataset.slug = p.slug; li.dataset.section = p.section || 'service'; $('.pf-photo', li).classList.remove('is-cover'); $('a', li).href = '#' + p.slug; d.id = p.slug; d.removeAttribute('open'); $('h2', d).id = 't-' + p.slug; d.setAttribute('aria-labelledby', 't-' + p.slug); wire(d); $('#cases').appendChild(d);
            if (!p.photo) p.photo = 'assets/img/photos/team-wall.webp';
            $('.yr-grid', document.getElementById(li.dataset.section)).prepend(li);
          } else if (p.section && p.section !== li.dataset.section) { li.dataset.section = p.section; $('.yr-grid', document.getElementById(p.section)).prepend(li); }
          var set = function (el, t) { if (el && t) el.textContent = t; };
          set($('.pf-meta', li), p.date); set($('strong', li), p.title); set($('.pf-who b', li), p.partner || (old ? '' : 'GenDigital Academy')); set($('h2', d), p.title);
          if (p.photo) [$('img', li)].concat($$('img', d)).forEach(function (im) { im.removeAttribute('srcset'); im.src = p.photo; im.alt = im.closest('figure') ? p.title : ''; });
          set($('.case-date', d), p.date); set($('.case-who b', d), p.partner || (old ? '' : 'GenDigital Academy')); set($('.case-place b', d), p.place); if (p.place || !old) $('.case-place', d).hidden = !p.place;
          if (!old) $('.case-in', d).classList.remove('is-cover');
          if (p.summary) { $$('.case-text > p:not(.case-meta)', d).forEach(function (x) { x.remove(); }); p.summary.split(/\n+/).forEach(function (t) { var x = document.createElement('p'); x.textContent = t; $('.case-text', d).insertBefore(x, $('.facts', d)); }); if (!old) $('.facts', d).replaceChildren(); }
          if (p.facts) $('.facts', d).replaceChildren.apply($('.facts', d), p.facts.split(/[;|]/).map(function (f) { var x = document.createElement('li'); x.textContent = f.trim(); return x; }));
        });
        filter(); refresh();
      };
    }

    /* Learn: the topic you are reading pulls its photo out of the folder. */
    if ($('.stage') && 'IntersectionObserver' in window) (function (stage) {
      var rows = $$('.topics li'), pics = $$('.stage img'), now = -1, z = 1;
      var show = function (i) { if (i === now) return; now = i; rows.forEach(function (r, k) { r.classList.toggle('is', k === i); }); pics.forEach(function (p) { p.classList.remove('is'); }); pics[i].style.zIndex = ++z; pics[i].classList.add('is'); };
      var mid = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) show(rows.indexOf(e.target)); }); }, { rootMargin: '-46% 0px -46% 0px' });
      rows.forEach(function (r, i) { mid.observe(r); if (GD.fine) r.addEventListener('pointerenter', function () { show(i); }); });
      stage.parentNode.classList.add('live'); show(0);
    })($('.stage'));

    /* Growth: map with every place lit. */
    var wm = $('.where-map');
    if (wm && GD.mapDots) {
      var cv = $('canvas', wm), D = GD.mapDots, ps = $$('li', wm).map(function (l) { return { el: l, x: +l.dataset.lon, y: +l.dataset.lat }; }), pts = [], hot = -1, glow = 0, on = false;
      ['indonesia', 'others'].forEach(function (k, g) { D[k].split(';').forEach(function (row) { var a = row.split(':'), j = +a[0]; a[1].split(',').forEach(function (s) { var u = s.split('-'); for (var i = +u[0]; i <= +(u[1] || u[0]); i++) { var x = D.x0 + i * D.s + (j % 2 ? D.s / 2 : 0), y = D.y0 + j * D.h, l = 0, w = -1; ps.forEach(function (p, n) { var v = Math.exp(-(Math.pow(p.x - x, 2) + Math.pow(p.y - y, 2)) / 1.5); if (v > l) { l = v; w = n; } }); pts.push([x, y, g, l, w]); } }); }); });
      var paint = function () {
        var W = wm.clientWidth, H = wm.clientHeight, d = Math.min(1.75, devicePixelRatio || 1), slim = W < 761, x0 = slim ? 96 : 91, x1 = slim ? 126 : 143, z = W / (x1 - x0), cy = slim ? 0.5 : 0.6; cv.width = W * d; cv.height = H * d; var c = cv.getContext('2d'); c.scale(d, d);
        var X = function (v) { return (v - x0) * z; }, Y = function (v) { return H / 2 - (v - cy) * z; }, r = Math.max(1.1, z * D.s * 0.3);
        pts.forEach(function (p) { var x = X(p[0]), y = Y(p[1]); if (y < 0 || y > H) return; var l = p[3] * glow * (hot < 0 || p[4] === hot ? 1 : 0.35); c.fillStyle = l > 0.06 ? 'rgba(255,255,255,' + (0.3 + 0.7 * l).toFixed(2) + ')' : p[2] ? 'rgba(113,156,188,.28)' : 'rgba(113,156,188,.62)'; c.beginPath(); c.arc(x, y, r * (1 + l * 0.5) * (p[2] ? 0.8 : 1), 0, 6.29); c.fill(); });
        ps.forEach(function (p) { p.el.style.transform = 'translate(' + X(p.x) + 'px,' + Y(p.y) + 'px)'; });
      };
      ps.forEach(function (p, i) { p.el.addEventListener('pointerenter', function () { hot = i; paint(); }); p.el.addEventListener('pointerleave', function () { hot = -1; paint(); }); });
      addEventListener('resize', paint); if (GD.reduce) { glow = 1; paint(); wm.classList.add('on'); } else { paint(); new IntersectionObserver(function (e) { if (e[0].isIntersecting && !on) { on = true; wm.classList.add('on'); GD.run(1600, function (k) { glow = GD.ease(k); paint(); }); } }, { threshold: 0.4 }).observe(wm); }
    }

    /* Growth: each branch as the brightest point on its own piece of the map. */
    $$('.spot').forEach(function (box) {
      if (!GD.mapDots) return;
      var cv = $('canvas', box), D = GD.mapDots, lon = +box.dataset.lon, lat = +box.dataset.lat, pts = [], seen = false, k = 0;
      D.indonesia.split(';').forEach(function (row) {
        var a = row.split(':'), j = +a[0], y = D.y0 + j * D.h; if (Math.abs(y - lat) > 6) return;
        a[1].split(',').forEach(function (s) { var u = s.split('-'); for (var i = +u[0]; i <= +(u[1] || u[0]); i++) { var x = D.x0 + i * D.s + (j % 2 ? D.s / 2 : 0); if (Math.abs(x - lon) < 7) pts.push([x, y, Math.sqrt((x - lon) * (x - lon) + (y - lat) * (y - lat))]); } });
      });
      var draw = function (t) {
        var w = box.clientWidth, h = box.clientHeight, d = Math.min(1.75, devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
        var c = cv.getContext('2d'), z = w / 7.5, cx = w / 2, cy = h * 0.56, r = z * D.s * 0.36; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
        pts.forEach(function (p) { var l = Math.max(0, 1 - p[2] / 1.7) * k, v = [113, 156, 188].map(function (q) { return Math.round(q + (255 - q) * l); }); c.fillStyle = 'rgba(' + v + ',' + (0.4 + 0.6 * l).toFixed(2) + ')'; c.beginPath(); c.arc((p[0] - lon) * z + cx, cy - (p[1] - lat) * z, r * (0.72 + l * 0.42), 0, 6.29); c.fill(); });
        c.lineCap = 'round'; c.lineWidth = Math.max(5, w * 0.012);
        for (var g = 0; g < 3; g++) { var ph = GD.reduce ? 0 : (t / 1700 + 1 - g * 0.16) % 1; c.strokeStyle = 'rgba(255,255,255,' + (k * (0.35 + 0.65 * Math.pow(1 - ph, 2))).toFixed(2) + ')'; c.beginPath(); c.arc(cx, cy - r * 2, w * (0.07 + g * 0.052), -Math.PI * 0.78, -Math.PI * 0.22); c.stroke(); }
      };
      if (GD.reduce) { k = 1; draw(0); addEventListener('resize', function () { draw(0); }); return; }
      draw(0);
      var last = 0, loop = function (t) { if (!seen) return; requestAnimationFrame(loop); if (t - last < 30) return; last = t; k = Math.min(1, k + 0.03); draw(t); };
      new IntersectionObserver(function (e) { var was = seen; seen = e[0].isIntersecting; if (seen && !was) requestAnimationFrame(loop); }, { threshold: 0.15 }).observe(box);
    });

    /* Learn: watch or read, filter, show more, play. */
    if ($('.switch')) {
      var byUser = false, pick = tabs($('.switch'), function (t) { $('.switch').classList.toggle('two-on', t.id === 'tab-read'); if (byUser) history.replaceState(null, '', location.pathname + location.search + (t.id === 'tab-watch' ? '#watch' : '#read')); });
      var segs = $$('#read .chip'), posts = $$('.post'), seg = 'All', lim = 12, more = $('#more');
      var show = function () { var n = 0; posts.forEach(function (p) { var y = seg === 'All' || p.dataset.seg === seg; if (y) n++; p.hidden = !y || n > lim; }); more.parentNode.hidden = n <= lim; };
      var choose = function (s) { seg = s; lim = 12; segs.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.seg === s); }); show(); };
      segs.forEach(function (c) { c.addEventListener('click', function () { morph(function () { choose(c.dataset.seg); }); setTimeout(refresh, 60); }); });
      more.addEventListener('click', function () { var first = $$('.post:not([hidden])').length; lim += 12; show(); refresh(); var a = $$('.post:not([hidden]) a')[first]; if (a) a.focus({ preventScroll: true }); });
      choose(['Says', 'Education', 'News'].indexOf(q.get('segment')) > -1 ? q.get('segment') : 'All');
      var byHash = function (e) {
        var h = location.hash, jump = h === '#read' || h === '#watch'; if (e && !jump) return;
        pick($(h === '#read' || (!h && q.get('segment')) ? '#tab-read' : '#tab-watch'));
        setTimeout(function () { refresh(); if (jump) GD.scrollTo($('#lessons').getBoundingClientRect().top + scrollY + 40); }, 80);
      };
      byHash(); byUser = true; addEventListener('hashchange', byHash);
      var player = $('#player'), frame = $('.player-frame'); GD.dialog(player); player.addEventListener('close', function () { frame.replaceChildren(); });
      $$('[data-video]').forEach(function (a) { a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); var f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.video + '?autoplay=1&rel=0'; f.title = $('strong', a).textContent; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; frame.replaceChildren(f); player.showModal(); }); });
    }

    if ($('.divs')) { tabs($('.divs [role=tablist]'))($('#d-curriculum')); }

    /* Contact: checks the fields, then opens the visitor's email app. Nothing is sent or stored by the site. */
    var form = $('#form');
    if (form) {
      var about = function (v) { $$('[name=about]', form).forEach(function (r) { if (r.value === v) r.checked = true; }); }; about(q.get('about'));
      $$('[data-about]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); about(a.dataset.about); GD.scrollTo(Math.max(0, form.getBoundingClientRect().top + scrollY - 110)); $('#first').focus({ preventScroll: true }); }); });
      var check = function (i) { var bad = !i.checkValidity(), id = i.id + '-e', m = document.getElementById(id); i.setAttribute('aria-invalid', bad); if (bad) { if (!m) { m = document.createElement('span'); m.id = id; m.className = 'err'; i.after(m); i.setAttribute('aria-describedby', id); } m.textContent = i.validity.typeMismatch ? 'This email address does not look complete.' : { first: 'Please tell us your name.', email: 'We need your email to reply.', message: 'Please write a short message.' }[i.id]; } else if (m) { m.remove(); i.removeAttribute('aria-describedby'); } return !bad; };
      $$('.field input,.field textarea', form).forEach(function (i) { i.addEventListener('blur', function () { if (i.value || i.getAttribute('aria-invalid') === 'true') check(i); }); i.addEventListener('input', function () { if (i.getAttribute('aria-invalid') === 'true') check(i); }); });
      form.addEventListener('submit', function (e) {
        e.preventDefault(); var bad = $$('.field input,.field textarea', form).filter(function (i) { return !check(i); }); if (bad.length) { bad[0].focus(); return; }
        var v = function (n) { return form.elements[n].value.trim(); };
        location.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent($('[name=about]:checked', form).dataset.subject + (v('org') ? ', ' + v('org') : '')) + '&body=' + encodeURIComponent(v('message') + '\n\n' + [v('first'), v('org'), v('email')].filter(Boolean).join('\n'));
        $('.form-note').textContent = 'Your email app should be open now. If nothing happened, write to ' + form.dataset.to + '.';
      });
    }

    /* Fundraising notebook. */
    var book = $('.book');
    if (book) {
      var lv = $$('.leaf', book), at = 0, prev = $('[data-flip="-1"]'), next = $('[data-flip="1"]');
      var turn = function (n) { at = GD.clamp(n, 0, lv.length); lv.forEach(function (l, i) { var f = i < at; l.classList.toggle('flipped', f); l.style.zIndex = f ? i + 1 : lv.length - i; l.firstElementChild.inert = f || i > at; l.lastElementChild.inert = i !== at - 1; }); book.classList.toggle('open', at > 0); book.classList.toggle('end', at === lv.length); prev.disabled = at === 0; next.disabled = at >= lv.length - (lv[lv.length - 1].querySelector('.rear .pg').children.length ? 0 : 1); };
      prev.addEventListener('click', function () { turn(at - 1); }); next.addEventListener('click', function () { turn(at + 1); });
      book.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') turn(Math.min(at + 1, next.disabled ? at : 99)); if (e.key === 'ArrowLeft') turn(at - 1); });
      book.addEventListener('click', function (e) { if (e.target.closest('a')) return; var r = book.getBoundingClientRect(); if (at && e.clientX < r.left + r.width / 2) turn(at - 1); else if (!next.disabled) turn(at + 1); });
      turn(0); if (!GD.reduce) setTimeout(function () { if (at === 0) turn(1); }, 1700); else turn(1);
    }
  };
})();
