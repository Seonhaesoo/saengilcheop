/* 생일첩 /age/names/ · /age/law/ · /generation/ (2026-12-28) — 나이별 이름, 법으로 정한 나이, 세대 나이.
 * 자료와 셈은 빌드(tools/ages.mjs)·브라우저·시험(tools/test-ages.mjs)이 같이 쓴다. 고른 해는 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  /* se 는 세는나이. 환갑·진갑은 60·61돌이라 세는나이 61·62. 뜻은 표준국어대사전, 산수만 우리말샘 '산수연'(2026-12-28 확인) */
  var NAMES = [
    { se: 10, n: '충년', h: '沖年', t: '열 살 안팎의 어린 나이' },
    { se: 15, n: '지학', h: '志學', t: '공자가 학문에 뜻을 둔 나이' },
    { se: 20, n: '약관', h: '弱冠', t: '관례를 하던 스무 살' },
    { se: 30, n: '이립', h: '而立', t: '공자가 자립했다고 한 나이' },
    { se: 40, n: '불혹', h: '不惑', t: '세상일에 미혹되지 않는 나이' },
    { se: 50, n: '지천명', h: '知天命', t: '하늘의 뜻을 아는 나이' },
    { se: 51, n: '망륙', h: '望六', t: '예순을 바라보는 나이' },
    { se: 60, n: '이순', h: '耳順', t: '들으면 곧 이해가 되는 나이' },
    { se: 60, n: '육순', h: '六旬', t: '예순 살' },
    { se: 61, n: '환갑', h: '還甲', t: '육십갑자가 한 바퀴 돌아온 60돌. 회갑도 같은 말' },
    { se: 61, n: '망칠', h: '望七', t: '일흔을 바라보는 나이' },
    { se: 62, n: '진갑', h: '進甲', t: '환갑의 이듬해' },
    { se: 70, n: '고희', h: '古稀', t: '예부터 드문 나이. 두보의 시에서 온 말' },
    { se: 70, n: '칠순', h: '七旬', t: '일흔 살' },
    { se: 70, n: '종심', h: '從心', t: '논어에서 온 말로 일흔 살' },
    { se: 71, n: '망팔', h: '望八', t: '여든을 바라보는 나이' },
    { se: 77, n: '희수', h: '喜壽', t: '일흔일곱 살' },
    { se: 80, n: '팔순', h: '八旬', t: '여든 살' },
    { se: 80, n: '산수', h: '傘壽', t: '여든 살. 잔치를 산수연이라고 해요' },
    { se: 81, n: '망구', h: '望九', t: '아흔을 바라보는 나이' },
    { se: 88, n: '미수', h: '米壽', t: '여든여덟 살' },
    { se: 90, n: '구순', h: '九旬', t: '아흔 살' },
    { se: 91, n: '망백', h: '望百', t: '백을 바라보는 나이' },
    { se: 99, n: '백수', h: '白壽', t: '百에서 一을 빼면 白이 되는 아흔아홉 살' },
    { se: 100, n: '상수', h: '上壽', t: '백 살' }
  ];
  /* 1955~1994년생은 통계청 통계플러스 2022년 봄호, 1995년생부터는 서울연구원 카드뉴스 제16호의 구분 */
  var GENS = [
    { k: 'boom', n: '베이비붐 세대', a: 1955, b: 1963 }, { k: 'x', n: 'X세대', a: 1964, b: 1979 },
    { k: 'm', n: '밀레니얼 세대', s: 'M세대', a: 1980, b: 1994 }, { k: 'z', n: 'Z세대', a: 1995, b: 2009 }, { k: 'alpha', n: '알파세대', a: 2010, b: null }
  ];
  /* 미국 Pew Research Center */
  var PEW = [
    { n: '침묵 세대', a: 1928, b: 1945 }, { n: '베이비붐 세대', a: 1946, b: 1964 }, { n: 'X세대', a: 1965, b: 1980 }, { n: '밀레니얼 세대', a: 1981, b: 1996 }, { n: 'Z세대', a: 1997, b: null }
  ];
  function pick(list, y) { return list.filter(function (g) { return y >= g.a && (g.b === null || y <= g.b); })[0] || null; }
  function span(g) { return g.b === null ? g.a + '년생부터' : g.a + '~' + g.b + '년생'; }
  function ageSpan(a, b, Y) { return b === null || b >= Y ? '~' + (Y - a) + '세' : (Y - b) + '~' + (Y - a) + '세'; }
  /* 10월부터는 다음 해를 앞세운다 — 만 나이 계산기와 같다 */
  function focus(t) { return t.m >= 10 ? [t.y + 1, t.y] : [t.y, t.y + 1]; }
  function namesAt(se) { return NAMES.filter(function (x) { return x.se === se; }); }
  function nextName(se) { return NAMES.filter(function (x) { return x.se > se; })[0] || null; }

  /* 법으로 정한 나이 한 줄의 때. x: { age, basis: '만'|'연', until, untilBasis } — until 은 그 나이가 되면(만) 또는 그해가 다 가면(연) 끝.
   * m 은 태어난 달(모르면 0). state: later 아직 · turn 이번 달(달을 모르면 올해) 생일에 · on 지금 해당 · over 기간이 끝남 */
  function reached(basis, y, m, t) {
    if (basis === '연' || !m) return t.y > y ? 1 : t.y < y ? -1 : basis === '연' ? 1 : 0;
    var d = (t.y - y) * 12 + t.m - m; return d > 0 ? 1 : d < 0 ? -1 : 0;
  }
  function when(x, y, m, t) {
    var sy = y + x.age, s = reached(x.basis, sy, m, t), mon = m ? ' ' + m + '월' : '';
    var from = x.basis === '연' ? sy + '년 1월 1일부터' : sy + '년' + mon + ' 생일부터', to = '', e = -1;
    if (x.until) {
      var ey = y + x.until;
      if (x.untilBasis === '연') { to = ey + '년 12월 31일까지'; e = t.y > ey ? 1 : -1; }
      else { to = ey + '년' + mon + ' 생일 전날까지'; e = reached('만', ey, m, t); }
    }
    return { state: e > 0 ? 'over' : s > 0 ? 'on' : s === 0 ? 'turn' : 'later', y: sy, from: from, to: to, sort: sy * 12 + (x.basis === '연' ? 0 : m || 6) };
  }
  function lawRows(list, y, m, t) {
    var rows = list.map(function (x) { var age = x.byBirth ? pensionOf(x.byBirth, y) : x.age, z = {}; for (var k in x) z[k] = x[k]; z.age = age; z.w = when(z, y, m, t); return z; });
    rows.sort(function (a, b) { return a.w.sort - b.w.sort; });
    return { soon: rows.filter(function (r) { return r.w.state === 'later' || r.w.state === 'turn'; }), done: rows.filter(function (r) { return r.w.state === 'on' || r.w.state === 'over'; }) };
  }
  /* steps: [[이 해 출생까지, 나이], …, [null, 나이]] */
  function pensionOf(steps, y) { for (var i = 0; i < steps.length; i++) if (steps[i][0] === null || y <= steps[i][0]) return steps[i][1]; }

  /* 표 — 빌드 때와, 해가 바뀐 뒤 브라우저에서 다시 그릴 때 같이 쓴다. y0: 연도 쪽이 있는 첫 해 */
  function yearLink(y, y0, last) { return y >= y0 && y <= last ? '<a href="/' + y + '/">' + y + '년생</a>' : y + '년생'; }
  function namesTable(Y, O, y0, last) {
    return NAMES.map(function (x) { return '<tr' + (namesAt(x.se)[0] === x ? ' id="n' + x.se + '"' : '') + '><td><b>' + x.n + '</b> <span lang="zh-Hant">' + x.h + '</span><small>' + x.t + '</small></td><td>' + x.se + '</td><td>' + yearLink(Y - x.se + 1, y0, last) + '</td><td>' + yearLink(O - x.se + 1, y0, last) + '</td></tr>'; }).join('\n');
  }
  function quick(Y) {
    return [20, 30, 40, 50, 60, 61, 70, 80, 88].map(function (a) { var x = namesAt(a)[0]; return '<a href="#n' + a + '" data-se="' + a + '"><b>' + x.n + '</b>' + a + '세<small>' + (Y - a + 1) + '년생</small></a>'; }).join('');
  }
  function gensTable(Y) {
    var row = function (n, s, a, b, sub) { return '<tr' + (sub ? ' class="sub"' : '') + '><td><b>' + n + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</td><td>' + (b === null ? a + '년생부터' : a + '~' + b + '년생') + '</td><td>' + ageSpan(a, b, Y) + '</td></tr>'; };
    return GENS.map(function (g) { return row(g.n, g.s, g.a, g.b); }).join('\n') + '\n' + row('MZ세대', '밀레니얼 + Z세대', 1980, 2009, true);
  }
  function lawTable(list, Y) {
    return list.map(function (x) {
      var who;
      if (x.byBirth) { var ys = []; for (var y = Y - 70; y <= Y - 55; y++) if (y + pensionOf(x.byBirth, y) === Y) ys.push(y + '년생'); who = ys.length ? ys.join('·') + '<small>생일부터</small>' : '새로 받는 해가 아니에요'; }
      else who = (Y - x.age) + '년생<small>' + (x.basis === '연' ? '1월 1일부터' : '생일부터') + '</small>';
      return '<tr><td><b>' + x.name + '</b><small>' + x.note + '</small><small>' + x.src.map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="nofollow noopener">' + s[0] + '</a>'; }).join(' · ') + '</small></td><td class="ag-a"><b>' + (x.label || x.basis + ' ' + x.age + '세') + '</b></td><td>' + who + '</td></tr>';
    }).join('\n');
  }
  var api = { NAMES: NAMES, GENS: GENS, PEW: PEW, pick: pick, span: span, ageSpan: ageSpan, focus: focus, namesAt: namesAt, nextName: nextName, when: when, lawRows: lawRows, pensionOf: pensionOf, namesTable: namesTable, quick: quick, gensTable: gensTable, lawTable: lawTable };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var doc = root.document, $ = function (id) { return doc.getElementById(id); };
  var now = new Date(), T = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() }, F = focus(T), Y = F[0];
  function fill(sel, from, to, suf) { for (var i = from; from <= to ? i <= to : i >= to; i += from <= to ? 1 : -1) sel.appendChild(new root.Option(i + suf, i)); }
  function years(sel) { fill(sel, T.y, 1920, '년'); }
  function card(box, small, big, lines) { box.innerHTML = '<small>' + small + '</small><b>' + big + '</b>' + lines.filter(Boolean).map(function (s) { return '<span>' + s + '</span>'; }).join(''); box.hidden = false; }
  /* 빌드한 뒤 앞세우는 해가 바뀌었으면 표를 다시 그린다 */
  var stale = doc.querySelector('[data-ag-y]'); stale = stale && +stale.getAttribute('data-ag-y') !== Y;
  if (stale) doc.querySelectorAll('[data-ag]').forEach(function (e) { e.textContent = F[+e.getAttribute('data-ag')]; });

  var f = $('ag-names'), box, el, seg = f;
  if (f) {
    box = $('ag-out'); el = f.elements;
    if (stale) { $('ag-rows').innerHTML = namesTable(F[0], F[1], 1940, T.y); $('ag-quick').innerHTML = quick(Y); }
    years(el.y); fill(el.a, 1, 107, '살'); f.reset();
    var base = function () { return F[+seg.querySelector('[name=b]:checked').value]; };
    var show = function (src) {
      var B = base(), se;
      if (src === 'a') { se = +el.a.value; el.y.value = se && B - se + 1 <= T.y ? B - se + 1 : ''; }
      else { se = el.y.value ? B - el.y.value + 1 : 0; el.a.value = se > 0 ? se : ''; }
      if (!(se > 0)) { box.hidden = true; return; }
      var l = namesAt(se), nx = nextName(se), by = B - se + 1;
      var next = nx ? '다음은 ' + nx.n + '(' + nx.se + '세), ' + (by + nx.se - 1) + '년' : '';
      card(box, B + '년에 세는나이 ' + se + '세 · ' + by + '년생', l.length ? l[0].n + ' <i lang="zh-Hant">' + l[0].h + '</i>' : '따로 부르는 이름이 없어요',
        [l.length ? l[0].t : '', l.length > 1 ? l.slice(1).map(function (x) { return x.n + '(' + x.h + ')'; }).join(', ') + '도 같은 나이예요' : '', '만 나이로는 ' + (se < 2 ? '0세' : (se - 2) + '세, 생일이 지나면 ' + (se - 1) + '세'), next]);
    };
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    var last = 'y';
    f.addEventListener('change', function (e) { if (e.target.name !== 'b') last = e.target.name; show(last); });
    $('ag-quick').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-se]'); if (!a) return;
      e.preventDefault(); seg.querySelector('[name=b][value="0"]').checked = true; el.a.value = a.getAttribute('data-se'); last = 'a'; show('a'); box.scrollIntoView({ block: 'nearest' });
    });
  }

  f = $('ag-law');
  if (f) {
    var LAW = JSON.parse($('ag-data').textContent); el = f.elements; box = $('ag-next');
    if (stale) $('ag-rows').innerHTML = lawTable(LAW, Y);
    years(el.y); f.reset();
    var line = function (r) {
      var w = r.w, tail = w.state === 'over' ? '지났어요<small>' + w.to + '</small>' : w.state === 'on' && w.to ? '지금 해당돼요<small>' + w.to + '</small>' : w.from + (w.to ? '<small>' + w.to + '</small>' : '');
      return '<tr class="' + (w.state === 'over' ? 'past' : w.state === 'turn' ? 'sub' : '') + '"><td><b>' + r.name + '</b><small>' + r.basis + ' ' + r.age + '세' + (r.male ? ' · 남성' : '') + '</small></td><td>' + tail + '</td></tr>';
    };
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    f.addEventListener('change', function () {
      var y = +el.y.value, m = +el.m.value, out = $('ag-out');
      if (!y) { out.hidden = true; return; }
      if (y === T.y && m > T.m) { $('ag-hint').hidden = false; out.hidden = true; return; }
      $('ag-hint').hidden = true;
      var r = lawRows(LAW, y, m, T), n = r.soon.filter(function (x) { return x.key !== 'chok'; })[0];
      if (n) { var same = r.soon.filter(function (x) { return x.w.from === n.w.from; }); card(box, '다음에 되는 것 · ' + n.basis + ' ' + n.age + '세', n.w.from, same.map(function (x) { return x.name + (x.male ? ' (남성)' : ''); })); }
      else card(box, y + '년생', '표에 있는 나이는 모두 지났어요', []);
      $('ag-soon').innerHTML = r.soon.map(line).join(''); $('ag-soon-t').hidden = !r.soon.length;
      $('ag-done').innerHTML = r.done.filter(function (x) { return x.key !== 'chok' || x.w.state !== 'over' || T.y - y < 20; }).map(line).join(''); $('ag-done-t').hidden = !r.done.length;
      out.hidden = false;
    });
  }

  f = $('ag-gen');
  if (f) {
    el = f.elements; box = $('ag-out');
    if (stale) { $('ag-rows').innerHTML = gensTable(Y); $('ag-mz').textContent = ageSpan(1980, 2009, Y); }
    years(el.y); f.reset();
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    f.addEventListener('change', function () {
      var y = +el.y.value; if (!y) { box.hidden = true; return; }
      var g = pick(GENS, y), p = pick(PEW, y);
      card(box, y + '년생은', g ? g.n : '베이비붐 세대보다 앞이에요', [g ? span(g) + (g.k === 'm' || g.k === 'z' ? ' · MZ세대에 들어가요' : '') : '', T.y >= y ? T.y + '년 생일이 지나면 만 ' + (T.y - y) + '세' : '',
        p && (!g || p.n !== g.n) ? '미국 Pew Research 구분으로는 ' + p.n + '예요' : '']);
    });
  }
})(typeof window === 'object' ? window : globalThis);
