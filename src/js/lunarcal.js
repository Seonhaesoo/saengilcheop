/* 생일첩 /lunar/calendar/ (2026-12-29) — 양력 날짜마다 음력을 크게 적은 한 달 달력. 음양력은 js/lunar.js(한국천문연구원 자료).
 * 빌드·시험(tools/test-lunarcal.mjs)도 아래 month() 를 그대로 쓴다. 공휴일은 빌드가 window.LCAL 에 넣어 준 해만 보인다 */
(function (root) {
  'use strict';
  var WD = ['일', '월', '화', '수', '목', '금', '토'], MIN = 1900, MAX = 2050;
  var FEST = { '1.1': '설날', '1.15': '대보름', '4.8': '부처님', '5.5': '단오', '7.7': '칠석', '8.15': '추석' };
  function lun(L, y, m, d) { if (!L.setSolarDate(y, m, d)) return null; var l = L.getLunarCalendar(); return { y: l.year, m: l.month, d: l.day, leap: !!l.intercalation }; }
  /* 그달의 날마다 { d, w, l: 음력, son: 손 없는 날(음력 끝자리 9·0), f: 음력 명절 } */
  function month(L, y, m) {
    var out = [], n = new Date(Date.UTC(y, m, 0)).getUTCDate();
    for (var d = 1; d <= n; d++) {
      var l = lun(L, y, m, d); if (!l) return null;
      out.push({ d: d, w: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), l: l, son: l.d % 10 === 9 || l.d % 10 === 0, f: l.leap ? '' : FEST[l.m + '.' + l.d] || '' });
    }
    return out;
  }
  function lt(l) { return (l.leap ? '윤' : '') + l.m + '월 ' + l.d + '일'; }
  /* 달력 칸. hol: { '1-1': ['신정'] } */
  function grid(days, m, hol, today) {
    var h = WD.map(function (w, i) { return '<span class="wd' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + w + '</span>'; }).join('');
    for (var i = 0; i < days[0].w; i++) h += '<span></span>';
    return h + days.map(function (x) {
      var hs = (hol && hol[m + '-' + x.d]) || [], tag = hs[0] || x.f || (x.l.d === 1 ? '초하루' : x.l.d === 15 ? '보름' : '');
      var red = hs.length || x.w === 0, big = x.l.d === 1 || x.l.d === 15;
      return '<button type="button" data-d="' + x.d + '" class="lc-d' + (red ? ' sun' : x.w === 6 ? ' sat' : '') + (big ? ' lc-b' : '') + (x.son ? ' son' : '') + (x.d === today ? ' now' : '') + '" aria-label="' + m + '월 ' + x.d + '일, 음력 ' + lt(x.l) + (tag ? ', ' + tag : '') + (x.son ? ', 손 없는 날' : '') + '"><b>' + x.d + '</b><i>' + (x.l.leap ? '윤' : '') + x.l.m + '.' + x.l.d + '</i><small>' + tag + '</small></button>';
    }).join('');
  }
  var api = { month: month, grid: grid, lun: lun, lt: lt, MIN: MIN, MAX: MAX, FEST: FEST };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, box = doc.getElementById('lc'); if (!box || !root.KoreanLunarCalendar) return;
  var L = new root.KoreanLunarCalendar(), $ = function (id) { return doc.getElementById(id); }, H = root.LCAL || {};
  var now = new Date(), T = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() }, Y = T.y, M = T.m, days = [];
  function head(y, m, d) {
    var l = lun(L, y, m, d); if (!l) return;
    var on = y === T.y && m === T.m && d === T.d;
    $('lc-k').textContent = (on ? '오늘 ' : '') + y + '년 ' + m + '월 ' + d + '일 ' + WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] + '요일';
    $('lc-v').textContent = '음력 ' + lt(l);
    $('lc-s').textContent = '음력으로는 ' + l.y + '년이에요' + (l.d % 10 === 9 || l.d % 10 === 0 ? ' · 손 없는 날' : '');
  }
  function draw() {
    days = month(L, Y, M); if (!days) return;
    $('lc-y').value = Y; $('lc-m').value = M;
    $('lc-g').innerHTML = grid(days, M, H[Y], Y === T.y && M === T.m ? T.d : 0);
    var a = days[0].l, b = days[days.length - 1].l;
    $('lc-r').textContent = '음력 ' + lt(a) + ' ~ ' + lt(b);
    $('lc-son').textContent = days.filter(function (x) { return x.son; }).map(function (x) { return x.d + '일(' + WD[x.w] + ')'; }).join(', ');
    $('lc-p').disabled = Y === MIN && M === 1; $('lc-n').disabled = Y === MAX && M === 12;
  }
  function go(n) { var k = Y * 12 + M - 1 + n; if (k < MIN * 12 || k > MAX * 12 + 11) return; Y = Math.floor(k / 12); M = k % 12 + 1; draw(); }
  $('lc-p').addEventListener('click', function () { go(-1); });
  $('lc-n').addEventListener('click', function () { go(1); });
  $('lc-t').addEventListener('click', function () { Y = T.y; M = T.m; draw(); head(T.y, T.m, T.d); });
  $('lc-y').addEventListener('change', function () { Y = +this.value; draw(); });
  $('lc-m').addEventListener('change', function () { M = +this.value; draw(); });
  $('lc-g').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var old = $('lc-g').querySelector('.pick'); if (old) old.classList.remove('pick'); b.classList.add('pick'); head(Y, M, +b.getAttribute('data-d')); });
  draw(); head(T.y, T.m, T.d);
})(typeof self !== 'undefined' ? self : this);
