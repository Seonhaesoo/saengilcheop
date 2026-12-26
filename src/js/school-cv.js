/* 생일첩 — /school/{해}/ 이력서용 학력 칸. 고른 것은 이 화면에서만 쓰고 저장·전송하지 않는다.
 * 규칙은 data/school.mjs 의 cvRows 와 같다(tools/test-school.mjs 가 두 쪽을 맞춰 본다). */
(function () {
  'use strict';
  function rows(y, o) {
    var b = o.early ? y - 1 : y, u = b + 19 + o.re;
    var r = [
      { name: b + 13 <= 1996 ? '국민학교' : '초등학교', a: [b + 7, b + 7 <= 1961 ? 4 : 3], z: [b + 13, 2] },
      { name: '중학교', a: [b + 13, 3], z: [b + 16, 2] },
      { name: '고등학교', a: [b + 16, 3], z: [b + 19, 2] }
    ];
    if (o.col) r.push({ name: o.col === 4 ? '대학교' : '전문대학', a: [u, 3], z: [u + o.col + o.mil, 2] });
    return r;
  }
  if (typeof window === 'undefined') { globalThis.__cvRows = rows; return; }

  var box = document.getElementById('cv');
  if (!box) return;
  var Y = +box.getAttribute('data-y'), st = { early: 0, col: 4, re: 0, mil: 0 };
  var body = box.querySelector('tbody'), btn = box.querySelector('.cv-copy'), msg = box.querySelector('.cv-msg'), ta = box.querySelector('.cv-ta');
  var D = new Date(), now = D.getFullYear() * 12 + D.getMonth() + 1;
  var later = function (p) { return p[0] * 12 + p[1] > now; };
  var when = function (p) { return p[0] <= 1956 ? p[0] + '년' : p[0] + '년 ' + p[1] + '월'; };
  var dot = function (p) { return p[0] <= 1956 ? String(p[0]) : p[0] + '.' + (p[1] < 10 ? '0' : '') + p[1]; };
  var cell = function (p, w) { return '<td>' + when(p) + (later(p) ? '<small>' + w + ' 예정</small>' : '') + '</td>'; };
  function draw() {
    var r = rows(Y, st);
    body.innerHTML = r.map(function (x) { return '<tr><th scope="row">' + x.name + '</th>' + cell(x.a, '입학') + cell(x.z, '졸업') + '</tr>'; }).join('');
    ta.value = r.map(function (x) { return dot(x.a) + ' ~ ' + dot(x.z) + '  ' + x.name + ' ' + (later(x.a) ? '입학 예정' : later(x.z) ? '졸업 예정' : '졸업'); }).join('\n');
    ta.hidden = true; msg.textContent = '';
    [].forEach.call(box.querySelectorAll('.cv-sw button'), function (b) {
      var k = b.getAttribute('data-k');
      b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === st[k]));
      b.disabled = !st.col && (k === 're' || k === 'mil');
    });
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.cv-sw button');
    if (!b) return;
    st[b.getAttribute('data-k')] = +b.getAttribute('data-v');
    if (!st.col) { st.re = 0; st.mil = 0; }
    draw();
  });
  btn.addEventListener('click', function () {
    var ok = function () { msg.textContent = '복사했어요. 이력서에 붙여 넣고 학교 이름만 채우세요.'; };
    var hand = function () {
      ta.hidden = false; ta.focus(); ta.select();
      var done = false; try { done = document.execCommand('copy'); } catch (x) { /* 아래 안내 */ }
      if (done) ok(); else msg.textContent = '아래 글을 길게 눌러 복사하세요.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, hand); else hand();
  });
  btn.disabled = false;
  draw();
})();
