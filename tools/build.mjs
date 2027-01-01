/* 생일첩 정적 사이트 생성기
 *  /{y}/{mm}/{dd}/   날짜별 생일 페이지 (Y0 ~ 올해)
 *  /{y}/{mm}/        월별 출생 달력
 *  /{y}/             연도별 (띠·나이·학번)
 *  /md/{mm}-{dd}/    월일별 (별자리·탄생석·연도표)
 *  /ddi/{slug}/      12띠
 *  /zodiac/{slug}/   12별자리 · /zodiac/match/ 별자리 궁합 (tools/zodiac.mjs)
 *  /army/ /couple/ /wedding/ /suneung/  날짜 계산기 (tools/calc.mjs, 계산은 src/js/calc.js)
 *  /janchi/          환갑·칠순·팔순·백일·돌 날짜 (tools/janchi.mjs, 셈은 src/js/janchi.js)
 *  /cal/print/       달력 인쇄(A4)·휴대폰 배경화면 (tools/calprint.mjs, 그리기는 src/js/calprint.js)
 *  /biorhythm/       바이오리듬 (tools/biorhythm.mjs, 셈은 src/js/biorhythm.js)
 *  /holidays/{y}/    연차 꿀팁 — 월력요항이 나온 해만 (tools/hubs.mjs, 조합 계산은 tools/leave.mjs)
 *  /school/{y}/      출생연도별 학년·입학·졸업 연도·법적 나이 (tools/school.mjs, 1950 ~ 올해)
 *  사용: node tools/build.mjs [--from 1990 --to 1995]  (범위 생략 시 1940 ~ 올해)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { loadEngine, kstToday, ROOT_DIR } from './engine.mjs';
import { ILJU } from '../data/ilju.mjs';
import { EASY, UN_EASY, SPOUSE_EASY, STEM_EASY } from '../data/ilju-easy.mjs';
import { DDI, STEM_COLOR, STEM_COLOR_WORD, ZODIAC, BIRTHSTONE, pensionAge, zodiacOf } from '../data/meta.mjs';
import { buildHubs } from './hubs.mjs';
import { buildSchool, schoolUrl, SCHOOL_Y0, SEASON_DATE } from './school.mjs';
import { buildCalc } from './calc.mjs';
import { buildBaby } from './baby.mjs';
import { buildLunar } from './lunar.mjs';
import { buildLunarcal } from './lunarcal.mjs';
import { buildJanchi } from './janchi.mjs';
import { buildCalprint } from './calprint.mjs';
import { buildBio } from './biorhythm.mjs';
import { buildSunrise } from './sunrise.mjs';
import { buildZodiac, zChips, zMatchSection } from './zodiac.mjs';
import { schoolOf, gradeList, seasonYears, gradeInYear, agesInYear, entryText, earlyLastMonth } from '../data/school.mjs';
import { ALMANAC, samjaeOf } from '../data/holidays.mjs';
import { createRequire } from 'node:module';
import { menu, related } from './menu.mjs';
import { flowerOf, flowerSvg } from '../data/flowers.mjs';
import { publishedTime } from '../data/solar-terms.mjs';
/* 2026-10-08 구글 스팸 업데이트 뒤 정리 — 검색 수요가 있던 날짜·연월 페이지만 구글 색인(data/index-keep.json).
 * 나머지는 googlebot 에만 noindex, follow(네이버·빙은 그대로 색인) + 구글용 사이트맵(robots.txt)에서 제외, 전체 목록은 sitemap-all.xml(네이버·빙 제출용) */
const KEEP = JSON.parse(fs.readFileSync(new URL('../data/index-keep.json', import.meta.url), 'utf8'));
const KEEP_DAYS = new Set(KEEP.days), KEEP_MONTHS = new Set(KEEP.months);

const { M, I, C, Lunar } = loadEngine();
const SITE = 'https://saengil.sajucheop.com';
const SAJU = 'https://sajucheop.com';
const OUT = process.env.SG_OUT ? path.resolve(process.env.SG_OUT) : path.join(ROOT_DIR, 'dist');   /* SG_OUT: 시험 빌드를 다른 폴더로 */
const SRC = path.join(ROOT_DIR, 'src');
const today = kstToday();
const argv = process.argv.slice(2);
const argOf = (k, dflt) => { const i = argv.indexOf(k); return i >= 0 ? +argv[i + 1] : dflt; };
const Y0 = argOf('--from', 1940);
const Y1 = argOf('--to', today.y);
const FULL = Y0 === 1940 && Y1 === today.y;
const BUILD_ISO = `${today.y}-${String(today.m).padStart(2, '0')}-${String(today.d).padStart(2, '0')}`;
const FIRST_PUBLISHED = '2026-09-05';   /* 생일첩을 연 날 — Article datePublished·약관 시행일 */
const CONTENT_DATE = '2026-10-15';      /* 페이지 내용(틀)을 마지막으로 고친 날 — 사이트맵 lastmod·Article dateModified. 글을 고칠 때만 바꾼다(매 빌드 날짜로 두면 구글이 lastmod 를 믿지 않는다) */

const WD = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const fmt = (y, m, d) => `${y}년 ${m}월 ${d}일`;
const num = (n) => n.toLocaleString('ko-KR');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dayUrl = (y, m, d) => `/${y}/${pad(m)}/${pad(d)}/`;
const monthUrl = (y, m) => `/${y}/${pad(m)}/`;
const yearUrl = (y) => `/${y}/`;
const mdUrl = (m, d) => `/md/${pad(m)}-${pad(d)}/`;

/* ---------- 달력 유틸 ---------- */
const dn = (y, m, d) => I.daysFromCivil(y, m, d);
const civ = (n) => I.civilFromDays(n);
const weekday = (y, m, d) => ((dn(y, m, d) + 4) % 7 + 7) % 7;
const isLeap = (y) => I.isLeap(y);
const dim = (y, m) => I.daysInMonth(y, m);
function addYears(y, m, d, n) {
  const yy = y + n;
  if (m === 2 && d === 29 && !isLeap(yy)) return { y: yy, m: 2, d: 28 };
  return { y: yy, m, d };
}
const addDays = (y, m, d, n) => civ(dn(y, m, d) + n);
const norm360 = (x) => ((x % 360) + 360) % 360;

function lunarOf(y, m, d) {
  if (!Lunar.setSolarDate(y, m, d)) return null;
  const l = Lunar.getLunarCalendar();
  return { y: l.year, m: l.month, d: l.day, leap: !!l.intercalation, son: l.day % 10 === 9 || l.day % 10 === 0 };
}
const lnyCache = {};
function lunarNewYear(y) {
  if (lnyCache[y]) return lnyCache[y];
  Lunar.setLunarDate(y, 1, 1, false);
  const s = Lunar.getSolarCalendar();
  return (lnyCache[y] = { y: s.year, m: s.month, d: s.day });
}
/* JD(UT) → KST 날짜·시각 */
function jdToKst(jd) {
  const tk = jd - I.JDN_EPOCH + 0.5 + 9 / 24;
  const n = Math.floor(tk);
  const c = civ(n);
  let hh = Math.floor((tk - n) * 24), mm = Math.round(((tk - n) * 24 - hh) * 60);
  if (mm === 60) { hh += 1; mm = 0; }
  return { y: c.y, m: c.m, d: c.d, hh, mm };
}
const midnightJd = (y, m, d) => dn(y, m, d) + I.JDN_EPOCH - 0.5 - 9 / 24;

/* 24절기 (황경 i*15°) */
const TERM_NAMES = ['춘분', '청명', '곡우', '입하', '소만', '망종', '하지', '소서', '대서', '입추', '처서', '백로', '추분', '한로', '상강', '입동', '소설', '대설', '동지', '소한', '대한', '입춘', '우수', '경칩'];
const TERM_APPROX = [[3, 20], [4, 5], [4, 20], [5, 5], [5, 21], [6, 6], [6, 21], [7, 7], [7, 23], [8, 7], [8, 23], [9, 8], [9, 23], [10, 8], [10, 23], [11, 7], [11, 22], [12, 7], [12, 22], [1, 5], [1, 20], [2, 4], [2, 19], [3, 5]];
const termCache = {};
function yearTerms(y) {
  if (termCache[y]) return termCache[y];
  const out = TERM_NAMES.map((name, i) => {
    /* 천문연 발표 시각이 있는 해(2026~2028)는 그 값, 없으면 엔진값(몇 분 이르다) */
    const p = publishedTime(y, i);
    if (p) return { i, name, jeol: i % 2 === 1, jd: midnightJd(y, p.m, p.d) + (p.hh * 60 + p.mm) / 1440, y, m: p.m, d: p.d, hh: p.hh, mm: p.mm };
    const approx = midnightJd(y, TERM_APPROX[i][0], TERM_APPROX[i][1]);
    const jd = I.findTermJd(i * 15, approx - 6, approx + 6);
    const k = jdToKst(jd);
    return { i, name, jeol: i % 2 === 1, jd, ...k };
  });
  return (termCache[y] = out);
}
const termsOn = (y, m, d) => yearTerms(y).filter((t) => t.m === m && t.d === d);
const ipchunCache = {};
function ipchunJd(y) { return ipchunCache[y] || (ipchunCache[y] = I.ipchunJd(y)); }   /* 사주 기둥 계산용 — 엔진값 그대로 */
const ipchunKst = (y) => publishedTime(y, 21) || jdToKst(ipchunJd(y));   /* 화면에 보여 줄 입춘 시각 */

/* ---------- 하루의 데이터 ---------- */
const ddiOfYear = (y) => DDI[((y - 4) % 12 + 12) % 12];
const stemOfYear = (y) => ((y - 4) % 10 + 10) % 10;
const colorDdi = (y) => STEM_COLOR_WORD[STEM_COLOR[stemOfYear(y)]] + ' ' + ddiOfYear(y).animal;
const colorDdiShort = (y) => colorDdi(y);
const yearGanji = (y) => M.ganjiName(stemOfYear(y), ((y - 4) % 12 + 12) % 12);

function dayData(y, m, d) {
  const dayP = M.dayPillarOf(y, m, d);
  const idx60 = I.dayPillarIndex(dn(y, m, d) + I.JDN_EPOCH);
  const offset = I.utcOffsetMinutes(y, m, d);
  const jdUt = dn(y, m, d) + I.JDN_EPOCH - 0.5 + (720 - offset) / 1440;   /* 정오 기준 */
  const effYear = jdUt < ipchunJd(y) ? y - 1 : y;
  const yearP = { stem: stemOfYear(effYear), branch: ((effYear - 4) % 12 + 12) % 12 };
  const lambda = I.solarLongitude(jdUt);
  const monthIdx = Math.floor(norm360(lambda - 315) / 30);
  const inStem = ((yearP.stem % 5) * 2 + 2) % 10;
  const monthP = { stem: (inStem + monthIdx) % 10, branch: (2 + monthIdx) % 12 };
  const lun = lunarOf(y, m, d);
  const ddiYear = lun ? lun.y : y;
  return {
    y, m, d, w: weekday(y, m, d), lun, idx60, ilju: ILJU[idx60],
    dayP, yearP, monthP, effYear,
    dayG: M.ganjiName(dayP.stem, dayP.branch), yearG: M.ganjiName(yearP.stem, yearP.branch), monthG: M.ganjiName(monthP.stem, monthP.branch),
    ddi: ddiOfYear(ddiYear), ddiYear, sajuDdi: ddiOfYear(effYear),
    zodiac: zodiacOf(m, d), stone: BIRTHSTONE[m], terms: termsOn(y, m, d),
    ch: C.of(M.STEMS[dayP.stem].han), stem: M.STEMS[dayP.stem], branch: M.BRANCHES[dayP.branch]
  };
}

function ages(y, m, d) {
  const before = today.m < m || (today.m === m && today.d < d);
  const man = today.y - y - (before ? 1 : 0);
  const days = dn(today.y, today.m, today.d) - dn(y, m, d);
  let nb = addYears(y, m, d, today.y - y);
  if (dn(nb.y, nb.m, nb.d) < dn(today.y, today.m, today.d)) nb = addYears(y, m, d, today.y - y + 1);
  const dday = dn(nb.y, nb.m, nb.d) - dn(today.y, today.m, today.d);
  return { man, yeon: today.y - y, se: today.y - y + 1, days, weeks: Math.floor(days / 7), nb, dday };
}
const school = schoolOf;   /* 빠른 생일(2002년생까지 1~2월생) 포함 — data/school.mjs */

