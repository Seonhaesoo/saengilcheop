/* 잔치 날짜(/janchi/) 시험 — 양력·음력, 세는나이·만 나이, 윤년·섣달·30일, 백일 */
import { loadEngine } from './engine.mjs';
import { J } from './janchi.mjs';
import { K } from './calc.mjs';
import { LB } from './lunar.mjs';

const { Lunar } = loadEngine();
let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };
const T = K.date(2026, 12, 26);
const plan = (b, man = false, t = T) => J.plan(K, LB.near, Lunar, b, man, t);
const at = (r, name) => { const x = r.rows.find((i) => i.name === name); return x && x.date ? `${x.date.y}-${x.date.m}-${x.date.d}` : x ? null : undefined; };
const S = (y, m, d) => ({ y, m, d }), N = (y, m, d, lp) => ({ lunar: true, y, m, d, lp: !!lp });

const a = plan(S(1958, 3, 9));
eq('양력 환갑·진갑·칠순·팔순', ['환갑', '진갑', '칠순', '팔순'].map((n) => at(a, n)), ['2018-3-9', '2019-3-9', '2027-3-9', '2037-3-9']);
eq('만 나이로 칠순은 한 해 뒤, 환갑은 그대로', ['환갑', '칠순', '구순'].map((n) => at(plan(S(1958, 3, 9), true), n)), ['2018-3-9', '2028-3-9', '2048-3-9']);
eq('남은 날', a.rows.find((x) => x.name === '칠순').left, 73);
eq('윤년 2월 29일생은 평년에 2월 28일', at(plan(S(1948, 2, 29)), '팔순'), '2027-2-28');
eq('음력 설날생 칠순 = 2027년 설날', at(plan(N(1958, 1, 1)), '칠순'), '2027-2-7');
eq('음력 추석생 팔순 = 2027년 추석', at(plan(N(1948, 8, 15)), '팔순'), '2027-9-15');
{ const r = plan(N(1957, 12, 20)); eq('섣달생은 양력으로 이듬해', [r.birth.y, at(r, '칠순').slice(0, 4)], [1958, '2027']); }

eq('음력 1990년생 환갑은 해만', [at(plan(N(1990, 5, 5)), '환갑'), plan(N(1990, 5, 5)).rows[0].y], [null, 2050]);
{ const r = plan(S(2026, 12, 26)); eq('오늘 태어난 아기', [r.baby, at(r, '백일'), at(r, '돌'), at(r, '1,000일')], [true, '2027-4-4', '2027-12-26', '2029-9-20']); }
eq('세 살부터는 잔치 표', [plan(S(2023, 12, 27)).baby, plan(S(2023, 12, 26)).baby], [true, false]);
eq('없는 날·없는 윤달·앞날', [plan(S(1957, 2, 29)).err, plan(N(1958, 5, 3, true)).err, plan(S(2026, 12, 27)).err], ['none', 'leap', 'future']);
eq('있는 윤달', plan(N(1960, 6, 10, true)).err, undefined);
/* 2026-12-26 표준국어대사전: 칠순 일흔, 희수 일흔일곱, 팔순 여든, 미수 여든여덟, 구순 아흔, 백수 아흔아홉 */
eq('이름과 나이', J.LIST.filter((x) => x.se).map((x) => x.name + x.se).join(), '칠순70,희수77,팔순80,미수88,구순90,백수99');
/* 1920년부터 해마다 사흘씩 — 음력 잔치는 ICU 음력 달력으로 되돌려 같은 달·날인지 */
const F = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
let n = 0; const bad = [];
for (let y = 1920; y <= 2020; y++) for (const [m, d] of [[1, 1], [6, 15], [12, 29]]) for (const r of plan(N(y, m, d)).rows) {
  if (!r.date) continue; n++;
  const p = Object.fromEntries(F.formatToParts(new Date(K.utc(r.date))).map((x) => [x.type, x.value]));
  if (`${p.relatedYear}-${p.month}-${p.day}` !== `${r.y}-${m}-${d}`) bad.push(`${y}.${m}.${d} ${r.name}`);
}
eq(`음력 잔치 ${n}개 ICU 와 일치`, bad.slice(0, 5), []);
console.log(`잔치 날짜 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
