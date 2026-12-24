/* Live numbers and projects from Google Sheets.
   Reads the two CSV links in data/config.js, checks again every minute, and keeps the built-in content if the sheet cannot be reached. */
(function () {
  'use strict';
  var GD = (window.GD = window.GD || {}), cfg = GD.sheet || {}, last = {};
  function parse(text) { // CSV with quotes, commas and line breaks inside cells
    var rows = [], row = [], cell = '', q = false, i, c; text = text.replace(/^\uFEFF/, '');
    for (i = 0; i < text.length; i++) { c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; } else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c; }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
    return rows.filter(function (r) { return r.join('').trim(); }).map(function (r) { var o = {}; head.forEach(function (h, k) { o[h] = (r[k] || '').trim(); }); return o; });
  }
  GD.parseCSV = parse;
  function get(url, name, use) {
    if (!url) return;
    var fresh = url + (url.indexOf('?') > -1 ? '&' : '?') + 't=' + Math.floor(Date.now() / 60000);
    fetch(fresh, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { if (!r.ok) throw new Error('Sheet answered ' + r.status); return r.text(); })
      .then(function (t) { if (/^\s*</.test(t)) throw new Error('This link is a web page. Use "Publish to web" and choose CSV.'); if (t === last[name]) return; last[name] = t; use(parse(t)); })
      .catch(function (e) { console.info('Google Sheet (' + name + ') not loaded, built-in content stays. ' + e.message); });
  }
  function numbers(rows) {
    var ok = false; GD.numbers = GD.numbers || {};
    rows.forEach(function (r) {
      var k = (r.name || '').toLowerCase(), v = parseInt((r.value || '').replace(/[^\d]/g, ''), 10); if (!/^(learners|collaborations|locations)$/.test(k) || !(v > 0)) return;
      ok = true; GD.numbers[k] = v;
      GD.$$('[data-live="' + k + '"]').forEach(function (el) {
        if (el.closest('.big')) { el.textContent = v.toLocaleString('en-US') + '+'; el.parentNode._n = v; return; }
        var from = parseInt(el.textContent.replace(/[^\d]/g, ''), 10) || 0; if (from === v) return;
        var put = function (n) { el.textContent = Math.round(n).toLocaleString('en-US') + '+'; };
        if (GD.reduce) put(v); else GD.run(1400, function (t) { put(from + (v - from) * GD.expo(t)); }, function () { put(v); });
      });
    });
    if (ok) GD.$$('[data-live-status]').forEach(function (e) { e.hidden = false; });
    if (ok && GD.onNumbers) GD.onNumbers();
  }
  function work(rows) {
    if (!GD.addProjects) return;
    var modes = { 'in person': 'In person', online: 'Online', fundraising: 'Fundraising' }, sections = { 'track record': 'record', 'service and outreach': 'service', 'community engagement': 'community' };
    GD.addProjects(rows.map(function (r) {
      var y = parseInt(r.year, 10), title = (r.title || '').slice(0, 120), slug = (r.slug || title + '-' + y).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
      if (!title || !(y > 2000 && y < 2100) || !slug) return null;
      var ph = r.photo || '', ok = /^https:\/\/[^\s"'<>]+$/i.test(ph) || /^assets\/[\w\-./]+$/.test(ph), drive = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]+)/.exec(ph);
      return { slug: slug, title: title, year: y, date: (r.date || String(y)).slice(0, 80), place: (r.place || '').slice(0, 120), partner: (r.partner || '').slice(0, 160), section: sections[(r.section || '').toLowerCase()] || '', mode: modes[(r.type || '').toLowerCase()] || 'In person', summary: (r.summary || '').slice(0, 2000), facts: (r.facts || '').slice(0, 300), photo: drive ? 'https://drive.google.com/thumbnail?id=' + drive[1] + '&sz=w1600' : ok ? ph : '' };
    }).filter(Boolean));
  }
  function check() { if (document.hidden) return; get(cfg.numbers, 'Numbers', numbers); get(cfg.work, 'Work', work); }
  if (!cfg.numbers && !cfg.work) return;
  addEventListener('DOMContentLoaded', check); setInterval(check, 60000); document.addEventListener('visibilitychange', check);
})();
