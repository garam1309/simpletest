/*
 * 핑거인사이트랩 통합 해석 엔진 (3단계) — 화면 코드와 분리된 독립 모듈
 * ------------------------------------------------------------------
 * 원칙
 * - 지문 · 사주 · 구성기학의 계산 결과는 각자 그대로 둔다. 점수나 오행을 더하지 않는다.
 * - 세 체계의 결과에 '공통 성향 단어'를 붙이고(config.js C.integrate.map),
 *   두 체계 이상에서 같이 나온 단어 = 공통점, 한 체계에서만 나온 단어 = 그 관점에서만 보이는 면.
 * - 새 체계를 붙일 때는 그 결과에 단어만 붙이면 된다(기존 계산은 건드리지 않음).
 * - 같은 입력이면 항상 같은 결과: 정렬 기준 = (나온 체계 수 ↓, 지문 포함 여부 ↓, 단어장 순서 ↑).
 *
 * 입력: { fp: 오른손 엄지 유형 id, stem: 사주 일간 0~9(甲~癸) 또는 null, hon: 본명성 1~9 또는 null, get: 월명성 1~9 또는 null }
 * 출력: { common:[{tag, systems:[...]}], only:{ fp:[tag], saju:[tag], kyusei:[tag] }, core:[tag×3], sources:{...} }
 */
(function (root) {
  'use strict';
  function integrate(input, cfg) {
    if (!cfg || !cfg.vocab || !cfg.map) return null;
    const order = Object.keys(cfg.vocab), M = cfg.map, src = {};
    if (input.fp && M.fp[input.fp]) src.fp = M.fp[input.fp].slice();
    if (input.stem != null && M.stem[input.stem]) src.saju = M.stem[input.stem].slice();
    if (input.hon && M.star[input.hon]) {
      const t = M.star[input.hon].slice(); if (input.get && M.star[input.get]) for (const x of M.star[input.get]) if (!t.includes(x)) t.push(x);
      src.kyusei = t;
    }
    const systems = Object.keys(src); if (systems.length < 2) return null;   // 비교하려면 두 체계 이상
    const seen = {};
    for (const s of systems) for (const t of src[s]) { if (!cfg.vocab[t]) continue; (seen[t] = seen[t] || []).includes(s) || seen[t].push(s); }
    const rank = (a, b) => (seen[b].length - seen[a].length) || ((seen[b].includes('fp') ? 1 : 0) - (seen[a].includes('fp') ? 1 : 0)) || (order.indexOf(a) - order.indexOf(b));
    const common = Object.keys(seen).filter(t => seen[t].length >= 2).sort(rank).map(t => ({ tag: t, systems: seen[t].slice().sort((x, y) => systems.indexOf(x) - systems.indexOf(y)) }));
    const only = {};
    for (const s of systems) only[s] = src[s].filter(t => cfg.vocab[t] && seen[t].length === 1).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    /* 핵심 키워드 3개: 공통 단어 먼저, 모자라면 지문 → 사주 → 구성 순서로 채운다 (지문이 메인) */
    const core = common.map(c => c.tag);
    for (const s of ['fp', 'saju', 'kyusei']) for (const t of (src[s] || [])) if (core.length < 3 && !core.includes(t)) core.push(t);
    return { common, only, core: core.slice(0, 3), sources: src, systems };
  }
  /* 범용 비교: sources = { 체계이름: [단어...] } → 두 체계 이상에서 나온 단어(공통)와 한 곳에만 나온 단어 */
  function compareTags(sources, vocab) {
    const order = Object.keys(vocab), systems = Object.keys(sources).filter(k => (sources[k] || []).length); if (systems.length < 2) return null;
    const seen = {};
    for (const s of systems) for (const t of sources[s]) if (vocab[t]) { (seen[t] = seen[t] || []).includes(s) || seen[t].push(s); }
    const common = Object.keys(seen).filter(t => seen[t].length >= 2).sort((a, b) => (seen[b].length - seen[a].length) || (order.indexOf(a) - order.indexOf(b))).map(t => ({ tag: t, systems: seen[t] }));
    const only = {}; for (const s of systems) only[s] = sources[s].filter(t => vocab[t] && seen[t].length === 1);
    return { common, only, systems };
  }
  root.FIL_INTEGRATE = Object.freeze({ version: 'INTEGRATE-2026.12.28-v2', integrate, compareTags });
})(typeof window !== 'undefined' ? window : globalThis);
