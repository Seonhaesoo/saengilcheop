/* 달력 인쇄(/cal/print/) 시험 — 날짜 칸·요일·공휴일·음력·기념일이 공휴일 표·음력 자료와 같은지, 종이 장수 */
import { loadEngine } from './engine.mjs';
import { holidaysOf } from '../data/holidays.mjs';
import { P, holMap } from './calprint.mjs';
import { LB } from './lunar.mjs';

const { I, Lunar } = loadEngine();
const dn = (y, m, d) => I.daysFromCivil(y, m, d);
const H = { lunarToSolar: (y, m, d) => LB.conv(Lunar, y, m, d, false), weekday: (y, m, d) => ((dn(y, m, d) + 4) % 7 + 7) % 7, addDays: (dt, n) => I.civilFromDays(dn(dt.y, dt.m, dt.d) + n) };
const near = (y, m, d) => LB.near(Lunar, y, m, d, false);
const lun = (y, m, d) => { Lunar.setSolarDate(y, m, d); const l = Lunar.getLunarCalendar(); return `${l.intercalation ? '윤' : ''}${l.month}.${l.day}`; };
const hol = (y) => holMap(holidaysOf(y, H), (h) => (h.kind === '대체공휴일' ? '대체휴일' : h.name.replace(' 연휴', '')));
const opt = (y, more) => ({ y, start: 0, hol: hol(y), title: '', ann: {}, lun, mode: 'y', ...more });

let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };

/* 2026~2030년, 일요일·월요일 시작 — 모든 날이 한 번씩, 제 요일 칸에 */
for (let y = 2026; y <= 2030; y++) for (const start of [0, 1]) {
  let n = 0, bad = 0;
  for (let m = 1; m <= 12; m++) for (const w of P.weeks(opt(y, { start }), m)) { if (w.length !== 7) bad++; w.forEach((x, i) => { if (!x) return; n++; if (x.w !== H.weekday(y, m, x.d) || x.w !== (i + start) % 7) bad++; }); }
  eq(`${y}년 ${start ? '월' : '일'}요일 시작`, [n, bad], [dn(y + 1, 1, 1) - dn(y, 1, 1), 0]);
}
/* 빨간 날 — 월력요항과 맞춘 공휴일 72일(일요일 포함, 2027년)과 같다 */
{ let red = 0; for (let m = 1; m <= 12; m++) for (const w of P.weeks(opt(2027), m)) red += w.filter((x) => x && (x.w === 0 || x.hol.length)).length; eq('2027년 빨간 날', red, 72); }
eq('2027년 2월 공휴일', P.spans(hol(2027), 2027, 2).map((x) => `${x.when} ${x.name}`), ['2.6~8 설날', '2.9 대체휴일']);
eq('2027년 노동절·제헌절 대체', [hol(2027)['5-3'], hol(2027)['7-19']], [['대체휴일'], ['대체휴일']]);
{ const x = P.weeks(opt(2027), 2).flat().find((c) => c && c.d === 7); eq('설날 칸', [x.lun, x.hol], ['1.1', ['설날']]); }
eq('2028년 윤5월', P.weeks(opt(2028), 6).flat().some((c) => c && c.lun === '윤5.1'), true);

/* 기념일 */
const A = (m, d, lunar, name = '생신') => ({ m, d, lunar, name });
eq('음력 8월 15일 = 2027년 추석', P.annOf([A(8, 15, true)], 2027, near), { '9-15': ['생신'] });
eq('섣달 생일은 이듬해 양력 1월', P.annOf([A(12, 1, true)], 2027, near), { '1-8': ['생신'], '12-28': ['생신'] });
eq('2월 29일은 평년에 3월 1일', [P.annOf([A(2, 29)], 2027, near), P.annOf([A(2, 29)], 2028, near)], [{ '3-1': ['생신'] }, { '2-29': ['생신'] }]);
eq('틀린 줄', [{ m: 13, d: 1 }, { m: 2, d: 30 }, { m: 4, d: 31 }, { m: 3, d: 31, lunar: true }, { m: 3, d: 0 }, { m: 1.5, d: 2 }].map((r) => !!P.check(r).err), [true, true, true, true, true, true]);
eq('맞는 줄·빈 줄', [P.check({ m: 2, d: 29 }).name, P.check({ m: 1, d: 30, lunar: true }).lunar, P.check({ m: 0, d: 0, name: '' })], ['기념일', true, null]);

/* 장수와 이름 넣기 */
eq('종이 장수', [P.sheets(opt(2027)).length, P.sheets(opt(2027, { mode: 'm', month: 0 })).length, P.sheets(opt(2027, { mode: 'm', month: 3 })).length], [1, 12, 1]);
eq('이름은 글자로만', P.sheets(opt(2027, { mode: 'm', month: 3, ann: { '3-9': ['<img src=x>'] } }))[0].includes('<img'), false);
console.log(`달력 인쇄 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
