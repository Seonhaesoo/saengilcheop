/* 생일첩 (2026-12-28) — /days/ 날짜 사이 · /age/excel/ 엑셀 나이 계산 · /yundal/ 윤달 · /sun/ 해 뜨고 지는 시각 · /school/early/ 빠른년생 · /tree/ 탄생목. 셈은 src/js/extra.js */
import { createRequire } from 'node:module';
import { holidaysOf } from '../data/holidays.mjs';
const rq = createRequire(import.meta.url), X = rq('../src/js/extra.js'), S = rq('../src/js/sunrise.js');
const D = '2026-12-28', JS = '<script src="/js/extra.js" defer></script>';
const hm = (n) => S.hm(n).replace(/^오[전후] /, '');
const md = (n) => `${Math.floor(n / 100)}.${n % 100}`;

/* 1936~2050년 윤달 [해, 달, 첫날, 마지막날] */
export function leapMonths(c) {
  const L = []; let cur = null;
  for (let n = c.dn(1936, 2, 1); n <= c.dn(2050, 12, 31); n++) {
    const s = c.civ(n), l = c.lunarOf(s.y, s.m, s.d); if (!l) continue;
    if (l.leap) { if (!cur || cur.m !== l.m || cur.y !== l.y) L.push(cur = { y: l.y, m: l.m, a: s, b: s, n: 0 }); cur.b = s; cur.n++; }
  }
  return L;
}

