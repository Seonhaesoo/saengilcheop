/* 생일첩 /weekday/ 태어난 요일 · /doljabi/ 돌잡이 (2026-12-28). 셈은 src/js/born.js.
 * 요일 이야기: 영국 동요 Monday's Child(1830년대 기록, 뜻만 풀어 씀)·태국 요일 색(위키백과). 돌잡이 뜻: 한국민족문화대백과사전 「돌」「돌상」(2026-12-28 확인), 요즘 물건은 흔히 쓰는 풀이 */
import { createRequire } from 'node:module';
export const B = createRequire(import.meta.url)('../src/js/born.js');
/* 일~토: [노래 속 성격 짧게, 결과 글, 태국 색, 색값] */
export const DAY = [
  ['밝고 착한 아이', '영국 옛 노래에서는 밝고 마음씨 고운 아이래요', '빨강', '#D9483B'],
  ['얼굴이 고운 아이', '영국 옛 노래에서는 얼굴이 고운 아이래요', '노랑', '#F2C84B'],
  ['몸가짐이 우아한 아이', '영국 옛 노래에서는 몸가짐이 우아한 아이래요', '분홍', '#EE9DB5'],
  ['눈물이 많은 아이', '영국 옛 노래에서는 눈물이 많은 아이래요', '초록', '#6DAF72'],
  ['멀리 떠나는 아이', '영국 옛 노래에서는 멀리까지 갈 아이래요', '주황', '#EE9442'],
  ['정이 많은 아이', '영국 옛 노래에서는 잘 베풀고 정이 많은 아이래요', '하늘색', '#86BFE6'],
  ['부지런한 아이', '영국 옛 노래에서는 부지런히 일하는 아이래요', '보라', '#A384CF']
];
export const OLD = [['붓', '🖌️', '글공부를 잘해요'], ['책', '📖', '글공부를 잘해요'], ['쌀', '🍚', '부자가 돼요'], ['돈', '💰', '부자가 돼요'], ['실', '🧵', '오래 살아요'], ['국수', '🍜', '오래 살아요'], ['대추', '<svg viewBox="0 0 32 32" width="30" height="30"><ellipse cx="12" cy="19" rx="7" ry="9.500" fill="#9C3B2A" transform="rotate(20 12 19)"/><ellipse cx="22" cy="18" rx="6" ry="8.500" fill="#B54A33" transform="rotate(-18 22 18)"/><path d="M13 10c1-4 4-6 6-6M20 10c0-3 0-4-1-6" fill="none" stroke="#6B7A3A" stroke-width="1.800"/></svg>', '자손이 많아요'], ['활', '🏹', '씩씩한 무관이 돼요'], ['자', '📏', '손재주가 좋아요']];
export const NEW = [['청진기', '🩺', '의사나 간호사'], ['판사봉', '⚖️', '판사나 변호사'], ['마이크', '🎤', '가수나 아나운서'], ['공', '⚽', '운동선수'], ['마우스', '🖱️', '컴퓨터 하는 일'], ['비행기', '✈️', '하늘을 나는 일']];

