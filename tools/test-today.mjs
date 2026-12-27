/* 오늘 무슨 날(/today/)·몇 주차(/week/) 시험 — 음력·일진·연월 간지는 엔진과, 주차는 다른 셈과, 잡절은 월력요항과 맞춰 본다 */
import { loadEngine } from './engine.mjs';
import { T, dayData } from './today.mjs';
import { publishedTime, NAME_INDEX } from '../data/solar-terms.mjs';

const { M, I, Lunar } = loadEngine();
let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };
const dn = I.daysFromCivil, civ = I.civilFromDays;
/* 빌드의 c 가운데 dayData 가 쓰는 것만. 절기는 발표 시각이 있는 2026~2028년만 쓰고 앞뒤 해는 동지·소한만 엔진 값 */
const names = Object.keys(NAME_INDEX);
const near = (y, i) => { const [m, d] = { 18: [12, 22], 19: [1, 5] }[i], a = dn(y, m, d) + I.JDN_EPOCH - 0.875, k = I.findTermJd(i * 15, a - 6, a + 6) - I.JDN_EPOCH + 0.875, o = civ(Math.floor(k)); return { ...o, hh: 0, mm: 0 }; };
const c = { Lunar, weekday: (y, m, d) => ((dn(y, m, d) + 4) % 7 + 7) % 7, addDays: (y, m, d, n) => civ(dn(y, m, d) + n),
  yearTerms: (y) => names.map((name) => { const i = NAME_INDEX[name], p = publishedTime(y, i) || (i === 18 || i === 19 ? near(y, i) : null); return p && { m: p.m, d: p.d, hh: p.hh, mm: p.mm, name, jeol: i % 2 === 1 }; }).filter(Boolean) };
const D = dayData(c, 2026, 2028);

