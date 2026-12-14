/* 생일첩 — 임신 주수·출산 예정일 계산기(/pregnancy/) · 환갑·칠순·팔순 축하 카드(/card/)  (2026-12-13)
 * 계산과 카드 그리기는 src/js/baby.js(브라우저 안에서만). 여기서는 설명 글·예시 표·자료(입춘 시각, 별자리 날짜)를 만든다.
 * build.mjs 가 헬퍼를 담은 컨텍스트로 buildBaby(c) 를 호출한다. */
import { ZODIAC, DDI } from '../data/meta.mjs';

export const BABY_DATE = '2026-12-13';
export const BABY_URLS = ['/pregnancy/', '/card/'];

export function buildBaby(c) {
  const { shell, write, crumbs, faqLd, today, lastmod, SITE, SAJU, fmt, addDays, weekday, WD, ipchunKst, ddiOfYear, num } = c;
  const DREAM = 'https://dream.sajucheop.com';
  const app = (name, url) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: SITE + url, applicationCategory: 'UtilityApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' } });
  const faqHtml = (faq) => `<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n')}\n</section>`;
  const dW = (o) => `${fmt(o.y, o.m, o.d)} (${WD[weekday(o.y, o.m, o.d)].slice(0, 1)})`;
  const page = ({ url, name, title, desc, body, faq, nshop }) => {
    lastmod[url] = BABY_DATE;
    write(url, shell({ url, title, desc, nshop, body: body + faqHtml(faq), extraBody: '<script src="/js/baby.js" defer></script>', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name, url }]), app(name, url), faqLd(faq)] }));
  };

  /* ---------- 임신 주수·출산 예정일 ---------- */
  {
    const url = '/pregnancy/';
    /* 브라우저 계산에 쓸 자료 — 입춘 시각(아기 띠 경계)과 별자리 날짜 */
    const ip = {};
    for (let y = today.y - 1; y <= today.y + 2; y++) { const k = ipchunKst(y); ip[y] = [k.m, k.d, k.hh, k.mm]; }
    const data = { ip, z: ZODIAC.map((z) => [z.slug, z.kor, z.from[0], z.from[1]]), d: DDI.map((d) => [d.slug, d.animal]) };
    /* 예시 — 오늘로부터 4·12·20·30주 전에 마지막 생리를 시작했다면 */
    const ex = [4, 12, 20, 30].map((w) => { const lmp = addDays(today.y, today.m, today.d, -w * 7); const due = addDays(lmp.y, lmp.m, lmp.d, 280); return { w, lmp, due }; });
    const ddiOfDate = (o) => { const k = ipchunKst(o.y); const before = o.m < k.m || (o.m === k.m && o.d < k.d); return ddiOfYear(before ? o.y - 1 : o.y); };
    const ipThis = ipchunKst(today.y + 1);
    const months = [[1, '0주 ~ 4주 6일'], [2, '5주 ~ 8주 6일'], [3, '9주 ~ 12주 6일'], [4, '13주 ~ 16주 6일'], [5, '17주 ~ 20주 6일'], [6, '21주 ~ 24주 6일'], [7, '25주 ~ 28주 6일'], [8, '29주 ~ 32주 6일'], [9, '33주 ~ 36주 6일'], [10, '37주 ~ 40주 6일']];
    const title = '임신 주수 계산기 — 출산 예정일·임신 몇 개월·아기 띠까지 (마지막 생리일로)';
    const desc = '마지막 생리 시작일(또는 출산 예정일)을 넣으면 오늘 임신 몇 주 며칠인지, 출산 예정일과 요일, 남은 날, 임신 개월 수, 아기 띠와 별자리를 계산합니다. 생리 주기도 반영합니다.';
    const faq = [
      ['출산 예정일은 어떻게 계산하나요?', '마지막 생리 시작일에 280일(40주)을 더합니다. 네겔레 법칙이라고 부르는 방법으로, 생리 주기가 28일이라고 보고 계산합니다. 주기가 그보다 길거나 짧으면 그 차이만큼 예정일을 미루거나 당깁니다. 이 계산기는 주기를 넣으면 반영합니다.'],
      ['임신 주수는 언제부터 세나요?', '수정된 날이 아니라 마지막 생리를 시작한 날을 0주 0일로 셉니다. 그래서 임신 사실을 알게 되는 무렵이 보통 4~6주이고, 예정일은 40주 0일입니다.'],
      ['병원에서 말한 주수와 다르면 어느 쪽이 맞나요?', '병원 초음파로 잰 주수가 더 정확합니다. 생리 주기가 불규칙하거나 시작일이 기억과 다를 수 있기 때문입니다. 병원에서 예정일을 받았다면 아래 "출산 예정일로 계산"을 골라 그 날짜를 넣으세요.'],
      ['임신 개월 수는 어떻게 나누나요?', '흔히 4주를 한 달로 보아 0~4주 6일을 1개월, 37~40주 6일을 10개월로 셉니다. 달력의 한 달(30일 안팎)과는 조금 다릅니다.'],
      ['아기 띠는 예정일로 정해지나요?', '띠는 실제로 태어난 날로 정해집니다. 여기서는 예정일에 태어난다고 보고 보여 줍니다. 사주에서는 띠가 바뀌는 날을 설날이 아니라 입춘으로 보므로, 예정일이 1월~2월 초라면 입춘 전후로 띠가 달라질 수 있습니다.'],
      ['입력한 날짜는 어디에 저장되나요?', '어디에도 보내지 않습니다. 계산은 이 화면 안에서만 이뤄지고, 페이지를 닫으면 사라집니다.']
    ];
    const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>임신 주수 계산기</h1>
<p class="lead">마지막 생리 시작일을 넣으면 <strong>오늘 임신 몇 주 며칠</strong>인지, <strong>출산 예정일</strong>과 남은 날, 임신 몇 개월인지, 그리고 예정일에 태어나면 <strong>아기 띠·별자리</strong>가 무엇인지 알려 드려요. 계산은 브라우저 안에서만 이뤄지고 아무것도 저장되지 않습니다.</p>
<form class="form" id="preg-form">
  <label class="frow-label">기준 <select name="mode" aria-label="기준"><option value="lmp">마지막 생리 시작일로 계산</option><option value="due">출산 예정일로 계산</option></select></label>
  <label class="frow-label"><span id="preg-lbl">마지막 생리 시작일</span> <input type="date" name="date" min="${today.y - 1}-01-01" max="${today.y + 2}-12-31" aria-label="날짜"></label>
  <label class="frow-label" id="preg-cyc">생리 주기 <input type="number" name="cycle" value="28" min="21" max="45" aria-label="생리 주기(일)"> 일</label>
  <button type="submit">임신 주수 계산하기</button>
</form>
<div id="preg-out" class="out" hidden></div>
<script type="application/json" id="preg-data">${JSON.stringify(data)}</script>
<section>
<h2>마지막 생리 시작일별 출산 예정일 (예시)</h2>
<div class="tw"><table><thead><tr><th>마지막 생리 시작일</th><th>오늘(${today.m}월 ${today.d}일) 주수</th><th>출산 예정일</th><th>아기 띠</th></tr></thead><tbody>
${ex.map((e) => `<tr><td>${dW(e.lmp)}</td><td>${e.w}주 0일</td><td>${dW(e.due)}</td><td>${ddiOfDate(e.due).animal}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="note">생리 주기 28일 기준. ${today.y + 1}년 입춘은 ${ipThis.m}월 ${ipThis.d}일 ${String(ipThis.hh).padStart(2, '0')}:${String(ipThis.mm).padStart(2, '0')}이라, 그 전에 태어나면 ${ddiOfYear(today.y).animal}, 그 뒤면 ${ddiOfYear(today.y + 1).animal}입니다.</p>
</section>
<section>
<h2>임신 주수와 개월 수</h2>
<div class="tw"><table><thead><tr><th>개월</th><th>주수</th><th>시기</th></tr></thead><tbody>
${months.map(([m, w]) => `<tr><td><b>${m}개월</b></td><td>${w}</td><td>${m <= 3 ? '임신 초기' : m <= 7 ? '임신 중기' : '임신 후기'}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="note">임신 초기는 13주 6일까지, 중기는 14주~27주 6일, 후기는 28주부터로 나누는 것이 일반적입니다. 37주부터 42주 전까지를 만삭으로 봅니다.</p>
</section>
<section>
<h2>계산 방법</h2>
<p><strong>출산 예정일 = 마지막 생리 시작일 + 280일 + (생리 주기 − 28일)</strong>. 오늘 주수는 마지막 생리 시작일(주기를 반영해 옮긴 날)부터 오늘까지의 날수를 7로 나눈 몫이 주, 나머지가 일입니다. 출산 예정일을 넣으면 거꾸로 280일을 빼서 같은 방법으로 셉니다.</p>
<p class="callout">이 계산은 참고용입니다. 정확한 주수와 예정일은 병원 초음파 검사로 정해지니, 진료 때 받은 날짜를 우선하세요.</p>
<p class="note">함께 보기: <a href="${SAJU}/jungguk-dallyeok/">중국 달력으로 보는 아들·딸</a> · <a href="${DREAM}/taemong/">태몽 해몽</a> · <a href="/dday/">100일·디데이 계산</a> · <a href="/ddi/">12띠</a></p>
</section>`;
    page({ url, name: '임신 주수 계산기', title, desc, body, faq, nshop: '출산' });
  }

  /* ---------- 환갑·칠순·팔순 축하 카드 ---------- */
  {
    const url = '/card/';
    const K = [['hwan', '환갑', 60, '만 60세 생일'], ['chil', '칠순', 69, '세는나이 70세 · 만 69세 생일'], ['pal', '팔순', 79, '세는나이 80세 · 만 79세 생일'], ['gu', '구순', 89, '세는나이 90세 · 만 89세 생일']];
    const title = '환갑·칠순·팔순 축하 카드 만들기 — 이름과 문구 넣어 이미지로 저장';
    const desc = '부모님·조부모님 환갑, 칠순, 팔순, 구순, 생신 축하 카드를 만들어 이미지로 저장하거나 카톡으로 보내세요. 태어난 해를 고르면 띠와 잔치 해를 함께 넣어 드립니다.';
    const yrs = [today.y, today.y + 1];
    const faq = [
      ['칠순은 몇 살 생일인가요?', '칠순(七旬)은 일흔 살로, 우리 전통 나이(세는나이) 70세 생일입니다. 만 나이로는 69세 생일이에요. 팔순은 세는나이 80세(만 79세), 구순은 세는나이 90세(만 89세)입니다.'],
      ['환갑은 왜 만 60세인가요?', '환갑(還甲)은 태어난 해의 간지가 60년 만에 다시 돌아오는 해라는 뜻입니다. 그래서 만 60세 생일, 세는나이로는 61세에 맞이합니다.'],
      ['요즘도 세는나이로 잔치를 하나요?', '2023년 6월부터 법과 공문서는 만 나이로 통일됐지만, 칠순·팔순 같은 잔치는 전통 나이로 치르는 집이 아직 많습니다. 가족끼리 편한 쪽으로 정하시면 됩니다.'],
      ['만든 카드는 어디에 저장되나요?', '카드는 이 화면 안에서만 그려지고 서버로 보내지 않습니다. "이미지 저장"을 누르거나 카드 그림을 길게 눌러 휴대폰에 저장하세요.'],
      ['카톡으로 바로 보낼 수 있나요?', '휴대폰에서 "보내기"를 누르면 공유 창이 열려 카카오톡·문자로 그림을 보낼 수 있어요. 공유 창이 안 열리는 앱에서는 그림을 저장한 뒤 보내 주세요.']
    ];
    const ex = ['늘 건강하시고 지금처럼 웃으며 지내세요. 사랑합니다.', '지난 세월 저희를 키워 주셔서 감사합니다. 앞으로는 저희가 곁에 있을게요.', '오래오래 저희 곁에 계셔 주세요.', '건강이 제일입니다. 행복한 날만 가득하시길.', '당신의 70년이 우리 가족의 자랑입니다.', '언제나 든든한 버팀목이 되어 주셔서 고맙습니다.'];
    const body = `
<div class="overline">생일첩 · 카드</div>
<h1>환갑·칠순·팔순 축하 카드 만들기</h1>
<p class="lead">받는 분과 잔치를 고르고 한마디를 적으면 <strong>축하 카드 그림</strong>을 바로 만들어 드려요. 휴대폰에 저장하거나 카톡으로 보내고, 단체방이나 잔치 초대에도 쓰세요. 카드는 이 화면에서만 그려지고 어디에도 저장되지 않습니다.</p>
<form class="form" id="card-form">
  <label class="frow-label">받는 분 <input type="text" name="to" value="어머니" maxlength="10" aria-label="받는 분"></label>
  <label class="frow-label">잔치 <select name="kind" aria-label="잔치">${K.map(([k, n, , s]) => `<option value="${k}">${n} (${s})</option>`).join('')}<option value="bday">생신</option></select></label>
  <label class="frow-label">태어난 해 <select name="y" aria-label="태어난 해"><option value="">고르지 않음</option></select></label>
  <label class="frow-label">한마디 <input type="text" name="msg" value="${ex[0]}" maxlength="40" aria-label="한마디"></label>
  <label class="frow-label">보내는 사람 <input type="text" name="from" value="사랑하는 가족 올림" maxlength="16" aria-label="보내는 사람"></label>
  <label class="frow-label">색 <select name="theme" aria-label="색"><option value="red">붉은 비단</option><option value="navy">밤하늘 남색</option><option value="ivory">상아색</option></select></label>
  <button type="submit">카드 만들기</button>
</form>
<div id="card-out" class="out card-out" hidden></div>
<section>
<h2>${yrs.join('·')}년 잔치를 맞는 출생연도</h2>
<div class="tw"><table><thead><tr><th>잔치</th>${yrs.map((y) => `<th>${y}년</th>`).join('')}</tr></thead><tbody>
${K.map(([, n, add, s]) => `<tr><td><b>${n}</b><small class="note"> ${s}</small></td>${yrs.map((y) => `<td><a href="/${y - add}/">${y - add}년생</a> ${ddiOfYear(y - add).animal}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
<p class="note">출생연도를 누르면 그해 태어난 분의 나이·띠·환갑·칠순 날짜를 볼 수 있어요. 잔치 날짜를 정확히 보려면 <a href="/">생년월일</a>을 넣어 생일 페이지를 여세요.</p>
</section>
<section>
<h2>카드에 쓰기 좋은 한마디</h2>
<ul id="card-ex" class="card-ex">${ex.map((t) => `<li><button type="button">${t}</button></li>`).join('')}</ul>
<p class="note">위 문구를 눌러도 한마디 칸에 들어가요. 40자까지 쓸 수 있어요.</p>
</section>`;
    page({ url, name: '환갑·칠순·팔순 축하 카드', title, desc, body, faq, nshop: '선물' });
  }
}