export default function (c) {
  const { shell, write, crumbs, faqLd, lastmod, today } = c, js = '<script src="/js/born.js" defer></script>';
  const page = (url, name, title, desc, h1, over, body, faq) => {
    lastmod[url] = '2026-12-28';
    write(url, shell({ url, title, desc, body: `<div class="overline">생일첩 · ${over}</div>\n<h1>${h1}</h1>\n${body}\n<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}\n</section>\n${js}\n`, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name, url }]), faqLd(faq)] }));
  };

  const ex = [1998, 6, 20], w = B.wd(...ex), L = B.coming(today, 6, 20, 6), sat = B.coming({ y: L[0][0], m: 1, d: 1 }, 6, 20, 30).find((r) => r[1] === 6);
  page('/weekday/', '태어난 요일', '태어난 요일 찾기 — 무슨 요일에 태어났을까? 요일별 성격과 색', '생일을 고르면 태어난 날이 무슨 요일이었는지 바로 나와요. 요일별 성격 이야기와 태국의 요일 색, 앞으로 여섯 번 돌아올 생일의 요일까지 볼 수 있어요.', '나는 무슨 요일에 태어났을까?', '내 생일', `
<style>.wk-o{margin-top:10px;padding:18px;border-radius:14px;background:#26201A;color:#F6EFE2;display:grid;gap:4px}.wk-o small{font-size:14px;opacity:.85}.wk-o b{font:700 32px/1.3 var(--serif)}.wk-o p{margin:0;color:inherit}.wk-k{display:flex;align-items:center;gap:8px;margin-top:6px}.wk-k i,.wk-d{display:inline-block;width:18px;height:18px;border-radius:50%;border:1px solid rgba(255,255,255,.4)}.wk-d{border-color:rgba(0,0,0,.12);vertical-align:-4px;margin-right:6px}.wk-t td{text-align:left}.wk-t td:first-child{white-space:nowrap}.wk-r.cur td{background:#FBEFE3}#wk-l .fact{text-align:center}#wk-l .on{border-color:var(--seal)}</style>
<form class="form lb" onsubmit="return false"><div class="lb-row" style="grid-template-columns:1fr"><label>생일<input type="date" id="wk-b" value="1998-06-20" min="1900-01-01" max="2100-12-31" style="min-height:48px;width:100%;min-width:0;font:inherit;font-size:17px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--paper,#F6F1E8);color:var(--ink)"></label></div></form>
<div class="wk-o" aria-live="polite"><small id="wk-s">1998년 6월 20일은</small><b id="wk-w">${B.WD[w]}요일</b><p id="wk-t">${DAY[w][1]}</p><p class="wk-k"><i id="wk-c" style="background:${DAY[w][3]}"></i><span>태국의 요일 색: <span id="wk-cn">${DAY[w][2]}</span></span></p></div>
<script type="application/json" id="wk-d">${JSON.stringify(DAY)}</script>
<section><h2>다음 생일은 무슨 요일?</h2><div class="grid" id="wk-l">${L.map((r) => `<span class="fact${r[1] === 0 || r[1] === 6 ? ' on' : ''}"><small>${r[0]}년</small><b>${B.WD[r[1]]}요일</b></span>`).join('')}</div><p class="note" id="wk-n">토요일 생일은 ${sat[0]}년에 와요.</p></section>
<section><h2>요일별 성격과 색</h2>
<table class="jc-t jc-y wk-t"><thead><tr><th>요일</th><th>영국 옛 노래</th><th>태국 색</th></tr></thead><tbody>${DAY.map((x, i) => `<tr class="wk-r"><td><b>${B.WD[i]}요일</b></td><td>${x[0]}</td><td><i class="wk-d" style="background:${x[3]}"></i>${x[2]}</td></tr>`).join('')}</tbody></table>
<p class="note">재미로 보는 이야기예요. 노래는 1830년대 책에 적힌 영국 동요인데, 금요일과 수요일이 바뀐 노래도 있어요. 태국에서는 요일마다 색이 있어서 태어난 요일의 색을 자기 색으로 여겨요.</p></section>`,
  [['내 생일은 몇 년마다 같은 요일이 되나요?', '보통 5년, 6년, 11년 만에 돌아와요. 한 해가 지나면 요일이 하루 밀리고, 사이에 2월 29일이 끼면 이틀 밀려서 그래요. 28년이 지나면 달력이 똑같아져요.'],
    ['음력 생일도 되나요?', '양력 날짜로 넣어야 해요. <a href="/lunar/">음력을 양력으로 바꾼 뒤</a> 넣어 주세요.'],
    ['사주에서도 요일을 보나요?', '아니요. 사주는 태어난 해, 달, 날, 시의 간지로 봐요. 요일은 들어가지 않아요. <a href="/my/">내 생일 한눈에 보기</a>에서 간지를 볼 수 있어요.']]);

  const li = (x) => `<li><span aria-hidden="true">${x[1]}</span><b>${x[0]}</b><small>${x[2]}</small></li>`;
  page('/doljabi/', '돌잡이', '돌잡이 물건과 뜻 — 실·붓·쌀부터 청진기·마이크까지, 손님 맞히기 판', '돌잡이 물건마다 담긴 뜻을 그림과 함께 모았어요. 옛날 돌상에 올리던 물건과 요즘 물건, 하는 차례, 손님들이 무엇을 골랐는지 세는 맞히기 판도 있어요.', '돌잡이, 무엇을 잡을까?', '돌잔치', `
<style>.dj-l{list-style:none;padding:0;margin:10px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.dj-l li{margin:0;padding:12px 6px;text-align:center;background:var(--card);border:1px solid var(--line-soft);border-radius:12px;display:grid;gap:2px;align-content:start}.dj-l span{font-size:28px;line-height:1.3}.dj-l small{font-size:13px;color:var(--muted);word-break:keep-all}#dj{display:flex;flex-wrap:wrap;gap:8px}#dj button{min-height:46px;padding:0 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:15px;touch-action:manipulation}#dj button.on{border-color:var(--seal);background:#FBEFE3}#dj i{font-style:normal;font-weight:700;color:var(--seal);margin-left:4px}#dj-x{min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:999px;background:none;color:var(--ink);font:inherit;font-size:14px}</style>
<section><h2>옛날부터 놓던 것</h2><ul class="dj-l">${OLD.map(li).join('')}</ul></section>
<section><h2>요즘 놓는 것</h2><ul class="dj-l">${NEW.map(li).join('')}</ul></section>
<section><h2>손님 맞히기 판</h2>
<p>아이가 잡기 전에 손님들에게 물어보세요. 맞힌 분께 작은 선물을 드리면 분위기가 살아요.</p>
<div id="dj">${[...OLD, ...NEW].map((x) => `<button type="button" data-k="${x[0]}">${x[0]}<i></i></button>`).join('')}</div>
<p><b id="dj-o" role="status">손님이 고른 물건을 누르면 한 명씩 늘어요</b></p><button type="button" id="dj-x" hidden>처음부터</button></section>
<section><h2>하는 차례</h2><ol>
<li>물건을 대여섯 개만 골라 아이 손이 닿는 곳에 늘어놓아요.</li>
<li>아이를 앞에 앉히고 물건에서 조금 떨어져 불러요.</li>
<li>맨 먼저 잡은 것과 두 번째로 잡은 것을 봐요.</li>
<li>안 잡고 울면 쉬었다가 다시 해요. 부모가 손에 쥐여 줘도 돼요.</li></ol>
<p class="note">대추, 바늘, 동전처럼 삼키거나 찔릴 수 있는 것은 모형이나 큰 것으로 바꿔 놓으세요.</p></section>
<p class="note"><a href="/janchi/">돌 날짜 계산</a> · <a href="/invite/">돌잔치 초대장 만들기</a> · <a href="/message/">돌 축하 문구</a></p>`,
  [['돌잡이는 언제 하나요?', '태어난 지 한 해가 되는 첫 생일에 해요. 돌상을 차리고 사진을 찍은 뒤에 많이 해요.'],
    ['몇 개까지 봐요?', '옛날에는 처음 잡는 한두 개로 아이의 앞날을 점쳤어요. 요즘도 첫 번째와 두 번째만 보면 돼요.'],
    ['남자아이와 여자아이 물건이 달랐나요?', '옛날에는 남자아이에게 활을, 여자아이에게 자와 바늘, 가위를 놓았어요. 요즘은 가리지 않고 좋아하는 것을 놓아요.'],
    ['떡을 잡으면요?', '옛 풀이로는 미련하다고 했어요. 우스갯소리로 넘기거나 떡은 돌상 위에만 두세요.']]);
}
