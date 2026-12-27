/* 생일첩 /number/ — 탄생수(라이프 패스 넘버) 계산과 궁합 (2026-12-28). 셈은 src/js/number.js.
 * 셈법·수의 성격은 아래 METHOD, 잘 맞는 수 세 무리는 MATCH 의 표를 따랐다(둘 다 2026-12-28 에 열어 봄). 풀이 글은 새로 썼다 */
import { createRequire } from 'node:module';

export const NB = createRequire(import.meta.url)('../src/js/number.js');
const METHOD = 'https://www.mindbodygreen.com/articles/numerology';
const MATCH = 'https://www.yahoo.com/lifestyle/numerology-compatibility-chart-numeric-love-155300657.html';

/* 수: [한마디, 성격, 연애, 아쉬운 점] */
export const MEAN = {
  1: ['먼저 시작하는 사람', '식당도 여행지도 먼저 정하는 쪽이에요. 남이 정해 둔 대로 따라가면 금방 답답해져요.', '좋으면 먼저 연락해요. 밀고 당기는 걸 피곤해해요.', '도와 달라는 말을 잘 못 해요. 혼자 끌어안고 있다가 지치곤 해요.'],
  2: ['분위기를 읽는 사람', '모임에서 말이 없는 사람을 제일 먼저 알아채요. 싸운 두 사람 사이에서 말을 전해 주는 역할도 자주 맡아요.', '상대 기분에 맞춰 주는 편이에요. 답장이 짧으면 이유를 한참 생각해요.', '싫다는 말을 미루다가 한꺼번에 서운해져요.'],
  3: ['말로 분위기를 띄우는 사람', '같은 이야기도 재밌게 해요. 단체방이 조용하면 먼저 사진을 올리는 쪽이에요.', '표현이 많아요. 재미있는 걸 보면 바로 보내 주고 싶어 해요.', '벌여 놓은 일이 많아요. 속상한 날에도 웃어넘겨서 남들이 잘 몰라요.'],
  4: ['차근차근 쌓는 사람', '약속 시간보다 먼저 와 있어요. 여행 가면 예약 번호를 모아 두는 사람이에요.', '말보다 행동이에요. 데리러 오고, 고장 난 걸 고쳐 줘요.', '계획이 갑자기 바뀌면 티가 나요. 쉬는 날에도 할 일을 찾아요.'],
  5: ['새로운 걸 찾아다니는 사람', '늘 가던 길보다 안 가 본 길이 좋아요. 새 가게가 생기면 일단 들어가 봐요.', '같이 놀 때 제일 좋은 짝이에요. 붙잡으려 하면 한 걸음 물러나요.', '싫증이 빨라요. 운동 등록은 했는데 몇 번 안 간 적이 있을지도요.'],
  6: ['챙기는 사람', '누가 아프다고 하면 죽부터 떠올려요. 모임 뒤에 다들 잘 들어갔는지 묻는 것도 이 사람이에요.', '정이 깊고 오래 가요. 사소한 것까지 기억해 줘요.', '부탁하지 않은 일까지 해 주고 서운해할 때가 있어요.'],
  7: ['혼자 깊이 파는 사람', '궁금한 게 생기면 새벽까지 찾아봐요. 여럿이 있는 자리 다음 날은 혼자 있어야 충전돼요.', '마음 여는 데 오래 걸려요. 한번 열면 속 이야기를 다 해요.', '생각만 하고 말을 안 해서 차갑다는 오해를 받아요.'],
  8: ['일을 크게 벌이는 사람', '목표가 있어야 신나요. 물건을 살 때도 오래 쓸 걸 제대로 골라요.', '좋아하는 사람에게는 아끼지 않아요. 대신 바쁘면 연락이 뜸해져요.', '이기고 지는 데 마음을 많이 써요. 쉬는 걸 노는 거라고 여겨요.'],
  9: ['품이 넓은 사람', '내 일이 아닌데도 마음을 써요. 오래전 친구 소식까지 궁금해해요.', '이해심이 커요. 헤어진 뒤에도 상대가 잘 지내길 바라는 쪽이에요.', '지나간 일을 오래 붙들어요. 버리지 못한 물건도 많을 거예요.'],
  11: ['느낌이 빠른 사람', '처음 만난 자리에서 분위기를 금방 알아채요. 2처럼 남을 살피는데 감이 한층 예민해요.', '말하지 않아도 상대 마음이 바뀐 걸 느껴요. 그래서 설레기도 하고 지치기도 해요.', '사람 많은 곳에 오래 있으면 쉽게 피곤해져요. 잠이 보약이에요.'],
  22: ['큰 그림을 실제로 만드는 사람', '꿈은 큰데 순서표도 같이 짜요. 4의 꼼꼼함에 욕심이 더 붙은 수예요.', '함께 살 집이나 몇 년 뒤 이야기를 일찍 꺼내요.', '기준이 높아서 다 된 일도 다시 손봐요. 이쯤이면 됐다고 말해 주는 사람이 필요해요.'],
  33: ['아낌없이 퍼 주는 사람', '6의 챙기는 마음이 식구를 넘어 동네까지 가요. 고민 상담을 자주 들어 줘요.', '주는 걸 더 좋아해요. 받을 때는 어쩔 줄 몰라 해요.', '남 챙기다 내 밥을 거르곤 해요. 거절도 연습해 봐요.']
};
/* 두 수(줄인 수)의 한 줄 — 작은 수-큰 수 */
export const PAIR = {
  '1-1': '둘 다 앞장서려 해요. 이번엔 너, 다음엔 나, 차례를 정하면 편해요.', '1-2': '1이 정하면 2가 살을 붙여요. 2에게 정말 괜찮은지 한 번 더 물어봐요.', '1-3': '1이 일을 벌이고 3이 사람을 모아요. 마무리는 누가 할지 정해 둬요.',
  '1-4': '1은 지금 가자고 하고 4는 예약부터 하자고 해요. 출발 날짜만 먼저 정해요.', '1-5': '갑자기 떠나도 둘 다 신나요. 통장은 가끔 같이 들여다봐요.', '1-6': '6이 챙겨 주는 걸 1이 간섭으로 느낄 수 있어요. 고맙다는 말이 약이에요.',
  '1-7': '각자 할 일 하다가 만나도 서운하지 않아요. 가끔은 일부러 같이 밥을 먹어요.', '1-8': '일할 때는 든든하고 싸울 때는 뜨거워요. 이기려고 하지 않으면 오래가요.', '1-9': '1은 앞을 보고 9는 주변을 봐요. 서로 못 본 걸 알려 주는 사이예요.',
  '2-2': '말 안 해도 통해요. 둘 다 서운한 걸 숨기니 먼저 말하기로 약속해요.', '2-3': '3이 떠들고 2가 웃어 줘요. 가끔은 3이 듣는 쪽을 맡아요.', '2-4': '4가 지키는 약속에 2가 마음을 놓아요. 기념일 챙기는 것도 잘 맞아요.',
  '2-5': '5는 나가자고 하고 2는 집이 좋아요. 한 주씩 번갈아 정해 봐요.', '2-6': '둘 다 챙기는 쪽이라 다정해요. 서로 양보하다가 저녁 메뉴를 못 정해요.', '2-7': '7이 조용할 때 2는 걱정부터 해요. 7이 “혼자 있고 싶어”라고 말해 주면 풀려요.',
  '2-8': '8이 밖에서 달리고 2가 숨 돌릴 곳이 되어 줘요. 8은 고마움을 말로 해요.', '2-9': '둘 다 마음이 약해요. 남의 부탁은 둘이 상의하고 받아요.', '3-3': '웃다가 하루가 가요. 공과금 내는 날은 알람을 맞춰 둬요.',
  '3-4': '3은 즉흥이고 4는 계획이에요. 여행 첫날은 4가, 둘째 날은 3이 짜 봐요.', '3-5': '심심할 틈이 없어요. 둘 다 벌이기만 하니 하나씩 끝내고 넘어가요.', '3-6': '3이 집에 웃음을 들이고 6이 밥상을 차려요. 설거지는 3이 해요.',
  '3-7': '3은 말로 풀고 7은 생각으로 풀어요. 7에게는 하루쯤 시간을 줘요.', '3-8': '3의 재치와 8의 추진력이 만나요. 8이 바쁠 때 3이 심심해하는 것만 조심해요.', '3-9': '둘 다 친구가 많아요. 둘만 있는 날을 달력에 적어 둬요.',
  '4-4': '흔들림 없이 오래가요. 매주 같은 식당만 가고 있다면 한 번쯤 바꿔 봐요.', '4-5': '4는 뿌리, 5는 바람 같아요. 저축은 4에게, 주말은 5에게 맡겨 봐요.', '4-6': '집 꾸미고 살림하는 데 손발이 맞아요. 쉬는 날에는 청소 말고 놀아요.',
  '4-7': '둘 다 조용하고 믿을 만해요. 속마음은 말해야 알아요.', '4-8': '돈 모으는 이야기가 재밌는 사이예요. 일 이야기를 안 하는 날도 정해요.', '4-9': '4는 내 것부터, 9는 남부터 챙겨요. 빌려주는 돈은 꼭 같이 정해요.',
  '5-5': '어디든 같이 가요. 돌아올 집을 챙기는 사람이 한 명은 있어야 해요.', '5-6': '6은 같이 있고 싶고 5는 나가고 싶어요. 몇 시에 온다고만 말해도 편해져요.', '5-7': '낯선 곳에서 5는 뛰어다니고 7은 들여다봐요. 다녀와서 할 말이 많아요.',
  '5-8': '8은 목표로, 5는 재미로 움직여요. 서로 급할 때 재촉하지 않으면 괜찮아요.', '5-9': '여행도 사람도 좋아해요. 헤어질 때 인사가 길어지는 사이예요.', '6-6': '서로 챙기느라 바빠요. 가끔은 둘 다 아무것도 안 하고 배달시켜요.',
  '6-7': '6은 물어보고 7은 대답이 늦어요. 7이 먼저 한마디 하면 6이 안심해요.', '6-8': '8이 벌고 6이 꾸리는 그림이 나와요. 6의 수고를 당연하게 여기지 않기로 해요.', '6-9': '둘 다 정이 많아 손님이 끊이지 않아요. 내 식구 챙길 힘은 남겨 둬요.',
  '7-7': '같은 방에서 각자 책을 봐도 편해요. 며칠째 말이 없었다면 산책을 나가요.', '7-8': '7은 왜 하는지, 8은 얼마나 됐는지를 물어요. 둘을 합치면 실수가 적어요.', '7-9': '깊은 이야기를 밤새 해요. 현실 이야기는 낮에 따로 해요.',
  '8-8': '목표가 같으면 무섭게 잘해요. 다른 쪽을 보면 부딪치니 큰 결정은 앉아서 해요.', '8-9': '8이 모으고 9가 나눠요. 얼마까지 나눌지만 정해 두면 돼요.', '9-9': '서로 다 이해해 줘요. 그래도 화난 건 화났다고 말해요.'
};
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const one = (n) => (n > 9 ? n / 11 * 2 : n);
export const pairLine = (a, b) => PAIR[NB.pair(a, b).key];
const TRIO = { 1: [1, 5, 7], 2: [2, 4, 8], 3: [3, 6, 9] };
const good = (n) => Object.values(TRIO).find((t) => t.includes(one(n)));
/* 1950~2025년에 있던 날을 다 세어 본 비율 */
export function share() {
  const n = {}; let all = 0;
  for (let y = 1950; y <= 2025; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= NB.dim(y, m); d++) { const r = NB.calc(y, m, d).n; n[r] = (n[r] || 0) + 1; all++; }
  return { n, all };
}

