/* 생일첩 /flower/ — 고른 날짜의 탄생화, 꽃 이름·꽃말 찾기. 고른 날짜는 어디로도 보내지 않는다. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, f = $('fl-form'), raw = $('fl-data'); if (!f || !raw) return;
  var F = JSON.parse(raw.textContent), M = f.elements.m, D = f.elements.d, now = new Date(), q = $('fl-q'), res = $('fl-res'), none = $('fl-none');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function url(m, d) { return '/md/' + pad(m) + '-' + pad(d) + '/'; }
  function days() { var n = F[M.value - 1].length; for (var i = 0; i < D.options.length; i++) { D.options[i].hidden = D.options[i].disabled = i >= n; } if (+D.value > n) D.value = n; }
  /* 그림은 달마다의 쪽에 있는 것을 가져온다 — 이 쪽에는 366개를 싣지 않는다 */
  var cache = {};
  function pics(m, cb) {
    if (cache[m]) return cb(cache[m]);
    fetch('/flower/' + m + '/').then(function (r) { return r.text(); }).then(function (t) { cache[m] = new DOMParser().parseFromString(t, 'text/html'); cb(cache[m]); }).catch(function () { /* 그림만 빠진다 */ });
  }
  function draw() {
    days(); var m = +M.value, d = +D.value, x = F[m - 1][d - 1].split('|');
    $('fl-d').textContent = m + '월 ' + d + '일 탄생화'; $('fl-n').textContent = x[0]; $('fl-m').textContent = '꽃말은 ‘' + x[1] + '’'; $('fl-go').href = url(m, d);
    pics(m, function (doc) { if (+M.value !== m || +D.value !== d) return; var s = doc.querySelector('#d' + d + ' svg'), old = document.querySelector('#fl-big svg'); if (!s || !old) return; s = document.importNode(s, true); s.setAttribute('width', 84); s.setAttribute('height', 84); old.replaceWith(s); });
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  f.addEventListener('change', draw);
  M.value = now.getMonth() + 1; days(); D.value = now.getDate(); draw();
  function find() {
    var w = q.value.replace(/\s/g, ''), n = 0; res.textContent = ''; none.hidden = true; if (!w) return;
    F.forEach(function (ds, i) { ds.forEach(function (s, j) {
      if (n >= 60 || s.replace(/\s/g, '').indexOf(w) < 0) return; n++;
      var x = s.split('|'), a = document.createElement('a'), sp = document.createElement('span'), t = document.createElement('small'), b = document.createElement('b'), k = document.createElement('small');
      a.href = url(i + 1, j + 1); a.style.gridTemplateColumns = '1fr'; t.textContent = (i + 1) + '월 ' + (j + 1) + '일'; b.textContent = x[0]; k.textContent = x[1]; sp.append(t, b, k); a.append(sp); res.append(a);
    }); });
    if (!n) { none.textContent = '그런 꽃이나 꽃말은 없어요. 짧게 넣어 보세요.'; none.hidden = false; }
  }
  q.addEventListener('input', find);
}());
