/* 생일첩 /age/names/ 나이별 이름 · /age/law/ 몇 살부터 · /generation/ 세대 나이 (2026-12-28). 자료·셈은 src/js/ages.js.
 * 법 조문은 국가법령정보센터 현행 조문을 2026-12-28 에 열어 확인. 법이 바뀌면 LAW 와 CHECKED 를 함께 고친다.
 * 주민등록증·운전면허·성년·연금 같은 나이는 data/school.mjs 의 legalAges, 연금 나이는 data/meta.mjs 의 pensionAge 를 그대로 쓴다 */
import { createRequire } from 'node:module';
import { legalAges } from '../data/school.mjs';
import { pensionAge } from '../data/meta.mjs';

const require = createRequire(import.meta.url);
export const A = require('../src/js/ages.js');
const CHECKED = '2026년 12월 28일';
const law = (name, art, text) => [`${text || name} 제${art}조`, `https://www.law.go.kr/${encodeURI(`법령/${name.replace(/ /g, '')}/제${art}조`)}`];
const NPS = ['국민연금공단', 'https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0056M0.do'];
/* [[1952, 60], [1956, 61], …, [null, 65]] */
export const PENSION = (() => { const s = []; for (let y = 1930; y <= 2000; y++) { const a = pensionAge(y); if (s.length && s[s.length - 1][1] === a) s[s.length - 1][0] = y; else s.push([y, a]); } s[s.length - 1][0] = null; return s; })();
const L = Object.fromEntries(legalAges(2000).map((r) => [r.key, r]));
const of = (key, o) => ({ key, age: L[key].age, basis: L[key].basis, ...o });
export const LAW = [
  { key: 'chok', name: '촉법소년', age: 10, basis: '만', until: 14, untilBasis: '만', label: '만 10~13세', note: '형사처벌 대신 소년부 보호사건으로 다뤄요', src: [law('소년법', 4), law('형법', 9)] },
  { key: 'work', name: '아르바이트', age: 15, basis: '만', note: '중학교에 다니면 만 18세 전에는 취직인허증이 있어야 해요', src: [law('근로기준법', 64)] },
  of('moped', { name: '원동기 면허', note: '원동기장치자전거', src: [law('도로교통법', 82)] }),
  of('id', { name: '주민등록증 발급', note: '만 17세가 되면 신청해요', src: [law('주민등록법', 24)] }),
  of('drive', { name: '운전면허', note: '1종·2종 보통', src: [law('도로교통법', 82)] }),
  of('vote', { name: '투표', note: '국회의원·지방선거 출마도 만 18세부터', src: [law('공직선거법', 15), law('공직선거법', 16)] }),
  of('marry', { name: '혼인', note: '만 19세 전에는 부모 동의가 있어야 해요', src: [law('민법', 807), law('민법', 808)] }),
  of('pension-join', { name: '국민연금 가입', until: 60, untilBasis: '만', note: '만 60세 전까지', src: [law('국민연금법', 6)] }),
  of('youth', { name: '술·담배 사기', note: '청소년 관람불가 영화도 같아요', src: [law('청소년 보호법', 2), law('영화 및 비디오물의 진흥에 관한 법률', 29, '영화비디오법')] }),
  of('draft', { name: '병역판정검사', male: true, note: '남성. 일부는 20세가 되는 해에 받아요', src: [law('병역법', 11)] }),
  of('adult', { name: '성인(성년)', note: '부모 동의 없이 계약할 수 있는 나이', src: [law('민법', 4)] }),
  { key: 'young', name: '청년', age: 19, basis: '만', until: 35, untilBasis: '만', label: '만 19~34세', note: '청년기본법 기준. 사업이나 지역 조례마다 다를 수 있어요', src: [law('청년기본법', 3)] },
  { key: 'civil', name: '민방위', age: 20, basis: '연', until: 40, untilBasis: '연', label: '연 20~40세', male: true, note: '남성. 군인·예비군 등은 빠져요', src: [law('민방위기본법', 18)] },
  of('retire', { name: '정년', note: '회사가 정년을 이보다 낮게 둘 수 없어요', src: [law('고용상 연령차별금지 및 고령자고용촉진에 관한 법률', 19, '고령자고용법')] }),
  of('senior', { name: '경로우대', note: '교통·고궁·박물관 요금 할인이나 무료', src: [law('노인복지법', 26)] }),
  { key: 'basic', name: '기초연금', age: L.senior.age, basis: '만', note: '65세 이상 가운데 소득 하위 70% 수준까지', src: [law('기초연금법', 3)] },
  { key: 'pension', name: '국민연금 수령', byBirth: PENSION, basis: '만', label: `만 ${PENSION[0][1]}~${PENSION[PENSION.length - 1][1]}세`, note: '태어난 해마다 달라요. 10년 이상 냈을 때', src: [NPS] }
];

