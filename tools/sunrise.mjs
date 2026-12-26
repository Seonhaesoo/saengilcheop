/* 생일첩 해돋이 시각 — /sunrise/ (2026-12-26). 셈은 src/js/sunrise.js. 해가 바뀌면 YEAR 만 고친다(연말에 다음 해로) */
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('../src/js/sunrise.js');
const YEAR = 2027;
const hm = (m) => S.hm(m).replace(/^오[전후] /, '');
const pic = `<svg class="sr-pic" viewBox="0 0 320 74" aria-hidden="true"><path d="M0 60H320" stroke="currentColor" stroke-width="1.5"/><path d="M124 60a36 36 0 0 1 72 0z" fill="#D8573C"/><g stroke="#D8573C" stroke-width="2.5" stroke-linecap="round"><path d="M160 14V6M127 27l-6-6M193 27l6-6M112 50l-9-3M208 50l9-3"/></g><path d="M40 68h60M130 67h64M226 68h52" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".45"/></svg>`;

export function buildSunrise(c) {
  const { shell, write, crumbs, faqLd, lastmod } = c, url = '/sunrise/', seoul = S.PLACES.find((p) => p[0] === '서울'), r = S.day(YEAR, 1, 1, seoul), len = Math.round(r.set) - Math.round(r.rise);
  const of = (k) => S.PLACES.filter((p) => p[3] === k);
  const opt = (label, list) => `<optgroup label="${label}">${list.map((p) => `<option${p === seoul ? ' selected' : ''}>${p[0]}</option>`).join('')}</optgroup>`;
  const list = (rows) => `<ol class="srl">${rows.map(([p, t]) => `<li><button type="button" data-sr="${p[0]}"><b>${p[0]}</b><span>${t}</span></button></li>`).join('')}</ol>`;
  const rise = (p) => S.day(YEAR, 1, 1, p).rise, last = (p) => S.day(YEAR - 1, 12, 31, p).set;
  const see = of('see').slice().sort((a, b) => rise(a) - rise(b)), city = of('city').slice().sort((a, b) => rise(a) - rise(b)), set = of('set').slice().sort((a, b) => last(b) - last(a));
  const at = (n) => hm(rise(S.PLACES.find((p) => p[0] === n)));
  const faq = [
    [`${YEAR}년 첫 해는 어디서 가장 먼저 뜨나요?`, `독도에서 오전 ${at('독도')}에 가장 먼저 떠요. 육지에서는 울산 간절곶이 ${at('울산 간절곶')}으로 가장 빠르고, 포항 호미곶과 부산 해운대가 ${at('포항 호미곶')}에 뒤를 이어요.`],
    ['몇 시까지 가야 하나요?', '해가 뜨기 30분쯤 전부터 하늘이 밝아져요. 그때부터 색이 가장 고우니 40분 전에는 자리를 잡는 게 좋아요. 이름난 곳은 새벽부터 길이 막혀요.'],
    ['적힌 시각에 해가 안 보여요.', '해의 윗부분이 수평선에 걸리는 때를 셈한 거예요. 동쪽에 산이나 건물이 있으면 몇 분에서 수십 분 늦게 보이고, 높은 곳에서는 조금 일찍 보여요.']
  ];
  const body = `
<div class="overline"><a href="/">생일첩 · 새해</a></div>
<h1>${YEAR}년 첫 해돋이 시각</h1>
<div class="sr" id="sr-box">
<div class="form sr-f"><label>어디서<select id="sr-p">${opt('해돋이 명소', of('see'))}${opt('도시', of('city'))}${opt('해넘이 명소', of('set'))}</select></label><label>날짜<input id="sr-d" type="date" value="${YEAR}-01-01" min="1950-01-01" max="2100-12-31"></label></div>
<div class="sr-r" aria-live="polite">${pic}<small id="sr-t">${YEAR}년 1월 1일(${'일월화수목금토'[new Date(Date.UTC(YEAR, 0, 1)).getUTCDay()]}) 서울</small><strong id="sr-v">${S.hm(r.rise)}</strong><p id="sr-sub">${hm(r.dawn - 5)}쯤엔 자리를 잡으세요. 하늘은 그때부터 밝아져요</p>
<dl><div><dt>밝아지는 때</dt><dd id="sr-dawn">${S.hm(r.dawn)}</dd></div><div><dt>해 지는 때</dt><dd id="sr-set">${S.hm(r.set)}</dd></div><div><dt>낮 길이</dt><dd id="sr-len">${Math.floor(len / 60)}시간 ${len % 60}분</dd></div></dl></div>
</div>
<section><h2>해돋이 명소, 빨리 뜨는 곳부터</h2>${list(see.map((p) => [p, hm(rise(p))]))}</section>
<section><h2>우리 동네 1월 1일 해 뜨는 시각</h2>${list(city.map((p) => [p, hm(rise(p))]))}</section>
<section><h2>${YEAR - 1}년 마지막 해넘이</h2><p>12월 31일 저녁, 서쪽 바다에서 해가 지는 시각이에요.</p>${list(set.map((p) => [p, hm(last(p))])).replace(/<button type="button" data-sr="([^"]*)">/g, '<div>').replace(/<\/button>/g, '</div>')}</section>
<section><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>
<p class="note">위도와 경도로 직접 셈했고, 한국천문연구원이 발표한 독도·간절곶 시각과 맞춰 봤어요. 날씨와 지형에 따라 실제로 보이는 때는 달라요. 정확한 확인은 <a href="https://astro.kasi.re.kr/" rel="noopener">천문우주지식정보</a>에서 하세요.</p>
<div class="grid g2"><a href="/cal/${YEAR}/"><b>${YEAR}년 달력</b><small>공휴일과 음력</small></a><a href="/age/"><b>새해 내 나이</b><small>만 나이·세는나이</small></a><a href="https://sajucheop.com/${YEAR}/"><b>${YEAR}년 신년운세</b><small>생일로 바로</small></a><a href="https://sajucheop.com/tojeong/"><b>토정비결</b><small>열두 달 풀이</small></a></div>`;
  write(url, shell({ url, title: `${YEAR}년 1월 1일 해돋이 시각 — 지역별 일출 시간과 명소`, desc: `${YEAR}년 새해 첫 해는 독도 ${at('독도')}, 울산 간절곶 ${at('울산 간절곶')}, 강릉 정동진 ${at('강릉 정동진')}, 서울 ${at('서울')}에 떠요. 지역과 날짜를 고르면 해 뜨고 지는 시각과 하늘이 밝아지는 때가 나옵니다.`, body, extraBody: '<script src="/js/sunrise.js" defer></script>', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '해돋이 시각', url }]), faqLd(faq)] }));
  lastmod[url] = '2026-12-26';
}
