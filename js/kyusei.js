/*
 * 핑거인사이트랩 구성(九星) 계산 엔진 — 화면 코드와 분리된 독립 모듈
 * ------------------------------------------------------------------
 * 계산하는 것: 본명성(태어난 해의 별), 월명성(태어난 달의 별), 각 별의 오행
 * 계산하지 않는 것: 일명성·연운·월운·방위 (초기 범위 밖)
 *
 * [계산 기준]
 * 1) 해의 경계 = 입춘(立春) 시각, 달의 경계 = 12절(節) 시각
 *    입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설·소한
 *    → 2월 4일 같은 고정 날짜를 쓰지 않는다.
 * 2) 절기 시각: lunar-javascript 1.7.9 (MIT, 6tail)의 천문 계산(수성만년력 寿星天文历 알고리즘)
 *    → 이 라이브러리는 베이징 시각(UTC+8)으로 주므로 UTC로 바꿔 비교한다.
 *    검증: 1950~1954년 입춘 시각이 일본 표준시(UTC+9, 한국 표준시와 같은 시차) 기준표와 분 단위로 일치.
 * 3) 출생 시각: 한국 시계 시각(입력값)을 그 날짜의 한국 표준시 시차로 UTC로 바꾼다.
 *    - 기본 UTC+9 (KST)
 *    - 1954-03-21 ~ 1961-08-09: UTC+8:30
 *    - 서머타임 1987-05-10 02:00 ~ 1987-10-11 03:00, 1988-05-08 02:00 ~ 1988-10-09 03:00: UTC+10
 *    - 1948~1951, 1955~1960 서머타임은 반영하지 않음 → 그 해에 경계 시각과 90분 안이면 주의 안내
 * 4) 본명성 = (11 − (구성 연도 mod 9)) mod 9, 0이면 9
 *    검증: 2026 → 1(일백수성), 1995 → 5(오황토성), 1950 → 5, 1951 → 4, 1953 → 2
 * 5) 월명성 = 본명성 묶음별 인월(입춘~경칩 전) 시작 별에서 달마다 1씩 줄어듦(1 다음은 9)
 *    - 본명성 1·4·7 → 인월 8
 *    - 본명성 3·6·9 → 인월 5
 *    - 본명성 2·5·8 → 인월 2
 *    검증: 2026(일백수성 해) 2/4~ 팔백, 3/5~ 칠적, 4/5~ 육백, 5/5~ 오황, 6/6~ 사록, 7/7~ 삼벽
 * 6) 음력 → 양력: korean-lunar-calendar 0.4.0 (MIT, 한국천문연구원 기준 표 내장, 1000~2050)
 *    → 중국 음력과 날짜가 다른 달이 있어(1920~2049년 59개월) 한국 기준 표를 쓴다.
 * 7) 출생 시각을 모르면: 그날 0:00과 23:59 결과가 다르면(그날 절기가 바뀜) 확정하지 않고
 *    두 후보와 경계 시각을 돌려준다(ambiguous).
 */
