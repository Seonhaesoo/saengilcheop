/* 초대장 글 시험 */
import { I } from './invite.mjs';
let pass = 0, fail = 0;
const eq = (n, g, w) => { if (JSON.stringify(g) === JSON.stringify(w)) pass++; else { fail++; console.log(`  실패: ${n} → ${JSON.stringify(g)} (맞는 값 ${JSON.stringify(w)})`); } };
eq('받침 없는 이름', I.head('kid', '지우'), ['지우의', '생일파티에 놀러 와!']);
eq('받침 있는 이름', I.head('dol', '하준'), ['하준이의', '첫 생일에 초대합니다']);
eq('영어 이름', I.head('kid', 'Tom')[0], 'Tom의');
eq('오후', I.when('2027-02-14', '14:30'), '2월 14일 일요일 오후 2시 30분');
eq('낮 12시', I.when('2027-05-05', '12:00'), '5월 5일 수요일 낮 12시');
eq('밤 12시', I.when('', '00:00'), '오전 12시');
eq('빈칸', I.when('', ''), '');
eq('글', I.text({ kind: 'chil', name: '아버지', date: '2027-03-20', time: '12:00', place: '한정식집', msg: '오세요' }), '아버지 칠순 잔치에 모십니다\n\n언제: 3월 20일 토요일 낮 12시\n어디서: 한정식집\n\n오세요');
eq('빈칸만 있을 때', I.text({ kind: 'kid', name: '', date: '', time: '', place: '', msg: '' }), '지우의 생일파티에 놀러 와!');
console.log(`초대장 시험: ${pass} 통과, ${fail} 실패`);
if (fail) process.exit(1);
