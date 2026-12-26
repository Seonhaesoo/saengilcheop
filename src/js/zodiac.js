/* 생일첩 별자리 궁합 (2026-12-26) — 황도 열두 칸에서 두 별자리가 몇 칸 떨어졌는지(0~6)와 원소로 읽는다.
 * 셈(api)은 빌드(tools/zodiac.mjs)와 시험도 쓴다. 고른 별자리는 주소·저장소·통계에 남기지 않는다. */
(function (root) {
  'use strict';
  var KEYS = ['aquarius', 'pisces', 'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn'];
  var EL = { 불: '#E07A5F', 흙: '#B98D28', 공기: '#5C93C9', 물: '#2C69A8' };
  /* 떨어진 칸 수별 풀이 */
  var A = [
    { s: 80, t: '나를 보는 것 같은 사이', love: '좋아하는 것도 화나는 것도 비슷해서 금방 가까워져요.', work: '말하지 않아도 손발이 맞아요. 다만 둘 다 못하는 일은 비어 있기 쉬워요.', care: '단점까지 닮아서, 상대에게 난 짜증이 사실 내 얘기일 때가 있어요.' },
    { s: 60, t: '바로 옆집에 사는 사이', love: '처음엔 왜 저러나 싶다가 알수록 궁금해져요.', work: '한 사람이 벌인 일을 다른 사람이 마무리하면 잘 돌아가요.', care: '속도가 달라요. 재촉하지 말고 기다려 주세요.' },
    { s: 88, t: '친구처럼 편한 사이', love: '대화가 잘 통해서 친구로 시작해 연인이 되기 좋아요.', work: '서로 아이디어를 보태 주는 짝이에요.', care: '편하다고 표현을 아끼면 그냥 친구로 남을 수 있어요.' },
    { s: 52, t: '불꽃이 튀는 사이', love: '끌리는 만큼 자주 부딪혀요. 싸우고 나서 더 가까워지기도 해요.', work: '방식이 달라요. 맡을 일을 먼저 나누면 덜 다퉈요.', care: '이기려고 들면 끝이 없어요. 한 번씩 져 주세요.' },
    { s: 95, t: '가장 잘 맞는 사이', love: '함께 있으면 힘이 나고, 애쓰지 않아도 편해요.', work: '바라보는 곳이 같아서 큰일을 같이 하기 좋아요.', care: '너무 편해서 고맙다는 말을 잊기 쉬워요.' },
    { s: 48, t: '알쏭달쏭한 사이', love: '서로 다른 나라 말을 하는 느낌이라 자꾸 신경이 쓰여요.', work: '일하는 순서부터 달라요. 자주 물어보면 뜻밖에 배울 게 많아요.', care: '짐작하지 말고 말로 물어보세요.' },
    { s: 78, t: '정반대라서 끌리는 사이', love: '나에게 없는 것을 가진 사람이라 첫눈에 끌리기 쉬워요.', work: '서로 빈 곳을 채워 줘요. 역할이 뚜렷할수록 좋아요.', care: '바꾸려고 하면 부딪혀요. 다른 점을 그대로 두세요.' }
  ];
  var PAIR = {
    '불불': '불과 불이 만나 금세 활활 타올라요.', '흙흙': '흙과 흙이 만나 천천히, 단단하게 쌓여요.', '공기공기': '바람끼리 만나 이야기가 끊이지 않아요.', '물물': '물과 물이 만나 말없이도 마음이 섞여요.',
    '공기불': '바람이 불을 키워 주듯 서로 신이 나요.', '물흙': '물이 흙을 적셔 주듯 서로를 키워요.', '불흙': '불은 서두르고 흙은 버텨서 속도를 맞춰야 해요.', '물불': '물과 불이라 뜨겁다가도 금방 식을 수 있어요.', '공기흙': '바람은 떠나고 싶고 흙은 머물고 싶어 해요.', '공기물': '바람은 생각으로, 물은 마음으로 말해요.'
  };
  function gap(a, b) { var d = Math.abs(KEYS.indexOf(a) - KEYS.indexOf(b)); return Math.min(d, 12 - d); }
  function match(a, b, ea, eb) { var g = gap(a, b), x = A[g]; return { gap: g, score: x.s, title: x.t, love: x.love, work: x.work, care: x.care, pair: PAIR[[ea, eb].sort().join('')] }; }
  /* 열두 별자리 바퀴 — a 와 b 를 잇는다 */
  function wheel(L, a, b) {
    var P = function (i, r) { var t = (i * 30 - 90) * Math.PI / 180; return [(150 + r * Math.cos(t)).toFixed(1), (150 + r * Math.sin(t)).toFixed(1)]; };
    var ia = KEYS.indexOf(a), ib = KEYS.indexOf(b), s = '<svg viewBox="0 0 300 300" class="zw" role="img" aria-label="' + L[ia].kor + (ib < 0 ? '' : '와 ' + L[ib].kor) + '의 자리"><circle cx="150" cy="150" r="116" fill="none" stroke="#C9BDA6" stroke-dasharray="2 5"/>';
    if (ib >= 0 && ia !== ib) { var p = P(ia, 116), q = P(ib, 116); s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="#B8382D" stroke-width="3"/>'; }
    L.forEach(function (z, i) { var c = P(i, 116), on = i === ia || i === ib; s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (on ? 24 : 17) + '" fill="' + (on ? EL[z.el] : '#FFFDF8') + '" stroke="' + EL[z.el] + '" stroke-width="1.5"/><text x="' + c[0] + '" y="' + (+c[1] + (on ? 7 : 5)) + '" text-anchor="middle" font-size="' + (on ? 21 : 15) + '" fill="' + (on ? '#fff' : EL[z.el]) + '">' + z.sym + '\uFE0E</text>'; });
    return s + '</svg>';
  }
  var api = { KEYS: KEYS, EL: EL, A: A, PAIR: PAIR, gap: gap, match: match, wheel: wheel };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var D = root.document, $ = function (id) { return D.getElementById(id); };
  /* 생일로 별자리 찾기(/zodiac/) */
  var pm = $('zd-m'), pd = $('zd-d'), data = $('zd-data'), L = data ? JSON.parse(data.textContent) : [];
  function of(m, d) { var v = m * 100 + d; return L.filter(function (z) { var f = z.f[0] * 100 + z.f[1], t = z.t[0] * 100 + z.t[1]; return f <= t ? v >= f && v <= t : v >= f || v <= t; })[0]; }
  if (pm) {
    var find = function () {
      var m = +pm.value, last = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] || 31, out = $('zd-out');
      Array.prototype.forEach.call(pd.options, function (o) { o.hidden = o.disabled = +o.value > last; });
      if (+pd.value > last) pd.value = last;
      var z = m && +pd.value ? of(m, +pd.value) : null; out.hidden = !z;
      if (z) out.innerHTML = '<b>' + z.sym + ' ' + z.kor + '</b><span>' + z.k.join(' · ') + '</span><a href="/zodiac/' + z.slug + '/">' + z.kor + ' 성격과 궁합 보기 →</a>';
    };
    pm.addEventListener('change', find); pd.addEventListener('change', find); root.addEventListener('pageshow', function () { setTimeout(find, 0); });
  }
  /* 궁합(/zodiac/match/) */
  var a = $('zm-a'), b = $('zm-b'); if (!a) return;
  function draw() {
    var x = L[KEYS.indexOf(a.value)], y = L[KEYS.indexOf(b.value)], out = $('zm-out'); out.hidden = !x;
    if (!x) return;
    $('zm-wheel').innerHTML = wheel(L, x.slug, y ? y.slug : '');
    $('zm-res').hidden = !y;
    if (y) {
      var r = match(x.slug, y.slug, x.el, y.el);
      $('zm-t').textContent = x.kor + ' ♥ ' + y.kor; $('zm-s').textContent = r.score; $('zm-h').textContent = r.title; $('zm-p').textContent = r.pair;
      $('zm-l').textContent = r.love; $('zm-w').textContent = r.work; $('zm-c').textContent = r.care;
    }
    $('zm-rank-h').textContent = x.kor + '와 열두 별자리';
    $('zm-rank').innerHTML = L.map(function (z) { return { z: z, r: match(x.slug, z.slug, x.el, z.el) }; }).sort(function (p, q) { return q.r.score - p.r.score; }).map(function (o) { return '<li' + (y && o.z === y ? ' class="on"' : '') + '><button type="button" data-z="' + o.z.slug + '"><b>' + o.z.sym + ' ' + o.z.kor + '</b><i style="width:' + o.r.score + '%"></i><span>' + o.r.score + '</span></button></li>'; }).join('');
  }
  a.addEventListener('change', draw); b.addEventListener('change', draw);
  $('zm-rank').addEventListener('click', function (e) { var t = e.target.closest('[data-z]'); if (!t) return; b.value = t.getAttribute('data-z'); draw(); $('zm-res').scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  root.addEventListener('pageshow', function () { setTimeout(draw, 0); });
  draw();
})(typeof window === 'object' ? window : globalThis);
