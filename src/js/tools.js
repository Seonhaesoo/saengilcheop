/* 생일첩 계산기 — 만 나이(/age/), 디데이·100일(/dday/), 학년(/school/). 모든 계산은 브라우저 안에서만. */
(function () {
  'use strict';
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var DDI = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var ZOD = [[1, 20, '물병자리'], [2, 19, '물고기자리'], [3, 21, '양자리'], [4, 20, '황소자리'], [5, 21, '쌍둥이자리'], [6, 22, '게자리'], [7, 23, '사자자리'], [8, 23, '처녀자리'], [9, 23, '천칭자리'], [10, 23, '전갈자리'], [11, 23, '사수자리'], [12, 25, '염소자리']];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function utc(y, m, d) { return Date.UTC(y, m - 1, d); }
  function fromUtc(t) { var x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay() }; }
  function fmt(o) { return o.y + '년 ' + o.m + '월 ' + o.d + '일 (' + WD[o.w] + ')'; }
  function isoOf(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function parseDate(s) { var p = (s || '').split('-').map(Number); if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null; return fromUtc(utc(p[0], p[1], p[2])); }
  function today() { var n = new Date(); return fromUtc(utc(n.getFullYear(), n.getMonth() + 1, n.getDate())); }
  function daysBetween(a, b) { return Math.round((utc(b.y, b.m, b.d) - utc(a.y, a.m, a.d)) / 864e5); }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function zodiac(m, d) { var name = '염소자리'; for (var i = 0; i < ZOD.length; i++) if (m > ZOD[i][0] || (m === ZOD[i][0] && d >= ZOD[i][1])) name = ZOD[i][2]; return name; }
  function ddiOf(y, m, d) { var L = window.LNY || {}; var l = L[y]; var ly = (l && (m < l[0] || (m === l[0] && d < l[1]))) ? y - 1 : y; return DDI[((ly - 4) % 12 + 12) % 12]; }
  function num(n) { return n.toLocaleString('ko-KR'); }
  function fact(label, big, sub, hi) { return '<div class="fact' + (hi ? ' hi' : '') + '"><small>' + label + '</small><b>' + big + '</b><i>' + (sub || '') + '</i></div>'; }
  function show(el, html) { el.innerHTML = html; el.hidden = false; el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

  /* 복사하기 — 누른 단추의 글자로 결과를 알린다 */
  function copy(btn, text) {
    var t = btn.getAttribute('data-t') || btn.textContent; btn.setAttribute('data-t', t);
    function done(ok) { btn.textContent = ok ? '복사했어요' : '복사할 수 없어요'; setTimeout(function () { btn.textContent = t; }, 2000); }
    try { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  }

  /* ---------- 만 나이 ---------- */
  var af = document.getElementById('age-form');
  if (af) {
    var ys = af.querySelector('[name=y]'), ms = af.querySelector('[name=m]'), ds = af.querySelector('[name=d]'), base = af.querySelector('[name=base]');
    var T = today();
    for (var y = +ys.getAttribute('data-max'); y >= +ys.getAttribute('data-min'); y--) ys.appendChild(new Option(y + '년', y));
    for (var m = 1; m <= 12; m++) ms.appendChild(new Option(m + '월', m));
    var fillDays = function () { var n = new Date(+ys.value, +ms.value, 0).getDate(); var cur = +ds.value || 1; ds.innerHTML = ''; for (var d = 1; d <= n; d++) ds.appendChild(new Option(d + '일', d)); ds.value = Math.min(cur, n); };
    ys.value = T.y - 30; ms.value = T.m; for (var d0 = 1; d0 <= 31; d0++) ds.appendChild(new Option(d0 + '일', d0)); ds.value = T.d;
    window.addEventListener('pageshow', fillDays);   /* 처음엔 31일까지 두어야 '뒤로' 왔을 때 브라우저가 고른 날을 되살린다. 그 뒤 달에 맞춘다 */
    base.value = isoOf(T);
    ys.addEventListener('change', fillDays); ms.addEventListener('change', fillDays);
    af.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = document.getElementById('age-out');
      var b = parseDate(base.value) || T;
      var by = +ys.value, bm = +ms.value, bd = +ds.value;
      var birth = fromUtc(utc(by, bm, bd));
      var days = daysBetween(birth, b);
      if (days < 0) { show(out, '<p class="callout">기준일이 생년월일보다 앞입니다. 기준일을 다시 골라 주세요.</p>'); return; }
      var before = b.m < bm || (b.m === bm && b.d < bd);
      var man = b.y - by - (before ? 1 : 0);
      var nbY = before ? b.y : b.y + 1;
      /* 2월 29일생은 평년이면 3월 1일에 나이가 오르므로 생일도 그날로 맞춘다 */
      var bornOn = function (Y) { return fromUtc(bm === 2 && bd === 29 && !isLeap(Y) ? utc(Y, 3, 1) : utc(Y, bm, bd)); };
      var nb = days && !daysBetween(b, bornOn(b.y)) ? bornOn(b.y) : bornOn(nbY);
      var dday = daysBetween(b, nb);
      var months = (b.y - by) * 12 + (b.m - bm) - (b.d < bd ? 1 : 0);
      /* 며칠째 — 태어난 날이 1일째(날짜 페이지의 10,000일과 같은 셈) */
      var nth = days + 1, goal = Math.max(1000, Math.ceil(nth / 1000) * 1000), big = goal === 10000 ? 20000 : 10000;
      var dayAt = function (n) { return fromUtc(utc(by, bm, bd) + (n - 1) * 864e5); };
      var dayFact = function (n) { var x = dayAt(n), k = daysBetween(b, x); return fact(num(n) + '일째', x.y + '.' + x.m + '.' + x.d, WD[x.w] + '요일 · ' + (k === 0 ? '오늘!' : k > 0 ? num(k) + '일 남음' : '지남')); };
      var link = (by >= 1940 && utc(by, bm, bd) <= utc(T.y, T.m, T.d))
        ? '<p class="note"><a href="/' + by + '/' + pad(bm) + '/' + pad(bd) + '/">' + by + '년 ' + bm + '월 ' + bd + '일생 페이지에서 기념일·학번·띠·일주 보기 →</a></p>' : '';
      show(out,
        '<p class="lead"><b>' + by + '년 ' + bm + '월 ' + bd + '일생</b>(' + WD[birth.w] + '요일)은 ' + fmt(b) + ' 기준 <b>만 ' + man + '세</b>입니다.</p>' +
        '<div class="facts">' +
        fact('만 나이', man + '세', '법적 나이', true) +
        fact('연나이 / 세는나이', (b.y - by) + ' / ' + (b.y - by + 1) + '세', b.y + ' − ' + by + ' · 세는나이는 한국식') +
        fact((b.y + 1) + '년 나이', '만 ' + (b.y + 1 - by) + '세', (bm === 2 && bd === 29 && !isLeap(b.y + 1) ? '3월 1일' : bm + '월 ' + bd + '일') + '부터 · 연나이 ' + (b.y + 1 - by) + ' · 세는나이 ' + (b.y + 2 - by)) +
        fact('태어난 지', num(days) + '일', num(Math.floor(days / 7)) + '주 · ' + num(months) + '개월') +
        fact('다음 생일', dday === 0 ? '오늘!' : 'D-' + dday, fmt(nb)) +
        fact('띠 · 별자리', ddiOf(by, bm, bd) + '띠', zodiac(bm, bd)) +
        dayFact(goal) + dayFact(big) +
        '</div><button type="button" class="copy" id="age-copy">결과 복사하기</button>' + link);
      document.getElementById('age-copy').addEventListener('click', function () {
        copy(this, (daysBetween(T, b) ? fmt(b) + '이면 ' : '오늘로 ') + '태어난 지 ' + num(nth) + '일째, 만 ' + man + '세\n' + num(goal) + '일째 되는 날은 ' + fmt(dayAt(goal)) + '\nhttps://saengil.sajucheop.com/age/');
      });
    });
  }

  /* ---------- 나이표(/age/#table, 2026-12-26) ----------
   * 표는 빌드가 앞세운 해로 그려 두고, 해를 바꾸면 같은 셈(data/school.mjs agesInYear)으로 숫자만 고친다. 고른 태어난 해는 어디에도 남기지 않는다 */
  var nt = document.getElementById('ny-t');
  if (nt) {
    var nSel = document.getElementById('ny-y'), nAns = document.getElementById('ny-ans'), nDec = document.getElementById('ny-dec');
    var nRadio = document.querySelectorAll('input[name=ny]'), nRows = nt.querySelectorAll('tr[data-y]');
    var nYear = function () { for (var i = 0; i < nRadio.length; i++) if (nRadio[i].checked) return +nRadio[i].value; return today().y; };
    var ddiY = function (v) { return DDI[((v - 4) % 12 + 12) % 12] + '띠'; };
    var gradeY = function (v, Y) { var g = Y - v - 7; return g < 0 || g > 11 ? '' : g < 6 ? '초' + (g + 1) : g < 9 ? '중' + (g - 5) : '고' + (g - 8); };
    var showDec = function (d) {
      for (var i = 0; i < nt.tBodies.length; i++) nt.tBodies[i].hidden = d !== 'all' && nt.tBodies[i].getAttribute('data-d') !== String(d);
      Array.prototype.forEach.call(nDec.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-d') === String(d)); });
    };
    var paintNy = function () {
      var Y = nYear(), pick = +nSel.value;
      document.getElementById('ny-h').textContent = Y;
      Array.prototype.forEach.call(nRows, function (tr) {
        var v = +tr.getAttribute('data-y'), a = Y - v, c = tr.cells, g = gradeY(v, Y);
        c[0].querySelector('small').textContent = ddiY(v) + (g ? ' · ' + g : '');
        [a > 0 ? a - 1 : -1, a, a >= 0 ? a + 1 : -1, a].forEach(function (n, i) { c[i + 1].textContent = n < 0 ? '–' : n + '세'; });
        tr.className = v === pick ? 'me' : '';
      });
      nAns.hidden = !pick;
      if (!pick) return;
      var a = Y - pick, l = (window.LNY || {})[pick], g = gradeY(pick, Y);
      nAns.innerHTML = '<small>' + pick + '년생 · ' + Y + '년</small><b>' + (a < 0 ? '아직 태어나기 전' : a === 0 ? '만 0세' : '만 ' + (a - 1) + '세 → 생일부터 ' + a + '세') + '</b><span>' + (a < 0 ? '' : '세는나이 ' + (a + 1) + '세 · 연나이 ' + a + '세 · ') + ddiY(pick) + (g ? ' · 3월부터 ' + g : '') + '</span>' + (l ? '<span>' + l[0] + '월 ' + l[1] + '일 설 전에 태어났으면 ' + ddiY(pick - 1) + '</span>' : '');
    };
    Array.prototype.forEach.call(nRows, function (tr) { var v = +tr.getAttribute('data-y'); if (v <= today().y) nSel.appendChild(new Option(v + '년', v)); });
    var decNow = 'all'; Array.prototype.forEach.call(nt.tBodies, function (b) { if (!b.hidden) decNow = b.getAttribute('data-d'); });
    nSel.value = ''; showDec(decNow); paintNy();
    nSel.addEventListener('change', function () { if (nSel.value) showDec(Math.floor(+nSel.value / 10) * 10); paintNy(); });
    Array.prototype.forEach.call(nRadio, function (x) { x.addEventListener('change', paintNy); });
    nDec.addEventListener('click', function (e) { var d = e.target.getAttribute('data-d'); if (d) showDec(d); });
  }

  /* ---------- 우리 가족 나이(/age/, 2026-12-26) ----------
   * 태어난 날(또는 해)만 넣으면 올해·내년 나이와 띠, 다음 잔치를 한 표로. '이 기기에 기억하기'를 켠 동안만 localStorage(saengil.fam.v1)에 둔다.
   * 칸에 name 을 두지 않아 스크립트가 멈춰도 주소에 실리지 않는다. 잔치 나이는 날짜 페이지(tools/build.mjs mile)와 같다 */
  var ff = document.getElementById('fam-form');
  if (ff) {
    var FKEY = 'saengil.fam.v1', FMAX = 20;
    var $ = function (id) { return document.getElementById(id); };
    var fy = $('fam-y'), fm = $('fam-m'), fd = $('fam-d'), fn = $('fam-n'), keep = $('fam-keep'), fmsg = $('fam-msg'), fout = $('fam-out');
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
    var FEST = [['첫돌', 1], ['성년', 19], ['환갑', 60], ['칠순', 69], ['팔순', 79], ['구순', 89]];
    var fam = [];
    /* 2월 29일생: 평년에는 3월 1일에 나이가 오르니 생일도 그날로 — 위 계산기와 같다 */
    var bdayIn = function (p, Y) { return fromUtc(p.m === 2 && p.d === 29 && !isLeap(Y) ? utc(Y, 3, 1) : utc(Y, p.m, p.d)); };
    var upDay = function (p, Y) { return p.m === 2 && p.d === 29 && !isLeap(Y) ? { m: 3, d: 1 } : { m: p.m, d: p.d }; };
    var valid = function (p, N) {
      if (!p || typeof p !== 'object' || p.y !== Math.floor(p.y) || p.y < 1900 || p.y > N.y) return null;
      var q = { n: (typeof p.n === 'string' ? p.n : '').trim().slice(0, 10), y: p.y, m: 0, d: 0 };
      if (p.m || p.d) {
        var x = fromUtc(utc(p.y, p.m, p.d));
        if (x.y !== p.y || x.m !== p.m || x.d !== p.d || daysBetween(x, N) < 0) return null;
        q.m = p.m; q.d = p.d;
      }
      return q;
    };
    var ddiCell = function (p) {
      var at = function (y) { return DDI[((y - 4) % 12 + 12) % 12]; }, l = (window.LNY || {})[p.y];
      if (!p.m) return at(p.y) + '띠' + (l ? '<small>' + l[0] + '월 ' + l[1] + '일 설 전에 태어났으면 ' + at(p.y - 1) + '띠</small>' : '');
      var a = ddiOf(p.y, p.m, p.d), ip = +(window.IPD || '').charAt(p.y - 1900);
      if (ip && p.m === 2 && p.d === ip) return a + '띠<small>입춘 날이라 사주 띠는 태어난 시각에 따라 달라요</small>';
      var s = ip ? at(p.m < 2 || (p.m === 2 && p.d < ip) ? p.y - 1 : p.y) : a;
      return a + '띠' + (s !== a ? '<small>사주(입춘)로는 ' + s + '띠</small>' : '');
    };
    var nextFest = function (p, N) {
      var when = function (Y) { return Y === N.y ? '올해' : Y === N.y + 1 ? '내년' : (Y - N.y) + '년 뒤'; };
      if (p.m) {
        var h = fromUtc(utc(p.y, p.m, p.d) + 99 * 864e5), k = daysBetween(N, h);
        if (k >= 0) return '<b>백일</b><small>' + h.y + '.' + h.m + '.' + h.d + '</small><small>' + (k ? k + '일 남음' : '오늘') + '</small>';
      }
      for (var i = 0; i < FEST.length; i++) {
        var Y = p.y + FEST[i][1];
        if (!p.m) { if (Y >= N.y) return '<b>' + FEST[i][0] + '</b><small>' + Y + '년</small><small>' + when(Y) + '</small>'; continue; }
        var b = bdayIn(p, Y), left = daysBetween(N, b);
        if (left >= 0) return '<b>' + FEST[i][0] + '</b><small>' + b.y + '.' + b.m + '.' + b.d + '</small><small>' + (left === 0 ? '오늘' : left <= 100 ? left + '일 남음' : when(Y)) + '</small>';
      }
      return '<small>구순 지남</small>';
    };
    var ageCells = function (p, N) {
      var a = N.y - p.y, se = function (n) { return '<small>세는나이 ' + n + '</small>'; };
      if (!p.m) return ['<b>만 ' + (a ? (a - 1) + '~' + a : 0) + '세</b>' + se(a + 1), '<b>만 ' + a + '~' + (a + 1) + '세</b>' + se(a + 2)];
      var u = upDay(p, N.y), wait = N.m < u.m || (N.m === u.m && N.d < u.d), v = upDay(p, N.y + 1);
      var man = a - (wait ? 1 : 0), bd = bdayIn(p, N.y), sub = '';
      if (a > 0 && bd.m === N.m && bd.d === N.d) sub = '<small class="fam-bd">오늘 생일!</small>';
      else if (a > 0 && wait) sub = '<small>' + u.m + '.' + u.d + '부터 ' + a + '세</small>';
      else if (man === 0) { var mo = (N.y - p.y) * 12 + N.m - p.m - (N.d < p.d ? 1 : 0); sub = '<small>' + (mo > 0 ? mo + '개월' : (daysBetween({ y: p.y, m: p.m, d: p.d }, N) + 1) + '일째') + '</small>'; }
      return ['<b>만 ' + man + '세</b>' + se(a + 1) + sub, '<b>만 ' + (a + 1) + '세</b>' + se(a + 2) + '<small>' + v.m + '.' + v.d + '부터</small>'];
    };
    var paintFam = function () {
      var N = today();
      fout.hidden = !fam.length;
      fout.innerHTML = !fam.length ? '' : '<table class="age2 fam-t"><thead><tr><th>가족</th><th>' + N.y + '년</th><th>' + (N.y + 1) + '년</th><th>다음 잔치</th></tr></thead><tbody>' + fam.map(function (p, i) {
        var c = ageCells(p, N), born = p.m ? p.y + '.' + p.m + '.' + p.d : p.y + '년생', who = p.n || born;
        return '<tr><td><b>' + esc(who) + '</b>' + (p.n ? '<small>' + born + '</small>' : '') + '<span class="fam-ddi">' + ddiCell(p) + '</span><button type="button" class="fam-x" data-i="' + i + '" aria-label="' + esc(who) + ' 빼기">빼기</button></td><td class="man">' + c[0] + '</td><td>' + c[1] + '</td><td>' + nextFest(p, N) + '</td></tr>';
      }).join('') + '</tbody></table>';
      paintGap();
    };
    /* 두 사람 나이 차이 — 태어난 날을 다 넣은 사람끼리. 윗사람이 아랫사람이 태어난 날 몇 살이었는지와 같다 */
    var gap = $('fam-gap'), ga = $('gap-a'), gb = $('gap-b'), gapText = '';
    var nameOf = function (p) { return p.n || p.y + '년생'; };
    var gapOut = function () {
      var p = fam[+ga.value], q = fam[+gb.value], o = $('gap-out');
      $('gap-copy').hidden = true;
      if (ga.value === gb.value) { o.textContent = '서로 다른 두 사람을 골라 주세요.'; return; }
      var n = daysBetween(p, q); if (n < 0) { var t = p; p = q; q = t; n = -n; }
      var mo = (q.y - p.y) * 12 + q.m - p.m - (q.d < p.d ? 1 : 0), at = p.y * 12 + p.m - 1 + mo, ay = Math.floor(at / 12), am = at % 12 + 1;
      var rest = daysBetween({ y: ay, m: am, d: Math.min(p.d, new Date(ay, am, 0).getDate()) }, q), y = Math.floor(mo / 12);
      var len = [y ? y + '년' : '', mo % 12 ? mo % 12 + '개월' : '', rest ? rest + '일' : ''].filter(Boolean).join(' ');
      gapText = n ? nameOf(p) + ' · ' + nameOf(q) + ' 나이 차이는 ' + len + ' (' + num(n) + '일)' : nameOf(p) + ' · ' + nameOf(q) + ' 같은 날 태어났어요';
      o.innerHTML = n ? '<b>' + len + '</b><span>' + esc(nameOf(p)) + ' 쪽이 ' + num(n) + '일 먼저 태어났어요</span>' : '<b>같은 날 태어났어요</b>';
      $('gap-copy').hidden = false;
    };
    var paintGap = function () {
      var full = []; fam.forEach(function (p, i) { if (p.m) full.push(i); });
      gap.hidden = full.length < 2; if (gap.hidden) return;
      var a = ga.value, b = gb.value;
      [ga, gb].forEach(function (s) { s.length = 0; full.forEach(function (i) { s.appendChild(new Option(nameOf(fam[i]), i)); }); });
      ga.value = full.indexOf(+a) >= 0 && a !== '' ? a : full[0]; gb.value = full.indexOf(+b) >= 0 && b !== '' ? b : full[1];
      if (ga.value === gb.value) gb.value = full[ga.value === String(full[0]) ? 1 : 0];
      gapOut();
    };
    ga.addEventListener('change', gapOut); gb.addEventListener('change', gapOut);
    $('gap-copy').addEventListener('click', function () { copy(this, gapText); });
    var say = function (t) { fmsg.textContent = t; };
    var forgetFam = function () { try { localStorage.removeItem(FKEY); } catch (e) { /* 무시 */ } };
    var storeFam = function () {
      if (!keep.checked) return true;
      try { localStorage.setItem(FKEY, JSON.stringify(fam)); return true; } catch (e) { keep.checked = false; forgetFam(); say('이 브라우저에서는 기억해 둘 수 없어요. 표는 지금 화면에서만 볼 수 있어요.'); return false; }
    };
    var famDays = function () {
      var cur = +fd.value || 0, n = fm.value ? new Date(+fy.value || 2000, +fm.value, 0).getDate() : 0;
      fd.length = 1; for (var i = 1; i <= n; i++) fd.appendChild(new Option(i + '일', i));
      fd.value = cur && cur <= n ? cur : '';
    };
    for (var y6 = today().y; y6 >= 1900; y6--) fy.appendChild(new Option(y6 + '년', y6));
    for (var m6 = 1; m6 <= 12; m6++) fm.appendChild(new Option(m6 + '월', m6));
    for (var d6 = 1; d6 <= 31; d6++) fd.appendChild(new Option(d6 + '일', d6));
    fy.value = ''; fm.value = ''; fd.value = ''; keep.checked = false;
    window.addEventListener('pageshow', famDays);   /* '뒤로' 왔을 때 되살아난 달에 맞춘다 */
    fy.addEventListener('change', famDays); fm.addEventListener('change', famDays);
    try {
      var kept = JSON.parse(localStorage.getItem(FKEY) || 'null');
      if (Array.isArray(kept)) { fam = kept.map(function (p) { return valid(p, today()); }).filter(Boolean).slice(0, FMAX); keep.checked = true; }
    } catch (e) { /* 깨진 값은 없는 셈 친다 */ }
    paintFam();
    ff.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!fy.value) { say('태어난 해를 골라 주세요.'); fy.focus(); return; }
      if (fm.value && !fd.value) { say('날짜도 골라 주세요. 모르면 월을 비워 두세요.'); fd.focus(); return; }
      if (fam.length >= FMAX) { say(FMAX + '명까지 넣을 수 있어요.'); return; }
      var p = valid({ n: fn.value, y: +fy.value, m: +fm.value, d: +fd.value }, today());
      if (!p) { say('아직 오지 않은 날이에요. 날짜를 다시 봐 주세요.'); return; }
      fam.push(p); say(''); paintFam(); storeFam();
      fn.value = ''; fy.value = ''; fm.value = ''; famDays();
      fout.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    fout.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.fam-x') : null;
      if (!b) return;
      fam.splice(+b.getAttribute('data-i'), 1); say(''); paintFam(); storeFam();
    });
    keep.addEventListener('change', function () { say(''); if (keep.checked) storeFam(); else forgetFam(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) paintFam(); });   /* 자정·새해를 넘긴 채 다시 열었을 때 */
  }

  /* ---------- 100일·기념일 ---------- */
  /* 날짜 칸 — 1900~2100년만. 비었거나 벗어나면 null */
  function dateIn(input) { var o = parseDate(input.value); return o && /^(19|20|2100)/.test(input.value) && o.y >= 1900 && o.y <= 2100 ? o : null; }
  var BADDATE = '<p class="callout">날짜를 1900년부터 2100년 사이로 골라 주세요.</p>';
  function dLabel(n) { return n === 0 ? 'D-day' : n > 0 ? 'D-' + num(n) : 'D+' + num(-n); }
  /* 달력 파일(js/cal.js)·복사 단추 — list: [{ name, o: 날짜 }] */
  var ACTS = '<div class="cal-btns d-acts"><button type="button" class="ghost" data-a="copy">복사하기</button><button type="button" data-a="ics">달력에 넣기</button></div>';
  function acts(out, text, list) {
    var ics = out.querySelector('[data-a=ics]');
    out.querySelector('[data-a=copy]').addEventListener('click', function () { copy(this, text); });
    if (!list.length || !window.SaengilIcs) { ics.disabled = true; ics.hidden = true; return; }
    ics.addEventListener('click', function () {
      window.SaengilIcs.save(list.map(function (x) { return { sum: x.name, y: x.o.y, m: x.o.m, d: x.o.d, seed: 'dday', desc: '생일첩 https://saengil.sajucheop.com/dday/' }; }), 'dday.ics');
      ics.textContent = '파일을 받았어요'; setTimeout(function () { ics.textContent = '달력에 넣기'; }, 2000);
    });
  }

  var df = document.getElementById('dday-form');
  if (df) {
    var T2 = today();
    var st = df.querySelector('[name=start]'); st.value = isoOf(T2);
    var KEYS = [['100일', 100], ['200일', 200], ['300일', 300], ['1주년', 0, 1], ['500일', 500], ['2주년', 0, 2], ['1,000일', 1000], ['3주년', 0, 3], ['1,500일', 1500], ['5주년', 0, 5], ['2,000일', 2000], ['3,000일', 3000], ['10주년', 0, 10], ['5,000일', 5000], ['10,000일', 10000]];
    var paintDd = function (first) {
      var out = document.getElementById('dday-out'), s = dateIn(st);
      if (!s) { show(out, BADDATE); return; }
      var inc = df.querySelector('[name=inclusive]').checked ? 1 : 0, next = null;
      var list = KEYS.map(function (k) {
        var Y = s.y + (k[2] || 0), o = k[1] ? fromUtc(utc(s.y, s.m, s.d) + (k[1] - inc) * 864e5) : fromUtc(utc(Y, s.m, s.m === 2 && s.d === 29 && !isLeap(Y) ? 28 : s.d));
        return { name: k[0], o: o, left: daysBetween(T2, o) };
      });
      var rows = list.map(function (x) {
        if (x.left >= 0 && !next) next = x;
        return '<tr class="' + (x === next ? 'sub' : x.left < 0 ? 'past' : '') + '"><td><b>' + x.name + '</b></td><td>' + fmt(x.o) + '</td><td>' + (x.left === 0 ? '오늘' : x.left > 0 ? 'D-' + num(x.left) : '지남') + '</td></tr>';
      });
      var diff0 = daysBetween(s, T2);
      var since = diff0 < 0 ? '시작까지 D-' + num(-diff0) : diff0 + inc === 0 ? '시작한 날' : num(diff0 + inc) + '일째';
      var html = '<p class="lead">' + fmt(s) + '부터 오늘은 <b>' + since + '</b>입니다.' + (next ? ' 다음은 <b>' + next.name + '</b>, ' + fmt(next.o) + '입니다.' : '') + '</p><div class="tw"><table class="d-t"><thead><tr><th>기념일</th><th>날짜</th><th>남은 날</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' + ACTS;
      if (first) { out.innerHTML = html; out.hidden = false; } else show(out, html);   /* 처음 열 때는 화면을 옮기지 않는다 */
      var future = list.filter(function (x) { return x.left >= 0; });
      acts(out, fmt(s) + '부터 ' + since + '\n' + (future.length ? future : list).slice(0, 7).map(function (x) { return x.name + ' ' + fmt(x.o); }).join('\n') + '\nhttps://saengil.sajucheop.com/dday/', future);
    };
    df.addEventListener('submit', function (e) { e.preventDefault(); paintDd(); });
    paintDd(true);
  }

  /* ---------- 목표일 D-day ---------- */
  var tf = document.getElementById('target-form');
  if (tf) {
    var T3 = today(), ti = tf.querySelector('[name=target]'), tOut = document.getElementById('target-out');
    var quick = [].slice.call(document.querySelectorAll('#dq button'));
    var paintT = function (name) {
      var t = dateIn(ti);
      quick.forEach(function (b) { b.setAttribute('aria-pressed', String(!!name && b.getAttribute('data-name') === name)); });
      if (!t) { tf.removeAttribute('data-name'); show(tOut, BADDATE); return; }
      if (name) tf.setAttribute('data-name', name); else tf.removeAttribute('data-name');   /* js/my.js 가 첫 화면에 저장할 때 쓰는 이름 */
      var diff = daysBetween(T3, t), label = name || '목표일';
      show(tOut, '<div class="facts f2">' +
        fact(name || 'D-day', dLabel(diff), fmt(t), true) +
        fact('주로 환산', num(Math.floor(Math.abs(diff) / 7)) + '주 ' + (Math.abs(diff) % 7) + '일', diff > 0 ? '남음' : diff ? '지남' : '오늘') + '</div>' + ACTS);
      acts(tOut, label + ' ' + dLabel(diff) + '\n' + fmt(t) + '\nhttps://saengil.sajucheop.com/dday/', diff >= 0 ? [{ name: label, o: t }] : []);
    };
    /* 자주 찾는 날 — 빌드가 넣어 둔 날짜 가운데 오늘 이후 첫 날 */
    quick.forEach(function (b) {
      var o = b.getAttribute('data-d').split(',').map(parseDate).filter(function (x) { return daysBetween(T3, x) >= 0; })[0];
      if (!o) { b.hidden = true; return; }
      b.querySelector('b').textContent = dLabel(daysBetween(T3, o));
      b.querySelector('i').textContent = o.y + '.' + o.m + '.' + o.d + ' ' + WD[o.w];
      b.addEventListener('click', function () { ti.value = isoOf(o); paintT(b.getAttribute('data-name')); });
    });
    tf.addEventListener('submit', function (e) { e.preventDefault(); paintT(); });
  }

  /* ---------- 태어난 해 → 띠(/ddi/) ---------- */
  var dp = document.getElementById('ddi-y');
  if (dp) {
    var dOut = document.getElementById('ddi-out');
    for (var dy = +dp.getAttribute('data-max'); dy >= 1920; dy--) dp.appendChild(new Option(dy + '년', dy));
    var paintP = function () {
      var y = +dp.value; dOut.hidden = !y; if (!y) return;
      var at = function (v) { return DDI[((v - 4) % 12 + 12) % 12] + '띠'; }, l = window.LNY[y], ip = window.IPD.charAt(y - 1900);
      dOut.innerHTML = '<b>' + y + '년생은 ' + at(y) + '</b><span>' + l[0] + '월 ' + l[1] + '일 설날 전에 태어났으면 ' + at(y - 1) + '</span><span>사주로는 2월 ' + ip + '일 입춘 전이면 ' + at(y - 1) + '</span>' + (y >= 1940 && y <= today().y ? '<a href="/' + y + '/">' + y + '년생 나이·학번 보기 →</a>' : '');
    };
    dp.addEventListener('change', paintP); paintP();
  }

  /* ---------- 학년 계산 (data/school.mjs 와 같은 규칙: 출생연도+7년 3월 입학, 2002년생까지 1~2월생은 한 해 먼저, 학년초가 4월이던 1950~1955년생은 1~3월생) ---------- */
  var sf = document.getElementById('school-form');
  if (sf) {
    var T5 = today();
    var sy5 = sf.querySelector('[name=y]'), sm5 = sf.querySelector('[name=m]');
    for (var y5 = +sy5.getAttribute('data-max'); y5 >= +sy5.getAttribute('data-min'); y5--) sy5.appendChild(new Option(y5 + '년', y5));
    for (var m5 = 1; m5 <= 12; m5++) sm5.appendChild(new Option(m5 + '월', m5));
    sy5.value = T5.y - 10; sm5.value = T5.m;
    var GRADES = [];
    [['초등학교', 6], ['중학교', 3], ['고등학교', 3]].forEach(function (s) { for (var i = 1; i <= s[1]; i++) GRADES.push(s[0] + ' ' + i + '학년'); });
    /* 고르기만 해도 바로 나온다 */
    sy5.addEventListener('change', function () { paintS(); }); sm5.addEventListener('change', function () { paintS(); });
    sf.addEventListener('submit', function (e) { e.preventDefault(); paintS(); });
    var paintS = function () {
      var by = +sy5.value, bm = +sm5.value;
      var eLast = by >= 1950 && by <= 1955 ? 3 : 2, early = by <= 2002 && bm <= eLast;
      var base = early ? by - 1 : by;
      var elem = base + 7, hsGrad = base + 19, univ = base + 19;
      var syr = T5.m >= 3 ? T5.y : T5.y - 1;
      /* 두 학년도 — 지금(syr)과 다음(syr+1). 10월~2월은 다음 학년도를 앞에 (data/school.mjs seasonYears 와 같음) */
      var sF = (T5.m >= 10 || T5.m <= 2) ? syr + 1 : syr, sO = sF === syr ? syr + 1 : syr;
      var gradeAt = function (sy) { var kk = sy - elem; return sy < by ? '출생 전' : kk < 0 ? '미취학' : kk < 12 ? GRADES[kk] : kk < 16 ? '대학 ' + (kk - 11) + '학년' : '졸업'; };
      var yeon = T5.y - by;
      var man = yeon <= 0 ? '0' : bm < T5.m ? String(yeon) : bm > T5.m ? String(yeon - 1) : (yeon - 1) + '~' + yeon;
      var now = gradeAt(syr);
      var nY = T5.y + 1, nYeon = nY - by;
      var note = early ? ' 1~' + eLast + '월생이라 <b>빠른 ' + pad(by % 100) + '</b>에 해당해 ' + (by - 1) + '년생과 같은 학년입니다.' : (by === 2003 && bm <= 2 ? ' 2003년 1~2월생은 법 기준으로 2003년생과 같은 학년이지만, 2009년에 조기입학했다면 한 해 위(2002년생과 같은 학년)입니다.' : '');
      show(document.getElementById('school-out'),
        '<p class="lead"><b>' + by + '년 ' + bm + '월생</b>은 ' + T5.y + '년 ' + T5.m + '월 기준 <b>' + now + '</b>입니다. ' + (syr + 1) + '학년도(' + (syr + 1) + '년 3월부터)에는 <b>' + gradeAt(syr + 1) + '</b>입니다.' + note + '</p>' +
        '<div class="facts">' +
        fact(sF + '학년도', gradeAt(sF), sF + '년 3월 ~ ' + (sF + 1) + '년 2월' + (sF === syr ? ' (지금)' : ''), true) +
        fact(sO + '학년도', gradeAt(sO), sO + '년 3월 ~ ' + (sO + 1) + '년 2월' + (sO === syr ? ' (지금)' : '')) +
        fact('만 나이 (' + T5.y + '년 ' + T5.m + '월)', man + '세', '연나이 ' + yeon + ' · 세는나이 ' + (yeon + 1)) +
        fact(nY + '년 나이', '만 ' + Math.max(nYeon - 1, 0) + '~' + nYeon + '세', '연나이 ' + nYeon + ' · 세는나이 ' + (nYeon + 1)) +
        fact('초등학교 입학', elem + '년 ' + (elem <= 1961 ? 4 : 3) + '월', '졸업 ' + (elem + 6) + '년 2월') +
        fact('고등학교 졸업', hsGrad + '년 2월', hsGrad > 1993 ? '수능 ' + (hsGrad - 1) + '년 11월' : '입학 ' + (hsGrad - 3) + '년 3월') +
        fact('대학 입학', univ + '년', pad(univ % 100) + '학번 · 졸업 ' + (univ + 4) + '년') +
        fact('성년 (만 19세)', (by + 19) + '년', '술·담배는 ' + (by + 19) + '년 1월 1일부터') +
        '</div>' +
        '<p class="note"><a href="/school/' + by + '/">' + by + '년생 입학·졸업 연도표와 법적 나이 전체 보기 →</a></p>');
    };
  }

  /* ---------- N일 후·전 ---------- */
  var afm = document.getElementById('after-form');
  if (afm) {
    var T4 = today();
    var bs = afm.querySelector('[name=base]'); bs.value = isoOf(T4);
    afm.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = parseDate(bs.value); var n = parseInt(afm.querySelector('[name=n]').value, 10); if (!b || isNaN(n)) return;
      var dt = fromUtc(utc(b.y, b.m, b.d) + n * 864e5);
      show(document.getElementById('after-out'), '<div class="facts">' +
        fact((n >= 0 ? num(n) + '일 후' : num(-n) + '일 전'), dt.m + '월 ' + dt.d + '일', fmt(dt), true) +
        fact('기준일', b.m + '월 ' + b.d + '일', fmt(b)) +
        fact('주로 환산', num(Math.floor(Math.abs(n) / 7)) + '주 ' + (Math.abs(n) % 7) + '일', '') + '</div>');
    });
  }
})();