const DICT = 'https://stdict.korean.go.kr/';
const STAT = 'https://mods.go.kr/board.es?mid=a90401000000&bid=11918&act=view&list_no=417488';
const SEOUL = 'https://www.si.re.kr/bbs/view.do?key=2024100067&pstSn=2111180002';
const PEW1 = 'https://www.pewresearch.org/short-reads/2019/01/17/where-millennials-end-and-generation-z-begins/';
const PEW2 = 'https://www.pewresearch.org/demographic-definitions/';
const a = (href, t) => `<a href="${href}" target="_blank" rel="nofollow noopener">${t}</a>`;
const STYLE = `<style>.lb-row.ag2{grid-template-columns:1fr 1fr}.lb-row.ag1{grid-template-columns:1fr}.ag-t tr.sub td{background:#FBF3E6}.ag-t td small{display:block;color:var(--muted);font-size:12.5px;line-height:1.5}.ag-t td small a{display:inline-block;padding:3px 0}.ag-t td b{font-size:15px;color:var(--ink)}.ag-a{white-space:nowrap}.ag-t.ag-n td:nth-child(n+2){white-space:nowrap}.ag-t span[lang]{color:var(--muted)}.ag-r{table-layout:fixed}.ag-r td:first-child{width:46%}.ag-t tr{scroll-margin-top:12px}.ag-l{table-layout:fixed}.ag-l th:first-child{width:48%}.ag-l th:nth-child(2){width:27%}.ag-l th{white-space:normal}.ag-l td.ag-a b{font-size:14px}.ag-l td{padding:9px 6px}.ag-q a{min-height:44px}.ag-q a small{white-space:nowrap}.ag-t tr:target td{background:#FBF3E6}</style>`;

export default function (c) {
  const { shell, write, crumbs, faqLd, today, lastmod, Y0 } = c;
  const [Y, O] = A.focus(today);
  const faqHtml = (faq) => `<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, t]) => `<h3>${q}</h3><p>${t}</p>`).join('\n')}\n</section>`;
  const months = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}월</option>`).join('');
  const page = (url, name, title, desc, body, faq) => {
    lastmod[url] = '2026-12-28';
    write(url, shell({ url, title, desc, body: `${STYLE}\n${body}\n<script src="/js/ages.js" defer></script>\n`, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '만 나이 계산기', url: '/age/' }, { name, url }]), faqLd(faq)] }));
  };
  const y = (k) => `<span data-ag="${k}">${k ? O : Y}</span>`;

  /* ---------- 나이별 이름 ---------- */
  {
    const by = (se) => Y - se + 1;
    const faq = [
      ['지천명은 몇 살이에요?', `쉰 살이에요. ${Y}년에는 ${by(50)}년생이 지천명이에요.`],
      ['불혹은 몇 살이에요?', `마흔 살이에요. ${Y}년에는 ${by(40)}년생이 불혹이에요.`],
      ['환갑은 60세예요, 61세예요?', `만으로 60세, 세는나이로 61세예요. ${Y}년에는 ${by(61)}년생이 환갑이에요.`],
      ['고희와 칠순은 달라요?', '둘 다 일흔 살이에요. 종심도 같은 나이를 가리켜요.'],
      ['희수와 미수는 몇 살이에요?', '희수(喜壽)는 일흔일곱 살, 미수(米壽)는 여든여덟 살이에요. 한자가 다른 희수(稀壽)는 일흔 살이에요.']
    ];
    page('/age/names/', '나이별 이름', `지천명·불혹·환갑·고희는 몇 살? 나이별 이름과 한자 (${Y}년)`,
      `약관 20세, 이립 30세, 불혹 40세, 지천명 50세, 이순 60세, 환갑 61세, 고희 70세. ${Y}년에 몇 년생인지 뜻과 한자까지 표로 봐요.`, `
