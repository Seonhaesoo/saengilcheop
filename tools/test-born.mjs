/* 태어난 요일·돌잡이 시험 */
import { B, DAY, OLD, NEW } from './born.mjs';
let pass = 0, fail = 0;
const eq = (n, g, w) => { if (JSON.stringify(g) === JSON.stringify(w)) pass++; else { fail++; console.log(`  실패: ${n} → ${JSON.stringify(g)} (맞는 값 ${JSON.stringify(w)})`); } };
eq('요일', [[1998, 6, 20], [2000, 6, 20], [1945, 8, 15], [2026, 12, 28], [1900, 1, 1]].map((x) => B.WD[B.wd(...x)]), ['토', '화', '수', '월', '월']);
eq('다음 생일', B.coming({ y: 2026, m: 12, d: 28 }, 6, 20, 3), [[2027, 0], [2028, 2], [2029, 3]]);
eq('오늘이 생일', B.coming({ y: 2026, m: 12, d: 28 }, 12, 28, 1), [[2026, 1]]);
eq('2월 29일생', B.coming({ y: 2026, m: 12, d: 28 }, 2, 29, 2).map((x) => x[0]), [2028, 2032]);
/* '보통 5년, 6년, 11년 만에' 가 맞는지 1901~2099 로 센다(2월 29일 빼고) */
const gaps = new Set(); for (const [m, d] of [[1, 15], [6, 20], [12, 28]]) for (let y = 1901; y < 2080; y++) { let k = 1; while (B.wd(y + k, m, d) !== B.wd(y, m, d)) k++; gaps.add(k); }
eq('같은 요일이 돌아오는 햇수', [...gaps].sort((a, b) => a - b), [5, 6, 11]);
eq('요일 일곱', DAY.length, 7);
eq('물건 겹치지 않음', new Set([...OLD, ...NEW].map((x) => x[0])).size, OLD.length + NEW.length);
console.log(`태어난 요일·돌잡이 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
