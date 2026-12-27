/* 매월 14일·생일 선물 시험 */
import { V, LIST, GIFTS } from './give.mjs';
let pass = 0, fail = 0;
const eq = (n, g, w) => { if (JSON.stringify(g) === JSON.stringify(w)) pass++; else { fail++; console.log(`  실패: ${n} → ${JSON.stringify(g)} (맞는 값 ${JSON.stringify(w)})`); } };
const N = (t, m, d) => { const x = V.next({ y: t[0], m: t[1], d: t[2] }, m, d); return [x.y, x.w, x.left]; };
eq('올해가 지나면 내년', N([2026, 12, 28], 2, 14), [2027, '일', 48]);
eq('그날은 0', N([2027, 2, 14], 2, 14), [2027, '일', 0]);
eq('다음 날부터는 이듬해', N([2027, 2, 15], 2, 14), [2028, '월', 364]);
eq('윤년 2월을 지나', N([2028, 2, 14], 3, 14), [2028, '화', 29]);
eq('가까운 차례', V.order(LIST, { y: 2026, m: 12, d: 28 }).slice(0, 3).map((x) => x.name), ['다이어리데이', '발렌타인데이', '삼겹살데이']);
eq('열네 가지', LIST.length, 14);
eq('선물 갈래 9', GIFTS.length, 9);
eq('갈래마다 값 셋 다 있음', GIFTS.filter((g) => new Set(g[2].map((x) => x[0])).size !== 3).map((g) => g[0]), []);
eq('갈래 안에서 겹치지 않음', GIFTS.filter((g) => new Set(g[2].map((x) => x[1])).size !== g[2].length).map((g) => g[0]), []);
eq('딱딱한 말투 없음', GIFTS.flatMap((g) => g[2]).filter((x) => /니다|—/.test(x[2])), []);
console.log(`매월 14일·선물 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
