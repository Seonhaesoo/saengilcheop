/* 생일첩 /cal/print/ (2026-12-26) — 달력 인쇄(A4 한 장·한 달 한 장)와 휴대폰 배경화면.
 * 종이 모양은 src/js/calprint.js 의 sheets() 를 빌드와 브라우저가 같이 쓴다 — 첫 미리보기는 빌드가 그려 두고, 고르면 브라우저가 다시 그린다.
 * 공휴일은 hubs.mjs 가 셈한 것(data/holidays.mjs) 그대로. 앞세우는 해는 10월부터 다음 해 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const P = require('../src/js/calprint.js');
export const holMap = (list, short) => list.reduce((o, h) => { (o[`${h.m}-${h.d}`] ||= []).push(short(h)); return o; }, {});

export function buildCalprint(c, { CAL_YEARS, holidays, holShort }) {
  const { shell, write, crumbs, faqLd, today, lastmod, lunarOf, yearGanji, colorDdi } = c;
  const url = '/cal/print/', Y = today.m >= 10 ? today.y + 1 : today.y;
  const data = Object.fromEntries(CAL_YEARS.map((y) => [y, { t: `${yearGanji(y).kor}년 ${colorDdi(y)}`, h: holMap(holidays(y), holShort) }]));
  const lun = (y, m, d) => { const l = lunarOf(y, m, d); return l ? `${l.leap ? '윤' : ''}${l.m}.${l.d}` : ''; };
  const first = P.sheets({ mode: 'y', y: Y, start: 0, hol: data[Y].h, title: data[Y].t, ann: {}, lun });
  const seg = (name, label, list, on) => `<div class="my-seg${list.length === 3 ? ' n3' : ''}" role="radiogroup" aria-label="${label}">${list.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  /* autocomplete="off" 를 달면 뒤로 왔을 때 브라우저가 칸을 되살리지 않는다 */
  const ann = (i) => `<div class="cp-ann"${i > 1 ? ' hidden' : ''}><select data-f="c" aria-label="양력 음력"><option value="0">양력</option><option value="1">음력</option></select><input type="text" data-f="m" inputmode="numeric" maxlength="2" placeholder="월" aria-label="월"><input type="text" data-f="d" inputmode="numeric" maxlength="2" placeholder="일" aria-label="일"><input type="text" data-f="n" maxlength="12" placeholder="엄마 생신" aria-label="이름"></div>`;
  const faq = [
    ['인쇄하면 여백이나 크기가 이상해요', '인쇄 창에서 용지를 A4로, 배율을 ‘기본’이나 100%로 두세요. ‘머리글과 바닥글’을 끄면 날짜와 주소가 찍히지 않아요. PDF로 저장해 두고 뽑아도 돼요.']
  ];
  const looks = [['paper', '한지'], ['ink', '먹'], ['dawn', '새벽'], ['pine', '솔숲']];
  const title = `${Y}년 달력 인쇄 A4 — 공휴일·음력 달력과 휴대폰 배경화면 | 생일첩`;
  const desc = `${Y}년 달력을 A4 한 장이나 한 달에 한 장으로 바로 인쇄하세요. 대체공휴일과 음력이 들어 있고 가족 생일도 넣을 수 있어요. 달력 휴대폰 배경화면도 그림으로 저장돼요.`;
  const body = `
<style id="cp-page">@page{size:A4 portrait;margin:10mm}</style>
<style media="print">html,body{background:#fff!important;padding:0!important}body>:not(.app),.app>:not(#cp-view){display:none!important}.app{max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;background:#fff!important;box-shadow:none!important}</style>
<div class="overline">생일첩 · 달력</div>
<h1>${Y}년 달력 인쇄</h1>
<form class="cp-top" id="cp-form">
${seg('y', '몇 년 달력', CAL_YEARS.map((y) => [y, `${y}년`]), Y)}
${seg('p', '한 장에 몇 달', [['y', '열두 달 한 장'], ['m', '한 달에 한 장']], 'y')}
</form>
<div id="cp-view" class="cp-view port" role="region" aria-label="달력 미리보기" tabindex="0">${first.join('')}</div>
<p class="note cp-n" id="cp-n" aria-live="polite">A4 세로 1장</p>
<div class="b-acts cp-go"><button type="button" id="cp-go">인쇄하기</button><a href="#wall">휴대폰 배경화면</a></div>
<p class="note" id="cp-app" role="status" hidden>인쇄 창이 안 열리면 크롬이나 사파리에서 이 페이지를 열어 주세요.</p>
<form class="form lb" id="cp-opt" novalidate>
  <div id="cp-mrow" class="cp-mrow" hidden><label>인쇄할 달<select id="cp-m"><option value="0">열두 달 모두 (12장)</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}월만</option>`).join('')}</select></label></div>
  ${seg('o', '종이 방향', [['0', '세로'], ['1', '가로']], '0')}
  ${seg('s', '한 주의 시작', [['0', '일요일부터'], ['1', '월요일부터']], '0')}
  <div class="lb-chk"><label><input type="checkbox" id="cp-lun" checked> 음력 표시</label></div>
  <details id="cp-ann"><summary>+ 가족 생일·기념일 넣기</summary>
  ${Array.from({ length: 15 }, (_, i) => ann(i)).join('\n  ')}
  <p class="lb-hint" id="cp-err" role="alert" hidden></p>
  <div class="cp-more"><button type="button" id="cp-more">한 줄 더</button><button type="button" id="cp-mine" hidden>생일 모음에서 가져오기</button></div>
  <div class="lb-chk"><label><input type="checkbox" id="cp-keep"> 이 기기에 기억하기</label></div>
  <p class="note">음력으로 넣으면 그해 양력 날짜에 적어요. 넣은 내용은 어디로도 보내지 않아요.</p>
  </details>
