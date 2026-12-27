/* 나이별 이름·법정 나이·세대 시험 */
import { A, LAW, PENSION } from './ages.mjs';
import { legalAges } from '../data/school.mjs';
import { pensionAge } from '../data/meta.mjs';
import { J } from './janchi.mjs';

let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };
const T = { y: 2026, m: 12, d: 28 };
eq('앞세우는 해', [A.focus(T), A.focus({ y: 2027, m: 1 }), A.focus({ y: 2027, m: 9 }), A.focus({ y: 2027, m: 10 })], [[2027, 2026], [2027, 2028], [2027, 2028], [2028, 2027]]);
for (const x of J.LIST) eq(`${x.name} 는 잔치 쪽과 같은 나이`, A.NAMES.find((n) => n.n === x.name).se, J.addOf(x, false) + 1);
eq('나이 순서', A.NAMES.map((x) => x.se), A.NAMES.map((x) => x.se).sort((a, b) => a - b));
eq('45세 다음 이름', [A.namesAt(45).length, A.nextName(45).n, A.nextName(100)], [0, '지천명', null]);
for (let y = 1920; y <= 2026; y++) {
  eq(`${y} 연금`, A.pensionOf(PENSION, y), pensionAge(y));
  const mine = A.lawRows(LAW, y, 0, T), all = [...mine.soon, ...mine.done];
  for (const r of legalAges(y)) { const m = all.find((i) => i.key === r.key); eq(`${y} ${r.key}`, [m.age, m.basis, m.w.y, m.w.from], [r.age, r.basis, r.year, r.from]); }
}
const st = (key, y, m, t = T) => { const r = A.lawRows(LAW, y, m, t); return [...r.soon, ...r.done].find((x) => x.key === key).w; };
eq('2007년 12월생 성년은 이번 달', [st('adult', 2007, 12).state, st('adult', 2007, 11).state, st('adult', 2008, 1).state], ['turn', 'on', 'later']);
eq('달을 모르면 올해', st('adult', 2007, 0).state, 'turn');
eq('2008년생 술은 2027년 1월 1일', [st('youth', 2008, 12).state, st('youth', 2008, 12).from, st('youth', 2008, 12, { y: 2027, m: 1, d: 1 }).state], ['later', '2027년 1월 1일부터', 'on']);
eq('촉법소년', [st('chok', 2017, 1).state, st('chok', 2016, 11).state, st('chok', 2012, 12).state, st('chok', 2012, 11).state], ['later', 'on', 'on', 'over']);
eq('청년 끝', [st('young', 1991, 11).state, st('young', 1992, 1).state, st('young', 1992, 1).to], ['over', 'on', '2027년 1월 생일 전날까지']);
eq('민방위 끝', [st('civil', 1986, 1).state, st('civil', 1985, 12).state, st('civil', 1986, 1).to], ['on', 'over', '2026년 12월 31일까지']);
eq('세대 경계', [1954, 1955, 1963, 1964, 1979, 1980, 1994, 1995, 2009, 2010, 2026].map((y) => (A.pick(A.GENS, y) || {}).k), [undefined, 'boom', 'boom', 'x', 'x', 'm', 'm', 'z', 'z', 'alpha', 'alpha']);
eq('세대 나이', [A.ageSpan(1980, 2009, 2027), A.ageSpan(2010, null, 2027)], ['18~47세', '~17세']);
eq('연금 새로 받는 해', [/1964년생/.test(A.lawTable(LAW, 2027)), /새로 받는 해가 아니에요/.test(A.lawTable(LAW, 2028))], [true, true]);
console.log(`나이 이름·법정 나이·세대 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