export default function (c) {
  const { shell, write, crumbs, faqLd, lastmod } = c;
  const url = '/number/';
  const s = share(), pct = (k) => (s.n[k] / s.all * 100).toFixed(1);
  const opt = (n, suf) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${i + 1}${suf}</option>`).join('');
  const row = (p) => `<div class="lb-row"><label>태어난 해<select name="${p}y"><option value="">년</option></select></label><label>월<select name="${p}m"><option value="">월</option>${opt(12, '월')}</select></label><label>일<select name="${p}d"><option value="">일</option>${opt(31, '일')}</select></label></div>`;
  const ex = NB.calc(1996, 5, 17);
  const faq = [
    ['탄생수는 어떻게 계산하나요?', '양력 생년월일의 숫자를 모두 더하고, 한 자리가 될 때까지 다시 더해요. 1996년 5월 17일이면 1+9+9+6+0+5+1+7 = 38, 3+8 = 11이에요. 11, 22, 33이 나오면 거기서 멈춰요.'],
    ['탄생수 11은 2라고 해도 되나요?', '둘 다 맞아요. 11, 22, 33을 그대로 두는 방식과 끝까지 줄이는 방식이 있어요. 줄이면 11은 2, 22는 4, 33은 6이에요. 이 쪽은 둘 다 보여 줘요.'],
    ['다른 데서 계산하니 수가 달라요.', '월과 일을 먼저 한 자리로 줄이고 더하는 곳도 있어요. 끝까지 줄인 한 자리 수는 어느 쪽이든 같고, 11·22·33이 나오느냐만 달라져요.'],
    ['음력 생일로 계산하나요?', '서양에서 온 셈이라 양력 생일로 해요. 음력 생일만 안다면 양력 날짜로 바꿔서 넣으면 돼요.']
  ];
  const title = '탄생수 계산 — 내 탄생수 1~9·11·22·33 뜻과 탄생수 궁합';
  const desc = '생년월일을 고르면 탄생수가 바로 나와요. 더하는 과정, 1부터 9와 11·22·33의 성격과 연애 풀이, 잘 맞는 수, 두 사람 탄생수 궁합까지 볼 수 있어요.';
  const card = (n) => {
    const [h, a, b, d] = MEAN[n], g = good(n);
    return `<article class="nb-c" id="n${n}"><h3><i>${n}</i><span>탄생수 ${n}<small class="nb-one">${h}</small></span></h3>
<div class="nb-txt"><p>${a}</p><p><b>연애</b> ${b}</p><p><b>아쉬운 점</b> ${d}</p><p class="nb-g"><b>잘 맞는 수</b> ${g.map((x) => `<a href="#n${x}">${x}</a>`).join('')}${n > 9 ? `<small>줄인 수 ${one(n)}${one(n) === 6 ? '으' : ''}로 봤어요</small>` : ''}</p></div>
${n > 9 ? '' : `<details><summary>탄생수 ${n} 궁합 모두 보기</summary><ul>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<li><b>${NB.gwa(n)} ${x}</b> <span data-w="${x}">${pairLine(n, x)}</span></li>`).join('')}</ul></details>`}</article>`;
  };
  const body = `
<style>
.lb-next .nb-big{font-size:68px;line-height:1.05;color:#E0B04A}
.nb-st{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;padding-top:10px;border-top:1px solid #4a4038}
.lb-next .nb-st span{font-size:15px;color:#F3EDE0;font-variant-numeric:tabular-nums}
.lb-next .nb-st b{font-size:17px;color:#E0B04A}
.lb-next .nb-line{font-size:16px;line-height:1.6;color:#F3EDE0}
.nb-mean{margin-top:8px;padding:8px 14px;background:var(--card);border:1px solid var(--line);border-radius:14px}
.nb-mean p,.nb-c p{font-size:15px;margin:7px 0}
.nb-who{margin:4px 0 -6px;font-size:14px;font-weight:700;color:var(--ink)}
.nb-c{margin:10px 0;padding:14px;background:var(--card);border:1px solid var(--line);border-radius:14px;scroll-margin-top:10px}
.nb-c h3{display:flex;align-items:center;gap:12px;margin:0;font-size:14px;color:var(--muted)}
.nb-c h3 i{flex:none;min-width:48px;font:700 40px/1 var(--serif);color:var(--seal);text-align:center}
.nb-c h3 small{display:block;font-size:17px;color:var(--ink)}
.nb-g{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.nb-g a{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:var(--paper);font:700 17px var(--serif);text-decoration:none}
.nb-g small{font-size:12.5px;color:var(--muted)}
.nb-c summary{min-height:40px;display:flex;align-items:center;font-size:14px;color:var(--seal-deep);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.nb-c ul{list-style:none;margin:0}.nb-c li{padding:7px 0;margin:0;border-top:1px solid var(--line-soft)}
.nb-nav{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.nb-nav a{display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card);font:700 18px var(--serif);color:var(--ink);text-decoration:none}
</style>
<div class="overline">생일첩 · 계산기</div>
<h1>탄생수 계산</h1>
<p class="lead">생년월일 숫자를 모두 더한 수예요. 재미로 보는 서양 수비학이에요.</p>
<form class="form lb" id="nb-form" novalidate>
${row('a')}
<p class="lb-hint" id="nb-hint" role="status" hidden></p>
</form>
<div id="nb-out" class="out" aria-live="polite"><div class="lb-next"><small>보기 · 1996년 5월 17일생</small><b class="nb-big">${ex.n}</b><span>한 자리로 줄이면 ${ex.one} · ${MEAN[ex.n][0]}</span><div class="nb-st">${NB.stepsHtml(ex)}</div></div></div>
<p class="note">양력 생일로 골라 주세요. 11·22·33은 더 줄이지 않고 두는 방식이에요. 넣은 생일은 저장하지 않아요.</p>
<section>
<h2>두 사람 탄생수 궁합</h2>
<form class="form lb" id="nb-pair" novalidate>
<p class="nb-who">나</p>${row('b')}
<p class="nb-who">상대</p>${row('c')}
<p class="lb-hint" id="nb-phint" role="status" hidden></p>
</form>
<div id="nb-pout" class="lb-next out" aria-live="polite" hidden></div>
<div class="facts f3">${Object.values(TRIO).map((t, i) => `<div class="fact"><small>서로 잘 맞는 수</small><b>${t.join(' · ')}</b><i>${['&nbsp;', '11과 22도 여기', '33도 여기'][i]}</i></div>`).join('')}</div>
<p class="note">잘 맞는 수는 <a href="${MATCH}" rel="noopener">수비학 궁합표(영어)</a>를 따랐어요. 책마다 조금씩 달라요.</p>
</section>
<section>
<h2>탄생수별 뜻</h2>
<nav class="nb-nav" aria-label="탄생수 고르기">${ALL.map((n) => `<a href="#n${n}">${n}</a>`).join('')}</nav>
${ALL.map(card).join('\n')}
<p class="note">셈법과 수의 성격은 <a href="${METHOD}" rel="noopener">수비학 소개 글(영어)</a>을 참고해 새로 썼어요.</p>
</section>
<section>
<h2>탄생수 11·22·33은 얼마나 드물까</h2>
<div class="facts f3">${[11, 22, 33].map((n) => `<div class="fact"><small>탄생수 ${n}</small><b>${pct(n)}%</b><i>${Math.round(s.all / s.n[n])}일에 하루꼴</i></div>`).join('')}</div>
<p class="note">1950년부터 2025년까지 있던 날짜 ${s.all.toLocaleString('ko-KR')}일을 다 넣어 세어 봤어요.</p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note"><a href="/lunar/">음력 생일 양력 날짜</a> · <a href="/biorhythm/">바이오리듬</a> · <a href="/zodiac/">별자리</a> · <a href="/ddi/">띠 찾기</a></p>
<script src="/js/number.js" defer></script>
`;
  lastmod[url] = '2026-12-28';
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '탄생수 계산', url }]), faqLd(faq)] }));
}
