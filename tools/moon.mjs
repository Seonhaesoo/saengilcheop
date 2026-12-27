/* 생일첩 /moon/ 보름달 날짜·달 모양, /stone/ 탄생석 (2026-12-28).
 * 달: 셈·첫 화면 글은 src/js/moon.js 를 빌드·브라우저·시험이 같이 쓴다. 표는 10월부터 다음 해를 앞세운다.
 * 탄생석: 이름·뜻은 data/meta.mjs, 한 달에 여러 개인 것과 색은 GIA(2026-12-28 달마다 열어 확인) */
import { createRequire } from 'node:module';
import { BIRTHSTONE, ZODIAC } from '../data/meta.mjs';

const require = createRequire(import.meta.url);
export const MOON = require('../src/js/moon.js');
const USNO = 'https://aa.usno.navy.mil/data/MoonPhases', NASA = 'https://science.nasa.gov/moon/moon-phases/', GIA = 'https://www.gia.edu/birthstones', JA = 'https://www.jewelers.org/education/gemstones/birthstones';


/* 그해 명절(음력 달·날)의 양력 날짜와 가장 가까운 보름 시각 */
export function feast(Lunar, y, lm, ld) {
  Lunar.setLunarDate(y, lm, ld, false);
  const s = Lunar.getSolarCalendar(), o = { y: s.year, m: s.month, d: s.day };
  const full = MOON.list(y, 2).sort((a, b) => Math.abs(MOON.diff(o, a)) - Math.abs(MOON.diff(o, b)))[0];
  return { o, full, w: new Date(Date.UTC(o.y, o.m - 1, o.d)).getUTCDay() };
}

