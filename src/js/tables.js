/* 생일첩 /school/hakbeon/ 학번 나이, /ganji/ 육십갑자 — 셈은 빌드·시험(tools/test-tables.mjs)도 같이 쓴다. 고른 값은 보내지 않는다. */
(function (root) {
  'use strict';
  var ST = '갑을병정무기경신임계', BR = '자축인묘진사오미신유술해', SH = '甲乙丙丁戊己庚辛壬癸', BH = '子丑寅卯辰巳午未申酉戌亥';
  var AN = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'], CO = ['푸른', '푸른', '붉은', '붉은', '황금', '황금', '흰', '흰', '검은', '검은'];
  function mod(a, n) { return ((a % n) + n) % n; }
  function ganji(y) { var s = mod(y - 4, 10), b = mod(y - 4, 12); return { i: mod(y - 4, 60), kor: ST[s] + BR[b], han: SH[s] + BH[b], ddi: AN[b] + '띠', color: CO[s] }; }
  /* 입학한 해와 재수 햇수 → 3~12월생 기준 태어난 해. 빠른 생일은 한 해 뒤(2002년 1~2월생까지) */
  function born(year, late) { var b = year - 19 - (late || 0); return { b: b, early: b + 1 <= 2002 ? b + 1 : 0 }; }
  /* 두 자리 학번 → 입학한 해. 올해에서 한 해 뒤까지는 2000년대로 */
  function yearOf(n, now) { return n + 2000 <= now + 1 ? 2000 + n : 1900 + n; }
  var api = { ganji: ganji, born: born, yearOf: yearOf };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  var d = root.document, $ = function (i) { return d.getElementById(i); }, now = new Date(), Y = now.getFullYear();
  var h = $('hb-form');
  if (h) {
    var hd = function () {
      var y = +h.elements.y.value, l = +h.elements.l.value, r = born(y, l), man = function (b) { return Y - b; };
      $('hb-s').textContent = (y % 100 < 10 ? '0' : '') + y % 100 + '학번 · ' + y + '년 입학' + (l ? ' · ' + ['', '재수', '삼수', '사수'][l] : '');
      $('hb-b').textContent = r.b + '년생'; $('hb-t').textContent = Y + '년에 만 ' + (man(r.b) - 1) + '~' + man(r.b) + '세 · 세는나이 ' + (man(r.b) + 1) + '세 · ' + ganji(r.b).ddi + (r.early ? ' · 빠른 ' + r.early + '년생도 같은 학번' : '');
    };
    h.addEventListener('change', hd); h.addEventListener('submit', function (e) { e.preventDefault(); }); hd();
  }
  var g = $('gj-form');
  if (g) {
    var gd = function () {
      var y = +g.elements.y.value, x = ganji(y); $('gj-s').textContent = y + '년'; $('gj-b').textContent = x.kor + '년 ' + x.han; $('gj-t').textContent = x.color + ' ' + x.ddi + ' · 예순 가운데 ' + (x.i + 1) + '번째 · 앞뒤로 ' + (y - 60) + '년, ' + (y + 60) + '년';
      Array.prototype.forEach.call(d.querySelectorAll('.gj a,.gj div'), function (n) { n.classList.toggle('on', +n.getAttribute('data-i') === x.i); });
    };
    g.addEventListener('change', gd); g.addEventListener('submit', function (e) { e.preventDefault(); }); gd();
  }
}(typeof window === 'undefined' ? this : window));