</form>
<section id="wall">
<h2>휴대폰 배경화면</h2>
<div class="wp">
<div class="wp-ph"><img id="wp-img" alt="" width="${P.W}" height="${P.H}"><span id="wp-clock" aria-hidden="true">9:30</span></div>
<form id="wp-form">
  <label class="wp-l">몇 월<select id="wp-m">${CAL_YEARS.map((y) => Array.from({ length: 12 }, (_, i) => `<option value="${y}-${i + 1}"${y === Y && !i ? ' selected' : ''}>${y}년 ${i + 1}월</option>`).join('')).join('')}</select></label>
  <div class="wp-look" role="radiogroup" aria-label="그림 고르기">${looks.map(([k, t], i) => `<label><input type="radio" name="look" value="${k}"${i ? '' : ' checked'}><span><i style="background:linear-gradient(${P.LOOK[k].bg.join(',')})"></i>${t}</span></label>`).join('')}</div>
  <a class="card-dl" id="wp-save" href="#wall">배경화면 저장</a>
  <button type="button" class="card-share" id="wp-share" hidden>보내기</button>
</form>
</div>
<p class="note">시계 자리는 비워 뒀어요. 음력과 기념일은 위에서 고른 대로 들어가요. 저장이 안 되면 그림을 길게 눌러 저장하세요.</p>
</section>
<section>
<h2>사진을 넣고 싶을 때</h2>
<p class="note">가족 사진 열두 장으로 만드는 <a href="https://filecheop.com/calendar/">2027년 사진 달력</a>은 파일첩에 있어요. 탁상과 벽걸이 모양으로 인쇄돼요. PDF 파일로 받아 두려면 <a href="https://filecheop.com/calendar-print/">2027년 달력 PDF</a>를 쓰세요.</p>
<h2>인쇄가 잘 안 될 때</h2>
${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
<p class="note">공휴일은 「관공서의 공휴일에 관한 규정」으로 셈한 날이고 임시공휴일은 들어 있지 않아요. 자세한 날짜는 ${CAL_YEARS.map((y) => `<a href="/cal/${y}/">${y}년 달력·공휴일</a>`).join(' · ')}에 있어요.</p>
</section>
<script>window.CALP=${JSON.stringify(data)};</script><script src="/js/lunar.js" defer></script><script src="/js/lunar-birthday.js" defer></script><script src="/js/calprint.js" defer></script>
`;
  lastmod[url] = '2026-12-26';
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: `${Y}년 달력`, url: `/cal/${Y}/` }, { name: '달력 인쇄', url }]), faqLd(faq)] }));
}
