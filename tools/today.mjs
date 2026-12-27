/* 생일첩 /today/ 오늘 무슨 날 · /week/ 오늘 몇 주차 (2026-12-28). 셈과 글자 만들기는 src/js/today.js 를 빌드·브라우저·시험이 같이 쓴다.
 * 공휴일은 data/holidays.mjs, 절기는 c.yearTerms(data/solar-terms.mjs)에서 올해부터 세 해치를 쪽 안에 넣는다. 기념일 출처는 today.js 의 GOV·LAW 설명 */
import { createRequire } from 'node:module';
import { holidaysOf, ALMANAC } from '../data/holidays.mjs';

const require = createRequire(import.meta.url);
export const T = require('../src/js/today.js');
const LAW1 = 'https://www.law.go.kr/법령/각종기념일등에관한규정';
const p2 = (n) => String(n).padStart(2, '0');

export function dayData(c, y0, y1) {
  const H = { lunarToSolar(y, m, d) { c.Lunar.setLunarDate(y, m, d, false); const s = c.Lunar.getSolarCalendar(); return { y: s.year, m: s.month, d: s.day }; }, weekday: c.weekday, addDays: (o, n) => c.addDays(o.y, o.m, o.d, n) };
  const terms = (y) => c.yearTerms(y).slice().sort((a, b) => a.m - b.m || a.d - b.d).map((t) => [t.m, t.d, t.name, `${p2(t.hh)}:${p2(t.mm)}`, t.jeol ? 1 : 0]);
  const D = {};
  for (let y = y0; y <= y1; y++) D[y] = { h: holidaysOf(y, H).map((h) => [h.m, h.d, h.name]), t: terms(y), dj: c.yearTerms(y - 1).find((t) => t.name === '동지').d };
  D[y1].nx = terms(y1 + 1).slice(0, 1);
  return D;
}

const CSS = `<style>
.td-at { display: flex; gap: 6px; margin-top: 10px; } .td-at input { flex: 1; } .td-at #td-prev, .td-at #td-next { flex: 0 0 48px; }
.td-at button, .td-at input { min-width: 0; min-height: 46px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); color: var(--ink); font: 16px var(--sans); text-align: center; }
.td-at button { cursor: pointer; } .td-at #td-now { padding: 0 14px; }
.lb-next .td-ev { display: grid; gap: 4px; margin: 4px 0; } .lb-next .td-ev b { font-size: 19px; } .lb-next .td-w { font-size: 17px; color: #F3EDE0; }
.td-n { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; } .td-n + .td-n { margin-top: 5px; }
.td-n b { font-size: 15px; font-weight: 600; color: var(--ink); } .lb-next .td-n b { color: #F3EDE0; }
.td-k { padding: 1px 7px; border: 1px solid var(--line); border-radius: 999px; background: var(--paper); color: var(--muted) !important; font-size: 11.5px !important; white-space: nowrap; }
.td-k.h { border-color: #E8B4AE; background: #FBF0EE; color: var(--seal-deep) !important; }
.td-h { font-size: 14px; font-weight: 400; color: var(--muted); }
.td-t { table-layout: fixed; } .td-t td { padding: 9px 8px; vertical-align: middle; font-size: 14.5px; } .td-t td:first-child { width: 34%; white-space: nowrap; } .td-t td small { display: block; font-size: 12.5px; color: var(--muted); } .td-mt td:first-child { width: 24%; }
.td-t .sun { color: var(--seal); } .td-t .sat { color: var(--el-su); }
.td-m { scroll-margin-top: 10px; margin-top: 22px; } .td-m h3 small { font-size: 13px; font-weight: 400; color: var(--muted); }
.td-g a { display: flex; align-items: center; justify-content: center; min-height: 44px; font-size: 15px; font-weight: 600; }
.wk-f { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .wk-f label { display: grid; gap: 5px; font-size: 13px; color: var(--muted); } .wk-f select { width: 100%; min-height: 46px; font-size: 16px; }
.wk-o { display: grid; gap: 2px; margin: 12px 0 0; } .wk-o b { font-family: var(--serif); font-size: 18px; color: var(--ink); } .wk-o span { font-size: 14px; color: var(--muted); }
@media (max-width: 480px) { .wk-fa .fact:first-child { grid-column: 1 / -1; } }
#wk-tabs span { min-height: 42px; }
.wk-t td { white-space: nowrap; padding-left: 6px !important; padding-right: 2px !important; } .wk-t td:first-child, .wk-t th:first-child { width: 33%; }
.wk-t td { font-variant-numeric: tabular-nums; }
</style>`;
const ctl = (t, a, b) => `<div class="td-at"><button type="button" id="td-prev" aria-label="${a}">◀</button><input type="date" id="td-date" min="1900-01-01" max="2049-12-31" value="${T.iso(t)}" aria-label="날짜"><button type="button" id="td-next" aria-label="${b}">▶</button><button type="button" id="td-now" hidden>오늘</button></div>
<p class="lb-hint" id="td-msg" role="status" style="margin-top:8px" hidden></p>`;
const faqHtml = (faq) => `<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}\n</section>`;

