/* 생일첩 — 임신 주수 계산기(/pregnancy/) · 축하 카드(/card/) 화면 (2026-12-13)
 * 모든 계산과 그리기는 브라우저 안에서만. 아무것도 보내지 않는다.
 * 임신 주수에 넣은 날짜는 이 기기 localStorage(saengil.preg.v1)에만 둔다. 결과 링크는 날짜를 # 뒤에만 싣는다(서버로 가지 않는다). (2026-12-26) */
(function () {
  'use strict';
  var DAY = 864e5, WD = ['일', '월', '화', '수', '목', '금', '토'];
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function utc(y, m, d) { return Date.UTC(y, m - 1, d); }
  function obj(t) { var x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay(), t: t }; }
  function today() { var n = new Date(); return obj(utc(n.getFullYear(), n.getMonth() + 1, n.getDate())); }
  function fmt(o) { return o.y + '년 ' + o.m + '월 ' + o.d + '일 (' + WD[o.w] + ')'; }
  function num(n) { return n.toLocaleString('ko-KR'); }
  function fact(label, big, sub, hi) { return '<div class="fact' + (hi ? ' hi' : '') + '"><small>' + label + '</small><b>' + big + '</b><i>' + (sub || '') + '</i></div>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 임신 주수 ---------- */
  var pf = document.getElementById('preg-form');
  if (pf) {
    var D = JSON.parse(document.getElementById('preg-data').textContent);
    var out = document.getElementById('preg-out'), T0 = today();
    var dateIn = pf.querySelector('[name=date]');
    var iso = function (o) { return o.y + '-' + String(o.m).padStart(2, '0') + '-' + String(o.d).padStart(2, '0'); };
    var PKEY = 'saengil.preg.v1';
    /* 저장값·링크값 검사 — { m: 'lmp' | 'due', d: 'YYYY-MM-DD', c: 주기 }, 어긋나면 null */
    var clean = function (x) {
      if (!x || (x.m !== 'lmp' && x.m !== 'due')) return null;
      var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(x.d || '');
      if (!p || iso(obj(utc(+p[1], +p[2], +p[3]))) !== x.d || x.d < dateIn.min || x.d > dateIn.max) return null;
      return { m: x.m, d: x.d, c: Math.min(45, Math.max(21, Math.round(+x.c) || 28)) };
    };
    var load = function () { try { return clean(JSON.parse(localStorage.getItem(PKEY) || 'null')); } catch (e) { return null; } };
    var save = function (x) { try { localStorage.setItem(PKEY, JSON.stringify(x)); return true; } catch (e) { return false; } };
    var forget = function () { try { localStorage.removeItem(PKEY); } catch (e) { /* 무시 */ } };
    var toHash = function (x) { return '#' + x.m + '=' + x.d + (x.m === 'lmp' ? '&c=' + x.c : ''); };
    var fromHash = function (s) { var p = /^(lmp|due)=(\d{4}-\d{2}-\d{2})(?:&c=(\d{2}))?$/.exec(s || ''); return p ? clean({ m: p[1], d: p[2], c: p[3] }) : null; };
    var linkState = function () { try { return (history.state && history.state.preg) || ''; } catch (e) { return ''; } };
    var dropLink = function () { try { if (linkState()) history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* 무시 */ } };
    var setMode = function (m) {
      var due = m === 'due';
      pf.mode.value = m;
      document.getElementById('preg-lbl').textContent = due ? '출산 예정일' : '마지막 생리 시작일';
      document.getElementById('preg-cyc').hidden = due;
      dateIn.value = iso(obj(T0.t + (due ? 238 : -42) * DAY));
    };
    var fill = function (x) { setMode(x.m); dateIn.value = x.d; pf.cycle.value = x.c; };
    setMode('lmp');
    pf.mode.addEventListener('change', function () { setMode(pf.mode.value); });
    var ddiOf = function (o) {
      var k = D.ip[o.y], before = k && (o.m < k[0] || (o.m === k[0] && o.d < k[1]));
      var y = before ? o.y - 1 : o.y, i = ((y - 4) % 12 + 12) % 12;
      return { slug: D.d[i][0], name: D.d[i][1], near: !!(k && o.m === k[0] && Math.abs(o.d - k[1]) <= 3), ip: k };
    };
    var zodiacOf = function (o) {
      var z = D.z, cur = z[z.length - 1];   /* 염소자리(12/22~1/19)가 해를 넘긴다 */
      for (var i = 0; i < z.length; i++) if (o.m > z[i][2] || (o.m === z[i][2] && o.d >= z[i][3])) cur = z[i];   /* z 는 1월(물병)부터 시작일 순 */
      return cur;
    };
    /* 산전 검사·접종 시기 — 질병관리청 국가건강정보포털 '정상임신관리'(tools/baby.mjs KDCA). [이름, 시작 주, 끝 주] (2026-12-26) */
    var CHECK = [['목덜미투명대 검사', 11, 14], ['정밀 초음파', 20, 22], ['임신당뇨병 검사', 24, 28], ['백일해(Tdap) 접종', 27, 36]];
    var md = function (o) { return o.m + '월\u00a0' + o.d + '일'; };
    /* 휴대폰 달력 파일 — 이 기기에서 만들어 내려받는다. 앞으로 올 날짜만 담는다 */
    var calItems = function (lmp) {
      var t = today().t;
      return CHECK.map(function (k) { return [k[0] + ' 시기 (' + k[1] + '~' + k[2] + '주)', lmp + k[1] * 7 * DAY]; })
        .concat([['만삭 시작 (37주)', lmp + 259 * DAY], ['출산 예정일', lmp + 280 * DAY]]).filter(function (k) { return k[1] >= t; });
    };
    var fold = function (l) {   /* 한 줄은 75바이트까지(RFC 5545) */
      var s = '', n = 0;
      Array.from(l).forEach(function (ch) { var c = ch.codePointAt(0), w = c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; if (n + w > 73) { s += '\r\n '; n = 1; } s += ch; n += w; });
      return s;
    };
    var icsFile = function (list) {
      var day = function (t) { return iso(obj(t)).replace(/-/g, ''); }, stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
      var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//saengil.sajucheop.com//pregnancy//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
      list.forEach(function (k, i) {
        L.push('BEGIN:VEVENT', 'UID:' + day(k[1]) + '-preg' + i + '@saengil.sajucheop.com', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + day(k[1]), 'DTEND;VALUE=DATE:' + day(k[1] + DAY),
          'SUMMARY:' + k[0], 'DESCRIPTION:계산한 날짜예요. 병원에서 잡아 준 날이 있으면 그날을 따르세요.', 'TRANSP:TRANSPARENT',
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + k[0], 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
      });
      return L.concat('END:VCALENDAR').map(fold).join('\r\n') + '\r\n';
    };
    var shown = null, shownLmp = 0;
    /* from: 'form'(직접 넣음 — 기기에 저장) · 'saved'(저장해 둔 날짜) · 'link'(받은 링크 — 저장하지 않음) */
    var show = function (from) {
      var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIn.value || '');
      if (!p) { out.innerHTML = '<p class="callout">날짜를 다시 확인해 주세요.</p>'; out.hidden = false; return; }
      var base = utc(+p[1], +p[2], +p[3]), cyc = Math.min(45, Math.max(21, Math.round(+pf.cycle.value) || 28));
      var lmp = pf.mode.value === 'due' ? base - 280 * DAY : base + (cyc - 28) * DAY;   /* 주기를 반영해 옮긴 생리 시작일 */
      var due = obj(lmp + 280 * DAY), T = today();
      var days = Math.round((T.t - lmp) / DAY), left = Math.round((due.t - T.t) / DAY);
      var w = Math.floor(days / 7), dd = days - w * 7;
      var month = days < 0 ? 0 : Math.min(10, Math.floor(days / 28) + 1);
      var stage = days < 0 ? '' : w < 14 ? '임신 초기' : w < 28 ? '임신 중기' : w < 37 ? '임신 후기' : w < 42 ? '만삭' : '';
      var ok = days >= 0 && w < 42, cur = { m: pf.mode.value, d: dateIn.value, c: cyc };
      if (from === 'saved' && !ok) { forget(); setMode('lmp'); out.hidden = true; return; }   /* 예정일이 2주 넘게 지난 날짜는 다시 보여 주지 않는다 */
      shown = cur; shownLmp = lmp;
      var kept = ok && (from === 'saved' || (from === 'form' && load() && save(cur)));   /* 저절로 저장하지 않는다 — '기억하기'를 누른 사람만 이어서 고친다 */
      var dz = ddiOf(due), zz = zodiacOf(due);
      var lead;
      if (days < 0) lead = '넣은 날짜가 오늘보다 뒤예요. 마지막 생리 시작일은 지난 날짜로 넣어 주세요.';
      else if (w >= 42) lead = '출산 예정일이 ' + num(-left) + '일 지났어요. 날짜를 다시 확인해 주세요.';
      else lead = '오늘은 <b>임신 ' + w + '주 ' + dd + '일</b>' + (stage ? '(' + stage + ', ' + month + '개월)' : '') + '이에요. 출산 예정일은 <b>' + fmt(due) + '</b>, ' + (left > 0 ? '<b>' + num(left) + '일</b> 남았어요.' : left === 0 ? '<b>오늘</b>이에요.' : num(-left) + '일 지났어요.');
      var pct = Math.max(0, Math.min(100, days / 280 * 100));
      var ms = [[12, '초기 끝 무렵'], [20, '절반'], [28, '후기 시작'], [37, '만삭 시작'], [40, '출산 예정일']].map(function (x) {
        var o = obj(lmp + x[0] * 7 * DAY), past = o.t < T.t;
        return '<tr' + (past ? ' class="past"' : '') + '><td>' + x[0] + '주 0일</td><td>' + x[1] + '</td><td>' + fmt(o) + '</td></tr>';
      }).join('');
      var chk = CHECK.map(function (k) {
        var a = obj(lmp + k[1] * 7 * DAY), z = obj(lmp + k[2] * 7 * DAY);
        return '<tr' + (z.t < T.t ? ' class="past"' : '') + '><td>' + k[0] + (a.t <= T.t && z.t >= T.t ? ' <b>지금</b>' : '') + '</td><td>' + k[1] + '~' + k[2] + '주</td><td>' + (a.y !== T.y ? a.y + '년\u00a0' : '') + md(a) + ' ~ ' + (z.y !== a.y ? z.y + '년\u00a0' : '') + md(z) + '</td></tr>';
      }).join('');
      out.innerHTML = '<p class="lead">' + lead + '</p>' +
        (days >= 0 && w < 42 ? '<div class="bar" role="img" aria-label="280일 중 ' + days + '일"><span style="width:' + pct + '%"></span></div>' : '') +
        (ok ? '<div class="preg-keep"><button type="button" class="card-share preg-share">결과 링크 보내기</button>' +
          (kept ? '<button type="button" class="preg-del">지우기</button>' : from === 'form' ? '<button type="button" class="preg-save">이 기기에 기억하기</button>' : from === 'link' && load() ? '<button type="button" class="preg-mine">내 날짜 보기</button>' : '') +
          '<p class="note">' + (kept ? '넣은 날짜는 이 기기에만 저장돼요.' : from === 'link' ? '받은 링크로 연 결과예요. 이 기기에는 저장하지 않았어요.' : '기억해 두면 다음에 열 때 오늘 몇 주인지 바로 보여요.') + '</p></div>' : '') +
        '<div class="facts">' +
        fact('오늘 주수', days >= 0 ? w + '주 ' + dd + '일' : '-', stage || '', true) +
        fact('출산 예정일', due.m + '월 ' + due.d + '일', due.y + '년 · ' + WD[due.w] + '요일') +
        fact('남은 날', left > 0 ? 'D-' + num(left) : left === 0 ? 'D-day' : num(-left) + '일 지남', '280일 기준') +
        fact('임신 개월', month ? month + '개월' : '-', '4주를 한 달로') +
        fact('아기 띠', '<a href="/ddi/' + dz.slug + '/">' + dz.name + '</a>', dz.near ? '입춘 무렵 — 태어난 날로 바뀔 수 있어요' : '예정일에 태어나면') +
        fact('아기 별자리', '<a href="/zodiac/' + zz[0] + '/">' + zz[1] + '</a>', '예정일 기준') +
        '</div>' +
        '<div class="tw"><table><thead><tr><th>주수</th><th>시기</th><th>날짜</th></tr></thead><tbody>' + ms + '</tbody></table></div>' +
        (ok ? '<div class="tw"><table><thead><tr><th>검사·접종</th><th>시기</th><th>내 날짜</th></tr></thead><tbody>' + chk + '</tbody></table></div>' +
          (calItems(lmp).length ? '<div class="preg-keep preg-cal"><button type="button" class="card-share preg-ics">휴대폰 달력에 넣기</button><p class="note">앞으로 올 검사 시기와 예정일을 달력 파일로 받아요. 검사 날짜는 병원마다 조금씩 달라요.</p></div>' : '') : '') +
        '<p class="note">참고용 계산이에요. 병원에서 받은 예정일이 있으면 "출산 예정일로 계산"을 골라 넣으세요.</p>';
      pf.parentNode.insertBefore(out, from === 'form' ? pf.nextSibling : pf);   /* 다시 온 사람·링크로 온 사람에게는 결과가 칸보다 위에 */
      out.hidden = false;
      if (from !== 'form') return;
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      ev('preg_calc', { mode: pf.mode.value });   /* 주수는 날짜를 짐작하게 하니 보내지 않는다 */
    };
    pf.addEventListener('submit', function (e) { e.preventDefault(); dropLink(); show('form'); });

    var shareLink = function (btn) {
      if (!shown) return;
      var url = location.origin + location.pathname + toHash(shown);   /* 화면에 나온 결과의 값 — 칸을 나중에 바꿨어도 결과와 링크가 같다 */
      var say = function (t) { btn.textContent = t; setTimeout(function () { btn.textContent = '결과 링크 보내기'; }, 2000); };
      var copy = function () {
        var hand = function () {   /* 복사도 막힌 브라우저 — 길게 눌러 복사하게 주소를 보여 준다 */
          var box = btn.parentNode, i = box.querySelector('input');
          if (!i) { i = document.createElement('input'); i.type = 'text'; i.readOnly = true; i.setAttribute('aria-label', '결과 링크'); box.appendChild(i); }
          i.value = url; i.focus(); i.select();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { say('링크 복사했어요 ✓'); }, hand);
        else hand();
      };
      if (navigator.share) navigator.share({ title: '임신 주수 계산 결과', url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
      else copy();
    };
    out.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('preg-share')) shareLink(b);
      else if (b.classList.contains('preg-ics')) {
        var list = calItems(shownLmp), a = document.createElement('a'), say = b.parentNode.querySelector('.note');
        a.href = URL.createObjectURL(new Blob([icsFile(list)], { type: 'text/calendar;charset=utf-8' })); a.download = 'pregnancy.ics';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        say.setAttribute('role', 'status'); say.textContent = '일정 ' + list.length + '개를 담은 파일을 받았어요. 파일을 열면 달력에 추가돼요.';
        ev('cal_add', { kind: 'preg' });   /* 개수·날짜는 주수를 짐작하게 하니 보내지 않는다 */
      }
      else if (b.classList.contains('preg-save')) { if (!shown) return; var okSave = save(shown), n = b.parentNode.querySelector('.note'); if (okSave) { b.className = 'preg-del'; b.textContent = '지우기'; } else b.remove(); n.setAttribute('role', 'status'); n.textContent = okSave ? '기억했어요. 날짜는 이 기기에만 저장돼요.' : '이 브라우저에는 날짜를 저장할 수 없어요.'; }
      else if (b.classList.contains('preg-del')) { forget(); setMode('lmp'); pf.cycle.value = 28; out.innerHTML = '<p class="note" role="status">저장한 날짜를 지웠어요.</p>'; }
      else if (b.classList.contains('preg-mine')) { var o = load(); if (o) { dropLink(); fill(o); show('saved'); } }
    });

    /* 처음 열 때 — 받은 링크가 먼저, 없으면 저장해 둔 날짜. 열어 둔 채 다른 링크를 열어도 바뀐다(__pregOpen, <head> 스크립트가 부른다) */
    var openLink = function (s) { var o = fromHash(s); if (o) { fill(o); show('link'); } else dropLink(); return !!o; };
    window.__pregOpen = openLink;
    if (!openLink(window.__preg || linkState())) { var mine = load(); if (mine) { fill(mine); show('saved'); } }
  }

  /* ---------- 축하 카드 ---------- */
  var cf = document.getElementById('card-form');
  if (cf) {
    var cout = document.getElementById('card-out');
    var KIND = { hwan: ['환갑', 60], chil: ['칠순', 69], pal: ['팔순', 79], gu: ['구순', 89], bday: ['생신', 0] };
    var DDI = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
    var STEM = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'], BR = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
    var THEME = {
      red: { bg: ['#8E2A22', '#5E1814'], ink: '#FFF6E6', sub: '#F2D3A2', line: '#E3B76C' },
      navy: { bg: ['#23305A', '#141B36'], ink: '#FFFFFF', sub: '#C9D3F2', line: '#E3C27A' },
      ivory: { bg: ['#FBF6EC', '#EFE3CC'], ink: '#3A2A1E', sub: '#8A6A43', line: '#B8382D' }
    };
    var ny = new Date().getFullYear(), yo = cf.y.innerHTML;
    for (var y = ny; y >= 1920; y--) yo += '<option value="' + y + '">' + y + '년생</option>';
    cf.y.innerHTML = yo;
    /* 잔치를 고르면 올해 그 잔치를 맞는 해를 미리 골라 둔다 */
    var syncYear = function () { var k = KIND[cf.kind.value]; if (k[1]) cf.y.value = String(ny - k[1]); };
    cf.kind.addEventListener('change', syncYear);
    var q = /[?&]y=(\d{4})/.exec(location.search), qk = /[?&]k=(hwan|chil|pal|gu|bday)/.exec(location.search);
    if (qk) cf.kind.value = qk[1];
    if (q) cf.y.value = q[1]; else syncYear();
    var ex = document.getElementById('card-ex');
    if (ex) ex.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cf.msg.value = b.textContent.slice(0, 40); cf.scrollIntoView({ behavior: 'smooth' }); } });

    var wrap = function (x, text, maxW) {   /* 한 줄이 넘치면 글자 단위로 나눈다(한글은 띄어쓰기 우선) */
      var words = text.split(' '), lines = [], cur = '';
      words.forEach(function (wd) {
        var t = cur ? cur + ' ' + wd : wd;
        if (x.measureText(t).width <= maxW) { cur = t; return; }
        if (cur) lines.push(cur);
        cur = wd;
        while (x.measureText(cur).width > maxW) { var i = cur.length; while (i > 1 && x.measureText(cur.slice(0, i)).width > maxW) i--; lines.push(cur.slice(0, i)); cur = cur.slice(i); }
      });
      if (cur) lines.push(cur);
      return lines;
    };
    var draw = function () {
      var S = 1080, c = document.createElement('canvas'); c.width = c.height = S;
      var x = c.getContext('2d'), th = THEME[cf.theme.value] || THEME.red;
      var k = KIND[cf.kind.value], to = cf.to.value.trim() || '어머니', by = +cf.y.value || 0;
      var g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]);
      x.fillStyle = g; x.fillRect(0, 0, S, S);
      x.strokeStyle = th.line; x.lineWidth = 4; x.strokeRect(46, 46, S - 92, S - 92);
      x.lineWidth = 1.5; x.strokeRect(62, 62, S - 124, S - 124);
      /* 모서리 꽃잎 */
      [[62, 62], [S - 62, 62], [62, S - 62], [S - 62, S - 62]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 14, 0, Math.PI * 2); x.fillStyle = th.line; x.fill(); });
      x.textAlign = 'center'; x.textBaseline = 'middle';
      var serif = '"Noto Serif KR", "Nanum Myeongjo", serif', sans = '"Noto Sans KR", sans-serif';
      var head = k[1] ? k[0] : '생신';
      x.fillStyle = th.sub; x.font = '600 40px ' + sans;
      x.fillText(by && k[1] ? (by + k[1]) + '년 · ' + by + '년생 ' + DDI[((by - 4) % 12 + 12) % 12] + '띠' : '축하합니다', S / 2, 190);
      x.fillStyle = th.ink; x.font = '700 76px ' + serif;
      x.fillText(to + '의', S / 2, 330);
      x.font = '700 190px ' + serif; x.fillText(head, S / 2, 500);
      x.font = '700 76px ' + serif; x.fillText('축하드립니다', S / 2, 670);
      if (by) { x.fillStyle = th.sub; x.font = '500 34px ' + sans; x.fillText(STEM[((by - 4) % 10 + 10) % 10] + BR[((by - 4) % 12 + 12) % 12] + '년생', S / 2, 752); }
      x.fillStyle = th.ink; x.font = '500 40px ' + sans;
      wrap(x, cf.msg.value.trim(), S - 260).slice(0, 2).forEach(function (l, i) { x.fillText(l, S / 2, 842 + i * 56); });
      x.fillStyle = th.sub; x.font = '600 36px ' + sans; x.fillText(cf.from.value.trim(), S / 2, 966);
      x.globalAlpha = 0.55; x.font = '400 22px ' + sans; x.fillText('saengil.sajucheop.com', S / 2, S - 26); x.globalAlpha = 1;
      return c;
    };
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var go = function () {
        var c = draw(), url = c.toDataURL('image/png'), name = (KIND[cf.kind.value][0]) + '-축하카드.png';
        cout.innerHTML = '<img class="card-img" src="' + url + '" alt="' + esc(cf.to.value) + ' ' + KIND[cf.kind.value][0] + ' 축하 카드">' +
          '<div class="card-btns"><a class="card-dl" href="' + url + '" download="' + name + '">이미지 저장</a><button type="button" class="card-share">보내기</button></div>' +
          '<p class="note">저장이 안 되면 카드 그림을 길게 눌러 "이미지 저장"을 고르세요.</p>';
        cout.hidden = false;
        cout.scrollIntoView({ block: 'start', behavior: 'smooth' });
        ev('card_make', { kind: cf.kind.value, theme: cf.theme.value });
        cout.querySelector('.card-dl').addEventListener('click', function () { ev('card_save', { kind: cf.kind.value }); });
        cout.querySelector('.card-share').addEventListener('click', function () {
          c.toBlob(function (b) {
            var file = b && window.File ? new File([b], name, { type: 'image/png' }) : null;
            if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
              navigator.share({ files: [file], title: KIND[cf.kind.value][0] + ' 축하 카드' }).then(function () { ev('card_share', { kind: cf.kind.value }); }).catch(function () { /* 닫음 */ });
            } else if (navigator.share) {
              navigator.share({ title: '축하 카드 만들기', url: location.origin + '/card/?utm_source=share' }).catch(function () { /* 닫음 */ });
            } else {
              window.alert('이 브라우저는 바로 보내기를 지원하지 않아요. 카드 그림을 저장한 뒤 카톡에서 보내 주세요.');
            }
          }, 'image/png');
        });
      };
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 76px "Noto Serif KR"', '의축하드립니다' + KIND[cf.kind.value][0] + (cf.to.value || '어머니')), document.fonts.load('500 40px "Noto Sans KR"', cf.msg.value || '건강'), document.fonts.load('600 36px "Noto Sans KR"', '년생띠축하합니다' + cf.from.value)]).then(go, go);
      else go();
    });
  }
})();
