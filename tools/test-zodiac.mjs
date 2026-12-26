/* 별자리 궁합 시험 — 칸 수, 짝 풀이, 모든 짝에 글이 있는지, 바퀴 그림 */
import { Z, WORDS, rank } from './zodiac.mjs';
import { ZODIAC } from '../data/meta.mjs';
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) pass++; else { fail++; console.log(`  실패: ${n}`, x ?? ''); } };
ok('차례가 자료와 같음', JSON.stringify(Z.KEYS) === JSON.stringify(ZODIAC.map((z) => z.slug)), ZODIAC.map((z) => z.slug).join());
ok('칸 수', Z.gap('aries', 'leo') === 4 && Z.gap('aries', 'sagittarius') === 4 && Z.gap('aries', 'libra') === 6 && Z.gap('aquarius', 'capricorn') === 1 && Z.gap('leo', 'leo') === 0 && Z.gap('aries', 'cancer') === 3);
let bad = 0, four = 0;
for (const a of ZODIAC) for (const b of ZODIAC) { const r = Z.match(a.slug, b.slug, a.el, b.el), q = Z.match(b.slug, a.slug, b.el, a.el); if (!r.pair || !r.love || !r.work || !r.care || JSON.stringify(r) !== JSON.stringify(q)) bad++; if (r.gap === 4 && a.el !== b.el) four++; }
ok('144쌍 모두 풀이가 있고 순서를 바꿔도 같음', bad === 0, bad);
ok('네 칸 떨어지면 같은 원소', four === 0, four);
ok('낱말 셋씩', ZODIAC.every((z) => WORDS[z.slug] && WORDS[z.slug].length === 3));
ok('차례표', rank('leo').slice(0, 2).map((x) => x.z.slug).sort().join() === 'aries,sagittarius');
ok('바퀴 그림', (Z.wheel(ZODIAC, 'leo', 'aries').match(/<circle/g) || []).length === 13);
console.log(`별자리: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
