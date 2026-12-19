(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }

  var BASE = 12;
  var P = [
    { t: 'Flat 4, Marsh Road', area: 'Hereford', beds: 2, x: 22, y: 46, rent: 1150, since: 'Mar 2025', months: 21, conf: 'High', r: [.08, .08, .1, .1], trend: [10, 9, 11, 10, 10, 10], drift: false,
      d: [['Same payment day every month', -3, 'good'], ['11 of 12 payments on time', -2, 'good'], ['One late payment in June (3 days)', 3, 'pattern']],
      h: [0, 3, 0, 0, 0, 0, 0, 0], wi: [], ev: [['Dec', 'Rent paid on time'], ['Jun', 'Rent paid 3 days late'], ['Mar 25', 'Tenancy started']] },
    { t: '12 Tanner Street', area: 'Hereford', beds: 1, x: 45, y: 62, rent: 820, since: 'Aug 2025', months: 5, conf: 'Low', r: [.35, .52, .66, .74], trend: [20, 24, 31, 45, 61, 74], drift: true,
      d: [['Three late payments in the last four months', 28, 'pattern'], ['Payment day drifting about 4 days later each month', 19, 'drift'], ['Last payment was a partial amount', 12, 'partial'], ['Two reminders needed this quarter', 6, 'reminder'], ['Tenancy older than 3 months', -3, 'good']],
      h: [0, 0, 0, 0, 0, 4, 6, 9],
      wi: [['Move the payment date to match their pay day', 18], ['Send a reminder 3 days before the due date', 9], ['Agree a short plan for the partial amount', 12]],
      ev: [['Dec', 'Rent paid 9 days late, partial amount'], ['Nov', 'Rent paid 6 days late. Reminder sent'], ['Oct', 'Rent paid 4 days late'], ['Aug', 'Tenancy started']] },
    { t: '8 Orchard Close', area: 'Leominster', beds: 3, x: 73, y: 42, rent: 1400, since: 'Jan 2024', months: 36, conf: 'High', r: [.05, .05, .06, .06], trend: [7, 6, 6, 5, 6, 6], drift: false,
      d: [['Two years of on-time payments', -4, 'good'], ['Same payment day every month', -3, 'good'], ['One 2-day delay in March', 1, 'pattern']],
      h: [0, 0, 0, 0, 0, 0, 0, 0], wi: [], ev: [['Dec', 'Rent paid on time'], ['Jun', 'Renewal offered'], ['Jan 24', 'Tenancy started']] },
    { t: 'Unit 2, Mill Lane', area: 'Hereford', beds: 2, x: 63, y: 78, rent: 975, since: 'Nov 2025', months: 2, conf: 'Low', r: [.12, .15, .15, .18], trend: [null, null, null, null, 20, 18], drift: false,
      d: [['New tenancy: little history yet', 9, 'history'], ['First payment arrived 2 days late', 4, 'pattern'], ['Latest payment on time', -7, 'good']],
      h: [null, null, null, null, null, null, 2, 0], wi: [['Check in after the second payment', 4]], ev: [['Dec', 'Rent paid on time'], ['Nov', 'Rent paid 2 days late'], ['Nov', 'Tenancy started']] },
    { t: '3 Bridge Row', area: 'Ross-on-Wye', beds: 2, x: 15, y: 76, rent: 900, since: 'Feb 2025', months: 10, conf: 'Medium', r: [.28, .45, .58, .7], trend: [20, 26, 34, 46, 58, 70], drift: true,
      d: [['Payments later every month', 24, 'pattern'], ['Payment day drifting later', 12, 'drift'], ['Two reminders needed this quarter', 14, 'reminder'], ['Rent paid to date is behind what was due', 11, 'partial'], ['Tenancy over 9 months', -3, 'good']],
      h: [0, 0, 2, 3, 4, 6, 7, 8], wi: [['Send an earlier reminder', 10], ['Call to understand the delay', 14]],
      ev: [['Dec', 'Rent paid 8 days late. Reminder sent'], ['Nov', 'Rent paid 7 days late'], ['Oct', 'Rent paid 6 days late'], ['Feb 25', 'Tenancy started']] },
    { t: '27 Castle View', area: 'Ledbury', beds: 1, x: 85, y: 68, rent: 760, since: 'Jun 2025', months: 6, conf: 'Medium', r: [.06, .07, .07, .08], trend: [9, 8, 8, 9, 8, 8], drift: false,
      d: [['Every payment on time', -4, 'good'], ['Same payment day every month', -2, 'good'], ['Short history: 6 months', 2, 'history']],
      h: [0, 0, 0, 0, 0, 0, 0, 0], wi: [], ev: [['Dec', 'Rent paid on time'], ['Jun', 'Tenancy started']] },
    { t: '41 Kings Acre', area: 'Hereford', beds: 3, x: 36, y: 34, rent: 1100, since: 'Sep 2025', months: 3, conf: 'Low', r: [.2, .3, .4, .52], trend: [null, null, 15, 22, 40, 52], drift: true,
      d: [['One late payment in November', 14, 'pattern'], ['Partial payment in December', 13, 'partial'], ['Payment day moved twice', 10, 'drift'], ['One reminder needed', 6, 'reminder'], ['Steady payments before November', -3, 'good']],
      h: [null, null, null, null, 0, 0, 5, 3], wi: [['Confirm the payment date in writing', 8], ['Send a reminder 3 days before the due date', 7]],
      ev: [['Dec', 'Partial payment received, 3 days late'], ['Nov', 'Rent paid 5 days late'], ['Sep', 'Tenancy started']] },
    { t: '19 Quay Lane', area: 'Hereford', beds: 2, x: 58, y: 30, rent: 850, since: 'Mar 2025', months: 9, conf: 'Medium', r: [.14, .14, .15, .15], trend: [13, 14, 17, 13, 14, 15], drift: false,
      d: [['On time in 9 of 10 payments', -4, 'good'], ['Payments tend to slip in December', 5, 'season'], ['One 3-day delay in August', 2, 'pattern']],
      h: [0, 0, 0, 3, 0, 0, 0, 0], wi: [['Send a courtesy reminder before Christmas', 4]], ev: [['Dec', 'Rent paid on time'], ['Aug', 'Rent paid 3 days late'], ['Mar 25', 'Tenancy started']] }
  ];
  var CATS = { pattern: 'Late-payment pattern', drift: 'Payment day drifting', partial: 'Partial or short payments', reminder: 'Reminders needed', history: 'Short history', season: 'Seasonal slip' };
  var HZ = ['Today', 'In 30 days', 'In 60 days', 'In 90 days'], SHORT = ['Today', '30 days', '60 days', '90 days'];
  var BAND = { High: 4, Medium: 9, Low: 16 };
  var SCALE = [.35, .6, .85, 1];
  var MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var hz = 0, cur = 1, applied = P.map(function () { return {}; });

  var colr = function (v) { return v >= .6 ? '#e5755f' : v >= .3 ? '#e0a84a' : '#3fae78'; };
  var lbl = function (v) { return v >= .6 ? 'Likely to slip' : v >= .3 ? 'Watch' : 'Low risk'; };
  var gbp = function (n) { return '£' + Math.round(n).toLocaleString('en-GB'); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };

  function eff(i, h) {
    var p = P[i], v = p.r[h === undefined ? hz : h], s = 0;
    Object.keys(applied[i]).forEach(function (k) { s += p.wi[+k][1]; });
    return Math.max(.04, v - s / 100 * SCALE[h === undefined ? hz : h]);
  }
  function totals(h) {
    var due = 0, exp = 0; P.forEach(function (p, i) { due += p.rent; exp += p.rent * (1 - eff(i, h)); });
    return { due: due, exp: exp };
  }

  /* map */
  var mb = $('#mapbox'), pins = P.map(function (p, i) {
    var b = el('button', 'pin'); b.type = 'button'; b.style.left = p.x + '%'; b.style.top = p.y + '%'; b.style.setProperty('--d', (i * 100 + 300) + 'ms'); b.setAttribute('aria-label', p.t);
    b.innerHTML = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 29C15 29 4 18 4 12a11 11 0 1 1 22 0c0 6-11 17-11 17z" fill="#3fae78"/><circle cx="15" cy="12" r="4" fill="#06210f"/></svg>';
    b.addEventListener('click', function () { select(i, true); });
    mb.appendChild(b); return b;
  });

  /* KPIs */
  function renderKPIs() {
    var t = totals(), t0 = totals(0), n = 0, sl = 0, lastLate = 0, cnt = 0;
    P.forEach(function (p, i) { var v = eff(i); if (v >= .3) n++; if (v >= .6) sl++; var l = p.h[p.h.length - 1]; if (l != null) { lastLate += l; cnt++; } });
    var k = clear($('#kpis')), late = t.due - t.exp, late0 = t0.due - t0.exp;
    function add(a, b, c, col) { var d = el('div', 'kpi'); d.appendChild(el('small', null, a)); var bb = el('b', null, b); if (col) bb.style.color = col; d.appendChild(bb); d.appendChild(el('i', null, c)); k.appendChild(d); }
    add('Expected on time' + (hz ? ' · ' + SHORT[hz] : ' this month'), gbp(t.exp), 'of ' + gbp(t.due) + ' due · ' + Math.round(t.exp / t.due * 100) + '%');
    add('Rent likely to be late', gbp(late), hz ? ((late - late0 >= 0 ? '+' : '–') + gbp(Math.abs(late - late0)) + ' vs today') : 'across ' + n + (n === 1 ? ' tenancy' : ' tenancies'), late > 1000 ? '#e0a84a' : null);
    add('Tenancies to watch', String(n), sl + ' likely to slip · ' + (P.length - n) + ' low risk', n ? '#e0a84a' : null);
    add('Typical delay, last month', (lastLate / cnt).toFixed(1) + ' days', 'average across ' + cnt + ' tenancies');
  }

  /* map pins */
  function renderPins() { P.forEach(function (p, i) { pins[i].querySelector('path').setAttribute('fill', colr(eff(i))); pins[i].classList.toggle('sel', i === cur); }); }

  /* insights */
  function renderInsights() {
    var box = clear($('#ins')), t = totals(), late = t.due - t.exp;
    var drift = P.filter(function (p) { return p.drift; }).length;
    var rank = P.map(function (p, i) { return { i: i, l: p.rent * eff(i) }; }).sort(function (a, b) { return b.l - a.l; });
    var top2 = rank[0].l + rank[1].l, share = late > 0 ? Math.round(top2 / late * 100) : 0;
    var low = P.filter(function (p, i) { return eff(i, 3) < .1; }).length;
    var items = [
      ['Pattern', 'Payment days are drifting later in ' + drift + ' of ' + P.length + ' tenancies. Drift usually shows up weeks before a missed payment.'],
      ['Concentration', share + '% of the rent likely to be late comes from two tenancies: ' + P[rank[0].i].t + ' and ' + P[rank[1].i].t + '.'],
      ['Seasonal', 'Payments tend to slip around Christmas. We add a small adjustment to tenancies with a December pattern.'],
      ['Opportunity', low + ' tenancies are under 10% risk over 90 days. They are good candidates for early renewal offers.']
    ];
    var h = el('h4', null, 'What we are seeing'); box.appendChild(h); box.appendChild(el('div', 'hs', 'Updates as you look further ahead'));
    var g = el('div', 'ins');
    items.forEach(function (x) { var d = el('div', 'in1'); d.appendChild(el('small', null, x[0])); d.appendChild(el('p', null, x[1])); g.appendChild(d); });
    box.appendChild(g);
  }

  /* forecast chart */
  var PAST = [93, 92, 90, 88, 87];
  function renderChart() {
    var host = clear($('#chart')), W = 520, H = 220, L = 34, R = 10, T = 12, B = 26;
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 ' + W + ' ' + H); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Share of rent collected on time: past five months and forecast for the next three');
    s.style.width = '100%'; s.style.height = 'auto'; s.style.display = 'block';
    var labels = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    var fc = [1, 2, 3].map(function (h) { var t = totals(h); return t.exp / t.due * 100; });
    var t0 = totals(0), now = t0.exp / t0.due * 100;
    var vals = PAST.concat([now], fc), n = vals.length, lo = 70, hi = 100;
    var X = function (i) { return L + (W - L - R) * i / (n - 1); }, Y = function (v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); };
    function mk(tag, attrs, txt) { var e = document.createElementNS(ns, tag); Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (txt) e.textContent = txt; s.appendChild(e); return e; }
    [70, 80, 90, 100].forEach(function (v) { mk('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: 'rgba(238,243,238,.07)' }); mk('text', { x: L - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 10, fill: '#6a776f' }, v + '%'); });
    labels.forEach(function (m, i) { mk('text', { x: X(i), y: H - 6, 'text-anchor': 'middle', 'font-size': 10, fill: i > 5 ? '#e0a84a' : '#6a776f' }, m); });
    var band = 'M' + [5, 6, 7, 8].map(function (i, k) { var w = [0, 2, 3.5, 5][k]; return X(i) + ' ' + Y(Math.min(100, vals[i] + w)); }).join(' L') + ' L' + [8, 7, 6, 5].map(function (i, k) { var w = [5, 3.5, 2, 0][k]; return X(i) + ' ' + Y(vals[i] - w); }).join(' L') + ' Z';
    mk('path', { d: band, fill: 'rgba(224,168,74,.12)' });
    var solid = 'M' + [0, 1, 2, 3, 4, 5].map(function (i) { return X(i) + ' ' + Y(vals[i]); }).join(' L');
    var dash = 'M' + [5, 6, 7, 8].map(function (i) { return X(i) + ' ' + Y(vals[i]); }).join(' L');
    mk('path', { d: solid, fill: 'none', stroke: '#7ee2a8', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
    mk('path', { d: dash, fill: 'none', stroke: '#e0a84a', 'stroke-width': 2.5, 'stroke-dasharray': '5 5', 'stroke-linecap': 'round' });
    var ci = 5 + hz; mk('circle', { cx: X(ci), cy: Y(vals[ci]), r: 5, fill: hz ? '#e0a84a' : '#7ee2a8', stroke: '#0e1411', 'stroke-width': 2 });
    mk('text', { x: X(ci), y: Y(vals[ci]) - 11, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 500, fill: '#eef3ee' }, Math.round(vals[ci]) + '%');
    host.appendChild(s);
  }

  /* drivers across portfolio */
  function scaled(i, h) {
    var p = P[i], v = p.r[h === undefined ? hz : h] * 100, sum = 0, out;
    p.d.forEach(function (x) { sum += x[1]; });
    var f = (v - BASE) / sum, tot = 0;
    out = p.d.map(function (x) { var pts = Math.round(x[1] * f); tot += pts; return [x[0], pts, x[2]]; });
    var diff = Math.round(v - BASE) - tot; if (out.length) out[0][1] += diff;
    return out;
  }
  function renderDrivers() {
    var host = clear($('#drv')), sums = {}, tot = 0;
    P.forEach(function (p, i) { scaled(i).forEach(function (x) { if (x[1] > 0) { sums[x[2]] = (sums[x[2]] || 0) + x[1]; tot += x[1]; } }); });
    var keys = Object.keys(sums).sort(function (a, b) { return sums[b] - sums[a]; });
    var max = sums[keys[0]] || 1, g = el('div', 'drv');
    keys.forEach(function (k) {
      var r = el('div', 'dr'); r.appendChild(el('span', null, CATS[k] || k)); var tr = el('div', 'tr'), b = el('i'); b.style.width = Math.round(sums[k] / max * 100) + '%'; tr.appendChild(b); r.appendChild(tr);
      r.appendChild(el('b', null, Math.round(sums[k] / tot * 100) + '%')); g.appendChild(r);
    });
    host.appendChild(g);
  }

  /* table */
  function spark(vals, col) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 80 24'); s.setAttribute('class', 'spk'); s.setAttribute('aria-hidden', 'true');
    var pts = [], n = vals.length;
    vals.forEach(function (v, i) { if (v != null) pts.push((i / (n - 1) * 78 + 1).toFixed(1) + ',' + (22 - v / 100 * 20).toFixed(1)); });
    var pl = document.createElementNS(ns, 'polyline'); pl.setAttribute('points', pts.join(' ')); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', col); pl.setAttribute('stroke-width', 2); pl.setAttribute('stroke-linecap', 'round'); pl.setAttribute('stroke-linejoin', 'round'); s.appendChild(pl);
    return s;
  }
  function renderTable() {
    var host = clear($('#tbl')), order = P.map(function (p, i) { return i; }).sort(function (a, b) { return eff(b) - eff(a); });
    var hd = el('div', 'tr1 hd'); ['Property', 'Chance of a late payment', 'Rent at risk', 'Trend (90 days)', 'Main reason'].forEach(function (x, k) { var c = el('span', k === 2 || k === 4 ? 'hide' : null, x); if (k === 3) c.className = 'hide'; hd.appendChild(c); }); host.appendChild(hd);
    order.forEach(function (i) {
      var p = P[i], v = eff(i), r = el('button', 'tr1' + (i === cur ? ' sel' : '')); r.type = 'button';
      var a = el('span', 'ad', p.t); a.appendChild(el('small', null, p.area + ' · ' + gbp(p.rent) + '/mo')); r.appendChild(a);
      var rb = el('span', 'rb2'), tk = el('span', 'tk'), f = el('i'); f.style.width = Math.round(v * 100) + '%'; f.style.background = colr(v); tk.appendChild(f); rb.appendChild(tk); var bb = el('b', null, pct(v)); bb.style.color = colr(v); rb.appendChild(bb); r.appendChild(rb);
      r.appendChild(el('span', 'hide', gbp(p.rent * v)));
      var sp = el('span', 'hide'); sp.appendChild(spark(p.trend, colr(p.r[3]))); r.appendChild(sp);
      var main = scaled(i).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; })[0];
      r.appendChild(el('span', 'hide', main ? main[0] : 'No concerns'));
      r.addEventListener('click', function () { select(i, false); });
      host.appendChild(r);
    });
  }

  /* detail */
  function renderDetail() {
    var i = cur, p = P[i], v = eff(i), host = clear($('#detail')), g = el('div', 'dtl');
    var top = el('div', 'dt-h'), l = el('div'); l.appendChild(el('h3', null, p.t));
    var chips = el('div'); [p.area + ' · ' + p.beds + ' bed', gbp(p.rent) + ' / month', 'Tenant since ' + p.since, 'Confidence: ' + p.conf + ' · ' + p.months + ' months of data'].forEach(function (c) { chips.appendChild(el('span', 'chip2', c)); }); l.appendChild(chips);
    var rb = el('div', 'rbig'); var big = el('b', null, pct(v)); big.style.color = colr(v); rb.appendChild(big);
    var band = BAND[p.conf], lo = Math.max(1, Math.round(v * 100 - band)), hi = Math.min(99, Math.round(v * 100 + band));
    rb.appendChild(el('small', null, lbl(v) + ' · likely range ' + lo + '–' + hi + '%')); rb.appendChild(el('small', null, 'chance of a late payment, ' + HZ[hz].toLowerCase()));
    rb.lastChild.style.display = 'block'; top.appendChild(l); top.appendChild(rb); g.appendChild(top);

    var grid = el('div', 'dt-g'), left = el('div'), right = el('div');
    left.appendChild(el('h5', null, 'WHY WE PREDICT THIS'));
    var wf = el('div', 'wf'), drivers = scaled(i), run = BASE, rows = [['A typical tenancy', BASE, 0, 'base']];
    drivers.forEach(function (x) { rows.push([x[0], x[1], run, x[1] > 0 ? 'up' : 'down']); run += x[1]; });
    var acts = Object.keys(applied[i]).map(Number);
    acts.forEach(function (k) { var d = Math.round(p.wi[k][1] * SCALE[hz]); rows.push(['If you: ' + p.wi[k][0].toLowerCase(), -d, run, 'act']); run -= d; });
    var final = Math.round(v * 100); rows.push(['Predicted chance', final, 0, 'tot']);
    var max = 10; rows.forEach(function (r) { max = Math.max(max, r[2] + Math.max(0, r[1]), r[3] === 'tot' ? r[1] : 0); }); max = Math.min(100, max * 1.08);
    rows.forEach(function (r) {
      var d = el('div', 'wr' + (r[3] === 'tot' ? ' tot' : '')); d.appendChild(el('span', 'lab2', r[0]));
      var tk = el('span', 'tk'), f = el('i'), a = r[1] >= 0 ? r[2] : r[2] + r[1], w = Math.abs(r[1]);
      f.style.left = (a / max * 100) + '%'; f.style.width = Math.max(1.5, w / max * 100) + '%';
      f.style.background = r[3] === 'base' ? '#3a463f' : r[3] === 'up' ? '#e5755f' : r[3] === 'tot' ? colr(v) : '#3fae78';
      if (r[3] === 'tot') { f.style.left = '0'; }
      tk.appendChild(f); d.appendChild(tk); var b = el('b', null, r[3] === 'base' || r[3] === 'tot' ? r[1] + '%' : (r[1] > 0 ? '+' : '–') + Math.abs(r[1])); b.style.color = r[3] === 'up' ? '#e5755f' : r[3] === 'down' || r[3] === 'act' ? '#3fae78' : '#eef3ee'; d.appendChild(b); wf.appendChild(d);
    });
    left.appendChild(wf);
    left.appendChild(el('p', 'nb', 'Each bar shows how many percentage points a signal adds to or takes from the chance of a late payment. Sample data.'));

    right.appendChild(el('h5', null, 'DAYS LATE, LAST 8 MONTHS'));
    var hist = el('div', 'hist');
    p.h.forEach(function (d, k) {
      var c = el('div', 'c'); if (d == null) { c.appendChild(el('i', 'na')); } else { c.appendChild(el('b', null, String(d))); var bar = el('i'); bar.style.height = Math.max(3, d / 10 * 78) + 'px'; bar.style.background = d === 0 ? '#3fae78' : d <= 3 ? '#e0a84a' : '#e5755f'; c.appendChild(bar); }
      c.appendChild(el('span', null, MONTHS[k])); hist.appendChild(c);
    });
    right.appendChild(hist);

    var wh = el('h5', null, 'WHAT WOULD CHANGE THIS'); wh.style.marginTop = '20px'; right.appendChild(wh);
    if (p.wi.length) {
      var wi = el('div', 'wi');
      p.wi.forEach(function (w, k) {
        var b = el('button'); b.type = 'button'; var on = !!applied[i][k]; b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var bx = el('span', 'bx', on ? '✓' : ''); b.appendChild(bx); b.appendChild(el('span', null, w[0])); b.appendChild(el('em', null, '–' + Math.round(w[1] * SCALE[hz]) + ' pts'));
        b.addEventListener('click', function () { if (applied[i][k]) delete applied[i][k]; else applied[i][k] = 1; renderAll(); });
        wi.appendChild(b);
      });
      right.appendChild(wi); right.appendChild(el('p', 'nb', 'Illustrative estimates for this preview. In a pilot we measure what actually works.'));
    } else { right.appendChild(el('p', 'm', 'No action needed. Keep an eye on the monthly summary.')); }

    var ev = el('h5', null, 'RECENT ACTIVITY'); ev.style.marginTop = '22px'; left.appendChild(ev);
    var ul = el('ul', 'evl'); p.ev.forEach(function (e) { var li = el('li'); li.appendChild(el('span', null, e[0])); li.appendChild(el('div', null, e[1])); ul.appendChild(li); }); left.appendChild(ul);
    grid.appendChild(left); grid.appendChild(right); g.appendChild(grid); host.appendChild(g);
  }

  function renderAll() { renderKPIs(); renderPins(); renderInsights(); renderChart(); renderDrivers(); renderTable(); renderDetail();
    document.querySelectorAll('#seg button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === hz ? 'true' : 'false'); }); }
  function select(i, scroll) { cur = i; renderAll(); if (scroll) { var d = $('#detail'); if (d && d.scrollIntoView) d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }

  var seg = $('#seg');
  HZ.forEach(function (h, k) { var b = el('button', null, SHORT[k]); b.type = 'button'; b.addEventListener('click', function () { hz = k; renderAll(); }); seg.appendChild(b); });
  renderAll();

  var demoed = false;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting || demoed || reduce) return;
      demoed = true; var k = 0;
      setTimeout(function () { var iv = setInterval(function () { k++; hz = k; renderAll(); if (k >= 3) { clearInterval(iv); setTimeout(function () { hz = 0; renderAll(); }, 1600); } }, 1300); }, 1600);
    });
  }, { threshold: 0, rootMargin: '0px 0px -35% 0px' });
  io.observe($('#dash'));
})();
