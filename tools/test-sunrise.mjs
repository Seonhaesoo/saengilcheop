import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('../src/js/sunrise.js');
let ok = 0, no = 0;
const eq = (n, a, b) => { if (a === b) ok++; else { no++; console.log('  실패:', n, a, '(맞는 값', b + ')'); } };
const rise = (n, y = 2027, m = 1, d = 1) => S.hm(S.day(y, m, d, S.PLACES.find((p) => p[0] === n)).rise);
/* 한국천문연구원 발표(새해 첫 해돋이)와 역서 값 — 세계일보 2026-12-03 보도 */
for (const [n, t] of [['독도', '7:26'], ['울산 간절곶', '7:31'], ['울산', '7:32'], ['포항', '7:33'], ['강릉', '7:40'], ['서울', '7:47']]) eq(n, rise(n), '오전 ' + t);
eq('하지 낮이 동지보다 길다', S.day(2027, 6, 21, S.PLACES[17]).set - S.day(2027, 6, 21, S.PLACES[17]).rise > 870, true);
eq('이름 겹침 없음', new Set(S.PLACES.map((p) => p[0])).size, S.PLACES.length);
console.log(`해돋이 시험: ${ok} 통과, ${no} 실패`); if (no) process.exitCode = 1;
