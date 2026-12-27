/* 생일상 시험 */
import { TABLES, HAND } from './table.mjs';
let fail = 0, pass = 0; const ok = (n, v) => { if (v) pass++; else { fail++; console.log('  실패: ' + n); } };
for (const [id, nm, G] of TABLES) { ok(nm + ' 겹치지 않음', new Set(G.map((x) => x[1])).size === G.length); ok(nm + ' 손 가는 정도', G.every((x) => HAND[x[0] - 1])); ok(nm + ' 사 오는 것 있음', G.some((x) => x[0] === 1)); ok(nm + ' 말투', !G.some((x) => /니다|—/.test(x[2]))); ok(id + ' 주소', /^[a-z]+$/.test(id)); }
console.log(`생일상 시험: ${pass} 통과, ${fail} 실패`); if (fail) process.exit(1);
