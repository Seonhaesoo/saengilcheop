/* 생일첩 별자리 — /zodiac/(생일로 찾기), /zodiac/match/(별자리 궁합), 별자리 페이지의 궁합 칸 (2026-12-26). 셈은 src/js/zodiac.js */
import { createRequire } from 'node:module';
import { ZODIAC } from '../data/meta.mjs';

const require = createRequire(import.meta.url);
export const Z = require('../src/js/zodiac.js');
/* 별자리마다 세 낱말 */
export const WORDS = {
  aquarius: ['독창적', '자유', '이상'], pisces: ['공감', '상상력', '직감'], aries: ['행동파', '솔직함', '시작'], taurus: ['끈기', '안정', '좋은 취향'],
  gemini: ['호기심', '말솜씨', '재치'], cancer: ['다정함', '가족', '기억력'], leo: ['당당함', '리더', '너그러움'], virgo: ['꼼꼼함', '성실', '분석'],
  libra: ['균형', '센스', '중재'], scorpio: ['집중', '열정', '비밀'], sagittarius: ['모험', '낙천적', '솔직함'], capricorn: ['책임감', '목표', '꾸준함']
};
const by = (k) => ZODIAC.find((z) => z.slug === k);
const L = Z.KEYS.map((k) => { const z = by(k); return { slug: k, kor: z.kor, sym: z.sym, el: z.el, f: z.from, t: z.to, k: WORDS[k] }; });
const span = (z) => `${z.from[0]}.${z.from[1]}~${z.to[0]}.${z.to[1]}`;
export const zData = () => `<script type="application/json" id="zd-data">${JSON.stringify(L)}</script>`;
export const rank = (k) => L.map((z) => ({ z, r: Z.match(k, z.slug, by(k).el, z.el) })).sort((a, b) => b.r.score - a.r.score);

/* 별자리 페이지 위쪽 — 낱말 셋, 잘 맞는·끌리는·조심할 별자리 */
export const zChips = (k) => `<p class="zk">${[`${by(k).el}의 별자리`, ...WORDS[k]].map((x) => `<span>${x}</span>`).join('')}</p>`;
export function zMatchSection(z) {
  const at = (g) => L.filter((x) => Z.gap(z.slug, x.slug) === g);
  const cell = (label, list, say) => `<div class="zc"><small>${label}</small>${list.map((x) => `<a href="/zodiac/${x.slug}/">${x.sym} ${x.kor}</a>`).join('')}<p>${say}</p></div>`;
  return `<section>
<h2>${z.kor} 궁합</h2>
<div class="zcs">${cell('잘 맞아요', at(4), Z.A[4].love)}${cell('정반대라 끌려요', at(6), Z.A[6].love)}${cell('자주 부딪혀요', at(3), Z.A[3].care)}</div>
<p><a class="zgo" href="/zodiac/match/">다른 별자리와 궁합 보기</a></p>
</section>`;
}

