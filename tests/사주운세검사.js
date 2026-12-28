/* 사주 운세·구성기학 연운 검사 — 실행: node tests/사주운세검사.js
 * 앱이 쓰는 파일(js/vendor/lunar.min.js, js/vendor/korean-lunar-calendar.min.js, js/kyusei.js, js/saju-fortune.js)을 그대로 불러와 확인한다. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Date, Math, JSON, Object, Array, String, Number }; ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx; vm.createContext(ctx);
for (const f of ['js/vendor/lunar.min.js', 'js/vendor/korean-lunar-calendar.min.js', 'js/kyusei.js', 'js/saju-fortune.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
const S = ctx.FIL_SAJU, K = ctx.FIL_KYUSEI, LJ = ctx; let n = 0, fail = 0;
const ok = (c, m) => { n++; if (!c) { fail++; console.log('실패:', m); } };
const KO = { 比肩: '비견', 劫财: '겁재', 食神: '식신', 伤官: '상관', 偏财: '편재', 正财: '정재', 七杀: '편관', 正官: '정관', 偏印: '편인', 正印: '정인' };
/* 1) 원국 십성: 자체 계산 = lunar-javascript 십성 (1950~2010년 600개 날짜) */
for (let i = 0; i < 600; i++) {
  const t = Date.UTC(1950, 0, 1) + i * 37 * 86400000 + (i % 24) * 3600000, d = new Date(t);
  const ec = LJ.Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), 30, 0).getLunar().getEightChar(); ec.setSect(2);
  const P = {}; for (const [k, s] of [['year', ec.getYear()], ['month', ec.getMonth()], ['day', ec.getDay()], ['time', ec.getTime()]]) P[k] = { g: S.GAN.indexOf(s[0]), z: S.ZHI.indexOf(s[1]) };
  const N = S.natal(P);
  ok(N.year.stem.name === KO[ec.getYearShiShenGan()] && N.month.stem.name === KO[ec.getMonthShiShenGan()] && N.time.stem.name === KO[ec.getTimeShiShenGan()], `십성 ${d.toISOString()} ${N.year.stem.name}/${ec.getYearShiShenGan()}`);
}
/* 2) 2027 정미년 월건: 정(丁)년은 임인(壬寅)월부터 — 2월~12월 壬寅 癸卯 甲辰 乙巳 丙午 丁未 戊申 己酉 庚戌 辛亥 壬子, 1월은 전년 辛丑 */
{ const ML = S.monthLuck(0, 2027).map(x => x.gz).join(' '); ok(ML === '辛丑 壬寅 癸卯 甲辰 乙巳 丙午 丁未 戊申 己酉 庚戌 辛亥 壬子', '2027 월건 ' + ML); }
ok(S.yearLuck(0, 2027).gz === '丁未', '2027 세운 丁未');
/* 3) 대운 순행·역행: 양년 남자·음년 여자 순행, 음년 남자·양년 여자 역행 (1995 乙亥 = 음년) */
ok(S.daeun({ y: 1995, m: 3, d: 15, h: 12, mi: 0 }, 'm').forward === false && S.daeun({ y: 1995, m: 3, d: 15, h: 12, mi: 0 }, 'f').forward === true, '1995 대운 방향');
ok(S.daeun({ y: 1994, m: 3, d: 15, h: 12, mi: 0 }, 'm').forward === true, '1994(甲戌 양년) 남자 순행');
ok(S.daeun({ y: 1995, m: 3, d: 15, h: 12, mi: 0 }, '') === null, '성별 없으면 대운 없음');
/* 4) 구성기학 연운: 2026 일백(1) 가운데, 2027 구자(9) 가운데 · 구자 판: 서북1 서2 동북3 남4 북5 서남6 동7 동남8 */
ok(K.honmeiOf(2026) === 1 && K.honmeiOf(2027) === 9, '그해 가운데 별');
const want = { 1: 'nw', 2: 'w', 3: 'ne', 4: 's', 5: 'n', 6: 'sw', 7: 'e', 8: 'se', 9: 'center' };
for (const [st, pl] of Object.entries(want)) ok(K.yearFortune(2027, +st).palace === pl, `2027 ${st} → ${pl}`);
/* 5) 2027 월반: 3·6·9년 인월(2월)은 오황(5)부터 한 달에 하나씩 줄어듦 */
{ const ML = K.monthFortunes(2027, 5).map(x => x.center).join(','); ok(ML === '5,4,3,2,1,9,8,7,6,5,4,3', '2027 월반 가운데 별 ' + ML); }
/* 6) 같은 입력 = 같은 결과 */
ok(JSON.stringify(S.monthLuck(3, 2027)) === JSON.stringify(S.monthLuck(3, 2027)) && JSON.stringify(K.monthFortunes(2027, 5)) === JSON.stringify(K.monthFortunes(2027, 5)), '반복 동일');
console.log(fail ? `실패 ${fail} / ${n}` : `통과 ${n} / ${n}`); process.exit(fail ? 1 : 0);
