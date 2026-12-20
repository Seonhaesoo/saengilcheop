/* 생일첩 '내 날짜' (2026-12-13) — 다시 오게.
 * ① 계산기(전역일·연애·결혼·100일·목표일·수능) 결과 아래 '첫 화면에 저장' → 다음에 오면 첫 화면에 오늘 기준 D-day.
 * ② 가족·친구 생일 모음 /my/ — 다가오는 순서, 음력 생일은 올해 양력으로(js/lunar.js, 한국천문연구원 자료). 날짜 페이지에서 바로 넣기.
 * 모두 이 기기 localStorage(saengil.my.v1)에만 둔다. 서버로 아무것도 보내지 않는다. */
(function () {
  'use strict';
  var KEY = 'saengil.my.v1', DAY = 864e5;
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function num(n) { return n.toLocaleString('ko-KR'); }
  function dn(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / DAY); }
  function ofDn(n) { var x = new Date(n * DAY); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay() }; }
  function parse(s) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return p ? dn(+p[1], +p[2], +p[3]) : null; }
  function iso(n) { var o = ofDn(n); return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function md(n) { var o = ofDn(n); return o.m + '월 ' + o.d + '일(' + WD[o.w] + ')'; }
  function ymdW(n) { var o = ofDn(n); return o.y + '년 ' + md(n); }
  var now = new Date(), T = dn(now.getFullYear(), now.getMonth() + 1, now.getDate()), TY = now.getFullYear();
  function dd(left) { return left === 0 ? 'D-day' : left > 0 ? 'D-' + num(left) : 'D+' + num(-left); }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.dd && o.bd) return o; } catch (e) { /* 무시 */ } return { dd: [], bd: [] }; }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function uid() { return 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1e4); }

  /* ---------- 디데이 한 줄 ---------- */
  function ddLine(x) {
    var s = parse(x.s), e = parse(x.e), big = '', sub = '';
    if (s == null) return null;
    if (x.k === 'army') {
      var left = e - T, pct = Math.max(0, Math.min(100, (T - s) / (e - s) * 100));
      big = left > 0 ? dd(left) : left === 0 ? '오늘 전역' : '전역 ' + num(-left) + '일 지남';
      sub = (x.name || '전역일') + ' ' + md(e) + (left > 0 && T >= s ? ' · 복무율 ' + pct.toFixed(1) + '%' : '');
    } else if (x.k === 'couple' || x.k === 'since') {
      var c = T - s + (x.inc ? 1 : 0);
      if (c < (x.inc ? 1 : 0)) { big = dd(s - T); sub = (x.k === 'couple' ? '사귄 날' : '시작일') + ' ' + md(s); }
      else { var nx = (Math.floor(c / 100) + 1) * 100; big = num(c) + '일째'; sub = num(nx) + '일까지 ' + dd(nx - c) + ' · ' + md(T + nx - c); }
    } else if (x.k === 'wedding') {
      var o = ofDn(s), n = TY - o.y, a = dn(TY, o.m, o.d);
      if (a < T) { n++; a = dn(TY + 1, o.m, o.d); }
      if (s > T) { big = dd(s - T); sub = '결혼식 ' + md(s); }
      else { big = a === T ? '오늘 ' + n + '주년' : dd(a - T); sub = '결혼 ' + n + '주년 ' + md(a); }
    } else {   /* target, suneung */
      big = dd(s - T); sub = (x.name || '목표일') + ' ' + ymdW(s);
    }
    return { big: big, sub: sub, label: x.label };
  }

  /* ---------- 다음 생일 ---------- */
  var LUNAR = null;
  function lunarToSolar(y, m, d, leap) {
    if (!LUNAR) return null;
    var c = new LUNAR();
    if (leap && c.setLunarDate(y, m, d, true)) { var a = c.getSolarCalendar(); return dn(a.year, a.month, a.day); }
    for (var dd0 = d; dd0 >= Math.min(d, 29); dd0--) if (c.setLunarDate(y, m, dd0, false)) { var b = c.getSolarCalendar(); return dn(b.year, b.month, b.day); }   /* 그해 그 달이 29일까지면 30일 생일은 29일로 */
    return null;
  }
  function nextBd(b) {
    var best = null;
    for (var Y = TY - 1; Y <= TY + 1 && best == null; Y++) {
      var n;
      if (b.c === 'l') n = lunarToSolar(Y, b.m, b.d, b.lp);
      else n = (b.m === 2 && b.d === 29 && !(Y % 4 === 0 && (Y % 100 !== 0 || Y % 400 === 0))) ? dn(Y, 2, 28) : dn(Y, b.m, b.d);
      if (n != null && n >= T) best = { n: n, Y: Y };
    }
    if (!best) return null;
    return { n: best.n, left: best.n - T, age: b.y ? best.Y - b.y : null };
  }
  function bdLine(b, nb) {
    var when = nb ? md(nb.n) : '';
    var src = b.c === 'l' ? '음력 ' + (b.lp ? '윤' : '') + b.m + '월 ' + b.d + '일 → 올해 양력 ' + when : '양력 ' + b.m + '월 ' + b.d + '일 ' + (nb ? '(' + WD[ofDn(nb.n).w] + ')' : '');
    if (b.c === 'l' && nb && ofDn(nb.n).y !== TY) src = src.replace('올해 양력', ofDn(nb.n).y + '년 양력');
    return { big: nb ? (nb.left === 0 ? '오늘!' : 'D-' + num(nb.left)) : '-', sub: src + (nb && nb.age != null && nb.age > 0 ? ' · ' + nb.age + '번째 생일' : '') };
  }
  function withLunar(cb) {
    if (LUNAR || window.KoreanLunarCalendar) { LUNAR = window.KoreanLunarCalendar; cb(); return; }
    var sc = document.createElement('script'); sc.src = '/js/lunar.js';
    sc.onload = function () { LUNAR = window.KoreanLunarCalendar || null; cb(); };
    sc.onerror = function () { cb(); };
    document.head.appendChild(sc);
  }
  function needsLunar(o) { return o.bd.some(function (b) { return b.c === 'l'; }); }
  function sortedBd(o) {
    return o.bd.map(function (b) { return { b: b, nb: nextBd(b) }; }).sort(function (x, y) { return (x.nb ? x.nb.left : 1e9) - (y.nb ? y.nb.left : 1e9); });
  }
  function row(l, extra) { return '<li><b class="my-big">' + esc(l.big) + '</b><span class="my-txt"><em>' + esc(l.label) + '</em><small>' + esc(l.sub) + '</small></span>' + (extra || '') + '</li>'; }

  /* ---------- ① 계산기 결과 아래 저장 ---------- */
  var SV = window.SaengilCalc;
  var CALC = {
    'army-out': function () {
      var f = document.getElementById('army-form'), s = f.querySelector('[name=start]').value, sel = f.querySelector('[name=type]');
      if (!SV || parse(s) == null) return null;
      var sv = SV.SERVICES.filter(function (x) { return x.id === sel.value; })[0] || SV.SERVICES[0];
      var p = s.split('-').map(Number), r = SV.service(SV.date(p[0], p[1], p[2]), sv.months, SV.date(TY, now.getMonth() + 1, now.getDate()));
      return { k: 'army', label: sv.name + ' ' + sv.end, name: sv.end, s: s, e: r.end.y + '-' + pad(r.end.m) + '-' + pad(r.end.d) };
    },
    'couple-out': function () { var f = document.getElementById('couple-form'), s = f.querySelector('[name=start]').value; return parse(s) == null ? null : { k: 'couple', label: '연애 기념일', s: s, inc: f.querySelector('[name=inclusive]').checked ? 1 : 0 }; },
    'wedding-out': function () { var s = document.querySelector('#wedding-form [name=start]').value; return parse(s) == null ? null : { k: 'wedding', label: '결혼기념일', s: s }; },
    'dday-out': function () { var f = document.getElementById('dday-form'), s = f.querySelector('[name=start]').value; return parse(s) == null ? null : { k: 'since', label: '기념일 (' + s.replace(/-/g, '.') + '부터)', s: s, inc: f.querySelector('[name=inclusive]').checked ? 1 : 0 }; },
    'target-out': function () { var s = document.querySelector('#target-form [name=target]').value; return parse(s) == null ? null : { k: 'target', label: '목표일', name: '목표일', s: s }; }
  };
  function sameDd(a, b) { return a.k === b.k && a.s === b.s && (a.e || '') === (b.e || ''); }
  Object.keys(CALC).forEach(function (id) {
    var out = document.getElementById(id);
    if (!out) return;
    var bar = document.createElement('div');
    bar.className = 'my-save'; bar.hidden = true;
    bar.innerHTML = '<button type="button" class="my-save-btn">☆ 첫 화면에 저장하고 매일 D-day 보기</button><a href="/my/">내 날짜 모음</a>';
    out.parentNode.insertBefore(bar, out.nextSibling);
    var btn = bar.querySelector('button'), cur = null;
    function paint() {
      cur = CALC[id]();
      if (!cur || out.hidden) { bar.hidden = true; return; }
      var done = load().dd.some(function (x) { return sameDd(x, cur); });
      btn.textContent = done ? '★ 저장됨 — 첫 화면에서 매일 볼 수 있어요' : '☆ 첫 화면에 저장하고 매일 D-day 보기';
      btn.classList.toggle('on', done);
      bar.hidden = false;
    }
    new MutationObserver(paint).observe(out, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    btn.addEventListener('click', function () {
      if (!cur) return;
      var o = load();
      if (o.dd.some(function (x) { return sameDd(x, cur); })) { location.href = '/'; return; }
      cur.id = uid(); o.dd.unshift(cur); o.dd = o.dd.slice(0, 12);
      if (save(o)) { ev('my_dd_save', { kind: cur.k }); paint(); }
    });
  });
  /* 수능 D-day 페이지 — 날짜가 박혀 있다 */
  var su = document.querySelector('[data-suneung]');
  if (su) {
    var sbar = document.createElement('div'); sbar.className = 'my-save';
    sbar.innerHTML = '<button type="button" class="my-save-btn">☆ 첫 화면에 수능 D-day 저장</button><a href="/my/">내 날짜 모음</a>';
    su.parentNode.insertBefore(sbar, su.nextSibling);
    var sitem = { k: 'target', label: '수능', name: '수능', s: su.getAttribute('data-suneung') }, sbtn = sbar.querySelector('button');
    var spaint = function () { var done = load().dd.some(function (x) { return sameDd(x, sitem); }); sbtn.textContent = done ? '★ 저장됨 — 첫 화면에서 매일 볼 수 있어요' : '☆ 첫 화면에 수능 D-day 저장'; sbtn.classList.toggle('on', done); };
    sbtn.addEventListener('click', function () { var o = load(); if (o.dd.some(function (x) { return sameDd(x, sitem); })) { location.href = '/'; return; } o.dd.unshift({ k: 'target', label: '수능', name: '수능', s: sitem.s, id: uid() }); if (save(o)) { ev('my_dd_save', { kind: 'suneung' }); spaint(); } });
    spaint();
  }

  /* 날짜(생일) 페이지 — 이 생일을 모음에 넣기 */
  var app = document.querySelector('.app[data-birth]');
  if (app) {
    var h1 = app.querySelector('h1');
    if (h1) {
      var add = document.createElement('a');
      add.className = 'my-addlink'; add.href = '/my/#add=' + app.getAttribute('data-birth');
      add.textContent = '＋ 가족·친구 생일이면 생일 모음에 넣기';
      add.addEventListener('click', function () { ev('my_bd_from_day'); });
      var anchor = h1.nextElementSibling && h1.nextElementSibling.classList.contains('lead') ? h1.nextElementSibling : h1;
      anchor.parentNode.insertBefore(add, anchor.nextSibling);
    }
  }

  /* ---------- 첫 화면 ---------- */
  var home = document.getElementById('my-home');
  if (home) {
    var o0 = load();
    if (o0.dd.length || o0.bd.length) withLunar(function () {
      var rows = o0.dd.slice(0, 3).map(ddLine).filter(Boolean).map(function (l) { return row(l); });
      sortedBd(o0).slice(0, rows.length >= 2 ? 2 : 3).forEach(function (x) { var l = bdLine(x.b, x.nb); l.label = x.b.n + ' 생일'; rows.push(row(l)); });
      home.innerHTML = '<div class="my-head"><b>내 날짜</b><span>' + md(T) + ' 기준</span></div><ul class="my-list">' + rows.join('') + '</ul><a class="my-more" href="/my/">생일 모음 · 디데이 모두 보기 →</a>';
      home.hidden = false;
      ev('my_home_view', { dd: o0.dd.length, bd: o0.bd.length });
      home.addEventListener('click', function (e) { if (e.target.closest('a')) ev('my_home_click'); });
    });
  }

  /* ---------- ② /my/ ---------- */
  var form = document.getElementById('my-add');
  if (form) {
    var bdEl = document.getElementById('my-bd'), ddEl = document.getElementById('my-dd'), ddSec = document.getElementById('my-dd-sec'), emptyEl = document.getElementById('my-bd-empty');
    var opt = function (sel, a, b, suf, first) { var h = first ? '<option value="0">' + first + '</option>' : ''; if (a <= b) for (var i = a; i <= b; i++) h += '<option value="' + i + '">' + i + suf + '</option>'; else for (var j = a; j >= b; j--) h += '<option value="' + j + '">' + j + suf + '</option>'; sel.innerHTML = h; };
    opt(form.elements.m, 1, 12, '월'); opt(form.elements.d, 1, 31, '일'); opt(form.elements.y, TY, 1920, '년생', '태어난 해 모름');
    var leapL = form.querySelector('.my-leap');
    Array.prototype.forEach.call(form.querySelectorAll('[name=c]'), function (r) { r.addEventListener('change', function () { leapL.hidden = form.querySelector('[name=c]:checked').value !== 'l'; }); });
    var mh = /#add=(\d{4})-(\d{2})-(\d{2})/.exec(location.hash);
    if (mh) { form.elements.y.value = +mh[1]; form.elements.m.value = +mh[2]; form.elements.d.value = +mh[3]; try { history.replaceState(null, '', location.pathname); } catch (e) { /* 무시 */ } setTimeout(function () { form.scrollIntoView({ block: 'center' }); form.elements.n.focus(); }, 300); }
    var render = function () {
      var o = load();
      ddSec.hidden = !o.dd.length;
      ddEl.innerHTML = o.dd.map(function (x) { var l = ddLine(x); return l ? row(l, '<button type="button" class="my-del" data-t="dd" data-id="' + x.id + '" aria-label="지우기">×</button>') : ''; }).join('');
      emptyEl.hidden = o.bd.length > 0;
      bdEl.innerHTML = sortedBd(o).map(function (x) { var l = bdLine(x.b, x.nb); l.label = x.b.n; return row(l, '<button type="button" class="my-del" data-t="bd" data-id="' + x.b.id + '" aria-label="지우기">×</button>'); }).join('');
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.my-del'); if (!b) return;
      var o = load(), t = b.getAttribute('data-t'), id = b.getAttribute('data-id');
      var it = o[t].filter(function (x) { return x.id === id; })[0];
      if (!it || !confirm('‘' + (it.n || it.label) + '’ 을(를) 지울까요?')) return;
      o[t] = o[t].filter(function (x) { return x.id !== id; }); save(o); render();
    });
    var sub = form.querySelector('button[type=submit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = form.elements.n.value.trim(), c = form.querySelector('[name=c]:checked').value, m = +form.elements.m.value, d = +form.elements.d.value, y = +form.elements.y.value;
      var msg = !n ? '이름을 넣어 주세요' : (c === 's' && d > new Date(2000, m, 0).getDate()) ? m + '월에는 ' + d + '일이 없어요' : (c === 'l' && d > 30) ? '음력은 30일까지예요' : '';
      if (msg) { sub.textContent = msg; setTimeout(function () { sub.textContent = '생일 넣기'; }, 1800); return; }
      var o = load();
      o.bd.push({ id: uid(), n: n.slice(0, 12), c: c, m: m, d: d, y: y || 0, lp: c === 'l' && form.elements.lp.checked });
      o.bd = o.bd.slice(0, 60);
      if (!save(o)) { sub.textContent = '이 브라우저는 저장할 수 없어요'; return; }
      ev('my_bd_add', { cal: c, n: o.bd.length });
      form.elements.n.value = ''; sub.textContent = '넣었어요 ✓'; setTimeout(function () { sub.textContent = '생일 넣기'; }, 1500);
      withLunar(render);
    });
    withLunar(render);
    ev('my_page_view');
  }
})();

/* 생일 페이지 '이 생일로 오늘 운세 보기'(사주첩) 누름 */
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest && e.target.closest('[data-sg]');
  if (a) { try { if (window.gtag) gtag('event', 'saju_bridge', { from: 'saengil_day', go: a.getAttribute('data-sg') || 'today' }); } catch (x) {} }
});
