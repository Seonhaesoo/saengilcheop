/* 생일첩 — 방문자 오늘 날짜 기준으로 나이·D-day 갱신 + 홈 검색 폼 */
(function () {
  'use strict';
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function utc(y, m, d) { return Date.UTC(y, m - 1, d); }
  function fmt(y, m, d) { return y + '년 ' + m + '월 ' + d + '일'; }

  /* 오늘 (사용자 로컬) */
  var now = new Date();
  var ty = now.getFullYear(), tm = now.getMonth() + 1, td = now.getDate();

  var root = document.querySelector('[data-birth]');
  if (root) {
    var p = root.getAttribute('data-birth').split('-').map(Number);
    var by = p[0], bm = p[1], bd = p[2];
    var man = ty - by - ((tm < bm || (tm === bm && td < bd)) ? 1 : 0);
    var days = Math.round((utc(ty, tm, td) - utc(by, bm, bd)) / 864e5);
    /* 다음 생일 (2/29 생은 평년에 나이가 오르는 3/1) */
    function bdayIn(y) {
      var m = bm, d = bd;
      if (m === 2 && d === 29 && !((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0)) { m = 3; d = 1; }
      return { y: y, m: m, d: d, t: utc(y, m, d) };
    }
    var nb = bdayIn(ty);
    if (nb.t < utc(ty, tm, td)) nb = bdayIn(ty + 1);
    var dday = Math.round((nb.t - utc(ty, tm, td)) / 864e5);
    var set = function (k, v) {
      var els = document.querySelectorAll('[data-live="' + k + '"]');
      for (var i = 0; i < els.length; i++) els[i].textContent = v;
    };
    set('man', man);
    set('yeon', ty - by);
    set('se', ty - by + 1);
    set('days', days.toLocaleString('ko-KR'));
    set('weeks', Math.floor(days / 7).toLocaleString('ko-KR'));
    set('today', fmt(ty, tm, td));
    set('year', ty);
    set('dday', dday === 0 ? '오늘!' : 'D-' + dday);
    set('ddays', dday === 0 ? '오늘' : dday + '일');
    set('nextb', fmt(nb.y, nb.m, nb.d) + ' (' + WD[new Date(nb.y, nb.m - 1, nb.d).getDay()] + ')');
  }

  /* 홈·검색 폼 */
  var form = document.getElementById('bform');
  if (form) {
    var ys = form.querySelector('[name=y]'), ms = form.querySelector('[name=m]'), ds = form.querySelector('[name=d]');
    var minY = +ys.getAttribute('data-min'), maxY = +ys.getAttribute('data-max');
    for (var y = maxY; y >= minY; y--) ys.appendChild(new Option(y + '년', y));
    for (var m = 1; m <= 12; m++) ms.appendChild(new Option(m + '월', m));
    function fillDays() {
      var yy = +ys.value, mm = +ms.value;
      var n = new Date(yy, mm, 0).getDate();
      var cur = +ds.value || 1;
      ds.innerHTML = '';
      for (var d = 1; d <= n; d++) ds.appendChild(new Option(d + '일', d));
      ds.value = Math.min(cur, n);
    }
    ys.value = Math.min(maxY, Math.max(minY, ty - 30));
    ms.value = tm; fillDays(); ds.value = td;
    ys.addEventListener('change', fillDays);
    ms.addEventListener('change', fillDays);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var base = form.getAttribute('data-base') || '/';
      location.href = base + ys.value + '/' + pad(+ms.value) + '/' + pad(+ds.value) + '/';
    });
  }

  /* 2026-12-26 다른 페이지에 갔다가 '뒤로' 오면 브라우저가 칸은 되살리지만 결과는 사라진다 — 칸이 되살아난 뒤(pageshow) 다시 셈한다.
   * 어떤 계산 단추를 눌렀는지만 이 탭의 방문 기록(history.state)에 적고, 넣은 값은 적지 않는다.
   * 넣으면 쌓이는 폼(생일 모음·가족 나이)과 다른 페이지로 가는 폼(첫 화면)은 빼 둔다 */
  var RUN = ['age-form', 'dday-form', 'target-form', 'after-form', 'school-form', 'leave-form', 'army-form', 'couple-form', 'wedding-form'];
  var kept = function () { return (history.state && history.state.sgRun) || []; };
  var mark = function (id, name) {
    try { history.replaceState({ sgRun: kept().filter(function (k) { return k[0] !== id; }).concat([[id, name || '']]) }, ''); } catch (e) { /* 무시 */ }
  };
  document.addEventListener('submit', function (e) { if (e.isTrusted && RUN.indexOf(e.target.id) >= 0) mark(e.target.id); });
  document.addEventListener('click', function (e) { var b = e.isTrusted && e.target.closest && e.target.closest('#dq button'); if (b) mark('target-form', b.getAttribute('data-name')); });
  var fields = [].slice.call(document.querySelectorAll('.app input, .app select')).filter(function (x) { return !x.closest('#preg-form, #card-form, #my-add, #bform') && x.name !== 'solar'; });
  var valOf = function (x) { return x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.value; };
  var first = fields.map(valOf);
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) return;   /* 화면째 되살아났다 */
    var P = Element.prototype, scroll = P.scrollIntoView;
    P.scrollIntoView = function () {};   /* 결과를 다시 그리면서 화면을 옮기지 않게 */
    try {
      fields.forEach(function (x, i) { if (valOf(x) !== first[i] && !(x.type === 'radio' && !x.checked)) x.dispatchEvent(new Event('change', { bubbles: true })); });
      kept().forEach(function (k) {
        var q = k[1] && document.querySelector('#dq button[data-name="' + k[1] + '"]'), f = document.getElementById(k[0]);
        if (q) q.click(); else if (f) f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
    } finally { P.scrollIntoView = scroll; }
  });
})();
