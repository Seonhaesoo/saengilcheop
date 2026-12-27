/* 생일첩 /candle/ 생일 초 · /bday-card/ 생일 카드 (2026-12-28). candles·cake 는 빌드·시험이 같이 쓴다. 적은 것은 이 화면에서만 쓴다 */
(function (root) {
  'use strict';
  function candles(n) { n = Math.max(1, Math.min(120, Math.floor(n) || 1)); return { big: Math.floor(n / 10), small: n % 10 }; }
  function say(n) { var c = candles(n); return [c.big ? '큰 초 ' + c.big + '개' : '', c.small ? '작은 초 ' + c.small + '개' : ''].filter(Boolean).join(', '); }
  /* 케이크 그림 — 큰 초는 뒤, 작은 초는 앞. 초는 누를 수 있다 */
  function cake(n) {
    var c = candles(n), C = ['#E8776B', '#5FA8D8', '#F0B93C', '#7DB87A', '#A98BD6'], o = '';
    function row(k, y, h, w, from, to, kind, at) { for (var i = 0; i < k; i++) { var x = k === 1 ? 180 : from + (to - from) * i / (k - 1), col = C[(i + at) % 5]; o += '<g class="cd" data-i="' + (at + i) + '"><rect x="' + (x - 13) + '" y="' + (y - h - 34) + '" width="26" height="' + (h + 34) + '" fill="transparent"/><rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" rx="2" fill="' + col + '"/><path d="M' + (x - w / 2) + ' ' + (y - h + 14) + 'l' + w + '-7M' + (x - w / 2) + ' ' + (y - h + 28) + 'l' + w + '-7" stroke="#fff" stroke-opacity=".65" stroke-width="2.500"/><path d="M' + x + ' ' + (y - h) + 'v-5" stroke="#4A4034" stroke-width="1.500"/><path class="fl" d="M' + x + ' ' + (y - h - 27) + 'c6 8 8 12 8 16a8 8 0 0 1-16 0c0-4 2-8 8-16z" fill="#F7B733"/><path class="fl" d="M' + x + ' ' + (y - h - 17) + 'c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" fill="#FFF3C4"/><path class="sm" d="M' + x + ' ' + (y - h - 8) + 'q-6-7 0-13t0-13" fill="none" stroke="#9A9188" stroke-width="2"/></g>'; } }
    row(c.big, 140, 94, 10, c.big > 8 ? 66 : 92, c.big > 8 ? 294 : 268, 'b', 0); row(c.small, 152, 40, 6, 84, 276, 's', c.big);
    return '<svg viewBox="0 0 360 290" role="img" aria-label="초 ' + (c.big + c.small) + '개를 꽂은 케이크"><ellipse cx="180" cy="268" rx="168" ry="16" fill="#E6DAC6"/><path d="M34 158v88c0 14 292 14 292 0v-88z" fill="#F7E3CF"/><path d="M34 200v14c0 14 292 14 292 0v-14c0 14-292 14-292 0z" fill="#E98F86"/><ellipse cx="180" cy="158" rx="146" ry="22" fill="#FFF8EF"/><path d="M34 158c0 30 24 34 28 16 6 26 34 26 38 4 8 26 38 24 42 2 8 24 36 24 42 0 8 24 36 22 42-2 8 22 34 20 38-6 6 16 34 12 62-14 0 12-65 22-146 22S34 170 34 158z" fill="#FFF8EF"/>' + o + '</svg>';
  }
  var api = { candles: candles, say: say, cake: cake };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  var doc = root.document, $ = function (i) { return doc.getElementById(i); }, f = $('cn-f');

  if (f) {
    var E = f.elements, box = $('cn-c'), left = 0, count = function () {
      left = box.querySelectorAll('.cd:not(.off)').length; var nm = E.name.value.trim();
      $('cn-m').textContent = left ? '불 켜진 초 ' + left + '개. 초를 누르면 꺼져요' : (nm ? nm + ', ' : '') + '생일 축하해요!'; box.classList.toggle('done', !left);
      $('cn-all').hidden = !left; $('cn-re').hidden = left === box.querySelectorAll('.cd').length;
    }, draw = function () { var n = +E.n.value; if (!(n >= 1 && n <= 120)) { $('cn-o').textContent = '1에서 120까지 넣어 주세요'; return; } $('cn-o').textContent = say(n); box.innerHTML = cake(n); count(); };
    box.addEventListener('click', function (e) { var g = e.target.closest('.cd'); if (g) { g.classList.add('off'); count(); } });
    $('cn-all').addEventListener('click', function () { var L = [].slice.call(box.querySelectorAll('.cd:not(.off)')); L.forEach(function (g, i) { setTimeout(function () { g.classList.add('off'); count(); }, 60 * i); }); });
    $('cn-re').addEventListener('click', draw);
    E.n.addEventListener('input', draw); E.name.addEventListener('input', count); f.addEventListener('submit', function (e) { e.preventDefault(); }); draw();
  }

  var g = $('bc-f'), c = $('bc-c'); if (!g || !c) return;
  var B = g.elements, x = c.getContext('2d'), W = 1080, H = 1350, sans = '"Noto Sans KR", sans-serif', serif = '"Noto Serif KR", serif', note = $('bc-n');
  var SK = { cake: ['#FDF0E3', '#4A2F27', '#C5533F'], flower: ['#FBEDEE', '#4B2E36', '#B9506B'], balloon: ['#E3F1FA', '#21384D', '#2C75A6'], night: ['#1F2543', '#FFF7E6', '#F4CD78'] };
  function blob(a, b, r, col) { x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  function flower(a, b, r, col) { for (var i = 0; i < 6; i++) blob(a + Math.cos(i * 1.047) * r * .72, b + Math.sin(i * 1.047) * r * .72, r * .52, col); blob(a, b, r * .4, '#F6CF65'); }
  function leaf(a, b, l, t) { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = '#8DB48A'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l / 2, -l * .32, l, 0); x.quadraticCurveTo(l / 2, l * .32, 0, 0); x.fill(); x.restore(); }
  function ball(a, b, r, col) { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b + r); x.quadraticCurveTo(a + 24, b + r * 2, a, b + r * 3); x.stroke(); x.fillStyle = col; x.beginPath(); x.ellipse(a, b, r, r * 1.18, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(a - r * .35, b - r * .45, r * .16, r * .3, .5, 0, 7); x.fill(); }
  function art(k) {
    var i, P = ['#EE8278', '#F5C75E', '#8AC2E6', '#A5D29A', '#C7A8E8'];
    if (k === 'cake') {
      for (i = 0; i < 40; i++) { x.fillStyle = P[i % 5]; x.save(); x.translate((i * 311) % W, (i * 197) % 520); x.rotate(i); x.fillRect(-9, -4, 18, 8); x.restore(); }
      x.fillStyle = '#EAD9C4'; x.beginPath(); x.ellipse(540, 560, 300, 26, 0, 0, 7); x.fill();
      x.fillStyle = '#F0A79C'; x.fillRect(300, 390, 480, 165); x.fillStyle = '#FFF9F1'; x.fillRect(300, 380, 480, 46); for (i = 0; i < 8; i++) blob(330 + i * 60, 426, 30, '#FFF9F1');
      x.fillStyle = '#E3867B'; x.fillRect(300, 498, 480, 14);
      for (i = 0; i < 5; i++) { x.fillStyle = P[(i + 1) % 5]; x.fillRect(372 + i * 80, 272, 16, 110); x.fillStyle = '#F7B733'; x.beginPath(); x.moveTo(380 + i * 80, 206); x.quadraticCurveTo(406 + i * 80, 250, 380 + i * 80, 264); x.quadraticCurveTo(354 + i * 80, 250, 380 + i * 80, 206); x.fill(); }
    } else if (k === 'flower') {
      [[250, 420, 2.4], [360, 300, 3.6], [830, 420, .7], [720, 300, -.5], [540, 470, 1.5], [440, 480, 2], [640, 480, 1.1]].forEach(function (l) { leaf(l[0], l[1], 130, l[2]); });
      [[540, 330, 118, '#E98A9B'], [350, 400, 92, '#F3B5A5'], [730, 400, 92, '#D79BC9'], [450, 200, 74, '#F7D0C6'], [640, 205, 78, '#F0A0AE'], [240, 260, 56, '#E9B7D6'], [840, 262, 56, '#F2A896']].forEach(function (l) { flower(l[0], l[1], l[2], l[3]); });
    } else if (k === 'balloon') {
      [[250, 260, 88, 0], [430, 200, 100, 1], [620, 250, 92, 4], [800, 190, 86, 3], [900, 380, 64, 2], [160, 420, 60, 2], [540, 420, 66, 0]].forEach(function (l) { ball(l[0], l[1], l[2], ['#EE8278', '#F5C75E', '#6FB4E0', '#92CB88', '#B99AE0'][l[3]]); });
    } else {
      for (i = 0; i < 90; i++) { x.globalAlpha = .35 + (i % 5) * .13; blob((i * 389) % W, (i * 233) % H, 2 + i % 4, '#FFF3D0'); } x.globalAlpha = 1;
      blob(540, 340, 170, '#F6DC97'); blob(612, 300, 150, SK.night[0]);
      [[330, 250], [760, 440], [250, 470], [820, 220]].forEach(function (s) { x.fillStyle = '#F6DC97'; x.beginPath(); for (var j = 0; j < 10; j++) { var r = j % 2 ? 12 : 30, t = j * Math.PI / 5 - Math.PI / 2; x.lineTo(s[0] + Math.cos(t) * r, s[1] + Math.sin(t) * r); } x.fill(); });
    }
  }
  function lines(t, max) { var o = [], cur = ''; t.split(/\s+/).forEach(function (w) { var n = cur ? cur + ' ' + w : w; if (cur && x.measureText(n).width > max) { o.push(cur); cur = w; } else cur = n; while (x.measureText(cur).width > max) { var i = cur.length; while (i > 1 && x.measureText(cur.slice(0, i)).width > max) i--; o.push(cur.slice(0, i)); cur = cur.slice(i); } }); if (cur) o.push(cur); return o; }
  function fit(t, s, max) { do { x.font = '700 ' + s + 'px ' + serif; s -= 2; } while (x.measureText(t).width > max && s > 30); }
  function paint() {
    var s = SK[B.skin.value], to = B.to.value.trim(), y = 810;
    x.fillStyle = s[0]; x.fillRect(0, 0, W, H); art(B.skin.value); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (to) { x.fillStyle = s[2]; fit(to, 70, 860); x.fillText(to, W / 2, 700); } else y = 760;
    x.fillStyle = s[1]; fit(B.head.value, 104, 920); x.fillText(B.head.value, W / 2, y);
    x.font = '500 44px ' + sans; lines(B.msg.value.trim(), 820).slice(0, 4).forEach(function (t, i) { x.fillText(t, W / 2, 950 + i * 64); });
    x.fillStyle = s[2]; x.font = '700 40px ' + sans; x.fillText(B.from.value.trim(), W / 2, 1232);
    x.globalAlpha = .55; x.fillStyle = s[1]; x.font = '400 24px ' + sans; x.fillText('saengil.sajucheop.com', W / 2, H - 42); x.globalAlpha = 1;
  }
  function draw2() { paint(); if (doc.fonts && doc.fonts.load) Promise.all([doc.fonts.load('700 80px "Noto Serif KR"', B.to.value + B.head.value), doc.fonts.load('500 44px "Noto Sans KR"', B.msg.value || '가'), doc.fonts.load('700 40px "Noto Sans KR"', B.from.value || '가')]).then(paint, paint); }
  g.addEventListener('input', draw2); g.addEventListener('change', draw2); g.addEventListener('submit', function (e) { e.preventDefault(); });
  $('bc-ex').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { B.msg.value = b.textContent; draw2(); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
  function out(go) { paint(); c.toBlob(function (b) { if (b) go(b); else note.textContent = '그림을 만들지 못했어요. 화면을 찍어서 보내 주세요.'; }, 'image/png'); }
  $('bc-save').addEventListener('click', function () { out(function (b) { var u = root.URL.createObjectURL(b), a = doc.createElement('a'); a.href = u; a.download = '생일카드.png'; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { root.URL.revokeObjectURL(u); }, 4000); note.textContent = '저장했어요. 안 보이면 그림을 길게 눌러 저장하세요.'; }); });
  $('bc-send').addEventListener('click', function () { out(function (b) { var q = root.File ? new root.File([b], 'birthday.png', { type: 'image/png' }) : null, n = root.navigator; if (q && n.canShare && n.canShare({ files: [q] })) n.share({ files: [q] }).catch(function () { /* 닫음 */ }); else note.textContent = '여기서는 바로 보낼 수 없어요. 저장한 뒤 카톡에서 보내 주세요.'; }); });
  draw2(); root.addEventListener('load', function () { draw2(); setTimeout(draw2, 1200); }); if (doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', paint);
})(typeof window === 'object' ? window : globalThis);
