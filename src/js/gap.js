/* 생일첩 /gap/ (2026-12-28) — 두 사람 나이 차이. 날짜 셈은 js/calc.js 의 K, 띠의 설날 기준은 js/lunar.js.
 * schoolBase() 는 data/school.mjs 의 schoolOf 와 같은 규칙(tools/test-gap.mjs 가 맞춰 본다). 넣은 생일은 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  var DDI = ['쥐띠', '소띠', '호랑이띠', '토끼띠', '용띠', '뱀띠', '말띠', '양띠', '원숭이띠', '닭띠', '개띠', '돼지띠'];
  function ddiOf(y) { return DDI[((y - 4) % 12 + 12) % 12]; }
  /* 빠른 생일은 한 해 먼저 입학 — 2002년생까지 1~2월, 1950~1955년생은 1~3월 */
  function schoolBase(y, m) { return y <= 2002 && m && m <= (y >= 1950 && y <= 1955 ? 3 : 2) ? y - 1 : y; }
  function clampAdd(K, o, n) { var t = o.y * 12 + o.m - 1 + n, y = Math.floor(t / 12), m = t % 12 + 1; return K.date(y, m, Math.min(o.d, K.dim(y, m))); }
  /* a(먼저) → b 를 몇 년 몇 개월 며칠로 */
  function span(K, a, b) {
    var n = (b.y - a.y) * 12 + b.m - a.m; if (K.diff(clampAdd(K, a, n), b) < 0) n--;
    return { y: Math.floor(n / 12), m: n % 12, d: K.diff(clampAdd(K, a, n), b), days: K.diff(a, b) };
  }
  /* 띠는 설날부터 — 날짜를 다 알면 음력 해로, 아니면 태어난 해로 */
  function ddiYear(L, p) { if (L && p.m && p.d && L.setSolarDate(p.y, p.m, p.d)) return L.getLunarCalendar().year; return p.y; }
  function man(p, t) { return t.y - p.y - (t.m < p.m || (t.m === p.m && t.d < p.d) ? 1 : 0); }

  /* me·you: { y, m, d } (m·d 는 0 이면 모름), t: 오늘. age* 는 모두 세는나이 */
  function gap(K, L, me, you, t) {
    var both = [me, you], full = both.every(function (p) { return p.m && p.d; });
    for (var i = 0; i < 2; i++) {
      var p = both[i];
      if (p.m && p.d && p.d > K.dim(p.y, p.m)) return { err: 'none', who: i };
      if (p.y > t.y || (p.y === t.y && p.m && (p.m > t.m || (p.m === t.m && p.d > t.d)))) return { err: 'future', who: i };
    }
    var r = { full: full, se: Math.abs(me.y - you.y), order: Math.sign(you.y - me.y) };   /* order 1: 상대가 아래 */
    if (full) {
      var df = K.diff(K.date(me.y, me.m, me.d), K.date(you.y, you.m, you.d)); r.order = Math.sign(df);
      r.span = df >= 0 ? span(K, me, you) : span(K, you, me); r.man = [man(me, t), man(you, t)];
    }
    r.age = [t.y - me.y + 1, t.y - you.y + 1];
    var da = ddiYear(L, me), db = ddiYear(L, you);
    r.ddi = [ddiOf(da), ddiOf(db)]; r.same = r.ddi[0] === r.ddi[1]; r.turn = r.same ? Math.abs(da - db) / 12 : 0;
    r.ddiSure = both.every(function (p) { return p.m > 2 || (p.m && p.d); });
    var ba = schoolBase(me.y, me.m), bb = schoolBase(you.y, you.m);
    r.grade = Math.abs(ba - bb); r.gradeOrder = Math.sign(bb - ba);
    r.early = [ba !== me.y, bb !== you.y];
    r.maybeEarly = both.some(function (p) { return !p.m && p.y <= 2002; });
    r.at20 = { year: me.y + 19, you: me.y + 20 - you.y };
    var h = Math.ceil((98 + me.y + you.y) / 2); r.sum = { year: h, a: h - me.y + 1, b: h - you.y + 1 };
    r.twice = r.se ? { year: Math.max(me.y, you.y) + r.se - 1, big: r.se * 2, small: r.se } : null;
    return r;
  }
  /* 내 해에서 1~20살 차이 */
  function table(y, thisYear) { var a = []; for (var n = 1; n <= 20; n++) a.push({ n: n, up: y - n, upDdi: ddiOf(y - n), down: y + n <= thisYear ? y + n : null, downDdi: ddiOf(y + n) }); return a; }
  function rowsHtml(y, thisYear, y0) {
    var cell = function (v, d) { return v ? '<td>' + (v >= y0 ? '<a href="/' + v + '/">' + v + '년생</a>' : v + '년생') + '<small>' + d + '</small></td>' : '<td class="note">아직이에요</td>'; };
    return table(y, thisYear).map(function (r) { return '<tr' + (r.n === 12 ? ' class="sub"' : '') + '><td><b>' + r.n + '살</b>' + (r.n === 12 ? '<small>띠동갑</small>' : '') + '</td>' + cell(r.up, r.upDdi) + cell(r.down, r.downDdi) + '</tr>'; }).join('');
  }
  var api = { gap: gap, table: table, rowsHtml: rowsHtml, schoolBase: schoolBase, ddiOf: ddiOf };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, f = doc.getElementById('gap-form'), K = root.SaengilCalc; if (!f || !K) return;
  var $ = function (id) { return doc.getElementById(id); }, el = f.elements, L = root.KoreanLunarCalendar ? new root.KoreanLunarCalendar() : null;
  var out = $('gp-out'), hint = $('gp-hint'), msg = $('gp-msg'), ty = $('gp-ty'), touched = false, copy = '';
  function today() { var n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; }
  function person(k) { return { y: +el['y' + k].value, m: +el['m' + k].value, d: +el['d' + k].value }; }
  function tbl() { $('gp-rows').innerHTML = rowsHtml(+ty.value, today().y, +$('gp-rows').getAttribute('data-y0')); }
  function fact(s, b, i) { return '<div class="fact"><small>' + s + '</small><b>' + b + '</b><i>' + i + '</i></div>'; }
  function spanText(s) { return [s.y ? s.y + '년' : '', s.m ? s.m + '개월' : '', s.d ? s.d + '일' : ''].filter(Boolean).join(' '); }
  function draw() {
    var a = person(1), b = person(2), t = today(); msg.textContent = ''; hint.hidden = true; out.hidden = true;
    if (a.y && !touched && ty.value !== String(a.y)) { ty.value = a.y; tbl(); }
    if (!a.y || !b.y) return;
    var r = gap(K, L, a, b, t);
    if (r.err) { var w = r.who ? '상대' : '내', q = r.who ? b : a; hint.textContent = r.err === 'future' ? w + ' 생일이 아직 오지 않은 날이에요.' : q.y + '년 ' + q.m + '월에는 ' + q.d + '일이 없어요. ' + w + ' 생일을 다시 봐 주세요.'; hint.hidden = false; return; }
    var side = r.order > 0 ? '상대가 아래예요' : r.order < 0 ? '상대가 위예요' : '생일이 똑같아요';
    var big = r.full ? (r.span.days ? spanText(r.span) + ' 차이' : '같은 날 태어났어요') : r.se ? r.se + '살 차이' : '동갑이에요';
    var sub = r.full ? (r.span.days ? side + ' · 날수로 ' + r.span.days.toLocaleString('ko-KR') + '일' : side) : r.se ? side : '태어난 해가 같아요';
    var tag = r.turn ? '띠동갑이에요. 띠가 ' + (r.turn === 1 ? '한' : r.turn === 2 ? '두' : r.turn === 3 ? '세' : r.turn) + ' 바퀴 돌았어요' : '';
    $('gp-big').innerHTML = '<small>두 사람 나이 차이</small><b>' + big + '</b><span>' + sub + '</span>' + (tag ? '<span>' + tag + '</span>' : '');
    var g = !r.grade ? '같은 학년' : r.grade + '학년 차이', gi = r.early[0] || r.early[1] ? '빠른 생일로 셈했어요' : !r.grade ? '초등학교 입학하는 해가 같아요' : r.grade < 6 ? '초등학교를 ' + (6 - r.grade) + '년 같이 다닐 사이' : '초등학교에서는 못 만나요';
    var fs = fact('세는나이로', r.se ? r.se + '살 차이' : '동갑', '올해 나 ' + r.age[0] + '살 · 상대 ' + r.age[1] + '살');
    if (r.full) fs += fact('만 나이로', Math.abs(r.man[0] - r.man[1]) ? Math.abs(r.man[0] - r.man[1]) + '살 차이' : '같은 나이', '오늘 나 ' + r.man[0] + '세 · 상대 ' + r.man[1] + '세');
    fs += fact('학년', g, gi) + fact('띠', r.same ? r.ddi[0] : r.ddi[0] + ' · ' + r.ddi[1], r.turn ? '띠동갑' : r.same ? '띠가 같아요' : '나 · 상대');
    $('gp-facts').innerHTML = fs;
    var n = [];
    if (r.maybeEarly) n.push('2002년생까지는 1~2월생이 한 학년 위예요. 월을 고르면 맞춰 드려요.');
    if (!r.ddiSure) n.push('띠는 설날에 바뀌어요. 1~2월생이면 날짜까지 골라 주세요.');
    $('gp-note').textContent = n.join(' '); $('gp-note').hidden = !n.length;
    var past = function (y) { return y < t.y; }, fun = [], k = r.at20;
    fun.push(['내가 스무 살 때', k.year + '년', k.you > 0 ? '상대는 ' + k.you + '살' + (past(k.year) ? '이었어요' : '이에요') : '상대가 태어나기 ' + (1 - k.you) + '년 전']);
    if (r.twice && r.twice.big <= 120) { var olderMe = me(r); fun.push([(olderMe ? '내 나이가 상대의 두 배' : '상대 나이가 내 두 배'), r.twice.year + '년', (olderMe ? '나 ' + r.twice.big + '살 · 상대 ' + r.twice.small : '나 ' + r.twice.small + '살 · 상대 ' + r.twice.big) + '살']); }
    if (r.sum.a > 0 && r.sum.b > 0) fun.push([r.sum.a + r.sum.b === 100 ? '둘의 나이 합이 100' : '둘의 나이 합이 100을 넘는 해', r.sum.year + '년', '나 ' + r.sum.a + '살 · 상대 ' + r.sum.b + '살']);
    $('gp-fun').innerHTML = fun.map(function (x) { return '<tr><td>' + x[0] + '</td><td><b>' + x[1] + '</b><small>' + x[2] + '</small></td></tr>'; }).join('');
    copy = '나이 차이: ' + big + (tag ? ' (띠동갑)' : '') + '\n세는나이 ' + (r.se ? r.se + '살 차이' : '동갑') + ' · ' + g + '\n' + fun.map(function (x) { return x[0] + ': ' + x[1] + ' (' + x[2] + ')'; }).join('\n');
    out.hidden = false;
  }
  function me(r) { return r.age[0] > r.age[1]; }
  [el.y1, el.y2, ty].forEach(function (s) {   /* 빌드 뒤 해가 바뀌었으면 새해를 더한다 */
    var first = s.querySelector('option[value]:not([value=""])'); for (var y = +first.value + 1; y <= today().y; y++) { first.parentNode.insertBefore(new root.Option(y + '년', y), first); first = s.querySelector('option[value="' + y + '"]'); }
  });
  f.reset();
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  f.addEventListener('change', draw);
  ty.addEventListener('change', function () { touched = true; tbl(); });
  $('gp-copy').addEventListener('click', function () {
    function done(ok) { msg.textContent = ok ? '복사했어요.' : '이 브라우저에서는 복사할 수 없어요.'; }
    try { root.navigator.clipboard.writeText(copy).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  });
  tbl();
})(typeof window === 'object' ? window : globalThis);