/* ---------- 셸 ---------- */
const GA = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-JCDJSNZX4J"></script>
<script>if(location.hostname.indexOf('localhost')<0&&location.hostname.indexOf('127.0.0.1')<0&&location.protocol!=='file:'&&!navigator.webdriver&&!/bot|crawl|spider|slurp|yeti|daumoa|bingpreview|headless|lighthouse|scrap|facebookexternalhit|compatible;|mediapartners|adsbot/i.test(navigator.userAgent)){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-JCDJSNZX4J');}</script>`;
const TAROT = 'https://tarot.sajucheop.com';
const BRAND_SVG = `<svg width="26" height="26" viewBox="0 0 30 30" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="27" rx="5" fill="#B8382D"/><text x="15" y="13.5" text-anchor="middle" font-family="'Noto Serif KR',serif" font-size="10" font-weight="600" fill="#F6F1E8">生</text><text x="15" y="25" text-anchor="middle" font-family="'Noto Serif KR',serif" font-size="10" font-weight="600" fill="#F6F1E8">日</text></svg>`;

/* 2026-11-16 쿠팡 다이나믹 배너 '고객 관심 기반 추천'(파트너스 배너 1019568, subId saengil) — 본문 끝·바닥글 위에 한 번.
 * 보는 사람이 쿠팡에서 본 상품을 띄운다. 폭은 화면에 맞춰 최대 680px, 대가성 문구 함께. 소개·약관·개인정보에는 넣지 않는다 */
/* 광고 차례(2026-12-26) — 한 번 들어올 때 쿠팡과 네이버 쇼핑 중 하나만 보인다(반반). 네이버 차례에는 쿠팡을 아예 불러오지 않고, 네이버 상품을 못 그리면 쿠팡으로 돌아간다.
 * 그리는 쪽은 사주첩 /js/nshop.js. 확인할 때는 주소 뒤에 ?ad=n(네이버) · ?ad=c(쿠팡) */
const AD_TURN = '<script>(function(w,d){var later=[],wait=[],turn=/[?&]ad=([nc])/.exec(location.search);w.__adN=turn?turn[1]===\'n\':Math.random()<.5;w.__cpLater=function(f){later.push(f)};w.__cpRun=function(){w.__adN=false;while(later.length)later.shift()()};function g(cb){if(w.PartnersCoupang)return cb();wait.push(cb);if(wait.length>1)return;var s=d.createElement(\'script\');s.src=\'https://ads-partners.coupang.com/g.js\';s.onload=function(){while(wait.length)wait.shift()()};d.head.appendChild(s)}w.__cpSlot=function(sub){var slot=d.currentScript.parentNode,box=slot.parentNode;function go(){box.style.display=\'\';g(function(){new w.PartnersCoupang.G({id:1019568,trackingCode:"AF3659962",subId:sub,template:"carousel",width:String(Math.min(680,Math.max(280,slot.clientWidth||680))),height:"200",container:slot})})}if(w.__adN){box.style.display=\'none\';later.push(go)}else go()}})(window,document)</script>';
const DYN_BANNER = `<aside class="cp-dyn"><p class="cp-h">쿠팡 추천 상품</p><div class="cp-dyn-slot"><script>__cpSlot("saengilcheop")</script></div><p class="cp-note">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p></aside>`;

/* 2026-11-25 쿠팡 다이나믹 배너를 본문 중간으로 — 휴대폰에서 맨 아래까지 내려오는 사람이 적다(사용자 요청).
 * 본문 30% 뒤에서 처음 시작하는 구역·소제목 바로 앞에 넣는다. 그런 자리가 없으면 null — 그때는 맨 아래에 둔다 */
function midInsert(body, html) {
  // 2026-11-25 애드센스 자동 광고처럼 글 사이사이에 — 구역(<section, 없으면 <h2) 사이 1/3·2/3 지점 두 곳(구역이 5개 미만이면 가운데 한 곳).
  // 맨 아래 배너는 shell 이 따로 붙인다
  const s = String(body || '');
  for (const re of [/<section\b/g, /<h2\b/g]) {
    const at = [...s.matchAll(re)].map((m) => m.index);
    if (at.length < 2) continue;
    const picks = at.length >= 5
      ? [...new Set([Math.max(1, Math.round(at.length / 3)), Math.round((at.length * 2) / 3)])]
      : [Math.max(1, Math.floor(at.length * 0.4))];
    let out = s;
    for (const k of picks.sort((a, b) => b - a)) {        // 뒤에서부터 넣어야 앞 자리가 안 밀린다
      const i = at[Math.min(k, at.length - 1)];
      out = out.slice(0, i) + '\n' + html + '\n' + out.slice(i);
    }
    return out;
  }
  return null;
}

const _rq = createRequire(import.meta.url), LIFE = _rq('../src/js/number.js'), GENS = _rq('../src/js/ages.js').GENS;
/* 쪽을 만드는 모듈이 있을 때만 잇는다 */
function haveTool(u) { const f = { '/gap/': 'gap', '/age/law/': 'ages', '/age/names/': 'ages', '/generation/': 'ages', '/stone/': 'moon', '/moon/': 'moon', '/number/': 'number', '/today/': 'today', '/week/': 'today', '/memorial/': 'memorial', '/message/': 'message' }[u]; return !f || fs.existsSync(path.join(ROOT_DIR, 'tools', f + '.mjs')); }
function shell(o) {
  const ld = o.jsonld ? `<script type="application/ld+json">${JSON.stringify(o.jsonld)}</script>` : '';
  const _dyn = o.noDyn || /^\/(about|contact|terms|privacy)\//.test(o.url || '') ? '' : DYN_BANNER;
  const _mid = _dyn && !String(o.body || '').includes('cp-inline') ? midInsert(o.body, _dyn) : null;
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
${o.preHead ? o.preHead + '\n' : ''}${GA}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="max-image-preview:large">${o.noindex ? '\n<meta name="googlebot" content="noindex, follow">' : ''}
<link rel="alternate" type="application/rss+xml" title="새 글" href="/rss.xml">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${SITE}${o.url}">
<meta name="google-adsense-account" content="ca-pub-9924140539322407">
<meta name="naver-site-verification" content="d694fc750bd35dbccec97db01433f485281201a5">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="theme-color" content="#F6F1E8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<meta name="google-site-verification" content="50EAycnUsMXh9QFJPnt6HyF9vFgtOHGu0A8HO0EOp_U">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap"></noscript>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" media="(min-width: 768px)">
<link rel="stylesheet" href="/css/style.css">
${ld}
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${SITE}${o.url}">
${_dyn ? AD_TURN : ''}
</head>
<body>
<div class="app"${o.birth ? ` data-birth="${o.birth}"` : ''}>
<nav class="family-bar" aria-label="첩 시리즈">
  <a class="fb-item" href="${SAJU}/" title="사주첩 — 사주풀이"><i aria-hidden="true">四</i>사주첩</a>
  <a class="fb-item on" href="/" aria-current="page"><i aria-hidden="true">生</i>생일 사전</a>
  <a class="fb-item" href="https://dream.sajucheop.com/" title="꿈첩 — 상황별 꿈해몽"><i aria-hidden="true">夢</i>꿈해몽</a>
  <a class="fb-item" href="${TAROT}/" title="타로첩 — 타로 카드 78장 의미"><i aria-hidden="true">占</i>타로</a>
</nav>
<header class="hdr">
  <a class="brand" href="/">${BRAND_SVG}<span class="brand-name">생일첩</span></a>
  <nav class="nav"><a href="/age/">만나이</a><a href="/school/">학년</a><a href="/cal/${today.y}/">달력</a><a href="/ddi/">띠</a><a href="/zodiac/">별자리</a></nav>
</header>
${_mid ?? o.body}
${_dyn ? `<div data-nshop="${o.nshop || ''}" hidden></div>` : ''}
${_dyn}
${related(o.url, { today, F: AGE_F, sy: AGE_F, ALMANAC, have: haveTool })}
<footer class="foot2">
  <p class="flabel">찾아보기</p>
  <nav class="fgrid" aria-label="찾아보기"><a href="/age/">만 나이</a><a href="/school/">학년</a><a href="/cal/${today.y}/">달력</a><a href="/ddi/">띠</a><a href="/zodiac/">별자리</a><a href="/flower/">탄생화</a><a href="/md/">월일별 생일</a><a href="/lunar/">음력 생일</a><a href="/my/">생일 모음</a><a href="/cal/print/">달력 인쇄</a></nav>
  <div class="frow2"><nav><a href="/about/">소개</a><a href="/contact/">문의</a><a href="/terms/">이용약관</a><a href="/privacy/">개인정보</a></nav><span>© 생일첩 · <a href="${SAJU}/">사주첩</a> · <a href="https://dream.sajucheop.com/">꿈해몽</a> · <a href="${TAROT}/">타로</a> · <a href="https://bodyzip.com/">바디집</a> 자매 사이트</span></div>
  <p class="fnote">${o.footNote || '나이·기념일은 계산 결과이며, 띠·별자리·사주 풀이는 전통 명리학과 점성술 이론을 바탕으로 한 참고용 콘텐츠입니다.'}</p>
</footer>
</div>
${o.extraBody || ''}
<script src="/js/live.js" defer></script>
<script src="/js/my.js" defer></script>
<script src="/js/a2hs.js" data-a2hs data-name="생일첩" data-body="나이·학년·디데이, 가족 생일까지 한 번에 열어 보세요." data-after="#my-home,#bform,h1 + p,h1" data-need="saengil.my.v1" data-key="saengil.a2hs.v1" defer></script>
${_dyn ? '<script src="/js/cp-stick.js" data-sub="saengilcheop" defer></script><script src="https://sajucheop.com/js/nshop.js" defer></script>' : ''}
</body>
</html>
`;
}
const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE + it.url }))
});

const eul = (w) => ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를');   /* 받침에 맞는 조사 — 부귀를·정조를 */
const yeyo = (w) => ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '이에요' : '예요');
const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const urls = { pages: [], days: {}, keepPages: [], keepDays: [] };
/* 주소별 lastmod — 글을 고친 페이지만 여기에 날짜를 적는다(없으면 CONTENT_DATE). 2026-11-11: 날짜 계산기 4장을 새로 내고 만 나이·디데이·학년 계산기에 링크를 더함.
 * 2026-11-21(SEASON_DATE): 만 나이 계산기·학년 계산기와 학년 페이지(/school/{y}/, tools/school.mjs)·연도 페이지(/{y}/)에 두 해(2026·2027) 나이·학년을 더함 */
/* 2026-12-26: 만 나이 계산기에 '우리 가족 나이' 표와 한 해 나이표(#table)를 더함 */
const LASTMOD = { '/age/': '2026-12-26', '/dday/': '2026-12-26', '/school/': SEASON_DATE, '/ddi/': '2026-12-26' };
/* 나이를 함께 보여 줄 두 해 — 10월~12월은 올해와 내년, 1~9월은 올해와 내년이되 앞세우는 해는 올해. 10월부터 내년 나이를 찾는 철 */
const AGE_A = today.y, AGE_B = today.y + 1, AGE_F = today.m >= 10 ? AGE_B : AGE_A, AGE_O = AGE_F === AGE_A ? AGE_B : AGE_A;
const manOf = (y, Y) => agesInYear(y, Y).man;
/* 디자인·스크립트 주소에 내용 번호를 붙인다 — 앞에 있는 클라우드플레어가 옛 파일을 네 시간 붙들어 새 페이지가 깨져 보였다(2026-12-26) */
const LUNAR_JS = 'js/lunar.js';   /* src 가 아니라 engine 에서 복사한다. 스크립트(cal.js·my.js)가 나중에 불러오기도 해서 그 안의 주소에도 번호를 붙인다 */
const assetText = (f) => (f === LUNAR_JS ? fs.readFileSync(path.join(ROOT_DIR, 'engine', 'vendor-korean-lunar.js'), 'utf8')
  : fs.readFileSync(path.join(ROOT_DIR, 'src', f), 'utf8').replace(/'\/js\/lunar\.js'/g, () => `'/${LUNAR_JS}?v=${ver(LUNAR_JS)}'`));
const VER = {};
const ver = (f) => (VER[f] ??= createHash('md5').update(assetText(f)).digest('hex').slice(0, 8));
const stamp = (html) => html.replace(/(href|src)="\/((?:css|js)\/[\w.-]+\.(?:css|js))"/g, (m, k, f) => (f === LUNAR_JS || fs.existsSync(path.join(ROOT_DIR, 'src', f)) ? `${k}="/${f}?v=${ver(f)}"` : m));
/* 2027-01-02 애드센스 다시 신청하기 전 정리 — 숫자·날짜만 다른 쪽은 구글에서만 뺀다(네이버·빙은 그대로).
 * 월일별(/md/MM-DD/) 전부, 학년은 2002년생보다 위, 달력은 지난해~3년 뒤 밖 */
function googleHide(url) {
  if (/^\/md\/\d/.test(url) || /^\/\d{4}\/\d\d\//.test(url)) return true;   /* 월일·태어난 날·태어난 달 쪽 — 9월에 남겨 둔 323쪽도 그 뒤 구글 노출이 거의 없어 함께 숨긴다 */
  const c = url.match(/^\/cal\/(\d{4})\/\d\d\/$/); if (c) return +c[1] < today.y || +c[1] > today.y + 1;   /* 달마다 쪽은 올해·내년만 */
  const m = url.match(/^\/(school|cal)\/(\d{4})\/$/); if (!m) return false;
  return m[1] === 'school' ? +m[2] < 2002 : +m[2] < today.y - 1 || +m[2] > today.y + 3;
}
function write(url, html, kind) {
  if (googleHide(url) && !html.includes('<meta name="googlebot"')) html = html.replace('<meta name="robots" content="max-image-preview:large">', '$&\n<meta name="googlebot" content="noindex, follow">');
  const file = path.join(OUT, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, stamp(html));
  const g = !html.includes('<meta name="googlebot" content="noindex');   /* 구글 색인 대상인지 */
  if (kind === 'day') { const dec = url.slice(1, 4) + '0'; (urls.days[dec] = urls.days[dec] || []).push(url); if (g) urls.keepDays.push(url); }
  else { urls.pages.push(url); if (g) urls.keepPages.push(url); }
}

/* ---------- 날짜 페이지 ---------- */
/* 2026-12-26 첫 화면 여섯 칸(#bcard)과 '카드 만들기' — 그림은 js/bcard.js 가 이 칸에 적힌 글로 이 기기에서 그린다 */
const DDI_EMO = ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷'];
const GEM = [null, '#8E1F2F', '#8A5BB5', '#8FD0D8', '#DCE8EE', '#1F8A5B', '#EFE6D8', '#C2183C', '#9DB83A', '#2450A4', '#E8D9E6', '#E2A32B', '#2FA9A8'];
const gem = (m) => `<span class="gem" style="background:${GEM[m]}" aria-hidden="true"></span>`;
const zSpan = (z) => `${z.from[0]}.${z.from[1]} ~ ${z.to[0]}.${z.to[1]}`;
const dayActs = (more) => `<div class="b-acts"><button type="button" id="bcard-go">카드로 보내기</button>${more}</div>
<div id="bcard-out" class="card-out" hidden></div><script src="/js/bcard.js" defer></script>`;
const NEXT_BDAY = (nb) => `${fmt(nb.y, nb.m, nb.d)} (${WD[weekday(nb.y, nb.m, nb.d)].slice(0, 1)})`;
const el = (s) => `<span class="el-${s.el}">${s.el}</span>`;

function dayPage(x) {
  const { y, m, d } = x;
  const a = ages(y, m, d);
  const sc = school(y, m);
  const url = dayUrl(y, m, d);
  const wd = WD[x.w];
  const lunTxt = x.lun ? `${x.lun.y}년 ${x.lun.leap ? '윤' : ''}${x.lun.m}월 ${x.lun.d}일` : '-';
  const ilju = x.ilju;
  const ddiNote = x.ddi !== x.sajuDdi
    ? `<p class="note">설날(음력 1월 1일) 기준으로는 <b>${x.ddi.animal}</b>이지만, 사주(명리)에서는 입춘을 새해의 시작으로 보기 때문에 <b>${x.sajuDdi.animal}</b>(${x.yearG.kor}년)로 계산해요. 1~2월생에게 자주 생기는 차이예요.</p>`
    : '';
  const jeolNote = x.terms.filter((t) => t.jeol).map((t) => `<p class="note">이 날은 <b>${t.name}</b>(${pad(t.hh)}:${pad(t.mm)} KST) 절입일이에요. 사주에서는 이 시각을 기준으로 ${t.name === '입춘' ? '년주와 월주가' : '월주가'} 바뀌므로, 출생 시각에 따라 ${t.name === '입춘' ? '띠와 월주' : '월주'}가 달라질 수 있어요.`).join('');
  const chungi = x.terms.filter((t) => !t.jeol).map((t) => t.name);
  const mile = [
    ['100일', addDays(y, m, d, 99)], ['첫돌 (만 1세)', addYears(y, m, d, 1)], ['1,000일', addDays(y, m, d, 999)],
    ['10,000일', addDays(y, m, d, 9999)], ['20,000일', addDays(y, m, d, 19999)],
    ['성년 (만 19세)', addYears(y, m, d, 19)], ['서른 (만 30세)', addYears(y, m, d, 30)], ['마흔 (만 40세)', addYears(y, m, d, 40)],
    ['환갑 (만 60세)', addYears(y, m, d, 60)], ['칠순 (만 69세)', addYears(y, m, d, 69)], ['팔순 (만 79세)', addYears(y, m, d, 79)],
    [`국민연금 받는 날 (만 ${pensionAge(y)}세)`, addYears(y, m, d, pensionAge(y))]
  ];
  const mileRows = mile.map(([k, v]) => {
    const past = dn(v.y, v.m, v.d) <= dn(today.y, today.m, today.d);
    const link = past && v.y <= Y1 && v.y >= Y0 ? `<a href="${dayUrl(v.y, v.m, v.d)}">${fmt(v.y, v.m, v.d)}</a>` : fmt(v.y, v.m, v.d);   /* 오늘 이후 날짜 페이지는 없다 */
    const [nm, sub] = k.replace(')', '').split(' (');
    return `<tr${past ? ' class="past"' : ''}><td><b>${nm}</b>${sub ? `<small>${sub}</small>` : ''}</td><td>${link}<small>${WD[weekday(v.y, v.m, v.d)]}</small></td><td>${past ? '지남' : ''}</td></tr>`;
  }).join('\n');
  /* 2026-12-20 휴대폰 달력에 넣기 — 매년 생일·음력 생일(앞으로 10년)·다가오는 기념일을 .ics 로 (js/cal.js) */
  const futMile = mile.filter(([, v]) => dn(v.y, v.m, v.d) > dn(today.y, today.m, today.d)).map(([k, v]) => `${k}|${v.y}-${pad(v.m)}-${pad(v.d)}`).join(';');
  const calBox = `<div class="cal-add" data-b="${y}-${m}-${d}" data-lun="${x.lun ? x.lun.m + '-' + x.lun.d : ''}" data-mile="${futMile}" hidden>
<p class="cal-h">휴대폰 달력에 넣기 <small>파일로 받으면 하루 전 아침에 알려 줘요</small></p>
<label><input type="checkbox" name="solar" checked> 매년 생일 <span class="note">양력 ${m}월 ${d}일</span></label>
${x.lun ? `<label><input type="checkbox" name="lunar"> 음력 생일 <span class="note">음력 ${x.lun.m}월 ${x.lun.d}일 · 앞으로 10년</span></label>` : ''}
<label><input type="checkbox" name="mile" checked> 다가오는 기념일 <span class="note cal-mile-n"></span></label>
<input type="text" name="who" maxlength="20" placeholder="누구 생일인가요? (선택) 예: 엄마" aria-label="누구 생일인지">
<div class="cal-btns"><button type="button" class="cal-ics">달력 파일 받기</button><a class="cal-g" href="https://calendar.google.com/" target="_blank" rel="noopener">구글 캘린더</a></div>
<p class="cal-msg note" aria-live="polite"></p>
<p class="note">아이폰·삼성 캘린더는 받은 파일을 열면 추가돼요. 구글 캘린더 버튼은 양력 생일만 넣어요. 이 기기에서 바로 만들고 서버로 보내지 않아요.</p>
</div><script src="/js/cal.js" defer></script>`;
  const sameDay = [];
  for (let yy = y - 6; yy <= y + 6; yy++) {
    if (yy < Y0 || yy > Y1 || (m === 2 && d === 29 && !isLeap(yy))) continue;
    const g = M.ganjiName(...Object.values(M.dayPillarOf(yy, m, d)));
    /* 오늘 이후 날짜 페이지는 아직 없다(주간 빌드) — 링크 없이 흐리게 두어 404로 가지 않게 */
    const href = dn(yy, m, d) <= dn(today.y, today.m, today.d) ? ` href="${dayUrl(yy, m, d)}"` : ' class="off" style="opacity:.45"';
    sameDay.push(`<a${href}${yy === y ? ' class="cur"' : ''}><b>${yy}</b><small>${WD[weekday(yy, m, d)].slice(0, 1)} · ${g.kor}일</small></a>`);
  }
  const pv = addDays(y, m, d, -1), nx = addDays(y, m, d, 1);
  const pvOk = pv.y >= Y0, nxOk = nx.y <= Y1 && dn(nx.y, nx.m, nx.d) <= dn(today.y, today.m, today.d);
  const sajuDay = (y >= today.y && y <= today.y + 1) ? `<a href="${SAJU}/day/${iso(y, m, d)}/">이 날의 일진 보기(사주첩)</a> · ` : '';
  const seasonName = ['봄', '봄', '봄', '여름', '여름', '여름', '가을', '가을', '가을', '겨울', '겨울', '겨울'][x.monthP.branch >= 2 ? x.monthP.branch - 2 : x.monthP.branch + 10];

  const gen = (GENS.find((g) => y >= g.a && y <= (g.b || 9999)) || {}).n;
  const title = `${y}년 ${m}월 ${d}일생 — ${x.zodiac.kor}·${x.ddi.animal}, 나이·음력 생일·일주 (${wd.slice(0, 1)}요일)`;
  const desc = `${fmt(y, m, d)}(${wd}) 태어난 사람은 ${today.y}년 기준 만 ${a.man}세. ${x.ddi.animal}, ${x.zodiac.kor}, 음력 ${lunTxt}, ${x.yearG.kor}년 ${x.monthG.kor}월 ${ilju.kor}일. 환갑·칠순 날짜와 학번, 사주 일주 풀이까지.`;

  const body = `
<div class="overline"><a href="${yearUrl(y)}">${y}년생</a> · <a href="${monthUrl(y, m)}">${m}월</a> · <a href="${mdUrl(m, d)}">${m}월 ${d}일생</a></div>
<h1>${fmt(y, m, d)}생 — 만 <span data-live="man">${a.man}</span>세, ${x.ddi.animal}, ${x.zodiac.kor}</h1>
<div class="facts b6" id="bcard" data-t="${fmt(y, m, d)}생">
  <div class="fact"><small>태어난 요일</small><b>${wd}</b><i><a href="/weekday/">요일별 성격</a></i></div>
  <div class="fact"><small>음력 생일</small><b>${x.lun ? `${x.lun.leap ? '윤' : ''}${x.lun.m}월 ${x.lun.d}일` : '-'}</b><i>${x.lun ? `음력 ${x.lun.y}년${x.lun.son ? ' · 손없는 날' : ''}` : ''}</i></div>
  <div class="fact"><small>띠</small><b>${DDI_EMO[x.ddi.idx]} ${x.ddi.animal}</b><i>${x.ddi !== x.sajuDdi ? `사주로는 ${x.sajuDdi.animal}` : `${colorDdi(x.ddiYear)}(${yearGanji(x.ddiYear).kor}년)`}</i></div>
  <div class="fact"><small>별자리</small><b>${x.zodiac.sym} ${x.zodiac.kor}</b><i>${zSpan(x.zodiac)}</i></div>
  <div class="fact"><small>탄생석</small><b>${gem(m)}${x.stone.name}</b><i>${x.stone.meaning}</i></div>
  <div class="fact"><small>일주</small><b>${ilju.kor}일주</b><i>${x.yearG.kor}년 ${x.monthG.kor}월 ${x.dayG.kor}일</i></div>
  <div class="fact"><small>탄생화</small><b>${flowerOf(m, d).name}</b><i>${flowerOf(m, d).mean}</i></div>
  <div class="fact"><small>탄생수</small><b>${LIFE.calc(y, m, d).n}</b><i>생일 숫자를 모두 더한 수</i></div>
</div>
${dayActs(`<a class="my-addlink" href="/my/#add=${iso(y, m, d)}">생일 모음에 넣기</a>`)}
<p class="lead"><span data-live="today">${fmt(today.y, today.m, today.d)}</span> 기준 만 <span data-live="man">${a.man}</span>세, 태어난 지 <strong><span data-live="days">${num(a.days)}</span>일</strong> 지났어요.</p>

<section>
<h2>나이</h2>
<div class="facts">
  <div class="fact hi"><small>만 나이</small><b><span data-live="man">${a.man}</span>세</b><i>법적 나이 (2023.6.28~)</i></div>
  <div class="fact"><small>연나이</small><b><span data-live="yeon">${a.yeon}</span>세</b><i>올해 − 출생연도</i></div>
  <div class="fact"><small>세는나이</small><b><span data-live="se">${a.se}</span>세</b><i>한국식 나이</i></div>
  <div class="fact"><small>태어난 지</small><b><span data-live="days">${num(a.days)}</span>일</b><i><span data-live="weeks">${num(a.weeks)}</span>주</i></div>
  <div class="fact"><small>다음 생일</small><b><span data-live="dday">${a.dday === 0 ? '오늘!' : 'D-' + a.dday}</span></b><i><span data-live="nextb">${NEXT_BDAY(a.nb)}</span></i></div>
  ${gen ? `<div class="fact"><small>세대</small><b>${gen}</b><i><a href="/generation/">세대별 나이</a></i></div>` : `<div class="fact"><small>나이 이름</small><b><a href="/age/names/">환갑·고희</a></b><i>나이별 이름</i></div>`}
</div>
<p class="note">나이는 오늘 날짜로 셈해요. <a href="/gap/">누구와 몇 살 차이?</a> · <a href="/age/law/">몇 살부터 되나</a></p>
</section>

<section>
<h2>기념일 날짜</h2>
<div class="tw"><table class="jc-t">
<thead><tr><th>기념일</th><th>날짜</th><th></th></tr></thead>
<tbody>
${mileRows}
</tbody></table></div>
<p class="note">100일과 1,000일은 태어난 날을 1일로 세요.</p>
${calBox}
</section>

<section>
<h2>학교와 학번</h2>
<ul>
  <li><strong>초등학교 입학</strong>: ${entryText(sc.elem)}${sc.early ? ` (1~${earlyLastMonth(y)}월생 빠른 입학 기준)` : ''}</li>
  <li><strong>고등학교 졸업</strong>: ${sc.hsGrad}년 2월</li>
  <li><strong>대학 입학 (재수 없이)</strong>: ${sc.univ}년, <strong>${sc.hakbun}학번</strong></li>
  <li><strong>성년</strong>: ${addYears(y, m, d, 19).y}년 ${m}월 ${d}일 (만 19세)</li>
</ul>
<p class="note">${sc.early ? `${y}년 1~${earlyLastMonth(y)}월생은 이른바 '빠른 ${pad(y % 100)}'에 해당해 제도상 ${y - 1}년생과 같은 학년으로 입학했어요. 실제 입학 연도는 취학 유예·조기 입학 여부에 따라 다를 수 있어요.` : (y >= 2003 && m <= 2 ? '2003년생부터는 1~2월생도 같은 해 출생자와 함께 입학해요(빠른 생일 제도 폐지).' : '취학 유예·조기 입학·재수 여부에 따라 실제와 다를 수 있어요.')}${y >= SCHOOL_Y0 ? ` <a href="${schoolUrl(y)}">${y}년생 지금 몇 학년? 입학·졸업 연도표</a>` : ''}</p>
</section>

<section>
<h2>띠와 별자리</h2>
<h3>${colorDdi(x.ddiYear)} (${yearGanji(x.ddiYear).kor}년)</h3>
<p>${x.ddi.trait}</p>
${ddiNote}
<p class="note">${x.ddiYear}년의 설날은 ${(() => { const l = lunarNewYear(x.ddiYear); return fmt(l.y, l.m, l.d); })()}이에요. <a href="/ddi/${x.ddi.slug}/">${x.ddi.animal} 해와 나이 전체 보기</a></p>
<h3>${x.zodiac.sym} ${x.zodiac.kor} (${x.zodiac.from[0]}월 ${x.zodiac.from[1]}일 ~ ${x.zodiac.to[0]}월 ${x.zodiac.to[1]}일)</h3>
<p>${x.zodiac.trait}</p>
<p class="note">${m}월의 탄생석은 <strong>${x.stone.name}</strong>(${x.stone.en}), 뜻은 ${x.stone.meaning}${yeyo(x.stone.meaning)}. 탄생화는 <a href="/flower/${m}/#d${d}">${flowerOf(m, d).name}</a>, 꽃말은 ‘${flowerOf(m, d).mean}’${yeyo(flowerOf(m, d).mean)}. <a href="/zodiac/${x.zodiac.slug}/">${x.zodiac.kor} 더 보기</a> · <a href="${mdUrl(m, d)}">${m}월 ${d}일생 연도별 보기</a></p>
</section>

<section>
<h2>사주로 본 ${fmt(y, m, d)}</h2>
<div class="chips"><span>년주 <b>${x.yearG.kor} ${x.yearG.han}</b></span><span>월주 <b>${x.monthG.kor} ${x.monthG.han}</b></span><span>일주 <b>${x.dayG.kor} ${x.dayG.han}</b></span><span>일간 <b>${x.stem.kor}${el(x.stem)}</b></span><span>${seasonName}에 태어남</span></div>
${jeolNote}
<h3>일간 ${x.stem.kor}(${x.stem.han}) — ${x.ch.name}</h3>
<p><strong>${x.ch.metaphor}.</strong> ${STEM_EASY[x.stem.kor]}</p>
<p class="note">키워드: ${x.ch.keywords.join(' · ')}</p>
<h3>${ilju.kor}일주(${ilju.han}) — ${ilju.alias}</h3>
<p>${EASY[ilju.kor]}</p>
<p>${UN_EASY[ilju.un]}</p>
<p>${SPOUSE_EASY[M.branchSipseong(x.dayP.stem, x.dayP.branch)]}</p>
<p class="callout">일주는 태어난 날로 정해져서 시간을 몰라도 볼 수 있어요. 시주와 대운까지 보려면 태어난 시각이 있어야 해요. <a href="${SAJU}/ilju/${ilju.slug}/">${ilju.kor}일주 풀이 전문</a> · <a href="${SAJU}/2027/ilju/${ilju.slug}/"><b>${ilju.kor}일주 2027년 운세</b></a> · <a href="${SAJU}/">사주첩에서 내 사주 보기</a></p>
<div class="saju-go2"><p class="sg-h">이 생일로 내 사주 풀이 보기 <small>사주첩 · 생일이 채워진 채로 바로 열려요</small></p><div class="sg-btns"><a href="${SAJU}/#go=result&amp;b=${y}${pad(m)}${pad(d)}&amp;c=s&amp;g=F&amp;from=saengil" data-sg="result-F">여성</a><a href="${SAJU}/#go=result&amp;b=${y}${pad(m)}${pad(d)}&amp;c=s&amp;g=M&amp;from=saengil" data-sg="result-M">남성</a></div><p class="sg-sub">태어난 시간은 사주첩에서 더 넣을 수 있어요. · <a href="${SAJU}/#go=today&amp;b=${y}${pad(m)}${pad(d)}&amp;c=s&amp;from=saengil" data-sg="today">오늘 운세만 보기</a></p></div>
${chungi.length ? `<p class="note">이 날은 절기 <b>${chungi.join(', ')}</b>${yeyo(chungi.join(', '))}.</p>` : ''}
${x.lun && x.lun.son ? '<p class="note">음력 ' + x.lun.d + '일, 이사·개업 같은 큰일을 하기 좋다고 여기는 손없는 날에 태어났어요.</p>' : ''}
</section>

<section>
<h2>같은 ${m}월 ${d}일, 다른 해</h2>
<div class="grid">
${sameDay.join('\n')}
</div>
<p class="note"><a href="${mdUrl(m, d)}">${m}월 ${d}일생 ${Y0}~${Y1}년 전체 표</a></p>
</section>

<section>
<h2>자주 묻는 질문</h2>
<h3>${y}년 ${m}월 ${d}일생은 올해 몇 살인가요?</h3>
<p><span data-live="year">${today.y}</span>년 기준 만 <span data-live="man">${a.man}</span>세예요. 연나이로는 <span data-live="yeon">${a.yeon}</span>세, 세는나이로는 <span data-live="se">${a.se}</span>세예요. 2023년 6월 28일부터 법적·행정적 나이는 만 나이로 통일됐어요.</p>
<h3>${y}년 ${m}월 ${d}일은 무슨 요일이었나요?</h3>
<p>${wd}이에요. 다음 생일인 <span data-live="nextb">${NEXT_BDAY(a.nb)}</span>까지 <span data-live="ddays">${a.dday === 0 ? "오늘" : a.dday + "일"}</span> 남았어요.</p>
<h3>${y}년 ${m}월 ${d}일생의 음력 생일과 띠는?</h3>
<p>음력 ${lunTxt}이고, ${x.ddi === x.sajuDdi ? `${colorDdi(x.ddiYear)}예요.` : `설날 기준으로는 ${x.ddi.animal}, 사주 기준(입춘)으로는 ${x.sajuDdi.animal}예요.`} 별자리는 ${x.zodiac.kor}, 사주의 일주는 ${ilju.kor}일주(${ilju.han})예요.</p>
</section>

<p class="pn">${pvOk ? `<a href="${dayUrl(pv.y, pv.m, pv.d)}">← ${fmt(pv.y, pv.m, pv.d)}</a>` : '<span></span>'}${nxOk ? `<a href="${dayUrl(nx.y, nx.m, nx.d)}">${fmt(nx.y, nx.m, nx.d)} →</a>` : '<span></span>'}</p>
<p class="note">${sajuDay}<a href="${monthUrl(y, m)}">${y}년 ${m}월 달력</a> · <a href="${yearUrl(y)}">${y}년생</a> · <a href="/">다른 생일 찾기</a></p>
`;
  write(url, shell({
    url, title, desc, body, birth: iso(y, m, d), noindex: !KEEP_DAYS.has(url),
    jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: `${y}년생`, url: yearUrl(y) }, { name: `${y}년 ${m}월`, url: monthUrl(y, m) }, { name: `${m}월 ${d}일`, url }]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, datePublished: FIRST_PUBLISHED, dateModified: CONTENT_DATE, inLanguage: 'ko', author: { '@type': 'Organization', name: '생일첩' }, publisher: { '@type': 'Organization', name: '생일첩' }, mainEntityOfPage: SITE + url }]
  }), 'day');
}

/* ---------- 월 페이지 ---------- */
function monthPage(y, m, days) {
  const url = monthUrl(y, m);
  const first = weekday(y, m, 1);
  const cells = [];
  for (let i = 0; i < first; i++) cells.push('<span></span>');
  for (const x of days) {
    const cls = [x.w === 0 ? 'sun' : x.w === 6 ? 'sat' : '', x.lun && x.lun.son ? 'son' : '', x.terms.some((t) => t.jeol) ? 'term' : ''].filter(Boolean).join(' ');
    cells.push(`<a href="${dayUrl(y, m, x.d)}" class="${cls}">${x.d}<small>${x.dayG.kor}</small><small>${x.lun ? (x.lun.leap ? '윤' : '') + x.lun.m + '.' + x.lun.d : ''}</small></a>`);
  }
  const zs = [...new Set(days.map((x) => x.zodiac.slug))].map((s) => ZODIAC.find((z) => z.slug === s));
  const terms = yearTerms(y).filter((t) => t.m === m).sort((a, b) => a.d - b.d);
  /* 올해 남은 달의 페이지는 아직 없다 — 흐리게만 */
  const months = Array.from({ length: 12 }, (_, i) => i + 1).map((mm) => y < today.y || mm <= today.m ? `<a href="${monthUrl(y, mm)}"${mm === m ? ' class="cur"' : ''}><b>${mm}월</b></a>` : `<a class="off" style="opacity:.45"><b>${mm}월</b></a>`).join('');
  const sons = days.filter((x) => x.lun && x.lun.son).map((x) => `<a href="${dayUrl(y, m, x.d)}">${x.d}일</a>`).join(', ');
  const lunFirst = days[0].lun, lunLast = days[days.length - 1].lun;
  const title = `${y}년 ${m}월 출생 달력 — 날짜별 일주·음력·요일 (${colorDdi(y)})`;
  const desc = `${y}년 ${m}월에 태어난 사람의 날짜별 요일, 음력 날짜, 사주 일주, 절기, 손없는 날. ${y}년생은 ${colorDdi(y)}, ${m}월 탄생석은 ${BIRTHSTONE[m].name}.`;
  const pvM = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 }, nxM = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
  const body = `
<div class="overline"><a href="${yearUrl(y)}">${y}년생</a> · ${m}월</div>
<h1>${y}년 ${m}월 출생 달력</h1>
<p class="lead">${y}년 ${m}월 1일은 ${WD[first]}에 시작해요. 음력으로는 ${lunFirst ? `${lunFirst.y}년 ${lunFirst.leap ? '윤' : ''}${lunFirst.m}월 ${lunFirst.d}일` : '-'}부터 ${lunLast ? `${lunLast.leap ? '윤' : ''}${lunLast.m}월 ${lunLast.d}일` : '-'}까지예요. 날짜를 눌러 보세요.</p>
<div class="chips"><span><b>${colorDdi(y)}</b></span><span>${zs.map((z) => z.sym + ' ' + z.kor).join(' / ')}</span><span>탄생석 <b>${BIRTHSTONE[m].name}</b></span></div>
<section>
<div class="cal">
${['일', '월', '화', '수', '목', '금', '토'].map((w, i) => `<span class="wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</span>`).join('')}
${cells.join('\n')}
</div>
<p class="note">숫자 아래는 그 날의 일주와 음력 날짜. 붉은 날짜는 절기(절입일), 테두리가 있는 날은 손없는 날이에요.</p>
</section>
<section>
<h2>${y}년 ${m}월의 절기</h2>
<ul>${terms.map((t) => `<li><strong>${t.name}</strong>: ${dn(y, m, t.d) <= dn(today.y, today.m, today.d) ? `<a href="${dayUrl(y, m, t.d)}">${m}월 ${t.d}일</a>` : `${m}월 ${t.d}일`} ${pad(t.hh)}:${pad(t.mm)}${t.jeol ? ' (절입: 이 시각부터 사주의 월주가 바뀌어요)' : ''}</li>`).join('')}</ul>
${sons ? `<p class="note">손없는 날: ${sons}</p>` : ''}
</section>
<section>
<h2>이 달의 별자리와 탄생석</h2>
${zs.map((z) => `<h3>${z.sym} ${z.kor} (${z.from[0]}월 ${z.from[1]}일 ~ ${z.to[0]}월 ${z.to[1]}일)</h3><p>${z.trait} <a href="/zodiac/${z.slug}/">더 보기</a></p>`).join('')}
<p><strong>${m}월의 탄생석</strong>은 ${BIRTHSTONE[m].name}(${BIRTHSTONE[m].en}), 뜻은 ${BIRTHSTONE[m].meaning}${yeyo(BIRTHSTONE[m].meaning)}.</p>
</section>
<section>
<h2>${y}년의 다른 달</h2>
<div class="grid g6">${months}</div>
</section>
<p class="pn">${pvM.y >= Y0 ? `<a href="${monthUrl(pvM.y, pvM.m)}">← ${pvM.y}년 ${pvM.m}월</a>` : '<span></span>'}${nxM.y <= Y1 && (nxM.y < today.y || nxM.m <= today.m) ? `<a href="${monthUrl(nxM.y, nxM.m)}">${nxM.y}년 ${nxM.m}월 →</a>` : '<span></span>'}</p>
`;
  write(url, shell({ url, title, desc, body, noindex: !KEEP_MONTHS.has(url), jsonld: crumbs([{ name: '생일첩', url: '/' }, { name: `${y}년생`, url: yearUrl(y) }, { name: `${m}월`, url }]) }));
}

/* ---------- 연도 페이지 ---------- */
function yearPage(y) {
  const url = yearUrl(y);
  const ddi = ddiOfYear(y), g = yearGanji(y), lny = lunarNewYear(y), ip = ipchunKst(y);
  const sc = school(y, 6), scE = school(y, 1);
  const sameDdi = [];
  for (let yy = y - 60; yy <= y + 60; yy += 12) if (yy >= Y0 && yy <= Y1) sameDdi.push(`<a href="${yearUrl(yy)}"${yy === y ? ' class="cur"' : ''}><b>${yy}</b><small>${colorDdiShort(yy)}</small></a>`);
  const months = Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => y < today.y || m <= today.m).map((m) => `<a href="${monthUrl(y, m)}"><b>${m}월</b><small>${BIRTHSTONE[m].name}</small></a>`).join('');
  /* 다음(또는 지금) 삼재 세 해 — 앞세우는 해부터 찾는다 */
  const sjAll = []; for (let v = AGE_F - 2; v <= AGE_F + 12; v++) { const q = samjaeOf(v); if (q.stage === '들삼재' && q.ddi.includes(ddi.idx)) sjAll.push(v); }
  const sj0 = sjAll.find((v) => v + 2 >= AGE_F), sjNow = sj0 <= AGE_F;
  const gen = (GENS.find((g) => y >= g.a && y <= (g.b || 9999)) || {}).n, p = `${y}년생`;
  const yq = [
    [`${p}은 무슨 띠인가요?`, `${colorDdi(y)}예요. 다만 ${y}년 1월 1일부터 설날 전날까지 태어났으면 앞 해의 ${ddiOfYear(y - 1).animal}예요. 그해 설날은 ${lny.m}월 ${lny.d}일이었어요.`],
    [`${p} 삼재는 언제인가요?`, `${sj0}년부터 ${sj0 + 2}년까지예요. ${sjNow ? `${AGE_F}년은 ${['들어오는 해(들삼재)', '머무는 해(눌삼재)', '나가는 해(날삼재)'][AGE_F - sj0]}예요.` : `${sj0}년이 들삼재, ${sj0 + 1}년이 눌삼재, ${sj0 + 2}년이 날삼재예요.`} 같은 띠는 삼재도 같아요.`],
    ...(gen ? [[`${p}은 어느 세대인가요?`, `${gen}예요.${/^밀레/.test(gen) ? ' Z세대와 묶어 MZ세대라고도 해요.' : gen === 'Z세대' ? ' 밀레니얼 세대와 묶어 MZ세대라고도 해요.' : ''} 나누는 해는 조사한 곳마다 조금씩 달라요.`]] : []),
    [`${p}과 띠동갑은 몇 년생인가요?`, `위로 ${y - 12}년생, 아래로 ${y + 12}년생이에요. 열두 살 차이예요.`]
  ];
  const aF = agesInYear(y, AGE_F), aO = agesInYear(y, AGE_O), aA = agesInYear(y, AGE_A), aB = agesInYear(y, AGE_B);
  const title = `${y}년생 몇 살? ${AGE_F}년 만 ${aF.man}세(${AGE_O}년 ${aO.man}세) — ${colorDdi(y)}(${g.kor}년), 학번·별자리`;
  const desc = `${y}년생은 ${g.kor}(${g.han})년 ${colorDdi(y)}. ${AGE_F}년 만 ${aF.man}세(연나이 ${aF.yeon}세, 세는나이 ${aF.se}세), ${AGE_O}년 만 ${aO.man}세, ${sc.hakbun}학번. 설날 ${lny.m}월 ${lny.d}일, 입춘 ${ip.m}월 ${ip.d}일. 월별 출생 달력과 날짜별 일주.`;
  const body = `
<div class="overline">생일첩 · 연도별</div>
<h1>${y}년생 — ${g.kor}년 ${colorDdi(y)}</h1>
<p class="lead">${y}년생은 올해(${AGE_A}년) <strong>만 ${aA.man}세</strong>, 내년에는 <strong>만 ${aB.man}세</strong>예요. ${g.kor}(${g.han})년 ${colorDdi(y)}이고, 재수 없이 대학에 ${sc.univ > today.y || (sc.univ === today.y && today.m < 3) ? '가면' : '갔다면'} <strong>${sc.hakbun}학번</strong>이에요.</p>
<div class="tw"><table class="age2"><thead><tr><th>${y}년생 나이</th><th>올해 (${AGE_A}년)</th><th>내년 (${AGE_B}년)</th></tr></thead><tbody>
<tr class="man"><td>만 나이 <small>생일 전</small></td><td>${aA.yeon > 0 ? `<b>${aA.manLo}세</b>` : '–'}</td><td>${aB.yeon > 0 ? `<b>${aB.manLo}세</b>` : '–'}</td></tr>
<tr class="man"><td>만 나이 <small>생일부터</small></td><td><b>${aA.manHi}세</b></td><td><b>${aB.manHi}세</b></td></tr>
<tr><td>연나이</td><td>${aA.yeon}세</td><td>${aB.yeon}세</td></tr>
<tr><td>세는나이</td><td>${aA.se}세</td><td>${aB.se}세</td></tr>
</tbody></table></div>
<p class="note">만 나이는 해가 바뀔 때가 아니라 생일에 한 살 올라가요.${isLeap(y) ? ' 2월 29일생은 평년이면 3월 1일부터 올라가요.' : ''} <a href="/age/">생일로 정확히 계산하기</a></p>
<div class="facts f3">
  <div class="fact"><small>띠</small><b>${ddi.animal}</b><i>${STEM_COLOR[stemOfYear(y)]}(${STEM_COLOR_WORD[STEM_COLOR[stemOfYear(y)]]}) ${ddi.han}</i></div>
  <div class="fact"><small>설날 · 입춘</small><b>${lny.m}월 ${lny.d}일</b><i>입춘 ${ip.m}월 ${ip.d}일 ${pad(ip.hh)}:${pad(ip.mm)}</i></div>
  <div class="fact"><small>학번</small><b>${sc.hakbun}학번</b><i>1~${earlyLastMonth(y)}월생 ${scE.early ? scE.hakbun + '학번' : '동일'}</i></div>
</div>
<section>
<h2>${y}년 몇 월생인가요?</h2>
<div class="grid g6">${months}</div>
<p class="note">달을 고르고 날짜를 누르면 그날 태어난 사람의 나이와 기념일, 별자리가 나와요.</p>
</section>
<section>
<h2>${y}년생의 나이와 기념일</h2>
<ul>
  <li><strong>초등학교 입학</strong>: ${entryText(sc.elem)}${scE.early ? ` (1~${earlyLastMonth(y)}월생은 ${scE.elem}년, 빠른 ${pad(y % 100)})` : ''}</li>
  <li><strong>고등학교 졸업</strong>: ${sc.hsGrad}년 2월</li>
${y >= SCHOOL_Y0 ? `  <li><strong>지금 몇 학년?</strong>: <a href="${schoolUrl(y)}">${y}년생 학년·입학·졸업 연도표와 성인이 되는 해</a></li>
` : ''}  <li><strong>성년(만 19세)</strong>: ${y + 19}년 생일</li>
  <li><strong>서른(만 30세)</strong>: ${y + 30}년 · <strong>마흔</strong>: ${y + 40}년 · <strong>쉰</strong>: ${y + 50}년</li>
  <li><strong>환갑(만 60세)</strong>: ${y + 60}년 생일 · <strong>칠순</strong>: ${y + 69}년 · <strong>팔순</strong>: ${y + 79}년${y + 89 >= today.y && y + 59 <= today.y + 1 ? ` · <a href="/card/?y=${y}&amp;k=${y + 60 >= today.y ? 'hwan' : y + 69 >= today.y ? 'chil' : y + 79 >= today.y ? 'pal' : 'gu'}">${y + 60 >= today.y ? '환갑' : y + 69 >= today.y ? '칠순' : y + 79 >= today.y ? '팔순' : '구순'} 축하 카드 만들기 →</a>` : ''}</li>
  <li><strong>국민연금 수급 개시</strong>: 만 ${pensionAge(y)}세, ${y + pensionAge(y)}년 생일부터</li>
</ul>
</section>
<section>
<h2>${colorDdi(y)}의 성격</h2>
<p>${ddi.trait}</p>
<p>${ddi.love}</p>
<p>${ddi.work}</p>
<p class="callout">띠는 보통 설날(음력 1월 1일, ${y}년은 ${lny.m}월 ${lny.d}일)을 기준으로 바뀌어요. ${y}년 1월 1일~${lny.m}월 ${lny.d - 1 > 0 ? lny.d - 1 + '일' : '설날 전날'}생은 설날 기준으로 ${ddiOfYear(y - 1).animal}이고, 사주(명리)에서는 입춘(${ip.m}월 ${ip.d}일 ${pad(ip.hh)}:${pad(ip.mm)}) 이후 출생부터 ${ddi.animal}로 봐요. <a href="/ddi/${ddi.slug}/">${ddi.animal} 해 전체 보기</a> · ${y >= 1945 && y <= 2010 ? `<a href="${SAJU}/2027/ddi/${ddi.slug}/${y}/"><b>${y}년생 ${ddi.animal} 2027년 운세</b></a>` : `<a href="${SAJU}/2027/ddi/${ddi.slug}/"><b>${ddi.animal} 2027년 운세</b></a>`}(사주첩)</p>
</section>
<section>
<h2>같은 ${ddi.animal} 해</h2>
<div class="grid">${sameDdi.join('')}</div>
</section>
<section>
<h2>자주 묻는 질문</h2>
${yq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n')}
<p class="note"><a href="/gap/">나이 차이</a> · <a href="/generation/">세대별 나이</a> · <a href="${SAJU}/samjae/">삼재 자세히</a>(사주첩)</p>
</section>
<p class="pn">${y - 1 >= Y0 ? `<a href="${yearUrl(y - 1)}">← ${y - 1}년생</a>` : '<span></span>'}${y + 1 <= Y1 ? `<a href="${yearUrl(y + 1)}">${y + 1}년생 →</a>` : '<span></span>'}</p>
`;
  LASTMOD[url] = '2026-12-28';   /* 해마다 다른 질문을 넣음 */
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: `${y}년생`, url }]), faqLd(yq)] }));
}

/* ---------- 월일 페이지 ---------- */
const XT = createRequire(import.meta.url)('../src/js/extra.js');
function mdPage(m, d, rows) {
  const url = mdUrl(m, d);
  LASTMOD[url] = '2026-12-28';   /* 탄생화를 더함 */
  const z = zodiacOf(m, d), st = BIRTHSTONE[m], fl = flowerOf(m, d), tr = XT.TREES[XT.tree(m, d)];
  const trs = rows.map((x) => `<tr><td><a href="${dayUrl(x.y, m, d)}">${x.y}년</a></td><td>${WD[x.w]}</td><td>${colorDdiShort(x.ddiYear)}</td><td><a href="${dayUrl(x.y, m, d)}">${x.dayG.kor}일주</a></td><td>${x.lun ? (x.lun.leap ? '윤' : '') + x.lun.m + '.' + x.lun.d : ''}</td></tr>`).join('\n');
  const pv = m === 1 && d === 1 ? { m: 12, d: 31 } : d === 1 ? { m: m - 1, d: dim(2000, m - 1) } : { m, d: d - 1 };
  const nx = m === 12 && d === 31 ? { m: 1, d: 1 } : d === dim(2000, m) ? { m: m + 1, d: 1 } : { m, d: d + 1 };
  const title = `${m}월 ${d}일 별자리는? ${z.kor} · 탄생석 ${st.name} · 탄생화 ${fl.name}`;
  const desc = `${m}월 ${d}일에 태어난 사람의 별자리는 ${z.kor}(${z.sym}, ${z.from[0]}월 ${z.from[1]}일~${z.to[0]}월 ${z.to[1]}일), 탄생석은 ${st.name}, 탄생화는 ${fl.name}(${fl.mean})${yeyo(fl.name)}. ${Y0}~${Y1}년 ${m}월 ${d}일의 요일·띠·사주 일주·음력을 한 표로, 연도를 누르면 나이와 기념일까지.`;
  const recent = rows.slice(-4).reverse().map((x) => `${x.y}년생은 ${ddiOfYear(x.ddiYear).animal}`).join(', ');
  const faq = [
    [`${m}월 ${d}일 별자리는 무엇인가요?`, `${z.kor}(${z.sym})예요. ${z.kor}는 ${z.from[0]}월 ${z.from[1]}일부터 ${z.to[0]}월 ${z.to[1]}일 사이에 태어난 사람의 별자리로, ${z.el}의 별자리예요.${(m === z.from[0] && d === z.from[1]) || (m === z.to[0] && d === z.to[1]) ? ' 별자리가 바뀌는 경계일이라 해마다 태양의 위치에 따라 하루 정도 차이가 날 수 있어요.' : ''}`],
    [`${m}월 ${d}일 탄생석은 무엇인가요?`, `${m}월의 탄생석 ${st.name}(${st.en})${yeyo(st.name)}. ${st.meaning}${eul(st.meaning)} 뜻해요.`],
    [`${m}월 ${d}일 탄생화와 꽃말은요?`, `우리나라에 널리 퍼진 목록으로는 ${fl.name}${yeyo(fl.name)}. 꽃말은 ‘${fl.mean}’이고요. 탄생화는 책마다 조금씩 달라요.`],
    [`${m}월 ${d}일생은 무슨 띠인가요?`, `띠는 태어난 해로 정해져서 ${m}월 ${d}일생이라도 해마다 달라요. ${recent}예요.${m <= 2 ? ' 1~2월생은 설날 전에 태어났으면 앞 해의 띠예요.' : ''} 표에서 태어난 해를 고르면 띠와 사주 일주가 나와요.`]
  ];
  const body = `
<div class="overline">생일첩 · 월일별</div>
<h1>${m}월 ${d}일 별자리는 ${z.sym} ${z.kor} — 탄생석 ${st.name}</h1>
<div class="facts f2" id="bcard" data-t="${m}월 ${d}일생">
  <div class="fact"><small>별자리</small><b>${z.sym} ${z.kor}</b><i>${zSpan(z)} · ${z.el}의 별자리</i></div>
  <div class="fact"><small>${m}월 탄생석</small><b>${gem(m)}${st.name}</b><i>${st.meaning}</i></div>
  <div class="fact"><small>탄생화</small><b>${flowerSvg(fl.name, 24).replace('<svg ', '<svg style="vertical-align:-5px;margin-right:6px" ')}${fl.name}</b><i>꽃말은 ‘${fl.mean}’</i></div>
  <div class="fact"><small>탄생목</small><b>${tr[0]}</b><i>뜻은 ‘${tr[1]}’</i></div>
</div>
<div class="form mdy" id="mdy"><label for="mdy-y">몇 년생인가요? <small>띠·요일·음력</small></label><select id="mdy-y"><option value="">태어난 해</option>${rows.slice().reverse().map((x) => `<option>${x.y}</option>`).join('')}</select>
<p id="mdy-out" class="mdy-out" aria-live="polite" hidden></p></div>
${dayActs(`<a href="#years">연도별 표 보기</a>`)}
<p class="note"><a href="/flower/${m}/#d${d}">${m}월 탄생화 모두 보기</a> · <a href="/tree/">탄생목 날짜표</a> · 탄생화는 나라와 책마다 달라요. 국립원예특작과학원 <a href="https://www.nihhs.go.kr/usr/persnal/Flower_today.do?mc=MN0000000089" target="_blank" rel="noopener">오늘의 꽃</a>도 함께 보세요.</p>
<section>
<h2>${z.kor}의 성격</h2>
<p>${z.trait} <a href="/zodiac/${z.slug}/">${z.kor} 더 보기</a></p>
</section>
<section id="years">
<h2>${m}월 ${d}일생 연도별 표 (${Y0}~${Y1})</h2>
<div class="tw"><table id="md-t"><thead><tr><th>연도</th><th>요일</th><th>띠</th><th>일주</th><th>음력</th></tr></thead><tbody>
${trs}
</tbody></table></div>
<p class="note">연도를 누르면 그날 태어난 사람의 나이와 기념일, 사주 풀이가 나와요.${m === 2 && d === 29 ? ' 2월 29일은 4년에 한 번 와요. 없는 해에는 2월 28일이나 3월 1일에 생일을 지내고, 만 나이는 3월 1일에 올라가요.' : ''}</p>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n')}
</section>
<p class="pn"><a href="${mdUrl(pv.m, pv.d)}">← ${pv.m}월 ${pv.d}일생</a><a href="${mdUrl(nx.m, nx.d)}">${nx.m}월 ${nx.d}일생 →</a></p>
`;
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '월일별', url: '/md/' }, { name: `${m}월 ${d}일`, url }]), faqLd(faq)] }));
}

/* ---------- 띠 페이지 ---------- */
/* 설날 [월, 일]과 입춘 날짜(2월 3~5일, 1900년부터 한 자리씩) — js/tools.js 가 설날 띠와 사주 띠가 다른 사람을 가린다(/age/·/ddi/) */
function lnyScript() {
  const lny = {}; let ipd = '';
  for (let y = 1900; y <= 2050; y++) { const l = lunarNewYear(y); lny[y] = [l.m, l.d]; ipd += ipchunKst(y).d; }
  return `<script>window.LNY=${JSON.stringify(lny)};window.IPD='${ipd}';</script>`;
}
/* 앞세우는 해(AGE_F)의 띠 — 10월부터는 내년. link 가 있으면 그 띠 페이지로 가는 칸 */
function ddiYearBox(link) {
  const x = ddiOfYear(AGE_F), l = lunarNewYear(AGE_F), ip = ipchunKst(AGE_F);
  const inner = `<small>${AGE_F}년 ${yearGanji(AGE_F).kor}년</small><b>${DDI_EMO[x.idx]} ${colorDdi(AGE_F)}</b><span>${l.m}월 ${l.d}일 설날부터 태어나면 ${x.animal}<br>사주로는 ${ip.m}월 ${ip.d}일 입춘(${pad(ip.hh)}:${pad(ip.mm)})부터</span>`;
  return link ? `<a class="ent" href="/ddi/${x.slug}/">${inner}<em>${x.animal} 나이·성격 보기 →</em></a>` : `<div class="ent">${inner}</div>`;
}
function ddiPage(ddi) {
  const url = `/ddi/${ddi.slug}/`;
  const years = [];
  for (let y = Y0; y <= Y1; y++) if (ddiOfYear(y) === ddi) years.push(y);
  if (!years.length) return;
  const front = ddiOfYear(AGE_F) === ddi;   /* 앞세우는 해가 이 띠의 해 */
  const all = front && !years.includes(AGE_F) ? years.concat(AGE_F) : years;
  const ageTd = (y, Y) => { const a = agesInYear(y, Y); return y > Y ? '<td>–</td>' : `<td><b>${y === Y ? '0' : a.man}세</b><small>세는나이 ${a.se}</small></td>`; };
  const rows = all.map((y) => { const l = lunarNewYear(y), ip = ipchunKst(y); return `<tr><td>${y <= Y1 ? `<a href="${yearUrl(y)}">${y}년</a>` : `<b>${y}년</b>`}<small>${yearGanji(y).kor}년 ${STEM_COLOR_WORD[STEM_COLOR[stemOfYear(y)]]} ${ddi.animal}</small></td>${ageTd(y, AGE_A)}${ageTd(y, AGE_B)}<td>설 ${l.m}.${l.d}<small>입춘 ${ip.m}.${ip.d}</small></td></tr>`; }).join('\n');
  const title = `${ddi.animal} 해와 나이 — ${all.join(', ')}년생`;
  const desc = `${ddi.animal}(${ddi.han}) 태어난 해 ${all.join(', ')}년. 각 해의 색띠(${all.slice(-3).map(colorDdiShort).join('·')}), ${AGE_A}·${AGE_B}년 나이, 설날과 입춘 날짜, ${ddi.animal}의 성격·연애·직업.`;
  const others = DDI.map((x) => `<a href="/ddi/${x.slug}/"${x === ddi ? ' class="cur"' : ''}><b>${x.kor}</b><small>${x.han}</small></a>`).join('');
  const body = `
<div class="overline"><a href="/ddi/">생일첩 · 12띠</a></div>
<h1>${ddi.animal} (${ddi.han}) — 태어난 해와 나이</h1>
${front ? ddiYearBox(false) + '\n' : ''}<div class="tw"><table class="age2 dt4"><thead><tr><th>태어난 해</th><th>${AGE_A}년 만 나이</th><th>${AGE_B}년 만 나이</th><th>띠 바뀌는 날</th></tr></thead><tbody>
${rows}
</tbody></table></div>
<p class="note">설날 전에 태어난 1~2월생은 앞 해의 띠예요. 사주에서는 설날 대신 입춘을 기준으로 봐요.</p>
<section>
<h2>${ddi.animal}의 성격</h2>
<p>${ddi.trait}</p>
<h3>연애</h3><p>${ddi.love}</p>
<h3>일</h3><p>${ddi.work}</p>
<p class="callout">같은 띠라도 태어난 날에 따라 성격이 많이 달라요. <a href="/">생일을 넣어</a> 내 일주도 보세요.<br><a href="${SAJU}/2027/ddi/${ddi.slug}/"><b>사주첩 2027년 ${ddi.animal} 운세</b></a> · <a href="${SAJU}/ddi-gunghap/">띠 궁합</a> · <a href="${SAJU}/samjae/">삼재 띠</a></p>
</section>
<section>
<h2>다른 띠</h2>
<div class="grid g6">${others}</div>
</section>
`;
  LASTMOD[url] = '2026-12-28';
  write(url, shell({ url, title, desc, body, jsonld: crumbs([{ name: '생일첩', url: '/' }, { name: '12띠', url: '/ddi/' }, { name: ddi.animal, url }]) }));
}

/* ---------- 별자리 페이지 ---------- */
function zodiacPage(z) {
  const url = `/zodiac/${z.slug}/`;
  const dates = [];
  let m = z.from[0], d = z.from[1];
  for (let i = 0; i < 40; i++) {
    dates.push(`<a href="${mdUrl(m, d)}"><b>${m}/${d}</b></a>`);
    if (m === z.to[0] && d === z.to[1]) break;
    d++; if (d > dim(2000, m)) { d = 1; m = m === 12 ? 1 : m + 1; }
  }
  const others = ZODIAC.map((x) => `<a href="/zodiac/${x.slug}/"${x === z ? ' class="cur"' : ''}><b>${x.sym}</b><small>${x.kor}</small></a>`).join('');
  const title = `${z.kor} 생일은 ${z.from[0]}월 ${z.from[1]}일 ~ ${z.to[0]}월 ${z.to[1]}일 — 성격·특징·탄생석·날짜별 생일`;
  const desc = `${z.kor}(${z.en}, ${z.sym}) 생일은 ${z.from[0]}월 ${z.from[1]}일부터 ${z.to[0]}월 ${z.to[1]}일까지예요. ${z.el}의 별자리인 ${z.kor}의 성격과 특징, 탄생석, 날짜별 생일 페이지까지.`;
  const faq = [
    [`${z.kor} 생일은 언제부터 언제까지인가요?`, `${z.from[0]}월 ${z.from[1]}일부터 ${z.to[0]}월 ${z.to[1]}일까지 태어난 사람이 ${z.kor}예요. 첫날과 마지막 날은 해마다 태양의 위치가 조금 달라 하루 정도 차이가 날 수 있어요.`],
    [`${z.kor}의 탄생석은 무엇인가요?`, `탄생석은 별자리가 아니라 태어난 달로 정해요. ${z.from[0]}월생은 ${BIRTHSTONE[z.from[0]].name}, ${z.to[0]}월생은 ${BIRTHSTONE[z.to[0]].name}${yeyo(BIRTHSTONE[z.to[0]].name)}.`],
    [`${z.kor}는 무슨 원소의 별자리인가요?`, `${z.el}의 별자리예요. ${z.trait.split(/(?<=[.다요])\s/)[0]}`]
  ];
  const body = `
<div class="overline"><a href="/zodiac/">생일첩 · 12별자리</a></div>
<h1>${z.sym} ${z.kor} — ${z.from[0]}월 ${z.from[1]}일 ~ ${z.to[0]}월 ${z.to[1]}일</h1>
${zChips(z.slug)}
<p class="lead">탄생석은 ${z.from[0]}월생 ${BIRTHSTONE[z.from[0]].name}, ${z.to[0]}월생 ${BIRTHSTONE[z.to[0]].name}.</p>
<section>
<h2>${z.kor}의 성격</h2>
<p>${z.trait}</p>
<p><a href="/">생년월일을 넣으면 띠와 일주까지 나와요</a></p>
</section>
${zMatchSection(z)}
<section>
<h2>${z.kor} 생일 날짜</h2>
<div class="grid g6">${dates.join('')}</div>
</section>
<section>
<h2>자주 묻는 질문</h2>
${faq.map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join('\n')}
</section>
<section>
<h2>다른 별자리</h2>
<div class="grid g6">${others}</div>
</section>
`;
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '생일첩', url: '/' }, { name: '12별자리', url: '/zodiac/' }, { name: z.kor, url }]), faqLd(faq)] }));
}

/* ---------- 인덱스·홈·정적 페이지 ---------- */
function indexPages() {
  const ddiList = DDI.map((x) => `<a href="/ddi/${x.slug}/"><b>${DDI_EMO[x.idx]} ${x.animal}</b><small>${x.han}</small></a>`).join('');
  const zList = ZODIAC.map((z) => `<a href="/zodiac/${z.slug}/"><b>${z.sym} ${z.kor}</b><small>${z.from[0]}/${z.from[1]}~${z.to[0]}/${z.to[1]}</small></a>`).join('');
  const fx = ddiOfYear(AGE_F), last = Math.max(Y1, AGE_F);
  const dyRows = DDI.map((x) => { const ys = []; for (let y = Y0; y <= last; y++) if (ddiOfYear(y) === x) ys.push(y <= Y1 ? `<a href="${yearUrl(y)}">${y}</a>` : `<b>${y}</b>`); return `<div class="dy${x === fx ? ' cur' : ''}"><a class="dy-n" href="/ddi/${x.slug}/"><span aria-hidden="true">${DDI_EMO[x.idx]}</span>${x.animal}</a><p>${ys.join('')}</p></div>`; }).join('\n');
  const DEN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Sheep', 'Monkey', 'Rooster', 'Dog', 'Pig'], BK = '자축인묘진사오미신유술해';
  const DQ = [['띠 순서는 어떻게 외우나요?', '“자축인묘 진사오미 신유술해”로 네 글자씩 끊어 외우면 쉬워요. 쥐, 소, 호랑이, 토끼, 용, 뱀, 말, 양, 원숭이, 닭, 개, 돼지 차례예요.'],
    ['왜 쥐가 맨 앞인가요?', '달리기 이야기가 가장 널리 알려져 있어요. 쥐가 소 등에 타고 가다가 결승점 앞에서 뛰어내려 1등을 했다는 이야기예요. 열두 글자는 원래 시간과 방향을 나타내던 것이고 동물은 나중에 짝지었다고 봐요.'],
    ['띠를 영어로는 어떻게 말하나요?', '“I was born in the Year of the Dragon.”처럼 말해요. 띠를 물을 때는 “What is your Chinese zodiac sign?”이라고 해요. 그냥 zodiac이라고 하면 별자리로 알아들어요.'],
    ['띠동갑은 몇 살 차이인가요?', '열두 살 차이예요. 스물네 살 차이도 같은 띠라서 두 바퀴 띠동갑이라고 해요.']];
  LASTMOD['/ddi/'] = '2026-12-28';
  write('/ddi/', shell({ url: '/ddi/', title: `띠 찾기 — 태어난 해별 12띠 표, ${AGE_F}년 ${yearGanji(AGE_F).kor}년은 ${colorDdi(AGE_F)}, 띠 순서`, desc: `태어난 해를 고르면 무슨 띠인지 바로 나와요. ${AGE_F}년은 ${yearGanji(AGE_F).kor}년 ${colorDdi(AGE_F)}. ${Y0}~${last}년 12띠 연도표와 설날·입춘 기준.`, body: `<div class="overline">생일첩</div><h1>띠 찾기 — 12띠 연도표</h1>
${ddiYearBox(true)}
<div class="form mdy" id="ddi-pick"><label for="ddi-y">태어난 해 <small>무슨 띠인지 보기</small></label><select id="ddi-y" data-max="${AGE_F}"><option value="">고르기</option></select>
<p id="ddi-out" class="mdy-out" aria-live="polite" hidden></p></div>
<section><h2>12띠</h2><div class="grid g3">${ddiList}</div></section>
<section><h2>띠별 태어난 해</h2>
${dyRows}
<p class="note">띠는 보통 설날에 바뀌어요. 1~2월생은 그해 설날 전에 태어났으면 앞 해의 띠예요. 사주에서는 입춘(2월 3~5일)을 기준으로 봐요.</p></section>
<section><h2>띠 순서와 영어 이름</h2>
<table class="jc-t jc-y"><thead><tr><th>순서</th><th>한자</th><th>영어</th></tr></thead><tbody>${DDI.map((x, i) => `<tr><td><b>${i + 1}. ${x.animal}</b></td><td>${BK[i]} ${x.han}</td><td>${DEN[i]}</td></tr>`).join('')}</tbody></table></section>
<section><h2>자주 묻는 질문</h2>${DQ.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</section>`, extraBody: lnyScript() + '<script src="/js/tools.js" defer></script>', jsonld: crumbs([{ name: '생일첩', url: '/' }, { name: '12띠', url: '/ddi/' }]) }));
  const mdList = Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<h3>${m}월</h3><div class="grid g6">${Array.from({ length: dim(2000, m) }, (_, j) => j + 1).map((d) => `<a href="${mdUrl(m, d)}">${d}일</a>`).join('')}</div>`).join('');
  write('/md/', shell({ url: '/md/', title: '월일별 생일 — 별자리·탄생석·연도별 일주', desc: '1월 1일부터 12월 31일까지 366개 생일의 별자리, 탄생석, 연도별 요일·띠·일주표.', body: `<div class="overline">생일첩</div><h1>월일별 생일</h1><p class="lead">태어난 해와 상관없이 월일로 보는 페이지예요. 별자리와 탄생석, 그리고 ${Y0}~${Y1}년 각 해의 요일·띠·일주를 한 표로 볼 수 있어요.</p><section>${mdList}</section>`, jsonld: crumbs([{ name: '생일첩', url: '/' }, { name: '월일별', url: '/md/' }]) }));
}

function homePage() {
  const decades = [];
  for (let d0 = Math.floor(Y0 / 10) * 10; d0 <= Y1; d0 += 10) {
    const ys = [];
    for (let y = d0; y < d0 + 10; y++) if (y >= Y0 && y <= Y1) ys.push(`<a href="${yearUrl(y)}"><b>${y}</b><small>${colorDdiShort(y)}</small></a>`);
    decades.push(`<h3>${d0}년대</h3><div class="grid g6">${ys.join('')}</div>`);
  }
  const todayMd = mdUrl(today.m, today.d);
  const { focus: sy, other: syO } = seasonYears(today);   /* 10월~2월은 다음 학년도를 앞세운다 (data/school.mjs) */
  const gradeChips = gradeList(sy - 7).map((x) => `<a href="${schoolUrl(sy - 7 - x.k)}"><b>${x.short}</b><small>${sy - 7 - x.k}년생</small></a>`).join('');
  const body = `
<p class="hero-over">생년월일 사전 · 生日帖</p>
<h1 class="hero-h1">생년월일 하나로<br>나이·띠·음력 생일까지</h1>
<p class="lead">생일을 고르면 나이와 띠, 별자리, 음력 생일, 환갑 날짜, 사주 일주가 한 장에 나와요.</p>
<form class="form" id="bform" data-base="/">
  <div class="row"><select name="y" data-min="${Y0}" data-max="${Y1}" aria-label="년"></select><select name="m" aria-label="월"></select><select name="d" aria-label="일"></select></div>
  <button type="submit">내 생일 페이지 열기</button>
</form>
<div id="my-home" class="my-home" hidden></div>
<p class="note">넣은 생일은 서버로 보내지 않아요. <a href="${todayMd}">오늘이 생일인 사람</a> · <a href="${dayUrl(today.y, today.m, today.d)}">오늘 태어난 아기</a></p>
${menu({ today, F: AGE_F, sy, ALMANAC, have: haveTool})}
<section>
<h2>${sy}학년도 학년별 출생연도</h2>
<div class="grid g6">${gradeChips}</div>
<p class="note">${sy}년 3월 ~ ${sy + 1}년 2월 기준(${syO}학년도는 한 해씩 ${syO < sy ? '아래' : '위'}). ${sy}년에 초등학교에 들어가는 아이는 ${sy - 7}년생이에요. <a href="/school/">출생연도별 ${sy}·${syO}학년도 학년·입학 연도 계산</a></p>
</section>
<section id="years">
<h2>연도별로 찾기</h2>
${decades.join('')}
</section>
<section>
<h2>띠로 찾기</h2>
<div class="grid g6">${DDI.map((x) => `<a href="/ddi/${x.slug}/"><b>${x.kor}</b><small>${x.han}</small></a>`).join('')}</div>
<p class="note"><a href="${SAJU}/2027/">2027 정미년 신년운세 — 띠별·출생연도별로 보기</a> (사주첩)</p>
</section>
<section>
<h2>별자리로 찾기</h2>
<div class="grid g4">${ZODIAC.map((z) => `<a href="/zodiac/${z.slug}/"><b>${z.sym} ${z.kor}</b><small>${z.from[0]}/${z.from[1]}~${z.to[0]}/${z.to[1]}</small></a>`).join('')}</div>
<p class="note"><a href="/md/">월일별 생일 전체 보기</a></p>
</section>
<section class="intro">
<p class="intro-label">생일첩 이야기</p>
<h2>나이 계산 기준</h2>
<ol class="steps">
<li><i aria-hidden="true">滿</i><div><b>만 나이</b><p>태어난 날을 0세로 시작해 생일이 지날 때마다 한 살씩 더해요. 2023년 6월 28일부터 법적·행정적 나이의 기준이에요.</p></div></li>
<li><i aria-hidden="true">年</i><div><b>연나이</b><p>올해에서 출생연도를 뺀 값이에요. 병역법·청소년보호법 등 일부 법령에서 써요.</p></div></li>
<li><i aria-hidden="true">歲</i><div><b>세는나이</b><p>태어난 해를 1살로 세고 새해마다 한 살씩 더하는 한국식 나이예요.</p></div></li>
<li><i aria-hidden="true">支</i><div><b>띠</b><p>관습적으로 설날(음력 1월 1일)에 바뀌고, 사주(명리학)에서는 입춘 시각을 새해의 시작으로 봐요. 1~2월생은 두 기준이 다를 수 있어 생일 페이지에 둘 다 표시해요.</p></div></li>
<li><i aria-hidden="true">曆</i><div><b>음력과 절기</b><p>음력 변환에는 한국천문연구원 음양력 자료를 따르는 라이브러리를 쓰고, 절기는 태양의 황경을 직접 계산해 판정해요.</p></div></li>
</ol>
</section>
`;
  write('/', shell({ url: '/', title: '생일첩 — 생년월일로 보는 나이·띠·별자리·음력·일주', desc: `생년월일을 넣으면 만 나이·연나이·세는나이, 띠와 별자리, 음력 생일, 태어난 요일, 환갑·칠순 날짜, 학번, 사주 일주 풀이까지. ${Y0}년부터 오늘까지 모든 날짜.`, body, jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: '생일첩', url: SITE + '/' } }));
}

function staticPages() {
  const doc = (url, title, desc, body) => write(url, shell({ url, title, desc, body: `<div class="overline">생일첩</div><h1>${title}</h1><section>${body}</section>` }));
  doc('/about/', '생일첩 소개', '생일첩은 생년월일 하나로 나이·띠·별자리·음력·사주 일주를 정리해 주는 사주첩의 자매 사이트입니다.', `
<p>생일첩(生日帖)은 <a href="${SAJU}/">사주첩</a>이 만든 자매 사이트입니다. 첩(帖)은 시첩·서첩처럼 글을 모아 묶던 책을 뜻하고, 생일첩은 ${Y0}년부터 오늘까지의 모든 날짜를 한 장씩 담습니다.</p>
<p>날짜마다 만 나이·연나이·세는나이, 태어난 요일, 음력 생일, 띠와 별자리, 100일·환갑·칠순 같은 기념일, 학번, 그리고 사주의 년주·월주·일주와 일주 풀이를 계산해 보여 줍니다. 계산은 사주첩의 만세력 엔진(절기 시각을 태양 황경으로 직접 판정)과 한국천문연구원 자료 기반의 음력 변환을 씁니다.</p>
<p>입력한 생년월일은 서버로 전송되지 않습니다. 모든 페이지는 미리 만들어진 정적 문서이고, 나이·D-day는 방문자의 브라우저에서 오늘 날짜로 다시 계산됩니다.</p>
<p>틀린 날짜나 궁금한 점은 <a href="/contact/">문의</a>로 알려 주세요.</p>`);
  doc('/contact/', '문의', '생일첩에서 틀린 날짜나 나이를 찾으셨나요? 인스타그램 메시지로 알려 주시면 확인하고 고칩니다.', `
<p>틀린 날짜나 나이, 안 열리는 화면을 알려 주시면 확인하고 고칩니다.</p>
<h3>보내는 곳</h3><p><a href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">인스타그램 @sajucheop</a> 메시지로 보내 주세요. 사주첩과 함께 쓰는 계정입니다.</p>
<h3>함께 적어 주세요</h3><p>보고 계신 쪽의 주소나 날짜, 화면에 나온 값, 맞다고 생각하시는 값을 적어 주시면 빨리 찾을 수 있습니다. 음력 날짜라면 윤달인지도 알려 주세요.</p>
<h3>나이나 학년이 다르게 나올 때</h3><p>만 나이는 생일이 지나야 한 살 늘어납니다. 학년은 3월에 바뀌고, 2002년생까지는 1~2월에 태어난 사람이 한 해 먼저 학교에 갔습니다. 그래도 다르면 알려 주세요.</p>
<p class="note">주민등록번호나 전화번호는 보내지 마세요.</p>`);
  doc('/terms/', '이용약관', '생일첩 이용약관.', `
<p>생일첩(이하 "사이트")은 생년월일을 바탕으로 나이·기념일·띠·별자리·음력·사주 정보를 계산해 제공하는 무료 정보 서비스입니다.</p>
<h3>1. 콘텐츠의 성격</h3><p>나이·요일·기념일·음력 날짜는 계산 결과입니다. 최대한 정확하게 계산하지만 법적 효력이 있는 증명 자료는 아닙니다. 입학·졸업 연도나 연금 수급 연령은 일반적인 제도를 기준으로 어림한 값이라 개인 사정에 따라 다를 수 있습니다. 띠·별자리·사주 풀이는 전통 명리학과 점성술 이론을 바탕으로 한 참고·오락용 콘텐츠이며, 중요한 결정의 근거로 삼지 마세요.</p>
<h3>2. 책임의 한계</h3><p>사이트는 콘텐츠를 이용하다 생긴 어떤 손해에도 책임지지 않습니다.</p>
<h3>3. 저작권</h3><p>사이트의 글과 디자인은 생일첩에 저작권이 있습니다. 출처를 밝힌 인용과 링크는 자유롭게 하실 수 있으나, 무단 복제·재배포는 금지합니다.</p>
<h3>4. 광고</h3><p>사이트는 쿠팡 파트너스 같은 제휴 광고와 Google AdSense 광고를 실을 수 있고, 그 수익으로 운영합니다.</p>
<p class="note">시행일: ${FIRST_PUBLISHED}</p>`);
  doc('/privacy/', '개인정보처리방침', '생일첩 개인정보처리방침.', `
<p>생일첩은 방문자의 개인정보를 소중히 다룹니다.</p>
<h3>1. 수집하는 정보</h3><p>사이트는 회원가입을 받지 않으며, 이름·연락처 등 개인정보를 직접 수집하지 않습니다. 생년월일 검색은 브라우저 안에서 주소 이동으로만 처리되며 서버에 저장되지 않습니다.</p>
<h3>2. 쿠키와 제3자 서비스</h3><p>사이트는 방문 통계를 위해 Google Analytics를, 광고 게재를 위해 Google AdSense를 쓸 수 있습니다. Google을 비롯한 광고 회사는 쿠키를 이용해 이 사이트나 다른 사이트에 방문한 기록을 바탕으로 광고를 보여 줄 수 있습니다. 맞춤 광고는 <a href="https://adssettings.google.com" rel="noopener">Google 광고 설정</a>이나 <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info</a>에서, 쿠키 사용은 브라우저 설정에서 거부할 수 있습니다. Google이 데이터를 어떻게 쓰는지는 <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">Google 정책 페이지</a>를 참고하세요.</p>
<h3>3. 정보의 보관과 파기</h3><p>사이트가 직접 보관하는 개인정보는 없습니다. 통계·광고 서비스에서 처리되는 정보는 각 서비스의 정책을 따릅니다.</p>
<h3>4. 문의</h3><p>개인정보 관련 문의는 <a href="/contact/">문의</a>에 적힌 곳으로 보내 주세요.</p>
<p class="note">시행일: ${FIRST_PUBLISHED}</p>`);
  fs.writeFileSync(path.join(OUT, '404.html'), stamp(shell({ url: '/404', title: '페이지를 찾을 수 없습니다', desc: '생일첩', body: `<h1>이 날짜는 아직 없어요</h1><p class="lead">주소가 잘못되었거나, ${Y0}년 이전 또는 오늘 이후의 날짜입니다.</p><form class="form" id="bform" data-base="/"><div class="row"><select name="y" data-min="${Y0}" data-max="${Y1}"></select><select name="m"></select><select name="d"></select></div><button type="submit">생일 페이지 열기</button></form><p class="note"><a href="/">홈으로</a></p>` })));
}

/* ---------- 사이트맵·정적 파일 ---------- */
function sitemaps() {
  const urlset = (list) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${u === '/' ? BUILD_ISO : (LASTMOD[u] || CONTENT_DATE)}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  const index = (files) => `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files.map((f) => `<sitemap><loc>${SITE}/${f}</loc><lastmod>${/pages/.test(f) ? BUILD_ISO : CONTENT_DATE}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`;
  /* 구글용(robots.txt 에 적는 것): 색인할 주소만 */
  fs.writeFileSync(path.join(OUT, 'sitemap-pages.xml'), urlset(urls.keepPages));
  fs.writeFileSync(path.join(OUT, 'sitemap-days.xml'), urlset(urls.keepDays));
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), index(['sitemap-pages.xml', ...(urls.keepDays.length ? ['sitemap-days.xml'] : [])]));
  /* 전체 목록(네이버·빙 제출용, robots.txt 에는 적지 않음) */
  const all = ['sitemap-pages-all.xml'];
  fs.writeFileSync(path.join(OUT, 'sitemap-pages-all.xml'), urlset(urls.pages));
  for (const dec of Object.keys(urls.days).sort()) {
    const f = `sitemap-days-${dec}.xml`;
    fs.writeFileSync(path.join(OUT, f), urlset(urls.days[dec]));
    all.push(f);
  }
  fs.writeFileSync(path.join(OUT, 'sitemap-all.xml'), index(all));
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
}
function copyStatic() {
  fs.cpSync(SRC, OUT, { recursive: true });
  for (const f of [LUNAR_JS, ...fs.readdirSync(path.join(SRC, 'js')).map((n) => 'js/' + n)]) fs.writeFileSync(path.join(OUT, f), assetText(f));   /* lunar.js 는 생일 모음(js/my.js)·달력 파일(js/cal.js)이 음력을 바꿀 때만 불러 쓴다 */
  fs.writeFileSync(path.join(OUT, 'CNAME'), SITE.replace(/^https?:\/\//, '') + '\n');  // 스킴은 절대 넣지 않는다 — http 임시 전환 때 'http://...' 가 CNAME 에 들어가 인증서 발급이 멈췄던 원인
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
}

/* ---------- 생일 모음 /my/ (2026-12-13) — 가족·친구 생일과 저장한 디데이. 모두 이 기기 localStorage(saengil.my.v1)에만,
 * 화면은 js/my.js 가 그린다. 사람마다 내용이 달라 검색 제외(noindex)·사이트맵 제외 ---------- */
function myPage() {
  const body = `
<p class="hero-over">생일 모음 · 이 기기에만 저장</p>
<h1 class="hero-h1">가족·친구 생일 모음</h1>
<p class="lead">부모님·가족·친구 생일을 넣어 두면 다가오는 순서대로 보여 드려요. <strong>음력 생일은 올해 양력 날짜로</strong> 바꿔서 알려 드려요. 넣은 내용은 이 기기(브라우저)에만 남고 어디로도 보내지 않아요.</p>
<section id="my-dd-sec" hidden><h2>저장한 디데이</h2><ul id="my-dd" class="my-list"></ul></section>
<section><h2>다가오는 생일</h2><ul id="my-bd" class="my-list"></ul><p id="my-bd-empty" class="note" hidden>아직 넣은 생일이 없어요. 아래에서 첫 생일을 넣어 보세요.</p></section>
<section>
<h2>생일 넣기</h2>
<form class="form my-form" id="my-add" novalidate>
  <input name="n" maxlength="12" placeholder="이름 (예: 엄마, 지민)" aria-label="이름" required>
  <div class="my-seg" role="radiogroup" aria-label="달력"><label><input type="radio" name="c" value="s" checked><span>양력</span></label><label><input type="radio" name="c" value="l"><span>음력</span></label></div>
  <div class="row"><select name="m" aria-label="월"></select><select name="d" aria-label="일"></select><select name="y" aria-label="태어난 해(선택)"></select></div>
  <label class="my-leap" hidden><input type="checkbox" name="lp"> 윤달</label>
  <button type="submit">생일 넣기</button>
</form>
<p class="note">태어난 해는 몰라도 돼요. 넣으면 몇 번째 생일인지도 알려 드려요. 음력 생일은 한국천문연구원 음양력 자료로 바꿔요. 10년치 날짜는 <a href="/lunar/">음력 생일 양력 변환</a>에서 볼 수 있어요.</p>
</section>
`;
  const html = shell({ url: '/my/', title: '가족·친구 생일 모음 — 음력 생일 올해 날짜 | 생일첩', desc: '가족·친구 생일을 넣어 두면 다가오는 순서대로, 음력 생일은 올해 양력 날짜로 보여 줍니다. 이 기기에만 저장돼요.', body, noDyn: true })
    .replace('<meta name="robots" content="max-image-preview:large">', '<meta name="robots" content="noindex, follow">');
  fs.mkdirSync(path.join(OUT, 'my'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'my', 'index.html'), stamp(html));
}

/* ---------- 실행 ---------- */
const t0 = Date.now();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyStatic();

const mdRows = {};
let count = 0;
for (let y = Y0; y <= Y1; y++) {
  for (let m = 1; m <= 12; m++) {
    if (y === today.y && m > today.m) break;
    const days = [];
    for (let d = 1; d <= dim(y, m); d++) {
      if (y === today.y && m === today.m && d > today.d) break;
      const x = dayData(y, m, d);
      days.push(x);
      dayPage(x);
      (mdRows[`${m}-${d}`] = mdRows[`${m}-${d}`] || []).push(x);
      count++;
    }
    monthPage(y, m, days);
  }
  yearPage(y);
  if (y % 10 === 0) console.log(`  ${y}년대 완료 (${count}일, ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}
for (let m = 1; m <= 12; m++) for (let d = 1; d <= dim(2000, m); d++) if (mdRows[`${m}-${d}`]) mdPage(m, d, mdRows[`${m}-${d}`]);
DDI.forEach(ddiPage);
ZODIAC.forEach(zodiacPage);
indexPages();
homePage();
const ctx = { shell, write, esc, pad, iso, fmt, num, WD, today, Y0, Y1, SITE, SAJU, dayUrl, monthUrl, yearUrl, mdUrl, dn, civ, weekday, isLeap, dim, addDays, addYears, lunarOf, lunarNewYear, yearTerms, ddiOfYear, stemOfYear, colorDdi, colorDdiShort, yearGanji, crumbs, faqLd, lastmod: LASTMOD, M, I, Lunar, DDI, BUILD_ISO, ipchunKst, lnyScript };
const hubs = buildHubs(ctx);
buildCalprint(ctx, hubs);
buildLunarcal(ctx, hubs);   /* 음력 달력 (2026-12-29) */
buildSchool(ctx);
buildCalc(ctx);
buildBaby(ctx);
buildLunar(ctx);
buildJanchi(ctx);
buildBio(ctx);
buildZodiac(ctx);
buildSunrise(ctx);
staticPages();
/* /cal/ 로 바로 들어온 사람은 올해 달력으로 (2026-12-26) */
fs.mkdirSync(path.join(OUT, 'cal'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'cal', 'index.html'), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${today.y}년 달력 | 생일첩</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/cal/${today.y}/"><meta http-equiv="refresh" content="0;url=/cal/${today.y}/"></head><body><a href="/cal/${today.y}/">${today.y}년 달력 보기</a></body></html>`);
myPage();
/* 2026-12-28 새로 더한 쪽들 — 있는 것만 */
for (const f of ['flower', 'tables', 'extra', 'today', 'moon', 'ages', 'message', 'number', 'gap', 'memorial', 'give', 'invite', 'born', 'party', 'table', 'banner']) if ((!process.env.SG_ONLY || process.env.SG_ONLY === f) && fs.existsSync(path.join(ROOT_DIR, 'tools', f + '.mjs'))) (await import('./' + f + '.mjs')).default(ctx);
sitemaps();
console.log(`생일첩 빌드 완료: ${Y0}~${Y1}, 날짜 ${count}장 + 기타 ${urls.pages.length}장, ${((Date.now() - t0) / 1000).toFixed(1)}s${FULL ? '' : ' (부분 빌드)'}`);

/* RSS 피드 — 네이버 서치어드바이저에 한 번 등록하면 새 글을 알아서 가져간다 (tools/feeds.mjs) */
if (!process.env.SG_OUT) await import('./feeds.mjs');
