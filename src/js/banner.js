/* 생일첩 /banner/ 잔치 문구 (2026-12-28). {이}·{숫자}를 적은 이름으로 바꿔 보여 주고 누르면 복사한다. 이름은 보내지 않는다 */
(function (root) {
  'use strict';
  /* {이} = 이름. 빈칸이면 보기 이름 그대로 */
  function fill(t, name, def) { return t.split('{이}').join(name || def); }
  if (typeof module === 'object' && module.exports) { module.exports = { fill: fill }; return; }
  var doc = root.document, f = doc.getElementById('bn-name'), box = doc.getElementById('gf'); if (!f || !box) return;
  f.addEventListener('input', function () { [].forEach.call(box.querySelectorAll('[data-x]'), function (b) { b.querySelector('b').textContent = fill(b.getAttribute('data-x'), f.value.trim(), b.getAttribute('data-d')); }); });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-x]'); if (!b) return; var s = b.querySelector('small'), o = s.getAttribute('data-o') || s.textContent; s.setAttribute('data-o', o);
    function done(t) { s.textContent = t; setTimeout(function () { s.textContent = o; }, 1500); }
    try { root.navigator.clipboard.writeText(b.querySelector('b').textContent).then(function () { done('복사했어요'); }, function () { done('길게 눌러 복사'); }); } catch (x) { done('길게 눌러 복사'); }
  });
})(typeof window === 'object' ? window : globalThis);
