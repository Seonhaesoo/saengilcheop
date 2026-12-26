/* 생일첩 — 임신 주수·출산 예정일 계산기(/pregnancy/) · 환갑·칠순·팔순 축하 카드(/card/)  (2026-12-13)
 * 계산과 카드 그리기는 src/js/baby.js(브라우저 안에서만). 여기서는 설명 글·예시 표·자료(입춘 시각, 별자리 날짜)를 만든다.
 * build.mjs 가 헬퍼를 담은 컨텍스트로 buildBaby(c) 를 호출한다. */
import { ZODIAC, DDI } from '../data/meta.mjs';

export const BABY_DATE = '2026-12-13';
const PREG_DATE = '2026-12-26';   /* 임신 주수 — 기기에 날짜 기억, 결과 링크, 계산 근거 */
export const BABY_URLS = ['/pregnancy/', '/card/'];

export function buildBaby(c) {
  const { shell, write, crumbs, faqLd, today, lastmod, SITE, SAJU, fmt, addDays, weekday, WD, ipchunKst, ddiOfYear, num } = c;
  const DREAM = 'https://dream.sajucheop.com';
  const app = (name, url) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: SITE + url, applicationCategory: 'UtilityApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' } });
  const faqHtml = (faq) => `<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n')}\n</section>`;
  const dW = (o) => `${fmt(o.y, o.m, o.d)} (${WD[weekday(o.y, o.m, o.d)].slice(0, 1)})`;
  const page = ({ url, name, title, desc, body, faq, nshop, date, preHead }) => {
    lastmod[url] = date || BABY_DATE;
    write(url, shell({ url, title, desc, nshop, preHead, body: body + faqHtml(faq), extraBody: '<script src="/js/baby.js" defer></script>', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name, url }]), app(name, url), faqLd(faq)] }));
  };

  /* ---------- 임신 주수·출산 예정일 ---------- */
  {
    const url = '/pregnancy/';
    /* 브라우저 계산에 쓸 자료 — 입춘 시각(아기 띠 경계)과 별자리 날짜 */
    const ip = {};
    for (let y = today.y - 1; y <= today.y + 2; y++) { const k = ipchunKst(y); ip[y] = [k.m, k.d, k.hh, k.mm]; }
    const data = { ip, z: ZODIAC.map((z) => [z.slug, z.kor, z.from[0], z.from[1]]), d: DDI.map((d) => [d.slug, d.animal]) };
    /* 계산 근거 — '정상임신관리' 글의 '임신의 기간': 마지막 월경 첫날부터 대략 280일 혹은 40주 (2026-12-26 열어서 확인) */
    const KDCA = 'https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=7019';
    /* 받은 결과 링크(#lmp=날짜&c=주기, #due=날짜) — 통계·광고 코드가 주소를 읽기 전에 날짜를 주소창에서 걷어 내고 js/baby.js 에 넘긴다.
     * 그래서 <head> 맨 앞에서 돈다. 새로고침해도 결과가 남도록 history.state 에 둔다 */
    const LINK_IN = `<script>(function(w,l,h){function take(){if(!/^#(lmp|due)=/.test(l.hash))return;var s=l.hash.slice(1,40);try{h.replaceState({preg:s},'',l.pathname+l.search)}catch(e){}w.__preg=s;if(w.__pregOpen)w.__pregOpen(s)}w.addEventListener('popstate',take);w.addEventListener('hashchange',take);take()})(window,location,history)</script>`;
    /* 예시 — 오늘로부터 4·12·20·30주 전에 마지막 생리를 시작했다면 */
    const ex = [4, 12, 20, 30].map((w) => { const lmp = addDays(today.y, today.m, today.d, -w * 7); const due = addDays(lmp.y, lmp.m, lmp.d, 280); return { w, lmp, due }; });
    const ddiOfDate = (o) => { const k = ipchunKst(o.y); const before = o.m < k.m || (o.m === k.m && o.d < k.d); return ddiOfYear(before ? o.y - 1 : o.y); };
    const ipThis = ipchunKst(today.y + 1);
    const months = [[1, '0주 ~ 3주 6일'], [2, '4주 ~ 7주 6일'], [3, '8주 ~ 11주 6일'], [4, '12주 ~ 15주 6일'], [5, '16주 ~ 19주 6일'], [6, '20주 ~ 23주 6일'], [7, '24주 ~ 27주 6일'], [8, '28주 ~ 31주 6일'], [9, '32주 ~ 35주 6일'], [10, '36주 ~ 39주 6일']];   /* 4주씩 — 계산기(baby.js month)와 같은 구분 */
    const title = '임신 주수 계산기 — 출산 예정일·임신 몇 개월·아기 띠까지 (마지막 생리일로)';
    const desc = '마지막 생리 시작일(또는 출산 예정일)을 넣으면 오늘 임신 몇 주 며칠인지, 출산 예정일과 요일, 남은 날, 임신 개월 수, 아기 띠와 별자리를 계산합니다. 생리 주기도 반영합니다.';
    const faq = [
      ['출산 예정일은 어떻게 계산하나요?', '마지막 생리 시작일에 280일(40주)을 더해요. 생리 주기 28일을 기준으로 한 계산이라, 주기가 길면 그만큼 늦추고 짧으면 당겨요. 위 계산기에 주기를 넣으면 알아서 맞춰 드려요.'],
      ['임신 주수는 언제부터 세나요?', '수정된 날이 아니라 마지막 생리를 시작한 날이 0주 0일이에요. 그래서 임신을 알게 되는 때가 보통 4~6주쯤이고, 예정일이 40주 0일이에요.'],
      ['병원에서 들은 주수와 달라요.', '병원 초음파로 잰 주수가 더 정확해요. 병원에서 예정일을 받았다면 계산기에서 "출산 예정일로 계산"을 고르고 그 날짜를 넣으세요.'],
      ['임신 개월 수는 어떻게 나누나요?', '4주를 한 달로 쳐요. 0주~3주 6일이 1개월, 4주부터 2개월, 36주부터 10개월이에요. 달력의 한 달(30일쯤)과는 조금 달라요.'],
      ['아기 띠는 예정일로 정해지나요?', '띠는 실제로 태어난 날로 정해져요. 여기서는 예정일에 태어난다고 보고 알려 드려요. 사주에서는 입춘에 띠가 바뀌어서, 예정일이 1월~2월 초라면 띠가 달라질 수 있어요.'],
      ['넣은 날짜는 어디에 저장되나요?', '저절로 저장하지 않아요. 결과에서 "이 기기에 기억하기"를 눌렀을 때만 그 기기에 저장하고, "지우기"를 누르면 바로 없어져요. 결과 링크를 보내면 그 링크에는 날짜가 들어가요.']
    ];
    const stage = (m) => (m <= 3 ? 's1' : m <= 7 ? 's2' : 's3');
    const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>임신 주수 계산기</h1>
<p class="lead">마지막 생리 시작일만 넣으세요. 오늘 몇 주인지, 아기를 언제 만나는지 바로 알려 드려요.</p>
<div class="chips"><span>🗓️ <b>몇 주 며칠</b></span><span>👶 <b>출산 예정일</b> · 남은 날</span><span>🐾 <b>아기 띠</b> · 별자리</span></div>
<form class="form" id="preg-form">
  <label class="frow-label">기준 <select name="mode" aria-label="기준"><option value="lmp">마지막 생리 시작일로 계산</option><option value="due">출산 예정일로 계산</option></select></label>
  <label class="frow-label"><span id="preg-lbl">마지막 생리 시작일</span> <input type="date" name="date" min="${today.y - 1}-01-01" max="${today.y + 2}-12-31" aria-label="날짜"></label>
  <label class="frow-label" id="preg-cyc">생리 주기 <input type="number" name="cycle" value="28" min="21" max="45" aria-label="생리 주기(일)"> 일</label>
  <button type="submit">임신 주수 계산하기</button>
</form>
<div id="preg-out" class="out" hidden></div>
<script type="application/json" id="preg-data">${JSON.stringify(data)}</script>
<section>
<h2>임신 10개월, 한눈에</h2>
<div class="stage-bar"><span class="s1">초기<small>~13주</small></span><span class="s2">중기<small>14~27주</small></span><span class="s3">후기<small>28주~</small></span></div>
<div class="grid g5 pm">${months.map(([m, w]) => `<div class="${stage(m)}"><b>${m}개월</b><small>${w.replace(/ 6일/g, '').replace(' ~ ', '~')}</small></div>`).join('')}</div>
<p class="note">4주를 한 달로 쳐요. 37주부터는 언제 만나도 괜찮은 만삭이에요.</p>
</section>
<section>
<h2>이날 시작했다면</h2>
<div class="tw"><table><thead><tr><th>마지막 생리</th><th>오늘</th><th>예정일</th><th>띠</th></tr></thead><tbody>
${ex.map((e) => `<tr><td>${dW(e.lmp)}</td><td><b>${e.w}주</b></td><td>${dW(e.due)}</td><td>${ddiOfDate(e.due).animal}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="note">주기 28일 기준이에요. ${today.y + 1}년 입춘(${ipThis.m}월 ${ipThis.d}일 ${String(ipThis.hh).padStart(2, '0')}:${String(ipThis.mm).padStart(2, '0')}) 전에 태어나면 ${ddiOfYear(today.y).animal}, 그 뒤면 ${ddiOfYear(today.y + 1).animal}예요.</p>
</section>
<section>
<h2>이렇게 계산해요</h2>
<div class="formula"><span>마지막 생리<br>시작일</span><i>+</i><span>280일</span><i>+</i><span>주기<br>− 28일</span><i>=</i><span class="hl">출산<br>예정일</span></div>
<p>임신 기간은 마지막 생리 첫날부터 약 280일, 40주예요(<a href="${KDCA}" rel="noopener">질병관리청 국가건강정보포털</a>). 생리 주기는 28일을 기준으로 하고, 다르면 그 차이만큼 예정일을 옮겨요.</p>
<p>결과에 나오는 검사·접종 시기도 같은 글을 따랐어요. 받을 검사와 날짜는 병원에서 정해요.</p>
<p class="callout">참고용 계산이에요. 병원에서 받은 예정일이 있으면 그쪽이 더 정확해요.</p>
</section>
<section>
<h2>같이 보면 좋아요</h2>
<div class="grid g2"><a href="${SAJU}/jungguk-dallyeok/"><b>🏮 중국 달력</b><small>아들일까 딸일까</small></a><a href="${DREAM}/taemong/"><b>🌙 태몽 해몽</b><small>그 꿈, 태몽일까</small></a><a href="/dday/"><b>📅 디데이 계산</b><small>50일·100일 언제?</small></a><a href="/ddi/"><b>🐾 12띠</b><small>우리 아기 띠는</small></a></div>
</section>`;
    page({ url, name: '임신 주수 계산기', title, desc, body, faq, nshop: '출산', date: PREG_DATE, preHead: LINK_IN });
  }

  /* ---------- 환갑·칠순·팔순 축하 카드 ---------- */
  {
    const url = '/card/';
    const K = [['hwan', '환갑', 60, '만 60세 생일'], ['chil', '칠순', 69, '세는나이 70세 · 만 69세 생일'], ['pal', '팔순', 79, '세는나이 80세 · 만 79세 생일'], ['gu', '구순', 89, '세는나이 90세 · 만 89세 생일']];
    const title = '환갑·칠순·팔순 축하 카드 만들기 — 이름과 문구 넣어 이미지로 저장';
    const desc = '부모님·조부모님 환갑, 칠순, 팔순, 구순, 생신 축하 카드를 만들어 이미지로 저장하거나 카톡으로 보내세요. 태어난 해를 고르면 띠와 잔치 해를 함께 넣어 드립니다.';
    const yrs = [today.y, today.y + 1];
    const faq = [
      ['칠순은 몇 살 생일인가요?', '일흔 살, 세는나이 70세 생일이에요. 만 나이로는 69세 생일이고요. 팔순은 만 79세, 구순은 만 89세 생일이에요.'],
      ['환갑은 왜 만 60세인가요?', '태어난 해의 간지가 60년 만에 다시 돌아와서 환갑(還甲)이라고 해요. 그래서 만 60세 생일에 맞아요.'],
      ['요즘도 세는나이로 잔치를 하나요?', '2023년 6월부터 법으로는 만 나이를 쓰지만, 칠순·팔순 잔치는 아직 세는나이로 하는 집이 많아요. 가족끼리 편한 쪽으로 정하면 돼요.'],
      ['만든 카드는 어디에 저장되나요?', '이 화면에서만 그려지고 서버로 가지 않아요. "이미지 저장"을 누르거나 그림을 길게 눌러 저장하세요.'],
      ['카톡으로 바로 보낼 수 있나요?', '휴대폰에서 "보내기"를 누르면 카카오톡·문자로 바로 보낼 수 있어요. 공유 창이 안 뜨면 저장한 뒤 보내 주세요.']
    ];
    const ex = ['늘 건강하시고 지금처럼 웃으며 지내세요. 사랑합니다.', '지난 세월 저희를 키워 주셔서 감사합니다. 앞으로는 저희가 곁에 있을게요.', '오래오래 저희 곁에 계셔 주세요.', '건강이 제일입니다. 행복한 날만 가득하시길.', '당신의 70년이 우리 가족의 자랑입니다.', '언제나 든든한 버팀목이 되어 주셔서 고맙습니다.'];
    const ICON = { 환갑: '🎊', 칠순: '🎉', 팔순: '🌸', 구순: '🏵️' };
    const body = `
<div class="overline">생일첩 · 카드</div>
<h1>환갑·칠순·팔순 축하 카드 만들기</h1>
<p class="lead">받는 분과 잔치를 고르고 한마디만 적으세요. 축하 카드 그림이 바로 나와요.</p>
<div class="chips"><span>🎨 <b>색 3가지</b></span><span>💬 <b>카톡으로 보내기</b></span><span>🔒 서버에 안 남아요</span></div>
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
<h2>카드에 쓰기 좋은 한마디</h2>
<ul id="card-ex" class="card-ex">${ex.map((t) => `<li><button type="button">${t}</button></li>`).join('')}</ul>
<p class="note">누르면 한마디 칸에 들어가요.</p>
</section>
<section>
<h2>올해·내년 잔치는 몇 년생?</h2>
<div class="jan">${K.map(([k, n, add, s]) => `<div class="jan-c"><p class="jan-h"><span>${ICON[n]}</span><b>${n}</b><small>${s.replace('세는나이 ', '').replace(' · ', ' / ')}</small></p>${yrs.map((y) => `<a href="/card/?y=${y - add}&amp;k=${k}"><em>${y}년 잔치</em><span>${y - add}년생 <small>${ddiOfYear(y - add).animal}</small></span><i aria-hidden="true">›</i></a>`).join('')}</div>`).join('')}</div>
<p class="note">누르면 그 해·잔치로 카드 칸이 채워져요. 정확한 잔치 날짜는 <a href="/janchi/">생일을 넣어</a> 보세요. 음력 생일도 돼요.</p>
</section>`;
    page({ url, name: '환갑·칠순·팔순 축하 카드', title, desc, body, faq, nshop: '선물' });
  }
}