<div class="overline"><a href="/age/">만 나이 계산기</a></div>
<h1>나이별 이름, 지천명은 몇 살?</h1>
<p class="lead">지천명은 50세, 불혹은 40세예요. 모두 세는나이예요.</p>
<div class="grid g3 ag-q" id="ag-quick" data-ag-y="${Y}">${A.quick(Y)}</div>
<p class="note">${y(0)}년에 그 나이가 되는 해예요. 누르면 뜻이 나와요.</p>
<div class="lb-next" id="ag-out" aria-live="polite" hidden></div>
<form class="form lb" id="ag-names" novalidate>
  <div class="my-seg" role="radiogroup" aria-label="어느 해 나이로 볼지"><label><input type="radio" name="b" value="0" checked><span>${y(0)}년 나이</span></label><label><input type="radio" name="b" value="1"><span>${y(1)}년 나이</span></label></div>
  <div class="lb-row ag2"><label>태어난 해<select name="y"><option value="">년</option></select></label><label>세는나이<select name="a"><option value="">살</option></select></label></div>
</form>
<section>
<h2>나이 이름과 한자</h2>
<div class="tw"><table class="ag-t ag-n"><thead><tr><th>이름</th><th>나이</th><th>${y(0)}년</th><th>${y(1)}년</th></tr></thead><tbody id="ag-rows">
${A.namesTable(Y, O, Y0, today.y)}
</tbody></table></div>
<p class="note">뜻은 ${a(DICT, '표준국어대사전')}에서 확인했어요. 산수는 ${a('https://opendict.korean.go.kr/search/searchResult?query=' + encodeURIComponent('산수연'), '우리말샘')}의 ‘산수연’ 풀이를 따랐어요.</p>
<p class="cta"><a href="/janchi/">환갑·칠순·팔순 잔치 날짜 보기</a></p>
</section>
${faqHtml(faq)}
<p class="note"><a href="/age/">만 나이 계산기</a> · <a href="/age/law/">몇 살부터 되나</a> · <a href="/generation/">세대 나이</a></p>`, faq);
  }

  /* ---------- 몇 살부터 ---------- */
  {
    const faq = [
      ['술은 몇 년생부터 살 수 있어요?', `${today.y}년에는 ${today.y - 19}년생까지, ${today.y + 1}년 1월 1일부터는 ${today.y - 18}년생도 살 수 있어요. 생일과 상관없이 19세가 되는 해 1월 1일부터예요.`],
      ['성인 나이는 만 19세인데 술은 왜 먼저 사요?', '민법의 성년은 만 19세 생일부터예요. 술·담배는 청소년 보호법을 따라서 그해 1월 1일부터 풀려요.'],
      ['촉법소년은 몇 살이에요?', `만 10세부터 만 13세까지예요. 만 14세 생일부터는 형사처벌을 받을 수 있어요. ${CHECKED}에 확인한 법이에요.`],
      ['예비군은 몇 살까지예요?', '나이가 아니라 전역한 날로 세요. 병은 전역한 다음 날부터 8년이 되는 해 12월 31일까지예요.'],
      ['청년 나이는 몇 살까지예요?', '청년기본법으로는 만 19세부터 만 34세까지예요. 지원 사업이나 지역 조례는 다르게 정하기도 해서 공고를 한 번 더 보세요.']
    ];
    page('/age/law/', '몇 살부터', '몇 살부터? 술·운전면허·주민등록증·촉법소년·청년·연금 나이',
      '술은 연 19세, 운전면허와 투표는 만 18세, 주민등록증은 만 17세부터예요. 태어난 해를 고르면 이미 된 것과 앞으로 될 것이 연도로 나와요.', `