export function buildZodiac(c) {
  const { shell, write, crumbs, faqLd, lastmod } = c;
  const opt = (a, b, s) => Array.from({ length: b - a + 1 }, (_, i) => `<option value="${a + i}">${a + i}${s}</option>`).join('');
  const js = '<script src="/js/zodiac.js" defer></script>', ai = ZODIAC.findIndex((z) => z.slug === 'aries'), ORDER = ZODIAC.slice(ai).concat(ZODIAC.slice(0, ai));
  const ZQ = [['별자리는 양력으로 보나요?', '네, 양력 생일로 봐요. 음력 생일만 안다면 <a href="/lunar/">양력 날짜</a>로 바꿔서 찾으세요.'],
    ['13번째 별자리가 있나요?', '하늘에서 해가 지나는 길에는 뱀주인자리도 있어요. 하지만 별점에서는 한 해를 열둘로 똑같이 나누기 때문에 넣지 않아요. 내 별자리는 그대로예요.'],
    ['12월 22~24일생은 사수자리인가요, 염소자리인가요?', '여기서는 우리나라에 널리 퍼진 날짜표를 따라 사수자리로 적었어요. 해의 위치로 따지는 서양 별점에서는 동지 무렵인 12월 22일쯤부터 염소자리로 봐요. 두 별자리를 다 읽어 보세요.'],
    ['책마다 날짜가 다른 까닭은요?', '해가 다음 별자리로 넘어가는 시각이 해마다 조금씩 달라서예요. 바뀌는 날 앞뒤 하루에 태어났다면 두 별자리를 같이 보세요.']];
  write('/zodiac/', shell({ url: '/zodiac/', title: '별자리 찾기 — 생일로 보는 12별자리 날짜와 성격, 순서와 영어 이름', desc: '태어난 달과 날만 고르면 내 별자리가 나와요. 물병자리부터 염소자리까지 열두 별자리의 날짜와 성격, 순서와 영어 이름까지 볼 수 있어요.', body: `<div class="overline">생일첩</div><h1>별자리 찾기</h1>
<div class="form mdy zd"><select id="zd-m" aria-label="태어난 달"><option value="">태어난 달</option>${opt(1, 12, '월')}</select><select id="zd-d" aria-label="태어난 날"><option value="">날</option>${opt(1, 31, '일')}</select>
<p id="zd-out" class="mdy-out" aria-live="polite" hidden></p></div>
<p><a class="zgo" href="/zodiac/match/">별자리 궁합 보기</a></p>
<section><h2>열두 별자리</h2><div class="grid g3">${L.map((z) => `<a href="/zodiac/${z.slug}/"><b>${z.sym} ${z.kor}</b><small>${span(by(z.slug))}</small></a>`).join('')}</div></section>
<section><h2>별자리 순서와 영어 이름</h2>
<table class="jc-t jc-y"><thead><tr><th>순서</th><th>영어</th><th>날짜</th></tr></thead><tbody>${ORDER.map((z, i) => `<tr><td><b>${i + 1}. ${z.kor}</b></td><td>${z.sym} ${z.en}</td><td>${span(z)}</td></tr>`).join('')}</tbody></table>
<p class="note">별자리는 봄이 시작되는 양자리부터 세요.</p></section>
<section><h2>자주 묻는 질문</h2>${ZQ.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>
<p class="note">별자리가 바뀌는 날은 해마다 하루쯤 달라요. 경계에 태어났다면 앞뒤 별자리를 함께 보세요.</p>`, extraBody: zData() + js, jsonld: crumbs([{ name: '생일첩', url: '/' }, { name: '12별자리', url: '/zodiac/' }]) }));
  lastmod['/zodiac/'] = '2026-12-28';

  const url = '/zodiac/match/', sel = (id, label) => `<label>${label}<select id="${id}"><option value="">고르기</option>${L.map((z) => `<option value="${z.slug}">${z.kor} (${span(by(z.slug))})</option>`).join('')}</select></label>`;
  const faq = [
    ['점수는 어떻게 매기나요?', '열두 별자리를 둥글게 놓고 두 별자리가 몇 칸 떨어졌는지 봐요. 서양 점성술에서는 네 칸 떨어진 사이를 가장 편하게, 세 칸 떨어진 사이를 자주 부딪히는 사이로 봐요. 점수는 그 차례를 알아보기 쉽게 숫자로 바꾼 거예요.'],
    ['점수가 낮으면 안 맞는 건가요?', '재미로 보는 거예요. 별자리로 사람 사이를 맞힌다는 과학적 근거는 없어요. 낮은 점수는 서로 다른 점이 많다는 뜻으로 가볍게 읽어 주세요.']
  ];
  const body = `
<div class="overline"><a href="/zodiac/">생일첩 · 12별자리</a></div>
<h1>별자리 궁합</h1>
<div class="form zm">${sel('zm-a', '나')}${sel('zm-b', '상대')}</div>
<div id="zm-out" hidden>
<div id="zm-wheel"></div>
<div id="zm-res" class="zr" aria-live="polite" hidden><small id="zm-t"></small><p class="zr-s"><strong id="zm-s"></strong>점</p><b id="zm-h"></b><p id="zm-p"></p>
<dl><dt>연애</dt><dd id="zm-l"></dd><dt>친구·일</dt><dd id="zm-w"></dd><dt>조심할 점</dt><dd id="zm-c"></dd></dl></div>
<h2 id="zm-rank-h"></h2><ol class="zrk" id="zm-rank"></ol>
</div>
<section><h2>한눈에 보는 별자리 궁합</h2>
<div class="tw"><table class="tb zt"><tr><th>별자리</th><th>잘 맞아요</th><th>끌려요</th></tr>${L.map((z) => { const g = (n) => L.filter((x) => Z.gap(z.slug, x.slug) === n).map((x) => x.kor).join(', '); return `<tr><td><a href="/zodiac/${z.slug}/">${z.sym} ${z.kor}</a></td><td>${g(4)}</td><td>${g(6)}</td></tr>`; }).join('')}</table></div></section>
<section><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>
<div class="grid g2"><a href="/zodiac/"><b>별자리 찾기</b><small>생일로 내 별자리</small></a><a href="/biorhythm/"><b>바이오리듬</b><small>두 사람 곡선 비교</small></a><a href="https://sajucheop.com/gunghap/"><b>사주 궁합</b><small>두 사람 생일로</small></a><a href="https://tarot.sajucheop.com/love/"><b>연애 타로</b><small>카드로 보는 마음</small></a></div>`;
  write(url, shell({ url, title: '별자리 궁합 — 열두 별자리 궁합 점수와 잘 맞는 별자리', desc: '두 사람의 별자리만 고르면 궁합 점수와 연애, 친구·일, 조심할 점이 나와요. 열두 별자리마다 가장 잘 맞는 별자리와 정반대라 끌리는 별자리도 한눈에 볼 수 있어요.', body, extraBody: zData() + js, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '12별자리', url: '/zodiac/' }, { name: '별자리 궁합', url }]), faqLd(faq)] }));
  lastmod[url] = '2026-12-26';
  Z.KEYS.forEach((k) => { lastmod[`/zodiac/${k}/`] = '2026-12-26'; });
}
