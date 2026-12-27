/* 잔치 문구 시험 */
import { N, SAY, USE } from './banner.mjs';
let fail = 0, pass = 0; const ok = (n, v) => { if (v) pass++; else { fail++; console.log('  실패: ' + n); } };
ok('이름 넣기', N.fill('{이} 칠순, {이} 만세', '어머니', '보기') === '어머니 칠순, 어머니 만세'); ok('빈칸이면 보기', N.fill('{이} 돌', '', '하준이') === '하준이 돌');
ok('받침 따라 바뀌는 말 없음', !SAY.some((x) => x[3].some((y) => /\{이\}(가|이|를|을|야|아|는|은|와|과|예요|이에요)( |,|\.|$)/.test(y[1]))));
const all = SAY.flatMap((x) => x[3].map((y) => y[1])); ok('겹치지 않음', new Set(all).size === all.length);
for (const [, nm, , G] of SAY) { for (const u of USE) ok(nm + ' ' + u[1], G.some((x) => String(x[0]) === u[0])); ok(nm + ' 현수막 길이', G.filter((x) => x[0] === 1).every((x) => x[1].replace('{이}', '').length <= 22)); ok(nm + ' 따옴표 없음', G.every((x) => !/["<>]/.test(x[1]))); }
console.log(`잔치 문구 시험: ${pass} 통과, ${fail} 실패`); if (fail) process.exit(1);
