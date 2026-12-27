/* 생일첩 /day14/ 매월 14일 기념일 · /gift/ 생일 선물 고르기 (2026-12-28). 셈은 src/js/give.js 를 같이 쓴다.
 * 선물 목록은 직접 고른 것이고 값은 어림이라 상품 값·순위는 적지 않는다. 화이트데이·빼빼로데이 유래는 문화일보·아이뉴스24(2026-12-28 확인) */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const V = require('../src/js/give.js');
const T = require('../src/js/today.js');
const NM = { 밸런타인데이: '발렌타인데이' };   /* 다들 찾는 말로 */
export const LIST = T.M14.map(([m, n, s]) => [m, 14, NM[n] || n, s]).concat([[3, 3, '삼겹살데이', '3이 겹쳐서 삼겹살 먹는 날'], [11, 11, '빼빼로데이', '빼빼로를 나눠 먹는 날']]);

/* 고르기 칸 모양 — /birthday-table/ 도 같이 쓴다 */
export const GCSS = `.app .gf-d td:first-child{width:31%}.gf-w,.gf-p{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.app .gf-w a,.gf-p button{display:inline-flex;align-items:center;min-height:42px;padding:0 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:15px;text-decoration:none;cursor:pointer}.app .gf-w a.on{background:var(--ink);border-color:var(--ink);color:#fff}.gf-p{display:none}.js .gf-p{display:flex}.gf-p button{border-radius:9px;font-size:14px;padding:0 11px}.gf-p button[aria-pressed=true]{border-color:var(--seal);color:var(--seal-deep);font-weight:700}.js .gf-g:not(.on){display:none}.gf-g{margin-top:22px}.gf-g ul{list-style:none;padding:0;margin:10px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}.gf-g li{margin:0;padding:12px 14px;border:1px solid var(--line-soft);border-radius:12px;background:var(--card);line-height:1.5}.gf-g li[hidden]{display:none}.gf-g li b{display:block;font-size:16.5px;color:var(--ink)}.gf-g li span{font-size:14.5px;color:var(--ink-body)}.gf-g li small{float:right;font-size:12px;color:var(--muted);line-height:2}`;
/* id, 이름, [값(1: 3만 원 아래, 2: 3만~10만 원, 3: 10만 원 위), 선물, 한마디] */
export const GIFTS = [
  ['girlfriend', '여자친구', [
    [1, '핸드크림', '가방에 넣고 다니면 하루에도 몇 번씩 써요'], [1, '작은 꽃다발', '퇴근길에 들고 가기만 해도 좋아해요'], [1, '둘이 찍은 사진 액자', '인화해서 끼우면 끝이에요'], [1, '파자마', '집에서 제일 오래 입는 옷이에요'],
    [2, '탄생석 목걸이', '태어난 달 보석이라 고르기 쉬워요'], [2, '향수', '쓰던 걸 알아 두면 실패가 없어요'], [2, '목도리', '겨울 생일이면 바로 두를 수 있어요'], [2, '무드등', '방 분위기가 달라져요'],
    [3, '가방', '색은 옷장을 떠올려 보고 고르세요'], [3, '헤어드라이어', '비싸서 스스로는 잘 안 사요'], [3, '하루 여행', '숙소만 잡아 두고 나머지는 같이 정해요']]],
  ['boyfriend', '남자친구', [
    [1, '양말 묶음', '늘 모자란 게 양말이에요'], [1, '보조배터리', '외출할 때마다 써요'], [1, '카드지갑', '두꺼운 지갑을 들고 다닌다면'], [1, '텀블러', '책상에 두고 매일 써요'],
    [2, '향수', '무거운 향보다 비누 향이 무난해요'], [2, '무선 마우스', '컴퓨터를 오래 하면 바로 알아채요'], [2, '맨투맨', '평소 입는 치수보다 작게 사지 마세요'], [2, '면도기', '날마다 쓰는 물건이라 티가 나요'],
    [3, '손목시계', '정장을 입는 일을 한다면'], [3, '운동화', '발 치수와 발볼을 같이 확인하세요'], [3, '무선 이어폰', '휴대폰과 맞는지 먼저 보세요']]],
  ['friend', '친구', [
    [1, '커피 쿠폰', '멀리 살아도 바로 보낼 수 있어요'], [1, '입술 보호제', '부담 없이 주고받기 좋아요'], [1, '좋아하는 과자 한 상자', '취향을 안다는 게 티 나요'], [1, '책 한 권', '재밌게 읽은 책에 한 줄 적어 주세요'],
    [2, '케이크', '초까지 챙겨 가면 그게 파티예요'], [2, '같이 먹는 밥', '물건보다 오래 기억나요'], [2, '수건 세트', '혼자 사는 친구가 제일 반겨요'], [2, '에코백', '짐이 많은 친구에게'],
    [3, '여럿이 모아 하나', '갖고 싶다던 걸 물어보고 나눠 내요'], [3, '공연 표', '날짜가 되는지 슬쩍 물어보세요'], [3, '커피 머신', '이사한 친구라면 두 배로 좋아해요']]],
  ['mom', '엄마', [
    [1, '꽃', '필요 없다고 하셔도 사진 찍으세요'], [1, '손편지', '용돈 봉투에 같이 넣으세요'], [1, '덧신과 수면 양말', '발이 시리다고 하셨다면'], [1, '떡 케이크', '단 걸 안 드시면 떡이 나아요'],
    [2, '스카프', '봄가을 외출에 한 장씩'], [2, '목·어깨 찜질기', '저녁마다 쓰시게 돼요'], [2, '프라이팬', '오래된 걸 아직 쓰고 계실 거예요'], [2, '화장품', '쓰시는 병을 사진 찍어 두세요'],
    [3, '편한 신발', '모시고 가서 신어 보고 사는 게 좋아요'], [3, '가족사진 찍기', '다 모이는 날로 미리 잡으세요'], [3, '용돈', '결국 이게 제일 좋다고 하세요']]],
  ['dad', '아빠', [
    [1, '양말과 속옷', '떨어질 때까지 안 사시니까요'], [1, '돋보기안경', '방마다 하나씩 두면 편해요'], [1, '손톱깎이 세트', '작지만 오래 써요'], [1, '좋아하시는 안주', '저녁상에 같이 앉아 드세요'],
    [2, '모자', '산에 다니신다면'], [2, '벨트', '구멍이 늘어난 벨트를 매고 계실지 몰라요'], [2, '전기면도기', '몇 년 된 걸 쓰고 계신지 보세요'], [2, '바람막이', '봄가을 내내 입으세요'],
    [3, '등산화', '발볼 넓은 걸로 신어 보고 사세요'], [3, '지갑', '안에 용돈을 넣어 드리세요'], [3, '둘이 가는 여행', '운전은 내가 하는 걸로']]],
  ['grand', '할머니·할아버지', [
    [1, '사탕과 두유', '손님 오면 내놓기도 좋아요'], [1, '큰 글씨 달력', '가족 생일을 적어서 드리세요'], [1, '손주 사진', '크게 뽑아서 벽에 걸어 드려요'], [1, '미끄럼 막는 양말', '마루에서 안 미끄러워요'],
    [2, '내복', '새것은 아껴 두시니 한 벌은 바로 입혀 드리세요'], [2, '전기방석', '저절로 꺼지는 걸로 고르세요'], [2, '과일 상자', '드시기 편한 무른 과일로'], [2, '조끼', '집 안에서도 입으세요'],
    [3, '지팡이나 보행기', '키에 맞춰야 하니 함께 가서 고르세요'], [3, '안마기', '힘 세기를 줄일 수 있는 걸로'], [3, '잔칫상', '환갑·칠순·팔순이면 밥 한 끼가 먼저예요']]],
  ['kid', '아이', [
    [1, '스티커 북', '식당에서 기다릴 때 요긴해요'], [1, '그림책', '나이에 맞는 걸로 한 권'], [1, '물감과 크레용', '씻으면 지워지는 걸로'], [1, '비눗방울', '밖에 나갈 핑계가 돼요'],
    [2, '블록', '집에 있는 것과 이어지는지 보세요'], [2, '보드게임', '온 식구가 같이 놀 수 있어요'], [2, '실내복', '한 치수 크게 사세요'], [2, '인형', '좋아하는 만화를 먼저 물어보세요'],
    [3, '킥보드', '헬멧도 같이 사 주세요'], [3, '자전거', '키에 맞춰 가게에서 타 보고'], [3, '놀이공원', '평일이면 줄이 짧아요']]],
  ['teen', '10대', [
    [1, '편의점 상품권', '제일 빨리 쓰는 선물이에요'], [1, '펜 세트', '쓰던 회사 걸로 사야 해요'], [1, '휴대폰 케이스', '기종을 꼭 확인하세요'], [1, '키링', '가방에 달고 다녀요'],
    [2, '후드티', '무늬 없는 걸로'], [2, '백팩', '노트북이 들어가는지 보세요'], [2, '스탠드', '책상에서 오래 써요'], [2, '문화상품권', '뭘 살지 몰라도 괜찮아요'],
    [3, '무선 이어폰', '잃어버리니 케이스도 같이'], [3, '운동화', '갖고 싶은 게 이미 정해져 있어요. 물어보세요'], [3, '용돈', '쓸 데를 묻지 마세요']]],
  ['work', '직장 동료', [
    [1, '커피 쿠폰', '제일 무난해요'], [1, '차 티백', '커피를 안 마시는 분께'], [1, '핸드워시', '냄새가 약한 걸로'], [1, '작은 과자 상자', '책상에서 나눠 먹어요'],
    [2, '텀블러', '이름은 새기지 않는 게 나아요'], [2, '손목 받침대', '컴퓨터 앞에 오래 앉으니까요'], [2, '와인', '술을 드시는지 먼저 알아보세요'], [2, '디퓨저', '집에 가져가라고 하세요'],
    [3, '팀에서 모아 하나', '한 사람이 비싼 걸 주면 서로 불편해요'], [3, '백화점 상품권', '퇴직이나 이직할 때']]]
];
const WON = [['1', '3만 원 아래'], ['2', '3만~10만 원'], ['3', '10만 원 위']];

