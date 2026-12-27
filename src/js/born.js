/* 생일첩 /weekday/ 태어난 요일 · /doljabi/ 돌잡이 (2026-12-28). 요일 셈은 빌드·시험이 같이 쓴다. 넣은 생일은 보내지 않는다 */
(function (root) {
  'use strict';
  var WD = '일월화수목금토';
  function wd(y, m, d) { return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
  function leap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  /* 오늘 뒤로(오늘 포함) 돌아오는 생일 n번. 2월 29일생은 평년이면 건너뛴다 */
  function coming(t, m, d, n) {
    var o = [], y = t.y; if (m < t.m || (m === t.m && d < t.d)) y++;
    for (; o.length < n; y++) if (!(m === 2 && d === 29 && !leap(y))) o.push([y, wd(y, m, d)]);
    return o;
  }
  var api = { wd: wd, coming: coming, WD: WD };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  var doc = root.document, $ = function (i) { return doc.getElementById(i); }, f = $('wk-b');
  if (f) {
    var D = JSON.parse($('wk-d').textContent), draw = function () {
      var p = f.value.split('-').map(Number); if (!(p[0] >= 1900 && p[0] <= 2100)) return;
      var w = wd(p[0], p[1], p[2]), x = D[w], now = new Date(), L = coming({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() }, p[1], p[2], 6), sat = coming({ y: L[0][0], m: 1, d: 1 }, p[1], p[2], 30).filter(function (r) { return r[1] === 6; })[0];
      $('wk-s').textContent = p[0] + '년 ' + p[1] + '월 ' + p[2] + '일은'; $('wk-w').textContent = WD[w] + '요일'; $('wk-t').textContent = x[1];
      $('wk-c').style.background = x[3]; $('wk-cn').textContent = x[2];
      $('wk-l').innerHTML = L.map(function (r) { return '<span class="fact' + (r[1] === 0 || r[1] === 6 ? ' on' : '') + '"><small>' + r[0] + '년</small><b>' + WD[r[1]] + '요일</b></span>'; }).join('');
      $('wk-n').textContent = sat ? '토요일 생일은 ' + sat[0] + '년에 와요.' : '';
      [].forEach.call(doc.querySelectorAll('.wk-r'), function (r, i) { r.classList.toggle('cur', i === w); });
    };
    f.addEventListener('input', draw); f.addEventListener('change', draw); draw();
  }
  var dj = $('dj');
  if (dj) {
    var n = {}, bs = [].slice.call(dj.querySelectorAll('button')), show = function () {
      var all = 0, top = 0, names = []; bs.forEach(function (b) { var k = b.getAttribute('data-k'), v = n[k] || 0; all += v; top = Math.max(top, v); b.querySelector('i').textContent = v ? v + '명' : ''; b.classList.toggle('on', v > 0); b.setAttribute('aria-label', k + ' ' + v + '명'); });
      bs.forEach(function (b) { var k = b.getAttribute('data-k'); if (top && n[k] === top) names.push(k); });
      $('dj-o').textContent = all ? all + '명 가운데 ' + top + '명이 ' + names.join(', ') + '에 걸었어요' : '손님이 고른 물건을 누르면 한 명씩 늘어요'; $('dj-x').hidden = !all;
    };
    dj.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-k'); n[k] = (n[k] || 0) + 1; show(); });
    $('dj-x').addEventListener('click', function () { n = {}; show(); }); show();
  }
})(typeof window === 'object' ? window : globalThis);
