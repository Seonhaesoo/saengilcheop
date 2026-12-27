/* 생일 초·카드 시험 */
import { P, EX } from './party.mjs';
let pass = 0, fail = 0;
const eq = (n, g, w) => { if (JSON.stringify(g) === JSON.stringify(w)) pass++; else { fail++; console.log(`  실패: ${n} → ${JSON.stringify(g)} (맞는 값 ${JSON.stringify(w)})`); } };
eq('초 개수', [1, 9, 10, 27, 60, 99, 100, 120].map(P.say), ['작은 초 1개', '작은 초 9개', '큰 초 1개', '큰 초 2개, 작은 초 7개', '큰 초 6개', '큰 초 9개, 작은 초 9개', '큰 초 10개', '큰 초 12개']);
for (let n = 1; n <= 120; n++) { const c = P.candles(n); eq(n + '살 합', c.big * 10 + c.small, n); eq(n + '살 그림', (P.cake(n).match(/class="cd"/g) || []).length, c.big + c.small); }
eq('빈칸은 1', P.candles(''), { big: 0, small: 1 });
eq('카드 글 안 겹침', new Set(EX).size, EX.length);
console.log(`생일 초·카드 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
