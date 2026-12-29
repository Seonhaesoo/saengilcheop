/* 음력 달력(/lunar/calendar/) 시험 — 저장소의 음양력 자료를 Node Intl(ICU)의 'dangi' 달력과 견준다 */
import { loadEngine } from './engine.mjs';
import { LC } from './lunarcal.mjs';

const { Lunar } = loadEngine();
let pass = 0, fail = 0;
const ok = (c, name, got) => { if (c) pass++; else { fail++; console.log(`  실패: ${name}${got !== undefined ? ' → ' + got : ''}`); } };
const F = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
const dangi = (y, m, d) => { const p = Object.fromEntries(F.formatToParts(new Date(Date.UTC(y, m - 1, d))).map((x) => [x.type, x.value])); return `${p.relatedYear}-${/bis/.test(p.month) ? '윤' : ''}${parseInt(p.month, 10)}-${p.day}`; };
let n = 0; const bad = [];
for (let y = 2000; y <= 2049; y++) for (let m = 1; m <= 12; m++) for (const x of LC.month(Lunar, y, m)) { n++; const a = `${x.l.y}-${x.l.leap ? '윤' : ''}${x.l.m}-${x.l.d}`; if (a !== dangi(y, m, x.d) || x.w !== new Date(Date.UTC(y, m - 1, x.d)).getUTCDay()) bad.push(`${y}-${m}-${x.d} ${a} ${dangi(y, m, x.d)}`); }
/* 2017년 음력 2월 초하루는 합삭이 한국 시각 2월 26일 23시 58분이라 26일이 맞다(천문연구원). ICU 는 27일로 하루 늦어 그 한 달 30일만 다르다 */
const real = bad.filter((b) => !(/^2017-2-2[678] /.test(b) || /^2017-3-\d+ 2017-2-/.test(b)));
ok(n === 18263 && real.length === 0 && bad.length === 30, '2000~2049년 날마다 dangi 달력과 같음', `${n} ${bad.length} ${bad.slice(0, 5).join(' / ')}`);
ok(LC.month(Lunar, LC.MIN, 1)?.length === 31 && LC.month(Lunar, LC.MAX, 12)?.length === 31, '처음 달과 마지막 달');
const f = LC.month(Lunar, 2027, 2), s = f[6]; ok(s.f === '설날' && s.w === 0, '2027년 설날 2월 7일 일요일');
ok(LC.month(Lunar, 2027, 9)[14].f === '추석', '2027년 추석 9월 15일');
ok(f.filter((x) => x.son).every((x) => [9, 10, 19, 20, 29, 30].includes(x.l.d)), '손 없는 날');
const g = LC.grid(f, 2, { '2-9': ['대체휴일'] }, 3); ok((g.match(/data-d=/g) || []).length === 28 && g.includes('대체휴일') && (g.match(/ now"/g) || []).length === 1, '칸 28개·공휴일·오늘');
console.log(`음력 달력: ${pass}개 통과, ${fail}개 실패`); process.exit(fail ? 1 : 0);