function moonPage(c) {
  const { shell, write, crumbs, faqLd, today, lastmod, lunarOf, Lunar } = c;
  const url = '/moon/', { md, clock, WD, list } = MOON, T = { y: today.y, m: today.m, d: today.d };
  const A = today.m >= 10 ? today.y + 1 : today.y, B = A === today.y ? today.y + 1 : today.y;
  const at = (x) => `${md(x)} ${clock(x)}`;
  const gap = (f) => { const n = MOON.diff(f.o, f.full); return n === 0 ? '그날' : n === 1 ? '다음 날' : n === -1 ? '하루 전' : `${Math.abs(n)}일 ${n > 0 ? '뒤' : '전'}`; };
  const year = (y) => {
    const F = [['정월대보름', feast(Lunar, y, 1, 15)], ['추석', feast(Lunar, y, 8, 15)]], full = list(y, 2), neu = list(y, 0);
    const cell = (x, tag) => `<div class="mo-c"><b>${x.d}일</b> <span class="${x.w === 0 ? 'sun' : x.w === 6 ? 'sat' : ''}">${WD[x.w]}</span><small>${clock(x)}${tag ? ` · ${tag}` : ''}</small></div>`;
    const tagOf = (x) => F.filter(([, f]) => MOON.diff(f.full, x) === 0).map(([n]) => `${n} 달`).join('');
    const rows = Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<tr data-ym="${y}-${m}"><td><b>${m}월</b></td><td>${full.filter((x) => x.m === m).map((x) => cell(x, tagOf(x))).join('') || '없어요'}</td><td>${neu.filter((x) => x.m === m).map((x) => cell(x)).join('') || '없어요'}</td></tr>`).join('\n');
    return `<section id="y${y}">
<h2>${y}년 보름달 날짜</h2>
<div class="facts f2">${F.map(([n, f]) => `<div class="fact hi"><small>${n}</small><b>${md(f.o)} (${WD[f.w]})</b><i>가장 둥근 때는 ${gap(f)}<br>${at(f.full)}</i></div>`).join('')}</div>
<table class="mo-t"><thead><tr><th>달</th><th>보름 (둥근 달)</th><th>삭 (안 보이는 달)</th></tr></thead><tbody>
${rows}
</tbody></table>
</section>`;
  };
  const fa = list(A, 2), ch = feast(Lunar, A, 8, 15), dae = feast(Lunar, A, 1, 15);
  const two = fa.filter((x, i) => fa[i + 1] && fa[i + 1].m === x.m).map((x) => x.m);
  const faq = [
    [`${A}년 보름달은 언제 뜨나요?`, `${fa.map(md).join(', ')}이에요. 모두 ${fa.length}번이에요.${two.length ? ` ${two.join('월, ')}월에는 두 번 들어 있어요.` : ''}`],
    ['추석에는 달이 꼭 둥근가요?', `하루 이틀 어긋나는 해가 많아요. ${A}년 추석은 ${md(ch.o)}이고 달이 가장 둥근 때는 ${at(ch.full)}이에요. 추석은 음력 15일로 정해져 있는데 달이 꽉 차는 순간은 하루 이틀 늦을 때가 있어요. 눈으로는 거의 같아 보여요.`],
    [`${A}년 정월대보름은 언제인가요?`, `${md(dae.o)} ${WD[dae.w]}요일이에요. 달이 가장 둥근 때는 ${at(dae.full)}이에요.`],
    ['초승달과 그믐달은 어떻게 구별하나요?', '우리나라에서 보면 초승달은 오른쪽이, 그믐달은 왼쪽이 밝아요. 초저녁 서쪽에 있으면 초승달, 새벽 동쪽에 있으면 그믐달이에요.']
  ];
  /* 이름 칸 — 각도, 이름, 음력 무렵, 보이는 때(NASA) */
  const SHAPE = [[50, '초승달', '음력 3일 무렵', '초저녁 서쪽'], [90, '상현달', '음력 7~8일', '낮에 떠 한밤에 져요'], [180, '보름달', '음력 15일 무렵', '해 질 때 떠요'], [270, '하현달', '음력 22~23일', '한밤에 떠요'], [310, '그믐달', '음력 27일 무렵', '새벽 동쪽'], [0, '삭', '음력 1일', '안 보여요']];
  const opt = (n, suf) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${i + 1}${suf}</option>`).join('');
  const nf = fa.slice(0, 3).map(md).join(', ');
  const title = `${A}년 보름달 날짜와 시각 — 오늘 달 모양, 내가 태어난 날 달 모양`;
  const desc = `${A}년 보름달은 ${nf} 순으로 떠요. 이번 달 보름과 오늘 달 모양을 바로 보고, 생일을 고르면 태어난 날 달 모양과 음력이 그림으로 나와요.`;
  const body = `<style>
.mo-h{grid-template-columns:128px 1fr;gap:14px 18px;align-items:center;margin-top:14px}.mo-h>div:not(.mo-pic){display:grid;gap:4px}.mo-pic svg{display:block;width:100%;height:auto}
.mo-h p{grid-column:1/-1;margin:0;padding-top:12px;border-top:1px solid #4A4239;font-size:15px;color:#F3EDE0}#mo-facts{grid-template-columns:repeat(auto-fit,minmax(96px,1fr))}.mo-h p b{font-size:20px}.mo-h p span{display:block;margin-top:2px}
.mo-t td{vertical-align:middle}.mo-t td:first-child{white-space:nowrap;width:52px}.mo-t th{white-space:normal}.mo-c+.mo-c{margin-top:8px}.mo-c b{font-size:15.5px}.mo-c small{display:block;font-size:12.5px;color:var(--muted)}.mo-t tr.me td{background:#FBF3E6}
.mo-c .sun{color:var(--seal)}.mo-c .sat{color:var(--el-su)}.mo-n .fact{text-align:center}.mo-n svg{display:block;width:62px;margin:2px auto 8px}
@media(max-width:400px){.mo-h{grid-template-columns:104px 1fr;gap:12px 14px}}
</style>
<div class="overline">생일첩 · 달</div>
<h1>오늘 달 모양과 보름달 날짜</h1>
<div class="lb-next mo-h" id="mo-now">${MOON.hero(T, lunarOf(T.y, T.m, T.d))}</div>
<div class="facts" id="mo-facts">${MOON.facts(T)}</div>
<div class="b-acts"><a href="#y${A}">${A}년 보름달 표</a><a href="#born">태어난 날 달 모양</a></div>
<section id="born">
<h2>내가 태어난 날 달 모양</h2>
<form class="form lb" id="moon-form" novalidate>
  <div class="lb-row jc-row"><label>태어난 해<select name="y"><option value="">년</option></select></label><label>월<select name="m"><option value="">월</option>${opt(12, '월')}</select></label><label>일<select name="d"><option value="">일</option>${opt(31, '일')}</select></label></div>
  <p class="lb-hint" id="mo-hint" role="status" hidden></p>
</form>
<div class="out" id="mo-out" hidden>
<div class="lb-next mo-h" id="mo-big" aria-live="polite"></div>
<div class="b-acts"><button type="button" id="mo-go">그림으로 저장</button><a href="/lunar/">음력 생일 날짜</a></div>
</div>
<div class="card-out" id="mo-card" hidden></div>
<p class="note">밤 9시의 달이에요. 고른 생일은 이 기기 안에서만 셈하고 저장하지 않아요.</p>
</section>
${year(A)}
${year(B)}
<p class="note">한국 시각이에요. <a href="${USNO}" rel="noopener">미국 해군천문대</a> 발표 시각과 견줘 보니 1분 안으로 맞았어요. 새벽이 보름이면 그 전날 저녁 달도 둥글어요.</p>
<section>
<h2>달 모양 이름</h2>
<div class="facts mo-n">${SHAPE.map(([a, n, l, s], i) => `<div class="fact">${MOON.svg(a, 'mo-n' + i)}<b>${n}</b><i>${l}<br>${s}</i></div>`).join('')}</div>
<p class="note">뜨고 지는 때는 <a href="${NASA}" rel="noopener">NASA 달 모양 안내</a>를 보고 적었어요.</p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note"><a href="/stone/">탄생석</a> · <a href="/lunar/">음력 생일</a> · <a href="/cal/${today.y}/">${today.y}년 달력</a></p>
<script src="/js/lunar.js" defer></script><script src="/js/moon.js" defer></script>
`;
  lastmod[url] = '2026-12-28';
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '보름달 날짜와 달 모양', url }]), faqLd(faq)] }));
}

