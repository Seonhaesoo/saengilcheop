/* 생일첩 /biorhythm/ (2026-12-26) — 태어난 날부터 센 날수로 신체(23일)·감성(28일)·지성(33일) 사인 곡선.
 * 셈(api)은 시험(tools/test-biorhythm.mjs)도 쓴다. 날짜 셈은 js/calc.js 의 K.
 * 넣은 날짜는 '이 기기에 기억하기'를 켠 동안만 localStorage(saengil.bio.v1)에 둔다. 주소·통계·서버로는 보내지 않는다. */
(function (root) {
  'use strict';
  var CYC = [{ k: 'p', name: '신체', len: 23 }, { k: 'e', name: '감성', len: 28 }, { k: 'i', name: '지성', len: 33 }];
  var mod = function (a, n) { return ((a % n) + n) % n; };
  /* n: 태어난 날부터 지난 날수(태어난 날 0) */
  function val(n, len) { return Math.round(Math.sin(2 * Math.PI * mod(n, len) / len) * 100) || 0; }
  /* 곡선이 0을 지나는 날인지 — 23·33일 주기의 반(11.5·16.5일째)은 정오로 보고 뒷날(12·17일째)로 친다 */
  function zero(n, len) { var t = mod(n, len); return t === 0 || t === Math.ceil(len / 2); }
  function day(n) {
    var v = CYC.map(function (c) { return { k: c.k, name: c.name, v: val(n, c.len), zero: zero(n, c.len), up: val(n + 1, c.len) > val(n, c.len) }; });
    return { n: n, list: v, avg: Math.round((v[0].v + v[1].v + v[2].v) / 3) };
  }
  /* n 다음 날부터 span 일 동안 — best: 평균이 가장 높은 날, zeros: 주기마다 0을 지나는 날(날수) */
  function ahead(n, span) {
    var best = null, zeros = { p: [], e: [], i: [] };
    for (var j = 1; j <= span; j++) { var d = day(n + j); if (!best || d.avg > best.avg) best = d; d.list.forEach(function (x) { if (x.zero) zeros[x.k].push(n + j); }); }
    return { best: best, zeros: zeros };
  }
  /* 두 사람 — 태어난 날 차이만큼 어긋난 두 곡선이 얼마나 같이 움직이나. 똑같으면 100, 정반대면 0 */
  function match(diff) {
    var l = CYC.map(function (c) { return { name: c.name, pct: Math.round(Math.pow(Math.cos(Math.PI * mod(diff, c.len) / c.len), 2) * 100) }; });
    return { list: l, avg: Math.round((l[0].pct + l[1].pct + l[2].pct) / 3) };
  }
  function word(x) { return x.zero ? '바뀌는 날' : x.v >= 60 ? '아주 좋음' : x.v >= 0 ? '좋은 편' : x.v > -60 ? '조금 처짐' : '쉬어 가기'; }
  var api = { CYC: CYC, val: val, zero: zero, day: day, ahead: ahead, match: match, word: word };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, f = doc.getElementById('bio-form'), K = root.SaengilCalc; if (!f || !K) return;
  var $ = function (id) { return doc.getElementById(id); }, el = f.elements, at = $('bio-at'), g = $('bio-two').elements, KEY = 'saengil.bio.v1', SPAN = 30;
  var now = new Date(), T = K.date(now.getFullYear(), now.getMonth() + 1, now.getDate());
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function sg(v) { return v > 0 ? '+' + v : v < 0 ? '−' + -v : '0'; }
  function mdw(o) { return o.m + '월 ' + o.d + '일(' + K.WD[o.w] + ')'; }
  function say(id, t) { $(id).textContent = t; $(id).hidden = !t; }
  /* 세 칸 → 날짜. 덜 골랐으면 null, 없는 날이면 { err } */
  function dateOf(e) {
    var y = +e.y.value, m = +e.m.value, d = +e.d.value; if (!y || !m || !d) return null;
    if (d > K.dim(y, m)) return { err: y + '년 ' + m + '월에는 ' + d + '일이 없어요.' };
    var o = K.date(y, m, d); return K.diff(o, T) < 0 ? { err: '아직 오지 않은 날이에요. 태어난 날을 다시 봐 주세요.' } : o;
  }
  function curve(n, start) {
    var X = 320, Y = 150, mid = 72, amp = 58, px = function (j) { return 6 + j * (X - 12) / SPAN; }, s = '';
    s += '<line class="ax" x1="0" x2="' + X + '" y1="' + mid + '" y2="' + mid + '"/>';
    for (var j = 0; j <= SPAN; j++) { var o = K.addDays(start, j); if (j % 5 === 0) s += '<line class="tk" x1="' + px(j) + '" x2="' + px(j) + '" y1="10" y2="134"/><text x="' + px(j) + '" y="147" text-anchor="' + (j ? j === SPAN ? 'end' : 'middle' : 'start') + '">' + (o.d === 1 || !j || o.d <= 5 ? o.m + '.' + o.d : o.d) + '</text>'; }
    CYC.forEach(function (c) {
      var d = ''; for (var t = 0; t <= SPAN * 2; t++) d += (t ? 'L' : 'M') + px(t / 2).toFixed(1) + ' ' + (mid - amp * Math.sin(2 * Math.PI * (n + t / 2) / c.len)).toFixed(1);
      s += '<path class="' + c.k + '" d="' + d + '"/>';
    });
    CYC.forEach(function (c) { s += '<circle class="' + c.k + '" cx="' + px(0) + '" cy="' + (mid - amp * Math.sin(2 * Math.PI * n / c.len)).toFixed(1) + '" r="4"/>'; });
    return '<svg viewBox="0 0 ' + X + ' ' + Y + '" role="img" aria-label="' + mdw(start) + '부터 30일 바이오리듬 곡선">' + s + '</svg>';
  }
  function keep() {
    try { if (el.keep.checked) root.localStorage.setItem(KEY, JSON.stringify([+el.y.value, +el.m.value, +el.d.value])); else root.localStorage.removeItem(KEY); } catch (e) { el.keep.checked = false; }
  }
  function draw() {
    var b = dateOf(f.elements), out = $('bio-out');
    out.hidden = true; say('bio-hint', b && b.err || ''); if (!b || b.err) return;
    var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(at.value), day0 = p ? K.date(+p[1], +p[2], +p[3]) : T, n = K.diff(b, day0);
    if (n < 0) { say('bio-hint', '보는 날이 태어난 날보다 앞이에요.'); at.value = iso(T); day0 = T; n = K.diff(b, day0); }
    var r = day(n), a = ahead(n, SPAN), on = function (x) { return K.addDays(day0, x - n); };
    $('bio-day').innerHTML = '<b>' + (K.diff(T, day0) ? '' : '오늘 · ') + mdw(day0) + '</b><span>태어난 지 ' + n.toLocaleString('ko-KR') + '일째</span>';   /* 태어난 날을 0으로 — 생일 페이지의 '살아온 날'과 같다 */
    $('bio-bars').innerHTML = r.list.map(function (x) {
      return '<li class="' + x.k + '"><b>' + x.name + '</b><span class="bb"><i style="' + (x.v < 0 ? 'right:50%' : 'left:50%') + ';width:' + Math.abs(x.v) / 2 + '%"></i></span><strong>' + sg(x.v) + '</strong><small>' + word(x) + (x.zero ? '' : x.up ? ' ↗' : ' ↘') + '</small></li>';
    }).join('');
    $('bio-curve').innerHTML = curve(n, day0);
    $('bio-next').innerHTML = '<div class="fact hi"><small>한 달 안에 가장 좋은 날</small><b>' + mdw(on(a.best.n)) + '</b><i>평균 ' + sg(a.best.avg) + '</i></div>' + CYC.map(function (c) {
      return '<div class="fact ' + c.k + '"><small>' + c.name + ' 위험일</small><b>' + a.zeros[c.k].slice(0, 3).map(function (x) { var o = on(x); return o.m + '.' + o.d; }).join(' · ') + '</b></div>';
    }).join('');
    out.hidden = false;
    var b2 = dateOf(g), box = $('bio-match'); say('bio-hint2', b2 && b2.err || '');
    box.hidden = !b2 || !!b2.err; if (box.hidden) return;
    var mt = match(K.diff(b, b2));
    box.innerHTML = '<p><b>' + mt.avg + '%</b> 비슷하게 움직여요</p><ul class="bio-bars two">' + mt.list.map(function (x, i) { return '<li class="' + CYC[i].k + '"><b>' + x.name + '</b><span class="bb"><i style="left:0;width:' + x.pct + '%"></i></span><strong>' + x.pct + '%</strong></li>'; }).join('') + '</ul>';
  }
  function move(k) { var p = at.value.split('-').map(Number), o = p[2] ? K.date(p[0], p[1], p[2]) : T; at.value = iso(K.addDays(o, k)); draw(); }
  try {
    var s = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (Array.isArray(s) && !(+el.y.value)) { el.y.value = s[0]; el.m.value = s[1]; el.d.value = s[2]; el.keep.checked = true; }
  } catch (e) { /* 무시 */ }
  if (!at.value) at.value = iso(T);
  [f, $('bio-two')].forEach(function (x) { x.addEventListener('submit', function (e) { e.preventDefault(); }); x.addEventListener('change', draw); });
  f.addEventListener('change', keep);
  at.addEventListener('change', draw);
  $('bio-prev').addEventListener('click', function () { move(-1); });
  $('bio-nextd').addEventListener('click', function () { move(1); });
  $('bio-now').addEventListener('click', function () { at.value = iso(T); draw(); });
  root.addEventListener('pageshow', function (e) { if (!e.persisted) draw(); });
  draw();
})(typeof window === 'object' ? window : globalThis);
