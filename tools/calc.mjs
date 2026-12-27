/* 생일첩 날짜 계산기 — 전역일(/army/), 연애 기념일(/couple/), 결혼기념일(/wedding/), 수능 D-day(/suneung/)
 * 계산은 src/js/calc.js 의 K 를 그대로 불러 쓴다(브라우저와 같은 코드). 여기서는 설명 글과 빌드 시점 예시 표를 만든다.
 * build.mjs 가 헬퍼를 담은 컨텍스트로 buildCalc(c) 를 호출한다. */
import { createRequire } from 'node:module';
import { SUNEUNG } from '../data/suneung.mjs';

const require = createRequire(import.meta.url);
export const K = require('../src/js/calc.js');

/* 이 네 페이지의 글을 마지막으로 고친 날 — 사이트맵 lastmod. 글·기준을 고칠 때만 바꾼다 */
export const CALC_DATE = '2026-12-28';
export const CALC_URLS = ['/army/', '/couple/', '/wedding/', '/suneung/'];
const MMA_URL = 'https://www.mma.go.kr/contents.do?mc=usr0000041';
const STDICT_URL = 'https://stdict.korean.go.kr/';

export function buildCalc(c) {
  const { shell, write, crumbs, faqLd, today, lastmod, SITE } = c;
  const T = K.date(today.y, today.m, today.d);
  const W = (o) => K.WD[o.w];
  const wdCls = (w) => (w === 0 ? 'sun' : w === 6 ? 'sat' : '');
  const dW = (o) => `${K.fmt(o)} (${W(o)})`;
  const tdW = (o) => `<td>${K.fmt(o)}</td><td class="${wdCls(o.w)}">${W(o)}</td>`;
  const faqHtml = (faq) => `<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n')}\n</section>`;
  const app = (name, url) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: SITE + url, applicationCategory: 'UtilityApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' } });
  const page = ({ url, name, title, desc, body, faq, extraBody }) => {
    lastmod[url] = CALC_DATE;
    write(url, shell({ url, title, desc, body, extraBody: (extraBody || '') + '<script src="/js/calc.js" defer></script>', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name, url }]), app(name, url), faqLd(faq)] }));
  };
  const others = (cur) => `<p class="note">${[['/army/', '전역일 계산기'], ['/couple/', '연애 기념일 계산기'], ['/wedding/', '결혼기념일 계산기'], ['/suneung/', '수능 D-day'], ['/age/', '만 나이 계산기'], ['/dday/', '디데이·100일 계산기']].filter(([u]) => u !== cur).map(([u, n]) => `<a href="${u}">${n}</a>`).join(' · ')}</p>`;

  /* ---------- 전역일 계산기 ---------- */
  function armyPage() {
    const url = '/army/';
    const S = K.SERVICES;
    const ex = [
      ['보통', K.date(2025, 5, 12), 18, '18개월 뒤 같은 날(2026년 11월 12일)의 하루 전'],
      ['월말 입대', K.date(2025, 8, 31), 18, '18개월 뒤인 2027년 2월에는 31일이 없어 그 달 말일'],
      ['윤년', K.date(2026, 8, 30), 18, '18개월 뒤인 2028년 2월에는 30일이 없어 말일인 2월 29일(윤년)'],
      ['1일 입대', K.date(2026, 3, 1), 21, '공군 21개월. 2027년 12월 1일의 하루 전']
    ];
    /* 오늘 전역하는 사람의 입대일 (없거나 여럿일 수 있다) */
    const starts = (months) => { const out = []; for (let i = -4; i <= 4; i++) { const idx = T.y * 12 + (T.m - 1) - months; const y = Math.floor(idx / 12), m = idx % 12 + 1; const s = K.addDays(K.date(y, m, Math.min(T.d, K.dim(y, m))), i); if (K.diff(K.termEnd(s, months), T) === 0) out.push(s); } return out; };
    const title = '전역일 계산기 — 입대일로 전역일·남은 날·복무율 (육군·해군·공군·해병대·사회복무요원)';
    const desc = '입대일과 군별을 고르면 전역일과 요일, 남은 날(D-day), 복무율을 계산합니다. 육군·해병대 18개월, 해군 20개월, 공군·사회복무요원 21개월. 병무청 복무기간 기준, 월말 입대와 윤년도 반영.';
    const faq = [
      ['전역일은 어떻게 계산하나요?', '입대한 날에 복무 개월수를 더하고 하루를 빼요. 육군 2025년 5월 12일 입대면 18개월 뒤 하루 전인 2026년 11월 11일이에요.'],
      ['31일에 입대하면 전역일은 언제인가요?', '그 달에 31일이 없으면 말일에 전역해요. 2025년 8월 31일 육군 입대면 2027년 2월 28일이에요.'],
      ['복무율은 어떻게 계산하나요?', '지금까지 지낸 날을 전체 복무일로 나눈 값이에요. 전역하는 날 100%가 돼요.'],
      ['사회복무요원 소집해제일도 계산되나요?', '돼요. 군별에서 사회복무요원을 고르고 소집일을 넣으세요.'],
      ['진급일은 왜 안 나오나요?', '진급 기준을 공식 자료로 확인하지 못해서 뺐어요. 조기 전역도 마찬가지예요.']
    ];
    const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>전역일 계산기</h1>
<p class="lead">입대한 날만 넣으면 전역일과 남은 날이 나와요. 넣은 날짜는 직접 저장할 때만 남아요.</p>
<form class="form" id="army-form">
  <label class="frow-label">입대일 <input type="date" name="start" min="1990-01-01" max="2100-12-31" aria-label="입대일"></label>
  <label class="frow-label">군별 <select name="type" aria-label="군별">${S.map((s) => `<option value="${s.id}">${s.name} (${s.months}개월)</option>`).join('')}</select></label>
  <button type="submit">전역일 계산하기</button>
</form>
<div id="army-out" class="out" hidden></div>
<section>
<h2>군별 복무기간</h2>
<div class="tw"><table><thead><tr><th>구분</th><th>복무기간</th><th>${K.fmt(T)} 입대라면</th><th>요일</th></tr></thead><tbody>
${S.map((s) => { const e = K.termEnd(T, s.months); return `<tr><td><b>${s.name}</b></td><td>${s.months}개월</td>${tdW(e)}</tr>`; }).join('\n')}
</tbody></table></div>
<p class="note">복무기간은 <a href="${MMA_URL}" rel="noopener">병무청 병역이행안내 '복무기간' 표</a>를 따랐어요(2026년 11월 확인). 산업기능요원은 현역 34개월·보충역 23개월, 전문연구요원은 36개월이에요.</p>
</section>
<section>
<h2>오늘 전역하는 사람은 언제 입대했을까</h2>
<div class="tw"><table><thead><tr><th>구분</th><th>입대일</th></tr></thead><tbody>
${S.map((s) => `<tr><td><b>${s.name}</b></td><td>${starts(s.months).map(dW).join(', ') || '해당하는 날 없음'}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="note">${K.fmt(T)} 기준이에요. 말일에는 입대일이 여러 날일 수 있어요.</p>
</section>
<section>
<h2>계산 방법</h2>
<p>입대일에 복무 개월수를 더한 날의 <strong>하루 전</strong>이에요. 그 달에 같은 날짜가 없으면 말일로 봐요.</p>
<p>남은 날은 오늘을 빼고 세서, 전역하는 날이 D-day예요.</p>
<p class="callout">조기 전역, 징계, 전역 전 휴가는 사람마다 달라서 넣지 않았어요. 정확한 날은 부대나 병무청에서 확인하세요.</p>
</section>
${faqHtml(faq)}
${others(url)}
`;
    page({ url, name: '전역일 계산기', title, desc, body, faq });
  }

  /* ---------- 연애 기념일 계산기 ---------- */
  function couplePage() {
    const url = '/couple/';
    const picks = [['100일', 'day', 100], ['200일', 'day', 200], ['300일', 'day', 300], ['1주년', 'year', 1], ['500일', 'day', 500], ['2주년', 'year', 2], ['1,000일', 'day', 1000]];
    const at = (start, kind, n, inc) => (kind === 'year' ? K.addYears(start, n) : K.addDays(start, n - (inc ? 1 : 0)));
    const leap = K.date(2024, 2, 29);
    const title = '연애 기념일 계산기 — 사귄 날로 100일·200일·1주년·1000일 날짜와 요일';
    const desc = '사귄 날을 넣으면 100일·200일·300일·1주년·500일·1000일이 며칠 무슨 요일인지, 오늘이 며칠째인지 계산합니다. 사귄 날을 1일로 세는 방식이 기본이고, 다음 날부터 세는 방식으로 바꿀 수 있습니다.';
    const faq = [
      ['100일은 사귄 날부터 어떻게 세나요?', '보통 사귄 날을 1일로 세요. 그러면 100일은 99일 뒤예요. 다음 날부터 세고 싶으면 위에서 체크를 끄세요. 하루씩 늦어져요.'],
      ['1주년과 365일은 같은 날인가요?', '하루 달라요. 1주년은 다음 해 같은 날짜이고, 365일째는 그 전날이에요. 사이에 2월 29일이 끼면 이틀 차이가 나요.'],
      ['1000일은 몇 년쯤인가요?', '2년 9개월쯤이에요. 2주년이 지나고 아홉 달쯤 뒤에 와요.'],
      ['2월 29일에 사귀기 시작했으면 주년은 언제인가요?', '2월 29일이 없는 해에는 2월 28일로 셈해요. 3월 1일에 챙겨도 괜찮으니 둘이 정하세요.']
    ];
    const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>연애 기념일 계산기</h1>
<p class="lead">사귄 날만 넣으면 다가오는 기념일이 줄줄이 나와요. 넣은 날짜는 직접 저장할 때만 남아요.</p>
<form class="form" id="couple-form">
  <label class="frow-label">사귄 날 <input type="date" name="start" min="1950-01-01" max="2100-12-31" aria-label="사귄 날"></label>
  <label class="frow-label chk"><input type="checkbox" name="inclusive" checked> 사귄 날을 1일로 세기 (끄면 다음 날부터)</label>
  <button type="submit">기념일 계산하기</button>
</form>
<div id="couple-out" class="out" hidden></div>
<section>
<h2>오늘부터 1일이라면</h2>
<table class="jc-t"><thead><tr><th>기념일</th><th>날짜</th><th></th></tr></thead><tbody>
${picks.map(([label, kind, n]) => { const a = at(T, kind, n, true); return `<tr><td><b>${label}</b></td><td>${K.fmt(a)}</td><td>${W(a)}요일</td></tr>`; }).join('\n')}
</tbody></table>
</section>
<section>
<h2>오늘이 기념일인 커플</h2>
<table class="jc-t"><thead><tr><th>오늘이</th><th>사귄 날</th><th></th></tr></thead><tbody>
${picks.map(([label, kind, n]) => { const s = kind === 'year' ? K.date(T.y - n, T.m, Math.min(T.d, K.dim(T.y - n, T.m))) : K.addDays(T, -(n - 1)); return `<tr><td><b>${label}</b></td><td>${K.fmt(s)}</td><td>${W(s)}요일</td></tr>`; }).join('\n')}
</tbody></table>
<p class="note">${K.fmt(T)} 기준이에요. 사귄 날을 1일로 셌어요.</p>
</section>
${faqHtml(faq)}
${others(url)}
`;
    page({ url, name: '연애 기념일 계산기', title, desc, body, faq });
  }

  /* ---------- 결혼기념일 계산기 ---------- */
  function weddingPage() {
    const url = '/wedding/';
    const names = Object.keys(K.WEDDING_NAMES).map(Number);
    const ex = K.date(2017, 5, 20), exR = K.wedding(ex, T);
    const leap = K.date(2020, 2, 29);
    const title = '결혼기념일 계산기 — 몇 주년인지, 다음 기념일 날짜·요일, 결혼한 지 며칠';
    const desc = '결혼한 날을 넣으면 올해가 결혼 몇 주년인지, 다음 결혼기념일의 날짜와 요일, D-day, 결혼한 지 며칠째인지 계산합니다. 은혼식(25주년)·금혼식(50주년) 같은 기념일 이름과 해당 연도 표 포함.';
    const faq = [
      ['결혼 몇 주년인지는 어떻게 세나요?', '올해에서 결혼한 해를 빼면 돼요. 2017년에 결혼했으면 2027년이 10주년이에요.'],
      ['은혼식과 금혼식은 몇 주년인가요?', '은혼식은 25주년, 금혼식은 50주년이에요. 60주년은 금강혼식인데, 우리말로는 회혼이라고 해요.'],
      ['지혼식·면혼식 같은 이름은 왜 자료마다 다른가요?', '서양에서 들어온 이름이라 나라마다 조금씩 달라요. 여기에는 표준국어대사전에 실린 것만 적었어요.'],
      ['2월 29일에 결혼했으면 기념일은 언제인가요?', '2월 29일이 없는 해에는 2월 28일로 셈해요. 3월 1일에 기념하는 부부도 있어요.'],
      ['결혼기념일은 혼인신고일과 결혼식 날 중 무엇으로 하나요?', '정해진 건 없어요. 결혼식 올린 날로 하는 집이 많아요.']
    ];
    const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>결혼기념일 계산기</h1>
<p class="lead">결혼한 날만 넣으면 올해 몇 주년인지 나와요. 넣은 날짜는 직접 저장할 때만 남아요.</p>
<form class="form" id="wedding-form">
  <label class="frow-label">결혼한 날 <input type="date" name="start" min="1900-01-01" max="2100-12-31" aria-label="결혼한 날"></label>
  <button type="submit">결혼기념일 계산하기</button>
</form>
<div id="wedding-out" class="out" hidden></div>
<section>
<h2>${T.y}년에 맞는 결혼기념일</h2>
<div class="tw"><table><thead><tr><th>결혼한 해</th><th>${T.y}년에</th><th>이름</th></tr></thead><tbody>
${names.map((n) => `<tr><td><b>${T.y - n}년</b></td><td>${n}주년</td><td>${K.WEDDING_NAMES[n]}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="note">이름과 주년은 <a href="${STDICT_URL}" rel="noopener">표준국어대사전</a>을 따랐어요. 금강혼식은 75주년으로 치기도 해요.</p>
</section>
${faqHtml(faq)}
${others(url)}
`;
    page({ url, name: '결혼기념일 계산기', title, desc, body, faq });
  }

  /* ---------- 수능 D-day ---------- */
  function suneungPage() {
    const url = '/suneung/';
    const list = SUNEUNG.map((s) => ({ ...s, e: K.date(...s.exam), sc: K.date(...s.score) })).map((s) => ({ ...s, left: K.diff(T, s.e), iso: s.exam.map((n, i) => (i ? String(n).padStart(2, '0') : n)).join('-') }));
    const coming = list.filter((s) => s.left >= 0);
    const main = coming[0] || list[list.length - 1];
    const dd = (s) => (s.left < 0 ? '끝남' : K.dday(s.left));
    const nth = (o) => `${o.m}월 ${['첫째', '둘째', '셋째', '넷째', '다섯째'][Math.floor((o.d - 1) / 7)]} ${W(o)}요일`;
    const marks = [300, 200, 100, 50, 30, 10, 1], pad2 = (n) => String(n).padStart(2, '0'), sd = (o) => `<span class="su-n">${o.y}. ${o.m}. ${o.d}. (${W(o)})</span>`;
    list.sort((a, b) => (a === main ? -1 : b === main ? 1 : 0));   /* 다가오는 시험을 앞에 — 끝난 시험은 표에만 (2026-12-26) */
    const title = `수능 D-day — ${list.map((s) => s.name).join('·')} 수능 날짜와 남은 날`;
    const desc = `${list.map((s) => `${s.name} 수능은 ${dW(s.e)}`).join(', ')}입니다. 오늘 기준 D-day와 남은 시간, 성적 통지일, D-300부터 D-1까지 날짜를 한눈에. 교육부 발표 기준.`;
    const faq = [
      ...list.map((s) => [`${s.name} 수능은 언제인가요?`, `${dW(s.e)}입니다. 성적은 ${dW(s.sc)}에 통지됩니다. ${s.grade3}년생이 고3으로 치르는 시험입니다.`]),
      [`${main.name} 수능 100일 전은 언제인가요?`, `${dW(K.addDays(main.e, -100))}입니다. 시험일에서 100일을 거꾸로 센 날짜입니다.`],
      [`왜 ${main.name} 수능을 ${main.e.y}년에 보나요?`, `학년도는 대학에 입학하는 해를 가리킵니다. ${main.e.y + 1}년 3월에 입학할 사람이 ${main.e.y}년 ${main.e.m}월에 치르는 시험이라 ${main.name} 수능이라고 부릅니다.`],
      ['그다음 해 수능 날짜는 왜 없나요?', '교육부가 날짜를 발표한 학년도만 실었습니다. 새 날짜가 발표되면 추가합니다.']
    ];
    const body = `
<div class="overline">생일첩 · 디데이</div>
<h1>수능 D-day</h1>
<div class="su-big" data-suneung="${main.iso}">
  <small>${main.name} 수능</small>
  <b data-k="dday">${dd(main)}</b>
  <span>${dW(main.e)}</span>
  <i data-k="count">${main.left > 0 ? main.left + '일 남음' : main.left === 0 ? '오늘이 시험일입니다' : '시험이 끝났습니다'}</i>
</div>
<h2 class="su-h">앞으로 이런 날이 와요</h2>
<ol class="su-line">
${marks.map((n) => [n, K.addDays(main.e, -n)]).filter(([, o]) => K.diff(T, o) > 0).map(([n, o]) => `<li data-day="${o.y}-${pad2(o.m)}-${pad2(o.d)}"><b>D-${n}</b><span>${dW(o)}</span></li>`).join('\n')}
<li class="on"><b>수능</b><span>${dW(main.e)}</span></li>
<li><b>성적</b><span>${dW(main.sc)}</span></li>
</ol>
<section>
<h2>수능 날짜</h2>
<div class="tw"><table><thead><tr><th>학년도</th><th>시험일</th><th>성적 통지</th><th>고3</th></tr></thead><tbody>
${list.map((s) => `<tr><td><b>${s.name}</b></td><td>${sd(s.e)}</td><td><span class="su-n">${s.sc.m}. ${s.sc.d}. (${W(s.sc)})</span></td><td><a href="/school/${s.grade3}/">${s.grade3}년생</a></td></tr>`).join('\n')}
</tbody></table></div>
<p class="note">${new Set(list.map((s) => nth(s.e))).size === 1 ? `${list.length > 1 ? '모두 ' : ''}${nth(list[0].e)}` : list.map((s) => `${s.name} 수능은 ${nth(s.e)}`).join(', ')}입니다. 고3 출생연도는 재수·조기입학 없이 다닌 경우입니다.</p>
<p class="note">출처: ${list.map((s) => `<a href="${s.href}" rel="noopener">${s.src}</a>`).join(' · ')}. 원서 접수 기간과 시간표 같은 세부 일정은 <a href="https://www.suneung.re.kr/" rel="noopener">한국교육과정평가원 수능 누리집</a>의 시행기본계획·세부계획에서 확인하세요.</p>
</section>
${faqHtml(faq)}
<p class="note"><a href="/school/">학년 계산기 — 출생연도별 수능 연도·학번</a> · <a href="/dday/">디데이·100일 계산기</a> · <a href="/age/">만 나이 계산기</a></p>
`;
    page({ url, name: '수능 D-day', title, desc, body, faq });
  }

  armyPage();
  couplePage();
  weddingPage();
  suneungPage();
}