export default function (c) {
  const { shell, write, crumbs, faqLd, today, lastmod, weekday } = c, W = '일월화수목금토';
  const faqHtml = (faq) => `<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}\n</section>`;
  const put = (url, name, o) => { lastmod[url] = '2026-12-28'; write(url, shell({ url, ...o, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name, url }]), faqLd(o.faq)] })); };

  /* ---------- 매월 14일 ---------- */
  {
    const t = { y: today.y, m: today.m, d: today.d }, L = V.order(LIST, t), Y = today.m >= 10 ? today.y + 1 : today.y;
    const day = (y, m, d) => `<b>${W[weekday(y, m, d)]}요일</b>`;
    const faq = [
      ['발렌타인데이는 누가 누구에게 주나요?', '우리나라에서는 보통 여자가 남자에게 초콜릿을 줘요. 요즘은 가리지 않고 서로 주고받아요. 미국이나 유럽에서는 처음부터 서로 챙겨요.'],
      ['화이트데이는 누가 주나요?', '발렌타인데이에 받은 사람이 한 달 뒤에 사탕으로 답하는 날이에요. 그래서 남자가 여자에게 주는 날로 많이 알아요.'],
      ['화이트데이는 어디서 시작됐나요?', '일본 과자 업계가 만들었어요. 1980년에 사탕 과자 조합이 나서면서 널리 퍼졌다고 해요. 1970년대 말에 마시멜로를 주던 데서 시작됐다는 이야기도 있어요.'],
      ['빼빼로데이는 왜 11월 11일인가요?', '1이 네 개 서 있는 모양이 빼빼로를 닮아서예요. 1990년대 중반 부산·경남 여학생들이 먼저 주고받았다고 알려져 있어요.'],
      ['매월 14일은 쉬는 날인가요?', '아니에요. 나라에서 정한 날이 아니라 재미로 챙기는 날이에요.']
    ];
    const pick = [['발렌타인데이', 2, 14], ['화이트데이', 3, 14], ['로즈데이', 5, 14], ['빼빼로데이', 11, 11]];
    put('/day14/', '매월 14일 기념일', { faq,
      title: `매월 14일 기념일 — 발렌타인데이·화이트데이·로즈데이 ${Y}년 날짜와 요일`,
      desc: `다음 기념일까지 며칠 남았는지 바로 보여요. 1월 다이어리데이부터 12월 허그데이까지 매월 14일이 무슨 날인지, ${Y}년 발렌타인데이와 화이트데이, 빼빼로데이가 무슨 요일인지 볼 수 있어요.`,
      body: `<style>.app .d14.jc-t th:first-child{width:27%}.app .d14.jc-t:not(.jc-y) th:last-child{width:19%}.app .d14y td{padding-left:6px;padding-right:4px}.app .d14y th:first-child{width:34%}</style>
<div class="overline">생일첩 · 날짜</div>
<h1>매월 14일은 무슨 날?</h1>
<div class="lb-next" id="d14-top" style="margin-top:12px">${V.big(L[0])}</div>
<section>
<h2>다가오는 차례대로</h2>
<table class="jc-t d14"><thead><tr><th>날짜</th><th>이름</th><th>남은 날</th></tr></thead><tbody id="d14-b" data-l='${JSON.stringify(LIST)}'>${V.rows(L)}</tbody></table>
<p class="note">8월과 10월은 다르게 부르는 곳도 있어요.</p>
</section>
<section>
<h2>무슨 요일일까</h2>
<table class="jc-t jc-y d14y"><thead><tr><th></th>${[Y, Y + 1, Y + 2].map((y) => `<th>${y}년</th>`).join('')}</tr></thead><tbody>${pick.map(([n, m, d]) => `<tr><td><b>${n}</b><small>${m}월 ${d}일</small></td>${[Y, Y + 1, Y + 2].map((y) => `<td>${day(y, m, d)}</td>`).join('')}</tr>`).join('')}</tbody></table>
</section>
${faqHtml(faq)}
<p class="note"><a href="https://www.munhwa.com/article/11230487" rel="noopener">문화일보</a> · <a href="https://www.inews24.com/view/1904797" rel="noopener">아이뉴스24</a> · <a href="https://www.seoul.co.kr/news/plan/2006/06/14/20060614026003" rel="noopener">서울신문</a></p>
<script src="/js/give.js" defer></script>
` });
  }

  /* ---------- 생일 선물 ---------- */
  {
    const n = GIFTS.reduce((a, g) => a + g[2].length, 0);
    const faq = [
      ['뭘 줘도 괜찮다는 사람에게는요?', '먹거나 쓰면 없어지는 걸 고르세요. 커피, 과일, 핸드크림처럼요. 자리를 차지하지 않아서 서로 편해요.'],
      ['얼마쯤 쓰면 될까요?', '지난번에 받은 것과 비슷하게 맞추면 돼요. 너무 비싸면 다음 생일에 상대가 곤란해져요.'],
      ['선물로 피하는 게 있나요?', '신발은 도망간다고, 칼은 사이가 끊긴다고 꺼리는 어른이 계세요. 요즘은 잘 안 따지지만 어른 선물이면 한번 생각해 보세요.'],
      ['생일이 지났으면요?', '늦었다고 말하고 주면 돼요. 안 주는 것보다 훨씬 나아요.']
    ];
    put('/gift/', '생일 선물 고르기', { faq,
      title: '생일 선물 추천 — 여자친구·남자친구·엄마·아빠·친구, 값에 맞춰 고르기',
      desc: `누구 생일인지, 얼마쯤 쓸지만 고르면 선물이 나와요. 여자친구, 남자친구, 친구, 엄마, 아빠, 할머니, 아이, 10대, 직장 동료까지 ${n}가지를 모았어요.`,
      body: `<style>${GCSS}</style>
<div class="overline">생일첩 · 축하하기</div>
<h1>생일 선물 뭐 사지?</h1>
<p class="lead">누구 생일인가요?</p>
<div id="gf">
<nav class="gf-w" aria-label="받는 사람">${GIFTS.map(([id, nm], i) => `<a href="#${id}"${i ? '' : ' class="on"'}>${nm}</a>`).join('')}</nav>
<div class="gf-p" role="group" aria-label="값">${[['', '다 보기'], ...WON].map(([p, s]) => `<button type="button" data-p="${p}" aria-pressed="${!p}">${s}</button>`).join('')}</div>
${GIFTS.map(([id, nm, G], i) => `<div class="gf-g${i ? '' : ' on'}" id="${id}"><h2>${nm} 생일 선물</h2><ul>${G.map(([p, a, s]) => `<li data-p="${p}"><small>${WON[p - 1][1]}</small><b>${a}</b><span>${s}</span></li>`).join('')}</ul></div>`).join('\n')}
<p class="note">값은 어림이에요. 파는 곳마다 달라요.</p>
</div>
<section>
<h2>날에 맞춰 고르기</h2>
<table class="jc-t jc-y gf-d"><tbody>
<tr><td><b>100·200일</b></td><td>커플 양말이나 둘이 찍은 사진. 값보다 날짜를 기억한 게 선물이에요. <a href="/couple/">날짜 세기</a></td></tr>
<tr><td><b>1,000일</b></td><td>반지나 하루 여행. 미리 요일을 봐 두세요. <a href="/dday/">며칠 남았나</a></td></tr>
<tr><td><b>성년의 날</b></td><td>장미, 향수에 편지 한 장. 5월 셋째 월요일이에요.</td></tr>
<tr><td><b>돌잔치</b></td><td>한두 치수 큰 옷이나 봉투. 금반지는 부담되면 여럿이 모아서요. <a href="/janchi/">돌 날짜</a></td></tr>
<tr><td><b>환갑·칠순</b></td><td>밥 한 끼와 가족사진. <a href="/card/">축하 카드</a>도 같이 드리세요.</td></tr>
</tbody></table>
</section>
<section>
<h2>같이 쓸 한마디</h2>
<p>태어난 달 <a href="/stone/">탄생석</a>이나 그날 <a href="/flower/">탄생화</a>로 고르면 이유가 하나 생겨요. 카드에 쓸 말은 <a href="/message/">축하 문구</a>에서 골라 보세요.</p>
</section>
${faqHtml(faq)}
<script src="/js/give.js" defer></script>
` });
  }
}
