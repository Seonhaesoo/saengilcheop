/* 생일첩 /lunar/calendar/ — 음력 달력 (2026-12-29). 오늘 음력 날짜와 한 달 달력, 명절의 양력 날짜.
 * 칸은 src/js/lunarcal.js 의 month()·grid() 를 빌드·브라우저·시험이 같이 쓴다. 표는 10월부터 다음 해 */
import { createRequire } from 'node:module';
import { holMap } from './calprint.mjs';

const require = createRequire(import.meta.url);
export const LC = require('../src/js/lunarcal.js');
const { conv } = require('../src/js/lunar-birthday.js');

export function buildLunarcal(c, { CAL_YEARS, holidays, holShort }) {
  const { shell, write, crumbs, faqLd, today, lastmod, WD, weekday, Lunar, SAJU } = c;
  const url = '/lunar/calendar/', Y = today.m >= 10 ? today.y + 1 : today.y;
  const hol = Object.fromEntries(CAL_YEARS.map((y) => [y, holMap(holidays(y), holShort)]));
  const days = LC.month(Lunar, today.y, today.m), t = LC.lun(Lunar, today.y, today.m, today.d);
  const FE = [['설날', 1, 1], ['정월대보름', 1, 15], ['부처님오신날', 4, 8], ['단오', 5, 5], ['칠석', 7, 7], ['추석', 8, 15]];
  const fr = FE.map(([n, m, d]) => { const s = [Y, Y + 1].map((y) => conv(Lunar, y, m, d, false)); return `<tr><td><b>${n}</b><small>음력 ${m}월 ${d}일</small></td>${s.map((x) => `<td>${x.m}월 ${x.d}일 <span class="${{ 0: 'sun', 6: 'sat' }[weekday(x.y, x.m, x.d)] || ''}">${WD[weekday(x.y, x.m, x.d)].slice(0, 1)}</span></td>`).join('')}</tr>`; });
  const opt = (a, b, on, s) => Array.from({ length: b - a + 1 }, (_, i) => `<option value="${a + i}"${a + i === on ? ' selected' : ''}>${a + i}${s}</option>`).join('');
  const faq = [
    ['칸에 적힌 11.21은 무슨 뜻인가요?', '음력 11월 21일이에요. 앞에 ‘윤’이 붙으면 윤달이에요.'],
    ['손 없는 날은 어떻게 정하나요?', '음력 날짜의 끝자리가 9나 0인 날이에요. 9일, 10일, 19일, 20일, 29일, 30일이고 이사나 개업 날로 많이 골라요. 오래된 풍습이라 꼭 지킬 일은 아니에요.'],
    ['초하루와 보름은 언제인가요?', '초하루는 음력 1일, 보름은 음력 15일이에요. 달력에 굵게 적어 두었어요.'],
    ['휴대폰 달력에도 음력이 나오게 할 수 있나요?', '갤럭시는 캘린더 앱의 설정에서, 아이폰은 설정 앱의 캘린더 항목에서 음력을 켤 수 있어요. 메뉴 이름은 기종과 버전마다 조금 달라요.']
  ];
  const title = `음력 달력 ${Y} — 오늘 음력 날짜, 손 없는 날·초하루·보름`;
  const desc = `오늘이 음력 며칠인지 바로 보여 주는 음력 달력이에요. 날짜마다 음력이 적혀 있고 손 없는 날과 초하루, 보름을 표시했어요. ${LC.MIN}년부터 ${LC.MAX}년까지 넘겨 볼 수 있어요.`;
  const body = `
<div class="overline">생일첩 · 달력</div>
<h1>음력 달력</h1>
<div class="lc" id="lc">
<div class="lc-top" aria-live="polite"><small id="lc-k">${today.y}년 ${today.m}월 ${today.d}일 ${WD[weekday(today.y, today.m, today.d)]}</small><b id="lc-v">음력 ${LC.lt(t)}</b><span id="lc-s">음력으로는 ${t.y}년이에요</span></div>
<div class="lc-nav"><button type="button" id="lc-p" aria-label="지난달">‹</button><select id="lc-y" aria-label="해">${opt(LC.MIN, LC.MAX, today.y, '년')}</select><select id="lc-m" aria-label="달">${opt(1, 12, today.m, '월')}</select><button type="button" id="lc-n" aria-label="다음 달">›</button><button type="button" id="lc-t">오늘</button></div>
<div class="lc-g" id="lc-g">${LC.grid(days, today.m, hol[today.y], 0)}</div>
<p class="lc-key"><span><i class="k-son"></i>손 없는 날</span><span id="lc-r">음력 ${LC.lt(days[0].l)} ~ ${LC.lt(days[days.length - 1].l)}</span></p>
</div>
<p class="note"><b>이달의 손 없는 날</b> <span id="lc-son">${days.filter((x) => x.son).map((x) => `${x.d}일(${WD[x.w].slice(0, 1)})`).join(', ')}</span><br>이사나 결혼 날을 고른다면 <a href="${SAJU}/son/">손 없는 날 달력</a>도 보세요.</p>
<section>
<h2>명절은 양력으로 언제</h2>
<div class="tw"><table class="lc-t"><thead><tr><th>날</th><th>${Y}년</th><th>${Y + 1}년</th></tr></thead><tbody>
${fr.join('\n')}
</tbody></table></div>
<p class="note">쉬는 날과 연휴는 <a href="/cal/${Y}/">${Y}년 달력</a>에, 종이에 뽑을 달력은 <a href="/cal/print/">달력 인쇄</a>에 있어요.</p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note">음력은 한국천문연구원 음양력 자료로 바꿔요. 공휴일은 ${CAL_YEARS[0]}~${CAL_YEARS[CAL_YEARS.length - 1]}년만 표시해요.</p>
<script>window.LCAL=${JSON.stringify(hol)};</script><script src="/js/lunar.js" defer></script><script src="/js/lunarcal.js" defer></script>
`;
  lastmod[url] = '2026-12-29';
  write(url, shell({ url, title: `${title} | 생일첩`, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '음력 생일 양력 변환', url: '/lunar/' }, { name: '음력 달력', url }]), faqLd(faq)] }));
}
