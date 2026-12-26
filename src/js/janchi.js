/* 생일첩 /janchi/ (2026-12-26) — 태어난 날(양력·음력)로 환갑·칠순·팔순과 백일·돌 날짜.
 * 날짜 셈은 js/calc.js 의 K, 음양력은 js/lunar.js + js/lunar-birthday.js, 달력 파일은 js/cal.js 를 그대로 쓴다.
 * plan() 은 빌드(tools/janchi.mjs)와 시험(tools/test-janchi.mjs)도 쓴다. 넣은 날짜는 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  /* se: 세는나이 이름값(칠순 = 일흔 살). gap: 환갑·진갑은 60·61돌이라 세는나이·만 나이 어느 쪽으로 세도 같은 날 */
  var LIST = [
    { name: '환갑', add: 60 }, { name: '진갑', add: 61 },
    { name: '칠순', se: 70 }, { name: '희수', se: 77 }, { name: '팔순', se: 80 }, { name: '미수', se: 88 }, { name: '구순', se: 90 }, { name: '백수', se: 99 }
  ];
  var addOf = function (x, man) { return x.add || (man ? x.se : x.se - 1); };

  /* b: { lunar, y, m, d, lp }, today: K 날짜. 돌려주는 것: { err } 또는 { birth: 양력 생일, baby, rows: [{ name, y, age, date, left }] } */
  function plan(K, near, L, b, man, today) {
    var s;
    if (b.lunar) { s = near(L, b.y, b.m, b.d, b.lp); if (!s || s.cut) return { err: b.lp && !near(L, b.y, b.m, 1, true) ? 'leap' : 'none' }; s = K.date(s.s.y, s.s.m, s.s.d); }
    else { if (b.d > K.dim(b.y, b.m)) return { err: 'none' }; s = K.date(b.y, b.m, b.d); }
    var old = K.diff(s, today);
    if (old < 0) return { err: 'future' };
    var at = function (n) {   /* n번째 생일 — 음력은 그해 평달 같은 날(30일이 없으면 29일), 자료가 2050년까지라 그 뒤는 null */
      if (!b.lunar) return b.m === 2 && b.d === 29 && !K.isLeap(b.y + n) ? K.date(b.y + n, 3, 1) : K.addYears(s, n);   /* 2월 29일생은 다른 쪽과 같게 3월 1일 */
      var r = b.y + n > 2049 ? null : near(L, b.y + n, b.m, b.d, false); return r ? K.date(r.s.y, r.s.m, r.s.d) : null;
    };
    var baby = K.diff(K.addYears(s, 3), today) < 0, rows;
    if (baby) rows = [{ name: '백일', date: K.addDays(s, 99), age: '태어난 날부터 100번째' }, { name: '돌', date: at(1), age: '만 1세' }, { name: '1,000일', date: K.addDays(s, 999), age: '태어난 날부터 1,000번째' }];
    else rows = LIST.map(function (x) { var n = addOf(x, man); return { name: x.name, y: b.y + n, date: at(n), age: '세는나이 ' + (n + 1) + ' · 만 ' + n }; });
    rows.forEach(function (r) { r.left = r.date ? K.diff(today, r.date) : null; });
    return { birth: s, baby: baby, rows: rows };
  }
  var api = { LIST: LIST, addOf: addOf, plan: plan };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, f = doc.getElementById('janchi-form'), K = root.SaengilCalc; if (!f || !K) return;
  var el = f.elements, $ = function (id) { return doc.getElementById(id); }, L = null, cur = [];
  var out = $('jc-out'), hint = $('jc-hint'), msg = $('jc-msg');
  function today() { var n = new Date(); return K.date(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  function is(name) { return f.querySelector('[name=' + name + ']:checked').value === '1'; }
  function md(o) { return o.m + '월 ' + o.d + '일'; }
  function who() { return $('jc-who').value.trim().slice(0, 20); }
  function say(t) { hint.textContent = t; hint.hidden = !t; }
  function weekend(o) { if (o.w === 0 || o.w === 6) return '주말이에요'; var x = K.addDays(o, o.w === 0 ? -1 : -(o.w + 1)); return '바로 앞 토요일은 ' + md(x); }
  function draw() {
    var lunar = is('c'), y = +el.y.value, m = +el.m.value, d = +el.d.value;
    $('jc-lp').hidden = !lunar; msg.textContent = ''; out.hidden = true; say('');
    if (!y || !m || !d) return;
    if (lunar && !(root.KoreanLunarCalendar && root.SaengilLunar)) { say('음력 자료를 불러오지 못했어요. 새로 고쳐 주세요.'); return; }
    if (lunar && !L) L = new root.KoreanLunarCalendar();
    var r = plan(K, lunar ? root.SaengilLunar.near : null, L, { lunar: lunar, y: y, m: m, d: d, lp: lunar && el.lp.checked }, is('b'), today());
    if (r.err) { say(r.err === 'leap' ? y + '년에는 윤' + m + '월이 없었어요. 윤달이 맞는지 확인해 보세요.' : r.err === 'future' ? '아직 오지 않은 날이에요. 날짜를 다시 봐 주세요.' : y + '년 ' + (lunar ? '음력 ' : '') + m + '월에는 ' + d + '일이 없어요.'); return; }
    if (lunar) say('양력으로는 ' + K.fmtW(r.birth) + '에 태어났어요.' + (el.lp.checked ? ' 잔치는 평달 ' + m + '월로 셈했어요.' : ''));
    $('jc-basis').hidden = r.baby;
    cur = r.rows.filter(function (x) { return x.date && x.left >= 0; });
    var n = cur[0], big = $('jc-next'), far = r.rows.filter(function (x) { return !x.date; })[0];
    big.innerHTML = n ? '<small>다음 잔치 · ' + n.name + '</small><b>' + n.date.y + '년 ' + md(n.date) + ' <i>' + K.WD[n.date.w] + '요일</i></b><span>' + (n.left ? K.dday(n.left) : '오늘이에요') + ' · ' + n.age + '</span><span>' + weekend(n.date) + '</span>'
      : r.baby ? '<b>백일·돌·1,000일이 모두 지났어요</b>'
        : far ? '<small>다음 잔치 · ' + far.name + '</small><b>' + far.y + '년</b><span>' + far.age + '</span><span>음력은 2050년까지만 양력 날짜로 바꿀 수 있어요</span>' : '<b>백수까지 모두 지나셨어요</b>';
    $('jc-rows').innerHTML = r.rows.map(function (x) {
      return '<tr class="' + (x === n ? 'sub' : x.left !== null && x.left < 0 ? 'past' : '') + '"><td><b>' + x.name + '</b><small>' + x.age + '</small></td><td>' + (x.date ? x.date.y + '년 ' + md(x.date) + ' <span class="' + (x.date.w === 0 ? 'sun' : x.date.w === 6 ? 'sat' : '') + '">' + K.WD[x.date.w] + '</span>' : x.y + '년<small>음력은 2050년까지만 바꿔요</small>') + '</td><td>' + (x.left === null ? '' : x.left < 0 ? '지남' : x.left ? K.dday(x.left) : '오늘') + '</td></tr>';
    }).join('');
    $('jc-cal').hidden = !cur.length;
    out.hidden = false;
  }
  for (var i = today().y; i >= 1920; i--) el.y.appendChild(new root.Option(i + '년', i));
  f.reset();
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  f.addEventListener('change', draw);
  $('jc-basis').addEventListener('change', draw);
  $('jc-ics').addEventListener('click', function () {
    var w = who();
    root.SaengilIcs.save(cur.map(function (x) { return { sum: (w ? w + ' ' : '') + x.name, y: x.date.y, m: x.date.m, d: x.date.d, seed: 'janchi', desc: x.age + ' · 생일첩 ' + root.location.origin + '/janchi/' }; }), 'janchi.ics');
    msg.textContent = '파일을 받았어요. 열면 달력에 ' + cur.length + '개가 추가돼요.';
    try { if (root.gtag) root.gtag('event', 'cal_add', { kind: 'janchi' }); } catch (e) { /* 무시 */ }
  });
  $('jc-copy').addEventListener('click', function () {
    var w = who(), t = (w ? w + ' ' : '') + (cur.length > 1 ? '잔치 날짜\n' : '') + cur.map(function (x) { return x.name + ' ' + K.fmtW(x.date); }).join('\n');
    function done(ok) { msg.textContent = ok ? '복사했어요. 가족 대화방에 붙여 넣어 보세요.' : '이 브라우저에서는 복사할 수 없어요.'; }
    try { root.navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  });
  draw();
})(typeof window === 'object' ? window : globalThis);
