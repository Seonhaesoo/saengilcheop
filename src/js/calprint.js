/* 생일첩 /cal/print/ (2026-12-26) — 달력 인쇄(A4)와 휴대폰 배경화면.
 * 공휴일은 빌드가 data/holidays.mjs 에서 뽑아 window.CALP 에 넣어 주고, 음력은 js/lunar.js, 음력 기념일은 js/lunar-birthday.js 의 near() 로 바꾼다.
 * sheets() 는 빌드(tools/calprint.mjs)와 시험(tools/test-calprint.mjs)도 쓴다.
 * 넣은 기념일은 '이 기기에 기억하기'를 켠 동안만 localStorage(saengil.calprint.v1)에 둔다. 주소·통계·서버로는 보내지 않는다. */
(function (root) {
  'use strict';
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function dow(y, m, d) { return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  /* 기념일 한 줄이 맞는지. 빈 줄은 null, 틀리면 { err } */
  function check(r) {
    if (!r.m && !r.d && !r.name) return null;
    if (!r.m || !r.d) return { err: '월과 일을 모두 넣어 주세요.' };
    var top = r.lunar ? 30 : r.m >= 1 && r.m <= 12 ? dim(2000, r.m) : 0;
    if (!(r.m >= 1 && r.m <= 12 && r.d >= 1 && r.d <= top) || r.m % 1 || r.d % 1) return { err: (r.lunar ? '음력 ' : '') + r.m + '월 ' + r.d + '일은 없는 날이에요.' };
    return { m: r.m, d: r.d, lunar: !!r.lunar, name: r.name || '기념일' };
  }
  /* 기념일들이 그해 양력 며칠인지 → { '3-9': ['엄마 생신'] }. 양력 2월 29일은 평년에 3월 1일, 음력 30일이 없는 달은 29일 */
  function annOf(list, y, near) {
    var out = {}, put = function (m, d, n) { (out[m + '-' + d] = out[m + '-' + d] || []).push(n); };
    list.forEach(function (a) {
      if (!a.lunar) { if (a.d > dim(y, a.m)) put(3, 1, a.name); else put(a.m, a.d, a.name); return; }
      if (near) [y - 1, y].forEach(function (ly) { var r = near(ly, a.m, a.d); if (r && r.s.y === y) put(r.s.m, r.s.d, a.name); });
    });
    return out;
  }
  /* 한 달을 주 단위로 — 빈칸은 null. o: { y, start(0 일 · 1 월), hol, ann, lun(y,m,d) → '11.24' } */
  function weeks(o, m) {
    var cells = [], n = dim(o.y, m), i, lead = (dow(o.y, m, 1) - o.start + 7) % 7;
    for (i = 0; i < lead; i++) cells.push(null);
    for (i = 1; i <= n; i++) cells.push({ d: i, w: dow(o.y, m, i), hol: o.hol[m + '-' + i] || [], ann: (o.ann || {})[m + '-' + i] || [], lun: o.lun ? o.lun(o.y, m, i) : '' });
    while (cells.length % 7) cells.push(null);
    var out = []; for (i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
    return out;
  }
  function cls(x) { return x.hol.length || x.w === 0 ? 'su' : x.w === 6 ? 'sa' : ''; }
  function heads(start) { return WD.map(function (_, i) { var w = (i + start) % 7; return '<span class="' + (w === 0 ? 'su' : w === 6 ? 'sa' : '') + '">' + WD[w] + '</span>'; }).join(''); }
  /* 날짜별 이름을 '2.6~8 설날' 처럼 이어 붙인 글 — 이어진 날에 같은 이름이면 한 덩어리 */
  function spans(map, y, m) {
    var runs = [];
    for (var mm = m || 1; mm <= (m || 12); mm++) for (var d = 1; d <= dim(y, mm); d++) (map[mm + '-' + d] || []).forEach(function (name) {
      var t = Date.UTC(y, mm - 1, d) / 864e5, r = runs.filter(function (x) { return x.name === name && x.t === t - 1; })[0];
      if (r) { r.t = t; r.b = [mm, d]; } else runs.push({ name: name, t: t, a: [mm, d], b: [mm, d] });
    });
    return runs.map(function (r) { return { name: r.name, when: r.a.join('.') + (r.a[0] === r.b[0] ? (r.a[1] === r.b[1] ? '' : '~' + r.b[1]) : '~' + r.b.join('.')) }; });
  }
  function strip(label, map, o, c) {
    var a = spans(map, o.y); if (!a.length) return '';
    return '<p class="cs-l ' + c + '"><b>' + label + '</b> ' + a.map(function (x) { return '<span>' + x.when + ' ' + esc(x.name) + '</span>'; }).join(' ') + '</p>';
  }
  function yearSheet(o) {
    var h = '';
    for (var m = 1; m <= 12; m++) h += '<div class="cm"><b>' + m + '월</b><div class="cd"><span class="cw">' + heads(o.start) + '</span>' + weeks(o, m).map(function (w) {
      return w.map(function (x) { return x ? '<i class="' + (cls(x) + (x.ann.length ? ' an' : '')).trim() + '"><b>' + x.d + '</b>' + (x.lun ? '<u>' + x.lun + '</u>' : '') + '</i>' : '<i></i>'; }).join('');
    }).join('') + '</div></div>';
    return '<div class="cp-s"><div class="cs cs-y"><div class="cs-h"><b>' + o.y + '</b><span>' + esc(o.title || '') + '</span></div><div class="cs-g">' + h + '</div><div class="cs-f">' + strip('공휴일', o.hol, o, 'su') + strip('기념일', o.ann || {}, o, 'an') + '<p class="cs-u">saengil.sajucheop.com</p></div></div></div>';
  }
  function monthSheet(o, m) {
    var ws = weeks(o, m);
    return '<div class="cp-s"><div class="cs cs-m"><div class="cs-h"><b>' + m + '<small>월</small></b><span>' + o.y + '년<br>' + esc(o.title || '') + '</span></div><div class="cw">' + heads(o.start) + '</div><div class="cs-g" style="grid-template-rows:repeat(' + ws.length + ',1fr)">' + ws.map(function (w) {
      return w.map(function (x) {
        return x ? '<div class="' + cls(x) + '"><b>' + x.d + '</b>' + (x.lun ? '<u>' + x.lun + '</u>' : '') + x.hol.map(function (t) { return '<em>' + esc(t) + '</em>'; }).join('') + x.ann.map(function (t) { return '<em class="an">' + esc(t) + '</em>'; }).join('') + '</div>' : '<div></div>';
      }).join('');
    }).join('') + '</div><div class="cs-f"><p class="cs-u">saengil.sajucheop.com</p></div></div></div>';
  }
  /* o.mode 'y' 열두 달 한 장 · 'm' 한 달 한 장(o.month 0 이면 12장) → 종이 한 장씩의 배열 */
  function sheets(o) {
    if (o.mode !== 'm') return [yearSheet(o)];
    if (o.month) return [monthSheet(o, o.month)];
    var a = []; for (var m = 1; m <= 12; m++) a.push(monthSheet(o, m)); return a;
  }

  /* ---------- 배경화면 — 위 3분의 1은 시계, 아래는 잠금 화면 단추 자리로 비운다 ---------- */
  var W = 1080, H = 2340, TOP = 900;
  var LOOK = {
    paper: { bg: ['#F6F1E8', '#EFE6D6'], ink: '#2A2420', sub: '#857A69', sun: '#B8382D', sat: '#2C69A8', deco: '#EBDFC9' },
    ink: { bg: ['#1F1B18', '#161311'], ink: '#EFE6D6', sub: '#9A8F80', sun: '#E58A78', sat: '#8DB4DE', deco: '#2B2622' },
    dawn: { bg: ['#1B2440', '#5B6688'], ink: '#FFFFFF', sub: '#C5CCDF', sun: '#FFB4A2', sat: '#A9D0FF', deco: '#2A3558', hill: ['#4A5577', '#3A4463'] },
    pine: { bg: ['#E6ECE3', '#D3DDD0'], ink: '#26332B', sub: '#6B7A6F', sun: '#B0402F', sat: '#2A608F', deco: '#F3F6F1', hill: ['#BFCDBE', '#A9BBA9'] }
  };
  var SERIF = '"Noto Serif KR","Nanum Myeongjo",Batang,serif', SANS = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  function wrap(x, parts, w) {
    var out = [], cur = '';
    parts.forEach(function (p) { var t = cur ? cur + '   ' + p : p; if (cur && x.measureText(t).width > w) { out.push(cur); cur = p; } else cur = t; });
    if (cur) out.push(cur); return out;
  }
  function wall(x, o, m, look) {
    var c = LOOK[look] || LOOK.paper, g = x.createLinearGradient(0, 0, 0, H), L = 90, CW = (W - L * 2) / 7, RH = o.lun ? 124 : 112, Y = TOP + 330;
    g.addColorStop(0, c.bg[0]); g.addColorStop(1, c.bg[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = c.deco; x.beginPath(); x.arc(W * 0.73, 500, 250, 0, 7); x.fill();
    (c.hill || []).forEach(function (h, i) { x.fillStyle = h; x.beginPath(); x.moveTo(0, H); x.lineTo(0, 2130 + i * 80); x.bezierCurveTo(W * (0.25 + i * 0.1), 2010 + i * 130, W * 0.55, 2240 + i * 20, W, 2080 + i * 110); x.lineTo(W, H); x.fill(); });
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = c.sub; x.font = '600 40px ' + SERIF; x.fillText(o.y, W / 2, TOP);
    x.fillStyle = c.ink; x.font = '700 116px ' + SERIF; x.fillText(m + '월', W / 2, TOP + 100);
    x.font = '500 32px ' + SANS;
    for (var i = 0; i < 7; i++) { var w = (i + o.start) % 7; x.fillStyle = w === 0 ? c.sun : w === 6 ? c.sat : c.sub; x.fillText(WD[w], L + CW * (i + 0.5), Y - 92); }
    var ws = weeks(o, m);
    ws.forEach(function (row, r) { row.forEach(function (d, i) {
      if (!d) return;
      var cx = L + CW * (i + 0.5), cy = Y + r * RH;
      x.fillStyle = d.hol.length || d.w === 0 ? c.sun : d.w === 6 ? c.sat : c.ink;
      x.font = '500 50px ' + SANS; x.fillText(d.d, cx, cy);
      if (d.ann.length) { x.strokeStyle = c.sun; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy - 2, 44, 0, 7); x.stroke(); }
      if (d.lun) { x.fillStyle = c.sub; x.font = '400 24px ' + SANS; x.fillText(d.lun, cx, cy + (d.ann.length ? 60 : 47)); }
    }); });
    /* 그 달 공휴일·기념일 이름 — 두 줄까지 */
    var txt = function (a) { return a.map(function (s) { return s.when.replace(/^\d+\./, '') + '일 ' + s.name; }); };
    x.font = '400 32px ' + SANS; x.fillStyle = c.sub;
    wrap(x, txt(spans(o.hol, o.y, m)).concat(txt(spans(o.ann || {}, o.y, m))), W - 140).slice(0, 2).forEach(function (t, i) { x.fillText(t, W / 2, Y + ws.length * RH + 16 + i * 52, W - 100); });
  }

  var api = { check: check, annOf: annOf, weeks: weeks, spans: spans, sheets: sheets, wall: wall, W: W, H: H, TOP: TOP, LOOK: LOOK };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, DATA = root.CALP, view = doc && doc.getElementById('cp-view'); if (!view || !DATA) return;
  var $ = function (id) { return doc.getElementById(id); }, KEY = 'saengil.calprint.v1', L = null, lunCache = {};
  var pick = function (n) { return doc.querySelector('[name=' + n + ']:checked').value; };
  var rows = [].slice.call(doc.querySelectorAll('.cp-ann')), wm = $('wp-m'), png = $('wp-img'), canvas = null;
  function ev(n, p) { try { if (root.gtag) root.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function lunar() { if (!L && root.KoreanLunarCalendar) L = new root.KoreanLunarCalendar(); return L; }
  function lun(y, m, d) {
    var k = y + '-' + m + '-' + d; if (lunCache[k] !== undefined) return lunCache[k];
    var c = lunar(), s = ''; if (c && c.setSolarDate(y, m, d)) { var l = c.getLunarCalendar(); s = (l.intercalation ? '윤' : '') + l.month + '.' + l.day; }
    return (lunCache[k] = s);
  }
  function near(y, m, d) { return lunar() && root.SaengilLunar ? root.SaengilLunar.near(L, y, m, d, false) : null; }
  function f(r, n) { return r.querySelector('[data-f=' + n + ']'); }
  function read(r) { return { lunar: f(r, 'c').value === '1', m: +f(r, 'm').value.normalize('NFKC') || 0, d: +f(r, 'd').value.normalize('NFKC') || 0, name: f(r, 'n').value.trim().slice(0, 12) }; }
  function anns() {
    var out = [], err = '';
    rows.forEach(function (r) {
      var raw = read(r), c = check(raw);
      if (raw.m || raw.d || raw.name) r.hidden = false;
      if (c && c.err) { if (!err && raw.m && raw.d) err = c.err; } else if (c) out.push(c);
    });
    $('cp-err').textContent = err; $('cp-err').hidden = !err;
    $('cp-more').hidden = !rows.some(function (r) { return r.hidden; });
    return out;
  }
  function opt(y, list) { return { y: y, start: +pick('s'), hol: DATA[y].h, title: DATA[y].t, ann: annOf(list, y, near), lun: $('cp-lun').checked ? lun : null }; }
  function keep(list) {
    try { if ($('cp-keep').checked) root.localStorage.setItem(KEY, JSON.stringify(list)); else root.localStorage.removeItem(KEY); } catch (e) { $('cp-keep').checked = false; }
  }
  function draw() {
    var list = anns(), o = opt(+pick('y'), list), land = pick('o') === '1', a;
    o.mode = pick('p'); o.month = +$('cp-m').value;
    $('cp-mrow').hidden = o.mode !== 'm';
    a = sheets(o);
    view.className = 'cp-view ' + (land ? 'land' : 'port') + (a.length > 1 ? ' many' : '');
    view.innerHTML = a.join('');
    $('cp-page').textContent = '@page{size:A4 ' + (land ? 'landscape' : 'portrait') + ';margin:10mm}';
    $('cp-n').textContent = 'A4 ' + (land ? '가로 ' : '세로 ') + a.length + '장' + (a.length > 1 ? ' · 옆으로 밀어 보세요' : '');
    paint(list);
  }
  /* 배경화면 */
  function paint(list) {
    var p = wm.value.split('-').map(Number), o = opt(p[0], list || anns()), look = pick('look');
    if (!canvas) { canvas = doc.createElement('canvas'); canvas.width = W; canvas.height = H; }
    wall(canvas.getContext('2d'), o, p[1], look); var u = canvas.toDataURL('image/png'), a = $('wp-save'); png.src = u; png.alt = p[0] + '년 ' + p[1] + '월 달력 배경화면'; a.href = u; a.download = p[0] + '-' + (p[1] < 10 ? '0' : '') + p[1] + '-배경화면.png';
    $('wp-clock').style.color = LOOK[look].ink;
    /* 글꼴은 글자 묶음마다 따로 내려온다 — 쓸 글자를 불러 두고, 다 오면(loadingdone) 다시 그린다 */
    var text = '1234567890~월화수목금토일윤.' + [o.hol, o.ann].map(function (h) { return Object.keys(h).map(function (k) { return h[k].join(''); }).join(''); }).join('');
    if (doc.fonts && doc.fonts.load) [['600 40px "Noto Serif KR"', '1234567890'], ['700 116px "Noto Serif KR"', '1234567890월'], ['500 50px "Noto Sans KR"', text], ['400 32px "Noto Sans KR"', text]].forEach(function (a) { doc.fonts.load(a[0], a[1]).catch(function () { /* 기본 글꼴 그대로 */ }); });
  }

  if (doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', function () { paint(); });

  /* 처음 들어오면 주소 끝(#2027, #2027-03, #wall-2027-03)의 달을 고른다 — 달력 페이지에서 온 것. 뒤로·새로 고침이면 브라우저가 되살린 칸을 그대로 쓴다 */
  function fromHash() {
    var h = /^#(wall-)?(20\d\d)(?:-(\d\d))?$/.exec(root.location.hash); if (!h || !DATA[h[2]]) return false;
    var m = +h[3] || 0, y = doc.querySelector('[name=y][value="' + h[2] + '"]'); if (m > 12) return false;
    y.checked = true; wm.value = h[2] + '-' + (m || 1);
    if (m && !h[1]) { doc.querySelector('[name=p][value=m]').checked = true; $('cp-m').value = m; }
    if (h[1]) $('wall').scrollIntoView();
    return true;
  }
  var nav = root.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (!(nav && (nav.type === 'back_forward' || nav.type === 'reload')) && !fromHash()) {
    var n = new Date(); if (n.getDate() >= 20) n = new Date(n.getFullYear(), n.getMonth() + 1, 1);
    var v = n.getFullYear() + '-' + (n.getMonth() + 1); if (wm.querySelector('[value="' + v + '"]')) wm.value = v;
  }
  function fill(list) { list.slice(0, rows.length).forEach(function (a, i) { var r = rows[i]; f(r, 'c').value = a.lunar ? '1' : '0'; f(r, 'm').value = a.m; f(r, 'd').value = a.d; f(r, 'n').value = String(a.name || '').slice(0, 12); r.hidden = false; }); }
  try {
    var saved = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (Array.isArray(saved) && !rows.some(function (r) { return f(r, 'm').value; })) { fill(saved); $('cp-keep').checked = true; if (saved.length) $('cp-ann').open = true; }
  } catch (e) { /* 무시 */ }

  /* 생일 모음(/my/)에 넣어 둔 생일을 빈 줄에 옮긴다 */
  var mine = []; try { mine = (JSON.parse(root.localStorage.getItem('saengil.my.v1') || 'null') || {}).bd || []; } catch (e) { mine = []; }
  $('cp-mine').hidden = !mine.length;
  $('cp-mine').addEventListener('click', function () {
    var have = rows.map(read).filter(function (r) { return r.m && r.d; }), key = function (a) { return [a.lunar ? 1 : 0, a.m, a.d, a.name].join(); }, seen = have.map(key);
    mine.forEach(function (b) { var a = { lunar: b.c === 'l', m: +b.m, d: +b.d, name: String(b.n || '').trim().slice(0, 12) }; if (seen.indexOf(key(a)) < 0) have.push(a); });
    fill(have); keep(anns()); draw();
    if (have.length > rows.length) { $('cp-err').textContent = rows.length + '개까지만 넣을 수 있어요. 나머지는 빠졌어요.'; $('cp-err').hidden = false; }
  });

  var timer = 0;
  function soon() { clearTimeout(timer); timer = setTimeout(draw, 250); }
  ['cp-form', 'cp-opt', 'wp-form'].forEach(function (id) { $(id).addEventListener('submit', function (e) { e.preventDefault(); }); });
  $('cp-form').addEventListener('change', draw);
  $('cp-opt').addEventListener('change', function () { clearTimeout(timer); keep(anns()); draw(); });
  $('cp-opt').addEventListener('input', function (e) { if (e.target.type === 'text') soon(); });
  $('wp-form').addEventListener('change', function () { paint(); });
  $('cp-more').addEventListener('click', function () { var r = rows.filter(function (x) { return x.hidden; })[0]; if (r) { r.hidden = false; f(r, 'm').focus(); } $('cp-more').hidden = !rows.some(function (x) { return x.hidden; }); });
  $('cp-go').addEventListener('click', function () {
    clearTimeout(timer); draw(); ev('cal_print', { kind: pick('p') });
    if (!root.print || /NAVER|KAKAOTALK|DaumApps|Instagram|FBAN|FBAV|Line\//.test(navigator.userAgent)) $('cp-app').hidden = false;
    if (root.print) root.print();
  });
  $('wp-save').addEventListener('click', function () { ev('wallpaper_save', { kind: pick('look') }); });
  var share = $('wp-share'), can = false;
  try { can = !!(navigator.canShare && root.File && navigator.canShare({ files: [new File(['a'], 'a.png', { type: 'image/png' })] })); } catch (e) { can = false; }
  share.hidden = !can;
  share.addEventListener('click', function () {
    canvas.toBlob(function (b) { navigator.share({ files: [new File([b], $('wp-save').download, { type: 'image/png' })] }).then(function () { ev('wallpaper_share', { kind: pick('look') }); }).catch(function () { /* 닫음 */ }); }, 'image/png');
  });
  root.addEventListener('hashchange', function () { if (fromHash()) draw(); });
  root.addEventListener('pageshow', function (e) { if (!e.persisted) draw(); });
  draw();
})(typeof window === 'object' ? window : globalThis);