function todayPage(c, t) {
  const url = '/today/', D = dayData(c, t.y, t.y + 2), L = c.Lunar, my = (m) => (m < t.m ? t.y + 1 : t.y);
  const Y = t.m >= 10 ? t.y + 1 : t.y, jan = T.events(my(1), D, L).filter((e) => e.m === 1), dec = T.events(my(12), D, L).filter((e) => e.m === 12 && 'hgl'.includes(e.kind));
  const li = (a) => a.map((e) => `${e.d}일 ${e.name}`).join(', ');
  const faq = [
    ['1월에는 어떤 기념일이 있나요?', `${my(1)}년 1월에는 ${li(jan)}이 있어요. 정부 기념일 표에는 1월 날짜가 없어요.`],
    ['12월 기념일은 언제인가요?', `${my(12)}년 12월에는 ${li(dec)}이 있어요.`],
    ['정부 기념일이면 쉬나요?', '쉬지 않아요. 달력에 빨갛게 적힌 공휴일만 쉬는 날이에요. 어버이날, 스승의 날, 식목일은 평일이면 출근해요.'],
    ['일진은 무엇인가요?', '날마다 붙는 간지예요. 갑자일부터 계해일까지 예순 날이 차례로 돌아요. 해 간지는 입춘에, 달 간지는 절기가 드는 날에 바뀌는 것으로 셈했어요.']
  ];
  const title = '오늘 무슨 날 — 오늘 음력 며칠·간지·절기, 1월~12월 기념일';
  const desc = `오늘이 무슨 날인지, 음력 며칠인지, 일진(간지)과 다음 절기까지 바로 보여요. ${Y}년 1월부터 12월까지 기념일과 매월 14일 기념일도 달마다 볼 수 있어요.`;
  const body = `${CSS}
<div class="overline">생일첩 · 오늘</div>
<h1>오늘 무슨 날?</h1>
<div class="lb-next" id="td-top" style="margin-top:12px" aria-live="polite">${T.topHtml(t, t, D, L)}</div>
${ctl(t, '하루 전', '하루 뒤')}
<div class="facts b6" id="td-facts">${T.factsHtml(t, D, L)}</div>
<p class="cta"><a id="td-md" href="${c.mdUrl(t.m, t.d)}">${T.md(t)}에 태어난 사람은?</a></p>
<section id="td-soon">
<h2 id="td-soon-h">다가오는 기념일</h2>
<table class="td-t"><tbody id="td-soon-b">${T.soonRows(t, D, L)}</tbody></table>
</section>
<section id="months">
<h2>월별 기념일</h2>
<nav class="grid g6 td-g" aria-label="달 고르기">${Array.from({ length: 12 }, (_, i) => `<a href="#m${i + 1}"${i + 1 === t.m ? ' class="cur"' : ''}>${i + 1}월</a>`).join('')}</nav>
${Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<div class="td-m" id="m${m}"><h3>${m}월 기념일 <small id="td-y${m}">${my(m)}년</small></h3><table class="td-t td-mt"><tbody id="td-m${m}">${T.monthRows(my(m), m, D, L, t)}</tbody></table></div>`).join('\n')}
<p class="note">정부 기념일은 <a href="${LAW1}" rel="noopener">각종 기념일 등에 관한 규정</a> 별표 1(2026년 11월 26일 시행), 법으로 정한 날은 <a href="https://www.law.go.kr/" rel="noopener">국가법령정보센터</a>에서 법마다 확인했어요. 복날·한식·단오 날짜는 <a href="https://astro.kasi.re.kr/life/post/calendarData?year=${ALMANAC[Y] ? Y : 2027}" rel="noopener">한국천문연구원 월력요항</a>과 맞춰 봤어요. 갑자기 정해지는 임시공휴일은 빠져 있어요.</p>
</section>
<section id="d14">
<h2>매월 14일 기념일</h2>
<table class="td-t td-mt"><tbody>${T.M14.map(([m, n, s]) => `<tr><td>${m}월 14일</td><td><b>${n}</b><small>${s}</small></td></tr>`).join('')}</tbody></table>
<p class="note"><a href="/day14/">발렌타인데이·화이트데이 며칠 남았나 보기</a></p>
<p class="note">법으로 정한 날은 아니고 연인이나 친구끼리 챙기는 날이에요. 8월과 10월은 다르게 부르는 곳도 있어요. <a href="https://www.seoul.co.kr/news/plan/2006/06/14/20060614026003" rel="noopener">서울신문</a>과 <a href="https://opendict.korean.go.kr/" rel="noopener">우리말샘</a>을 봤어요.</p>
<p class="note">10월 25일 <a href="https://www.korea.kr/news/policyNewsView.do?newsId=148879058" rel="noopener">독도의 날</a>도 정부 기념일 표에는 없고 민간에서 챙겨요. 11월 11일은 농업인의 날이면서 <a href="https://www.korea.kr/news/policyNewsView.do?newsId=148954519" rel="noopener">가래떡데이</a>예요.</p>
</section>
${faqHtml(faq)}
<p class="note"><a href="/week/">오늘 몇 주차</a> · <a href="/cal/${Y}/">${Y}년 달력·공휴일</a> · <a href="/lunar/">음력 생일 양력으로</a> · <a href="/dday/">디데이 계산기</a></p>
<script type="application/json" id="td-data">${JSON.stringify(D)}</script>
<script src="/js/lunar.js" defer></script><script src="/js/today.js" defer></script>
`;
  c.lastmod[url] = '2026-12-28';
  c.write(url, c.shell({ url, title, desc, body, jsonld: [c.crumbs([{ name: '생일첩', url: '/' }, { name: '오늘 무슨 날', url }]), c.faqLd(faq)] }));
}

function weekPage(c, t) {
  const url = '/week/', A = t.y, B = t.y + 1, w = T.weekOf(t), F = t.m >= 10 ? B : A;
  const jm = t.m >= 10 ? 1 : t.m, one = T.weekOf(T.date(F, 1, 1)), first = T.weekStart(F, 1);
  const mrows = (() => { const out = []; for (let o = T.weekOf(T.date(F, jm, 1)).from; o.y < F || (o.y === F && o.m <= jm); o = T.add(o, 7)) { const x = T.weekOf(o); out.push(`<tr><td><b>${x.y !== F ? `${x.y}년 ` : ''}${x.w}주차</b></td><td>${T.span(x.from, x.to)}</td><td>${x.mm}월 ${T.NTH[x.mw]} 주</td></tr>`); } return out.join(''); })();
  const faq = [
    [`${F}년 1주차는 언제부터인가요?`, `${first.y}년 ${T.mdw(first)}부터예요. ${F}년 1월 1일은 ${one.y}년 ${one.w}주차에 들어가요. 새해 첫 목요일이 든 주가 1주차라서요.`],
    [`${A}년과 ${B}년은 몇 주까지 있나요?`, `${A}년은 ${T.weeksIn(A)}주, ${B}년은 ${T.weeksIn(B)}주까지 있어요. 1년은 보통 52주이고 몇 해에 한 번 53주가 돼요.`],
    ['몇 월 몇째 주는 어떻게 세나요?', '그 주 목요일이 든 달로 세요. 1일이 월·화·수·목이면 그 주가 첫째 주, 금·토·일이면 앞 달의 마지막 주예요. 1일이 든 주를 바로 첫째 주로 세는 곳도 있으니 약속을 잡을 때는 날짜를 같이 적는 게 좋아요.'],
    ['엑셀에서 주차는 어떻게 구하나요?', '=ISOWEEKNUM(A1)을 쓰면 이 쪽과 같은 주차가 나와요. =WEEKNUM(A1)은 1월 1일이 든 주를 1주로 치고 일요일부터 세서 숫자가 다를 수 있어요. =WEEKNUM(A1,21)로 쓰면 같아져요.']
  ];
  const title = `오늘 몇 주차 — ${A}년·${B}년 주차 계산과 주차표`;
  const desc = `오늘이 올해 몇 주차인지, 몇 월 몇째 주인지 바로 보여요. 날짜로 주차를 찾고, 주차를 고르면 날짜가 나와요. ${A}년과 ${B}년 주차표도 있어요.`;
  const tab = (y, on) => `<label><input type="radio" name="wt" value="${y}"${on ? ' checked' : ''}><span>${y}년</span></label>`;
  const table = (y) => `<div data-wt="${y}"><h3>${y}년 주차표 (${T.weeksIn(y)}주)</h3><table class="td-t wk-t"><thead><tr><th>주차</th><th>월요일 ~ 일요일</th><th>몇째 주</th></tr></thead><tbody data-wy="${y}">${T.weekRows(y, t)}</tbody></table></div>`;
  const body = `${CSS}
