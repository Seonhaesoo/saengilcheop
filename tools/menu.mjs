/* 첫 화면 '골라 보기' — 갈래마다 그림 단추 (2026-12-28). 만들어진 쪽만 나온다(have). */
import { flowerSvg } from '../data/flowers.mjs';
const S = 'fill="none" stroke="#4A4034" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"';
const p = (d, f) => `<path d="${d}" ${f ? S.replace('none', f) : S}/>`, o = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" ${f ? S.replace('none', f) : S}/>`;
const R = '#EE9A8C', Y = '#F5D47A', B = '#A9CDE8', G = '#A9D0A0', W = '#FFFFFF', V = '#C9BBEA';
const IC = {
  cake: p('M4 12h16v8H4z', R) + p('M4 15c2 2 3.5 2 5.3 0 1.8 2 3.6 2 5.4 0 1.8 2 3.3 2 5.3 0M12 12V8') + p('M12 3c1.5 2 1.5 3.5 0 4-1.5-.5-1.5-2 0-4z', Y),
  table: p('M4 4h16v16H4z', W) + p('M4 4h16v5H4z', Y) + p('M4 14.500h16M10 9v11'),
  school: p('M2 9.500L12 5l10 4.500L12 14z', B) + p('M6 11.500V17c3 2.5 9 2.5 12 0v-5.500M22 9.500V16'),
  gap: o(7, 7, 3, B) + o(17, 9, 2.4, R) + p('M2.5 20c0-6 2-8 4.5-8s4.5 2 4.5 8z', B) + p('M13 20c0-5 1.7-6.5 4-6.500s4 1.5 4 6.500z', R),
  name: p('M5 3h12l2 2v16H5z', W) + p('M8.5 8h7M8.5 12h7M8.5 16h4'),
  law: p('M3 6h18v12H3z', W) + o(8, 11, 2, B) + p('M5 15.500c.5-2 5.5-2 6 0M14 10h4M14 13.500h4'),
  gen: o(6, 8, 2.3, G) + o(12, 6, 2.3, Y) + o(18, 8, 2.3, V) + p('M2.5 19c0-5 1-7 3.5-7s3.5 2 3.5 7M8.5 18c0-6 1-8 3.5-8s3.5 2 3.5 8M14.5 19c0-5 1-7 3.5-7s3.5 2 3.5 7'),
  party: p('M4 20L9 7l8 8z', Y) + p('M13 5c0-2 2-3 3-2M17 9c2-1 4 0 4 1.500M15 3.500v.1M20 6v.1M11 3v1.5'),
  stone: p('M7 4h10l4 5-9 11L3 9z', B) + p('M3 9h18M9 9l3 11 3-11-3-5z'),
  star: p('M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.3 6.6 19.400l1.3-6L3.4 9.300l6-.7z', Y),
  match: p('M12 20C5 15 3 12 3 8.5 3 5 8.5 3.5 12 8c3.5-4.5 9-3 9 .5C21 12 19 15 12 20z', R),
  moon: o(12, 12, 8.5, '#4B4668') + p('M12 3.500a8.5 8.5 0 0 1 0 17c3-2 4-5 4-8.500s-1-6.5-4-8.500z', Y),
  number: o(12, 12, 9, V) + p('M9 9.500c.5-3 6-3 6 0 0 2.5-5 4-6 7h6'),
  wave: p('M2 12c3-9 6-9 10 0s7 9 10 0') + `<path d="M2 12c3 7 6 7 10 0s7-7 10 0" fill="none" stroke="#B8382D" stroke-width="1.4" stroke-linecap="round"/>`,
  ddi: p('M6 9C4 6 5 3.5 7 4c2 .5 3 2.5 3.3 4h3.400C14 6.5 15 4.5 17 4c2-.5 3 2 1 5 1 1.5 1 3.5 1 5 0 4-3.5 6.5-7 6.500S5 18 5 14c0-1.5 0-3.5 1-5z', W) + p('M9.5 13v.1M14.5 13v.1M12 15.500l-1 1h2z'),
  xls: p('M4 3h16v18H4z', W) + p('M4 3h16v5H4z', G) + p('M4 14.5h16M12 8v13'),
  tree: p('M12 21v-6M9 21h6') + p('M12 3c4 0 7 2.5 7 6s-3 6-7 6-7-2.500-7-6 3-6 7-6z'.replace('.500', '.5'), G),
  days: p('M3 7h18v10H3z', Y) + p('M7 7v4M11 7v3M15 7v4M19 7v3'),
  today: p('M4 5h16v15H4z', W) + p('M4 5h16v4H4z', R) + p('M8 3v4M16 3v4') + o(12, 14.5, 2.5, Y),
  week: p('M4 5h16v15H4z', W) + p('M4 5h16v4H4z', B) + p('M8 3v4M16 3v4M7 13h10M7 16.500h10') + p('M7 11.500h10v3H7z', Y),
  dday: p('M4 5h16v15H4z', W) + p('M8 3v4M16 3v4M4 9h16') + p('M8.5 14.500l2.5 2.5 5-5'),
  lunar: p('M19 14.500A8.5 8.5 0 1 1 10 4c-2 6 3 12 9 10.500z', Y),
  ring: o(12, 15, 6, '#FFF3CF') + p('M9.5 6.500L12 9l2.5-2.500L13.5 4h-3z', B),
  heart: p('M12 20C5 15 3 12 3 8.5 3 5 8.5 3.5 12 8c3.5-4.5 9-3 9 .5C21 12 19 15 12 20z', '#F5B9B0') + p('M8 12h2l1.5-2.500L13 14l1-2h2'),
  army: p('M4 13c0-6 4-8 8-8s8 2 8 8z', G) + p('M3 13h18c0 2-1 3-3 3H6c-2 0-3-1-3-3zM8 16v3M16 16v3'),
  pencil: p('M4 20l1-5L16 4l4 4L9 19z', Y) + p('M14 6l4 4M5 15l4 4'),
  baby: o(12, 12, 8.5, '#FBE0C8') + p('M9 11v.1M15 11v.1M9.5 15c1.5 1.5 3.5 1.5 5 0M12 3.500c-1 2 1 3 2 2'),
  candle: p('M9 10h6v11H9z', W) + p('M12 10V8M12 3c1.5 2 1.5 3.5 0 4.5-1.5-1-1.5-2.5 0-4.500zM6 21h12'),
  cal: p('M4 5h16v15H4z', W) + p('M4 5h16v4H4z', G) + p('M8 3v4M16 3v4M8 13h.1M12 13h.1M16 13h.1M8 16.500h.1M12 16.500h.1M16 16.500h.1'),
  print: p('M6 9V3h12v6M6 17H3V9h18v8h-3', B) + p('M6 14h12v7H6z', W), phone: p('M7 2.500h10v19H7z', V) + p('M9.5 6.500h5M9.5 10h5M9.5 13.500h5M12 18.500v.1'),
  rest: p('M12 4c5 0 9 3.5 9 8H3c0-4.5 4-8 9-8z', R) + p('M12 12v7c0 2.5-4 2.5-4 0M12 4V2.5'),
  bowl: p('M3 11h18c0 5-3 9-9 9s-9-4-9-9z', R) + p('M8 7c-1-1.5 1-2 0-4M12 7c-1-1.5 1-2 0-4M16 7c-1-1.5 1-2 0-4'),
  gift: p('M4 10h16v10H4z', R) + p('M3 6.5h18V10H3z', Y) + p('M12 6.5V20M12 6.5C9 6.5 7 5 8 3.500S12 4 12 6.500c0-2.500 3-4.500 4-3s-1 3-4 3z'),
  sun: p('M4 17a8 8 0 0 1 16 0z', '#F2A24B') + p('M2 20h20M12 5V3M5 8.500L3.5 7M19 8.500L20.5 7'),
  msg: p('M3 4h18v13h-9l-5 4v-4H3z', Y) + p('M7.5 9h9M7.5 12.500h5'), card: p('M3 5h18v14H3z', W) + p('M3 5l9 8 9-8', R), people: o(8, 8, 3, Y) + o(16.5, 9, 2.5, G) + p('M2.5 20c0-5 2-7.5 5.5-7.500s5.5 2.5 5.5 7.500zM15 13c4-1 6.5 1.5 6.5 7H16')
};
const icon = (k) => k === 'flower' ? flowerSvg('앵초', 30) : `<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">${IC[k].replace(/(\.\d)00/g, '$1')}</svg>`;
const groups = ({ today, F, sy, ALMANAC }) => {
  const y = today.y;
  return [
    ['age', '나이', [['/age/#table', 'table', `${F}년 나이표`, '몇 년생 몇 살'], ['/age/', 'cake', '만 나이', '살아온 날까지'], ['/school/', 'school', '학년', `${sy}년 몇 학년`], ['/school/hakbeon/', 'school', '학번 나이', '몇 년생일까'], ['/school/early/', 'school', '빠른년생', '몇 년생까지'], ['/school/kids/', 'baby', '어린이집 반', '몇 년생 몇 세반'], ['/gap/', 'gap', '나이 차이', '몇 살 차이일까'], ['/age/law/', 'law', '몇 살부터', '술·면허·연금'], ['/age/names/', 'name', '나이별 이름', '불혹·지천명'], ['/janchi/', 'party', '환갑·칠순·돌', '잔치 날짜'], ['/generation/', 'gen', '세대', 'X·MZ·알파'], ['/age/excel/', 'xls', '엑셀 나이 계산', '함수 복사']]],
    ['bday', '내 생일', [['/flower/', 'flower', '탄생화', '꽃과 꽃말'], ['/stone/', 'stone', '탄생석', '달마다 보석'], ['/tree/', 'tree', '탄생목', '생일별 나무'], ['/zodiac/', 'star', '별자리', '날짜와 성격'], ['/zodiac/match/', 'match', '별자리 궁합', '두 사람'], ['/moon/', 'moon', '태어난 날 달', '보름달 날짜도'], ['/number/', 'number', '탄생수', '생일 숫자'], ['/ddi/', 'ddi', '띠', `${F}년은 무슨 띠`], ['/ganji/', 'table', '육십갑자', '연도별 간지'], ['/weekday/', 'week', '태어난 요일', '요일별 성격'], ['/birthdate/', 'pencil', '생년월일 영어로', '6자리·8자리'], ['/biorhythm/', 'wave', '바이오리듬', '오늘 몸·기분']]],
    ['date', '날짜 세기', [['/today/', 'today', '오늘 무슨 날', '음력·절기'], ['/week/', 'week', '몇 주차', '오늘·올해'], ['/dday/', 'dday', '디데이·100일', '며칠 남았나'], ['/days/', 'days', '날짜 계산', '며칠·근무일'], ['/day14/', 'heart', '매월 14일', '발렌타인·화이트'], ['/lunar/', 'lunar', '음력 생일', '양력 10년치'], ['/yundal/', 'moon', '윤달', '다음은 언제'], ['/couple/', 'heart', '연애 기념일', '100일·1주년'], ['/wedding/', 'ring', '결혼기념일', '몇 주년'], ['/army/', 'army', '전역일', '남은 날'], ['/suneung/', 'pencil', '수능', 'D-day'], ['/pregnancy/', 'baby', '임신 주수', '예정일·아기 띠'], ['/memorial/', 'candle', '49재·기일', '날짜 계산']]],
    ['cal', '달력', [[`/cal/${y + 1}/`, 'cal', `${y + 1}년`, '공휴일·음력'], [`/cal/${y}/`, 'cal', `${y}년`, '공휴일'], [`/cal/${y + 2}/`, 'cal', `${y + 2}년`, '설날·추석'], ['/lunar/calendar/', 'lunar', '음력 달력', '오늘 음력·손 없는 날'], ['/cal/print/', 'print', '달력 인쇄', 'A4 한 장'], ['/cal/print/#wall', 'phone', '배경화면', '휴대폰용'], ...[y, y + 1].filter((k) => ALMANAC[k]).map((k) => [`/holidays/${k}/`, 'rest', `${k}년 연차`, '길게 쉬는 법']), ['/sun/', 'sun', '일출·일몰', '오늘 우리 동네'], ['/sunrise/', 'sun', '새해 해돋이', '1월 1일 시각']]],
    ['give', '축하하기', [['/gift/', 'gift', '생일 선물', '누구에게 얼마'], ['/message/', 'msg', '축하 문구', '눌러서 복사'], ['/bday-card/', 'card', '생일 카드', '이름 넣어 저장'], ['/banner/', 'msg', '현수막 문구', '칠순·돌·답례품'], ['/birthday-table/', 'bowl', '생일상 메뉴', '누구 상 차리나'], ['/candle/', 'cake', '생일 초', '몇 개 꽂을까'], ['/card/', 'card', '환갑·칠순 카드', '팔순·구순도'], ['/invite/', 'party', '초대장', '생일파티·돌잔치'], ['/doljabi/', 'baby', '돌잡이', '물건과 뜻'], ['/my/', 'people', '생일 모음', '가족·친구']]]
  ];
};
/* 찾기 칸에서만 쓰는 비슷한 말 */
const KW = { '/lunar/calendar/': '오늘 음력 날짜 며칠 손없는날 초하루 보름 이사 양력', '/banner/': '칠순 팔순 환갑 돌 백일 답례품 초대 문구 플래카드', '/birthday-table/': '생신상 상차림 미역국 이유 음식 반찬 잡채', '/bday-card/': '생일 축하 카드 이미지 만들기 친구 그림', '/candle/': '케이크 촛불 끄기 초 개수 계산기 불기', '/weekday/': '무슨 요일 성격 색', '/doljabi/': '돌잔치 돌상 실 붓 청진기 마이크', '/invite/': '초대장 생일파티 돌잔치 환갑 칠순 팔순 모바일 만들기', '/birthdate/': '영문 생년월일 쓰는법 DOB date of birth 한자 자리', '/school/kids/': '유치원 나이 만3세 0세반 1세반 보육료 입학', '/gift/': '선물 추천 여자친구 남자친구 엄마 아빠 부모님 친구 성년의날 돌잔치', '/day14/': '밸런타인데이 발렌타인데이 화이트데이 로즈데이 빼빼로데이 블랙데이 키스데이 14일', '/age/#table': '몇살 년생 한국나이', '/age/': '생년월일 계산기 연나이 세는나이', '/janchi/': '팔순 구순 고희 회갑 백일 돌잔치', '/age/names/': '고희 약관 이립 이순 미수 한자', '/age/law/': '성인 담배 운전 주민등록증 청년 민방위 정년 기초연금 국민연금 촉법소년', '/school/': '초등학교 중학교 고등학교 입학 졸업', '/days/': '영업일 개월수 일수 며칠 경력', '/dday/': '백일 천일 기념일', '/lunar/': '양력 변환', '/moon/': '보름달 달모양 추석 대보름', '/sun/': '해뜨는시간 해지는시간 일출 일몰', '/today/': '기념일 절기 음력 일진', '/memorial/': '제사 삼우제 백재', '/ganji/': '60갑자 정미년 병오년', '/holidays/': '황금연휴 공휴일', '/message/': '생신 문자 답장 케이크 영어', '/pregnancy/': '출산예정일', '/army/': '군대 입대', '/ddi/': '동물 양띠 말띠', '/number/': '수비학' };
const cell = ([u, i, t, s]) => `<a href="${u}"${KW[u] ? ` data-k="${KW[u]}"` : ''}>${icon(i)}<b>${t}</b><small>${s}</small></a>`;
/* 도구 쪽 맨 아래 '이어서 보기' — 이어서 찾을 만한 것 넷 */
const REL = {
  '/candle/': ['/bday-card/', '/message/', '/gift/', '/age/'], '/bday-card/': ['/message/', '/gift/', '/candle/', '/invite/'],
  '/birthday-table/': ['/candle/', '/gift/', '/janchi/', '/message/'],
  '/banner/': ['/invite/', '/janchi/', '/message/', '/card/'],
  '/weekday/': ['/number/', '/flower/', '/moon/', '/stone/'], '/doljabi/': ['/janchi/', '/invite/', '/message/', '/gift/'],
  '/birthdate/': ['/age/', '/message/', '/zodiac/', '/flower/'],  '/school/kids/': ['/school/', '/school/early/', '/janchi/', '/age/'],  '/invite/': ['/janchi/', '/card/', '/message/', '/gift/'], '/gift/': ['/message/', '/card/', '/stone/', '/flower/'], '/day14/': ['/gift/', '/couple/', '/dday/', '/today/'],
  '/age/': ['/gap/', '/days/', '/age/names/', '/age/law/'], '/age/excel/': ['/age/', '/days/', '/week/', '/school/'], '/days/': ['/dday/', '/age/excel/', '/week/', '/army/'], '/yundal/': ['/lunar/', '/janchi/', '/moon/', '/today/'], '/sun/': ['/sunrise/', '/moon/', '/today/', '/week/'], '/school/early/': ['/school/', '/school/hakbeon/', '/age/law/', '/gap/'], '/tree/': ['/flower/', '/stone/', '/zodiac/', '/number/'], '/age/names/': ['/janchi/', '/age/', '/age/law/', '/generation/'], '/age/law/': ['/age/', '/school/', '/age/names/', '/gap/'],
  '/generation/': ['/age/', '/gap/', '/ganji/', '/school/hakbeon/'], '/school/': ['/school/hakbeon/', '/school/early/', '/suneung/', '/age/'], '/school/hakbeon/': ['/school/', '/gap/', '/age/', '/generation/'],
  '/gap/': ['/age/', '/zodiac/match/', '/couple/', '/number/'], '/janchi/': ['/lunar/', '/invite/', '/card/', '/age/names/'], '/flower/': ['/stone/', '/tree/', '/zodiac/', '/moon/'],
  '/stone/': ['/flower/', '/gift/', '/zodiac/', '/message/'], '/zodiac/': ['/zodiac/match/', '/flower/', '/stone/', '/number/'], '/zodiac/match/': ['/number/', '/gap/', '/couple/', '/zodiac/'],
  '/moon/': ['/sun/', '/lunar/', '/today/', '/flower/'], '/number/': ['/zodiac/', '/flower/', '/biorhythm/', '/zodiac/match/'], '/ddi/': ['/ganji/', '/gap/', '/age/', '/zodiac/'], '/ganji/': ['/ddi/', '/janchi/', '/lunar/', '/age/names/'],
  '/biorhythm/': ['/number/', '/zodiac/', '/moon/', '/today/'], '/today/': ['/week/', '/dday/', '/moon/', '/lunar/'], '/week/': ['/today/', '/dday/', '/pregnancy/', '/cal/print/'], '/dday/': ['/days/', '/couple/', '/week/', '/suneung/'],
  '/lunar/calendar/': ['/lunar/', '/yundal/', '/moon/', '/memorial/'], '/lunar/': ['/lunar/calendar/', '/yundal/', '/janchi/', '/memorial/'], '/couple/': ['/day14/', '/zodiac/match/', '/message/', '/wedding/'], '/wedding/': ['/couple/', '/card/', '/dday/', '/janchi/'], '/army/': ['/dday/', '/age/', '/week/', '/couple/'],
  '/suneung/': ['/school/', '/dday/', '/school/hakbeon/', '/message/'], '/pregnancy/': ['/janchi/', '/ddi/', '/stone/', '/flower/'], '/memorial/': ['/lunar/', '/dday/', '/today/', '/janchi/'],
  '/message/': ['/gift/', '/flower/', '/stone/', '/my/'], '/card/': ['/message/', '/gift/', '/flower/', '/my/'], '/my/': ['/lunar/', '/message/', '/dday/', '/card/'], '/sunrise/': ['/moon/', '/today/', '/cal/print/', '/ddi/']
};
export function related(url, c) {
  const L = REL[url]; if (!L) return '';
  const all = new Map(groups(c).flatMap((g) => g[2]).map((x) => [x[0], x]));
  const pick = L.filter((u) => all.has(u) && c.have(u)).map((u) => all.get(u));
  return pick.length < 2 ? '' : `<section class="rel"><h2>이어서 보기</h2><style>.rl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}.rl a{display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;column-gap:8px;padding:11px 10px;background:var(--card);border:1px solid var(--line-soft);border-radius:12px;color:var(--ink);text-decoration:none}.rl svg{grid-row:1/3}.rl b{font-size:14.5px;line-height:1.3}.rl small{font-size:12px;color:var(--muted);line-height:1.35}@media(min-width:560px){.rl{grid-template-columns:repeat(4,minmax(0,1fr))}}</style><div class="rl">${pick.map(cell).join('')}</div></section>`;
}
export function menu(c) {
  const { have } = c, g = groups(c);
  return `<style>.mn-q input{width:100%;min-height:48px;margin-top:14px;padding:0 14px;font:inherit;font-size:16px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:12px}.mn-j{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;margin-top:12px}.mn-j a{flex:none;display:flex;align-items:center;min-height:40px;padding:0 15px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font-size:14.5px;font-weight:600;text-decoration:none}
.mn{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.mn a{display:block;padding:12px 5px 10px;text-align:center;background:var(--card);border:1px solid var(--line-soft);border-radius:12px;color:var(--ink);text-decoration:none}.mn a:hover{border-color:var(--underline)}.mn svg{display:block;margin:0 auto 6px}.mn b{display:block;font-size:14.5px;line-height:1.3}.mn small{display:block;margin-top:2px;font-size:12px;color:var(--muted);line-height:1.35}@media(min-width:560px){.mn{grid-template-columns:repeat(4,1fr)}}</style>
<label class="mn-q"><input type="search" id="mn-q" placeholder="무엇을 찾으세요? 예: 칠순, 학번, 보름달" aria-label="도구 찾기" autocomplete="off"></label><p class="note" id="mn-no" role="status" hidden>그런 도구는 아직 없어요. 다른 말로 찾아 보세요.</p>
<nav class="mn-j" aria-label="갈래">${g.map(([id, n]) => `<a href="#m-${id}">${n}</a>`).join('')}</nav>
${g.map(([id, n, L]) => `<section id="m-${id}"><h2>${n}</h2><div class="mn">${L.filter((x) => have(x[0])).map(cell).join('')}</div></section>`).join('\n')}
<script>(function(){var q=document.getElementById('mn-q'),no=document.getElementById('mn-no');if(!q)return;function n(t){return t.replace(/[\\s·]/g,'').toLowerCase()}function go(){var v=n(q.value),c=0;[].forEach.call(document.querySelectorAll('section[id^="m-"]'),function(s){var k=0;[].forEach.call(s.querySelectorAll('.mn a'),function(a){var h=v&&n(a.textContent+(a.getAttribute('data-k')||'')).indexOf(v)<0;a.hidden=!!h;if(!h)k++});s.hidden=!k;c+=k});no.hidden=!!c}q.addEventListener('input',go);go()})();</script>`;
}