(function (root) {
  'use strict';
  const STARS = {
    1: { name: '일백수성', hanja: '一白水星', el: 'water' },
    2: { name: '이흑토성', hanja: '二黒土星', el: 'earth' },
    3: { name: '삼벽목성', hanja: '三碧木星', el: 'wood' },
    4: { name: '사록목성', hanja: '四緑木星', el: 'wood' },
    5: { name: '오황토성', hanja: '五黄土星', el: 'earth' },
    6: { name: '육백금성', hanja: '六白金星', el: 'metal' },
    7: { name: '칠적금성', hanja: '七赤金星', el: 'metal' },
    8: { name: '팔백토성', hanja: '八白土星', el: 'earth' },
    9: { name: '구자화성', hanja: '九紫火星', el: 'fire' }
  };
  const EL_KO = { wood: '목(木)', fire: '화(火)', earth: '토(土)', metal: '금(金)', water: '수(水)' };
  /* 12절: 구성 달 순서(0 = 인월). 한자는 lunar-javascript가 쓰는 간체 이름 */
  const JIE = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒'];
  const JIE_KO = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한'];
  const JIE_ALIAS = { LI_CHUN: '立春', JING_ZHE: '惊蛰', DA_XUE: '大雪', XIAO_HAN: '小寒' };
  const MONTH_START = { 1: 8, 4: 8, 7: 8, 3: 5, 6: 5, 9: 5, 2: 2, 5: 2, 8: 2 };
  const BJT = 8 * 60;   // lunar-javascript 절기 시각의 시차(분)

  const lib = () => (root.Solar && root.Lunar ? { Solar: root.Solar, Lunar: root.Lunar } : null);
  const KLC = () => root.KoreanLunarCalendar || null;
  const pad = n => String(n).padStart(2, '0');

  /* 한국 시계 시각 → 그 시점의 UTC 시차(분) */
  function krOffset(y, m, d, h, mi) {
    const k = ((y * 100 + m) * 100 + d) * 10000 + h * 100 + mi;
    if (k >= 198705100200 && k < 198710110300) return 600;
    if (k >= 198805080200 && k < 198810090300) return 600;
    if (k >= 195403210000 && k <= 196108092359) return 510;
    return 540;
  }
  const unmodeledDst = y => (y >= 1948 && y <= 1951) || (y >= 1955 && y <= 1960);
  const toUtc = (y, m, d, h, mi) => Date.UTC(y, m - 1, d, h, mi) - krOffset(y, m, d, h, mi) * 60000;
  function utcToKr(ms) {   // 화면 표시용(그 시점 한국 시차 적용)
    let off = 540; const t = new Date(ms + off * 60000);
    off = krOffset(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes());
    const u = new Date(ms + off * 60000);
    return { y: u.getUTCFullYear(), m: u.getUTCMonth() + 1, d: u.getUTCDate(), h: u.getUTCHours(), mi: u.getUTCMinutes() };
  }

  /* 해당 연도 전후의 12절 시각 목록(UTC ms, 오름차순) */
  const jieCache = {};
  function jieList(y) {
    if (jieCache[y]) return jieCache[y];
    const L = lib(); if (!L) return [];
    const seen = {}, out = [];
    for (const yy of [y - 1, y, y + 1]) {
      const t = L.Lunar.fromSolar(L.Solar.fromYmd(yy, 6, 1)).getJieQiTable();
      for (const key of Object.keys(t)) {
        const name = JIE_ALIAS[key] || key, idx = JIE.indexOf(name); if (idx < 0) continue;
        const s = t[key], ms = Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - BJT * 60000;
        if (seen[ms]) continue; seen[ms] = 1;
        out.push({ idx, name: JIE_KO[idx], ms, solarYear: s.getYear() });
      }
    }
    out.sort((a, b) => a.ms - b.ms);
    return (jieCache[y] = out);
  }
  /* 어느 시점이 속한 구성 연도·달 */
  function periodAt(ms, y) {
    const list = jieList(y); let cur = null;
    for (const j of list) { if (j.ms <= ms) cur = j; else break; }
    if (!cur) return null;
    const kyear = cur.idx === 11 ? cur.solarYear - 1 : cur.solarYear;   // 소한(1월)은 앞 해의 구성 연도
    return { kyear, month: cur.idx, jie: cur };
  }
  const honmeiOf = kyear => { const v = (11 - (((kyear % 9) + 9) % 9)) % 9; return v === 0 ? 9 : v; };
  const getsumeiOf = (hon, month) => { const v = ((MONTH_START[hon] - month - 1) % 9 + 9) % 9 + 1; return v; };
  function starsAt(ms, y) {
    const p = periodAt(ms, y); if (!p) return null;
    const hon = honmeiOf(p.kyear), get = getsumeiOf(hon, p.month);
    return { hon, get, kyear: p.kyear, month: p.month, jie: p.jie };
  }

  /* 음력 → 양력 (한국 기준). leap: 윤달 여부. 없는 날이면 null */
  function lunarToSolar(y, m, d, leap) {
    const K = KLC();
    if (K) {
      const c = new K(); if (!c.setLunarDate(y, m, d, !!leap)) return null;
      const s = c.getSolarCalendar(), l = c.getLunarCalendar();
      if (l.year !== y || l.month !== m || l.day !== d || !!l.intercalation !== !!leap) return null;
      return { y: s.year, m: s.month, d: s.day, src: 'kr' };
    }
    return null;
  }
  function solarOf(b) {   // b = { birth: 'YYYYMMDD', cal: 's'|'l'|'ll' }
    if (!b || !/^\d{8}$/.test(b.birth || '')) return null;
    const y = +b.birth.slice(0, 4), m = +b.birth.slice(4, 6), d = +b.birth.slice(6, 8);
    if (!b.cal || b.cal === 's') { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? { y, m, d } : null; }
    return lunarToSolar(y, m, d, b.cal === 'll');
  }

  /*
   * 계산: { birth, cal, btime('HHMM' 또는 '') } →
   *  { ok, sure, hon, get, kyear, month, jieName, ..., basis } 또는
   *  { ok, sure:false, ambiguous:{ at:{h,mi}, jieName, before:{hon,get}, after:{hon,get} } }
   */
  function calc(b) {
    const sb = solarOf(b); if (!sb || !lib()) return { ok: false };
    const hasT = /^\d{4}$/.test(b.btime || '');
    const basis = { solar: `${sb.y}-${pad(sb.m)}-${pad(sb.d)}`, cal: b.cal || 's', time: hasT ? `${b.btime.slice(0, 2)}:${b.btime.slice(2)}` : '' };
    if (hasT) {
      const h = +b.btime.slice(0, 2), mi = +b.btime.slice(2), ms = toUtc(sb.y, sb.m, sb.d, h, mi), S = starsAt(ms, sb.y); if (!S) return { ok: false };
      const next = jieList(sb.y).find(j => j.ms > ms), near = [S.jie, next].filter(Boolean).map(j => Math.abs(j.ms - ms) / 60000).sort((x, z) => x - z)[0];
      const caution = near <= 2 ? '절기가 바뀌는 시각과 2분 안이라, 시계 오차에 따라 별이 달라질 수 있어요.'
        : unmodeledDst(sb.y) && near <= 90 ? `${sb.y}년에는 서머타임이 있었던 해라, 절기 경계와 가까우면 별이 달라질 수 있어요.` : '';
      return { ok: true, sure: true, ...pack(S), caution, basis };
    }
    const a = starsAt(toUtc(sb.y, sb.m, sb.d, 0, 0), sb.y), z = starsAt(toUtc(sb.y, sb.m, sb.d, 23, 59), sb.y);
    if (!a || !z) return { ok: false };
    if (a.hon === z.hon && a.get === z.get) return { ok: true, sure: true, ...pack(a), caution: '', basis };
    const at = utcToKr(z.jie.ms);
    return { ok: true, sure: false, basis, ambiguous: { at: { h: at.h, mi: at.mi }, jieName: z.jie.name, before: { hon: a.hon, get: a.get }, after: { hon: z.hon, get: z.get } } };
  }
  function pack(S) {
    const at = utcToKr(S.jie.ms);
    return { hon: S.hon, get: S.get, kyear: S.kyear, month: S.month, jieName: S.jie.name, jieAt: `${at.y}-${pad(at.m)}-${pad(at.d)} ${pad(at.h)}:${pad(at.mi)}` };
  }
  /* 오행 관계: same | gen(a가 b를 살림) | genBy(b가 a를 살림) | ctrl(a가 b를 누름) | ctrlBy */
  const GEN = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  const CTRL = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };
  function relation(e1, e2) {
    if (e1 === e2) return 'same';
    if (GEN[e1] === e2) return 'gen'; if (GEN[e2] === e1) return 'genBy';
    if (CTRL[e1] === e2) return 'ctrl'; return 'ctrlBy';
  }
  /* 시험용: 입춘 시각(한국 시각 문자열) */
  function lichunKr(y) { const j = jieList(y).find(x => x.idx === 0 && x.solarYear === y); if (!j) return ''; const t = utcToKr(j.ms); return `${t.y}-${pad(t.m)}-${pad(t.d)} ${pad(t.h)}:${pad(t.mi)}`; }

  /*
   * 연운·월운 (2단계 운세)
   * - 그해(입춘~)의 판 가운데 별 = honmeiOf(그해), 그달(절기~)의 판 가운데 별 = getsumeiOf(그해 별, 달).
   * - 별은 낙서 순서로 날아간다: 가운데 → 서북(乾) → 서(兌) → 동북(艮) → 남(離) → 북(坎) → 서남(坤) → 동(震) → 동남(巽)
   *   → 내 본명성이 그 판에서 놓인 자리 = (내 별 − 가운데 별 + 9) mod 9 번째 자리.
   * - 자리별 뜻은 config.js C.kyusei.palace (해석 문구, 회사 검수 대상).
   */
  const PALACE = ['center', 'nw', 'w', 'ne', 's', 'n', 'sw', 'e', 'se'];
  const palaceOf = (centerStar, myStar) => PALACE[((myStar - centerStar) % 9 + 9) % 9];
  function yearFortune(year, hon) { const c = honmeiOf(year); return { year, center: c, palace: palaceOf(c, hon) }; }
  function monthFortunes(kyear, hon) {
    const yc = honmeiOf(kyear), list = jieList(kyear).filter(j => (j.idx === 11 ? j.solarYear - 1 : j.solarYear) === kyear).sort((a, b) => a.ms - b.ms);
    return list.map(j => { const c = getsumeiOf(yc, j.idx), t = utcToKr(j.ms); return { month: j.idx, jie: j.name, from: `${t.m}/${t.d}`, fromY: t.y, center: c, palace: palaceOf(c, hon) }; });
  }
  root.FIL_KYUSEI = Object.freeze({ version: 'KYUSEI-2026.12.28-v2', STARS, EL_KO, JIE_KO, PALACE, calc, solarOf, lunarToSolar, honmeiOf, getsumeiOf, relation, lichunKr, krOffset, palaceOf, yearFortune, monthFortunes });
})(typeof window !== 'undefined' ? window : globalThis);
