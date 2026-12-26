/* 생일첩 /biorhythm/ — 바이오리듬 (2026-12-26). 셈은 src/js/biorhythm.js(시험도 같은 코드), 화면은 브라우저가 그린다 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const B = require('../src/js/biorhythm.js');

export function buildBio(c) {
  const { shell, write, crumbs, faqLd, today, lastmod } = c;
  const url = '/biorhythm/';
  const opt = (a, b, suf) => Array.from({ length: b - a + 1 }, (_, i) => `<option value="${a + i}">${a + i}${suf}</option>`).join('');
  const years = Array.from({ length: today.y - 1919 }, (_, i) => `<option value="${today.y - i}">${today.y - i}년</option>`).join('');
  const ymd = `<div class="lb-row jc-row"><label>태어난 해<select name="y"><option value="">년</option>${years}</select></label><label>월<select name="m"><option value="">월</option>${opt(1, 12, '월')}</select></label><label>일<select name="d"><option value="">일</option>${opt(1, 31, '일')}</select></label></div>`;
  const faq = [['위험일은 나쁜 날인가요?', '아니에요. 곡선이 0을 지나며 오르내림이 바뀌는 날을 그렇게 불러요. 값이 마이너스인 날도 쉬어 가는 때로 볼 뿐이에요.']];
  const title = '바이오리듬 — 생년월일로 오늘 신체·감성·지성, 한 달 곡선 | 생일첩';
  const desc = '생년월일을 고르면 오늘의 신체·감성·지성 바이오리듬이 숫자와 한 달 곡선으로 나와요. 가장 좋은 날과 위험일, 다른 날짜, 두 사람 바이오리듬 궁합까지 무료로 볼 수 있어요.';
  const body = `
<div class="overline">생일첩 · 계산기</div>
<h1>바이오리듬</h1>
<p class="lead">재미로 보는 거예요. 과학적으로 확인된 건 아니에요.</p>
<form class="form lb" id="bio-form" novalidate>
  ${ymd}
  <div class="lb-chk"><label><input type="checkbox" name="keep"> 이 기기에 기억하기</label></div>
  <p class="lb-hint" id="bio-hint" role="alert" hidden></p>
</form>
<div id="bio-out" class="out" hidden>
<div class="bio">
<p class="bio-h" id="bio-day" aria-live="polite"></p>
<ul class="bio-bars" id="bio-bars"></ul>
<div id="bio-curve" class="bio-c"></div>
</div>
<div class="bio-at"><button type="button" id="bio-prev" aria-label="하루 앞">‹</button><input type="date" id="bio-at" min="1920-01-01" max="2100-12-31" aria-label="보는 날"><button type="button" id="bio-nextd" aria-label="하루 뒤">›</button><button type="button" id="bio-now">오늘</button></div>
<div class="facts f2" id="bio-next"></div>
</div>
<p class="note">넣은 날짜는 이 기기 안에서만 셈하고 어디로도 보내지 않아요.</p>
<section>
<h2>두 사람 바이오리듬</h2>
<p class="note">위에 내 생일을, 여기에 상대 생일을 골라 보세요.</p>
<form class="form lb" id="bio-two" novalidate>
  ${ymd}
  <p class="lb-hint" id="bio-hint2" role="alert" hidden></p>
  <div id="bio-match" class="bio-m" aria-live="polite" hidden></div>
</form>
</section>
<section>
<h2>세 가지 곡선</h2>
<div class="facts f3">${[['p', '신체', '23일', '체력·컨디션'], ['e', '감성', '28일', '기분·감정'], ['i', '지성', '33일', '집중·판단']].map(([k, n, d, t]) => `<div class="fact ${k}"><small>${n}</small><b>${d}</b><i>${t}</i></div>`).join('')}</div>
<p class="note">태어난 날을 0으로 놓고, 날수마다 오르내리는 곡선에서 +100부터 −100까지 읽어요.</p>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
<p class="note"><a href="/age/">만 나이 계산기</a> · <a href="/couple/">연애 기념일</a> · <a href="/dday/">디데이·100일</a></p>
</section>
<script src="/js/calc.js" defer></script><script src="/js/biorhythm.js" defer></script>
`;
  lastmod[url] = '2026-12-26';
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '바이오리듬', url }]), faqLd(faq)] }));
}
