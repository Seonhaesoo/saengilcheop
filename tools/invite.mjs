/* 생일첩 /invite/ 초대장 만들기 (2026-12-28). 글과 그림은 src/js/invite.js */
import { createRequire } from 'node:module';
export const I = createRequire(import.meta.url)('../src/js/invite.js');

export default function (c) {
  const { shell, write, crumbs, faqLd, lastmod } = c, url = '/invite/';
  const faq = [
    ['초대장에는 무엇을 적나요?', '누구 잔치인지, 날짜와 시간, 장소면 돼요. 아이 생일파티라면 끝나는 시간도 한마디에 적어 주세요. 데리러 올 부모가 편해요.'],
    ['언제 보내면 좋을까요?', '아이 생일파티는 일주일 전쯤, 돌잔치나 칠순처럼 자리를 잡아 둔 잔치는 3~4주 전이 넉넉해요.'],
    ['선물은 안 받는다고 쓰고 싶어요.', '한마디 칸에 “선물은 마음만 받을게요”라고 적으면 돼요.'],
    ['적은 이름과 장소는 어디에 남나요?', '이 화면에서만 그리고 아무 데도 보내지 않아요. 창을 닫으면 사라져요.']
  ];
  const body = `<style>.iv{display:grid;gap:16px;margin-top:14px}.iv canvas{display:block;width:100%;max-width:400px;height:auto;margin:0 auto;border-radius:14px;box-shadow:0 6px 22px rgba(26,22,18,.15)}.iv-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.iv-f label{display:grid;gap:5px;font-size:13.5px;color:var(--muted)}.iv-f .w{grid-column:1/-1}.iv-f input,.iv-f select{width:100%;min-width:0;min-height:46px;padding:0 10px;font:inherit;font-size:16px;color:var(--ink);background:var(--paper,#F6F1E8);border:1px solid var(--line);border-radius:10px}.iv .card-btns{flex-wrap:wrap}.iv .card-dl{cursor:pointer}.iv-t td:first-child{width:96px;white-space:nowrap}.iv-t td{text-align:left}@media(min-width:820px){.iv{grid-template-columns:1fr 1fr;align-items:start}}</style>
<div class="overline">생일첩 · 축하하기</div>
<h1>초대장 만들기</h1>
<p class="lead">적는 대로 그림이 바뀌어요. 저장해서 카톡으로 보내세요.</p>
<div class="iv">
<form class="form iv-f" id="iv-form" autocomplete="off">
  <label>무슨 날<select name="kind">${Object.entries(I.KIND).map(([k, v]) => `<option value="${k}">${k === 'kid' ? '아이 생일파티' : v[0]}</option>`).join('')}</select></label>
  <label>주인공<input name="name" maxlength="10" placeholder="지우"></label>
  <label>날짜<input type="date" name="date" min="2020-01-01" max="2100-12-31"></label>
  <label>시간<input type="time" name="time" step="300"></label>
  <label class="w">장소<input name="place" maxlength="34" placeholder="우리 집 101동 1203호"></label>
  <label class="w">한마디<input name="msg" maxlength="50" value="${I.KIND.kid[2]}"></label>
  <label class="w">그림<select name="skin"><option value="pink">분홍 풍선</option><option value="sky">하늘색</option><option value="cream">은은한 크림</option><option value="night">밤 파티</option></select></label>
</form>
<div><canvas id="iv-c" width="1080" height="1350" role="img" aria-label="초대장 미리 보기"></canvas>
<div class="card-btns"><button type="button" class="card-dl" id="iv-save">그림 저장</button><button type="button" class="card-share" id="iv-send">보내기</button><button type="button" class="card-share" id="iv-copy">글로 복사</button></div>
<p class="note" id="iv-n" role="status" style="text-align:center"></p></div>
</div>
<section>
<h2>이렇게 써 보세요</h2>
<table class="jc-t jc-y iv-t"><tbody>
<tr><td><b>유치원 친구</b></td><td>신나게 놀고 5시에 끝나요. 편한 옷 입고 오세요</td></tr>
<tr><td><b>초등학생</b></td><td>피자 먹고 보드게임 하자. 6시에 집에 가</td></tr>
<tr><td><b>친구 모임</b></td><td>빈손으로 와. 대신 늦지 마</td></tr>
<tr><td><b>돌잔치</b></td><td>돌잡이는 1시예요. 뭘 잡을지 맞혀 보세요</td></tr>
<tr><td><b>칠순</b></td><td>가족끼리 조촐하게 모입니다. 오셔서 식사하세요</td></tr>
</tbody></table>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
</section>
<p class="note"><a href="/janchi/">돌·환갑·칠순 날짜 보기</a> · <a href="/card/">축하 카드 만들기</a></p>
<script src="/js/invite.js" defer></script>
`;
  lastmod[url] = '2026-12-28';
  write(url, shell({ url, title: '생일파티 초대장 만들기 — 돌잔치·환갑·칠순 초대장도 그림으로 바로 저장', desc: '이름, 날짜, 장소만 적으면 생일파티 초대장이 그림으로 나와요. 돌잔치와 환갑, 칠순, 팔순 초대장도 만들 수 있어요. 가입 없이 저장하고 카톡으로 보내세요.', body, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '초대장 만들기', url }]), faqLd(faq)] }));
}
