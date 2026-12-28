/* node tests/사주세기검사.js — 지장간 표·오행 세기·신강/신약·자시 날짜 기준 확인 */
const path = require('path');
const L = require(path.join(__dirname, '../js/vendor/lunar.min.js'));
const S = require(path.join(__dirname, '../js/saju-strength.js'));
const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗', m); } };
/* 1) 지장간 구성이 lunar-javascript(藏干)와 같은지, 일수 합 30, 정기(마지막)가 라이브러리 첫 글자(본기)와 같은지 */
const seen = {};
for (let y = 1990; y < 2000 && Object.keys(seen).length < 12; y++) for (let m = 1; m <= 12; m++) {
  const e = L.Solar.fromYmd(y, m, 15).getLunar().getEightChar();
  [[e.getMonthZhi(), e.getMonthHideGan()], [e.getDayZhi(), e.getDayHideGan()], [e.getYearZhi(), e.getYearHideGan()]].forEach(([z, hg]) => { seen[z] = hg; });
}
for (const z of ZHI) {
  const zi = ZHI.indexOf(z), mine = S.HIDDEN[zi].map(([g]) => GAN[g]), lib = seen[z];
  ok(lib && lib.every(g => mine.includes(g)), `지장간 구성 ${z}: 라이브러리 ${lib}가 월률분야 ${mine} 안에 있어야`);
  ok(S.HIDDEN[zi].reduce((t, [, d]) => t + d, 0) === 30, `${z} 일수 합 30`);
  ok(lib && GAN[S.mainOf(zi)] === lib[0], `${z} 정기 ${GAN[S.mainOf(zi)]} vs ${lib && lib[0]}`);
}
/* 2) 600개 날짜: 세기 합 100%, 반복 동일, 구간 5단계 안 */
const pp = s => ({ g: GAN.indexOf(s[0]), z: ZHI.indexOf(s[1]) }), lv = {};
for (let i = 0; i < 600; i++) {
  const so = L.Solar.fromYmdHms(1950 + (i % 70), 1 + (i % 12), 1 + (i * 7) % 28, (i * 5) % 24, 0, 0), e = so.getLunar().getEightChar(); e.setSect(1);
  const P = { year: pp(e.getYear()), month: pp(e.getMonth()), day: pp(e.getDay()), time: i % 5 ? pp(e.getTime()) : null };
  const a = S.analyze(P), b = S.analyze(JSON.parse(JSON.stringify(P)));
  const sum = Object.values(a.pct).reduce((t, v) => t + v, 0);
  ok(Math.abs(sum - 100) < 0.6, `합 100% (${sum})`); ok(JSON.stringify(a) === JSON.stringify(b), '반복 동일');
  ok(['weak2', 'weak1', 'mid', 'strong1', 'strong2'].includes(a.level), '구간'); lv[a.level] = (lv[a.level] || 0) + 1;
}
/* 3) 기준 예시: 丙子년 丁酉월 癸丑일 乙卯시 */
const ex = S.analyze({ year: pp('丙子'), month: pp('丁酉'), day: pp('癸丑'), time: pp('乙卯') });
ok(ex.me === 'water' && ex.mom === 'metal', '예시 일간 수, 인성 금'); ok(ex.deukryeong === true, '예시 득령(酉 정기 辛 = 금, 나를 살림)');
console.log('예시 세기', JSON.stringify(ex.pct), '나를 돕는 기운', ex.ratio + '%', ex.level);
/* 4) 자시 날짜 기준: 밤 11시 30분은 전통(sect 1)이면 다음 날 일주 */
const d1 = L.Solar.fromYmdHms(2026, 12, 28, 23, 30, 0).getLunar().getEightChar(); d1.setSect(1);
const d2 = L.Solar.fromYmdHms(2026, 12, 29, 9, 0, 0).getLunar().getEightChar(); d2.setSect(1);
ok(d1.getDay() === d2.getDay(), `23:30 출생 = 다음 날 일주 (${d1.getDay()} / ${d2.getDay()})`);
console.log('신강·신약 분포(600):', JSON.stringify(lv));
console.log(`통과 ${pass} · 실패 ${fail}`); process.exit(fail ? 1 : 0);
