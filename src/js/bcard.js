/* 생일첩 날짜·월일 페이지 (2026-12-26) — ① 첫 화면 칸(#bcard)에 적힌 글로 카드 그림을 그려 저장·보내기 ② 월일 페이지에서 태어난 해 고르기.
 * 그림은 이 기기에서만 그리고, 고른 해는 저장하지도 보내지도 않는다. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }

  /* ---------- 태어난 해 → 띠·요일·음력. 아래 연도별 표의 줄을 그대로 읽는다 ---------- */
  var sel = $('mdy-y'), table = $('md-t'), pick = null;
  if (sel && table) {
    /* 여든 줄이 넘는 표라 십 년씩만 보인다. 스크립트가 없으면 다 보인다 */
    var dec = 0, bar = document.createElement('div'), R = table.tBodies[0].rows, yr = function (r) { return parseInt(r.cells[0].textContent, 10); }, ds = [];
    [].forEach.call(R, function (r) { var k = Math.floor(yr(r) / 10) * 10; if (ds.indexOf(k) < 0) ds.push(k); });
    bar.className = 'md-dec'; bar.innerHTML = ds.map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '년대</button>'; }).join('');
    table.parentNode.parentNode.insertBefore(bar, table.parentNode);
    var setDec = function (k) { dec = k; [].forEach.call(R, function (r) { r.hidden = Math.floor(yr(r) / 10) * 10 !== k; }); [].forEach.call(bar.children, function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-k') === k)); }); };
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setDec(+b.getAttribute('data-k')); });
    setDec(2000);
    var show = function () {
      var out = $('mdy-out'), rows = table.tBodies[0].rows, c = null;
      pick = null;
      for (var i = 0; i < rows.length; i++) { var on = !!sel.value && parseInt(rows[i].cells[0].textContent, 10) === +sel.value; rows[i].className = on ? 'me' : ''; if (on) c = rows[i].cells; }
      out.hidden = !c; if (c) setDec(Math.floor(+sel.value / 10) * 10);
      if (!c) return;
      var t = function (n) { return c[n].textContent.trim(); };
      pick = [['띠', t(2)], ['요일', t(1)], ['음력', t(4)], ['일주', t(3)]];
      out.innerHTML = '<b>' + t(2) + '</b><span>' + t(1) + ' · 음력 ' + t(4) + ' · ' + t(3) + '</span><a href="' + c[0].querySelector('a').getAttribute('href') + '">' + sel.value + '년생 나이·기념일 보기 →</a>';
    };
    sel.addEventListener('change', show); show();
  }

  /* ---------- 카드 ---------- */
  var box = $('bcard'), go = $('bcard-go'), out = $('bcard-out');
  if (!box || !go) return;
  var SERIF = '"Noto Serif KR","Nanum Myeongjo",Batang,serif', SANS = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif', S = 1080;
  function title() { return pick ? sel.value + '년 ' + box.getAttribute('data-t') : box.getAttribute('data-t'); }
  function cells() {
    var a = [].map.call(box.querySelectorAll('.fact'), function (f) {
      var g = f.querySelector('.gem');
      return { k: f.querySelector('small').textContent, v: f.querySelector('b').textContent.trim(), s: f.querySelector('i').textContent, gem: g ? g.style.backgroundColor : '' };
    });
    if (pick) a = a.concat(pick.map(function (p) { return { k: p[0], v: p[1], s: '' }; }));
    return a;
  }
  function fit(x, t, w, size, font) { do { x.font = font.replace('#', size); size -= 2; } while (x.measureText(t).width > w && size > 20); }
  function draw() {
    var c = document.createElement('canvas'); c.width = c.height = S;
    var x = c.getContext('2d'), list = cells(), rows = Math.ceil(list.length / 2), top = list.length > 6 ? 290 : 330, H = Math.min(270, Math.floor((S - top - 90) / rows)), W = 455;
    x.fillStyle = '#F6F1E8'; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#B8382D'; x.lineWidth = 4; x.strokeRect(36, 36, S - 72, S - 72);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#B8382D'; x.font = '700 34px ' + SANS; x.fillText('생일첩', S / 2, 112);
    x.fillStyle = '#211C15'; fit(x, title(), S - 160, 82, '700 #px ' + SERIF); x.fillText(title(), S / 2, 212);
    list.forEach(function (f, i) {
      var last = i === list.length - 1 && list.length % 2, X = last ? (S - W) / 2 : 75 + (i % 2) * (W + 20), Y = top + Math.floor(i / 2) * H, m = X + W / 2, h = H - 20;
      x.fillStyle = '#FFFDF8'; x.fillRect(X, Y, W, h); x.strokeStyle = '#E6DCC9'; x.lineWidth = 2; x.strokeRect(X, Y, W, h);
      x.fillStyle = '#6E6455'; x.font = '400 26px ' + SANS; x.fillText(f.k, m, Y + h * 0.18);
      x.fillStyle = '#211C15'; fit(x, f.v, W - (f.gem ? 110 : 40), h < 180 ? 42 : 50, '700 #px ' + SERIF); x.fillText(f.v, m + (f.gem ? 24 : 0), Y + h * (f.s ? 0.51 : 0.62));
      if (f.gem) { var w = x.measureText(f.v).width; x.beginPath(); x.arc(m + 24 - w / 2 - 34, Y + h * 0.51, 17, 0, 7); x.fillStyle = f.gem; x.fill(); x.strokeStyle = '#C9BDA6'; x.stroke(); }
      if (f.s) { x.fillStyle = '#6E6455'; fit(x, f.s, W - 40, h < 180 ? 24 : 27, '400 #px ' + SANS); x.fillText(f.s, m, Y + h * 0.83); }
    });
    x.fillStyle = '#8B8070'; x.font = '400 24px ' + SANS; x.fillText('saengil.sajucheop.com', S / 2, S - 68);
    return c;
  }
  function make() {
    var c = draw(), url = c.toDataURL('image/png'), name = title().replace(/\s+/g, '-') + '.png';
    out.innerHTML = '<img class="card-img" alt="' + title() + ' 카드" src="' + url + '"><div class="card-btns"><a class="card-dl" download="' + name + '" href="' + url + '">이미지 저장</a><button type="button" class="card-share">보내기</button></div><p class="note" aria-live="polite">저장이 안 되면 그림을 길게 눌러 저장하세요.</p>';
    out.hidden = false;
    out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    ev('card_make', { kind: 'bday_page' });
    out.querySelector('.card-share').addEventListener('click', function () {
      var note = out.querySelector('.note');
      c.toBlob(function (b) {
        var file = b && window.File ? new File([b], name, { type: 'image/png' }) : null, link = location.origin + location.pathname;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: title() }).catch(function () { /* 닫음 */ });
        else if (navigator.share) navigator.share({ title: title(), url: link }).catch(function () { /* 닫음 */ });
        else try { navigator.clipboard.writeText(link).then(function () { note.textContent = '페이지 주소를 복사했어요. 대화방에 붙여 넣어 보세요.'; }, function () { note.textContent = '이미지를 저장해서 보내 주세요.'; }); } catch (e) { note.textContent = '이미지를 저장해서 보내 주세요.'; }
      }, 'image/png');
    });
  }
  if (sel) sel.addEventListener('change', function () { out.hidden = true; });   /* 해를 바꾸면 앞서 만든 카드는 치운다 */
  go.addEventListener('click', function () {
    var f = document.fonts;
    if (f && f.load) Promise.race([Promise.all([f.load('700 60px "Noto Serif KR"', title()), f.load('400 27px "Noto Sans KR"', '띠')]), new Promise(function (r) { setTimeout(r, 1500); })]).then(make, make);
    else make();
  });
})();
