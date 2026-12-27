/* 생일첩 /memorial/ (2026-12-28) — 돌아가신 날로 삼우제·초재~49재·백재·기일 날짜.
 * 날짜 셈은 js/calc.js 의 K, 음력은 js/lunar.js + js/lunar-birthday.js 의 dates(), 달력 파일은 js/cal.js 를 그대로 쓴다.
 * plan() 은 빌드(tools/memorial.mjs)와 시험(tools/test-memorial.mjs)도 쓴다. 넣은 날짜는 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  var JAE = ['초재', '이재', '삼재', '사재', '오재', '육재', '49재'];
  /* late 0: 돌아가신 날이 1일(기본), 1: 다음 날이 1일 */
  function nth(K, s, n, late) { return K.addDays(s, n - 1 + (late ? 1 : 0)); }
  function samu(K, s, days) { return K.addDays(s, days - 1 + 2); }   /* days 일장의 발인 날부터 세 번째 날 */

  /* p: { y, m, d, days(며칠장), late }, t: 오늘(K 날짜), n: 기일을 몇 해 */
  function plan(K, dates, L, p, t, n) {
    if (p.d > K.dim(p.y, p.m)) return { err: 'none' };
    var s = K.date(p.y, p.m, p.d); if (K.diff(s, t) < 0) return { err: 'future' };
    var left = function (o) { return o ? K.diff(t, o) : null; };
    var r = { day: s, out: K.addDays(s, p.days - 1), lunar: null };
    r.samu = { name: '삼우제', date: samu(K, s, p.days), nth: '발인부터 세 번째 날' };
    r.jae = JAE.map(function (name, i) { return { name: name, date: nth(K, s, (i + 1) * 7, p.late), nth: (i + 1) * 7 + '일째' }; });
    r.baek = { name: '백재', date: nth(K, s, 100, p.late), nth: '100일째' };
    var ld = [];
    if (L.setSolarDate(s.y, s.m, s.d)) { var l = L.getLunarCalendar(); r.lunar = { y: l.year, m: l.month, d: l.day, leap: !!l.intercalation }; ld = dates(L, l.month, l.day, K.addDays(s, 1), 200); }
    r.giil = [];
    for (var i = 1; r.giil.length < n && i < 200; i++) {
      var a = K.addYears(s, i), b = ld[i - 1] ? K.date(ld[i - 1].y, ld[i - 1].m, ld[i - 1].d) : null;
      if (K.diff(t, a) < 0 && (!b || K.diff(t, b) < 0)) continue;
      r.giil.push({ n: i, solar: a, lunar: b, cut: !!(ld[i - 1] && ld[i - 1].cut), leftS: left(a), leftL: left(b) });
    }
    [r.samu, r.baek].concat(r.jae).forEach(function (x) { x.left = left(x.date); });
    return r;
  }
  function wd(K, o) { return '<span class="' + (o.w === 0 ? 'sun' : o.w === 6 ? 'sat' : '') + '">' + K.WD[o.w] + '</span>'; }
  function md(o) { return o.m + '월 ' + o.d + '일'; }
  /* 요즘 돌아가신 날별 표 — 오늘부터 n일 */
  function recent(K, t, n) {
    var h = ''; for (var i = 0; i < n; i++) { var s = K.addDays(t, -i); h += '<tr><td><b>' + md(s) + '</b></td>' + [samu(K, s, 3), nth(K, s, 49), nth(K, s, 100)].map(function (o) { return '<td>' + md(o) + ' ' + wd(K, o) + '</td>'; }).join('') + '</tr>'; }
    return h;
  }
  var api = { plan: plan, recent: recent, JAE: JAE };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, f = doc.getElementById('memorial-form'), K = root.SaengilCalc; if (!f || !K) return;
  var $ = function (id) { return doc.getElementById(id); }, el = f.elements, L = null, cur = null;
  var out = $('mr-out'), hint = $('mr-hint'), msg = $('mr-msg');
  function today() { var n = new Date(); return K.date(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  function late() { return f.querySelector('[name=late]:checked').value === '1'; }
  function lunarOn() { return doc.querySelector('[name=mrg]:checked').value === 'l'; }
  function full(o) { return o.y + '년 ' + md(o); }
  function rest(n) { return n === null ? '' : n < 0 ? '지남' : n ? n + '일 남음' : '오늘'; }
  function say(t) { hint.textContent = t; hint.hidden = !t; }
  function row(x) { return '<tr class="' + (x.name === '49재' ? 'sub' : '') + (x.left < 0 ? ' past' : '') + '"><td><b>' + x.name + '</b><small>' + x.nth + '</small></td><td>' + full(x.date) + ' ' + wd(K, x.date) + '</td><td>' + rest(x.left) + '</td></tr>'; }
  function lun(l) { return '음력 ' + (l.leap ? '윤' : '') + l.m + '월 ' + l.d + '일'; }
  function gname(n) { return n === 1 ? '첫 기일' : n + '주기'; }
  function draw() {
    var y = +el.y.value, m = +el.m.value, d = +el.d.value; msg.textContent = ''; say(''); out.hidden = true; cur = null;
    if (!y || !m || !d) return;
    if (!(root.KoreanLunarCalendar && root.SaengilLunar)) { say('음력 자료를 불러오지 못했어요. 새로 고쳐 주세요.'); return; }
    if (!L) L = new root.KoreanLunarCalendar();
    var r = plan(K, root.SaengilLunar.dates, L, { y: y, m: m, d: d, days: +el.days.value, late: late() }, today(), 5);
    if (r.err) { say(r.err === 'future' ? '아직 오지 않은 날이에요. 날짜를 다시 봐 주세요.' : y + '년 ' + m + '월에는 ' + d + '일이 없어요.'); return; }
    cur = r;
    var x = r.jae[6], lu = lunarOn(), g = r.giil.filter(function (i) { return lu ? i.lunar && i.leftL >= 0 : i.leftS >= 0; })[0];
    var big = x.left >= 0 || !g ? ['49재', x.date, x.left, ''] : [gname(g.n), lu ? g.lunar : g.solar, lu ? g.leftL : g.leftS, lu ? lun(r.lunar) : '양력'];
    $('mr-big').innerHTML = '<small>' + big[0] + (big[3] ? ' · ' + big[3] : '') + '</small><b>' + full(big[1]) + ' <i>' + K.WD[big[1].w] + '요일</i></b><span>' + (big[2] < 0 ? '지난 날이에요' : big[2] ? big[2] + '일 남았어요' : '오늘이에요') + '</span>';
    $('mr-rows').innerHTML = [r.samu].concat(r.jae, r.baek).map(row).join('');
    $('mr-out3').textContent = '삼우제는 ' + md(r.out) + '에 발인한 것으로 셈했어요.';
    $('mr-lun').textContent = '돌아가신 날은 ' + lun(r.lunar) + '이에요.' + (r.lunar.leap ? ' 윤달이 없는 해가 많아 기일은 평달 ' + r.lunar.m + '월로 셈했어요.' : '');
    $('mr-giil').innerHTML = r.giil.map(function (i) {
      var c = function (o, l, cut) { return o ? '<td' + (l < 0 ? ' class="note"' : '') + '><small>' + o.y + '년</small>' + md(o) + ' ' + wd(K, o) + (cut ? '<small>29일까지인 달이에요</small>' : '') + '</td>' : '<td class="note">2050년부터는 음력 자료가 없어요</td>'; };
      return '<tr><td><b>' + (i.n === 1 ? '첫 기일' : i.n + '주기') + '</b></td>' + c(i.lunar, i.leftL, i.cut) + c(i.solar, i.leftS) + '</tr>';
    }).join('');
    out.hidden = false;
  }
  /* 달력·복사에 담을 것 — 앞으로 올 날만 */
  function picked() {
    var a = [], on = function (id) { return $(id).checked; }, lu = lunarOn(); if (!cur) return a;
    if (on('mr-c1')) a.push(cur.samu, cur.jae[6], cur.baek);
    if (on('mr-c2')) a = a.concat(cur.jae.slice(0, 6));
    a = a.filter(function (x) { return x.left >= 0; }).map(function (x) { return { name: x.name, date: x.date, note: x.nth }; });
    if (on('mr-c3')) cur.giil.forEach(function (i) { var o = lu ? i.lunar : i.solar; if (o && (lu ? i.leftL : i.leftS) >= 0) a.push({ name: gname(i.n), date: o, note: lu ? lun(cur.lunar) : '양력' }); });
    return a.sort(function (p, q) { return K.diff(q.date, p.date); });
  }
  function who() { var w = $('mr-who').value.trim().slice(0, 20); return w ? w + ' ' : ''; }
  var first = el.y.options[1]; for (var y = +first.value + 1; y <= today().y; y++) { el.y.insertBefore(new root.Option(y + '년', y), first); first = el.y.options[1]; }
  $('mr-recent').innerHTML = recent(K, today(), 10);
  f.reset();
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  f.addEventListener('change', draw);
  $('mr-seg').addEventListener('change', draw);
  $('mr-ics').addEventListener('click', function () {
    var a = picked(), w = who(); if (!a.length) { msg.textContent = '넣을 날을 골라 주세요. 지난 날은 넣지 않아요.'; return; }
    root.SaengilIcs.save(a.map(function (x) { return { sum: w + x.name, y: x.date.y, m: x.date.m, d: x.date.d, seed: 'memorial', desc: x.note + ' · 생일첩 ' + root.location.origin + '/memorial/' }; }), 'memorial.ics');
    msg.textContent = '파일을 받았어요. 열면 달력에 ' + a.length + '개가 들어가요.';
    try { if (root.gtag) root.gtag('event', 'cal_add', { kind: 'memorial' }); } catch (e) { /* 무시 */ }
  });
  $('mr-copy').addEventListener('click', function () {
    var a = picked(), w = who(); if (!a.length) { msg.textContent = '복사할 날을 골라 주세요. 지난 날은 넣지 않아요.'; return; }
    function done(ok) { msg.textContent = ok ? '복사했어요. 가족에게 보내실 수 있어요.' : '이 브라우저에서는 복사할 수 없어요.'; }
    try { root.navigator.clipboard.writeText(a.map(function (x) { return w + x.name + ' ' + K.fmtW(x.date); }).join('\n')).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  });
  draw();
})(typeof window === 'object' ? window : globalThis);
