/* 49재·삼우제·백재·기일(/memorial/) 시험 */
import { loadEngine } from './engine.mjs';
import { MR } from './memorial.mjs';
import { K } from './calc.mjs';
import { LB } from './lunar.mjs';

const { Lunar } = loadEngine();
let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };
const T = K.date(2026, 12, 28), f = (o) => (o ? `${o.y}-${o.m}-${o.d}` : null);
const p = (y, m, d, o = {}, t = T, n = 5) => MR.plan(K, LB.dates, Lunar, { y, m, d, days: 3, late: false, ...o }, t, n);

const a = p(2026, 7, 1);
eq('초재·49재·백재', [f(a.jae[0].date), f(a.jae[6].date), f(a.baek.date)], ['2026-7-7', '2026-8-18', '2026-10-8']);
eq('49재 요일은 하루 전 요일', (a.jae[6].date.w + 1) % 7, a.day.w);
eq('삼우제 3일장·5일장', [f(a.out), f(a.samu.date), f(p(2026, 7, 1, { days: 5 }).samu.date)], ['2026-7-3', '2026-7-5', '2026-7-7']);
{ const b = p(2026, 7, 1, { late: true }); eq('다음 날부터 세면 하루씩 뒤, 삼우제는 그대로', [f(b.jae[6].date), f(b.baek.date), f(b.samu.date)], ['2026-8-19', '2026-10-9', '2026-7-5']); }
eq('해 넘김', [f(p(2026, 12, 28).jae[6].date), f(p(2026, 12, 28).baek.date)], ['2027-2-14', '2027-4-6']);
eq('음력 설날에 돌아가심 → 다음 설날들', p(2026, 2, 17).giil.map((x) => f(x.lunar)), ['2027-2-7', '2028-1-27', '2029-2-13', '2030-2-3', '2031-1-23']);
eq('양력 첫 기일', [p(2026, 2, 17).giil[0].n, f(p(2026, 2, 17).giil[0].solar)], [1, '2027-2-17']);
eq('오래된 기일은 앞으로 올 것만', (() => { const r = p(1998, 3, 5); return [r.giil.length, r.giil[0].n, f(r.giil[0].solar), r.jae[6].left < 0]; })(), [5, 29, '2027-3-5', true]);
eq('윤달에 돌아가심(2025년 윤6월) → 평달 6월', (() => { const r = p(2025, 8, 1); return [r.lunar.leap, r.lunar.m, r.giil[0].n, r.giil[0].lunar.y]; })(), [true, 6, 2, 2027]);
eq('2월 29일', f(p(2024, 2, 29).giil.find((x) => x.n === 4).solar), '2028-2-29');
eq('없는 날·앞날·오늘', [p(2026, 2, 29).err, p(2026, 12, 29).err, p(2026, 12, 28).err], ['none', 'future', undefined]);
eq('음력 자료 끝', p(2048, 5, 5, {}, K.date(2048, 5, 6)).giil.map((x) => !!x.lunar), [true, false, false, false, false]);
/* 음력 기일을 ICU 음력 달력으로 되돌려 같은 달·날인지, n주기의 해가 맞는지 */
const F = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
const ic = (o) => Object.fromEntries(F.formatToParts(new Date(K.utc(o))).map((x) => [x.type, x.value]));
let n = 0; const bad = [];
for (let i = 0; i < 38000; i += 37) { const s = K.addDays(K.date(1921, 1, 1), i), r = p(s.y, s.m, s.d); for (const g of r.giil) if (g.lunar) { n++; const q = ic(g.lunar); if (+q.relatedYear !== r.lunar.y + g.n || q.month !== String(r.lunar.m) || +q.day !== (g.cut ? 29 : r.lunar.d)) bad.push(f(s) + ' ' + g.n + '주기 ' + f(g.lunar)); } }
eq(`음력 기일 ${n}개 ICU 와 일치`, bad.slice(0, 5), []);
console.log(`49재·기일 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
