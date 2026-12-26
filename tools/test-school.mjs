/* 생일첩 — 학년·입학 연도·법적 나이 계산 테스트 (node tools/test-school.mjs) */
import { schoolOf, gradeOn, gradeList, legalAges, schoolYearOf, isEarly, EARLY_LAST_YEAR, seasonYears, gradeInYear, agesInYear, entryText, cvRows } from '../data/school.mjs';
import { schoolTitle, schoolDesc, SCHOOL_Y0 } from './school.mjs';
import { pensionAge } from '../data/meta.mjs';

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) pass++; else { fail++; console.log(`FAIL ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); }
};
const T = { y: 2026, m: 9, d: 8 };   /* 고정 기준일 — 오늘과 무관하게 같은 답이 나와야 한다 */

/* 입학·졸업 연도 */
eq('2015년생 초등 입학', schoolOf(2015).elem, 2022);
eq('2015년생 초등 졸업', schoolOf(2015).elemGrad, 2028);
eq('2015년생 중1', schoolOf(2015).mid, 2028);
eq('2015년생 고1', schoolOf(2015).high, 2031);
eq('2015년생 수능', schoolOf(2015).suneung, 2033);
eq('2015년생 고등 졸업', schoolOf(2015).hsGrad, 2034);
eq('2015년생 대학 입학·학번', [schoolOf(2015).univ, schoolOf(2015).hakbun], [2034, '34']);
eq('2015년생 대학 졸업', schoolOf(2015).univGrad, 2038);
eq('2002년 5월생 입학', schoolOf(2002, 5).elem, 2009);
eq('2002년 5월생 빠른 아님', schoolOf(2002, 5).early, false);
eq('2002년 1월생 빠른 02', [schoolOf(2002, 1).early, schoolOf(2002, 1).elem, schoolOf(2002, 1).hakbun], [true, 2008, '20']);
eq('2002년 2월생 빠른 02', schoolOf(2002, 2).elem, 2008);
eq('2002년 3월생 정상', schoolOf(2002, 3).elem, 2009);
eq('2003년 1월생 — 법 기준 2010년 (조기입학은 페이지에서 따로 설명)', [schoolOf(2003, 1).early, schoolOf(2003, 1).elem], [false, 2010]);
eq('2004년 1월생 2011년', schoolOf(2004, 1).elem, 2011);
eq('1995년 2월생 빠른 95 → 13학번', [schoolOf(1995, 2).elem, schoolOf(1995, 2).hakbun], [2001, '13']);
eq('1995년 5월생 → 14학번', [schoolOf(1995, 5).elem, schoolOf(1995, 5).hakbun], [2002, '14']);
eq('빠른 년생 마지막 연도', EARLY_LAST_YEAR, 2002);
eq('isEarly 경계', [isEarly(2002, 2), isEarly(2002, 3), isEarly(2003, 1), isEarly(1990, 1)], [true, false, false, true]);
eq('학번 두 자리', [schoolOf(1980).hakbun, schoolOf(1981).hakbun, schoolOf(2007).hakbun], ['99', '00', '26']);

/* 학년도·지금 학년 */
eq('학년도 9월', schoolYearOf({ y: 2026, m: 9, d: 8 }), 2026);
eq('학년도 2월', schoolYearOf({ y: 2027, m: 2, d: 1 }), 2026);
eq('학년도 3월 1일', schoolYearOf({ y: 2027, m: 3, d: 1 }), 2027);
eq('2015년생 2026년 9월 → 초5', [gradeOn(2015, T).label, gradeOn(2015, T).short, gradeOn(2015, T).k], ['초등학교 5학년', '초5', 4]);
eq('2015년생 2027년 1월 → 아직 초5', gradeOn(2015, { y: 2027, m: 1, d: 10 }).label, '초등학교 5학년');
eq('2015년생 2027년 3월 → 초6', gradeOn(2015, { y: 2027, m: 3, d: 2 }).label, '초등학교 6학년');
eq('2019년생 2026년 → 초1', gradeOn(2019, T).label, '초등학교 1학년');
eq('2013년생 2026년 → 중1', gradeOn(2013, T).label, '중학교 1학년');
eq('2008년생 2026년 → 고3', [gradeOn(2008, T).label, gradeOn(2008, T).stage], ['고등학교 3학년', 'high']);
eq('2020년생 2026년 → 미취학, 내년 입학', [gradeOn(2020, T).stage, gradeOn(2020, T).detail], ['pre', '내년 3월 초등학교 입학 (예비 초등학생)']);
eq('2020년생 2027년 1월 → 올해 입학', gradeOn(2020, { y: 2027, m: 1, d: 5 }).detail, '올해 3월 초등학교 입학');
eq('2026년생 → 미취학', gradeOn(2026, T).stage, 'pre');
eq('2027년생 → 출생 전', gradeOn(2027, T).stage, 'unborn');
eq('2007년생 2026년 → 대학 1학년', [gradeOn(2007, T).stage, gradeOn(2007, T).label], ['univ', '대학 1학년']);
eq('2000년생 2026년 → 졸업', gradeOn(2000, T).stage, 'done');
eq('빠른 02 (base 2001) 2026년 → 졸업', gradeOn(schoolOf(2002, 1).base, T).stage, 'done');
eq('학년 목록 12개', gradeList(2015).length, 12);
eq('학년 목록 고3 연도', gradeList(2015)[11], { k: 11, year: 2033, school: '고등학교', grade: 3, label: '고등학교 3학년', short: '고3', last: true });

/* 두 학년도 — 10월~2월은 다음 학년도를 앞세운다 */
const N = { y: 2026, m: 11, d: 21 };
eq('2026년 11월 → 2026·2027, 2027 앞세움', seasonYears(N), { now: 2026, next: 2027, focus: 2027, other: 2026, pair: [2026, 2027] });
eq('2026년 9월 → 2026 앞세움', [seasonYears(T).focus, seasonYears(T).other], [2026, 2027]);
eq('2027년 1월 → 아직 2026학년도, 2027 앞세움', [seasonYears({ y: 2027, m: 1, d: 5 }).now, seasonYears({ y: 2027, m: 1, d: 5 }).focus], [2026, 2027]);
eq('2027년 3월 → 2027·2028, 2027 앞세움', [seasonYears({ y: 2027, m: 3, d: 1 }).pair, seasonYears({ y: 2027, m: 3, d: 1 }).focus], [[2027, 2028], 2027]);
eq('2027년 10월 → 2028 앞세움', seasonYears({ y: 2027, m: 10, d: 1 }).focus, 2028);
eq('2019년생 2026학년도 초1 · 2027학년도 초2', [gradeInYear(2019, 2026).label, gradeInYear(2019, 2027).label], ['초등학교 1학년', '초등학교 2학년']);
eq('2020년생 2027학년도 초등 입학', [gradeInYear(2020, 2026).stage, gradeInYear(2020, 2027).label, schoolOf(2020).elem], ['pre', '초등학교 1학년', 2027]);
eq('2015년생 2027학년도 초6', gradeInYear(2015, 2027).label, '초등학교 6학년');
eq('2008년생 2027학년도 대1', gradeInYear(2008, 2027).label, '대학 1학년');
eq('2019년생 2027년 나이', agesInYear(2019, 2027), { year: 2027, yeon: 8, se: 9, manLo: 7, manHi: 8, man: '7~8' });
eq('2026년생 2026년 나이 0세', [agesInYear(2026, 2026).man, agesInYear(2026, 2027).man], ['0', '0~1']);

/* 법적 기준 나이 */
const L = Object.fromEntries(legalAges(2008).map((r) => [r.key, r]));
eq('2008년생 주민등록증', [L.id.age, L.id.year], [17, 2025]);
eq('2008년생 투표·운전면허·혼인 만 18', [L.vote.year, L.drive.year, L.marry.year], [2026, 2026, 2026]);
eq('2008년생 원동기 만 16', L.moped.year, 2024);
eq('2008년생 성년 만 19', [L.adult.year, L.adult.from], [2027, '2027년 생일부터']);
eq('2008년생 술·담배 연나이 19 → 1월 1일부터', [L.youth.basis, L.youth.from], ['연', '2027년 1월 1일부터']);
eq('2008년생 병역판정검사 19세 되는 해', L.draft.year, 2027);
eq('2008년생 만 65세', L.senior.year, 2073);
eq('2008년생 국민연금 수급 만 65', [L.pension.age, L.pension.year], [65, 2073]);
eq('연금 수급 연령 구간', [pensionAge(1952), pensionAge(1953), pensionAge(1956), pensionAge(1957), pensionAge(1960), pensionAge(1961), pensionAge(1964), pensionAge(1965), pensionAge(1968), pensionAge(1969)], [60, 61, 61, 62, 62, 63, 63, 64, 64, 65]);
eq('1960년생 연금 수급 2022년', legalAges(1960).find((r) => r.key === 'pension').year, 2022);

/* 제목·설명 — 형식과 길이 */
eq('2015년생 제목 (9월)', schoolTitle(2015, T), '2015년생 2026년 몇 학년? 초등학교 5학년(2027년 초6) — 입학 2022년·졸업 2034년, 만 나이 (15년생)');
eq('2015년생 제목 (11월, 2027 앞세움)', schoolTitle(2015, N), '2015년생 2027년 몇 학년? 초등학교 6학년(2026년 초5) — 입학 2022년·졸업 2034년, 만 나이 (15년생)');
eq('2019년생 제목 (11월)', schoolTitle(2019, N), '2019년생 2027년 몇 학년? 초등학교 2학년(2026년 초1) — 입학 2026년·졸업 2038년, 만 나이 (19년생)');
eq('2020년생 제목 (11월, 입학)', schoolTitle(2020, N), '2020년생 2027년 몇 학년? 초등학교 입학(초1) — 2026년 미취학, 만 6~7세·고등 졸업 2039년 (20년생)');
eq('2002년생 제목 (11월)', schoolTitle(2002, N), '2002년생 나이는? 2027년 만 24~25세(2026년 23~24세) — 입학 2009년·졸업 2021년·21학번');
eq('2022년생 제목 (11월)', schoolTitle(2022, N), '2022년생 몇 학년? 2027년 미취학(만 4~5세) — 초등학교 입학 2029년 3월·고등 졸업 2041년 (22년생)');
eq('2015년생 2027년 1월 제목도 2027 앞세움', schoolTitle(2015, { y: 2027, m: 1, d: 10 }).startsWith('2015년생 2027년 몇 학년? 초등학교 6학년(2026년 초5)'), true);
eq('2015년생 2027년 3월 제목은 2027·2028', schoolTitle(2015, { y: 2027, m: 3, d: 1 }).startsWith('2015년생 2027년 몇 학년? 초등학교 6학년(2028년 중1)'), true);
let longTitle = 0, longDesc = 0;
for (let y = SCHOOL_Y0; y <= T.y; y++) {
  for (const t of [T, N, { y: 2027, m: 1, d: 10 }, { y: 2027, m: 3, d: 1 }, { y: 2027, m: 10, d: 1 }]) {
    const title = schoolTitle(y, t), desc = schoolDesc(y, t, '푸른 뱀띠');
    if (title.length > 70) { longTitle++; console.log(`제목 ${title.length}자: ${title}`); }
    if (desc.length > 160) { longDesc++; console.log(`설명 ${desc.length}자: ${desc}`); }
  }
}
eq('제목 70자 이하 (1950~올해 × 기준일 5종)', longTitle, 0);
eq('설명 160자 이하', longDesc, 0);
eq('2002년생 설명에 빠른 02', schoolDesc(2002, T, '검은 말띠').includes('빠른 02(2008년 입학·20학번)'), true);
eq('2003년생 설명에 조기입학', schoolDesc(2003, T, '푸른 양띠').includes('조기입학 시 2002년생과 같은 학년'), true);
eq('2019년생 설명에 두 학년도', schoolDesc(2019, N, '노란 돼지띠').startsWith('2019년생은 2027학년도(2027년 3월~2028년 2월) 초등학교 2학년, 2026학년도 초등학교 1학년. 2027년 만 7~8세(연나이 8세)'), true);

/* 이력서용 학력 — 학년초 4월(1961년까지)·국민학교 이름·브라우저 쪽(src/js/school-cv.js)과 같은 답 */
eq('1954년생 4월 입학, 1955년생 3월 입학', [entryText(schoolOf(1954).elem), entryText(schoolOf(1955).elem)], ['1961년 4월', '1962년 3월']);
eq('1955년 3월생은 1961년 4월 입학, 1956년 3월생은 1963년', [schoolOf(1955, 3).elem, schoolOf(1955, 4).elem, schoolOf(1956, 3).elem, schoolOf(1956, 2).elem], [1961, 1962, 1963, 1962]);
eq('1970년생 이력서', cvRows(1970), [{ name: '국민학교', a: [1977, 3], z: [1983, 2] }, { name: '중학교', a: [1983, 3], z: [1986, 2] }, { name: '고등학교', a: [1986, 3], z: [1989, 2] }, { name: '대학교', a: [1989, 3], z: [1993, 2] }]);
eq('1983·1984년생 초등 이름', [cvRows(1983)[0].name, cvRows(1984)[0].name, cvRows(1984, { early: true })[0].name], ['국민학교', '초등학교', '국민학교']);
eq('재수 1·휴학 2·4년제', cvRows(1991, { re: 1, mil: 2 })[3], { name: '대학교', a: [2011, 3], z: [2017, 2] });
eq('고졸은 세 줄', cvRows(1970, { col: 0 }).length, 3);
const winBak = globalThis.window; delete globalThis.window;
await import('../src/js/school-cv.js');
let cvDiff = 0;
for (let y = 1950; y <= 2008; y++) for (const early of [0, 1]) for (const col of [0, 2, 3, 4]) for (const re of [0, 1, 2]) for (const mil of [0, 2, 3]) {
  if (JSON.stringify(globalThis.__cvRows(y, { early, col, re, mil })) !== JSON.stringify(cvRows(y, { early: !!early, col, re, mil }))) cvDiff++;
}
eq('브라우저 계산과 같음 (1950~2008 × 모든 고르기)', cvDiff, 0);
if (winBak !== undefined) globalThis.window = winBak;

console.log(`${fail ? 'FAIL' : 'PASS'} — ${pass} 통과, ${fail} 실패`);
process.exit(fail ? 1 : 0);
