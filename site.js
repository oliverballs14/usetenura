(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* hero headline: word by word */
  var h = $('.h1w');
  if (h) {
    var words = h.textContent.trim().split(' ');
    h.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i); s.textContent = w;
      h.appendChild(s); h.appendChild(document.createTextNode(' '));
    });
  }

  /* nav indicator, scroll state, progress bar */
  var nav = $('#nav'), ind = $('#ind'), prog = $('#prog'), stage = $('#stage'), tick = false;
  function moveInd() {
    var a = $('#tabs a.on');
    if (!a || !ind) { if (ind) ind.style.width = '0'; return; }
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }
  addEventListener('resize', moveInd);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);
  moveInd();

  /* mobile menu */
  var burger = $('#burger'), panel = $('#panel');
  function setMenu(open) {
    if (!panel) return;
    panel.hidden = !open;
    document.documentElement.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(true); });
    panel.addEventListener('click', function (e) { if (e.target.closest('.pn-close') || e.target.closest('.pn-links a') || e.target.closest('.pn-act a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    addEventListener('resize', function () { if (innerWidth > 860) setMenu(false); });
  }

  /* story (scroll-driven) */
  var story = $('#story');
  var sis = story ? story.querySelectorAll('.si') : [];
  var pns = story ? story.querySelectorAll('.pn') : [];
  function storyUpdate() {
    if (!story) return;
    var r = story.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), s = p < .34 ? 0 : p < .67 ? 1 : 2;
    Array.prototype.forEach.call(sis, function (el, i) {
      el.classList.toggle('on', i === s);
      var lp = i < s ? 1 : i > s ? 0 : Math.min(1, Math.max(0, p * 3 - s));
      el.style.setProperty('--lp', lp.toFixed(3));
    });
    Array.prototype.forEach.call(pns, function (el, i) { el.classList.toggle('on', i === s); });
  }
  function onScroll() {
    var y = scrollY, hh = document.documentElement.scrollHeight - innerHeight;
    if (prog) prog.style.width = (hh > 0 ? y / hh * 100 : 0) + '%';
    if (nav) nav.classList.toggle('sc', y > 30);
    if (stage && !reduce && y < 900) stage.style.setProperty('--py', (-y * .08).toFixed(1));
    storyUpdate();
    tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* pointer effects: card spotlight and hero tilt */
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card,.tile');
    if (c) { var b = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - b.left) + 'px'); c.style.setProperty('--my', (e.clientY - b.top) + 'px'); }
    if (stage && !reduce && e.target.closest && e.target.closest('.hero')) {
      var sb = stage.getBoundingClientRect();
      var dx = (e.clientX - (sb.left + sb.width / 2)) / sb.width, dy = (e.clientY - (sb.top + sb.height / 2)) / sb.height;
      stage.style.setProperty('--ry', Math.max(-1, Math.min(1, dx)) * 4 + 'deg');
      stage.style.setProperty('--rx', Math.max(-1, Math.min(1, dy)) * -3 + 'deg');
    }
  });

  /* map with time slider */
  var mb = $('#mapbox'), mapDemoed = false, setHz = null;
  if (mb && !window.TENURA_DASH) {
    var props = [
      { t: 'Flat 4, Marsh Road', a: 'Hereford · 2 bed', x: 22, y: 46, rent: 1150, since: 'Mar 2025', r: [.08, .08, .1, .1], why: '11 of 12 payments on time, same day each month.' },
      { t: '12 Tanner Street', a: 'Hereford · 1 bed', x: 45, y: 62, rent: 820, since: 'Aug 2025', r: [.35, .52, .66, .74], why: 'Three late payments in four months, drifting about 4 days later each month.' },
      { t: '8 Orchard Close', a: 'Leominster · 3 bed', x: 73, y: 42, rent: 1400, since: 'Jan 2024', r: [.05, .05, .06, .06], why: 'Two years of near-perfect payment history.' },
      { t: 'Unit 2, Mill Lane', a: 'Hereford · 2 bed', x: 63, y: 78, rent: 975, since: 'Nov 2025', r: [.12, .15, .15, .18], why: 'New tenancy. Early signs are good.' },
      { t: '3 Bridge Row', a: 'Ross-on-Wye · 2 bed', x: 15, y: 76, rent: 900, since: 'Feb 2025', r: [.28, .45, .58, .7], why: 'Payments arriving later every month. Send an earlier reminder.' },
      { t: '27 Castle View', a: 'Ledbury · 1 bed', x: 85, y: 68, rent: 760, since: 'Jun 2025', r: [.06, .07, .07, .08], why: 'Every payment on time since move-in.' },
      { t: '41 Kings Acre', a: 'Hereford · 3 bed', x: 36, y: 34, rent: 1100, since: 'Sep 2025', r: [.2, .3, .4, .52], why: 'One late payment, and one partial payment last month.' }
    ];
    var hzNames = ['Today', 'In 30 days', 'In 60 days', 'In 90 days'], hz = 0, cur = 1;
    var colr = function (v) { return v >= .6 ? '#e5755f' : v >= .3 ? '#e0a84a' : '#3fae78'; };
    var lbl = function (v) { return v >= .6 ? 'Likely to slip' : v >= .3 ? 'Watch' : 'Low risk'; };
    var gbp = function (n) { return '£' + Math.round(n).toLocaleString('en-GB'); };
    var pins = props.map(function (p, i) {
      var b = document.createElement('button'); b.className = 'pin'; b.type = 'button';
      b.style.left = p.x + '%'; b.style.top = p.y + '%'; b.style.setProperty('--d', (i * 110 + 300) + 'ms'); b.setAttribute('aria-label', p.t);
      b.innerHTML = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 29C15 29 4 18 4 12a11 11 0 1 1 22 0c0 6-11 17-11 17z" fill="' + colr(p.r[0]) + '"/><circle cx="15" cy="12" r="4" fill="#06210f"/></svg>';
      b.addEventListener('click', function () { cur = i; render(); });
      mb.appendChild(b); return b;
    });
    var row = function (k, v) { var r = document.createElement('div'); r.className = 'kv'; var a = document.createElement('span'); a.textContent = k; var b = document.createElement('span'); b.textContent = v; r.appendChild(a); r.appendChild(b); return r; };
    var rng = $('#rng');
    var render = function () {
      props.forEach(function (p, i) { pins[i].querySelector('path').setAttribute('fill', colr(p.r[hz])); pins[i].classList.toggle('sel', i === cur); });
      $('#hz').textContent = hzNames[hz];
      $$('#hzl span').forEach(function (s, i) { s.classList.toggle('on', i === hz); });
      var due = 0, exp = 0, w = 0;
      props.forEach(function (p) { due += p.rent; exp += p.rent * (1 - p.r[hz]); if (p.r[hz] >= .3) w++; });
      var t = $('#tot'); t.textContent = '';
      [[gbp(exp) + ' of ' + gbp(due), 'expected on time'], [w, 'to watch or act on']].forEach(function (x) { var d = document.createElement('div'); var b = document.createElement('b'); b.textContent = x[0]; d.appendChild(b); d.appendChild(document.createTextNode(x[1])); t.appendChild(d); });
      var body = $('#sBody'), rk = $('#sRisk'); body.textContent = ''; rk.textContent = '';
      var p = props[cur], v = p.r[hz];
      $('#sTitle').textContent = p.t; $('#sAddr').textContent = p.a;
      var big = document.createElement('div'); big.className = 'risk'; big.style.color = colr(v); big.textContent = Math.round(v * 100) + '%';
      var sm = document.createElement('small'); sm.textContent = lbl(v) + ' · chance of a late payment'; big.appendChild(sm); rk.appendChild(big);
      body.appendChild(row('Rent', gbp(p.rent) + ' / month')); body.appendChild(row('Tenant since', p.since));
      $('#sWhy').textContent = 'Why: ' + p.why;
    };
    setHz = function (n) { hz = n; if (rng) rng.value = n; render(); };
    if (rng) rng.addEventListener('input', function (e) { hz = +e.target.value; render(); });
    render();
  }

  /* counters */
  function count(el) {
    var n = +el.dataset.n, t0 = null;
    function f(t) { if (!t0) t0 = t; var k = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(n * e); if (k < 1) requestAnimationFrame(f); }
    if (reduce) { el.textContent = n; return; }
    requestAnimationFrame(f);
  }

  /* reveal on scroll */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; t.classList.add('in'); io.unobserve(t);
      t.querySelectorAll('[data-n]').forEach(count);
      if (t.id === 'mapbox' && !mapDemoed && !reduce && setHz) {
        mapDemoed = true; var k = 0;
        setTimeout(function () {
          var iv = setInterval(function () {
            k++; setHz(k);
            if (k >= 3) { clearInterval(iv); setTimeout(function () { setHz(0); }, 1400); }
          }, 1100);
        }, 1500);
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -8% 0px' });
  $$('.rv,#steps,#fcard,#mapbox').forEach(function (e) { io.observe(e); });

  /* pilot form */
  var form = $('#pform');
  if (form) {
    var ENDPOINT = 'https://formspree.io/f/mnppawrj', MAIL = 'hello@usetenura.com';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('#pmsg'), btn = $('#pgo'), d = new FormData(form);
      if (d.get('_gotcha')) return;
      var name = (d.get('name') || '').trim(), agency = (d.get('agency') || '').trim(), email = (d.get('email') || '').trim();
      if (!name || !agency || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        msg.style.color = '#e5755f'; msg.textContent = 'Please add your name, agency and a valid work email.'; return;
      }
      btn.disabled = true; var label = btn.firstChild.nodeValue; btn.firstChild.nodeValue = 'Sending…';
      fetch(ENDPOINT, {
        method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'pilot request', name: name, agency: agency, email: email, tenancies: d.get('tenancies'), software: d.get('software'), page: location.pathname })
      }).then(function (r) {
        if (!r.ok) throw new Error('failed');
        form.reset(); msg.style.color = '#7ee2a8'; msg.textContent = 'Thanks. We\u2019ll be in touch within a couple of working days.';
      }).catch(function () {
        msg.style.color = '#e5755f'; msg.textContent = 'Something went wrong. Please email ' + MAIL + ' and we\u2019ll set you up.';
      }).then(function () { btn.disabled = false; btn.firstChild.nodeValue = label; });
    });
  }
})();