<div class="overline"><a href="/age/">만 나이 계산기</a></div>
<h1>몇 살부터 되나, 법으로 정한 나이</h1>
<p class="lead">술은 19세가 되는 해 1월 1일부터, 운전면허와 투표는 만 18세, 주민등록증은 만 17세부터예요.</p>
<form class="form lb" id="ag-law" novalidate>
  <div class="lb-row ag2"><label>태어난 해<select name="y"><option value="">년</option></select></label><label>월 (몰라도 돼요)<select name="m"><option value="">월</option>${months}</select></label></div>
  <p class="lb-hint" id="ag-hint" role="status" hidden>아직 오지 않은 달이에요. 다시 골라 주세요.</p>
</form>
<div class="out" id="ag-out" hidden>
<div class="lb-next" id="ag-next" aria-live="polite"></div>
<div id="ag-soon-t"><h3>앞으로 될 것</h3><table class="ag-t ag-r"><tbody id="ag-soon"></tbody></table></div>
<div id="ag-done-t"><h3>이미 된 것</h3><table class="ag-t ag-r"><tbody id="ag-done"></tbody></table><p class="note">지난 해도 지금 법으로 셈했어요. 그때 법은 달랐을 수 있어요.</p></div>
</div>
<section>
<h2>${y(0)}년에는 몇 년생부터?</h2>
<table class="ag-t ag-l"><thead><tr><th>무엇</th><th>나이</th><th>${y(0)}년에 되는 해</th></tr></thead><tbody id="ag-rows" data-ag-y="${Y}">
${A.lawTable(LAW, Y)}
</tbody></table>
<p class="note"><b>만</b>은 생일부터, <b>연</b>은 그 나이가 되는 해 1월 1일부터예요. ${CHECKED}에 국가법령정보센터와 국민연금공단에서 확인했어요.</p>
</section>
<section>
<h2>국민연금 받는 나이</h2>
<table class="ag-t"><thead><tr><th>태어난 해</th><th>받는 나이</th></tr></thead><tbody>
${PENSION.map(([to, age], i) => `<tr><td>${i === 0 ? `${to}년생까지` : to === null ? `${PENSION[i - 1][0] + 1}년생부터` : `${PENSION[i - 1][0] + 1}~${to}년생`}</td><td><b>만 ${age}세</b></td></tr>`).join('\n')}
</tbody></table>
</section>
<section>
<h2>예비군과 민방위</h2>
<div class="facts f3"><div class="fact"><small>예비군(병)</small><b>전역 뒤 8년</b><i>8년이 되는 해 12월 31일까지</i></div><div class="fact"><small>민방위 시작</small><b>연 20세</b><i>그해 1월 1일부터</i></div><div class="fact"><small>민방위 끝</small><b>연 40세</b><i>그해 12월 31일까지</i></div></div>
<p class="note">예비군인 동안에는 민방위에서 빠져요. ${a(law('예비군법', 3)[1], '예비군법 제3조')} · ${a(law('민방위기본법', 18)[1], '민방위기본법 제18조')}</p>
</section>
${faqHtml(faq)}
<p class="note"><a href="/age/">만 나이 계산기</a> · <a href="/school/">학년 계산기</a> · <a href="/army/">전역일 계산기</a> · <a href="/age/names/">나이별 이름</a></p>
<script type="application/json" id="ag-data">${JSON.stringify(LAW).replace(/</g, '\\u003c')}</script>`, faq);
  }

  /* ---------- 세대 나이 ---------- */
  {
    const g = Object.fromEntries(A.GENS.map((x) => [x.k, x]));
    const faq = [
      ['MZ세대는 몇 년생이에요?', `1980년생부터 2009년생까지로 봤어요. ${Y}년에 ${A.ageSpan(1980, 2009, Y)}예요. 통계청 글처럼 Z세대를 2005년생까지만 세는 자료도 있어요.`],
      ['X세대는 몇 살이에요?', `1964~1979년생으로 ${Y}년에 ${A.ageSpan(g.x.a, g.x.b, Y)}예요. 서울연구원처럼 1970년대생만 X세대로 보는 곳도 있어요.`],
      ['Z세대와 알파세대는 어디서 갈려요?', '여기서는 2009년생까지 Z세대, 2010년생부터 알파세대로 나눴어요.']
    ];
    page('/generation/', '세대 나이', `MZ세대·X세대·Z세대·알파세대 나이, 몇 년생까지? (${Y}년)`,
      `MZ세대는 1980~2009년생, X세대는 1964~1979년생, 알파세대는 2010년생부터예요. 태어난 해를 고르면 어느 세대인지 ${Y}년 나이와 함께 나와요.`, `
