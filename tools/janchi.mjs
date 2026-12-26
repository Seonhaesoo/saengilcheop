/* 생일첩 /janchi/ — 환갑·칠순·팔순과 백일·돌 날짜 (2026-12-26). 표는 10월부터 다음 해를 앞세운다(만 나이 계산기와 같음).
 * 셈은 src/js/janchi.js 의 plan()·LIST 를 빌드·브라우저·시험이 같이 쓴다. 이름 풀이는 표준국어대사전(국립국어원, 2026-12-26 확인) */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const J = require('../src/js/janchi.js');
const DICT = 'https://stdict.korean.go.kr/';
const MEAN = { 환갑: '태어난 지 60돌이 되는 해', 진갑: '환갑의 이듬해', 칠순: '일흔 살', 희수: '일흔일곱 살', 팔순: '여든 살', 미수: '여든여덟 살', 구순: '아흔 살', 백수: '아흔아홉 살' };

export function buildJanchi(c) {
  const { shell, write, crumbs, faqLd, today, lastmod, ddiOfYear, yearUrl, Y0 } = c;
  const url = '/janchi/', Y = today.m >= 10 ? today.y + 1 : today.y;
  const born = (y) => `${y >= Y0 ? `<a href="${yearUrl(y)}">${y}년생</a>` : `${y}년생`}<small>${ddiOfYear(y).animal}</small>`;
  const by = (name) => { const x = J.LIST.find((i) => i.name === name); return Y - J.addOf(x, false); };
  const rows = J.LIST.map((x) => { const a = Y - J.addOf(x, false), b = Y - J.addOf(x, true); return `<tr><td><b>${x.name}</b><small>${MEAN[x.name]}</small></td>${a === b ? `<td colspan="2">${born(a).replace('</small>', ' · 어느 쪽으로 세도 같아요</small>')}</td>` : `<td>${born(a)}</td><td>${born(b)}</td>`}</tr>`; }).join('\n');
  const faq = [
    [`${Y}년에 칠순, 팔순은 몇 년생인가요?`, `세는나이로 하면 칠순은 ${by('칠순')}년생, 팔순은 ${by('팔순')}년생이에요. 만 나이로 하면 한 해 먼저 태어난 ${by('칠순') - 1}년생, ${by('팔순') - 1}년생이에요. 환갑은 ${by('환갑')}년생이고요.`],
    ['칠순은 세는나이로 하나요, 만 나이로 하나요?', '세는나이 70세, 만으로는 69세 생일에 하는 집이 많아요. 법으로 정해진 건 없어서 만 70세 생일에 해도 괜찮아요. 가족끼리 맞추면 돼요.'],
    ['환갑은 왜 만 60세인가요?', '육십갑자가 한 바퀴 돌아 태어난 해와 같은 간지로 돌아오는 때라 60번째 생일이에요. 세는나이로는 61세예요.'],
    ['백일은 어떻게 세나요?', '태어난 날을 첫째 날로 쳐서 100번째 날이에요. 태어난 날에서 99일 뒤예요.']
  ];
  const opt = (n, suf) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${i + 1}${suf}</option>`).join('');
  const seg = (name, label, a, b) => `<div class="my-seg" role="radiogroup" aria-label="${label}"><label><input type="radio" name="${name}" value="0" checked><span>${a}</span></label><label><input type="radio" name="${name}" value="1"><span>${b}</span></label></div>`;
  const title = `환갑·칠순·팔순 계산기 — ${Y}년 몇 년생, 음력 생일도 양력 날짜로 (백일·돌)`;
  const desc = `부모님 생일을 양력이나 음력으로 넣으면 환갑·칠순·팔순·구순 날짜와 요일이 나와요. ${Y}년 환갑은 ${by('환갑')}년생, 칠순은 ${by('칠순')}년생, 팔순은 ${by('팔순')}년생이에요. 아기 백일·돌 날짜도 보고 휴대폰 달력에 넣을 수 있어요.`;
  const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>환갑·칠순·팔순, 백일·돌 날짜</h1>
<p class="lead">부모님이나 아기 생일을 넣으면 잔치 날짜와 요일이 나와요.</p>
<form class="form lb" id="janchi-form" novalidate>
  ${seg('c', '양력 음력', '양력 생일', '음력 생일')}
  <div class="lb-row jc-row"><label>태어난 해<select name="y"><option value="">년</option></select></label><label>월<select name="m"><option value="">월</option>${opt(12, '월')}</select></label><label>일<select name="d"><option value="">일</option>${opt(31, '일')}</select></label></div>
  <div class="lb-chk" id="jc-lp" hidden><label><input type="checkbox" name="lp"> 윤달이에요</label></div>
  <div id="jc-basis"><p class="jc-q">칠순·팔순 세는 법</p>${seg('b', '칠순·팔순 세는 법', '세는나이로', '만 나이로')}</div>
  <p class="lb-hint" id="jc-hint" role="status" hidden></p>
</form>
<div id="jc-out" class="out" hidden>
<div class="lb-next" id="jc-next" aria-live="polite"></div>
<table class="jc-t"><thead><tr><th>잔치</th><th>날짜</th><th></th></tr></thead><tbody id="jc-rows"></tbody></table>
<div class="cal-add" id="jc-cal"><p class="cal-h">남은 잔치 챙기기 <small>달력에 넣으면 하루 전 아침에 알려 줘요</small></p>
<input type="text" id="jc-who" maxlength="20" autocomplete="off" placeholder="누구인가요? (선택) 예: 아버지" aria-label="누구인지">
<div class="cal-btns"><button type="button" id="jc-ics">달력 파일 받기</button><button type="button" id="jc-copy" class="ghost">날짜 복사</button></div>
<p class="cal-msg note" id="jc-msg" aria-live="polite"></p></div>
</div>
<p class="note">넣은 생일은 이 기기 안에서만 셈하고 저장하지 않아요.</p>
<section>
<h2>${Y}년 잔치, 몇 년생?</h2>
<table class="jc-t jc-y"><thead><tr><th>잔치</th><th>세는나이로</th><th>만 나이로</th></tr></thead><tbody>
${rows}
</tbody></table>
<p class="note">칠순부터는 세는나이로 하는 집이 많아요. 만 나이로 하면 한 해 뒤가 돼요. 이름 풀이는 <a href="${DICT}" rel="noopener">표준국어대사전</a>을 따랐어요.</p>
<p class="cta"><a href="/card/">축하 카드 만들기</a></p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note"><a href="/lunar/">음력 생일 10년치</a> · <a href="/age/#family">우리 가족 나이</a> · <a href="/dday/">디데이·100일 계산기</a></p>
<script src="/js/lunar.js" defer></script><script src="/js/lunar-birthday.js" defer></script><script src="/js/calc.js" defer></script><script src="/js/cal.js" defer></script><script src="/js/janchi.js" defer></script>
`;
  lastmod[url] = '2026-12-26';
  write(url, shell({ url, title, desc, body, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '환갑·칠순·팔순 계산기', url }]), faqLd(faq)] }));
}
