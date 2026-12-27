/* 생일첩 /moon/ (2026-12-28) — 달 모양과 삭·상현·보름·하현 시각.
 * 시각은 Jean Meeus, Astronomical Algorithms 2판 49장, 밝은 부분은 48장 식을 그대로 옮겼다. ΔT 는 관측값을 십 년마다 이어 쓴다.
 * 미국 해군천문대(USNO) 발표 시각과 1941~2040년 13개 해에서 견줘 1분 안(tools/test-moon.mjs). 빌드(tools/moon.mjs)도 같은 함수를 쓴다.
 * 고른 생일은 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  var R = Math.PI / 180, WD = '일월화수목금토', DAY = 864e5;
  function sin(x) { return Math.sin((x % 360) * R); }
  function cos(x) { return Math.cos((x % 360) * R); }
  var DT = [[1900, -3], [1910, 10], [1920, 21], [1930, 24], [1940, 24.3], [1950, 29.1], [1960, 33.2], [1970, 40.2], [1980, 50.5], [1990, 56.9], [2000, 63.8], [2010, 66.1], [2020, 69.4], [2027, 69.2], [2050, 75]];
  function deltaT(y) {
    for (var i = 1; i < DT.length - 1 && y > DT[i][0]; i++);
    var a = DT[i - 1], b = DT[i];
    return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
  }
  /* 끝에 더하는 열네 항: [각도, k 앞 수, 크기] */
  var EXTRA = [[299.77, .107408, 325], [251.88, .016321, 165], [251.83, 26.651886, 164], [349.42, 36.412478, 126], [84.66, 18.206239, 110], [141.74, 53.303771, 62], [207.14, 2.453732, 60],
    [154.84, 7.30686, 56], [34.52, 27.261239, 47], [207.19, .121824, 42], [291.34, 1.844379, 40], [161.72, 24.198154, 37], [239.56, 25.513099, 35], [331.55, 3.592518, 23]];

  /* n: 2000년 1월 6일 삭부터 센 달의 수, q: 0 삭 · 1 상현 · 2 보름 · 3 하현. 돌려주는 값은 UTC 밀리초 */
  function instant(n, q) {
    var k = n + q / 4, T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    var E = 1 - .002516 * T - .0000074 * T2;
    var M = 2.5534 + 29.1053567 * k - .0000014 * T2 - .00000011 * T3;
    var P = 201.5643 + 385.81693528 * k + .0107582 * T2 + .00001238 * T3 - .000000058 * T4;
    var F = 160.7108 + 390.67050284 * k - .0016118 * T2 - .00000227 * T3 + .000000011 * T4;
    var O = 124.7746 - 1.56375588 * k + .0020672 * T2 + .00000215 * T3;
    var j = 2451550.09766 + 29.530588861 * k + .00015437 * T2 - .00000015 * T3 + .00000000073 * T4;
    if (q % 2 === 0) {
      var c = q ? [-.40614, .17302, .01614, .01043, .00734, -.00515, .00209] : [-.4072, .17241, .01608, .01039, .00739, -.00514, .00208];
      j += c[0] * sin(P) + c[1] * E * sin(M) + c[2] * sin(2 * P) + c[3] * sin(2 * F) + c[4] * E * sin(P - M) + c[5] * E * sin(P + M) + c[6] * E * E * sin(2 * M)
        - .00111 * sin(P - 2 * F) - .00057 * sin(P + 2 * F) + .00056 * E * sin(2 * P + M) - .00042 * sin(3 * P) + .00042 * E * sin(M + 2 * F) + .00038 * E * sin(M - 2 * F) - .00024 * E * sin(2 * P - M)
        - .00017 * sin(O) - .00007 * sin(P + 2 * M) + .00004 * sin(2 * P - 2 * F) + .00004 * sin(3 * M) + .00003 * sin(P + M - 2 * F) + .00003 * sin(2 * P + 2 * F) - .00003 * sin(P + M + 2 * F)
        + .00003 * sin(P - M + 2 * F) - .00002 * sin(P - M - 2 * F) - .00002 * sin(3 * P + M) + .00002 * sin(4 * P);
    } else {
      j += -.62801 * sin(P) + .17172 * E * sin(M) - .01183 * E * sin(P + M) + .00862 * sin(2 * P) + .00804 * sin(2 * F) + .00454 * E * sin(P - M) + .00204 * E * E * sin(2 * M)
        - .0018 * sin(P - 2 * F) - .0007 * sin(P + 2 * F) - .0004 * sin(3 * P) - .00034 * E * sin(2 * P - M) + .00032 * E * sin(M + 2 * F) + .00032 * E * sin(M - 2 * F) - .00028 * E * E * sin(P + 2 * M)
        + .00027 * E * sin(2 * P + M) - .00017 * sin(O) - .00005 * sin(P - M - 2 * F) + .00004 * sin(2 * P + 2 * F) - .00004 * sin(P + M + 2 * F) + .00004 * sin(P - 2 * M) + .00003 * sin(P + M - 2 * F)
        + .00003 * sin(3 * M) + .00002 * sin(2 * P - 2 * F) + .00002 * sin(P - M + 2 * F) - .00002 * sin(3 * P + M);
      var W = .00306 - .00038 * E * cos(M) + .00026 * cos(P) - .00002 * cos(P - M) + .00002 * cos(P + M) + .00002 * cos(2 * F);
      j += q === 1 ? W : -W;
    }
    EXTRA.forEach(function (a, i) { j += a[2] * 1e-6 * sin(a[0] + a[1] * k - (i ? 0 : .009173 * T2)); });
    return (j - 2440587.5) * DAY - deltaT(2000 + k / 12.3685) * 1000;
  }
  /* 한국 시각(UTC+9)으로, 분까지 */
  function kst(ms) { var t = new Date(Math.round(ms / 6e4) * 6e4 + 324e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay(), hh: t.getUTCHours(), mm: t.getUTCMinutes() }; }
  function utc(o) { return Date.UTC(o.y, o.m - 1, o.d); }
  function diff(a, b) { return Math.round((utc(b) - utc(a)) / DAY); }
  function nOf(o) { return Math.floor((utc(o) - Date.UTC(2000, 0, 6)) / DAY / 29.530588861); }
  /* 한 해의 q 모두 */
  function list(y, q) { var a = [], n = nOf({ y: y, m: 1, d: 1 }) - 2, x; for (; ; n++) { x = kst(instant(n, q)); if (x.y > y) return a; if (x.y === y) a.push(x); } }
  /* 그날(그날 포함)부터 처음 오는 q */
  function next(o, q) { for (var n = nOf(o) - 2; ; n++) { var x = kst(instant(n, q)); if (diff(o, x) >= 0) return x; } }
  /* 그날 밤 9시의 달 — ang: 삭에서 잰 각도(0~360), pct: 밝은 부분 */
  function light(ms) {
    var y = new Date(ms).getUTCFullYear(), T = (ms / DAY + 2440587.5 + deltaT(y) / 86400 - 2451545) / 36525;
    var D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T, M = 357.5291092 + 35999.0502909 * T, P = 134.9633964 + 477198.8675055 * T + .0087414 * T * T;
    var a = D + 6.289 * sin(P) - 2.1 * sin(M) + 1.274 * sin(2 * D - P) + .658 * sin(2 * D) + .214 * sin(2 * P) + .11 * sin(D);
    a = ((a % 360) + 360) % 360;
    return { ang: a, pct: (1 - cos(a)) * 50 };
  }
  var NAMES = ['삭', '상현달', '보름달', '하현달'];
  function look(o) {
    var last = null, n = nOf(o) - 2, x = light(utc(o) + 12 * 36e5), q, k;   /* 밤 9시 = UTC 12시 */
    for (; ; n++) { for (q = 0; q < 4; q++) { k = kst(instant(n, q)); if (diff(k, o) < 0) break; last = { q: q, k: k }; } if (q < 4) break; }
    var on = diff(last.k, o) === 0, near = x.pct >= 97;
    x.q = last.q; x.on = on; x.full = on && last.q === 2;
    x.name = on ? NAMES[last.q] : [ '초승달', near ? '거의 보름달' : '차오르는 달', near ? '거의 보름달' : '기우는 달', '그믐달'][last.q];
    x.line = on ? ['달이 안 보이는 날이에요', '오른쪽 반이 밝아요', '가장 둥근 날이에요', '왼쪽 반이 밝아요'][last.q]
      : ['상현달로 커지는 중이에요', '보름달로 커지는 중이에요', '하현달로 줄어드는 중이에요', '삭으로 줄어드는 중이에요'][last.q];
    return x;
  }
  /* 밝은 쪽 테두리 — 가운데 (0,0), 반지름 r. 커질 때는 오른쪽이 밝다(북반구) */
  function path(ang, r) {
    var up = ang < 180, rx = Math.abs(cos(ang)) * r, thin = cos(ang) > 0;
    return 'M0,' + -r + 'A' + r + ',' + r + ' 0 0 ' + (up ? 1 : 0) + ' 0,' + r + 'A' + rx.toFixed(2) + ',' + r + ' 0 0 ' + (up === thin ? 0 : 1) + ' 0,' + -r + 'Z';
  }
  var SEA = [[-34, -36, 26], [16, -40, 18], [38, -12, 15], [-48, 8, 20], [-14, 14, 12], [30, 26, 11], [-20, 50, 9], [8, 62, 6]];
  function svg(ang, id, label) {
    return '<svg viewBox="-104 -104 208 208" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '><clipPath id="' + id + '"><path d="' + path(ang, 100) + '"/></clipPath><circle r="100" fill="#4A4239" stroke="#7A6F60" stroke-width="1.5"/><g clip-path="url(#' + id + ')"><circle r="100" fill="#F6E7BC"/>'
      + SEA.map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="#E3CE98"/>'; }).join('') + '</g></svg>';
  }
  function md(o) { return o.m + '월 ' + o.d + '일'; }
  function clock(o) { return (o.hh < 12 ? '오전 ' : '오후 ') + (o.hh % 12 || 12) + ':' + (o.mm < 10 ? '0' : '') + o.mm; }
  function pctText(p) { return p < 1 ? '1% 미만' : p >= 99.5 ? '99% 넘음' : Math.round(p) + '%'; }
  function lunText(l) { return l ? '음력 ' + (l.leap ? '윤' : '') + l.m + '월 ' + l.d + '일' : ''; }
  /* 첫 화면 — 빌드와 브라우저가 같은 글을 쓴다. lun: 그날 음력 */
  function hero(o, lun) {
    var x = look(o), f = next(o, 2), n = diff(o, f), w = new Date(utc(o)).getUTCDay();
    return '<div class="mo-pic">' + svg(x.ang, 'mo-c0', x.name) + '</div><div><small>오늘 밤 · ' + md(o) + ' ' + WD[w] + '요일</small><b>' + x.name + '</b><span>' + x.line + '</span><span>' + lunText(lun) + '</span><span>밝은 부분 ' + pctText(x.pct) + '</span></div>'
      + '<p>' + (n ? '다음 보름까지 <b>' + n + '일</b>' : '<b>오늘</b>이 보름이에요') + '<span>' + md(f) + ' ' + WD[f.w] + '요일 ' + clock(f) + '</span></p>';
  }
  function cell(t, x, o) { var n = diff(o, x); return '<div class="fact"><small>' + t + '</small><b>' + md(x) + '</b><i>' + WD[x.w] + ' · ' + (n < 0 ? '지났어요' : n ? n + '일 뒤' : '오늘') + '</i></div>'; }
  function facts(o) {
    var f = list(o.y, 2).filter(function (x) { return x.m === o.m; }), nm = o.m === 12 ? { y: o.y + 1, m: 1, d: 1 } : { y: o.y, m: o.m + 1, d: 1 };
    return (f.length ? f.map(function (x) { return cell('이번 달 보름', x, o); }).join('') : '<div class="fact"><small>이번 달 보름</small><b>없어요</b><i>드물게 이런 달이 있어요</i></div>') + (f.length < 2 ? cell(f.length && diff(o, f[0]) >= 0 ? '그다음 보름' : '다음 보름', next(nm, 2), o) : '') + cell('다음 삭', next(o, 0), o);
  }
  var api = { instant: instant, kst: kst, list: list, next: next, light: light, look: look, path: path, svg: svg, hero: hero, facts: facts, md: md, clock: clock, pctText: pctText, lunText: lunText, diff: diff, WD: WD };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, form = doc.getElementById('moon-form'); if (!form) return;
  var $ = function (id) { return doc.getElementById(id); }, el = form.elements, L = null, cur = null;
  var out = $('mo-out'), hint = $('mo-hint'), pic = $('mo-card');
  function today() { var n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; }
  function lunar(o) {
    if (!root.KoreanLunarCalendar) return null;
    L = L || new root.KoreanLunarCalendar();
    if (!L.setSolarDate(o.y, o.m, o.d)) return null;
    var l = L.getLunarCalendar(); return { y: l.year, m: l.month, d: l.day, leap: !!l.intercalation };
  }
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function draw() {
    var y = +el.y.value, m = +el.m.value, d = +el.d.value, T = today(), o = { y: y, m: m, d: d };
    out.hidden = true; pic.hidden = true; pic.innerHTML = ''; hint.hidden = true; cur = null;
    if (!y || !m || !d) return;
    var err = d > dim(y, m) ? y + '년 ' + m + '월에는 ' + d + '일이 없어요.' : diff(o, T) < 0 ? '아직 오지 않은 날이에요. 날짜를 다시 봐 주세요.' : '';
    if (err) { hint.textContent = err; hint.hidden = false; return; }
    var x = look(o), l = lunar(o), b = { y: T.y, m: m, d: d };
    var fix = function () { if (b.d > dim(b.y, b.m)) { b.m = 3; b.d = 1; } };   /* 2월 29일생은 평년에 3월 1일 */
    fix(); if (diff(T, b) < 0) { b = { y: T.y + 1, m: m, d: d }; fix(); }
    var nx = look(b);
    cur = { o: o, x: x, l: l };
    $('mo-big').innerHTML = '<div class="mo-pic">' + svg(x.ang, 'mo-c1', x.name) + '</div><div><small>' + y + '년 ' + md(o) + ' ' + WD[new Date(utc(o)).getUTCDay()] + '요일 밤</small><b>' + x.name + '</b><span>' + (x.on ? x.line : '밝은 부분 ' + pctText(x.pct)) + '</span><span>' + lunText(l) + '</span></div>'
      + '<p>' + (diff(T, b) ? '다음 생일 밤' : '오늘 밤') + '에는 <b>' + nx.name + '</b><span>' + b.y + '년 ' + md(b) + ' · 밝은 부분 ' + pctText(nx.pct) + '</span></p>';
    out.hidden = false;
  }

  /* 그림 — 이 기기에서만 그린다 */
  function card() {
    var S = 1080, c = doc.createElement('canvas'), g, r = 250, i, x = cur.x; c.width = c.height = S; g = c.getContext('2d');
    var SERIF = '"Noto Serif KR","Nanum Myeongjo",Batang,serif', SANS = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    g.fillStyle = '#211C15'; g.fillRect(0, 0, S, S);
    for (i = 0; i < 70; i++) { g.globalAlpha = .25 + (i * 37 % 50) / 100; g.fillStyle = '#F6E7BC'; g.beginPath(); g.arc((i * 397 + 61) % S, (i * 263 + 29) % S, 1.4 + (i % 3) * .8, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    g.save(); g.translate(S / 2, 410);
    g.beginPath(); g.arc(0, 0, r + 14, 0, 7); g.fillStyle = '#211C15'; g.fill();
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#3B342B'; g.fill(); g.strokeStyle = '#6E6455'; g.lineWidth = 3; g.stroke();
    g.clip(new root.Path2D(path(x.ang, r))); g.fillStyle = '#F6E7BC'; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = '#E3CE98';
    SEA.forEach(function (s) { g.beginPath(); g.arc(s[0] * r / 100, s[1] * r / 100, s[2] * r / 100, 0, 7); g.fill(); });
    g.restore();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#D9CDB8'; g.font = '400 36px ' + SANS; g.fillText('내가 태어난 날의 달', S / 2, 84);
    g.fillStyle = '#F6F1E8'; g.font = '700 84px ' + SERIF; g.fillText(x.name, S / 2, 762);
    g.font = '700 46px ' + SERIF; g.fillText(cur.o.y + '년 ' + md(cur.o), S / 2, 858);
    g.fillStyle = '#D9CDB8'; g.font = '400 32px ' + SANS; g.fillText((cur.l ? lunText(cur.l) + ' · ' : '') + '밝은 부분 ' + pctText(x.pct), S / 2, 926);
    g.fillStyle = '#A89C88'; g.font = '400 24px ' + SANS; g.fillText('saengil.sajucheop.com/moon', S / 2, 1020);
    return c;
  }
  function make() {
    if (!cur) return;
    var c = card(), url = c.toDataURL('image/png'), name = '태어난-날-달.png';
    pic.innerHTML = '<img class="card-img" alt="태어난 날 달 그림" src="' + url + '"><div class="card-btns"><a class="card-dl" download="' + name + '" href="' + url + '">이미지 저장</a><button type="button" class="card-share">보내기</button></div><p class="note" aria-live="polite">저장이 안 되면 그림을 길게 눌러 저장하세요.</p>';
    pic.hidden = false; pic.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    try { if (root.gtag) root.gtag('event', 'card_make', { kind: 'moon' }); } catch (e) { /* 무시 */ }
    pic.querySelector('.card-share').addEventListener('click', function () {
      var note = pic.querySelector('.note'), nav = root.navigator;
      c.toBlob(function (b) {
        var file = b && root.File ? new root.File([b], name, { type: 'image/png' }) : null;
        if (file && nav.canShare && nav.canShare({ files: [file] })) nav.share({ files: [file] }).catch(function () { /* 닫음 */ });
        else note.textContent = '이 브라우저에서는 바로 보낼 수 없어요. 이미지를 저장해서 보내 주세요.';
      }, 'image/png');
    });
  }
  var T0 = today();
  $('mo-now').innerHTML = hero(T0, lunar(T0)); $('mo-facts').innerHTML = facts(T0);
  var row = doc.querySelector('tr[data-ym="' + T0.y + '-' + T0.m + '"]'); if (row) row.className = 'me';
  for (var i = T0.y; i >= 1920; i--) el.y.appendChild(new root.Option(i + '년', i));
  form.reset();
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('change', draw);
  $('mo-go').addEventListener('click', function () {
    var f = doc.fonts;
    if (f && f.load) Promise.race([f.load('700 84px "Noto Serif KR"', '초승달'), new Promise(function (r) { setTimeout(r, 1500); })]).then(make, make); else make();
  });
})(typeof window === 'object' ? window : globalThis);
