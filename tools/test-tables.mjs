/* 학번·육십갑자 셈 시험 — 학년 규칙(data/school.mjs)과 만세력 엔진에 맞춰 본다 */
import { createRequire } from 'node:module';
import { schoolOf } from '../data/school.mjs';
import { loadEngine } from './engine.mjs';
const T = createRequire(import.meta.url)('../src/js/tables.js'), { M } = loadEngine(); let n = 0, bad = 0;
const ok = (c, m) => { if (c) n++; else { bad++; console.log('실패', m); } };
for (let y = 1951; y <= 2020; y++) { ok(T.born(schoolOf(y, 6).univ).b === y, `${y} 6월생`); const e = schoolOf(y, 1); if (e.early) ok(T.born(e.univ).early === y, `빠른 ${y}`); else ok(T.born(e.univ).b === y, `${y} 1월생`); }
for (let y = 1900; y <= 2060; y++) { const g = M.ganjiName(((y - 4) % 10 + 10) % 10, ((y - 4) % 12 + 12) % 12); ok(T.ganji(y).kor === g.kor && (!g.han || T.ganji(y).han === g.han), `${y} 간지`); }
ok(T.ganji(2027).kor === '정미' && T.ganji(1984).i === 0 && T.ganji(2027).ddi === '양띠', '2027·1984'); ok(T.yearOf(99, 2026) === 1999 && T.yearOf(27, 2026) === 2027 && T.yearOf(28, 2026) === 1928, '두 자리');
console.log(`학번·육십갑자 시험: ${n} 통과, ${bad} 실패`); process.exit(bad ? 1 : 0);
