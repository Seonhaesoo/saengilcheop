/* 생일첩 /lunar/ — 음력 생일 양력 변환 (2026-12-26). 음력 생일·기일을 한 번 넣으면 앞으로 10년의 양력 날짜와 요일.
 * 셈은 src/js/lunar-birthday.js 의 dates() 를 빌드·브라우저·시험이 같이 쓴다. 표는 빌드 날짜의 해(11월부터는 다음 해) 기준 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const LB = require('../src/js/lunar-birthday.js');

export function buildLunar(c) {
  const { shell, write, crumbs, faqLd, today, lastmod, WD, weekday, dn, addDays, Lunar } = c;
  const url = '/lunar/', Y = today.m >= 11 ? today.y + 1 : today.y, MOD = '2026-12-26';
  const W = (o) => WD[weekday(o.y, o.m, o.d)].slice(0, 1), cls = (o) => ({ 0: 'sun', 6: 'sat' }[weekday(o.y, o.m, o.d)] || '');
  const cell = (o) => `<td>${o.y !== Y ? `${o.y}년 ` : ''}${o.m}월 ${o.d}일 <span class="${cls(o)}">${W(o)}</span></td>`;
  const len = (y, m, lp) => (LB.conv(Lunar, y, m, 30, lp) ? 30 : 29);
  const leaps = [];
  for (let y = today.y; y <= today.y + 10; y++) for (let m = 1; m <= 12; m++) { const s = LB.conv(Lunar, y, m, 1, true); if (s) leaps.push({ y, m, s, e: addDays(s.y, s.m, s.d, len(y, m, true) - 1) }); }
  const rows = [];
  for (let m = 1; m <= 12; m++) for (const lp of [false, true]) { const a = LB.conv(Lunar, Y, m, 1, lp); if (a) rows.push(`<tr><td><b>${lp ? '윤' : ''}${m}월</b></td>${cell(a)}${cell(addDays(a.y, a.m, a.d, 14))}<td>${len(Y, m, lp)}일</td></tr>`); }
  const live = leaps.filter((x) => dn(x.e.y, x.e.m, x.e.d) >= dn(today.y, today.m, today.d));
  const faq = [
    ['음력 생일은 왜 해마다 날짜가 달라지나요?', '음력 열두 달은 354일쯤이라 양력보다 11일쯤 짧아요. 그래서 해마다 앞당겨지다가, 윤달이 든 해를 지나면 다시 뒤로 밀려요.'],
    ['윤달에 태어났으면 언제인가요?', '같은 윤달은 몇 년에서 몇십 년에 한 번 돌아와요. 그래서 평달 날짜로 셈하고, 그해에 같은 윤달이 있으면 윤달 날짜도 옆에 적어 드려요.'],
    ['음력 30일이 없는 해는요?', '음력 달은 29일이나 30일까지예요. 29일까지인 해에는 그 달 마지막 날인 29일로 보여 드려요.'],
    ['제사 날짜도 볼 수 있나요?', '‘제사·기일’을 고르고 돌아가신 음력 날짜를 넣으면 돼요. 전날 밤에 지내는 집은 하루 전날로 보세요.']
  ];
  const opt = (a, b, suf) => Array.from({ length: b - a + 1 }, (_, i) => `<option value="${a + i}">${a + i}${suf}</option>`).join('');
  const years = Array.from({ length: today.y - 1919 }, (_, i) => `<option value="${today.y - i}">${today.y - i}년</option>`).join('');
  const title = `음력 생일 양력 변환 — ${Y}년부터 10년치 날짜와 요일, 달력에 넣기`;
  const desc = `음력 생일이나 제삿날을 한 번 넣으면 앞으로 10년의 양력 날짜와 요일이 나와요. 윤달생과 음력 30일이 없는 해도 챙기고, 휴대폰 달력에 한 번에 넣을 수 있어요. ${Y}년 음력 1일·15일 양력 표도 있어요.`;
  const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>음력 생일 양력 변환</h1>
<p class="lead">음력 날짜를 한 번 넣으면 <strong>앞으로 10년</strong>의 양력 날짜와 요일이 나와요.</p>
<form class="form lb" id="lunar-form" novalidate>
  <div class="my-seg" role="radiogroup" aria-label="무슨 날"><label><input type="radio" name="k" value="b" checked><span>생일</span></label><label><input type="radio" name="k" value="j"><span>제사·기일</span></label></div>
  <div class="lb-row"><label>음력 월<select name="m"><option value="0">월</option>${opt(1, 12, '월')}</select></label><label>음력 일<select name="d"><option value="0">일</option>${opt(1, 30, '일')}</select></label><label><span id="lunar-y">태어난 해</span><select name="y"><option value="0">몰라요</option>${years}</select></label></div>
  <div class="lb-chk"><label><input type="checkbox" name="lp"> 윤달이에요</label><label><input type="checkbox" name="keep"> 이 기기에 기억하기</label></div>
  <p class="lb-hint" id="lunar-hint" role="status" hidden></p>
  <details><summary>양력 날짜만 알아요</summary><label class="lb-solar">양력 날짜<input type="date" name="solar" min="1920-01-01" max="${today.y}-12-31"></label><p class="note" id="lunar-solar" role="status"></p></details>
</form>
<div id="lunar-out" class="out" hidden>
<div class="lb-next" id="lunar-next" aria-live="polite"></div>
<div class="tw"><table class="lb-t"><thead><tr><th>해</th><th>양력</th><th>요일</th><th></th></tr></thead><tbody id="lunar-rows"></tbody></table></div>
<div class="cal-add"><p class="cal-h">10년치를 한 번에 <small>하루 전 아침에 알려 줘요</small></p>
<input type="text" id="lunar-who" maxlength="20" autocomplete="off" placeholder="누구인가요? (선택) 예: 엄마" aria-label="누구인지">
<div class="cal-btns"><button type="button" id="lunar-ics">달력 파일 받기</button><button type="button" id="lunar-copy" class="ghost">날짜 복사</button></div>
<p class="cal-msg note" id="lunar-msg" aria-live="polite"></p></div>
</div>
<p class="note">넣은 날짜는 이 기기 안에서만 셈하고 어디로도 보내지 않아요. 여러 명이면 <a href="/my/">가족·친구 생일 모음</a>에 넣어 두세요.</p>
<section>
<h2>${Y}년 음력 달 한눈에</h2>
<div class="tw"><table><thead><tr><th>음력</th><th>1일</th><th>15일</th><th>며칠까지</th></tr></thead><tbody>
${rows.join('\n')}
</tbody></table></div>
<p class="note">3일이면 1일에서 이틀 뒤예요. 날짜마다 음력이 적힌 달력은 <a href="/lunar/calendar/">음력 달력</a>에 있어요.</p>
</section>
<section>
<h2>앞으로 있을 윤달</h2>
<div class="tw"><table><thead><tr><th>윤달</th><th>양력</th></tr></thead><tbody>
${live.map((x) => `<tr><td><b>${x.y}년 윤${x.m}월</b></td><td>${x.s.y !== x.y ? x.s.y + '년 ' : ''}${x.s.m}월 ${x.s.d}일 ~ ${x.e.y !== x.s.y ? x.e.y + '년 ' : ''}${x.e.m}월 ${x.e.d}일</td></tr>`).join('\n')}
</tbody></table></div>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note">음력과 양력은 한국천문연구원 음양력 자료로 바꿔요. <a href="/age/">만 나이 계산기</a> · <a href="/janchi/">환갑·칠순·팔순 날짜</a> · <a href="/dday/">디데이 계산기</a></p>
<script src="/js/lunar.js" defer></script><script src="/js/cal.js" defer></script><script src="/js/lunar-birthday.js" defer></script>
`;
  lastmod[url] = MOD;
  write(url, shell({ url, title: `${title} | 생일첩`, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '음력 생일 양력 변환', url }]), faqLd(faq)] }));
}
