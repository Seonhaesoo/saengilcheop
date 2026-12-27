/* 날짜 사이·엑셀·빠른년생·탄생목·윤달 시험 */
import { createRequire } from 'node:module';
import { schoolOf } from '../data/school.mjs';
import { loadEngine } from './engine.mjs';
import { leapMonths } from './extra.mjs';
const X = createRequire(import.meta.url)('../src/js/extra.js'), { Lunar } = loadEngine(); let n = 0, bad = 0;
const ok = (c, m) => { if (c) n++; else { bad++; console.log('실패', m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
const d = X.dn;
eq(X.wd(d('2027-01-01')), 5, '2027-01-01 금'); eq(X.months(d('2026-01-31'), d('2026-02-28')), { m: 1, d: 0 }, '말일'); eq(X.months(d('2026-03-15'), d('2026-04-14')), { m: 0, d: 30 }, '한 달 하루 전');
eq(X.months(d('2024-02-29'), d('2025-02-28')), { m: 12, d: 0 }, '윤일'); eq(X.months(d('2026-12-28'), d('2027-01-01')), { m: 0, d: 4 }, '해 넘김');
eq(X.work(d('2027-01-01'), d('2027-01-10'), { '2027-01-01': 1 }), { n: 5, hol: 1 }, '근무일'); eq(X.iso(X.addWork(d('2027-01-01'), 5, {})), '2027-01-08', '영업일 5일'); eq(X.iso(X.addWork(d('2027-01-01'), 1, { '2027-01-04': 1 })), '2027-01-05', '쉬는 날 건너뜀');
{ const r = X.excel(d('1995-05-20'), d('2026-12-28')); eq([r.man, r.se, r.yeon, r.mon, r.ym, r.wd, r.ddi], ['31', '32', '31', '379', '31년 7개월', '토요일', '돼지띠'], '엑셀'); eq(X.excel(d('2024-02-29'), d('2025-02-28')).man, '0', '윤일생 2월 28일'); eq(X.excel(d('2024-02-29'), d('2025-03-01')).man, '1', '윤일생 3월 1일'); }
for (let y = 1950; y <= 2009; y++) for (const m of [1, 2, 3, 4, 12]) { const a = X.early(y, m), s = schoolOf(y, m); ok(a.early === s.early && a.elem === s.elem && a.univ === s.univ, `빠른 ${y}-${m}`); }
{ const cnt = {}; for (let i = d('2024-01-01'); i <= d('2024-12-31'); i++) { const [, m, dd] = X.iso(i).split('-').map(Number), t = X.tree(m, dd); ok(t >= 0, `탄생목 ${m}/${dd}`); cnt[t] = 1; const k = m * 100 + dd; ok(X.TREES.filter((x) => x.slice(2).some((r) => r[0] <= r[1] ? k >= r[0] && k <= r[1] : k >= r[0] || k <= r[1])).length === 1, `겹침 ${m}/${dd}`); } eq(Object.keys(cnt).length, 21, '나무 21'); }
{ const civ = (t) => { const [y, m, dd] = X.iso(t).split('-').map(Number); return { y, m, d: dd }; }, L = leapMonths({ dn: (y, m, dd) => d(`${y}-${String(m).padStart(2, '0')}-${String(dd).padStart(2, '0')}`), civ, lunarOf: (y, m, dd) => { if (!Lunar.setSolarDate(y, m, dd)) return null; const l = Lunar.getLunarCalendar(); return { y: l.year, m: l.month, d: l.day, leap: !!l.intercalation }; } });
  const g = (y) => { const l = L.find((x) => x.y === y); return l && [l.m, l.a.m, l.a.d, l.b.m, l.b.d]; }; eq(g(2025), [6, 7, 25, 8, 22], '2025 윤6월'); eq(g(2028), [5, 6, 23, 7, 21], '2028 윤5월'); eq(g(2023), [2, 3, 22, 4, 19], '2023 윤2월'); eq(g(2027), undefined, '2027 없음'); ok(L.every((l) => l.n === 29 || l.n === 30), '29·30일');
  const fmt = new Intl.DateTimeFormat('ko-KR-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'UTC' }); for (const l of L) if (l.y >= 1950 && l.y <= 2045) ok(/윤/.test(fmt.format(Date.UTC(l.a.y, l.a.m - 1, l.a.d))) , `ICU ${l.y} 윤${l.m}월 ${fmt.format(Date.UTC(l.a.y, l.a.m - 1, l.a.d))}`); }
eq([2027, 2026, 2025, 2023, 2021, 2020].map((y) => X.kids(y, 2027)), ['0세반', '0세반', '1세반', '3세반', '5세반', '초등학교 1학년'], '2027 반'); eq([2025, 2024, 2023].map((y) => X.kids(y, 2026)), ['0세반', '1세반', '2세반'], '2026 반(안내서)'); eq(schoolOf(2023, 5).elem, 2030, '2023년생 입학'); ok(X.kidRows(2023, 2027).split('<tr').length === 5 && /2030년 3월<\/td><td><b>초등학교 1학년/.test(X.kidRows(2023, 2027)), '차례표');
console.log(`날짜·윤달·탄생목 시험: ${n} 통과, ${bad} 실패`); process.exit(bad ? 1 : 0);
