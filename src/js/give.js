/* 생일첩 /day14/ 매월 14일 · /gift/ 생일 선물 고르기 (2026-12-28). nextDay 는 빌드·브라우저·시험이 같이 쓴다. 고른 것은 어디로도 보내지 않는다 */
(function (root) {
  'use strict';
  var WD = '일월화수목금토';
  function at(y, m, d) { return new Date(Date.UTC(y, m - 1, d)); }
  /* 오늘(t)이거나 그 뒤에 처음 오는 m월 d일 */
  function next(t, m, d) {
    var a = at(t.y, t.m, t.d), b = at(t.y, m, d); if (b < a) b = at(t.y + 1, m, d);
    return { y: b.getUTCFullYear(), m: m, d: d, w: WD[b.getUTCDay()], left: Math.round((b - a) / 864e5) };
  }
  /* list: [월, 일, 이름, 설명] — 가까운 차례로 */
  function order(list, t) { return list.map(function (x) { var n = next(t, x[0], x[1]); n.name = x[2]; n.s = x[3]; return n; }).sort(function (a, b) { return a.left - b.left; }); }
  function dd(n) { return n === 0 ? '오늘' : 'D-' + n; }
  function big(n) { return '<small>' + (n.left === 0 ? '오늘은' : '다음은') + '</small><b>' + n.name + ' <i>' + dd(n.left) + '</i></b><span>' + n.y + '년 ' + n.m + '월 ' + n.d + '일 ' + n.w + '요일 · ' + n.s + '</span>'; }
  function rows(L) { return L.map(function (n) { return '<tr><td>' + n.m + '월 ' + n.d + '일<small>' + n.w + '요일</small></td><td><b>' + n.name + '</b><small>' + n.s + '</small></td><td>' + dd(n.left) + '</td></tr>'; }).join(''); }
  var G = { next: next, order: order, big: big, rows: rows };
  if (typeof module === 'object' && module.exports) { module.exports = G; return; }
  var doc = root.document, tb = doc.getElementById('d14-b');
  if (tb) {
    var now = new Date(), t = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() }, L = order(JSON.parse(tb.getAttribute('data-l')), t);
    doc.getElementById('d14-top').innerHTML = big(L[0]); tb.innerHTML = rows(L);
  }
  var box = doc.getElementById('gf');
  if (box) {
    var who = [].slice.call(box.querySelectorAll('.gf-w a')), won = [].slice.call(box.querySelectorAll('.gf-p button')), p = '';
    var draw = function (id) {
      var g = doc.getElementById(id); if (!g || !g.classList.contains('gf-g')) return false;
      [].forEach.call(box.querySelectorAll('.gf-g'), function (x) { x.classList.toggle('on', x === g); });
      who.forEach(function (a) { var on = a.getAttribute('href') === '#' + id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      return true;
    };
    who.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var h = a.getAttribute('href'); draw(h.slice(1)); try { root.history.replaceState(root.history.state, '', h); } catch (x) { /* 무시 */ } }); });
    won.forEach(function (b) { b.addEventListener('click', function () {
      p = b.getAttribute('data-p'); won.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      [].forEach.call(box.querySelectorAll('.gf-g li'), function (li) { li.hidden = !!p && li.getAttribute('data-p') !== p; });
    }); });
    root.addEventListener('hashchange', function () { draw(root.location.hash.slice(1)); });
    if (!draw(root.location.hash.slice(1))) draw(who[0].getAttribute('href').slice(1));
    box.classList.add('js');
  }
})(typeof window === 'object' ? window : globalThis);
