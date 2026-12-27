/* 생일첩 /school/hakbeon/ 학번 나이표, /ganji/ 육십갑자표 (2026-12-28). 셈은 src/js/tables.js */
import { createRequire } from 'node:module';
const T = createRequire(import.meta.url)('../src/js/tables.js');
const JS = '<script src="/js/tables.js" defer></script>';

export default function (c) {
  const { shell, write, crumbs, faqLd, today, lastmod, yearUrl, Y0 } = c, D = '2026-12-28';
  const Y = today.m >= 10 ? today.y + 1 : today.y, two = (y) => String(y % 100).padStart(2, '0');
  const yl = (y, t) => (y >= Y0 && y <= today.y ? `<a href="${yearUrl(y)}">${t}</a>` : t);
  {
    const url = '/school/hakbeon/', years = []; for (let y = Y; y >= 1970; y--) years.push(y);
    const now = (y) => { const b = T.born(y).b; return `만 ${Y - b - 1}~${Y - b}세`; }, one = Y - 5, b1 = T.born(one).b;
    const faq = [
      [`${two(Y)}학번은 몇 년생인가요?`, `${Y}년에 바로 대학에 들어가면 ${T.born(Y).b}년생이에요. 재수했으면 ${T.born(Y, 1).b}년생이고요.`],
      ['빠른 년생은 학번이 어떻게 되나요?', '2002년생까지는 1~2월에 태어나면 한 해 먼저 학교에 들어갔어요. 그래서 빠른 2000년생은 1999년생과 같은 18학번이에요. 2003년생부터는 태어난 해대로예요.'],
      ['학번은 태어난 해에 몇을 더하나요?', '19를 더하면 돼요. 1998년생이면 2017년에 입학하니 17학번이에요. 재수하면 한 해씩 더해요.']
    ];
    const title = `학번 나이표 — ${two(Y)}학번 ${two(Y - 1)}학번 ${two(Y - 5)}학번 몇 년생, ${Y}년 나이`;
    const desc = `학번을 고르면 몇 년생이고 올해 몇 살인지 나와요. ${two(Y)}학번은 ${T.born(Y).b}년생, ${two(Y - 6)}학번은 ${T.born(Y - 6).b}년생. 재수와 빠른 생일도 챙긴 70학번부터의 나이표.`;
    lastmod[url] = D;
    write(url, shell({ url, title, desc, body: `
<div class="overline"><a href="/school/">학년 계산기</a></div>
<h1>학번으로 나이 찾기</h1>
<form class="form" id="hb-form"><div class="row"><select name="y" aria-label="학번">${years.map((y) => `<option value="${y}"${y === one ? ' selected' : ''}>${two(y)}학번</option>`).join('')}</select><select name="l" aria-label="재수"><option value="0">바로 입학</option><option value="1">재수</option><option value="2">삼수</option><option value="3">사수</option></select></div></form>
<div class="lb-next" style="margin-top:14px" aria-live="polite"><small id="hb-s">${two(one)}학번 · ${one}년 입학</small><b id="hb-b">${b1}년생</b><span id="hb-t">${today.y}년에 만 ${today.y - b1 - 1}~${today.y - b1}세 · 세는나이 ${today.y - b1 + 1}세 · ${T.ganji(b1).ddi}</span></div>
<section><h2>학번별 나이표 (${Y}년)</h2>
<style>.app .hb th:first-child{width:29%}.app .hb.jc-t:not(.jc-y) th:last-child{width:38%}.app .hb td:last-child b{font-size:15px}</style><table class="jc-t hb"><thead><tr><th>학번</th><th>태어난 해</th><th>${Y}년 나이</th></tr></thead><tbody>
${years.map((y) => { const r = T.born(y); return `<tr><td><b>${two(y)}학번</b><small>${y}년 입학</small></td><td>${yl(r.b, r.b + '년생')}${r.early ? `<small>빠른 ${r.early}년생</small>` : ''}</td><td>${now(y)}<small>세는나이 ${Y - r.b + 1}세</small></td></tr>`; }).join('\n')}
</tbody></table>
<p class="note">고등학교를 마치고 바로 들어간 때예요. 만 나이는 생일 전과 후를 함께 적었어요. 1961년까지는 새 학년이 4월에 시작해서, 1955년생까지는 1~3월생이 빠른 생일이에요.</p></section>
<section><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}</section>
<p class="note"><a href="/school/">학년 계산기</a> · <a href="/age/#table">${Y}년 나이표</a></p>${JS}`, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '학년', url: '/school/' }, { name: '학번 나이표', url }]), faqLd(faq)] }));
  }
  {
    const url = '/ganji/', x = T.ganji(Y), opts = []; for (let y = 2060; y >= 1900; y--) opts.push(`<option value="${y}"${y === Y ? ' selected' : ''}>${y}년</option>`);
    const cells = Array.from({ length: 60 }, (_, i) => { const y = 1924 + i, g = T.ganji(y), y2 = y + 60; return `<div data-i="${i}"${i === x.i ? ' class="on"' : ''}><small>${i + 1}</small><b>${g.kor}</b><i>${g.han}</i><span>${yl(y, y)} ${yl(y2, y2)}</span></div>`; }).join('');
    const faq = [
      [`${Y}년은 무슨 해인가요?`, `${x.kor}년(${x.han})이고 ${x.color} ${x.ddi} 해예요. 설날인 음력 1월 1일부터로 치고, 사주에서는 입춘부터로 쳐요.`],
      ['육십갑자는 왜 60개인가요?', '하늘을 뜻하는 글자 열 개와 땅을 뜻하는 글자 열두 개를 하나씩 짝지어 가면 예순 번 만에 처음 짝으로 돌아와요. 그래서 만 60세 생일을 환갑이라고 불러요.'],
      ['끝자리만 보고 알 수 있나요?', '앞 글자는 연도 끝자리로 정해져요. 4는 갑, 5는 을, 6은 병, 7은 정, 8은 무, 9는 기, 0은 경, 1은 신, 2는 임, 3은 계예요. 2027년은 7로 끝나서 정미년이에요.']
    ];
    const title = `육십갑자표 — 60갑자 순서와 한자, 연도별 간지 (${Y}년 ${x.kor}년)`;
    const desc = `연도를 고르면 무슨 해인지 바로 나와요. ${Y}년은 ${x.kor}년(${x.han}) ${x.color} ${x.ddi} 해. 갑자부터 계해까지 60갑자 순서와 한자, 해당 연도를 한 표로 봐요.`;
    lastmod[url] = D;
    write(url, shell({ url, title, desc, body: `<style>.gj{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px;margin-top:10px}.gj div{padding:8px 4px;text-align:center;background:var(--card);border:1px solid var(--line-soft);border-radius:10px}.gj .on{border-color:var(--seal);background:#FBF3E6}.gj small{display:block;font-size:11.5px;color:var(--muted)}.gj b{font-size:17px;font-family:var(--serif)}.gj i{display:block;font-style:normal;font-size:13px;color:var(--muted)}.gj span{font-size:12.5px}.gj span a{display:inline-block;padding:3px 0}</style>
<div class="overline">생일첩</div>
<h1>육십갑자표</h1>
<form class="form" id="gj-form"><div class="row"><select name="y" aria-label="연도">${opts.join('')}</select></div></form>
<div class="lb-next" style="margin-top:14px" aria-live="polite"><small id="gj-s">${Y}년</small><b id="gj-b">${x.kor}년 ${x.han}</b><span id="gj-t">${x.color} ${x.ddi} · 예순 가운데 ${x.i + 1}번째 · 앞뒤로 ${Y - 60}년, ${Y + 60}년</span></div>
<section><h2>갑자부터 계해까지</h2><div class="gj">${cells}</div>
<p class="note">아래 숫자는 그 간지가 든 해예요. 누르면 그해 태어난 사람의 나이와 띠가 나와요.</p></section>
<section><h2>글자 스물두 개</h2>
<table><tbody><tr><th>천간</th><td>갑 을 병 정 무 기 경 신 임 계<br>甲 乙 丙 丁 戊 己 庚 辛 壬 癸</td></tr><tr><th>지지</th><td>자 축 인 묘 진 사 오 미 신 유 술 해<br>子 丑 寅 卯 辰 巳 午 未 申 酉 戌 亥</td></tr><tr><th>띠</th><td>쥐 소 호랑이 토끼 용 뱀 말 양 원숭이 닭 개 돼지</td></tr></tbody></table>
<p class="note">갑과 자, 을과 축처럼 하나씩 나란히 짝을 지어요.</p></section>
<section><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}</section>
<p class="note"><a href="/ddi/">띠 찾기</a> · <a href="/janchi/">환갑·칠순 날짜</a></p>${JS}`, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '육십갑자표', url }]), faqLd(faq)] }));
  }
}
