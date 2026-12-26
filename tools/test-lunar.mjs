/* 음력 생일 양력 변환(/lunar/) 시험 — 저장소의 음양력 자료를 Node Intl(ICU)의 'dangi' 달력과 견준다 */
import { loadEngine } from './engine.mjs';
import { LB } from './lunar.mjs';

const { Lunar } = loadEngine();
let pass = 0, fail = 0;
const ok = (c, name, got) => { if (c) pass++; else { fail++; console.log(`  실패: ${name}${got !== undefined ? ' → ' + got : ''}`); } };
const F = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
const dangi = (o) => { const p = Object.fromEntries(F.formatToParts(new Date(Date.UTC(o.y, o.m - 1, o.d))).map((x) => [x.type, x.value])); return `${p.relatedYear}-${/bis/.test(p.month) ? '윤' : ''}${parseInt(p.month, 10)}-${p.day}`; };
const S = (o) => `${o.y}-${o.m}-${o.d}`;
const from = { y: 2026, m: 12, d: 26 };

/* 음력 360일(12달×30일) × 앞으로 10년 = 3,600개를 모두 되돌려 견준다 */
let n = 0; const bad = [];
for (let m = 1; m <= 12; m++) for (let d = 1; d <= 30; d++) {
  const r = LB.dates(Lunar, m, d, from, 10);
  if (r.length !== 10) bad.push(`${m}.${d} ${r.length}번`);
  let prev = Date.UTC(from.y, from.m - 1, from.d) - 1;
  for (const x of r) {
    n++;
    const t = Date.UTC(x.y, x.m - 1, x.d);
    if (dangi(x) !== `${x.ly}-${m}-${x.cut ? 29 : d}`) bad.push(`${m}.${d} ${S(x)} ${dangi(x)}`);
    if (x.cut && dangi({ y: x.y, m: x.m, d: x.d + 1 }).endsWith('-30')) bad.push(`${m}.${d} ${S(x)} 30일이 있는 달`);
    if (x.leap && !dangi(x.leap).startsWith(`${x.ly}-윤${m}-`)) bad.push(`윤${m}.${d} ${S(x.leap)} ${dangi(x.leap)}`);
    if (t <= prev || x.w !== new Date(t).getUTCDay()) bad.push(`순서·요일 ${S(x)}`);
    prev = t;
  }
}
ok(n === 3600 && !bad.length, 'dangi 달력과 3,600개 일치', bad.slice(0, 5).join(' / '));
const D = (m, d, k = 10, f = from) => LB.dates(Lunar, m, d, f, k);
ok(S(D(1, 1)[0]) === '2027-2-7' && S(D(8, 15)[0]) === '2027-9-15', '2027 설날 2/7 · 추석 9/15', S(D(1, 1)[0]) + ' ' + S(D(8, 15)[0]));
ok(D(12, 1)[0].ly === 2026 && D(12, 1)[0].y === 2027, '음력 섣달 생일은 이듬해 1월로 넘어감', S(D(12, 1)[0]));
ok(D(5, 3).filter((x) => x.leap).map((x) => x.ly).join() === '2028', '윤5월은 2028년', D(5, 3).filter((x) => x.leap).map((x) => x.ly).join());
ok(D(1, 30)[0].cut && !D(2, 30)[0].cut, '30일이 없는 달은 29일로');
{ const t = D(3, 5)[0]; ok(S(D(3, 5, 1, t)[0]) === S(t), '당일이면 오늘을 보여 줌'); }
console.log(`음력 생일 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