<div class="overline"><a href="/age/">만 나이 계산기</a></div>
<h1>세대 나이, 나는 무슨 세대?</h1>
<p class="lead">MZ세대는 1980~2009년생, ${y(0)}년에 <span id="ag-mz">${A.ageSpan(1980, 2009, Y)}</span>예요.</p>
<form class="form lb" id="ag-gen" novalidate><div class="lb-row ag1"><label>태어난 해<select name="y"><option value="">년</option></select></label></div></form>
<div class="lb-next" id="ag-out" aria-live="polite" hidden></div>
<section>
<h2>세대별 태어난 해와 나이</h2>
<table class="ag-t"><thead><tr><th>세대</th><th>태어난 해</th><th>${y(0)}년 나이</th></tr></thead><tbody id="ag-rows" data-ag-y="${Y}">
${A.gensTable(Y)}
</tbody></table>
<p class="note">나이는 그해 생일이 지났을 때 만 나이예요. 1994년생까지는 ${a(STAT, '통계청 통계플러스 2022년 봄호')}, 1995년생부터는 ${a(SEOUL, '서울연구원 카드뉴스')}의 구분을 따랐어요.</p>
</section>
<section>
<h2>자료마다 조금씩 달라요</h2>
<div class="tw"><table class="ag-t"><thead><tr><th>세대</th><th>통계청</th><th>서울연구원</th><th>미국 Pew</th></tr></thead><tbody>
<tr><td><b>베이비붐</b></td><td>1955~1963</td><td>1955~1963</td><td>1946~1964</td></tr>
<tr><td><b>X세대</b></td><td>1964~1979</td><td>1970~1979</td><td>1965~1980</td></tr>
<tr><td><b>밀레니얼</b></td><td>1980~1994</td><td>1980~1994</td><td>1981~1996</td></tr>
<tr><td><b>Z세대</b></td><td>1995~2005</td><td>1995~2009</td><td>1997~</td></tr>
<tr><td><b>알파세대</b></td><td></td><td>2010~</td><td></td></tr>
</tbody></table></div>
<p class="note">법으로 정한 기준은 없어요. 미국 구분은 Pew Research Center의 ${a(PEW1, '2019년 글')}과 ${a(PEW2, '세대 표')}에서 봤어요.</p>
</section>
${faqHtml(faq)}
<p class="note"><a href="/age/">만 나이 계산기</a> · <a href="/age/names/">나이별 이름</a> · <a href="/ddi/">띠</a></p>`, faq);
  }
}