export default function (c) {
  const { shell, write, crumbs, faqLd, today, lastmod, addDays, weekday, Lunar, yearUrl, Y0, ddiOfYear, WD, pad, esc, dn } = c;
  const T = `${today.y}-${pad(today.m)}-${pad(today.d)}`, tn = X.dn(T);
  const Q = (faq) => `<section><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}</section>`;
  const page = (url, name, title, desc, h1, body, faq, o = {}) => { lastmod[url] = D; write(url, shell({ url, title, desc, body: `<div class="overline">${o.over || '생일첩 · 계산기'}</div>\n<h1>${h1}</h1>\n${body}\n${Q(faq)}${o.note || ''}${(o.js || '') + JS}`, jsonld: [crumbs([{ name: '생일첩', url: '/' }, ...(o.up ? [o.up] : []), { name, url }]), faqLd(faq)] })); };
  const box = (p, s, b, t) => `<div class="lb-next" style="margin-top:14px" aria-live="polite"><small id="${p}-s">${s}</small><b id="${p}-b">${b}</b><span id="${p}-t">${t}</span></div>`;
  const inp = 'style="width:100%;min-width:0;min-height:46px;padding:0 10px;font:inherit;font-size:16px;color:var(--ink);background:var(--paper,#F6F1E8);border:1px solid var(--line);border-radius:10px"';

  /* ---------- 날짜 사이 ---------- */
  {
    const H = { lunarToSolar: (y, m, d) => { Lunar.setLunarDate(y, m, d, false); const s = Lunar.getSolarCalendar(); return { y: s.year, m: s.month, d: s.day }; }, weekday, addDays: (t, n) => addDays(t.y, t.m, t.d, n) };
    const hol = {}; for (let y = today.y; y <= today.y + 2; y++) for (const h of holidaysOf(y, H)) hol[`${h.y}-${pad(h.m)}-${pad(h.d)}`] = 1;
    const b = X.dn(`${today.y + 1}-01-01`), m = X.months(tn, b), w = X.work(tn, b, hol), n = b - tn;
    const cnt = (y, mo) => { const a = X.dn(`${y}-${pad(mo)}-01`), z = X.dn(iso2(y, mo)); return X.work(a, z, hol).n; }, iso2 = (y, mo) => X.iso(X.dn(mo === 12 ? `${y + 1}-01-01` : `${y}-${pad(mo + 1)}-01`) - 1), Y = today.m >= 10 ? today.y + 1 : today.y;
    const mons = Array.from({ length: 12 }, (_, i) => cnt(Y, i + 1)), tot = mons.reduce((a, v) => a + v, 0);
    page('/days/', '날짜 사이 며칠', '날짜 계산기 — 두 날짜 사이 며칠·몇 개월, 주말·공휴일 뺀 근무일', `날짜 두 개를 고르면 며칠인지, 몇 개월 며칠인지, 주말과 공휴일을 뺀 근무일이 며칠인지 바로 나와요. 영업일 며칠 뒤 날짜와 ${Y}년 월별 근무일수(모두 ${tot}일)도 있어요.`, '날짜 사이 며칠, 몇 개월?', `
<form class="form lb" id="dy-form"><div class="lb-row" style="grid-template-columns:1fr 1fr"><label>시작한 날<input type="date" name="a" min="1900-01-01" max="2100-12-31" ${inp}></label><label>끝나는 날<input type="date" name="b" min="1900-01-01" max="2100-12-31" ${inp}></label></div></form>
${box('dy', `${X.ko(tn)}부터 ${X.ko(b)}까지`, `${n}일`, `첫날도 세면 ${n + 1}일`)}
<div class="facts" id="dy-out" style="margin-top:8px"><div class="fact"><small>개월로</small><b id="dy-m">${m.m ? m.m + '개월 ' : ''}${m.d}일</b><i>근무·육아 개월수</i></div><div class="fact"><small>주로</small><b id="dy-w">${n >= 7 ? Math.floor(n / 7) + '주 ' : '0주 '}${n % 7}일</b><i>7일을 한 주로</i></div><div class="fact"><small>연으로</small><b id="dy-y">1년이 안 돼요</b><i>경력 계산할 때</i></div><div class="fact hi"><small>근무일</small><b id="dy-k">${w.n}일</b><i id="dy-ks">주말과 공휴일 ${w.hol}일을 뺐어요</i></div></div>
<p class="note">근무일은 첫날과 마지막 날도 넣어 셌어요. 공휴일은 ${today.y}~${today.y + 2}년 것을 빼고, 임시공휴일은 들어 있지 않아요. 넣은 날짜는 저장하지 않아요.</p>
<section><h2>영업일로 며칠 뒤</h2>
<form class="form lb" id="dw-form"><div class="lb-row" style="grid-template-columns:1.4fr 1fr"><label>기준 날짜<input type="date" name="a" min="1900-01-01" max="2100-12-31" ${inp}></label><label>영업일<input type="number" name="n" value="7" min="1" max="400" inputmode="numeric" ${inp}></label></div></form>
${box('dw', '이날이에요', X.ko(X.addWork(tn, 7, hol)), `${X.ko(tn)}의 다음 날부터 셌어요`)}</section>
<section><h2>1000일은 몇 년일까?</h2>
<form class="form lb" id="ds-form"><div class="lb-row" style="grid-template-columns:1fr"><label>며칠<input type="number" name="n" value="1000" min="1" max="40000" inputmode="numeric" ${inp}></label></div></form>
${box('ds', '1,000일은', `약 ${X.span(1000)}`, `오늘부터 세면 ${X.ko(tn + 999)}이 1,000일째예요`)}
<div class="grid" style="margin-top:8px">${[100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000, 15000, 20000, 30000].map((v) => `<span class="fact" style="text-align:center"><small>${v.toLocaleString('ko-KR')}일</small><b>${X.span(v)}</b></span>`).join('')}</div>
<p class="note">달마다 날수가 달라서 어림한 값이에요. 태어난 지 10,000일이면 스물일곱 살쯤이에요.</p></section>
<section><h2>${Y}년 달마다 근무일수</h2><div class="grid">${mons.map((v, i) => `<span class="fact" style="text-align:center"><small>${i + 1}월</small><b>${v}일</b></span>`).join('')}</div><p class="note">토·일요일과 공휴일, 대체공휴일을 뺐어요. ${Y}년은 모두 ${tot}일이에요.</p></section>`,
    [['첫날도 세나요?', '사이가 며칠인지 볼 때는 첫날을 빼요. 1월 1일부터 1월 10일까지는 9일이에요. 기념일이나 출장 날수처럼 첫날도 들어가면 하루를 더해 10일이에요.'], ['개월수는 어떻게 세나요?', '시작한 날과 같은 날짜가 돌아오면 한 달로 봐요. 3월 15일에 시작했으면 4월 15일이 한 달이에요. 1월 31일처럼 다음 달에 그 날짜가 없으면 말일로 쳐요.'], ['영업일 7일이면 일주일인가요?', '아니에요. 토요일과 일요일을 빼면 보통 9일이 걸려요. 공휴일이 끼면 더 길어지고요. 회사나 은행에 따라 받은 날을 첫날로 치기도 하니 서류에 적힌 말을 확인하세요.']],
    { js: `<script>window.HOLS=${JSON.stringify(hol)}</script>`, note: '<p class="note"><a href="/dday/">디데이·100일 계산기</a> · <a href="/age/excel/">엑셀로 계산하기</a></p>' });
  }

  /* ---------- 엑셀 ---------- */
  {
    const ex = X.excel(X.dn('1995-05-20'), tn), rows = [
      ['man', '만 나이', '=DATEDIF(A2,TODAY(),"Y")'], ['se', '세는나이', '=YEAR(TODAY())-YEAR(A2)+1'], ['yeon', '연나이', '=YEAR(TODAY())-YEAR(A2)'], ['mon', '개월수', '=DATEDIF(A2,TODAY(),"M")'],
      ['ym', '몇 년 몇 개월', '=DATEDIF(A2,TODAY(),"Y")&"년 "&DATEDIF(A2,TODAY(),"YM")&"개월"'], ['days', '태어난 지 며칠', '=TODAY()-A2'], ['wd', '태어난 요일', '=TEXT(A2,"aaaa")'],
      ['ddi', '띠', '=CHOOSE(MOD(YEAR(A2),12)+1,"원숭이","닭","개","돼지","쥐","소","호랑이","토끼","용","뱀","말","양")&"띠"']];
    const more = [['8자리 숫자(19950520)를 날짜로', '=DATE(LEFT(A2,4),MID(A2,5,2),RIGHT(A2,2))'], ['두 날짜 사이 며칠', '=B2-A2'], ['디데이까지 며칠', '=B2-TODAY()'], ['주말 뺀 근무일', '=NETWORKDAYS(A2,B2)'], ['주말과 공휴일 뺀 근무일', '=NETWORKDAYS(A2,B2,$D$2:$D$20)'], ['영업일 7일 뒤', '=WORKDAY(A2,7)'], ['올해 몇 주차', '=ISOWEEKNUM(A2)']];
    const li = (id, name, f, k) => `<li><div><b>${name}</b>${k ? `<i data-ex="${k}">${ex[k]}</i>` : ''}</div><code id="${id}">${esc(f)}</code><button type="button" data-cp="${id}">복사</button></li>`;
    page('/age/excel/', '엑셀 나이 계산', '엑셀 만 나이 계산 — 생년월일로 나이·개월수·근무일 구하는 함수', '생년월일이 든 칸으로 만 나이, 세는나이, 개월수, 몇 년 몇 개월, 요일, 띠를 구하는 엑셀 함수예요. 눌러서 복사하고 바로 붙여 넣으세요. 주말 뺀 근무일과 디데이도 있어요.', '엑셀로 나이 계산하기', `
<style>.xl{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:8px}.xl li{display:grid;grid-template-columns:minmax(0,1fr) 66px;gap:6px 10px;align-items:center;padding:12px;background:var(--card);border:1px solid var(--line-soft);border-radius:12px}.xl b{font-size:15px}.xl i{font-style:normal;margin-left:8px;color:var(--seal);font-size:14.5px}.xl code{grid-column:1;font:500 13.5px/1.55 Consolas,Menlo,'Noto Sans KR',sans-serif;overflow-wrap:anywhere;word-break:break-all;color:var(--ink)}.xl button{grid-column:2;grid-row:1/3;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--paper,#F6F1E8);color:var(--ink);font:inherit;font-size:13.5px}</style>
<p class="lead">생년월일이 A2 칸에 있을 때 쓰는 식이에요. 다른 칸이면 A2만 바꾸세요.</p>
<form class="form lb" id="ex-form"><div class="lb-row" style="grid-template-columns:1fr"><label>이 생일로 결과 보기<input type="date" name="b" value="1995-05-20" min="1900-01-01" max="2100-12-31" ${inp}></label></div></form>
<ul class="xl">${rows.map(([k, n, f], i) => li('x' + i, n, f, k)).join('')}</ul>
<section><h2>날짜 계산에 쓰는 식</h2><ul class="xl">${more.map(([n, f], i) => li('y' + i, n, f)).join('')}</ul>
<p class="note">공휴일은 D2부터 D20 칸에 날짜를 적어 두면 빠져요. <a href="https://support.microsoft.com/ko-kr/office/datedif-함수-25dba1a4-2812-480b-84dd-8b32a451b35c" target="_blank" rel="noopener">DATEDIF 설명</a></p></section>`,
    [['DATEDIF가 목록에 안 나와요.', '엑셀이 자동으로 띄워 주지 않는 함수예요. 식을 그대로 붙여 넣으면 잘 돼요.'], ['결과가 날짜로 나와요.', '칸 서식이 날짜로 되어 있어서 그래요. 칸을 고르고 서식을 ‘일반’으로 바꾸면 숫자로 보여요.'], ['#VALUE!가 떠요.', '생년월일이 날짜가 아니라 글자로 들어가 있을 때 그래요. 1995-05-20처럼 적거나, 8자리 숫자라면 위의 DATE 식으로 먼저 바꾸세요.'], ['구글 시트에서도 되나요?', '거의 다 돼요. 요일만 "aaaa" 대신 "dddd"로 쓰세요.']],
    { over: '<a href="/age/">만 나이 계산기</a>', up: { name: '만 나이 계산기', url: '/age/' }, note: '<p class="note"><a href="/age/">식 없이 바로 계산하기</a> · <a href="/days/">두 날짜 사이 며칠</a></p>' });
  }

  /* ---------- 윤달 ---------- */
  {
    const L = leapMonths(c), now = dn(today.y, today.m, today.d), nx = L.find((l) => dn(l.b.y, l.b.m, l.b.d) >= now), i = L.indexOf(nx), pv = L[i - 1], dt = (s) => `${s.m}월 ${s.d}일`, wk = (s) => WD[weekday(s.y, s.m, s.d)].slice(0, 1);
    const row = (l) => `<tr${l === nx ? ' class="sub"' : ''}><td><b>${l.y}년</b><small>${ddiOfYear(l.y).animal}</small></td><td><b>윤${l.m}월</b></td><td>${l.a.y !== l.y ? l.a.y + '.' : ''}${l.a.m}.${l.a.d}(${wk(l.a)}) ~ ${l.b.y !== l.a.y ? l.b.y + '.' : ''}${l.b.m}.${l.b.d}(${wk(l.b)})<small>${l.n}일</small></td></tr>`;
    const on = dn(nx.a.y, nx.a.m, nx.a.d) <= now;
    const tab = (list) => `<table class="jc-t yd"><thead><tr><th>해</th><th>윤달</th><th>양력으로</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table>`;
    page('/yundal/', '윤달', `윤달 있는 해 — ${nx.y}년 윤${nx.m}월은 ${dt(nx.a)}부터, 1936~2050년 표`, `다음 윤달은 ${nx.y}년 윤${nx.m}월로 양력 ${dt(nx.a)}부터 ${dt(nx.b)}까지예요. ${today.y + 1}년에 윤달이 있는지, 윤달에 태어난 사람의 생일은 언제인지도 정리했어요.`, '윤달은 언제?', `
<style>.app .yd th:first-child{width:27%}.app .yd.jc-t:not(.jc-y) th:last-child{width:50%}.app .yd td:last-child{font-weight:400}</style>
<div class="lb-next" style="margin-top:12px"><small>${on ? '지금 윤달이에요' : '다음 윤달'}</small><b>${nx.y}년 윤${nx.m}월</b><span>${nx.y}년 ${dt(nx.a)}(${wk(nx.a)})부터 ${dt(nx.b)}(${wk(nx.b)})까지 ${nx.n}일</span></div>
<div class="facts" style="margin-top:8px"><div class="fact"><small>지난 윤달</small><b>${pv.y}년 윤${pv.m}월</b><i>${dt(pv.a)} ~ ${dt(pv.b)}</i></div><div class="fact"><small>그다음 윤달</small><b>${L[i + 1].y}년 윤${L[i + 1].m}월</b><i>${dt(L[i + 1].a)}부터</i></div></div>
<section><h2>앞으로 올 윤달</h2>${tab(L.slice(i))}</section>
<section><h2>윤달에 태어났다면</h2><p>같은 윤달은 몇 년에서 수십 년 만에 돌아와요. 그래서 윤달이 없는 해에는 같은 이름의 보통 달에 생일을 지내요. 윤4월 10일생이면 음력 4월 10일이에요. <a href="/lunar/">음력 생일을 양력으로 바꾸기</a>에서 윤달에 표시하면 앞으로 10년치 날짜가 나와요.</p></section>
<section><h2>지난 윤달</h2>${tab(L.slice(0, i).reverse())}</section>`,
    [[`${today.y + 1}년에 윤달이 있나요?`, L.some((l) => l.y === today.y + 1) ? `있어요. 윤${L.find((l) => l.y === today.y + 1).m}월이에요.` : `없어요. 다음 윤달은 ${nx.y}년 윤${nx.m}월이에요.`], ['윤달은 왜 있나요?', '달이 열두 번 차고 기울면 354일쯤이라 한 해보다 11일이 모자라요. 그대로 두면 설날이 여름으로 밀려가서, 19년에 일곱 번쯤 한 달을 더 넣어요.'], ['윤달에 이사나 수의 준비를 하는 까닭은요?', '없던 달이 덤으로 생겼다고 보아 탈이 없는 달이라 여겼어요. 그래서 이사나 집수리, 묘 옮기기, 수의 마련을 윤달에 하는 집이 있어요. 풍습이라 꼭 따를 일은 아니에요.'], ['윤달과 평달은 무엇이 다른가요?', '평달은 해마다 있는 보통 달이고, 윤달은 그 뒤에 한 번 더 붙는 달이에요. 2028년이면 음력 5월이 지난 다음에 윤5월이 와요.']],
    { over: '생일첩 · 달력' });
  }

  /* ---------- 해 뜨고 지는 시각 ---------- */
  {
    const p = S.PLACES.find((x) => x[0] === '서울'), r = S.day(today.y, today.m, today.d, p), len = Math.round(r.set) - Math.round(r.rise), city = S.PLACES.filter((x) => x[3] === 'city'), oth = S.PLACES.filter((x) => x[3] !== 'city');
    const op = (l) => l.map((x) => `<option${x === p ? ' selected' : ''}>${x[0]}</option>`).join(''), cr = city.map((x) => { const k = S.day(today.y, today.m, today.d, x); return `<tr${x === p ? ' class="sub"' : ''}><td><b>${x[0]}</b></td><td>${hm(k.rise)}</td><td>${hm(k.set)}</td></tr>`; }).join('');
    const mr = Array.from({ length: 12 }, (_, i) => { const a = S.day(today.y, i + 1, 1, p), b = S.day(today.y, i + 1, 15, p); return `<tr><td><b>${i + 1}월</b></td><td>${hm(a.rise)} / ${hm(a.set)}</td><td>${hm(b.rise)} / ${hm(b.set)}</td></tr>`; }).join('');
    let e = null, l = null, sh = null, lg = null; const Y = today.y; for (let n = dn(Y, 1, 1); n <= dn(Y, 12, 31); n++) { const s = c.civ(n), q = S.day(s.y, s.m, s.d, p), v = q.set - q.rise; if (!e || q.rise < e.v) e = { v: q.rise, s }; if (!l || q.set > l.v) l = { v: q.set, s }; if (!sh || v < sh.v) sh = { v, s }; if (!lg || v > lg.v) lg = { v, s }; }
    const hh = (v) => `${Math.floor(Math.round(v) / 60)}시간 ${Math.round(v) % 60}분`;
    page('/sun/', '일출·일몰 시간', '오늘 일출 일몰 시간 — 서울·부산·인천·강릉·제주 지역별 해 뜨는 시각', '오늘 해가 몇 시에 뜨고 지는지 지역별로 보여 드려요. 날짜와 지역을 바꾸면 그날 시각과 낮 길이, 달마다 해 뜨고 지는 시각이 나와요.', '오늘 해 뜨고 지는 시각', `
<form class="form lb" id="su-form"><div class="lb-row" style="grid-template-columns:1fr 1.2fr"><label>어디서<select name="p"><optgroup label="도시">${op(city)}</optgroup><optgroup label="바다와 섬">${op(oth)}</optgroup></select></label><label>날짜<input type="date" name="d" min="1950-01-01" max="2100-12-31" ${inp}></label></div></form>
${box('su', `${X.ko(tn)} 서울`, `해 뜸 ${hm(r.rise)} · 해 짐 ${hm(r.set)}`, `낮 길이 ${hh(len)}`)}
<section><h2 id="su-ch">${today.m}월 ${today.d}일 지역별 해 뜨고 지는 시각</h2><table class="jc-t"><thead><tr><th>지역</th><th>해 뜸(오전)</th><th>해 짐(오후)</th></tr></thead><tbody id="su-c">${cr}</tbody></table></section>
<section><h2 id="su-mh">서울 달마다 해 뜨고 지는 시각</h2><table class="jc-t yd"><style>.app .yd th:first-child{width:22%}.app .yd.jc-t:not(.jc-y) th:last-child{width:39%}.app .yd td:last-child{font-weight:400}</style><thead><tr><th>달</th><th>1일</th><th>15일</th></tr></thead><tbody id="su-m">${mr}</tbody></table>
<p class="note">앞은 해 뜨는 때(오전), 뒤는 해 지는 때(오후)예요. 해의 윗부분이 지평선에 걸리는 때로 셌어요. 산이나 건물이 있으면 뜨는 해는 더 늦게, 지는 해는 더 일찍 가려져요. 한국천문연구원 발표와 1분쯤 다를 수 있으니 꼭 맞춰야 할 일이면 <a href="https://astro.kasi.re.kr/" target="_blank" rel="noopener">천문우주지식정보</a>에서 확인하세요.</p></section>`,
    [['해가 가장 일찍 뜨는 때는요?', `서울은 ${e.s.m}월 ${e.s.d}일쯤 오전 ${hm(e.v)}으로 가장 일러요. 해가 가장 늦게 지는 때는 ${l.s.m}월 ${l.s.d}일쯤 오후 ${hm(l.v)}이고요.`], ['낮이 가장 긴 날과 짧은 날은요?', `하지인 ${lg.s.m}월 ${lg.s.d}일 무렵이 ${hh(lg.v)}으로 가장 길고, 동지인 ${sh.s.m}월 ${sh.s.d}일 무렵이 ${hh(sh.v)}으로 가장 짧아요. 서울 기준이에요.`], ['지역마다 왜 다른가요?', '해는 동쪽에서 먼저 떠요. 같은 날이라도 부산이 서울보다 일찍 뜨고 일찍 져요. 겨울에는 남쪽일수록 낮이 길어서 차이가 더 벌어져요.']],
    { over: '생일첩 · 오늘', js: '<script src="/js/sunrise.js" defer></script>', note: '<p class="note"><a href="/sunrise/">새해 첫 해돋이 시각</a> · <a href="/moon/">오늘 달 모양</a></p>' });
  }

  /* ---------- 빠른년생 ---------- */
  {
    const ys = []; for (let y = 2002; y >= 1980; y--) ys.push(y);
    const opt = Array.from({ length: 2010 - 1950 }, (_, i) => 2009 - i).map((y) => `<option value="${y}"${y === 2000 ? ' selected' : ''}>${y}년</option>`).join('');
    page('/school/early/', '빠른년생', '빠른년생 기준과 폐지 — 몇 년생까지, 띠·학번·술 마시는 나이', '빠른년생은 1~2월에 태어나 한 해 먼저 학교에 들어간 사람이에요. 2002년 1~2월생이 마지막이에요. 태어난 해와 달을 고르면 빠른년생인지, 몇 학번인지 나와요.', '빠른년생, 몇 년생까지?', `
<form class="form lb" id="er-form"><div class="lb-row" style="grid-template-columns:1.2fr 1fr"><label>태어난 해<select name="y">${opt}</select></label><label>월<select name="m">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}월</option>`).join('')}</select></label></div></form>
${box('er', '2000년 1월생', '빠른 00 맞아요', '1999년생과 같은 학년 · 2006년 초등학교 입학 · 18학번 · 술은 2019년 1월 1일부터')}
<section><h2>빠른년생이 뭔가요</h2><p>예전에는 3월 1일 전에 만 6세가 되면 그해 학교에 들어갔어요. 그래서 1~2월생은 앞 해에 태어난 아이들과 같은 학년이 됐어요. 2009년 입학생부터는 만 6세가 된 해의 다음 해 3월에 들어가도록 바뀌어서, 2003년생부터는 태어난 해가 같으면 학년도 같아요.</p>
<p class="note"><a href="https://www.law.go.kr/법령/초·중등교육법" target="_blank" rel="noopener">초·중등교육법</a> 제13조. 2003년 1~2월생 가운데는 조기입학을 신청해 2009년에 들어간 사람도 있어요. 1950~1955년생은 새 학년이 4월에 시작하던 때라 1~3월생이 빠른 생일이에요.</p></section>
<section><h2>빠른년생 학년과 학번</h2><table class="jc-t yd"><style>.app .yd th:first-child{width:28%}.app .yd.jc-t:not(.jc-y) th:last-child{width:36%}</style><thead><tr><th>빠른년생</th><th>같은 학년</th><th>학번</th></tr></thead><tbody>${ys.map((y) => { const r = X.early(y, 1); return `<tr><td><b>빠른 ${pad(y % 100)}</b><small>${y}년 1~2월</small></td><td>${y - 1 >= Y0 ? `<a href="${yearUrl(y - 1)}">${y - 1}년생</a>` : `${y - 1}년생`}</td><td>${pad(r.univ % 100)}학번<small>${r.elem}년 초등 입학</small></td></tr>`; }).join('')}</tbody></table></section>`,
    [['빠른년생은 언제 없어졌나요?', '2007년에 법이 바뀌고 2009년 초등학교 입학생부터 없어졌어요. 2002년 1~2월생이 마지막이에요.'], ['빠른년생은 술을 언제부터 살 수 있나요?', '학년이 아니라 태어난 해로 따져요. 만 19세가 되는 해 1월 1일부터예요. 빠른 2000년생은 같은 학년 친구들보다 한 해 늦은 2019년 1월 1일부터였어요.'], ['띠는 어느 쪽인가요?', '학년과 상관없어요. 띠는 설날에 바뀌니까, 1~2월생이라도 설날 전에 태어났으면 앞 해 띠, 설날부터는 그해 띠예요.'], ['나이는 친구랑 같은가요?', '만 나이는 생일로 세니까 같은 학년 친구보다 한 살 어린 때가 많아요. 학교 친구끼리는 보통 학년에 맞춰 말하고요.']],
    { over: '<a href="/school/">학년 계산기</a>', up: { name: '학년', url: '/school/' }, note: '<p class="note"><a href="/school/hakbeon/">학번 나이표</a> · <a href="/age/law/">몇 살부터 되나</a></p>' });
  }

  /* ---------- 탄생목 ---------- */
  {
    const i = X.tree(today.m, today.d), t = X.TREES[i], o = (n, s) => Array.from({ length: n }, (_, k) => `<option value="${k + 1}">${k + 1}${s}</option>`).join('');
    page('/tree/', '탄생목', '탄생목 찾기 — 생일별 나무와 뜻, 21가지 날짜표', '생일을 고르면 내 탄생목과 뜻이 나와요. 사과나무, 전나무, 소나무, 참나무, 단풍나무, 자작나무까지 스물한 가지 나무의 날짜표를 한눈에 봐요.', '내 탄생목은?', `
<form class="form lb" id="tr-form"><div class="lb-row" style="grid-template-columns:1fr 1fr"><label>월<select name="m">${o(12, '월')}</select></label><label>일<select name="d">${o(31, '일')}</select></label></div></form>
${box('tr', `${today.m}월 ${today.d}일 탄생목`, t[0], `뜻은 ‘${t[1]}’`)}
<section><h2>탄생목 날짜표</h2><table class="jc-t yd"><style>.app .yd th:first-child{width:34%}.app .yd.jc-t:not(.jc-y) th:last-child{width:26%}.app .yd td:last-child{white-space:normal}</style><thead><tr><th>나무</th><th>생일</th><th>뜻</th></tr></thead><tbody>${X.TREES.map((x, k) => `<tr data-tr="${k}"${k === i ? ' class="sub"' : ''}><td><b>${x[0]}</b></td><td>${x.slice(2).map((r) => r[0] === r[1] ? md(r[0]) : `${md(r[0])} ~ ${md(r[1])}`).join('<br>')}</td><td>${x[1]}</td></tr>`).join('')}</tbody></table>
<p class="note">재미로 보는 목록이에요. ‘켈트 나무 점’이라고 널리 알려져 있지만 옛 켈트 사람들이 정했다는 기록은 없어요. 13달로 나누는 다른 목록도 있어요. 날짜는 <a href="https://www.ecured.cu/Hor%C3%B3scopo_Celta" target="_blank" rel="noopener">공개된 날짜표</a>와 견줘 봤어요.</p></section>`,
    [['한 나무가 두 번 나오는 까닭은요?', '한 해를 반으로 나눠 여섯 달 뒤에 같은 나무가 다시 와요. 포플러만 세 번 나와요.'], ['날짜가 하루뿐인 나무도 있어요.', '참나무(3월 21일), 자작나무(6월 24일), 올리브나무(9월 23일), 너도밤나무(12월 22일)예요. 봄가을에 낮과 밤이 같아지는 날과 하지, 동지 무렵에 하나씩 두었어요.'], ['보리수가 라임나무로 적힌 곳도 있던데요?', '영어로 린덴을 라임트리라고도 불러서 생긴 일이에요. 열매 라임이 열리는 나무와는 달라요.']],
    { over: '생일첩 · 내 생일', note: '<p class="note"><a href="/flower/">탄생화</a> · <a href="/stone/">탄생석</a> · <a href="/zodiac/">별자리</a></p>' });
  }

  /* ---------- 생년월일 쓰는 법 ---------- */
  {
    const ex = '1998-06-20', r = X.forms(ex), row = (k, name, s) => `<li><div><b>${name}</b><i>${s}</i></div><code data-bf="${k}">${r[k]}</code><button type="button" data-cb>복사</button></li>`;
    page('/birthdate/', '생년월일 영어로', '생년월일 영어로 쓰는 법 — 미국식·영국식, 6자리·8자리, 한자까지', '생일을 고르면 영어로 쓴 생년월일이 바로 나와요. 미국식(June 20, 1998)과 영국식(20 June 1998), 숫자로 쓰는 차례, 6자리와 8자리, 한자까지 눌러서 복사하세요.', '생년월일, 영어로 어떻게 쓸까?', `
<style>.bf{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:8px}.bf li{display:grid;grid-template-columns:minmax(0,1fr) 66px;gap:2px 10px;align-items:center;margin:0;padding:11px 12px;background:var(--card);border:1px solid var(--line-soft);border-radius:12px}.bf b{font-size:14px}.bf i{font-style:normal;margin-left:7px;color:var(--muted);font-size:13px}.bf code{grid-column:1;font:600 17px/1.5 var(--sans);overflow-wrap:anywhere;color:var(--ink)}.bf button{grid-column:2;grid-row:1/3;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--paper,#F6F1E8);color:var(--ink);font:inherit;font-size:13.5px}</style>
<form class="form lb" id="bf-form"><div class="lb-row" style="grid-template-columns:1fr"><label>생년월일<input type="date" name="b" value="${ex}" min="1900-01-01" max="2100-12-31" ${inp}></label></div></form>
<ul class="bf">${row('us', '미국식', '달, 날, 해')}${row('uk', '영국식', '날, 달, 해')}${row('ab', '줄여서', '')}${row('usn', '숫자 미국식', 'MM/DD/YYYY')}${row('ukn', '숫자 영국식', 'DD/MM/YYYY')}${row('iso', '어디서나 통하는 꼴', 'YYYY-MM-DD')}</ul>
<section><h2>우리나라 서류에</h2><ul class="bf">${row('n8', '8자리', '')}${row('n6', '6자리', '주민번호 앞자리')}${row('ko', '한글로', '')}${row('han', '한자로', '')}</ul></section>
<section><h2>말로 할 때</h2><ul class="bf">${row('say', '태어난 날', '')}${row('bd', '생일', '')}</ul></section>
<p class="note">넣은 생일은 저장하지 않아요.</p>`,
    [['Date of birth에는 어떻게 쓰나요?', '칸 옆에 적힌 차례를 먼저 보세요. MM은 달, DD는 날, YYYY는 해예요. MM/DD/YYYY면 달을 먼저, DD/MM/YYYY면 날을 먼저 써요.'],
      ['미국식과 영국식이 헷갈리면요?', '달을 영어로 쓰면 헷갈릴 일이 없어요. 03/04는 3월 4일도, 4월 3일도 되지만 March 4는 하나뿐이에요.'],
      ['DOB가 뭔가요?', 'Date of birth를 줄인 말이에요. 생년월일이라는 뜻이에요.'],
      ['생년월일 6자리는요?', '태어난 해 뒤 두 자리에 달과 날을 두 자리씩 붙여요. 1998년 6월 20일이면 980620이에요.']],
    { over: '생일첩 · 내 생일', note: '<p class="note"><a href="/age/">만 나이 계산기</a> · <a href="/message/">생일 축하 문구</a>(영어도 있어요)</p>' });
  }

  /* ---------- 어린이집·유치원 반 ---------- */
  {
    const S = today.m >= 10 ? today.y + 1 : today.y, seat = [3, 5, 7, 15, 20, 20], y0 = S - 4, by = (k, s) => (k ? `${s - 1 - k}년생` : `${s - 1}년생~`);
    const LAW = 'https://www.easylaw.go.kr/CSA/template/hwp/csm/3187/1-2-2-1/parsed/content.view.html';
    page('/school/kids/', '어린이집 반 나이', `${S}년 어린이집 반 나이 — 몇 년생이 몇 세반, 유치원은 몇 살부터`, `태어난 해를 고르면 ${S}년 3월에 어린이집 몇 세반인지, 유치원은 언제부터 갈 수 있는지, 초등학교는 언제 들어가는지 나와요. ${S - 1}년생은 0세반, ${S - 4}년생은 3세반이에요.`, `${S}년 어린이집, 몇 세반일까?`, `
<form class="form lb" id="kd-form" data-s="${S}"><div class="lb-row" style="grid-template-columns:1fr"><label>아이가 태어난 해<select name="y">${Array.from({ length: 7 }, (_, i) => S - i).map((y) => `<option value="${y}"${y === y0 ? ' selected' : ''}>${y}년</option>`).join('')}</select></label></div></form>
${box('kd', `${y0}년생은 ${S}년 3월에`, X.kids(y0, S), `초등학교는 ${y0 + 7}년 3월에 들어가요`)}
<style>.app .kd.jc-t:not(.jc-y) th{width:auto}.app .kd.jc-t:not(.jc-y) td:last-child{font-weight:400;font-size:13.5px}</style>
<table class="jc-t kd" style="margin-top:10px"><thead><tr><th>새 학기</th><th>반</th><th></th></tr></thead><tbody id="kd-r">${X.kidRows(y0, S)}</tbody></table>
<section><h2>반마다 몇 년생</h2>
<table class="jc-t jc-y"><thead><tr><th>반</th><th>${S}년 3월</th><th>${S - 1}년 3월</th></tr></thead><tbody>${seat.map((n, k) => `<tr><td><b>${k}세반</b><small>한 반 ${n}명</small></td><td><b>${by(k, S)}</b></td><td>${by(k, S - 1)}</td></tr>`).join('')}</tbody></table>
<p class="note">같은 해에 태어난 아이끼리 한 반이에요. 한 반 아이 수는 선생님 한 명이 보는 수예요. <a href="${LAW}" rel="noopener">찾기쉬운 생활법령</a>에 실린 2026년도 보육사업안내를 따랐고, ${S > 2026 ? `${S}년은 같은 규칙으로 한 해 밀어 셈했어요. 새 안내가 나오면 달라질 수 있으니 ` : ''}어린이집에도 확인하세요.</p></section>`,
    [['왜 우리 나이와 반 이름이 다른가요?', '반 이름은 새 학기 전해에 몇 살이었는지로 붙어요. 그래서 3세반 아이는 다니는 동안 만 4세가 돼요.'],
      ['1~2월생은 위 반에 갈 수 있나요?', '부모가 신청하면 예외로 한 살 위 반에 갈 수 있어요. 어린이집에 신청서를 내면 돼요.'],
      ['유치원은 몇 살부터 가나요?', `만 3세부터예요. ${S}년 3월에는 ${S - 4}년생이 처음 들어가고, ${S - 6}년생까지 다녀요.`],
      [`${S - 6}년생 다음은 어디로 가나요?`, `${S + 1}년 3월에 초등학교에 들어가요. ${S}년에 들어가는 아이는 ${S - 7}년생이에요.`]],
    { up: { name: '학년 계산기', url: '/school/' }, note: '<p class="note"><a href="/school/entry/">초등학교 입학 안내</a> · <a href="/school/">학년 계산기</a> · <a href="https://bodyzip.com/baby/">아기 개월수와 예방접종</a>(바디집)</p>' });
  }
}
