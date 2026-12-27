/* 생일 축하 문구(/message/) 시험 — 이름 조사, 문구 개수·겹침·뻔한 말 */
import { MS, GROUPS, COUNT } from './message.mjs';

let pass = 0, fail = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log(`  실패: ${name} → ${JSON.stringify(got)} (맞는 값 ${JSON.stringify(want)})`); } };
const T = '{아}|{이}|{가}'.replace(/\|/g, '/');
for (const [n, w] of [['민지', '민지야/민지/민지가'], ['지민', '지민아/지민이/지민이가'], ['준형', '준형아/준형이/준형이가'], ['형', '형/형/형이'], ['민수 형', '민수 형/민수 형/민수 형이'], ['누나', '누나/누나/누나가'],
  ['부장님', '부장님/부장님/부장님이'], ['지민 씨', '지민 씨/지민 씨/지민 씨가'], ['Tom', 'Tom/Tom/Tom이'], ['Emma', 'Emma/Emma/Emma가'], ['  지민  ', '지민아/지민이/지민이가']]) eq(n, MS.fill(T, n), w);
eq('이름 없으면 뒤쪽', MS.fill('[{가}|네가] 최고[ {아}]', ' '), '네가 최고');
eq('이름 있으면 앞쪽', MS.fill('[{가}|네가] 최고[ {아}]', '지민'), '지민이가 최고 지민아');
eq('이름 속 괄호는 그대로', MS.fill('[{N}|너] 생일', '{아}[x]'), '{아}[x] 생일');
eq('긴 이름은 12자', MS.fill('[{N}]', '가'.repeat(30)).length, 12);
eq('갈래 13개', GROUPS.length, 13);
eq('갈래마다 8~12개', GROUPS.filter((g) => g[5].length < 8 || g[5].length > 12).map((g) => g[0]), []);
eq('모두 120~135개', COUNT >= 120 && COUNT <= 135, true);
const all = GROUPS.flatMap((g) => g[5].map((x) => x[1]));
eq('겹치는 문구 없음', all.filter((x, i) => all.indexOf(x) !== i), []);
eq('틀 기호가 남지 않음', all.flatMap((t) => [MS.fill(t, ''), MS.fill(t, '지민')]).filter((t) => /[[\]{}|]|\s{2}|^[ ,]|undefined/.test(t)), []);
eq('뻔한 말 없음', all.filter((t) => /소중한 당신|행복이 가득|행복 가득|빛나는|꽃길|축복|—/.test(t)), []);
eq('케이크는 짧게', GROUPS.find((g) => g[0] === 'cake')[5].map((x) => MS.fill(x[1], '')).filter((t) => t.length > 14), []);
console.log(`축하 문구 시험: ${pass} 통과, ${fail} 실패 (문구 ${COUNT}개)`);
if (fail) process.exit(1);
