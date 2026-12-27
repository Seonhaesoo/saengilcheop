/* 생일첩 /memorial/ — 49재·삼우제·백재·기일 날짜 (2026-12-28). 셈은 src/js/memorial.js 를 빌드·브라우저·시험이 같이 쓴다.
 * 상을 치른 분이 보는 쪽 — 담담한 말투로, 그림·축하 색 없이.
 * 2026-12-28 연 자료: 한국민족문화대백과 사십구재·우제·기제, 조선왕조실록사전 백재, 찾기쉬운 생활법령 장례(삼우제 뜻, 건전가정의례준칙 제12조 3일장) */
import { createRequire } from 'node:module';
import { K } from './calc.mjs';

const require = createRequire(import.meta.url);
export const MR = require('../src/js/memorial.js');
const SRC = {
  jae: 'https://encykorea.aks.ac.kr/Article/E0025786', uje: 'https://encykorea.aks.ac.kr/Article/E0040102', gije: 'https://encykorea.aks.ac.kr/Article/E0008429',
  baek: 'https://dh.aks.ac.kr/sillokwiki/index.php/%EB%B0%B1%EC%9E%AC(%E7%99%BE%E9%BD%8B)', law: 'https://www.easylaw.go.kr/CSA/template/hwp/csm/1811/1-1-1-7/parsed/content.view.html'
};

