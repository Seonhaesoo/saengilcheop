/* 생일첩 /flower/ — 날짜별 탄생화와 꽃말, /flower/{달}/ 열두 쪽 (2026-12-28). 자료와 그림은 data/flowers.mjs, 고르는 칸은 src/js/flower.js */
import { flowerOf, flowerSvg, MONTH_FLOWER, FLOWER } from '../data/flowers.mjs';
import { BIRTHSTONE } from '../data/meta.mjs';

const ALMANAC = 'https://www.almanac.com/content/birth-month-flowers-and-their-meanings';
const NIHHS = 'https://www.nihhs.go.kr/usr/persnal/Flower_today.do?mc=MN0000000089';
const NOTE = `<p class="note">탄생화는 나라마다, 책마다 달라요. 여기 적은 것은 우리나라에 가장 널리 퍼진 목록인데, 누가 처음 정했는지는 알려져 있지 않아요. 국립원예특작과학원의 <a href="${NIHHS}" target="_blank" rel="noopener">오늘의 꽃</a>도 날짜마다 꽃이 달라요.</p>`;
const STYLE = `<style>.fl{vertical-align:middle;flex:none}.fl-big{display:grid;grid-template-columns:84px 1fr;gap:14px;align-items:center;margin-top:14px;padding:16px;background:#FFF8F4;border:1px solid var(--line);border-radius:14px}.fl-big small{display:block;color:var(--muted);font-size:13.5px}.fl-big b{display:block;font-family:var(--serif);font-size:26px;line-height:1.3}.fl-big p{margin:2px 0 0;font-size:16px;color:var(--ink-body)}
.fl-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:10px}.fl-list a{display:grid;grid-template-columns:30px minmax(0,1fr);gap:9px;align-items:center;min-height:62px;padding:8px 10px;background:var(--card);border:1px solid var(--line-soft);border-radius:10px;color:var(--ink);text-decoration:none;scroll-margin-top:12px}.fl-list small{display:block;font-size:12.5px;color:var(--muted);line-height:1.4}.fl-list b{font-size:15px;line-height:1.35}.fl-list a:target,.fl-list a.on{border-color:var(--seal);background:#FBF3E6}
.fl-mm{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:10px}.fl-mm a{display:block;padding:10px 6px;text-align:center;background:var(--card);border:1px solid var(--line-soft);border-radius:10px;color:var(--ink);text-decoration:none}.fl-mm b{display:block;font-size:15px}.fl-mm small{display:block;font-size:12.5px;line-height:1.4;color:var(--muted)}
.fl-q{width:100%;min-height:46px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);font:16px var(--sans);color:var(--ink)}@media(min-width:600px){.fl-list{grid-template-columns:repeat(3,minmax(0,1fr))}.fl-mm{grid-template-columns:repeat(4,1fr)}}</style>`;

export default function (c) {
  const { shell, write, crumbs, faqLd, today, lastmod, mdUrl, dim } = c;
  const D = '2026-12-28', url = '/flower/';
  const mUrl = (m) => `/flower/${m}/`;
  const card = (m, d) => { const f = flowerOf(m, d); return `<a id="d${d}" href="${mdUrl(m, d)}">${flowerSvg(f.name, 30)}<span><small>${m}월 ${d}일</small><b>${f.name}</b><small>${f.mean}</small></span></a>`; };
  const big = (m, d) => { const f = flowerOf(m, d); return `<div class="fl-big" id="fl-big" aria-live="polite">${flowerSvg(f.name, 84)}<div><small id="fl-d">${m}월 ${d}일 탄생화</small><b id="fl-n">${f.name}</b><p id="fl-m">꽃말은 ‘${f.mean}’</p></div></div>`; };
  const months = `<div class="fl-mm">${Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<a href="${mUrl(m)}">${flowerSvg(MONTH_FLOWER[m][0], 34)}<b>${m}월</b><small>${MONTH_FLOWER[m].join(', ')}</small></a>`).join('')}</div>`;
  const pick = (m, d) => `<form class="form" id="fl-form"><div class="row"><select name="m" aria-label="태어난 달">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i + 1 === m ? ' selected' : ''}>${i + 1}월</option>`).join('')}</select><select name="d" aria-label="태어난 날">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}"${i + 1 === d ? ' selected' : ''}>${i + 1}일</option>`).join('')}</select></div></form>`;
  const script = '<script src="/js/flower.js" defer></script>';
  const tf = flowerOf(today.m, today.d);

  const faq = [
    ['탄생화는 누가 정했나요?', '한 사람이나 기관이 정한 게 아니에요. 그래서 나라와 책마다 꽃이 달라요. 여기 있는 건 우리나라에 가장 널리 퍼진 목록이에요.'],
    ['음력 생일로 봐도 되나요?', '보통 양력 생일로 봐요. 음력 생일만 안다면 그해 양력 날짜로 바꿔서 찾아보세요.'],
    ['같은 꽃인데 꽃말이 다른 날이 있어요', '이끼나 튤립처럼 한 해에 여러 번 나오는 꽃은 색깔이나 날짜에 따라 다른 꽃말이 붙어 있어요.']
  ];
  const title = '탄생화 찾기 — 생일별 탄생화와 꽃말 366일, 월별 탄생화';
  const desc = `생일을 고르면 탄생화와 꽃말이 바로 나와요. ${today.m}월 ${today.d}일 탄생화는 ${tf.name}, 꽃말은 ‘${tf.mean}’. 1월부터 12월까지 날짜별 탄생화를 그림과 함께 모았어요.`;
  lastmod[url] = D;
  write(url, shell({ url, title, desc, nshop: '꽃', body: `${STYLE}
