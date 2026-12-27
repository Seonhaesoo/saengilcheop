/* 생일첩 /gap/ — 나이 차이 계산기 (2026-12-28). 셈과 표는 src/js/gap.js 를 빌드·브라우저·시험이 같이 쓴다.
 * 빠른 생일 규칙은 data/school.mjs */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const G = require('../src/js/gap.js');

export default function (c) {
  const { shell, write, crumbs, faqLd, today, lastmod, Y0 } = c;
  const url = '/gap/', Y = today.y, base = 1990;
  const years = (sel) => Array.from({ length: Y - 1919 }, (_, i) => `<option value="${Y - i}"${Y - i === sel ? ' selected' : ''}>${Y - i}년</option>`).join('');
  const opt = (n, suf) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${i + 1}${suf}</option>`).join('');
  const who = (k, name) => `<fieldset class="gp-p"><legend>${name}</legend><div class="lb-row jc-row"><label>태어난 해<select name="y${k}"><option value="">년</option>${years()}</select></label><label>월<select name="m${k}"><option value="">몰라요</option>${opt(12, '월')}</select></label><label>일<select name="d${k}"><option value="">몰라요</option>${opt(31, '일')}</select></label></div></fieldset>`;
  const faq = [
    ['나이 차이는 어떻게 계산하나요?', '태어난 해끼리 빼면 돼요. 1990년생과 1995년생은 5살 차이예요. 만 나이로는 생일이 지났는지에 따라 한 살 더 나거나 덜 나는 때가 있어요.'],
    ['띠동갑은 몇 살 차이인가요?', '12살 차이예요. 24살, 36살 차이도 띠가 같아요. 띠는 설날에 바뀌니까 1~2월생은 날짜까지 넣어야 정확해요.'],
    ['10살 차이면 몇 년생인가요?', `내가 ${base}년생이면 위로 ${base - 10}년생, 아래로 ${base + 10}년생이에요. 태어난 해에 10을 빼거나 더하면 돼요.`],
    ['빠른 생일은 나이 차이가 달라지나요?', '나이는 그대로고 학년만 한 해 당겨져요. 1995년 1월생은 1994년생과 같은 학년이에요. 2003년생부터는 빠른 생일이 없어졌어요.']
  ];
  const title = '나이 차이 계산기 — 몇 살 차이, 띠동갑, 학년 차이';
  const desc = '두 사람 생일을 넣으면 나이 차이가 몇 년 몇 개월 며칠인지 바로 나와요. 띠 나이차이와 띠동갑, 학년 차이, 1살부터 10살 차이, 20살 차이까지 몇 년생인지도 볼 수 있어요.';
  const body = `<style>.gp-p{border:0;min-width:0}.gp-p legend{font-weight:700;font-size:15px;margin-bottom:6px}.gp-ty{display:flex;align-items:center;gap:10px;font-size:14px;color:var(--ink-body)}.gp-ty select{min-height:44px;padding:0 10px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink)}.gp-t td a{display:inline-flex;align-items:center;min-height:40px;font-weight:600}.gp-t th:first-child{width:24%}.gp-f td:first-child{width:46%}#gp-facts .fact:last-child:nth-child(odd){grid-column:1/-1}.gp-out>*+*{margin-top:10px}</style>
<div class="overline">생일첩 · 계산기</div>
<h1>나이 차이 계산기</h1>
<p class="lead">두 사람 생일을 넣어 보세요. 태어난 해만 골라도 나와요.</p>
<form class="form lb" id="gap-form" novalidate>
  ${who(1, '나')}
  ${who(2, '상대')}
  <p class="lb-hint" id="gp-hint" role="status" hidden></p>
</form>
<div id="gp-out" class="out gp-out" hidden>
<div class="lb-next" id="gp-big" aria-live="polite"></div>
<div class="facts f2" id="gp-facts"></div>
<p class="note" id="gp-note" hidden></p>
<table class="jc-t jc-y gp-f"><thead><tr><th>세는나이로 셈하면</th><th>언제</th></tr></thead><tbody id="gp-fun"></tbody></table>
<div class="cal-btns"><button type="button" id="gp-copy" class="ghost">결과 복사</button></div>
<p class="note" id="gp-msg" aria-live="polite"></p>
</div>
<p class="note">넣은 생일은 이 기기 안에서만 셈하고 저장하지 않아요.</p>
<section>
<h2>몇 살 차이면 몇 년생?</h2>
<label class="gp-ty">내가 태어난 해 <select id="gp-ty" autocomplete="off">${years(base)}</select></label>
<table class="jc-t jc-y gp-t"><thead><tr><th>차이</th><th>위로</th><th>아래로</th></tr></thead><tbody id="gp-rows" data-y0="${Y0}">${G.rowsHtml(base, Y, Y0)}</tbody></table>
<p class="note">띠는 그해 설날 뒤에 태어난 사람 기준이에요.</p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note"><a href="/age/">만 나이 계산기</a> · <a href="/ddi/">띠별 나이</a> · <a href="/school/">학년 계산기</a> · <a href="/couple/">연애 기념일</a></p>
<script src="/js/lunar.js" defer></script><script src="/js/calc.js" defer></script><script src="/js/gap.js" defer></script>
`;
  lastmod[url] = '2026-12-28';
  write(url, shell({ url, title, desc, body, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '나이 차이 계산기', url }]), faqLd(faq)] }));
}
