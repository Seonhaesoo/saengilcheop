/* 생일첩 — 임신 주수 계산기(/pregnancy/) · 축하 카드(/card/) 화면 (2026-12-13)
 * 모든 계산과 그리기는 브라우저 안에서만. 아무것도 보내거나 저장하지 않는다. */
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
    dateIn.value = iso(obj(T0.t - 42 * DAY));
    pf.mode.addEventListener('change', function () {
      var due = pf.mode.value === 'due';
      document.getElementById('preg-lbl').textContent = due ? '출산 예정일' : '마지막 생리 시작일';
      document.getElementById('preg-cyc').hidden = due;
      dateIn.value = iso(obj(T0.t + (due ? 238 : -42) * DAY));
    });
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
    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIn.value || '');
      if (!p) { out.innerHTML = '<p class="callout">날짜를 다시 확인해 주세요.</p>'; out.hidden = false; return; }
      var base = utc(+p[1], +p[2], +p[3]), cyc = Math.min(45, Math.max(21, +pf.cycle.value || 28));
      var lmp = pf.mode.value === 'due' ? base - 280 * DAY : base + (cyc - 28) * DAY;   /* 주기를 반영해 옮긴 생리 시작일 */
      var due = obj(lmp + 280 * DAY), T = today();
      var days = Math.round((T.t - lmp) / DAY), left = Math.round((due.t - T.t) / DAY);
      var w = Math.floor(days / 7), dd = days - w * 7;
      var month = days < 0 ? 0 : Math.min(10, Math.floor(days / 28) + 1);
      var stage = days < 0 ? '' : w < 14 ? '임신 초기' : w < 28 ? '임신 중기' : w < 37 ? '임신 후기' : w < 42 ? '만삭' : '';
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
      out.innerHTML = '<p class="lead">' + lead + '</p>' +
        (days >= 0 && w < 42 ? '<div class="bar" role="img" aria-label="280일 중 ' + days + '일"><span style="width:' + pct + '%"></span></div>' : '') +
        '<div class="facts">' +
        fact('오늘 주수', days >= 0 ? w + '주 ' + dd + '일' : '-', stage || '', true) +
        fact('출산 예정일', due.m + '월 ' + due.d + '일', due.y + '년 · ' + WD[due.w] + '요일') +
        fact('남은 날', left > 0 ? 'D-' + num(left) : left === 0 ? 'D-day' : num(-left) + '일 지남', '280일 기준') +
        fact('임신 개월', month ? month + '개월' : '-', '4주를 한 달로') +
        fact('아기 띠', '<a href="/ddi/' + dz.slug + '/">' + dz.name + '</a>', dz.near ? '입춘 무렵 — 태어난 날로 바뀔 수 있어요' : '예정일에 태어나면') +
        fact('아기 별자리', '<a href="/zodiac/' + zz[0] + '/">' + zz[1] + '</a>', '예정일 기준') +
        '</div>' +
        '<div class="tw"><table><thead><tr><th>주수</th><th>시기</th><th>날짜</th></tr></thead><tbody>' + ms + '</tbody></table></div>' +
        '<p class="note">참고용 계산이에요. 병원에서 받은 예정일이 있으면 "출산 예정일로 계산"을 골라 넣으세요.</p>';
      out.hidden = false;
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      ev('preg_calc', { mode: pf.mode.value, week: w });
    });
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
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 76px "Noto Serif KR"', '축하칠순'), document.fonts.load('500 40px "Noto Sans KR"', '건강')]).then(go, go);
      else go();
    });
  }
})();
