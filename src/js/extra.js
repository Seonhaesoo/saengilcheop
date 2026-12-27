/* 생일첩 /days/ 날짜 사이 · /age/excel/ 엑셀 · /sun/ 해 뜨는 시각 · /school/early/ 빠른년생 · /tree/ 탄생목 (2026-12-28)
 * 셈은 빌드와 시험(tools/test-extra.mjs)도 같이 쓴다. 넣은 날짜는 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  var WD = '일월화수목금토', DAY = 864e5;
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function dn(s) { var a = s.split('-'); return Math.round(Date.UTC(+a[0], a[1] - 1, +a[2]) / DAY); }
  function iso(n) { var t = new Date(n * DAY); return t.getUTCFullYear() + '-' + p2(t.getUTCMonth() + 1) + '-' + p2(t.getUTCDate()); }
  function wd(n) { return ((n + 4) % 7 + 7) % 7; }   /* 1970-01-01 은 목요일 */
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function ko(n) { var a = iso(n).split('-'); return +a[0] + '년 ' + +a[1] + '월 ' + +a[2] + '일(' + WD.charAt(wd(n)) + ')'; }
  function last(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  /* 꽉 찬 달수와 남은 날 — 시작 날짜와 같은 '일'이 오면 한 달. 그 달에 그 날이 없으면 말일로 본다 */
  function months(a, b) {
    var x = iso(a).split('-').map(Number), y = iso(b).split('-').map(Number), m = (y[0] - x[0]) * 12 + y[1] - x[1];
    function at(k) { var t = x[0] * 12 + x[1] - 1 + k, yy = Math.floor(t / 12), mm = t % 12 + 1; return Math.round(Date.UTC(yy, mm - 1, Math.min(x[2], last(yy, mm))) / DAY); }
    if (at(m) > b) m--;
    return { m: m, d: b - at(m) };
  }
  /* a 부터 b 까지(두 날 모두 넣어) 주말과 쉬는 날을 뺀 날 수. hol: {'2027-01-01': 1} */
  function work(a, b, hol) { var n = 0, h = 0; for (var i = a; i <= b; i++) { var w = wd(i); if (w === 0 || w === 6) continue; if (hol[iso(i)]) h++; else n++; } return { n: n, hol: h }; }
  /* a 다음 날부터 세어 n번째 일하는 날 */
  function addWork(a, n, hol) { var i = a; while (n > 0) { i++; var w = wd(i); if (w !== 0 && w !== 6 && !hol[iso(i)]) n--; } return i; }

  /* 엑셀 식과 같은 값 */
  function excel(b, t) {
    var x = iso(b).split('-').map(Number), y = iso(t).split('-').map(Number), man = y[0] - x[0] - (y[1] * 100 + y[2] < x[1] * 100 + x[2] ? 1 : 0);
    var mo = (y[0] - x[0]) * 12 + y[1] - x[1] - (y[2] < x[2] ? 1 : 0);
    return { man: man + '', mon: mo + '', ym: Math.floor(mo / 12) + '년 ' + mo % 12 + '개월', se: y[0] - x[0] + 1 + '', yeon: y[0] - x[0] + '', days: t - b + '', wd: WD.charAt(wd(b)) + '요일',
      ddi: ['원숭이', '닭', '개', '돼지', '쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양'][x[0] % 12] + '띠' };
  }

  /* 빠른년생 — 규칙은 data/school.mjs 와 같다(시험이 맞춰 본다) */
  function early(y, m) { var e = y <= 2002 && m <= (y >= 1950 && y <= 1955 ? 3 : 2), b = e ? y - 1 : y; return { early: e, base: b, elem: b + 7, univ: b + 19, drink: y + 19 }; }

  /* 탄생목 — [이름, 한 낱말, [시작월일, 끝월일]…] */
  var TREES = [
    ['사과나무', '사랑', [1223, 101], [625, 704]], ['전나무', '신비', [102, 111], [705, 714]], ['느릅나무', '너그러움', [112, 124], [715, 725]], ['사이프러스', '믿음직함', [125, 203], [726, 804]],
    ['포플러', '망설임', [204, 208], [501, 514], [805, 813]], ['삼나무', '자신감', [209, 218], [814, 823]], ['소나무', '까다로움', [219, 229], [824, 902]], ['수양버들', '그리움', [301, 310], [903, 912]],
    ['보리수(린덴)', '의심', [311, 320], [913, 922]], ['참나무', '용기', [321, 321]], ['개암나무', '남다름', [322, 331], [924, 1003]], ['마가목', '섬세함', [401, 410], [1004, 1013]],
    ['단풍나무', '자유로움', [411, 420], [1014, 1023]], ['호두나무', '열정', [421, 430], [1024, 1111]], ['밤나무', '정직', [515, 524], [1112, 1121]], ['물푸레나무', '야망', [525, 603], [1122, 1201]],
    ['서어나무', '좋은 취향', [604, 613], [1202, 1211]], ['무화과나무', '감성', [614, 623], [1212, 1221]], ['자작나무', '영감', [624, 624]], ['올리브나무', '지혜', [923, 923]], ['너도밤나무', '창의', [1222, 1222]]
  ];
  function tree(m, d) {
    var k = m * 100 + d;
    for (var i = 0; i < TREES.length; i++) for (var j = 2; j < TREES[i].length; j++) { var r = TREES[i][j]; if (r[0] <= r[1] ? k >= r[0] && k <= r[1] : k >= r[0] || k <= r[1]) return i; }
    return -1;
  }
  /* 생년월일을 여러 꼴로 — 영어(미국·영국)·숫자·한자 */
  var EM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], HD = '〇一二三四五六七八九';
  function hanN(n) { return n < 10 ? HD[n] : (n < 20 ? '' : HD[Math.floor(n / 10)]) + '十' + (n % 10 ? HD[n % 10] : ''); }
  function ord(d) { var t = d % 10; return d + (d > 10 && d < 14 ? 'th' : t === 1 ? 'st' : t === 2 ? 'nd' : t === 3 ? 'rd' : 'th'); }
  function forms(v) {
    var p = v.split('-').map(Number), y = p[0], m = p[1], d = p[2], M = p2(m), D = p2(d), E = EM[m - 1], A = (m === 5 ? 'May' : m === 9 ? 'Sept.' : m === 6 || m === 7 ? E : E.slice(0, 3) + '.');
    return { us: E + ' ' + d + ', ' + y, uk: d + ' ' + E + ' ' + y, ab: A + ' ' + d + ', ' + y, usn: M + '/' + D + '/' + y, ukn: D + '/' + M + '/' + y, iso: y + '-' + M + '-' + D, n8: '' + y + M + D, n6: p2(y % 100) + M + D, ko: y + '년 ' + m + '월 ' + d + '일', han: String(y).split('').map(function (x) { return HD[+x]; }).join('') + '年 ' + hanN(m) + '月 ' + hanN(d) + '日', say: 'I was born on ' + E + ' ' + d + ', ' + y + '.', bd: 'My birthday is ' + E + ' ' + ord(d) + '.' };
  }
  /* n일은 몇 년 몇 개월 — 오늘부터 세지 않고 한 해 365.2425일로 어림 */
  function span(n) { var mo = Math.round(n / 30.436875), y = Math.floor(mo / 12), r = mo % 12; return mo < 1 ? n + '일' : (y ? y + '년' : '') + (y && r ? ' ' : '') + (r ? r + '개월' : ''); }
  /* 어린이집·유치원 반 — S년 3월 새 학기에 y년생. 같은 해에 태어난 아이끼리, 0세반은 한 해 전 1월 1일 뒤에 태어난 아이 (2026년도 보육사업안내 62쪽) */
  function kids(y, S) { var k = S - 1 - y; return y > S ? '태어나기 전' : k <= 0 ? '0세반' : k <= 5 ? k + '세반' : k <= 11 ? '초등학교 ' + (k - 5) + '학년' : '중학교부터'; }
  function kidRows(y, S) { var o = ''; for (var s = Math.max(S, y); s <= y + 7; s++) o += '<tr' + (s === S ? ' class="sub"' : '') + '><td>' + s + '년 3월</td><td><b>' + kids(y, s) + '</b></td><td>' + (s - y >= 4 && s - y <= 6 ? '유치원도 돼요' : '') + '</td></tr>'; return o; }
  var api = { forms: forms, span: span, kids: kids, kidRows: kidRows, dn: dn, iso: iso, wd: wd, months: months, work: work, addWork: addWork, excel: excel, early: early, TREES: TREES, tree: tree, num: num, ko: ko };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, $ = function (i) { return doc.getElementById(i); }, now = new Date(), TODAY = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY), f;
  function on(form, go) { function fn() { go(form); } form.addEventListener('input', fn); form.addEventListener('change', fn); form.addEventListener('submit', function (e) { e.preventDefault(); }); fn(); }
  function ok(v) { return /^\d{4}-\d\d-\d\d$/.test(v) && +v.slice(0, 4) >= 1900 && +v.slice(0, 4) <= 2100; }
  function copy(t, b) { var o = b.getAttribute('data-t') || b.textContent; b.setAttribute('data-t', o); function done(s) { b.textContent = s; setTimeout(function () { b.textContent = o; }, 1400); } try { root.navigator.clipboard.writeText(t).then(function () { done('복사했어요'); }, function () { done('길게 눌러 복사'); }); } catch (e) { done('길게 눌러 복사'); } }

  /* ---------- /days/ ---------- */
  if ((f = $('dy-form'))) {
    var HOL = root.HOLS || {}, ys = Object.keys(HOL).map(function (k) { return +k.slice(0, 4); }), Y1 = Math.min.apply(null, ys), Y2 = Math.max.apply(null, ys);
    if (!f.elements.a.value) f.elements.a.value = iso(TODAY);
    if (!f.elements.b.value) f.elements.b.value = (now.getFullYear() + 1) + '-01-01';
    on(f, function (f) {
      var a = f.elements.a.value, b = f.elements.b.value, out = $('dy-out');
      if (!ok(a) || !ok(b)) { $('dy-b').textContent = '날짜 두 개를 넣어 주세요'; $('dy-s').textContent = '1900년부터 2100년까지'; $('dy-t').textContent = ''; out.hidden = true; return; }
      var x = dn(a), y = dn(b), sw = x > y; if (sw) { var t = x; x = y; y = t; }
      var m = months(x, y), w = work(x, y, HOL), n = y - x, inR = +iso(x).slice(0, 4) >= Y1 && +iso(y).slice(0, 4) <= Y2;
      out.hidden = false;
      $('dy-s').textContent = ko(x) + '부터 ' + ko(y) + '까지'; $('dy-b').textContent = num(n) + '일'; $('dy-t').textContent = '첫날도 세면 ' + num(n + 1) + '일' + (sw ? ' · 앞뒤 날짜를 바꿔 셌어요' : '');
      $('dy-m').textContent = m.m ? num(m.m) + '개월' + (m.d ? ' ' + m.d + '일' : '') : m.d + '일'; $('dy-y').textContent = m.m >= 12 ? Math.floor(m.m / 12) + '년 ' + m.m % 12 + '개월' + (m.d ? ' ' + m.d + '일' : '') : '1년이 안 돼요';
      $('dy-w').textContent = num(Math.floor(n / 7)) + '주' + (n % 7 ? ' ' + n % 7 + '일' : ''); $('dy-k').textContent = num(w.n) + '일'; $('dy-ks').textContent = inR ? '주말과 공휴일 ' + w.hol + '일을 뺐어요' : '주말만 뺐어요';
    });
    var g = $('dw-form'); if (!g.elements.a.value) g.elements.a.value = iso(TODAY);
    on(g, function () {
      var a = g.elements.a.value, n = +g.elements.n.value;
      if (!ok(a) || !(n >= 1 && n <= 400) || n % 1) { $('dw-b').textContent = '1에서 400까지 넣어 주세요'; $('dw-t').textContent = ''; return; }
      var r = addWork(dn(a), n, HOL), yy = +iso(r).slice(0, 4);
      $('dw-b').textContent = ko(r); $('dw-t').textContent = ko(dn(a)) + '의 다음 날부터 셌어요' + (+a.slice(0, 4) < Y1 || yy > Y2 ? ' · 주말만 뺐어요' : '');
    });
  }

  /* ---------- /age/excel/ ---------- */
  if ((f = $('ex-form'))) {
    on(f, function (f) { var v = f.elements.b.value, good = ok(v) && dn(v) <= TODAY, r = good ? excel(dn(v), TODAY) : null; Array.prototype.forEach.call(doc.querySelectorAll('[data-ex]'), function (e) { e.textContent = r ? r[e.getAttribute('data-ex')] : '-'; }); });
    doc.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cp]'); if (b) copy($(b.getAttribute('data-cp')).textContent, b); });
  }

  /* ---------- /school/early/ ---------- */
  if ((f = $('er-form'))) on(f, function (f) {
    var y = +f.elements.y.value, m = +f.elements.m.value, r = early(y, m), Y = now.getFullYear(), yy = p2(y % 100);
    $('er-s').textContent = y + '년 ' + m + '월생'; $('er-b').textContent = r.early ? '빠른 ' + yy + ' 맞아요' : '빠른년생이 아니에요';
    $('er-t').textContent = (r.early ? y - 1 + '년생과 같은 학년' : y + '년생끼리 같은 학년') + ' · ' + r.elem + '년 초등학교 입학 · ' + p2(r.univ % 100) + '학번 · 술은 ' + r.drink + '년 1월 1일부터' + (r.drink <= Y ? '(지남)' : '') + (y === 2003 && m <= 2 ? ' · 일찍 넣은 집은 2002년생과 같은 학년' : '');
  });

  /* ---------- /birthdate/ ---------- */
  if ((f = $('bf-form'))) {
    on(f, function (f) { var v = f.elements.b.value; if (!ok(v)) return; var r = forms(v); [].forEach.call(doc.querySelectorAll('[data-bf]'), function (e) { e.textContent = r[e.getAttribute('data-bf')]; }); });
    doc.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cb]'); if (b) copy(b.parentNode.querySelector('[data-bf]').textContent, b); });
  }

  /* ---------- /days/ 며칠은 몇 년 ---------- */
  if ((f = $('ds-form'))) on(f, function (f) {
    var n = Math.floor(+f.elements.n.value); if (!(n >= 1 && n <= 40000)) { $('ds-b').textContent = '1에서 40,000까지 넣어 주세요'; $('ds-t').textContent = ''; return; }
    $('ds-s').textContent = num(n) + '일은'; $('ds-b').textContent = '약 ' + span(n); $('ds-t').textContent = '오늘부터 세면 ' + ko(TODAY + n - 1) + '이 ' + num(n) + '일째예요';
  });

  /* ---------- /school/kids/ ---------- */
  if ((f = $('kd-form'))) on(f, function (f) {
    var y = +f.elements.y.value, S = +f.getAttribute('data-s');
    $('kd-s').textContent = y + '년생은 ' + S + '년 3월에'; $('kd-b').textContent = kids(y, S); $('kd-t').textContent = '초등학교는 ' + (y + 7) + '년 3월에 들어가요'; $('kd-r').innerHTML = kidRows(y, S);
  });

  /* ---------- /tree/ ---------- */
  if ((f = $('tr-form'))) {
    if (!f.getAttribute('data-set')) { f.setAttribute('data-set', 1); f.elements.m.value = now.getMonth() + 1; f.elements.d.value = now.getDate(); }
    on(f, function (f) {
      var m = +f.elements.m.value, d = +f.elements.d.value, mx = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; if (d > mx) { d = mx; f.elements.d.value = d; }
      var i = tree(m, d), t = TREES[i]; $('tr-s').textContent = m + '월 ' + d + '일 탄생목'; $('tr-b').textContent = t[0]; $('tr-t').textContent = '뜻은 ‘' + t[1] + '’';
      Array.prototype.forEach.call(doc.querySelectorAll('[data-tr]'), function (r) { r.className = +r.getAttribute('data-tr') === i ? 'sub' : ''; });
    });
  }

  /* ---------- /sun/ ---------- */
  var S = root.Sunrise;
  if ((f = $('su-form')) && S) {
    if (!f.elements.d.value) f.elements.d.value = iso(TODAY);
    var short = function (n) { return S.hm(n).replace(/^오[전후] /, ''); };
    on(f, function (f) {
      var v = f.elements.d.value, p = S.PLACES.filter(function (x) { return x[0] === f.elements.p.value; })[0];
      if (!ok(v)) { $('su-b').textContent = '날짜를 골라 주세요'; return; }
      var a = v.split('-').map(Number), r = S.day(a[0], a[1], a[2], p), n = dn(v), q = iso(n - 1).split('-').map(Number), z = S.day(q[0], q[1], q[2], p), len = Math.round(r.set) - Math.round(r.rise), df = Math.round((r.set - r.rise - z.set + z.rise) * 60);
      $('su-s').textContent = ko(n) + ' ' + p[0]; $('su-b').textContent = '해 뜸 ' + short(r.rise) + ' · 해 짐 ' + short(r.set);
      $('su-t').textContent = '낮 길이 ' + Math.floor(len / 60) + '시간 ' + len % 60 + '분 · 어제보다 ' + (Math.abs(df) < 5 ? '거의 그대로예요' : (Math.abs(df) >= 60 ? Math.floor(Math.abs(df) / 60) + '분 ' : '') + Math.abs(df) % 60 + '초 ' + (df > 0 ? '길어요' : '짧아요'));
      $('su-c').innerHTML = S.PLACES.filter(function (x) { return x[3] === 'city'; }).map(function (x) { var k = S.day(a[0], a[1], a[2], x); return '<tr' + (x === p ? ' class="sub"' : '') + '><td><b>' + x[0] + '</b></td><td>' + short(k.rise) + '</td><td>' + short(k.set) + '</td></tr>'; }).join('');
      $('su-ch').textContent = a[1] + '월 ' + a[2] + '일 지역별 해 뜨고 지는 시각'; $('su-mh').textContent = p[0] + ' 달마다 해 뜨고 지는 시각';
      $('su-m').innerHTML = monthRows(S, a[0], p);
    });
  }
  function monthRows(S, y, p) { var o = ''; for (var m = 1; m <= 12; m++) { var a = S.day(y, m, 1, p), b = S.day(y, m, 15, p), h = function (n) { return S.hm(n).replace(/^오[전후] /, ''); }; o += '<tr><td><b>' + m + '월</b></td><td>' + h(a.rise) + ' / ' + h(a.set) + '</td><td>' + h(b.rise) + ' / ' + h(b.set) + '</td></tr>'; } return o; }
}(typeof window === 'undefined' ? this : window));
