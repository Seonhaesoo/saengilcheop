/* 생일첩 /candle/ 생일 초 개수·촛불 끄기 · /bday-card/ 생일 카드 만들기 (2026-12-28). 그림과 셈은 src/js/party.js */
import { createRequire } from 'node:module';
export const P = createRequire(import.meta.url)('../src/js/party.js');
export const EX = ['오늘은 네가 하고 싶은 거 다 해', '태어나 줘서 고마워. 올해도 잘 부탁해', '올해는 작년보다 많이 웃자', '케이크는 내가 살게. 시간만 비워 둬', '늘 옆에 있어 줘서 고마워. 사랑해', '무럭무럭 자라 줘서 고마워', '건강하세요. 자주 찾아뵐게요'];

export default function (c) {
  const { shell, write, crumbs, faqLd, lastmod } = c, js = '<script src="/js/party.js" defer></script>';
  const page = (url, name, title, desc, h1, lead, body, faq, more) => {
    lastmod[url] = '2026-12-28';
    write(url, shell({ url, title, desc, body: `<div class="overline">생일첩 · 축하하기</div>\n<h1>${h1}</h1>\n${lead ? `<p class="lead">${lead}</p>` : ''}\n${body}\n<section>\n<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}\n</section>\n<p class="note">${more}</p>\n${js}\n`, nshop: '선물', jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name, url }]), faqLd(faq)] }));
  };
  const css = '.pf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pf label{display:grid;gap:5px;font-size:13.5px;color:var(--muted)}.pf .w{grid-column:1/-1}.pf input,.pf select{width:100%;min-width:0;min-height:46px;padding:0 10px;font:inherit;font-size:16px;color:var(--ink);background:var(--paper,#F6F1E8);border:1px solid var(--line);border-radius:10px}';

  page('/candle/', '생일 초', '생일 초 개수 계산기 — 큰 초 몇 개, 작은 초 몇 개? 촛불 끄기까지', '나이를 넣으면 케이크에 꽂을 큰 초와 작은 초가 몇 개인지 나와요. 화면 속 케이크의 촛불을 하나씩 눌러 끌 수 있어서 케이크가 없는 날에도 쓸 수 있어요.', '생일 초, 몇 개 꽂을까?', '', `
<style>${css}.cn-o{margin:12px 0 0;text-align:center;font:700 24px/1.4 var(--serif)}#cn-c{max-width:440px;margin:0 auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}#cn-c svg{display:block;width:100%;height:auto}.cd{cursor:pointer}.cd .sm{opacity:0}.cd.off .fl{display:none}.cd.off .sm{animation:cnsm 1.6s ease-out forwards}@keyframes cnsm{0%{opacity:.8}100%{opacity:0;transform:translateY(-14px)}}.cd:not(.off) .fl{animation:cnfl 1.1s ease-in-out infinite alternate}.cd:nth-of-type(2n) .fl{animation-delay:.4s}@keyframes cnfl{0%{opacity:1}100%{opacity:.78}}@media(prefers-reduced-motion:reduce){.cd .fl,.cd .sm{animation:none!important}}#cn-m{text-align:center;margin:6px 0 0;min-height:1.7em}#cn-c.done+#cn-m{font:700 24px/1.5 var(--serif);color:var(--seal)}.cn-b{min-height:44px}[hidden]{display:none!important}</style>
<form class="form pf" id="cn-f" autocomplete="off"><label>나이<input type="number" name="n" value="27" min="1" max="120" inputmode="numeric"></label><label>이름 (안 적어도 돼요)<input name="name" maxlength="12" placeholder="지우야"></label></form>
<p class="cn-o" id="cn-o" aria-live="polite">${P.say(27)}</p>
<div id="cn-c">${P.cake(27)}</div>
<p id="cn-m" role="status">불 켜진 초 9개. 초를 누르면 꺼져요</p>
<div class="card-btns"><button type="button" class="card-dl cn-b" id="cn-all">후 불기</button><button type="button" class="card-share cn-b" id="cn-re" hidden>다시 켜기</button></div>
<section><h2>나이별 초 개수</h2>
<div class="grid">${[1, 7, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90, 100].map((n) => `<span class="fact" style="text-align:center"><small>${n}살</small><b style="font-size:14.5px">${P.say(n).replace(/ 초 /g, ' ').replace(', ', ' ')}</b></span>`).join('')}</div>
<p class="note">큰 초는 열 살, 작은 초는 한 살로 쳐요. 예순처럼 딱 떨어지면 큰 초만 꽂아요.</p></section>`,
  [['만 나이로 꽂나요, 세는나이로 꽂나요?', '정해진 건 없어요. 요즘은 만 나이로 꽂는 집이 많고, 칠순이나 팔순에는 세는나이에 맞춰 70, 80으로 꽂기도 해요. <a href="/age/">만 나이 계산기</a>에서 두 나이를 다 볼 수 있어요.'],
    ['초가 너무 많으면요?', '숫자 초 두 개면 깔끔해요. 가족끼리라면 초 하나만 켜도 충분해요.'],
    ['돌에는 몇 개 꽂아요?', '작은 초 하나예요. 불은 어른이 끄고, 아이 손이 닿지 않게 케이크를 멀리 두세요.'],
    ['빵집에서는 어떻게 말하나요?', '“큰 초 세 개, 작은 초 다섯 개 주세요”처럼 말하면 돼요. 나이만 말해도 챙겨 줘요.']],
  '<a href="/bday-card/">생일 카드 만들기</a> · <a href="/message/">생일 축하 문구</a> · <a href="/gift/">생일 선물 고르기</a>');

  page('/bday-card/', '생일 카드', '생일 축하 카드 만들기 — 이름 넣어 그림으로 저장, 카톡으로 보내기', '이름과 한마디만 적으면 생일 축하 카드가 그림으로 나와요. 케이크, 꽃, 풍선, 밤하늘 네 가지 그림에서 고르고 바로 저장하세요. 가입도 돈도 필요 없어요.', '생일 축하 카드 만들기', '적는 대로 카드가 바뀌어요.', `
<style>${css}.bc{display:grid;gap:16px;margin-top:12px}.bc canvas{display:block;width:100%;max-width:400px;height:auto;margin:0 auto;border-radius:14px;box-shadow:0 6px 22px rgba(26,22,18,.15)}@media(min-width:820px){.bc{grid-template-columns:1fr 1fr;align-items:start}}</style>
<div class="bc">
<form class="form pf" id="bc-f" autocomplete="off">
  <label>받는 사람<input name="to" value="지우야" maxlength="12"></label>
  <label>보내는 사람<input name="from" maxlength="16" placeholder="민지가"></label>
  <label class="w">큰 글씨<select name="head"><option>생일 축하해!</option><option>생일 축하해요</option><option>생신 축하드려요</option><option>해피 버스데이</option><option>Happy Birthday</option></select></label>
  <label class="w">한마디<input name="msg" value="${EX[0]}" maxlength="70"></label>
  <label class="w">그림<select name="skin"><option value="cake">케이크</option><option value="flower">꽃</option><option value="balloon">풍선</option><option value="night">밤하늘</option></select></label>
</form>
<div><canvas id="bc-c" width="1080" height="1350" role="img" aria-label="생일 카드 미리 보기"></canvas>
<div class="card-btns"><button type="button" class="card-dl" id="bc-save">그림 저장</button><button type="button" class="card-share" id="bc-send">보내기</button></div>
<p class="note" id="bc-n" role="status" style="text-align:center"></p></div>
</div>
<section><h2>한마디 고르기</h2>
<ul class="card-ex" id="bc-ex">${EX.map((t) => `<li><button type="button">${t}</button></li>`).join('')}</ul>
<p class="note">누르면 카드에 들어가요. 더 많은 글은 <a href="/message/">생일 축하 문구</a>에 있어요.</p></section>`,
  [['저장이 안 돼요.', '카드 그림을 길게 누르면 저장할 수 있어요. 카톡이나 인스타그램 안에서 열었다면 크롬이나 사파리로 다시 열어 보세요.'],
    ['환갑이나 칠순 카드도 있나요?', '<a href="/card/">환갑·칠순·팔순 카드</a>는 따로 있어요. 태어난 해와 띠까지 넣어 줘요.'],
    ['적은 이름은 어디에 남나요?', '이 화면에서만 그리고 아무 데도 보내지 않아요.']],
  '<a href="/candle/">생일 촛불 끄기</a> · <a href="/invite/">초대장 만들기</a> · <a href="/gift/">생일 선물 고르기</a>');
}