<div class="overline">생일첩 · 오늘</div>
<h1>오늘 몇 주차?</h1>
<div class="lb-next" id="td-top" style="margin-top:12px" aria-live="polite">${T.weekTop(t, t)}</div>
${ctl(t, '한 주 전', '한 주 뒤')}
<div class="facts wk-fa" id="td-facts">${T.weekFacts(t)}</div>
<section id="wk-sel">
<h2>주차로 날짜 찾기</h2>
<div class="form"><div class="wk-f"><label>해<select id="wk-y">${Array.from({ length: 7 }, (_, i) => A - 3 + i).map((y) => `<option value="${y}"${y === w.y ? ' selected' : ''}>${y}년</option>`).join('')}</select></label><label>주차<select id="wk-w">${Array.from({ length: T.weeksIn(w.y) }, (_, i) => `<option value="${i + 1}"${i + 1 === w.w ? ' selected' : ''}>${i + 1}주차</option>`).join('')}</select></label></div>
<p class="wk-o" id="wk-out" aria-live="polite">${T.rangeHtml(w.y, w.w)}</p></div>
</section>
<section>
<h2>${F}년 ${jm}월은 몇 주차?</h2>
<table class="td-t wk-t"><tbody>${mrows}</tbody></table>
</section>
<section id="table">
<h2>주차표</h2>
<div class="my-seg" id="wk-tabs" role="radiogroup" aria-label="해 고르기" hidden>${tab(A, F === A)}${tab(B, F === B)}</div>
${table(A)}
${table(B)}
</section>
<section>
<h2>주차를 세는 기준</h2>
<div class="facts f3">
<div class="fact"><small>한 주의 시작</small><b>월요일</b><i>일요일에 끝나요</i></div>
<div class="fact"><small>1주차</small><b>첫 목요일</b><i>그 목요일이 든 주</i></div>
<div class="fact"><small>한 해</small><b>52~53주</b><i>해마다 달라요</i></div>
</div>
<p class="note">국제표준 ISO 8601의 셈이에요. <a href="https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#weeks" rel="noopener">WHATWG의 주차 설명</a>과 <a href="https://support.microsoft.com/ko-kr/office/weeknum-함수-e5c43a03-b4ab-426c-b411-b18c13c75340" rel="noopener">마이크로소프트 WEEKNUM 도움말</a>에서 확인했어요.</p>
</section>
${faqHtml(faq)}
<p class="note"><a href="/today/">오늘 무슨 날</a> · <a href="/cal/${F}/">${F}년 달력·공휴일</a> · <a href="/pregnancy/">임신 주수 계산기</a> · <a href="/dday/">디데이 계산기</a></p>
<script src="/js/today.js" defer></script>
`;
  c.lastmod[url] = '2026-12-28';
  c.write(url, c.shell({ url, title, desc, body, jsonld: [c.crumbs([{ name: '생일첩', url: '/' }, { name: '오늘 몇 주차', url }]), c.faqLd(faq)] }));
}

export default function (c) {
  const t = T.date(c.today.y, c.today.m, c.today.d);
  todayPage(c, t);
  weekPage(c, t);
}
