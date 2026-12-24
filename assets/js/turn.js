/* Page change: the new page grows in squares out of the spot that was clicked.
   Loaded in the head without defer, because the browser asks for it before the first frame.
   Browsers without view transitions simply open the page. */
(function () {
  'use strict';
  var root = document.documentElement;
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.origin !== location.origin) return;
    var b = a.getBoundingClientRect(), x = e.clientX || b.left + b.width / 2, y = e.clientY || b.top + b.height / 2;
    try { sessionStorage.setItem('gd-from', x / innerWidth + ',' + y / innerHeight); } catch (_) {}
  }, true);
  addEventListener('pagereveal', function (e) {
    var vt = e.viewTransition; if (!vt) return;
    var none = function () {}; vt.ready.catch(none); // a skipped page change is not an error
    window.gdTurn = vt.finished.catch(none);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var at = [0.5, 0.5], off = function () { root.classList.remove('turn'); };
    try { at = (sessionStorage.getItem('gd-from') || '.5,.5').split(',').map(Number); } catch (_) {}
    root.classList.add('turn'); vt.finished.then(off, off);
    vt.ready.then(function () {
      var w = innerWidth, h = innerHeight, z = Math.ceil(Math.max(w, h) / 24), n = Math.ceil(w / z), m = Math.ceil(h / z), X = at[0] * n, Y = at[1] * m;
      var far = Math.hypot(Math.max(X, n - X), Math.max(Y, m - Y)), S = 16, cells = [], keys = [], i, j, s;
      for (j = 0; j < m; j++) for (i = 0; i < n; i++) cells.push([i * z, j * z, Math.hypot(i + 0.5 - X, j + 0.5 - Y) / far * 0.74 + Math.random() * 0.2]);
      for (s = 0; s <= S; s++) {
        var p = '';
        cells.forEach(function (q) { var k = s / S - q[2]; if (k <= 0) return; var g = k < 0.06 ? z * 0.4 : z + 0.6, o = (z - g) / 2; g = g.toFixed(1); p += 'M' + (q[0] + o).toFixed(1) + ' ' + (q[1] + o).toFixed(1) + 'h' + g + 'v' + g + 'h-' + g + 'z'; });
        keys.push({ clipPath: 'path("' + (p || 'M0 0h0v0z') + '")', easing: 'step-end' });
      }
      root.animate(keys, { duration: 620, pseudoElement: '::view-transition-new(root)', fill: 'both' });
    }).catch(function () {});
  });
})();
