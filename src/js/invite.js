/* 생일첩 /invite/ 생일파티·돌잔치 초대장 (2026-12-28). 글 만들기(head·when·text)는 빌드·시험이 같이 쓴다. 적은 것은 이 화면에서만 그리고 아무 데도 보내지 않는다 */
(function (root) {
  'use strict';
  var WD = '일월화수목금토';
  var KIND = {
    kid: ['생일파티', function (n) { return [n + (last(n) ? '이' : '') + '의', '생일파티에 놀러 와!']; }, '맛있는 거 먹고 신나게 놀자', 'pink'],
    adult: ['생일 모임', function (n) { return [n, '생일에 만나요']; }, '선물은 됐고 얼굴 보여 줘요', 'night'],
    dol: ['돌잔치', function (n) { return [n + (last(n) ? '이' : '') + '의', '첫 생일에 초대합니다']; }, '오셔서 예쁜 모습 보고 가세요', 'cream'],
    hwan: ['환갑', function (n) { return [n, '환갑 잔치에 모십니다']; }, '함께 식사하며 축하해 주세요', 'cream'],
    chil: ['칠순', function (n) { return [n, '칠순 잔치에 모십니다']; }, '함께 식사하며 축하해 주세요', 'cream'],
    pal: ['팔순', function (n) { return [n, '팔순 잔치에 모십니다']; }, '함께 식사하며 축하해 주세요', 'cream']
  };
  function last(s) { var c = s.charCodeAt(s.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 > 0; }
  function when(d, t) {
    var o = '';
    if (/^\d{4}-\d\d-\d\d$/.test(d || '')) { var p = d.split('-').map(Number); o = p[1] + '월 ' + p[2] + '일 ' + WD[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] + '요일'; }
    if (/^\d\d:\d\d/.test(t || '')) { var h = +t.slice(0, 2), m = +t.slice(3, 5); o += (o ? ' ' : '') + (h < 12 ? '오전 ' : h === 12 ? '낮 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); }
    return o;
  }
  function head(k, n) { return KIND[k][1](n || (k === 'kid' || k === 'dol' ? '지우' : k === 'adult' ? '민지' : '어머니')); }
  function text(o) { return [head(o.kind, o.name).join(' '), '', when(o.date, o.time) && '언제: ' + when(o.date, o.time), o.place && '어디서: ' + o.place, o.msg && '\n' + o.msg].filter(function (x) { return x || x === ''; }).join('\n').replace(/\n{3,}/g, '\n\n').trim(); }
  var api = { head: head, when: when, text: text, KIND: KIND };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, f = doc.getElementById('iv-form'), c = doc.getElementById('iv-c'); if (!f || !c) return;
  var E = f.elements, x = c.getContext('2d'), W = 1080, H = 1350, note = doc.getElementById('iv-n'), touched = false;
  var SK = {
    pink: { bg: '#FFE9E4', card: '#FFFFFF', ink: '#4A2A2A', sub: '#C2503F', c: ['#F2857A', '#F7C65B', '#8CC5E6', '#A6D49A', '#C9A9E9'] },
    sky: { bg: '#DDF0FB', card: '#FFFFFF', ink: '#1F3A52', sub: '#2B7DB0', c: ['#5FB0E0', '#F7C65B', '#F2857A', '#9ED3A4', '#B5A6EA'] },
    cream: { bg: '#F4E9D6', card: '#FFFCF5', ink: '#46352A', sub: '#A4663A', c: ['#D99B72', '#E9C98A', '#B9C6A0', '#E3B4A6', '#CDB7D3'] },
    night: { bg: '#242A47', card: '#30375A', ink: '#FFF6E4', sub: '#F5CF7E', c: ['#F5CF7E', '#EE8F86', '#8FBCE8', '#A9DDB0', '#CDB2F2'] }
  };
  function rr(a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function balloon(a, b, r, col) { x.strokeStyle = col; x.lineWidth = 4; x.beginPath(); x.moveTo(a, b + r * 1.2); x.quadraticCurveTo(a + 26, b + r * 1.9, a - 6, b + r * 2.7); x.stroke(); x.fillStyle = col; x.beginPath(); x.ellipse(a, b, r, r * 1.18, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(a - 12, b + r * 1.3); x.lineTo(a + 12, b + r * 1.3); x.lineTo(a, b + r * 1.1); x.fill(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(a - r * .35, b - r * .45, r * .16, r * .3, .5, 0, 7); x.fill(); }
  function flags(col) { var n = 9, w = W / n; x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 26); x.quadraticCurveTo(W / 2, 96, W, 26); x.stroke(); for (var i = 0; i < n; i++) { var t = (i + .5) / n, y = 26 + 140 * t * (1 - t); x.fillStyle = col[i % 5]; x.beginPath(); x.moveTo(w * i + 14, y); x.lineTo(w * (i + 1) - 14, y); x.lineTo(w * (i + .5), y + 84); x.fill(); } }
  function fit(t, size, max, fam) { do { x.font = size.w + ' ' + size.s + 'px ' + fam; size.s -= 2; } while (x.measureText(t).width > max && size.s > 26); }
  function lines(t, max) { var o = [], cur = ''; t.split(/\s+/).forEach(function (w) { var n = cur ? cur + ' ' + w : w; if (cur && x.measureText(n).width > max) { o.push(cur); cur = w; } else cur = n; while (x.measureText(cur).width > max) { var i = cur.length; while (i > 1 && x.measureText(cur.slice(0, i)).width > max) i--; o.push(cur.slice(0, i)); cur = cur.slice(i); } }); if (cur) o.push(cur); return o; }
  function val() { return { kind: E.kind.value, name: E.name.value.trim(), date: E.date.value, time: E.time.value, place: E.place.value.trim(), msg: E.msg.value.trim() }; }
  function draw() {
    var o = val(), s = SK[E.skin.value], sans = '"Noto Sans KR", sans-serif', serif = '"Noto Serif KR", serif', h = head(o.kind, o.name), y;
    x.fillStyle = s.bg; x.fillRect(0, 0, W, H); flags(s.c);
    for (var i = 0; i < 46; i++) { x.fillStyle = s.c[i % 5]; x.save(); x.translate((i * 397) % W, 190 + (i * 613) % (H - 260)); x.rotate(i); x.fillRect(-8, -4, 16, 8); x.restore(); }
    balloon(112, 330, 62, s.c[0]); balloon(968, 300, 70, s.c[2]); balloon(1000, 1050, 48, s.c[1]); balloon(84, 1080, 44, s.c[3]);
    x.fillStyle = s.card; rr(110, 240, W - 220, 960, 44); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = s.sub;
    fit(h[0], { w: 700, s: 82 }, W - 340, serif); x.fillText(h[0], W / 2, 372);
    x.fillStyle = s.ink; fit(h[1], { w: 700, s: 84 }, W - 310, serif); x.fillText(h[1], W / 2, 486);
    x.fillStyle = s.sub; x.fillRect(W / 2 - 40, 566, 80, 6);
    y = 650;
    [['언제', when(o.date, o.time) || '날짜를 골라 주세요'], ['어디서', o.place || '장소를 적어 주세요']].forEach(function (r) {
      x.fillStyle = s.sub; x.font = '700 34px ' + sans; x.fillText(r[0], W / 2, y); x.fillStyle = s.ink; x.font = '700 48px ' + sans;
      var L = lines(r[1], W - 330).slice(0, 3); L.forEach(function (t, k) { x.fillText(t, W / 2, y + 62 + k * 62); }); y += 62 + L.length * 62 + 30;
    });
    x.fillStyle = s.ink; x.font = '500 40px ' + sans;
    lines(o.msg, W - 330).slice(0, 3).forEach(function (t, k) { x.fillText(t, W / 2, Math.max(y + 6, 1010) + k * 54); });
    x.globalAlpha = .6; x.font = '400 24px ' + sans; x.fillStyle = s.ink; x.fillText('saengil.sajucheop.com', W / 2, H - 44); x.globalAlpha = 1;
  }
  /* 글꼴은 글자 묶음마다 따로 내려오므로, 지금 적힌 글자의 글꼴이 온 뒤 한 번 더 그린다 */
  function paint() {
    draw(); if (!doc.fonts || !doc.fonts.load) return Promise.resolve();
    var o = val(), a = head(o.kind, o.name).join(''), b = '언제어디서날짜를골라주세요장소적어' + when(o.date, o.time) + o.place;
    return Promise.all([doc.fonts.load('700 80px "Noto Serif KR"', a), doc.fonts.load('700 48px "Noto Sans KR"', b), doc.fonts.load('500 40px "Noto Sans KR"', o.msg || '가')]).then(draw, draw);
  }
  function kind() { var k = KIND[E.kind.value]; if (!touched) E.msg.value = k[2]; E.skin.value = k[3]; }
  function say(t) { note.textContent = t; }
  E.msg.addEventListener('input', function () { touched = true; });
  E.kind.addEventListener('change', kind);
  f.addEventListener('input', paint); f.addEventListener('change', paint); f.addEventListener('submit', function (e) { e.preventDefault(); });
  function blob(go) { draw(); c.toBlob(function (b) { if (b) go(b); else say('그림을 만들지 못했어요. 화면을 찍어서 보내 주세요.'); }, 'image/png'); }
  doc.getElementById('iv-save').addEventListener('click', function () { blob(function (b) { var u = root.URL.createObjectURL(b), a = doc.createElement('a'); a.href = u; a.download = '초대장.png'; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { root.URL.revokeObjectURL(u); }, 4000); say('저장했어요. 안 보이면 그림을 길게 눌러 저장하세요.'); }); });
  doc.getElementById('iv-send').addEventListener('click', function () { blob(function (b) { var file = root.File ? new root.File([b], 'invite.png', { type: 'image/png' }) : null, n = root.navigator; if (file && n.canShare && n.canShare({ files: [file] })) n.share({ files: [file] }).catch(function () { /* 닫음 */ }); else say('여기서는 바로 보낼 수 없어요. 저장한 뒤 카톡에서 보내 주세요.'); }); });
  doc.getElementById('iv-copy').addEventListener('click', function () { var t = text(val()); try { root.navigator.clipboard.writeText(t).then(function () { say('초대 글을 복사했어요. 카톡에 붙여 넣으세요.'); }, function () { say('복사하지 못했어요.'); }); } catch (e) { say('복사하지 못했어요.'); } });
  if (E.msg.value !== E.msg.defaultValue) touched = true;
  paint();
  /* 글꼴 목록(css)이 늦게 오면 첫 그림은 기본 글꼴이다 — 다 온 뒤 다시 */
  root.addEventListener('load', function () { paint(); setTimeout(paint, 1200); });
  if (doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', draw);
})(typeof window === 'object' ? window : globalThis);