/* ---------- 탄생석 ---------- */
/* 달마다 첫 보석의 색(build.mjs 의 GEM 과 같은 값)과 색 이름, 모양(f 깎은 보석, c 둥근 보석) */
const GEM = [null, '#8E1F2F', '#8A5BB5', '#8FD0D8', '#DCE8EE', '#1F8A5B', '#EFE6D8', '#C2183C', '#9DB83A', '#2450A4', '#E8D9E6', '#E2A32B', '#2FA9A8'];
const TONE = [null, ['짙은 빨강', 'f'], ['연보라에서 짙은 보라', 'f'], ['바다 같은 파랑', 'f'], ['맑고 투명한 빛', 'f'], ['초록', 'f'], ['흰색, 분홍, 검정', 'c'], ['빨강', 'f'], ['풀빛 연두', 'f'], ['파랑', 'f'], ['보는 쪽마다 바뀌는 무지갯빛', 'o'], ['노랑, 파랑, 분홍 여러 색', 'f'], ['하늘색에서 초록', 'c']];
export const MORE = {
  3: [['블러드스톤', '혈석', '짙은 초록에 붉은 점', '#2F4F3A', 'b']],
  6: [['문스톤', '월장석', '맑은 바탕에 푸른 빛', '#DDE6EE', 'c'], ['알렉산드라이트', '', '낮에는 초록, 전등 밑에서는 붉은빛', '#2E8B6A', 'a']],
  8: [['스피넬', '', '빨강, 분홍, 파랑 여러 색', '#D23C55', 'f'], ['사도닉스', '붉은줄무늬마노', '적갈색과 흰색 줄무늬', '#A8492C', 's']],
  10: [['투어멀린', '전기석', '분홍, 빨강, 초록 여러 색', '#D9638F', 'f']],
  11: [['시트린', '황수정', '노랑에서 갈색 도는 주황', '#E9B13A', 'f']],
  12: [['탄자나이트', '', '짙은 파랑에서 보라', '#4B4FB0', 'f'], ['지르콘', '', '파랑, 노랑, 빨강 여러 색', '#4FA3C7', 'f']]
};
const EN = { 블러드스톤: 'Bloodstone', 문스톤: 'Moonstone', 알렉산드라이트: 'Alexandrite', 스피넬: 'Spinel', 사도닉스: 'Sardonyx', 투어멀린: 'Tourmaline', 시트린: 'Citrine', 탄자나이트: 'Tanzanite', 지르콘: 'Zircon' };
let uid = 0;
function gemSvg(color, kind) {
  const id = 'st-g' + (++uid), wrap = (s) => `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
  if (kind === 'f' || kind === 'a') {
    const o = '30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30', w = (p, a) => `<polygon points="${p}" fill="#fff" opacity="${a}"/>`, k = (p, a) => `<polygon points="${p}" fill="#000" opacity="${a}"/>`;
    return wrap(`<polygon points="${o}" fill="${color}"/>${kind === 'a' ? '<polygon points="94,30 94,70 70,94 30,94" fill="#A8325E"/>' : ''}${w('30,6 70,6 62,28 38,28', .38)}${w('6,30 30,6 38,28 28,38', .24)}${w('6,30 28,38 28,62 6,70', .1)}${w('38,28 62,28 72,38 72,62 62,72 38,72 28,62 28,38', .16)}${k('94,30 72,38 72,62 94,70', .1)}${k('94,70 72,62 62,72 70,94', .22)}${k('70,94 62,72 38,72 30,94', .16)}<polygon points="${o}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>`);
  }
  const inner = kind === 'b' ? [[38, 40, 5], [60, 34, 3], [66, 58, 6], [44, 68, 4], [30, 56, 3], [54, 52, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#B8382D"/>`).join('')
    : kind === 's' ? [22, 46, 70].map((y) => `<rect x="0" y="${y}" width="100" height="10" fill="#F3E6D6"/>`).join('')
      : kind === 'o' ? [[34, 40, 16, '#7FD1C2'], [62, 36, 14, '#F2A7B8'], [56, 64, 17, '#9FB8F0'], [32, 66, 11, '#F5D27A']].map(([x, y, r, f]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity=".55"/>`).join('') : '';
  return wrap(`<clipPath id="${id}"><circle cx="50" cy="50" r="44"/></clipPath><circle cx="50" cy="50" r="44" fill="${color}"/><g clip-path="url(#${id})">${inner}<circle cx="60" cy="62" r="60" fill="none" stroke="#000" stroke-opacity=".09" stroke-width="18"/></g><ellipse cx="36" cy="30" rx="14" ry="8" fill="#fff" opacity=".6" transform="rotate(-32 36 30)"/><circle cx="50" cy="50" r="44" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>`);
}
/* 그 달 1일과 말일의 별자리 */
const signs = (m) => ZODIAC.filter((z) => z.from[0] === m || z.to[0] === m).sort((a, b) => (a.to[0] === m ? 0 : 1) - (b.to[0] === m ? 0 : 1));

function stonePage(c) {
  const { shell, write, crumbs, faqLd, today, lastmod } = c, url = '/stone/', months = Array.from({ length: 12 }, (_, i) => i + 1);
  const all = (m) => [BIRTHSTONE[m].name, ...(MORE[m] || []).map((x) => x[0])];
  const ends = (w) => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '이에요' : '예요';
  const pick = months.map((m) => `<a href="#t${m}" data-m="${m}"${m === today.m ? ' class="cur" aria-current="true"' : ''}>${gemSvg(GEM[m], TONE[m][1])}<b>${m}월</b><small>${BIRTHSTONE[m].name}</small></a>`).join('');
  const panel = (m) => {
    const s = BIRTHSTONE[m], x = MORE[m] || [];
    return `<div id="st-${m}"${m === today.m ? '' : ' hidden'}>
<div class="st-big">${gemSvg(GEM[m], TONE[m][1])}<div><small>${m}월 탄생석 · ${s.en}</small><b>${s.name}</b><span>${s.meaning.replace(/·/g, ', ')}</span><span>${TONE[m][0]}</span></div></div>
${x.length ? `<div class="facts f2">${x.map(([n, k, t, col, kind]) => `<div class="fact st-x">${gemSvg(col, kind)}<div><b>${n}</b><i>${EN[n]}<br>${k ? k + '<br>' : ''}${t}</i></div></div>`).join('')}</div>` : ''}
<div class="grid g3 st-go">${signs(m).map((z) => `<a href="/zodiac/${z.slug}/"><b>${z.kor}</b><small>${z.from[0]}.${z.from[1]}~${z.to[0]}.${z.to[1]}</small></a>`).join('')}<a href="/flower/${m}/"><b>${m}월 탄생화</b><small>날짜별 꽃</small></a></div>
</div>`;
  };
  const faq = [
    ['1월부터 12월까지 탄생석은 무엇인가요?', months.map((m) => `${m}월 ${BIRTHSTONE[m].name}`).join(', ') + ends(BIRTHSTONE[12].name) + '.'],
    ['탄생석이 두 개 넘는 달은 언제인가요?', `${Object.keys(MORE).map((m) => `${m}월(${all(+m).join(', ')})`).join(', ')}이에요. 마음에 드는 쪽을 고르면 돼요.`],
    ['날짜별 탄생석도 있나요?', '하루하루 정한 탄생석 표도 돌아다니지만 표마다 보석이 달라요. 보석 가게에서는 달로 정한 탄생석을 써요.'],
    ['책이나 가게마다 탄생석이 다른 이유는요?', '목록을 만든 곳이 달라서 그래요. 3월 블러드스톤과 8월 사도닉스는 미국보석연구소(GIA) 글에는 있는데 미국보석상협회 목록에는 없어요.']
  ];
  const title = '탄생석 월별 — 1월 가넷부터 12월 터키석까지 색과 의미, 영어 이름';
  const desc = `태어난 달을 누르면 탄생석 이름과 뜻, 색이 나와요. 1월 가넷, 2월 자수정, 3월 아쿠아마린, 4월 다이아몬드. 보석이 여러 개인 ${Object.keys(MORE).join('·')}월도 모두 적었어요.`;
  const body = `<style>
#st-pick svg{display:block;width:34px;margin:0 auto 4px}#st-pick a{min-height:84px}
.st-big{display:grid;grid-template-columns:112px 1fr;gap:18px;align-items:center;margin-top:14px;padding:18px 16px;border:1px solid var(--line);border-radius:14px;background:var(--card)}.st-big div{display:grid;gap:3px}.st-big small,.st-big span{font-size:14.5px;color:var(--ink-body)}.st-big b{font-family:var(--serif);font-size:28px;line-height:1.3}
.app .facts.f2{grid-template-columns:repeat(2,minmax(0,1fr))}.st-x{display:flex;align-items:center;gap:10px}.st-x b{font-size:15px}.st-x svg{flex:0 0 34px;width:34px}.st-go a{min-height:52px}
.st-t td{vertical-align:middle}.st-t svg{display:inline-block;width:20px;margin-right:6px;vertical-align:-5px}.st-t td:first-child{white-space:nowrap}.st-t small{display:block;font-size:12.5px;color:var(--muted)}
.st-t td a{display:inline-flex;align-items:center;min-height:40px}
</style>
<div class="overline">생일첩 · 생일</div>
<h1>월별 탄생석과 의미</h1>
<p class="lead">태어난 달을 눌러 보세요.</p>
<div class="grid" id="st-pick">${pick}</div>
<div aria-live="polite">${months.map(panel).join('\n')}</div>
<section>
<h2>탄생석 표</h2>
<table class="st-t"><thead><tr><th>달</th><th>탄생석</th><th>뜻</th><th>꽃</th></tr></thead><tbody>
${months.map((m) => `<tr id="t${m}"><td><b>${m}월</b></td><td>${gemSvg(GEM[m], TONE[m][1])}${BIRTHSTONE[m].name}<small>${BIRTHSTONE[m].en}${MORE[m] ? '<br>' + MORE[m].map((x) => x[0]).join(', ') : ''}</small></td><td>${BIRTHSTONE[m].meaning.replace(/·/g, ', ')}</td><td><a href="/flower/${m}/">탄생화</a></td></tr>`).join('\n')}
</tbody></table>
<p class="note">보석 이름과 색은 <a href="${GIA}" rel="noopener">미국보석연구소(GIA)</a>와 <a href="${JA}" rel="noopener">미국보석상협회</a> 목록을 보고 적었어요. 뜻은 전해 오는 이야기라 재미로 보면 돼요.</p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note"><a href="/zodiac/">별자리</a> · <a href="/moon/">태어난 날 달 모양</a> · <a href="/md/">월일별 생일</a></p>
<script src="/js/stone.js" defer></script>
`;
  lastmod[url] = '2026-12-28';
  write(url, shell({ url, title, desc, body, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '탄생석', url }]), faqLd(faq)] }));
}

export default function (c) { moonPage(c); stonePage(c); }
