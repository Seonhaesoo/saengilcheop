/* 생일첩 /lunar/ (2026-12-26) — 음력 생일·기일을 한 번 넣으면 앞으로 10년의 양력 날짜.
 * 음양력은 js/lunar.js(한국천문연구원 자료), 달력 파일은 js/cal.js 의 SaengilIcs. 빌드·시험(tools/test-lunar.mjs)도 아래 dates() 를 그대로 쓴다.
 * 넣은 날짜는 '이 기기에 기억하기'를 켠 동안만 localStorage(saengil.lunar.v1)에 둔다. 주소·통계·서버로는 보내지 않는다. */
(function (root) {
  'use strict';
  function conv(L, y, m, d, leap) { if (!L.setLunarDate(y, m, d, leap)) return null; var s = L.getSolarCalendar(); return { y: s.year, m: s.month, d: s.day }; }
  /* 그 달이 29일까지면 30일은 29일로 */
  function near(L, y, m, d, leap) { var r = conv(L, y, m, d, leap); if (r) return { s: r, cut: false }; if (d === 30 && (r = conv(L, y, m, 29, leap))) return { s: r, cut: true }; return null; }
  function utc(o) { return Date.UTC(o.y, o.m - 1, o.d); }
  /* from 부터 n번. 평달 날짜가 기준이고, 그해 같은 달에 윤달이 있으면 leap 에 윤달 날짜도 담는다. ly 는 음력 해 */
  function dates(L, m, d, from, n) {
    var out = [];
    for (var y = from.y - 1; y <= 2049 && out.length < n; y++) {
      var a = near(L, y, m, d, false); if (!a || utc(a.s) < utc(from)) continue;
      var b = near(L, y, m, d, true);
      out.push({ ly: y, y: a.s.y, m: a.s.m, d: a.s.d, w: new Date(utc(a.s)).getUTCDay(), cut: a.cut, leap: b ? { y: b.s.y, m: b.s.m, d: b.s.d, w: new Date(utc(b.s)).getUTCDay() } : null });
    }
    return out;
  }
  var api = { dates: dates, conv: conv, near: near };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.SaengilLunar = api;   /* /janchi/ 도 같은 셈을 쓴다 */

  var f = root.document.getElementById('lunar-form'); if (!f || !root.KoreanLunarCalendar) return;
  var doc = root.document, L = new root.KoreanLunarCalendar(), KEY = 'saengil.lunar.v1', WD = ['일', '월', '화', '수', '목', '금', '토'], el = f.elements;
  var now = new Date(), T = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  var out = doc.getElementById('lunar-out'), hint = doc.getElementById('lunar-hint'), who = doc.getElementById('lunar-who'), msg = doc.getElementById('lunar-msg'), cur = [];
  function ev(n, p) { try { if (root.gtag) root.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function md(x) { return x.m + '월 ' + x.d + '일'; }
  function kind() { return f.querySelector('[name=k]:checked').value; }
  function word() { return kind() === 'j' ? '기일' : '음력 생일'; }
  function lun() { return '음력 ' + (el.lp.checked ? '윤' : '') + el.m.value + '월 ' + el.d.value + '일'; }
  function nth(x) {
    var n = x.ly - (+el.y.value || 9999); if (n < 1) return '';
    if (kind() === 'j') return n + '주기';
    return n + '번째 생일' + ({ 60: ' · 환갑', 69: ' · 칠순', 79: ' · 팔순' }[n] || '');
  }
  function notes(x) {
    var a = [];
    if (nth(x)) a.push(nth(x));
    if (x.cut) a.push('29일까지인 해라 29일로');
    if (x.leap) a.push('윤' + el.m.value + '월로는 ' + (x.leap.y !== x.y ? x.leap.y + '년 ' : '') + md(x.leap) + '(' + WD[x.leap.w] + ')');
    return a.join(' · ');
  }
  function keep() {
    try { if (!el.keep.checked) root.localStorage.removeItem(KEY); else root.localStorage.setItem(KEY, JSON.stringify({ k: kind(), m: +el.m.value, d: +el.d.value, y: +el.y.value, lp: el.lp.checked ? 1 : 0 })); } catch (e) { el.keep.checked = false; }
  }
  function draw() {
    var m = +el.m.value, d = +el.d.value, by = +el.y.value, lp = el.lp.checked, h = '';
    doc.getElementById('lunar-y').textContent = kind() === 'j' ? '돌아가신 해' : '태어난 해';
    msg.textContent = '';
    if (!m || !d) { out.hidden = true; hint.hidden = true; return; }
    if (by && lp && !conv(L, by, m, 1, true)) h = by + '년에는 윤' + m + '월이 없었어요. 윤달이 맞는지 확인해 보세요.';
    else if (by && !conv(L, by, m, d, lp)) h = by + '년 음력 ' + (lp ? '윤' : '') + m + '월은 29일까지였어요. 날짜를 확인해 보세요.';
    if (lp && !h) h = '윤' + m + '월이 없는 해가 많아 평달 ' + m + '월 날짜로 셈하고, 윤달이 드는 해에는 그 날짜도 적었어요.';
    hint.textContent = h; hint.hidden = !h;
    cur = dates(L, m, d, T, 10);
    var x = cur[0], left = Math.round((utc(x) - utc(T)) / 864e5);
    doc.getElementById('lunar-next').innerHTML = '<small>다음 ' + word() + ' · ' + lun() + '</small><b>' + x.y + '년 ' + md(x) + ' <i>' + WD[x.w] + '요일</i></b><span>' + (left ? 'D-' + left : '오늘이에요') + (nth(x) ? ' · ' + nth(x) : '') + '</span>';
    doc.getElementById('lunar-rows').innerHTML = cur.map(function (r) { return '<tr><td><b>' + r.y + '년</b></td><td>' + md(r) + '</td><td class="' + (r.w === 0 ? 'sun' : r.w === 6 ? 'sat' : '') + '">' + WD[r.w] + '</td><td class="note">' + notes(r) + '</td></tr>'; }).join('');
    out.hidden = false;
  }
  function pick(y, m, d, lp) { el.y.value = y || 0; el.m.value = m; el.d.value = d; el.lp.checked = !!lp; }

  f.addEventListener('submit', function (e) { e.preventDefault(); });
  f.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'solar') {   /* 양력 날짜만 알 때 — 음력으로 바꿔 위 칸을 채운다 */
      var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t.value), s = doc.getElementById('lunar-solar'); if (!p) { s.textContent = ''; return; }
      if (+p[1] < 1920 || +p[1] > T.y || !L.setSolarDate(+p[1], +p[2], +p[3])) { s.textContent = '1920년부터 올해 사이의 날짜를 넣어 주세요.'; return; }
      var l = L.getLunarCalendar(); pick(l.year, l.month, l.day, l.intercalation);
      s.textContent = '음력 ' + l.year + '년 ' + (l.intercalation ? '윤' : '') + l.month + '월 ' + l.day + '일이에요. 위 칸에 넣었어요.';
    }
    keep(); draw();
  });
  doc.getElementById('lunar-ics').addEventListener('click', function () {
    var n = who.value.trim().slice(0, 20), sum = (n ? n + ' ' : '') + word();
    root.SaengilIcs.save(cur.map(function (x) { return { sum: sum, y: x.y, m: x.m, d: x.d, seed: 'lunar', desc: lun() + (nth(x) ? ' · ' + nth(x) : '') + ' · 생일첩 ' + root.location.origin + '/lunar/' }; }), 'lunar-' + (kind() === 'j' ? 'memorial' : 'birthday') + '.ics');
    msg.textContent = cur.length + '년치를 담은 파일을 받았어요. 파일을 열면 달력에 추가돼요.';
    ev('cal_add', { kind: 'lunar', n: cur.length });
  });
  doc.getElementById('lunar-copy').addEventListener('click', function () {
    var n = who.value.trim().slice(0, 20), t = (n ? n + ' ' : '') + word() + ' (' + lun() + ')\n' + cur.map(function (x) { return x.y + '년 ' + md(x) + ' (' + WD[x.w] + ')'; }).join('\n');
    function done(ok) { msg.textContent = ok ? '복사했어요. 가족 대화방에 붙여 넣어 보세요.' : '이 브라우저에서는 복사할 수 없어요.'; }
    try { root.navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  });
  try {
    var o = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (o && o.m >= 1 && o.m <= 12 && o.d >= 1 && o.d <= 30) { pick(o.y, o.m, o.d, o.lp); el.keep.checked = true; f.querySelector('[name=k][value=' + (o.k === 'j' ? 'j' : 'b') + ']').checked = true; }
  } catch (e) { /* 저장을 막아 둔 브라우저 */ }
  draw();
})(typeof window === 'object' ? window : globalThis);
