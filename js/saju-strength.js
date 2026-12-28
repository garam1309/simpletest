/* 사주 오행 세기 · 신강/신약 (화면 코드와 분리된 계산 전용 파일)
 * 전통 명리 기준
 *  ① 지장간(地藏干): 지지 속에 숨은 천간. 여기(餘氣)까지 넣는 월률분야(月律分野)의 일수(30일 기준)로 비중을 나눠요.
 *     (만세력 라이브러리는 여기를 뺀 표를 써서 子·卯·酉·午·亥의 여기가 빠져 있어요. 정기·중기는 같아요)
 *     예) 丑 = 癸 9일 · 辛 3일 · 己 18일 → 지지 하나의 힘을 0.3 · 0.1 · 0.6으로 나눔
 *  ② 월령(月令): 태어난 달의 지지(월지)가 사주 전체에서 힘이 가장 커요. 월지는 다른 글자의 3배로 셈.
 *  ③ 신강·신약: 일간(나)을 돕는 기운(비겁 = 같은 오행, 인성 = 나를 살리는 오행)이 일간을 뺀 전체에서 차지하는 비율.
 *     득령(월지 정기가 나를 도움) · 득지(일지 정기가 나를 도움) · 득세(천간에 나를 돕는 글자) 여부도 함께 알려 줘요.
 * 점수 기준(천간 10 · 지지 10 · 월지 ×3)과 구간 경계는 회사 검수 전 초안이에요. 같은 입력이면 항상 같은 결과. */
(function (root) {
  'use strict';
  const VERSION = 'SAJU-STR-2026.12.28-v1';
  const GAN_EL = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  const EL5 = ['wood', 'fire', 'earth', 'metal', 'water'];
  const GEN = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  /* 월률분야 지장간: [천간 index, 일수] 여기 → 중기 → 정기 순 (합계 30일). 천간 index: 甲0 乙1 丙2 丁3 戊4 己5 庚6 辛7 壬8 癸9 */
  const HIDDEN = [
    [[8, 10], [9, 20]],              // 子: 壬 癸
    [[9, 9], [7, 3], [5, 18]],       // 丑: 癸 辛 己
    [[4, 7], [2, 7], [0, 16]],       // 寅: 戊 丙 甲
    [[0, 10], [1, 20]],              // 卯: 甲 乙
    [[1, 9], [9, 3], [4, 18]],       // 辰: 乙 癸 戊
    [[4, 7], [6, 7], [2, 16]],       // 巳: 戊 庚 丙
    [[2, 10], [5, 9], [3, 11]],      // 午: 丙 己 丁
    [[3, 9], [1, 3], [5, 18]],       // 未: 丁 乙 己
    [[4, 7], [8, 7], [6, 16]],       // 申: 戊 壬 庚
    [[6, 10], [7, 20]],              // 酉: 庚 辛
    [[7, 9], [3, 3], [4, 18]],       // 戌: 辛 丁 戊
    [[4, 7], [0, 7], [8, 16]]        // 亥: 戊 甲 壬
  ];
  const mainOf = z => HIDDEN[z][HIDDEN[z].length - 1][0];   // 정기(본기)
  /* 구간 경계: 1940~2020년 출생 2만 명 시뮬레이션에서 다섯 구간이 대략 20%씩 나뉘도록 맞춘 값(중앙값 약 39%) — 회사 기준이 오면 바꿔요 */
  const DEF = { stem: 10, branch: 10, monthX: 3, cut: [0.25, 0.35, 0.45, 0.55] };

  /* P = { year:{g,z}, month:{g,z}, day:{g,z}, time:{g,z}|null } */
  function analyze(P, opt = {}) {
    const W = Object.assign({}, DEF, opt);
    if (!P || !P.day || !P.month) return null;
    const keys = ['year', 'month', 'day', 'time'].filter(k => P[k]);
    const score = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 }, other = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    const parts = [];
    keys.forEach(k => {
      const x = P[k];
      if (k !== 'day') { score[GAN_EL[x.g]] += W.stem; other[GAN_EL[x.g]] += W.stem; } else score[GAN_EL[x.g]] += W.stem;   // 일간은 세기에만, 신강·신약 계산에선 뺌
      const bw = W.branch * (k === 'month' ? W.monthX : 1);
      HIDDEN[x.z].forEach(([g, days]) => { const v = bw * days / 30; score[GAN_EL[g]] += v; other[GAN_EL[g]] += v; });
      parts.push({ pos: k, stem: x.g, branch: x.z, hidden: HIDDEN[x.z].map(([g, days]) => ({ g, days })) });
    });
    const total = EL5.reduce((t, e) => t + score[e], 0);
    const pct = Object.fromEntries(EL5.map(e => [e, Math.round(score[e] / total * 1000) / 10]));
    const me = GAN_EL[P.day.g], mom = EL5.find(e => GEN[e] === me);   // 비겁 = me, 인성 = 나를 살리는 오행
    const otherT = EL5.reduce((t, e) => t + other[e], 0), help = other[me] + other[mom];
    const ratio = otherT ? help / otherT : 0;
    const helps = g => GAN_EL[g] === me || GAN_EL[g] === mom;
    const C = W.cut, level = ratio < C[0] ? 'weak2' : ratio < C[1] ? 'weak1' : ratio < C[2] ? 'mid' : ratio < C[3] ? 'strong1' : 'strong2';
    const r1 = v => Math.round(v * 10) / 10;
    return {
      v: VERSION, me, mom, score: Object.fromEntries(EL5.map(e => [e, r1(score[e])])), pct,
      strong: EL5.filter(e => score[e] === Math.max(...EL5.map(x => score[x]))),
      weak: EL5.filter(e => score[e] === Math.min(...EL5.map(x => score[x]))),
      help: r1(help), rest: r1(otherT - help), ratio: Math.round(ratio * 1000) / 10, level,
      deukryeong: helps(mainOf(P.month.z)), deukji: helps(mainOf(P.day.z)),
      deukse: keys.filter(k => k !== 'day').some(k => helps(P[k].g)),
      parts
    };
  }
  const api = Object.freeze({ version: VERSION, HIDDEN, mainOf, analyze, DEF });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FIL_SAJU_STR = api;
})(typeof window !== 'undefined' ? window : globalThis);