export default function (c) {
  const { shell, write, crumbs, faqLd, today, lastmod } = c;
  const url = '/memorial/', Y = today.y, T = K.date(today.y, today.m, today.d);
  const a = (k, t) => `<a href="${SRC[k]}" rel="noopener">${t}</a>`;
  const opt = (n, suf) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${i + 1}${suf}</option>`).join('');
  const years = Array.from({ length: Y - 1919 }, (_, i) => `<option value="${Y - i}">${Y - i}년</option>`).join('');
  const seg = (name, label, list) => `<div class="my-seg" role="radiogroup" aria-label="${label}">${list.map(([v, t], i) => `<label><input type="radio" name="${name}" value="${v}"${i ? '' : ' checked'} autocomplete="off"><span>${t}</span></label>`).join('')}</div>`;
  const faq = [
    ['49재 날짜는 어떻게 세나요?', '돌아가신 날을 1일로 쳐서 49일째 되는 날이에요. 돌아가신 날에 48일을 더하면 되고, 요일은 돌아가신 날의 하루 전 요일이 돼요. 7월 1일에 돌아가셨다면 8월 18일이에요.'],
    ['삼우제는 언제 지내나요?', '발인한 날부터 세 번째 날, 곧 발인 이틀 뒤에 지내는 집이 많아요. 3일장이면 돌아가신 날부터 닷새째예요.'],
    ['백재(100일재)는 언제인가요?', '돌아가신 날을 1일로 쳐서 100일째 되는 날이에요. 돌아가신 날에 99일을 더해요.'],
    ['제사는 음력으로 지내나요, 양력으로 지내나요?', '집안에서 정한 대로 하시면 돼요. 음력으로 지내면 양력 날짜가 해마다 바뀌어서, 위 표에 두 날짜를 나란히 적었어요.'],
    ['기일 전날에 제사를 지내기도 하나요?', '전날 밤에 지내는 집도 있어요. 표의 날짜는 돌아가신 날 그날이니, 그런 집은 하루 앞을 보시면 돼요.']
  ];
  const title = '49재 계산기 — 49재 날짜 계산, 삼우제·백재·기일 날짜';
  const desc = '돌아가신 날을 고르면 삼우제 날짜와 초재부터 49재, 백재(100일재), 첫 기일까지 날짜와 요일이 나와요. 제사 날짜는 음력과 양력으로 앞으로 다섯 해를 보여 드려요.';
  const body = `<style>.mr-out>*+*{margin-top:12px}.mr-r td{padding:10px 6px}.mr-r th{padding:7px 6px}.mr-r tr.sub td{background:var(--paper-deep)}.mr-r th:first-child{width:23%}.mr-l th:first-child{width:27%}.mr-l th:last-child{width:26%}.mr-l td:last-child{white-space:nowrap;font-weight:400;font-size:13.5px}.mr-out .cal-add label{min-height:40px}.mr-h{font-family:var(--serif);font-size:17px;margin:22px 0 0}#mr-seg .my-seg label{display:block;min-height:0}#mr-recent td{padding:11px 3px 11px 6px;font-size:13px;white-space:nowrap}#mr-recent td b{font-size:13.5px}#memorial-form .lb-hint{color:var(--ink)}</style>
<div class="overline">생일첩 · 계산기</div>
<h1>49재 계산기</h1>
<p class="lead">돌아가신 날을 고르시면 삼우제와 49재, 백재, 기일 날짜를 알려 드려요.</p>
<form class="form lb" id="memorial-form" novalidate>
  <div class="lb-row jc-row"><label>돌아가신 해<select name="y"><option value="">년</option>${years}</select></label><label>월<select name="m"><option value="">월</option>${opt(12, '월')}</select></label><label>일<select name="d"><option value="">일</option>${opt(31, '일')}</select></label></div>
  <div class="lb-row" style="grid-template-columns:1fr"><label>장례 (삼우제를 셀 때 써요)<select name="days">${Array.from({ length: 9 }, (_, i) => `<option value="${i + 2}"${i === 1 ? ' selected' : ''}>${i + 2}일장</option>`).join('')}</select></label></div>
  <div><p class="jc-q">49재·백재 세는 법</p>${seg('late', '49재·백재 세는 법', [['0', '돌아가신 날부터'], ['1', '다음 날부터']])}</div>
  <p class="lb-hint" id="mr-hint" role="status" hidden></p>
</form>
<p class="note">집안과 절마다 세는 법이 달라요. 재를 모시는 절이나 집안 어른께 한 번 확인해 주세요.</p>
<div id="mr-out" class="out mr-out" hidden>
<div class="lb-next" id="mr-big" aria-live="polite"></div>
<table class="jc-t jc-y mr-r mr-l"><thead><tr><th>이름</th><th>날짜</th><th>남은 날</th></tr></thead><tbody id="mr-rows"></tbody></table>
<p class="note" id="mr-out3"></p>
<h2 class="mr-h">기일</h2>
<p class="note" id="mr-lun"></p>
<table class="jc-t jc-y mr-r"><thead><tr><th></th><th>음력으로</th><th>양력으로</th></tr></thead><tbody id="mr-giil"></tbody></table>
<div class="cal-add">
<p class="cal-h">달력에 넣기 <small>하루 전 아침에 알려 드려요</small></p>
<label><input type="checkbox" id="mr-c1" checked autocomplete="off"> 삼우제 · 49재 · 백재</label>
<label><input type="checkbox" id="mr-c2" autocomplete="off"> 초재부터 육재까지</label>
<label><input type="checkbox" id="mr-c3" checked autocomplete="off"> 기일</label>
<div id="mr-seg">${seg('mrg', '기일을 무엇으로', [['l', '음력 기일'], ['s', '양력 기일']])}</div>
<input type="text" id="mr-who" maxlength="20" autocomplete="off" placeholder="누구신지 (선택) 예: 할머니" aria-label="누구신지">
<div class="cal-btns"><button type="button" id="mr-ics">달력 파일 받기</button><button type="button" id="mr-copy" class="ghost">날짜 복사</button></div>
<p class="cal-msg note" id="mr-msg" aria-live="polite"></p></div>
</div>
<p class="note">고르신 날짜는 이 기기 안에서만 셈하고 저장하지 않아요.</p>
<section>
<h2>돌아가신 날별 49재 날짜</h2>
<table class="jc-t jc-y mr-r"><thead><tr><th>돌아가신 날</th><th>삼우제</th><th>49재</th><th>백재</th></tr></thead><tbody id="mr-recent">${MR.recent(K, T, 10)}</tbody></table>
<p class="note">3일장으로 치르고, 돌아가신 날을 1일로 센 날짜예요.</p>
</section>
<section>
<h2>이렇게 셌어요</h2>
<p><b>49재</b> 돌아가신 날로부터 7일째마다 일곱 번, 49일 동안 모시는 불교 의례예요. ${a('jae', '한국민족문화대백과사전')}의 풀이를 따랐고, 3일장처럼 돌아가신 날을 1일로 셌어요.</p>
<p><b>삼우제</b> 장사를 지낸 뒤 세 번째 날에 지내는 제사예요(${a('law', '찾기쉬운 생활법령정보')}). 옛 예법에서는 재우를 ‘유일’이라는 날에 맞춰 지내고 그다음 날 삼우를 지냈어요(${a('uje', '우제')}). 그래서 집안에 따라 하루 늦어지기도 해요.</p>
<p><b>백재</b> 돌아가신 지 100일째 되는 날 올리는 재예요(${a('baek', '조선왕조실록사전')}).</p>
<p><b>기일</b> 해마다 돌아오는 돌아가신 날이고, 이날 지내는 제사가 ${a('gije', '기제')}예요.</p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, t]) => `<h3>${q}</h3><p>${t}</p>`).join('\n')}
</section>
<p class="note"><a href="/lunar/">음력 제삿날 10년치</a> · <a href="/dday/">날짜 계산기</a> · <a href="/cal/${Y}/">${Y}년 달력</a></p>
<script src="/js/lunar.js" defer></script><script src="/js/lunar-birthday.js" defer></script><script src="/js/calc.js" defer></script><script src="/js/cal.js" defer></script><script src="/js/memorial.js" defer></script>
`;
  lastmod[url] = '2026-12-28';
  write(url, shell({ noDyn: true, url, title, desc, body, footNote: '날짜는 계산 결과예요. 의례는 집안과 종교에 따라 다를 수 있어요.', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '49재 계산기', url }]), faqLd(faq)] }));
}
