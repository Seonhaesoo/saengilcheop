/* 생일첩 /number/ (2026-12-28) — 탄생수. 양력 생년월일 여덟 자리를 모두 더하고 한 자리가 될 때까지 다시 더한다. 11·22·33 이 나오면 멈춘다.
 * calc()·pair() 는 빌드(tools/number.mjs)와 시험(tools/test-number.mjs)도 쓴다. 풀이 글은 HTML 에 있는 것을 가져다 보여 준다. 넣은 날짜는 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  function sum(s) { return String(s).split('').reduce(function (a, c) { return a + +c; }, 0); }
  function master(n) { return n === 11 || n === 22 || n === 33; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  /* 돌려주는 것: { steps: [['1+9+…', 38], ['3+8', 11]], n: 11, one: 2 } */
  function calc(y, m, d) {
    var s = '' + y + pad(m) + pad(d), n = sum(s), steps = [[s.split('').join('+'), n]];
    while (n > 9 && !master(n)) { s = '' + n; n = sum(s); steps.push([s.split('').join('+'), n]); }
    return { steps: steps, n: n, one: n > 9 ? sum(n) : n };
  }
  /* 궁합은 줄인 수로 본다. 1·5·7 / 2·4·8 / 3·6·9 가 한 무리 */
  function trio(n) { return n % 3 === 0 ? 3 : n === 2 || n === 4 || n === 8 ? 2 : 1; }
  function pair(a, b) { return { key: Math.min(a, b) + '-' + Math.max(a, b), kind: a === b ? 'same' : trio(a) === trio(b) ? 'good' : 'diff' }; }
  /* 없는 날·앞날 확인. t: 오늘 [y, m, d] */
  function check(y, m, d, t) { return d > dim(y, m) ? 'none' : y * 1e4 + m * 100 + d > t[0] * 1e4 + t[1] * 100 + t[2] ? 'future' : ''; }
  function stepsHtml(r) { return r.steps.map(function (x) { return '<span>' + x[0] + ' = <b>' + x[1] + '</b></span>'; }).join(''); }
  var KIND = { same: '같은 수끼리', good: '잘 맞는 사이', diff: '다른 점을 채우는 사이' };
  var gwa = function (n) { return n + (/[13678]$/.test(n) ? '과' : '와'); };   /* 일과·이와·삼과·사와·오와·육과·칠과·팔과·구와 */
  var api = { calc: calc, pair: pair, check: check, stepsHtml: stepsHtml, KIND: KIND, gwa: gwa, dim: dim };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, $ = function (id) { return doc.getElementById(id); }, f = $('nb-form'), g = $('nb-pair'); if (!f || !g) return;
  function today() { var n = new Date(); return [n.getFullYear(), n.getMonth() + 1, n.getDate()]; }
  function read(form, p) {
    var e = form.elements, y = +e[p + 'y'].value, m = +e[p + 'm'].value, d = +e[p + 'd'].value;
    if (!y || !m || !d) return { empty: true };
    var bad = check(y, m, d, today());
    return bad ? { err: bad === 'none' ? y + '년 ' + m + '월에는 ' + d + '일이 없어요.' : '아직 오지 않은 날이에요. 날짜를 다시 봐 주세요.' } : { r: calc(y, m, d) };
  }
  function say(el, t) { el.textContent = t || ''; el.hidden = !t; }
  var sample = $('nb-out').innerHTML;
  function draw() {
    var x = read(f, 'a'), out = $('nb-out');
    say($('nb-hint'), x.err); out.hidden = !!x.err;
    if (x.err) return;
    if (x.empty) { out.innerHTML = sample; return; }
    var r = x.r, src = $('n' + r.n);
    out.innerHTML = '<div class="lb-next"><small>내 탄생수</small><b class="nb-big">' + r.n + '</b><span>' + (r.n > 9 ? '한 자리로 줄이면 ' + r.one + ' · ' : '') + src.querySelector('.nb-one').textContent + '</span><div class="nb-st">' + stepsHtml(r) + '</div></div><div class="nb-mean">' + src.querySelector('.nb-txt').innerHTML + '</div>';
  }
  function drawPair() {
    var a = read(g, 'b'), b = read(g, 'c'), out = $('nb-pout');
    say($('nb-phint'), a.err || b.err); out.hidden = !(a.r && b.r); if (out.hidden) return;
    var A = a.r, B = b.r, p = pair(A.one, B.one), lo = Math.min(A.one, B.one), hi = Math.max(A.one, B.one);
    var line = doc.querySelector('#n' + lo + ' [data-w="' + hi + '"]').textContent;
    out.innerHTML = '<small>' + KIND[p.kind] + '</small><b>' + gwa(A.n) + ' ' + B.n + '</b><span class="nb-line">' + line + '</span>' + (A.n > 9 || B.n > 9 ? '<span>' + [A, B].filter(function (x, i) { return x.n > 9 && !(i && A.n === B.n); }).map(function (x) { return { 11: '11은 2로', 22: '22는 4로', 33: '33은 6으로' }[x.n]; }).join(', ') + ' 줄여서 봤어요</span>' : '');
  }
  [['a', f], ['b', g], ['c', g]].forEach(function (x) { for (var s = x[1].elements[x[0] + 'y'], i = today()[0]; i >= 1920; i--) s.appendChild(new root.Option(i + '년', i)); });
  f.reset(); g.reset();
  f.addEventListener('change', function () {   /* 위에 넣은 생일은 궁합의 '나' 칸에도 */
    ['y', 'm', 'd'].forEach(function (k) { g.elements['b' + k].value = f.elements['a' + k].value; });
    draw(); drawPair();
  });
  g.addEventListener('change', drawPair);
  [f, g].forEach(function (x) { x.addEventListener('submit', function (e) { e.preventDefault(); }); });
})(typeof window === 'object' ? window : globalThis);
