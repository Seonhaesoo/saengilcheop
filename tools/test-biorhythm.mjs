/* 바이오리듬(/biorhythm/) 시험 — 주기 값, 0을 지나는 날, 한 달 안의 날, 두 사람 */
import { B } from './biorhythm.mjs';
import { K } from './calc.mjs';

let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };

eq('주기', B.CYC.map((c) => c.name + c.len), ['신체23', '감성28', '지성33']);
eq('태어난 날은 모두 0', B.day(0).list.map((x) => [x.v, x.zero, x.up]), [[0, true, true], [0, true, true], [0, true, true]]);
eq('감성 꼭대기·바닥', [B.val(7, 28), B.val(21, 28), B.val(14, 28)], [100, -100, 0]);
eq('한 바퀴 뒤 같은 값', [B.val(10000, 23), B.val(10000, 33)], [B.val(10000 + 23 * 40, 23), B.val(10000 + 33 * 40, 33)]);
/* 23·28·33 의 최소공배수 21,252일(58년 남짓) 뒤에 셋이 함께 0 */
eq('21,252일째', B.day(21252).list.map((x) => x.zero), [true, true, true]);
/* 1990-01-01생의 2026-12-26 = 13,508일째: 23으로 나눈 나머지 7, 28로 12, 33으로 11 */
{ const n = K.diff(K.date(1990, 1, 1), K.date(2026, 12, 26)), r = (t, l) => Math.round(Math.sin(2 * Math.PI * t / l) * 100); eq('1990-01-01생 2026-12-26', [n, B.day(n).list.map((x) => x.v)], [13508, [r(7, 23), r(12, 28), r(11, 33)]]); }
/* 0을 지나는 날은 한 바퀴에 두 번, 그 앞뒤로 부호가 바뀐다 */
for (const c of B.CYC) {
  const z = Array.from({ length: c.len }, (_, t) => t).filter((t) => B.zero(t, c.len));
  eq(`${c.name} 위험일`, [z.length, z.every((t) => Math.sign(B.val(t - 1, c.len)) === -Math.sign(B.val(t + 1, c.len)))], [2, true]);
}
{ const a = B.ahead(13508, 30); let best = -101; for (let j = 1; j <= 30; j++) best = Math.max(best, B.day(13508 + j).avg);
  eq('30일 안 가장 좋은 날', [a.best.avg, a.best.n > 13508 && a.best.n <= 13538], [best, true]);
  eq('30일 안에 위험일이 주기마다 있다', Object.values(a.zeros).map((x) => x.length >= 1 && x.every((n) => n > 13508 && n <= 13538)), [true, true, true]); }
eq('두 사람 — 같은 날·감성 정반대', [B.match(0).avg, B.match(14).list[1].pct, B.match(-14).list[1].pct], [100, 0, 0]);
eq('앞뒤가 바뀌어도 같다', B.match(777), B.match(-777));
console.log(`바이오리듬 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
