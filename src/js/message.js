/* 생일첩 /message/ (2026-12-28) — 생일 축하 문구 고르기·이름 넣기·복사.
 * 문구는 tools/message.mjs 가 HTML 에 다 적어 두고, 여기서는 이름만 바꿔 끼운다. fill() 은 빌드와 시험도 쓴다.
 * 문구 틀: [이름이 있을 때|없을 때], {N} 넣은 그대로 · {아} 부르는 말 · {이} 지민이/민지 · {가} 지민이가/민지가. 이름은 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  var KIN = /(님|씨|누나|언니|오빠|엄마|아빠|이모|고모|삼촌|할머니|할아버지|어머니|아버지|선배|여보)$|(^|\s)(형|자기|당신)$/;
  /* 끝소리에 받침이 있는지. 로마자는 읽는 소리로 어림한다(Tom이, Jack이, Emma가) */
  function bat(w) {
    var s = w.replace(/[^가-힣A-Za-z0-9]+$/, ''), c = s.charAt(s.length - 1);
    if (/[가-힣]/.test(c)) return (c.charCodeAt(0) - 0xAC00) % 28 > 0;
    if (/[0-9]/.test(c)) return /[013678]/.test(c);
    return /(ng|[bckmnlpqt])$/i.test(s);
  }
  function plain(w) { return !KIN.test(w) && /[가-힣][^가-힣A-Za-z0-9]*$/.test(w); }   /* 아/야를 붙여 부르는 한글 이름인지 */
  function call(w) { return plain(w) && bat(w) ? w + '이' : w; }
  function clean(w) { return String(w || '').replace(/\s+/g, ' ').trim().slice(0, 12); }
  function fill(t, name) {
    var n = clean(name), c = call(n);
    var by = { N: n, '아': plain(n) ? n + (bat(n) ? '아' : '야') : n, '이': c, '가': c + (bat(c) ? '이' : '가') };
    return t.replace(/\[([^\]|]*)(?:\|([^\]]*))?\]/g, function (m, a, b) { return n ? a : b || ''; })
      .replace(/\{(N|아|이|가)\}/g, function (m, k) { return by[k]; });
  }
  var api = { fill: fill };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, box = doc.getElementById('ms'), inp = doc.getElementById('ms-name'); if (!box || !inp) return;
  var tabs = [].slice.call(box.querySelectorAll('.ms-tabs a')), live = doc.getElementById('ms-live'), names = {}, cur = box.querySelector('.ms-g.on'), timer;
  function draw() {
    names[cur.getAttribute('data-k')] = inp.value;
    [].forEach.call(cur.querySelectorAll('li'), function (li) { li.querySelector('p').textContent = fill(li.getAttribute('data-t'), inp.value); });
  }
  function pick(id) {
    var g = doc.getElementById(id); if (!g || !g.classList.contains('ms-g')) return false;
    cur.classList.remove('on');
    cur = g; g.classList.add('on');
    tabs.forEach(function (a) { var on = a.getAttribute('href') === '#' + id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    inp.placeholder = '예: ' + g.getAttribute('data-ex');
    return true;
  }
  function go(id) { if (!pick(id)) return; inp.value = names[cur.getAttribute('data-k')] || ''; draw(); }
  function copy(li) {
    var t = li.querySelector('p').textContent, b = li.querySelector('button');
    function done(ok) {
      clearTimeout(timer);
      [].forEach.call(box.querySelectorAll('button.ok'), function (x) { x.classList.remove('ok'); x.textContent = '복사'; });
      b.classList.add('ok'); b.textContent = ok ? '복사됨' : '길게 눌러요';
      live.textContent = ok ? '복사했어요' : '글을 길게 눌러 복사해 주세요';
      timer = setTimeout(function () { b.classList.remove('ok'); b.textContent = '복사'; live.textContent = ''; }, 2000);
    }
    function old() {
      var a = doc.createElement('textarea'), ok = false; a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;opacity:0';
      doc.body.appendChild(a); a.select(); try { ok = doc.execCommand('copy'); } catch (e) { /* 무시 */ } doc.body.removeChild(a); b.focus({ preventScroll: true }); done(ok);
    }
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(t).then(function () { done(true); }, old); else old();
  }
  tabs.forEach(function (a) { a.addEventListener('click', function (e) {
    e.preventDefault(); var h = a.getAttribute('href'); go(h.slice(1));
    try { root.history.replaceState(root.history.state, '', h); } catch (x) { /* 무시 */ }
  }); });
  box.addEventListener('click', function (e) {
    var li = e.target.closest('.ms-g li'); if (!li) return;
    if (!e.target.closest('button') && String(root.getSelection ? root.getSelection() : '')) return;   /* 글을 끌어 고르는 중 */
    copy(li);
  });
  inp.addEventListener('input', draw); inp.addEventListener('change', draw);
  root.addEventListener('hashchange', function () { go(root.location.hash.slice(1)); });
  if (!pick(root.location.hash.slice(1))) pick('friend');
  draw();
})(typeof window === 'object' ? window : globalThis);
