/* 생일첩 /banner/ 현수막·답례품·초대 문구 (2026-12-28). 문구는 모두 직접 썼다. 고르기는 src/js/give.js, 복사는 src/js/banner.js */
import { createRequire } from 'node:module';
import { GCSS } from './give.mjs';
export const N = createRequire(import.meta.url)('../src/js/banner.js');
/* 쓰는 곳: 1 현수막, 2 답례품, 3 초대 글 */
export const USE = [['1', '현수막'], ['2', '답례품'], ['3', '초대 글']];
export const SAY = [
  ['chil', '칠순', '박영희 여사', [[1, '{이} 칠순을 축하드립니다'], [1, '일흔 번째 봄, {이}의 날'], [1, '{이}, 꽃길은 지금부터'], [1, '우리 집 대장 {이} 칠순 잔치'], [1, '{이} 칠순, 앞으로 서른 해 더!'], [2, '와 주셔서 고맙습니다. {이} 칠순에'], [2, '칠순을 함께해 주셔서 감사합니다. {이} 가족 올림'], [3, '{이}의 칠순을 맞아 식사 자리를 마련했습니다. 바쁘시더라도 오셔서 함께해 주세요.'], [3, '{이}께서 어느덧 일흔이 되셨습니다. 그동안 고마웠던 분들을 모시고 밥 한 끼 나누려고 합니다.']]],
  ['pal', '팔순', '김철수 님', [[1, '{이} 팔순을 축하드립니다'], [1, '여든에도 멋진 {이}'], [1, '{이} 팔순, 오늘의 주인공'], [1, '건강하세요 {이}, 백 살 잔치도 우리가'], [2, '{이} 팔순에 와 주셔서 고맙습니다'], [2, '귀한 걸음 고맙습니다. 건강하세요. {이} 가족 드림'], [3, '{이}의 팔순을 가족과 함께 축하하려고 합니다. 화환은 마음만 받겠습니다. 편하게 오세요.'], [3, '여든 해를 건강하게 지내 온 {이}께 큰절 올리는 자리입니다. 오셔서 덕담 한마디 해 주세요.']]],
  ['hwan', '환갑', '이정숙 여사', [[1, '{이} 환갑을 축하합니다'], [1, '예순은 청춘! {이} 만세'], [1, '{이} 인생 2막 시작하는 날'], [1, '환갑 맞아? 아직도 예쁜 {이}'], [2, '{이} 환갑에 함께해 주셔서 고맙습니다'], [2, '덕분에 즐거웠습니다. {이} 드림'], [3, '{이} 환갑을 맞아 가까운 분들과 저녁을 먹으려고 합니다. 선물은 괜찮으니 얼굴만 보여 주세요.']]],
  ['dol', '돌', '하준이', [[1, '{이} 첫 번째 생일'], [1, '한 살이 된 {이}'], [1, '일 년 동안 잘 컸다, {이}'], [1, '{이}, 돌 축하해. 엄마 아빠가'], [2, '{이}의 첫 생일에 와 주셔서 고맙습니다'], [2, '예쁘게 키울게요. {이} 엄마 아빠 드림'], [2, '{이} 돌떡이에요. 맛있게 드세요'], [3, '{이}의 첫돌이 돌아왔어요. 돌잡이에서 무엇을 잡을지 보러 오세요.'], [3, '{이}의 첫 생일을 가까운 분들과 조촐하게 보내려고 해요. 오셔서 밥 드시고 가세요.']]],
  ['baek', '백일', '서아', [[1, '{이} 백일을 축하해'], [1, '{이}, 우리 만난 지 100일'], [1, '백일 동안 고생한 엄마도 축하해'], [2, '{이} 백일떡이에요. 나눠 드시고 예뻐해 주세요'], [2, '새 이웃 {이}, 백일 됐어요. 밤에 울어도 봐주세요'], [3, '{이} 백일에 식구끼리 밥을 먹으려고 해요. 시간 되시면 들러 주세요.']]],
  ['birth', '생일', '지우', [[1, '{이} 생일 축하해'], [1, '오늘은 {이}의 날'], [1, '주인공 {이} 입장!'], [1, '{이} 태어난 날, 우리 모두 신난 날'], [2, '{이} 생일에 와 줘서 고마워'], [3, '{이} 생일에 밥 먹자! 선물은 됐고 몸만 와.']]]
];
/* 이름 뒤에 가·를·야·예요처럼 받침 따라 바뀌는 말을 붙이지 않는다(시험에서 본다) */
export default function (c) {
  const { shell, write, crumbs, faqLd, lastmod } = c, url = '/banner/';
  const faq = [
    ['현수막 문구는 몇 글자가 좋아요?', '멀리서도 읽히려면 큰 글씨는 열다섯 글자 안쪽이 좋아요. 날짜나 “가족 일동” 같은 말은 아래에 작게 넣으세요.'],
    ['칠순과 고희는 같은 말인가요?', '같은 나이예요. 일흔 살을 고희라고도 해요. 여든은 산수, 여든여덟은 미수라고 해요. <a href="/age/names/">나이별 이름</a>에 모아 뒀어요.'],
    ['“생신 축하드립니다”가 맞아요, “축하합니다”가 맞아요?', '둘 다 맞아요. 어른께는 “축하드립니다”를 많이 써요. 받는 분보다 나이가 많은 손님도 함께 보는 현수막이라면 “축하합니다”도 자연스러워요.'],
    ['답례품에는 무엇을 적나요?', '무슨 날인지, 누구 드림인지만 적으면 돼요. 스티커가 작으면 “고맙습니다” 한마디와 이름이면 충분해요.']
  ];
  const li = ([p, t], d) => `<li data-p="${p}"><button type="button" class="bn-b" data-x="${t}" data-d="${d}"><small>${USE[p - 1][1]}</small><b>${N.fill(t, '', d)}</b></button></li>`;
  const body = `<style>${GCSS}.gf-g li{padding:0}.gf-g .bn-b small{margin-left:10px}.bn-b{display:block;width:100%;min-height:54px;padding:13px 14px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.gf-g .bn-b b{font-weight:600;line-height:1.55}.bn-n{display:grid;gap:5px;font-size:13.5px;color:var(--muted)}.bn-n input{width:100%;min-height:46px;padding:0 12px;font:inherit;font-size:16px;color:var(--ink);background:var(--paper,#F6F1E8);border:1px solid var(--line);border-radius:10px}</style>
<div class="overline">생일첩 · 축하하기</div>
<h1>현수막·답례품에 뭐라고 쓰지?</h1>
<p class="lead">누르면 복사돼요. 이름을 적으면 문구에 바로 들어가요.</p>
<form class="form" onsubmit="return false" autocomplete="off"><label class="bn-n">이름 <input id="bn-name" maxlength="14" placeholder="박영희 여사, 하준이처럼 적어 주세요"></label></form>
<div id="gf">
<nav class="gf-w" aria-label="무슨 잔치">${SAY.map(([id, nm], i) => `<a href="#${id}"${i ? '' : ' class="on"'}>${nm}</a>`).join('')}</nav>
<div class="gf-p" role="group" aria-label="쓰는 곳">${[['', '다 보기'], ...USE].map(([p, s]) => `<button type="button" data-p="${p}" aria-pressed="${!p}">${s}</button>`).join('')}</div>
${SAY.map(([id, nm, d, G], i) => `<div class="gf-g${i ? '' : ' on'}" id="${id}"><h2>${nm} 문구</h2><ul>${G.map((x) => li(x, d)).join('')}</ul></div>`).join('\n')}
</div>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note"><a href="/invite/">초대장 그림으로 만들기</a> · <a href="/message/">축하 문구</a> · <a href="/janchi/">잔치 날짜 보기</a></p>
<script src="/js/give.js" defer></script><script src="/js/banner.js" defer></script>
`;
  lastmod[url] = '2026-12-28';
  write(url, shell({ url, title: '칠순·팔순·환갑·돌 현수막 문구 — 답례품 문구, 초대 문구까지 이름 넣어 복사', desc: '칠순과 팔순, 환갑, 돌, 백일, 생일 잔치에 쓸 현수막 문구와 답례품 문구, 초대 글을 모았어요. 이름을 적으면 문구에 바로 들어가고, 누르면 복사돼요.', body, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '잔치 문구', url }]), faqLd(faq)] }));
}
