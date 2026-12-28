/*
 * 핑거인사이트랩 사주 운세 엔진 — 십성 · 세운 · 월운 · 대운 (화면 코드와 분리)
 * ------------------------------------------------------------------
 * 계산 근거
 * - 사주 기둥과 절기: lunar-javascript 1.7.9 (MIT, 6tail) — 연주는 입춘, 월주는 12절 기준. 일주는 그날(야자시 방식, sect 2).
 * - 십성: 일간(나)과 다른 천간의 오행 관계 + 음양이 같은지로 정한다(아래 TEN). 지지는 정기(본기) 천간으로 본다.
 *     같은 오행: 비견(같은 음양) / 겁재(다른 음양)
 *     내가 낳는 오행: 식신 / 상관      내가 이기는 오행: 편재 / 정재
 *     나를 이기는 오행: 편관 / 정관    나를 낳는 오행: 편인 / 정인
 * - 세운: 그해(입춘~) 간지. 월운: 그해 양력 각 달 15일이 속한 절기 달의 간지(월건). 절기는 매달 4~8일경 바뀐다.
 * - 대운: lunar-javascript getYun(성별) — 양남음녀 순행·음남양녀 역행, 출생~다음(이전) 절기까지 일수 ÷ 3 = 시작 나이.
 *   성별이 없으면 대운은 계산하지 않는다.
 * - 같은 입력이면 항상 같은 결과(날짜·난수 사용 없음).
 */
(function (root) {
  'use strict';
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const GAN_EL = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  const ZHI_MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];   // 지지 정기(본기) 천간: 子癸 丑己 寅甲 卯乙 辰戊 巳丙 午丁 未己 申庚 酉辛 戌戊 亥壬
  const GEN = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  const CTRL = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };
  /* 십성 → 묶음(앱의 흐름 문구 키): 비겁 peer · 식상 express · 재성 money · 관성 pressure · 인성 support */
  const TEN = { same: ['비견', '겁재', 'peer'], gen: ['식신', '상관', 'express'], ctrl: ['편재', '정재', 'money'], ctrlBy: ['편관', '정관', 'pressure'], genBy: ['편인', '정인', 'support'] };
  const L = () => (root.Solar && root.Lunar ? root : null);
  const gi = s => GAN.indexOf(s[0]), zi = s => ZHI.indexOf(s[1]);

  function tenGod(dayG, g) {
    if (dayG < 0 || g < 0) return null;
    const a = GAN_EL[dayG], b = GAN_EL[g], samePol = dayG % 2 === g % 2;
    const rel = a === b ? 'same' : GEN[a] === b ? 'gen' : CTRL[a] === b ? 'ctrl' : CTRL[b] === a ? 'ctrlBy' : 'genBy';
    const t = TEN[rel]; return { name: samePol ? t[0] : t[1], cat: t[2], rel };
  }
  const branchGod = (dayG, z) => tenGod(dayG, ZHI_MAIN[z]);
  const gz = s => ({ text: s, g: gi(s), z: zi(s) });

  /* 원국 십성: pillars = { year:{g,z}, month:{g,z}, day:{g,z}, time:{g,z}|null } */
  function natal(P) {
    const d = P.day.g, out = {};
    for (const k of ['year', 'month', 'day', 'time']) {
      const p = P[k]; if (!p) continue;
      out[k] = { stem: k === 'day' ? { name: '일간(나)', cat: null } : tenGod(d, p.g), branch: branchGod(d, p.z) };
    }
    return out;
  }
  /* 세운: 그해 간지와 일간 기준 십성 */
  function yearLuck(dayG, year) {
    const LL = L(); if (!LL) return null;
    const s = LL.Solar.fromYmd(year, 6, 1).getLunar().getYearInGanZhiByLiChun(), x = gz(s);
    return { year, gz: s, stem: tenGod(dayG, x.g), branch: branchGod(dayG, x.z) };
  }
  /* 월운: 양력 1~12월, 각 달 15일이 속한 절기 달의 월건 */
  const JIE = ['小寒', '立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪'];
  function monthLuck(dayG, year) {
    const LL = L(); if (!LL) return [];
    const tb = LL.Lunar.fromSolar(LL.Solar.fromYmd(year, 6, 1)).getJieQiTable();
    const out = [];
    for (let m = 1; m <= 12; m++) {
      const s = LL.Solar.fromYmd(year, m, 15).getLunar().getMonthInGanZhiExact(), x = gz(s), j = tb[JIE[m - 1]];
      const from = j && j.getYear() === year && j.getMonth() === m ? `${m}/${j.getDay()}` : '';
      out.push({ m, gz: s, stem: tenGod(dayG, x.g), branch: branchGod(dayG, x.z), from });
    }
    return out;
  }
  /* 대운: 성별 'm' | 'f'. birth = { y,m,d,h,mi } (보정된 시각) */
  function daeun(birth, gender, count = 9) {
    const LL = L(); if (!LL || !birth || (gender !== 'm' && gender !== 'f')) return null;
    let ec; try { ec = LL.Solar.fromYmdHms(birth.y, birth.m, birth.d, birth.h, birth.mi, 0).getLunar().getEightChar(); ec.setSect(root.FIL_CONFIG && root.FIL_CONFIG.saju && root.FIL_CONFIG.saju.yajasi === 'same' ? 2 : 1); } catch (_) { return null; }
    const dayG = gi(ec.getDay()), yun = ec.getYun(gender === 'm' ? 1 : 0);
    const list = yun.getDaYun(count + 1).filter(x => x.getGanZhi()).map(x => { const g = gz(x.getGanZhi()); return { age: x.getStartAge(), endAge: x.getEndAge(), year: x.getStartYear(), gz: x.getGanZhi(), stem: tenGod(dayG, g.g), branch: branchGod(dayG, g.z) }; });
    return { forward: yun.isForward(), start: { y: yun.getStartYear(), m: yun.getStartMonth(), d: yun.getStartDay() }, list: list.slice(0, count) };
  }
  const currentDaeun = (D, year) => D && D.list.find(x => x.year <= year && year < x.year + 10) || null;

  root.FIL_SAJU = Object.freeze({ version: 'SAJU-FORTUNE-2026.12.28-v1', GAN, ZHI, tenGod, branchGod, natal, yearLuck, monthLuck, daeun, currentDaeun, ZHI_MAIN });
})(typeof window !== 'undefined' ? window : globalThis);
