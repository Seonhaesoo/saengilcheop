/* 탄생수(/number/) 시험 — 더하기, 11·22·33, 줄인 수, 궁합 글, 틀린 날짜 */
import { NB, MEAN, PAIR, share } from './number.mjs';

let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };
const n = (y, m, d) => { const r = NB.calc(y, m, d); return [r.n, r.one]; };
eq('1996-05-17 과정', NB.calc(1996, 5, 17), { steps: [['1+9+9+6+0+5+1+7', 38], ['3+8', 11]], n: 11, one: 2 });
eq('1969-03-29 = 3 (39 → 12 → 3, 참고한 글의 보기)', NB.calc(1969, 3, 29).steps.map((x) => x[1]), [39, 12, 3]);
eq('1995-05-09 = 11 (다른 글의 보기)', n(1995, 5, 9), [11, 2]);
eq('2000-01-01 = 4', n(2000, 1, 1), [4, 4]);
eq('바로 22', n(1980, 1, 3), [22, 4]);
eq('바로 33', n(1985, 7, 3), [33, 6]);
eq('가장 큰 합 48 → 12 → 3', NB.calc(1999, 9, 29).steps.map((x) => x[1]), [48, 12, 3]);
/* 끝까지 줄인 수는 9로 나눈 나머지와 같아야 한다 — 1920~2030 모든 날 */
const bad = []; let days = 0;
for (let y = 1920; y <= 2030; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= NB.dim(y, m); d++) { days++; const r = NB.calc(y, m, d), w = (y * 10000 + m * 100 + d) % 9 || 9; if (r.one !== w || !MEAN[r.n]) bad.push([y, m, d]); }
eq(`모든 날 ${days}일`, [days, bad.slice(0, 3)], [40543, []]);
const keys = []; for (let a = 1; a <= 9; a++) for (let b = a; b <= 9; b++) keys.push(`${a}-${b}`);
eq('궁합 글 45개', [Object.keys(PAIR).length, keys.filter((k) => !PAIR[k])], [45, []]);
eq('궁합 갈래', [NB.pair(5, 1), NB.pair(6, 6), NB.pair(9, 2)], [{ key: '1-5', kind: 'good' }, { key: '6-6', kind: 'same' }, { key: '2-9', kind: 'diff' }]);
eq('같은 무리', keys.filter((k) => NB.pair(+k[0], +k[2]).kind === 'good').join(), '1-5,1-7,2-4,2-8,3-6,3-9,4-8,5-7,6-9');
eq('과·와', [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33].map(NB.gwa).join(), '1과,2와,3과,4와,5와,6과,7과,8과,9와,11과,22와,33과');
const T = [2026, 12, 28];
eq('없는 날·앞날·오늘', [NB.check(2025, 2, 29, T), NB.check(2024, 2, 29, T), NB.check(2026, 12, 29, T), NB.check(2026, 12, 28, T)], ['none', '', 'future', '']);
{ const s = share(); eq('비율 셈의 날수', [s.all, Object.values(s.n).reduce((a, b) => a + b, 0)], [27759, 27759]); console.log('  11·22·33:', s.n[11], s.n[22], s.n[33]); }
console.log(`탄생수 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