<div class="overline">생일첩</div>
<h1>내 생일 탄생화와 꽃말</h1>
${pick(today.m, today.d)}
${big(today.m, today.d)}
<p class="cta"><a id="fl-go" href="${mdUrl(today.m, today.d)}">이날 별자리·탄생석도 보기</a></p>
<section><h2>몇 월에 태어났나요?</h2>
${months}
<p class="note">달마다의 꽃은 미국의 <a href="${ALMANAC}" target="_blank" rel="noopener">농사 연감</a>을 따랐어요. 달을 누르면 날짜별 탄생화가 나와요.</p></section>
<section><h2>꽃 이름이나 꽃말로 찾기</h2>
<input class="fl-q" id="fl-q" type="search" autocomplete="off" placeholder="예: 장미, 첫사랑, 행복" aria-label="꽃 이름이나 꽃말">
<p class="note" id="fl-none" role="status" hidden></p><div class="fl-list" id="fl-res"></div></section>
<section><h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
${NOTE}</section>
<script type="application/json" id="fl-data">${JSON.stringify(FLOWER.slice(1))}</script>${script}`, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '탄생화', url }]), faqLd(faq)] }));

  for (let m = 1; m <= 12; m++) {
    const u = mUrl(m), n = dim(2000, m), mf = MONTH_FLOWER[m], isNow = m === today.m, d0 = isNow ? today.d : 1, st = BIRTHSTONE[m];
    const pv = m === 1 ? 12 : m - 1, nx = m === 12 ? 1 : m + 1, f1 = flowerOf(m, 1);
    const t = `${m}월 탄생화 — ${m}월 1일부터 ${n}일까지 날짜별 꽃과 꽃말`;
    const ds = `${m}월을 대표하는 꽃은 ${mf.join('와 ').replace(/([가-힣])와 /, (x, k) => k + ((k.charCodeAt(0) - 0xAC00) % 28 ? '과 ' : '와 '))}. ${m}월 1일은 ${f1.name}(${f1.mean}), ${m}월 15일은 ${flowerOf(m, 15).name}(${flowerOf(m, 15).mean})처럼 날마다 탄생화와 꽃말을 그림으로 모았어요.`;
    lastmod[u] = D;
    write(u, shell({ url: u, title: t, desc: ds, nshop: '꽃', body: `${STYLE}
<div class="overline"><a href="${url}">탄생화</a></div>
<h1>${m}월 탄생화와 꽃말</h1>
<div class="fl-big">${flowerSvg(mf[0], 84)}<div><small>${m}월을 대표하는 꽃</small><b>${mf.join(', ')}</b><p>${m}월 탄생석은 ${st.name}</p></div></div>
<section><h2>${m}월 날짜별 탄생화</h2>
<div class="fl-list">${Array.from({ length: n }, (_, i) => card(m, i + 1)).join('\n')}</div>
<p class="note">날짜를 누르면 그날 별자리와 태어난 해별 띠, 요일이 나와요.</p></section>
<section><h2>다른 달</h2>
${months}
${NOTE}</section>
<p class="pn"><a href="${mUrl(pv)}">← ${pv}월 탄생화</a><a href="${mUrl(nx)}">${nx}월 탄생화 →</a></p>`, jsonld: crumbs([{ name: '생일첩', url: '/' }, { name: '탄생화', url }, { name: `${m}월`, url: u }]) }));
  }
}
