/* 생일첩 /today/ 오늘 무슨 날 · /week/ 몇 주차 (2026-12-28)
 * 위쪽 T 는 셈만 한다. 빌드(tools/today.mjs)와 시험(tools/test-today.mjs)도 같이 쓴다. 음력은 js/lunar.js, 공휴일·절기는 빌드가 쪽 안 #td-data 에 넣어 준다.
 * 고른 날짜는 저장하지도 보내지도 않는다. */
(function (root) {
  'use strict';
  var DAY = 864e5, WD = ['일', '월', '화', '수', '목', '금', '토'], NTH = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째'];
  var ST = '갑을병정무기경신임계', BR = '자축인묘진사오미신유술해', STH = '甲乙丙丁戊己庚辛壬癸', BRH = '子丑寅卯辰巳午未申酉戌亥';
  var KIND = { h: '공휴일', t: '절기', g: '정부 기념일', l: '법으로 정한 날', f: '세시 풍속', c: '챙기는 날' };
  /* 각종 기념일 등에 관한 규정 [별표 1] (2026. 11. 26. 대통령령 제36862호, 국가법령정보센터에서 2026-12-28 확인) 59개 가운데 공휴일인 노동절·어린이날·현충일을 뺀 56개.
   * [달, 날, 이름] 또는 [달, [몇째(-1 은 마지막), 요일], 이름] */
  var GOV = [
    [2, 28, '2·28민주운동 기념일'], [3, 3, '납세자의 날'], [3, 8, '3·8민주의거 기념일'], [3, 15, '3·15의거 기념일'], [3, [3, 3], '상공의 날'], [3, [4, 5], '서해수호의 날'],
    [4, 3, '4·3희생자 추념일'], [4, [1, 5], '예비군의 날'], [4, 5, '식목일'], [4, 7, '보건의 날'], [4, 11, '대한민국 임시정부 수립 기념일'], [4, 19, '4·19혁명 기념일'], [4, 20, '장애인의 날'], [4, 21, '과학의 날'], [4, 22, '정보통신의 날'], [4, 25, '법의 날'], [4, 28, '충무공 이순신 탄신일'], [4, [4, 5], '순직의무군경의 날'],
    [5, 8, '어버이날'], [5, 11, '동학농민혁명 기념일'], [5, 15, '스승의 날'], [5, 15, '세종대왕 나신 날'], [5, 18, '5·18민주화운동 기념일'], [5, 21, '부부의 날'], [5, [3, 1], '성년의 날'], [5, 27, '우주항공의 날'], [5, 31, '바다의 날'],
    [6, 1, '의병의 날'], [6, 5, '환경의 날'], [6, 10, '6·10민주항쟁 기념일'], [6, 10, '6·10만세운동 기념일'], [6, 25, '6·25전쟁일'], [6, 28, '철도의 날'], [7, [2, 3], '정보보호의 날'], [7, 14, '북한이탈주민의 날'], [9, 7, '푸른 하늘의 날'],
    [10, 1, '국군의 날'], [10, 2, '노인의 날'], [10, 5, '세계 한인의 날'], [10, 8, '재향군인의 날'], [10, 15, '스포츠의 날'], [10, 16, '부마민주항쟁 기념일'], [10, [3, 6], '문화의 날'], [10, 21, '경찰의 날'], [10, 23, '재생에너지의 날'], [10, 24, '국제연합일'], [10, 28, '교정의 날'], [10, 29, '지방자치 및 균형발전의 날'], [10, [-1, 2], '금융의 날'],
    [11, 3, '학생독립운동 기념일'], [11, 11, '농업인의 날'], [11, 17, '순국선열의 날'], [12, 3, '12·3국민주권의 날'], [12, 3, '소비자의 날'], [12, 5, '무역의 날'], [12, 27, '원자력 안전 및 진흥의 날']
  ];
  /* 개별 법령에 날짜가 적힌 날 — 끝에 적은 법령을 국가법령정보센터에서 하나씩 열어 확인(2026-12-28) */
  var LAW = [
    [2, 3, '한국수어의 날'],              /* 한국수화언어법 제17조 */
    [2, 10, '문화유산 방재의 날'],         /* 문화유산의 보존 및 활용에 관한 법률 제85조 */
    [2, 0, '희귀질환 극복의 날'],          /* 희귀질환관리법 제4조 — 2월 마지막 날 */
    [3, 8, '여성의 날'],                  /* 양성평등기본법 제38조 */
    [3, 11, '흙의 날'],                   /* 친환경농어업법 제5조의2 */
    [3, 19, '의용소방대의 날'],            /* 의용소방대법 제2조의2 */
    [3, 21, '암 예방의 날'],              /* 암관리법 제4조 */
    [3, 24, '결핵예방의 날'],             /* 결핵예방법 제4조 */
    [4, 1, '수산인의 날'],                /* 수산업·어촌 발전 기본법 제5조 */
    [4, 12, '도서관의 날'],               /* 도서관법 제42조 */
    [4, 16, '국민안전의 날'],             /* 재난 및 안전관리 기본법 제66조의7 */
    [4, 22, '새마을의 날'],               /* 새마을운동조직 육성법 제8조의2 */
    [5, 10, '바다식목일'],                /* 수산자원관리법 제3조의2 */
    [5, 10, '한부모가족의 날'],            /* 한부모가족지원법 제5조의4 */
    [5, 11, '입양의 날'],                 /* 국내입양에 관한 특별법 제8조 */
    [5, 14, '식품안전의 날'],             /* 식품안전기본법 제5조의2 */
    [5, 15, '가정의 날'],                 /* 건강가정기본법 제12조 */
    [5, 19, '발명의 날'],                 /* 발명진흥법 제5조 */
    [5, 20, '세계인의 날'],               /* 재한외국인 처우 기본법 제19조 */
    [5, 25, '방재의 날'],                 /* 재난 및 안전관리 기본법 시행령 제73조의6 */
    [5, 25, '실종아동의 날'],             /* 실종아동법 제3조의2 */
    [5, 25, '차의 날'],                   /* 차산업법 제19조의2 */
    [6, 9, '구강보건의 날'],              /* 구강보건법 제4조의2 */
    [6, 22, '장애인학대 예방의 날'],       /* 장애인복지법 제59조의20 */
    [7, 1, '사회적기업의 날'],            /* 사회적기업 육성법 제16조의2 */
    [7, [1, 6], '협동조합의 날'],          /* 협동조합 기본법 제12조 */
    [8, 8, '섬의 날'],                    /* 섬 발전 촉진법 제2조의2 */
    [8, 14, '일본군위안부 피해자 기림의 날'], /* 위안부피해자법 제11조의2 */
    [9, 1, '통계의 날'],                  /* 통계법 제4조의2 */
    [9, 4, '태권도의 날'],                /* 태권도법 제7조 */
    [9, 7, '사회복지의 날'],              /* 사회복지사업법 제15조의2 */
    [9, 7, '곤충의 날'],                  /* 곤충산업법 제7조의2 */
    [9, 10, '자살예방의 날'],             /* 자살예방법 제16조 */
    [9, 10, '해양경찰의 날'],             /* 해양경찰법 제4조 */
    [9, [3, 6], '청년의 날'],             /* 청년기본법 시행령 제2조 */
    [9, 21, '치매극복의 날'],             /* 치매관리법 제5조 */
    [10, 4, '동물보호의 날'],             /* 동물보호법 제4조의2 */
    [10, 10, '임산부의 날'],              /* 모자보건법 제3조의2 */
    [11, 4, '한글 점자의 날'],            /* 점자법 제15조 */
    [11, 5, '바둑의 날'],                 /* 바둑 진흥법 제7조 */
    [11, 9, '소방의 날'],                 /* 소방기본법 제7조 */
    [11, 19, '아동학대예방의 날'],         /* 아동복지법 제23조 */
    [11, 22, '김치의 날'],                /* 김치산업 진흥법 제20조의2 */
    [11, 25, '국제개발협력의 날'],         /* 국제개발협력기본법 제18조의2 */
    [12, 5, '자원봉사자의 날'],            /* 자원봉사활동 기본법 제13조 */
    [12, 9, '국가유산의 날'],             /* 국가유산기본법 제34조 */
    [12, 29, '항공안전의 날']             /* 항공안전법 제6조의2 */
  ];
  var M14 = [[1, '다이어리데이', '새해 다이어리를 선물하는 날'], [2, '밸런타인데이', '초콜릿을 주고받는 날'], [3, '화이트데이', '사탕으로 답하는 날'], [4, '블랙데이', '혼자인 사람끼리 짜장면 먹는 날'], [5, '로즈데이', '장미를 선물하는 날'], [6, '키스데이', '입맞춤하는 날'], [7, '실버데이', '은반지·은목걸이를 나누는 날'], [8, '그린데이', '숲길을 같이 걷는 날'], [9, '포토데이', '둘이 사진 찍는 날'], [10, '와인데이', '와인 한잔하는 날'], [11, '무비데이', '영화 보는 날'], [12, '허그데이', '꼭 안아 주는 날']];
  var FUN = [[3, 3, '삼겹살데이'], [4, 1, '만우절'], [10, 25, '독도의 날'], [10, 31, '핼러윈'], [11, 11, '빼빼로데이·가래떡데이'], [12, 24, '크리스마스이브']].concat(M14.map(function (x) { return [x[0], 14, x[1]]; }));

  function date(y, m, d) { return from(Date.UTC(y, m - 1, d)); }
  function from(t) { var x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay() }; }
  function utc(o) { return Date.UTC(o.y, o.m - 1, o.d); }
  function add(o, n) { return from(utc(o) + n * DAY); }
  function diff(a, b) { return Math.round((utc(b) - utc(a)) / DAY); }
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function parse(s) { var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); if (!p) return null; var o = date(+p[1], +p[2], +p[3]); return o.m === +p[2] && o.y >= 1900 && o.y <= 2049 ? o : null; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function nthDay(y, m, n, w) { var last = dim(y, m); if (n < 0) return last - mod(date(y, m, last).w - w, 7); return 1 + mod(w - date(y, m, 1).w, 7) + (n - 1) * 7; }

  /* ---------- 간지 ---------- */
  function g60(i) { var s = i % 10, b = i % 12; return { i: i, kor: ST.charAt(s) + BR.charAt(b), han: STH.charAt(s) + BRH.charAt(b) }; }
  function dayGanji(o) { return g60(mod(utc(o) / DAY + 17, 60)); }   /* 1970-01-01 은 신사(17) */
  function mix(s, b) { for (var i = s; i < 60; i += 10) if (i % 12 === b) return g60(i); }
  /* 해는 입춘, 달은 절(소한·입춘·경칩 …)이 드는 날부터 바뀐다. t: 그해 절기 [달, 날, 이름, 시각, 절이면 1] */
  function yearMonthGanji(o, t) {
    var ip = t.filter(function (x) { return x[2] === '입춘'; })[0], je = t.filter(function (x) { return x[0] === o.m && x[4]; })[0];
    var y = o.m > ip[0] || (o.m === ip[0] && o.d >= ip[1]) ? o.y : o.y - 1, b = (o.d >= je[1] ? o.m : o.m - 1) % 12, ys = mod(y - 4, 10);
    return { y: g60(mod(y - 4, 60)), m: mix((ys % 5 * 2 + 2 + mod(b - 2, 12)) % 10, b) };
  }

  /* ---------- 주차 (ISO 8601: 월요일 시작, 목요일이 든 해·달의 주) ---------- */
  function weekOf(o) {
    var mon = add(o, -mod(o.w - 1, 7)), th = add(mon, 3), first = date(o.y, 1, 1);
    return { y: th.y, w: Math.floor(diff(date(th.y, 1, 1), th) / 7) + 1, from: mon, to: add(mon, 6), my: th.y, mm: th.m, mw: Math.ceil(th.d / 7),
      row: Math.ceil((o.d + mod(date(o.y, o.m, 1).w - 1, 7)) / 7),   /* 1일이 든 주를 첫째로 세면 */
      xl: Math.floor((diff(first, o) + first.w) / 7) + 1 };          /* 엑셀 WEEKNUM 기본값 */
  }
  function weeksIn(y) { return weekOf(date(y, 12, 28)).w; }
  function weekStart(y, w) { return add(weekOf(date(y, 1, 4)).from, (w - 1) * 7); }
  function doy(o) { return diff(date(o.y, 1, 1), o) + 1; }

  /* ---------- 음력 ---------- */
  function lunar(L, o) { if (!L || !L.setSolarDate(o.y, o.m, o.d)) return null; var l = L.getLunarCalendar(); return { y: l.year, m: l.month, d: l.day, leap: !!l.intercalation }; }
  function solar(L, y, m, d) { if (!L || !L.setLunarDate(y, m, d, false)) return null; var s = L.getSolarCalendar(); return date(s.year, s.month, s.day); }

  /* ---------- 한 해의 날들. D: { 해: { h: [[달, 날, 이름]], t: [[달, 날, 이름, 시각, 절]] } } ---------- */
  function events(y, D, L) {
    var X = D[y], out = [];
    if (!X) return [];
    function put(o, name, kind) { if (o && o.y === y) out.push({ y: y, m: o.m, d: o.d, w: o.w, name: name, kind: kind }); }
    function rule(r, kind) { put(date(y, r[0], r[1] === 0 ? dim(y, r[0]) : typeof r[1] === 'number' ? r[1] : nthDay(y, r[0], r[1][0], r[1][1])), r[2], kind); }
    function term(n) { var t = X.t.filter(function (x) { return x[2] === n; })[0]; return date(y, t[0], t[1]); }
    function geng(o, n) { return add(o, mod(6 - dayGanji(o).i, 10) + (n - 1) * 10); }   /* o 부터 n번째 경일(庚日) */
    X.h.forEach(function (h) { put(date(y, h[0], h[1]), h[2], 'h'); });
    X.t.forEach(function (t) { put(date(y, t[0], t[1]), t[2], 't'); });
    GOV.forEach(function (r) { rule(r, 'g'); });
    LAW.forEach(function (r) { rule(r, 'l'); });
    var dan = solar(L, y, 5, 5);
    put(solar(L, y, 1, 15), '정월대보름', 'f');
    put(add(date(y - 1, 12, X.dj), 105), '한식', 'f');
    put(dan, '단오', 'f'); put(dan, '씨름의 날', 'l');   /* 씨름 진흥법 제7조: 음력 5월 5일 */
    put(geng(term('하지'), 3), '초복', 'f'); put(geng(term('하지'), 4), '중복', 'f'); put(geng(term('입추'), 1), '말복', 'f');
    put(solar(L, y, 7, 7), '칠석', 'f');
    FUN.forEach(function (r) { rule(r, 'c'); });
    var ord = 'hglftc';
    return out.sort(function (a, b) { return a.m - b.m || a.d - b.d || ord.indexOf(a.kind) - ord.indexOf(b.kind); });
  }
  function on(o, D, L) { return events(o.y, D, L).filter(function (e) { return e.m === o.m && e.d === o.d; }); }
  function after(o, D, L, n) {
    var out = [];
    for (var y = o.y; D[y] && out.length < n; y++) events(y, D, L).forEach(function (e) { if (out.length < n && diff(o, e) > 0) out.push(e); });
    return out;
  }

  /* ---------- 글자 만들기 ---------- */
  function md(o) { return o.m + '월 ' + o.d + '일'; }
  function mdw(o) { return md(o) + '(' + WD[o.w] + ')'; }
  function tag(k) { return '<span class="td-k ' + k + '">' + KIND[k] + '</span>'; }
  function wd(o) { return '<span class="' + (o.w === 0 ? 'sun' : o.w === 6 ? 'sat' : '') + '">' + WD[o.w] + '</span>'; }
  function group(list) { var g = []; list.forEach(function (e) { var p = g[g.length - 1]; if (p && p[0].y === e.y && p[0].m === e.m && p[0].d === e.d) p.push(e); else g.push([e]); }); return g; }
  function names(list) { return list.map(function (e) { return '<div class="td-n"><b>' + e.name + '</b>' + tag(e.kind) + '</div>'; }).join(''); }
  function monthRows(y, m, D, L, t) {
    return group(events(y, D, L).filter(function (e) { return e.m === m; })).map(function (g) { return '<tr' + (iso(g[0]) === iso(t) ? ' class="sub"' : '') + '><td>' + g[0].d + '일 ' + wd(g[0]) + '</td><td>' + names(g) + '</td></tr>'; }).join('');
  }
  function soonRows(o, D, L) {
    var all = after(o, D, L, 40).filter(function (e) { return e.kind !== 't'; });
    return group(all).slice(0, 8).map(function (g) { return '<tr><td>' + md(g[0]) + ' ' + wd(g[0]) + '<small>' + diff(o, g[0]) + '일 뒤</small></td><td>' + names(g) + '</td></tr>'; }).join('');
  }
  function rel(o, t) { var n = diff(t, o); return n === 0 ? '오늘' : n === 1 ? '내일' : n === -1 ? '어제' : (n > 0 ? n : -n).toLocaleString('ko-KR') + (n > 0 ? '일 뒤' : '일 전'); }
  function topHtml(o, t, D, L) {
    var ev = on(o, D, L), nx = D[o.y] ? after(o, D, L, 20).filter(function (e) { return e.kind !== 't'; })[0] : null;
    return '<small>' + rel(o, t) + ' · ' + o.y + '년</small><b>' + md(o) + ' <i>' + WD[o.w] + '요일</i></b>'
      + (ev.length ? '<div class="td-ev">' + names(ev) + '</div>' : D[o.y] ? '<span>따로 이름 붙은 날은 아니에요</span>' : '')
      + (nx ? '<span>다음은 ' + md(nx) + ' ' + nx.name + ' (' + diff(o, nx) + '일 뒤)</span>' : '');
  }
  function fact(s, b, i, hi) { return '<div class="fact' + (hi ? ' hi' : '') + '"><small>' + s + '</small><b>' + b + '</b><i>' + i + '</i></div>'; }
  function factsHtml(o, D, L) {
    var l = lunar(L, o), g = dayGanji(o), X = D[o.y], w = weekOf(o), len = doy(date(o.y, 12, 31)), h = '', ym = X && yearMonthGanji(o, X.t);
    h += fact('음력', l ? (l.leap ? '윤' : '') + l.m + '월 ' + l.d + '일' : '-', l ? '음력 ' + l.y + '년' : '음력 자료를 못 불러왔어요', 1);
    h += fact('일진(간지)', g.kor + '일 <span class="td-h">' + g.han + '</span>', ym ? ym.y.kor + '년 ' + ym.m.kor + '월' : g60(mod(o.y - 4, 60)).kor + '년(입춘부터)');
    if (X) {
      var ts = X.t.map(function (t) { return { o: date(o.y, t[0], t[1]), n: t[2], hm: t[3] }; }).concat((D[o.y + 1] ? D[o.y + 1].t.slice(0, 1) : X.nx).map(function (t) { return { o: date(o.y + 1, t[0], t[1]), n: t[2], hm: t[3] }; }));
      var a = ts.filter(function (x) { return diff(o, x.o) >= 0; })[0], n = diff(o, a.o);
      h += n ? fact('다음 절기', a.n, mdw(a.o) + ' · ' + n + '일 뒤') : fact('절기', a.n, (o.y === a.o.y ? '들어오는 시각 ' + a.hm : ''));
      var hs = X.h.map(function (x) { return { o: date(o.y, x[0], x[1]), n: x[2] }; }).concat((D[o.y + 1] ? D[o.y + 1].h.slice(0, 1) : []).map(function (x) { return { o: date(o.y + 1, x[0], x[1]), n: x[2] }; }));
      var k = hs.filter(function (x) { return diff(o, x.o) >= 0; })[0];
      if (k) h += diff(o, k.o) ? fact('다음 공휴일', k.n, mdw(k.o) + ' · ' + diff(o, k.o) + '일 뒤') : fact('공휴일', k.n, '쉬는 날이에요');
    }
    h += fact('몇 주차', w.w + '주차', (w.y !== o.y ? w.y + '년 · ' : '') + w.mm + '월 ' + NTH[w.mw] + ' 주');
    h += fact('올해 며칠째', doy(o) + '일째', len === doy(o) ? '한 해의 마지막 날' : len - doy(o) + '일 남음');
    return h;
  }

  /* /week/ */
  function span(a, b) { return a.m + '.' + a.d + ' ~ ' + b.m + '.' + b.d; }
  function weekTop(o, t) {
    var w = weekOf(o);
    return '<small>' + rel(o, t) + ' · ' + o.y + '년 ' + mdw(o) + '</small><b>' + w.y + '년 ' + w.w + '주차</b><span class="td-w">' + (w.my !== o.y ? w.my + '년 ' : '') + w.mm + '월 ' + NTH[w.mw] + ' 주</span><span>' + mdw(w.from) + ' ~ ' + mdw(w.to) + '</span>';
  }
  function weekFacts(o) {
    var w = weekOf(o), n = weeksIn(w.y);
    return fact(w.y + '년은 모두', n + '주', n === w.w ? '마지막 주예요' : n - w.w + '주 남음') + fact('1일이 든 주부터 세면', o.m + '월 ' + NTH[w.row] + ' 주', '월요일 시작 달력 줄로') + fact('엑셀 WEEKNUM', w.xl + '주', '기본값은 일요일 시작');
  }
  function weekRows(y, t) {
    var h = '', cur = weekOf(t);
    for (var i = 1, n = weeksIn(y); i <= n; i++) { var w = weekOf(weekStart(y, i)); h += '<tr' + (cur.y === y && cur.w === i ? ' class="sub"' : '') + '><td><b>' + i + '주차</b></td><td>' + span(w.from, w.to) + '</td><td>' + w.mm + '월 ' + NTH[w.mw] + ' 주</td></tr>'; }
    return h;
  }
  function rangeHtml(y, n) { var a = weekStart(y, n), w = weekOf(a); return '<b>' + a.y + '년 ' + mdw(a) + ' ~ ' + (w.to.y !== a.y ? w.to.y + '년 ' : '') + mdw(w.to) + '</b><span>' + w.mm + '월 ' + NTH[w.mw] + ' 주</span>'; }

  var T = { KIND: KIND, GOV: GOV, LAW: LAW, M14: M14, NTH: NTH, WD: WD, date: date, add: add, diff: diff, iso: iso, parse: parse, nthDay: nthDay, dayGanji: dayGanji, yearMonthGanji: yearMonthGanji, weekOf: weekOf, weeksIn: weeksIn, weekStart: weekStart, doy: doy, lunar: lunar, events: events, on: on, after: after, md: md, mdw: mdw, span: span,
    monthRows: monthRows, soonRows: soonRows, topHtml: topHtml, factsHtml: factsHtml, weekTop: weekTop, weekFacts: weekFacts, weekRows: weekRows, rangeHtml: rangeHtml };
  if (typeof module === 'object' && module.exports) { module.exports = T; return; }

  /* ---------- 화면 ---------- */
  var doc = root.document, $ = function (id) { return doc.getElementById(id); };
  function now() { var n = new Date(); return date(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  var inp = $('td-date'); if (!inp) return;
  var t0 = now(), cur = t0, msg = $('td-msg'), isWeek = !!$('wk-sel'), D = {}, L = null, seenM = '';
  if (!isWeek) { D = JSON.parse($('td-data').textContent); if (root.KoreanLunarCalendar) L = new root.KoreanLunarCalendar(); }
  function draw() {
    msg.hidden = true;
    if (inp.value !== iso(cur)) inp.value = iso(cur);
    $('td-now').hidden = iso(cur) === iso(t0);
    if (isWeek) { $('td-top').innerHTML = weekTop(cur, t0); $('td-facts').innerHTML = weekFacts(cur); return; }
    $('td-top').innerHTML = topHtml(cur, t0, D, L);
    $('td-facts').innerHTML = factsHtml(cur, D, L);
    var ok = !!D[cur.y], ys = Object.keys(D);
    if (!ok) { msg.textContent = '기념일·공휴일·절기는 ' + ys[0] + '년부터 ' + ys[ys.length - 1] + '년까지만 보여 드려요.'; msg.hidden = false; }
    var rows = ok ? soonRows(cur, D, L) : '';
    $('td-soon').hidden = !rows; $('td-soon-b').innerHTML = rows;
    $('td-soon-h').textContent = iso(cur) === iso(t0) ? '다가오는 기념일' : md(cur) + ' 다음에 오는 날';
    $('td-md').href = '/md/' + pad(cur.m) + '-' + pad(cur.d) + '/'; $('td-md').textContent = md(cur) + '에 태어난 사람은?';
  }
  function months() {   /* 지난달 표는 내년 것으로 */
    if (isWeek) { [].forEach.call(doc.querySelectorAll('[data-wy]'), function (b) { b.innerHTML = weekRows(+b.getAttribute('data-wy'), t0); }); return; }
    if (seenM === iso(t0)) return; seenM = iso(t0);
    for (var m = 1; m <= 12; m++) { var y = m < t0.m ? t0.y + 1 : t0.y; if (!D[y]) continue; $('td-y' + m).textContent = y + '년'; $('td-m' + m).innerHTML = monthRows(y, m, D, L, t0); }
  }
  function go(o) { if (o.y < 1900 || o.y > 2049) return; cur = o; draw(); }
  inp.addEventListener('change', function () {
    var o = parse(inp.value);
    if (o) go(o); else { msg.textContent = '1900년부터 2049년 사이 날짜를 골라 주세요.'; msg.hidden = false; }
  });
  $('td-prev').addEventListener('click', function () { go(add(cur, isWeek ? -7 : -1)); });
  $('td-next').addEventListener('click', function () { go(add(cur, isWeek ? 7 : 1)); });
  $('td-now').addEventListener('click', function () { t0 = now(); go(t0); });
  /* 켜 둔 채 자정을 넘기면 새 날짜로 */
  doc.addEventListener('visibilitychange', function () { var n = now(); if (doc.hidden || iso(n) === iso(t0)) return; if (iso(cur) === iso(t0)) cur = n; t0 = n; draw(); months(); });
  if (isWeek) {
    var ys = $('wk-y'), ws = $('wk-w');
    var fill = function () { var n = weeksIn(+ys.value), v = Math.min(+ws.value || 1, n); ws.innerHTML = ''; for (var i = 1; i <= n; i++) ws.appendChild(new root.Option(i + '주차', i)); ws.value = v; };
    var show = function () { $('wk-out').innerHTML = rangeHtml(+ys.value, +ws.value); };
    ys.addEventListener('change', function () { fill(); show(); }); ws.addEventListener('change', show);
    var w0 = weekOf(t0); ys.value = w0.y; if (!ys.value) ys.selectedIndex = 0; fill(); ws.value = w0.w; show();
    var pick = function (y) { [].forEach.call(doc.querySelectorAll('[data-wt]'), function (x) { x.hidden = x.getAttribute('data-wt') !== y; }); };
    $('wk-tabs').hidden = false;
    $('wk-tabs').addEventListener('change', function (e) { pick(e.target.value); });
    pick(doc.querySelector('[name=wt]:checked').value);
  }
  draw(); months();
})(typeof window === 'object' ? window : globalThis);
