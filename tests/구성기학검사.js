/* 구성(九星) 계산 검사 — 실행: node tests/구성기학검사.js
 * 앱이 쓰는 파일(js/vendor/*.min.js, js/kyusei.js)을 그대로 불러와 기준표와 대조한다. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Date, Math, JSON, Object, Array, String, Number }; ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx; vm.createContext(ctx);
for (const f of ['js/vendor/lunar.min.js', 'js/vendor/korean-lunar-calendar.min.js', 'js/kyusei.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
const F = ctx.FIL_KYUSEI; let fail = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fail++; console.log('실패:', msg); } };
const S = (birth, btime, cal = 's') => F.calc({ birth, cal, btime });
/* 1) 입춘 시각: 일본 표준시(UTC+9 = 한국 표준시와 같은 시차) 기준표 */
const LC = { 1950: '1950-02-04 18:20', 1951: '1951-02-05 00:13', 1952: '1952-02-05 05:52', 1953: '1953-02-04 11:45', 1954: '1954-02-04 17:30' };
for (const [y, v] of Object.entries(LC)) ok(F.lichunKr(+y) === v, `입춘 ${y}: ${F.lichunKr(+y)} (기준 ${v})`);
/* 2) 입춘 전후 본명성 (기준표: 1950 전 육백·후 오황, 1951 전 오황·후 사록, 1952 전 사록·후 삼벽, 1953 전 삼벽·후 이흑) */
for (const [b, t, h] of [['19500204', '1819', 6], ['19500204', '1821', 5], ['19510205', '0012', 5], ['19510205', '0014', 4], ['19520205', '0551', 4], ['19520205', '0553', 3], ['19530204', '1144', 3], ['19530204', '1146', 2]]) { const r = S(b, t); ok(r.ok && r.sure && r.hon === h, `입춘 전후 ${b} ${t}: ${r.hon} (기준 ${h})`); }
/* 3) 월명성: 2026년(일백수성 해) 기준표 2/4~ 팔백, 3/5~ 칠적, 4/5~ 육백, 5/5~ 오황, 6/6~ 사록, 7/7~ 삼벽 */
for (const [b, g] of [['20260210', 8], ['20260310', 7], ['20260410', 6], ['20260510', 5], ['20260610', 4], ['20260710', 3]]) { const r = S(b, ''); ok(r.ok && r.sure && r.hon === 1 && r.get === g, `월명성 ${b}: ${r.hon}/${r.get} (기준 1/${g})`); }
/* 4) 경칩(월 경계) 당일: 시간 모름 → 확정하지 않음, 시간 있으면 확정 (2026 경칩 22:59) */
{ const r = S('20260305', ''); ok(r.ok && !r.sure && r.ambiguous.before.get === 8 && r.ambiguous.after.get === 7 && r.ambiguous.at.h === 22 && r.ambiguous.at.mi === 59, '경칩 당일 시간 모름'); }
ok(S('20260305', '2258').get === 8 && S('20260305', '2300').get === 7, '경칩 당일 시간 있음');
/* 5) 청명 전후 */
{ const a = S('20260404', ''), b2 = S('20260406', ''); ok((a.sure ? a.get === 7 : true) && b2.sure && b2.get === 6, '청명 전후'); }
/* 6) 입춘 당일 시간 모름 */
{ const r = S('20260204', ''); ok(r.ok && !r.sure && r.ambiguous.before.hon === 2 && r.ambiguous.after.hon === 1, '입춘 당일 시간 모름'); }
/* 7) 경계가 아닌 날 + 1월(소한~입춘 전)은 앞 해 */
{ const r = S('19950315', ''); ok(r.sure && r.hon === 5 && r.get === 1, '1995-03-15'); }
{ const r = S('19950115', ''); ok(r.sure && r.hon === 6 && r.kyear === 1994, '1995-01-15는 1994년의 별'); }
/* 8) 음력(한국천문연구원 기준): 음력 1950-02-01 → 양력 1950-03-19 (중국 음력은 03-18) */
{ const s = F.solarOf({ birth: '19500201', cal: 'l' }); ok(s && s.y === 1950 && s.m === 3 && s.d === 19, '음력 → 양력 한국 기준'); }
/* 9) 윤달: 음력 2017 윤5월 1일 → 2017-06-24, 윤달이 없는 달은 막음 */
{ const s = F.solarOf({ birth: '20170501', cal: 'll' }); ok(s && s.y === 2017 && s.m === 6 && s.d === 24, '윤달 변환'); ok(F.solarOf({ birth: '20170401', cal: 'll' }) === null, '없는 윤달 막기'); }
{ const r = S('20170501', '', 'll'); ok(r.ok && r.basis.solar === '2017-06-24', '윤달 생년월일로 계산'); }
/* 10) 없는 날짜·반복 계산 */
ok(!S('19950229', '').ok, '없는 양력 날짜 막기');
ok(JSON.stringify(S('19880915', '1430')) === JSON.stringify(S('19880915', '1430')), '같은 입력 = 같은 결과');
console.log(fail ? `실패 ${fail} / ${n}` : `통과 ${n} / ${n}`); process.exit(fail ? 1 : 0);