/* 일진·음력 — 1900~2049년 모든 날 */
const F = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
let bad = [], badL = [], badI = [], badW = [], n = 0;
for (let o = T.date(1900, 1, 1); o.y < 2050; o = T.add(o, 1)) {
  n++;
  const p = M.dayPillarOf(o.y, o.m, o.d), g = M.ganjiName(p.stem, p.branch), a = T.dayGanji(o);
  if (a.kor !== g.kor || a.han !== g.han || a.i !== I.dayPillarIndex(dn(o.y, o.m, o.d) + I.JDN_EPOCH)) bad.push(T.iso(o));
  const l = T.lunar(Lunar, o); if (!l) badL.push(T.iso(o));
  else if (o.y >= 2020 && o.y <= 2035) { const q = Object.fromEntries(F.formatToParts(new Date(Date.UTC(o.y, o.m - 1, o.d))).map((x) => [x.type, x.value])); if (`${q.relatedYear}-${parseInt(q.month)}-${q.day}` !== `${l.y}-${l.m}-${l.d}`) badI.push(T.iso(o)); }
  /* 주차 — 하루씩 세어 만든 값과 */
  const w = T.weekOf(o), th = new Date(Date.UTC(o.y, o.m - 1, o.d + 4 - (o.w || 7))), wk = Math.ceil(((th - Date.UTC(th.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
  if (w.w !== wk || w.y !== th.getUTCFullYear() || w.from.w !== 1 || T.diff(w.from, o) < 0 || T.diff(o, w.to) < 0 || T.iso(T.weekStart(w.y, w.w)) !== T.iso(w.from)) badW.push(T.iso(o));
}
eq(`일진 ${n}일 엔진과 일치`, bad.slice(0, 3), []);
eq('음력 1900~2049년 모두 있음', badL.slice(0, 3), []);
eq('음력 2020~2035년 ICU 와 일치', badI.slice(0, 3), []);
eq('주차 모든 날', badW.slice(0, 3), []);

/* 연·월 간지 — 정오의 태양 황경으로 셈하는 날짜 쪽 방식과. 절이 드는 날은 시각에 따라 갈려서 뺀다 */
const b2 = [];
for (let o = T.date(2026, 1, 1); o.y < 2029; o = T.add(o, 1)) {
  if (D[o.y].t.some((t) => t[4] && t[0] === o.m && t[1] === o.d)) continue;
  const jd = dn(o.y, o.m, o.d) + I.JDN_EPOCH - 0.5 + 3 / 24, y = jd < I.ipchunJd(o.y) ? o.y - 1 : o.y, ys = (y - 4) % 10, mi = Math.floor((((I.solarLongitude(jd) - 315) % 360 + 360) % 360) / 30);
  const g = T.yearMonthGanji(o, D[o.y].t);
  if (g.y.kor !== M.ganjiName(ys, (y - 4) % 12).kor || g.m.kor !== M.ganjiName(((ys % 5) * 2 + 2 + mi) % 10, (2 + mi) % 12).kor) b2.push(T.iso(o));
}
eq('연·월 간지', b2.slice(0, 3), []);

const day = (y, name) => { const e = T.events(y, D, Lunar).filter((x) => x.name === name); return e.map((x) => `${x.m}/${x.d}`).join(); };
/* 한국천문연구원 월력요항 '기타 명절과 잡절' (2026-12-28 확인) */
const folk = ['정월대보름', '한식', '단오', '칠석', '초복', '중복', '말복'];
eq('2026 잡절', folk.map((x) => day(2026, x)), ['3/3', '4/6', '6/19', '8/19', '7/15', '7/25', '8/14']);
eq('2027 잡절', folk.map((x) => day(2027, x)), ['2/21', '4/6', '6/9', '8/8', '7/20', '7/30', '8/9']);
eq('요일로 정한 날 2027', ['상공의 날', '서해수호의 날', '예비군의 날', '순직의무군경의 날', '성년의 날', '정보보호의 날', '협동조합의 날', '청년의 날', '문화의 날', '금융의 날'].map((x) => day(2027, x)), ['3/17', '3/26', '4/2', '4/23', '5/17', '7/14', '7/3', '9/18', '10/16', '10/26']);
eq('희귀질환 극복의 날은 2월 마지막 날', [2027, 2028].map((y) => day(y, '희귀질환 극복의 날')), ['2/28', '2/29']);
eq('정부 기념일 56개(공휴일 3개 뺌)', T.GOV.length, 56);
eq('이름 겹침 없음', [2026, 2027, 2028].map((y) => { const s = T.events(y, D, Lunar).filter((e) => e.kind !== 'h').map((e) => e.name); return s.length - new Set(s).size; }), [0, 0, 0]);
eq('공휴일', [day(2027, '설날'), day(2027, '추석'), day(2027, '노동절'), day(2027, '제헌절')], ['2/7', '9/15', '5/1', '7/17']);

const W = (y, m, d) => { const w = T.weekOf(T.date(y, m, d)); return `${w.y}-${w.w} ${w.mm}/${w.mw}`; };
eq('해 바뀔 때 주차', [W(2026, 1, 1), W(2026, 12, 28), W(2027, 1, 1), W(2027, 1, 3), W(2027, 1, 4), W(2024, 12, 30)], ['2026-1 1/1', '2026-53 12/5', '2026-53 12/5', '2026-53 12/5', '2027-1 1/1', '2025-1 1/1']);
eq('한 해 주 수', [2020, 2024, 2025, 2026, 2027, 2032].map(T.weeksIn), [53, 52, 52, 53, 52, 53]);
eq('1일이 든 주부터 세면', [T.weekOf(T.date(2027, 1, 1)).row, T.weekOf(T.date(2027, 1, 4)).row, T.weekOf(T.date(2026, 11, 30)).row], [1, 2, 6]);
/* 엑셀 도움말 보기: 2012-03-09 는 WEEKNUM 10, ISOWEEKNUM 10 */
eq('엑셀 보기 값', [T.weekOf(T.date(2012, 3, 9)).xl, T.weekOf(T.date(2012, 3, 9)).w], [10, 10]);
eq('날짜 읽기', ['2026-02-29', '1899-12-31', '2050-01-01', '', 'x', '2028-02-29'].map((s) => { const o = T.parse(s); return o && T.iso(o); }), [null, null, null, null, null, '2028-02-29']);
eq('올해 며칠째', [T.doy(T.date(2026, 12, 28)), T.doy(T.date(2028, 12, 31))], [362, 366]);
for (const s of ['2026-01-01', '2026-12-31', '2028-12-31', '1900-01-01', '2049-12-31', '2027-08-08']) { const o = T.parse(s), h = T.topHtml(o, T.date(2026, 12, 28), D, Lunar) + T.factsHtml(o, D, Lunar) + T.soonRows(o, D, Lunar) + T.weekTop(o, o) + T.weekFacts(o); eq(`${s} 글자`, /undefined|NaN|null|\[object/.test(h), false); }
console.log(`오늘 무슨 날·몇 주차 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
