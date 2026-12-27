/* 생일첩 /stone/ (2026-12-28) — 태어난 달을 누르면 그 달 탄생석 칸만 보인다. 글은 모두 HTML 에 있다(tools/moon.mjs) */
(function () {
  'use strict';
  var pick = document.getElementById('st-pick'); if (!pick) return;
  function show(m) {
    for (var i = 1; i <= 12; i++) {
      document.getElementById('st-' + i).hidden = i !== m;
      var a = pick.querySelector('[data-m="' + i + '"]');
      a.className = i === m ? 'cur' : '';
      if (i === m) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
  }
  pick.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-m]'); if (!a) return;
    e.preventDefault(); show(+a.getAttribute('data-m'));
  });
  show(new Date().getMonth() + 1);
})();
