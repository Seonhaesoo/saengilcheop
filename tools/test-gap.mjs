/* 나이 차이(/gap/) 시험 */
import { loadEngine } from './engine.mjs';
import { G } from './gap.mjs';
import { K } from './calc.mjs';
import { schoolOf } from '../data/school.mjs';
import { DDI } from '../data/meta.mjs';

const { Lunar } = loadEngine();
let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };
const T = { y: 2026, m: 12, d: 28 }, P = (y, m = 0, d = 0) => ({ y, m, d });
const g = (a, b, t = T) => G.gap(K, Lunar, a, b, t);
const s = (r) => [r.span.y, r.span.m, r.span.d];

eq('5년 3개월 12일', s(g(P(1990, 3, 3), P(1995, 6, 15))), [5, 3, 12]);
eq('순서를 바꿔도 같고 방향만 반대', [s(g(P(1995, 6, 15), P(1990, 3, 3))), g(P(1995, 6, 15), P(1990, 3, 3)).order, g(P(1990, 3, 3), P(1995, 6, 15)).order], [[5, 3, 12], -1, 1]);
eq('하루 모자란 1년', s(g(P(1990, 5, 10), P(1991, 5, 9))), [0, 11, 29]);
eq('말일·윤년', [s(g(P(2000, 1, 31), P(2000, 2, 29))), s(g(P(2000, 2, 29), P(2001, 2, 28)))], [[0, 1, 0], [1, 0, 0]]);
eq('같은 날', [g(P(1990, 1, 1), P(1990, 1, 1)).order, g(P(1990, 1, 1), P(1990, 1, 1)).span.days, g(P(1990), P(1990)).twice], [0, 0, null]);
eq('연말 하루 차이도 세는나이는 1살', [g(P(1990, 12, 31), P(1991, 1, 1)).se, g(P(1990, 12, 31), P(1991, 1, 1)).span.days], [1, 1]);
eq('띠동갑', [g(P(1990), P(2002)).turn, g(P(1990), P(1966)).turn, g(P(1990), P(2001)).turn], [1, 2, 0]);
eq('설날 전 1월생은 앞 해 띠', g(P(1990, 1, 10), P(1989, 5, 5)).ddi, ['뱀띠', '뱀띠']);
eq('같은 띠지만 띠동갑은 아님', [g(P(1990, 1, 10), P(1989, 5, 5)).same, g(P(1990, 1, 10), P(1989, 5, 5)).turn], [true, 0]);
eq('빠른 생일 학년', [g(P(1995, 1, 5), P(1994, 7, 1)).grade, g(P(2003, 1, 5), P(2002, 7, 1)).grade], [0, 1]);
eq('스무 살 때', [g(P(1990), P(1995)).at20, g(P(1990), P(2015)).at20.you], [{ year: 2009, you: 15 }, -5]);
eq('합이 100', [g(P(1990), P(1996)).sum, g(P(1990), P(1995)).sum], [{ year: 2042, a: 53, b: 47 }, { year: 2042, a: 53, b: 48 }]);
eq('두 배', g(P(1990), P(1995)).twice, { year: 1999, big: 10, small: 5 });
eq('만 나이', g(P(1990, 12, 29), P(1995, 12, 28)).man, [35, 31]);
eq('없는 날·앞날', [g(P(1990, 2, 30), P(1991)).err, g(P(1991), P(2026, 12, 29)).err, g(P(1991), P(2026, 12, 28)).err], ['none', 'future', undefined]);
const bad = [];
for (let y = 1920; y <= 2026; y++) { if (G.ddiOf(y) !== DDI[(y - 4) % 12].animal) bad.push('띠' + y); for (let m = 1; m <= 12; m++) if (G.schoolBase(y, m) !== schoolOf(y, m).base) bad.push(y + '.' + m); }
eq('학년 규칙·띠 이름이 data 와 같음', bad, []);
eq('표', [G.table(1990, 2026)[11].up, G.table(1990, 2026)[11].upDdi, G.table(2020, 2026)[6].down], [1978, '말띠', null]);
/* 아무 두 날 2만 쌍 — 몇 년 몇 개월 며칠을 도로 더하면 맞는지 */
let n = 0; for (let i = 0; i < 20000; i++) { const a = K.addDays(K.date(1920, 1, 1), (i * 7919) % 39000), b = K.addDays(a, (i * 104729) % 39000); if (b.y > 2026 || K.diff(b, T) < 0) continue; const r = g(a, b), t = a.y * 12 + a.m - 1 + r.span.y * 12 + r.span.m, y = Math.floor(t / 12), m = t % 12 + 1; if (r.span.m > 11 || r.span.d < 0 || r.span.d > 31 || K.diff(K.addDays(K.date(y, m, Math.min(a.d, K.dim(y, m))), r.span.d), b)) n++; }
eq('되돌려 더하기', n, 0);
console.log(`나이 차이 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
