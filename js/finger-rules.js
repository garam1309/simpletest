/* 네 손가락 조합 엔진 (엄지 2개 + 검지 2개)
 * 화면 코드와 분리된 계산 전용 파일이에요. 입력이 같으면 결과도 항상 같아요(난수·시간 사용 안 함).
 * 문장을 조합마다 손으로 써 두지 않고, 규칙 ①~⑤의 결과를 조립해서 만들어요.
 *   ① 손가락별 역할: 왼손 엄지 = 보여지는 나, 오른손 엄지 = 타고난 나,
 *      왼손 검지 = 사람들 앞에서 생각을 꺼내는 방식, 오른손 검지 = 혼자 결정하는 방식
 *   ② 겉 별명 = 왼손 엄지 형용사 + 오른손 엄지 명사 / 속마음 별명 = 왼손 검지 형용사 + 오른손 검지 명사
 *   ③ 네 손가락 패턴: 4 / 3-1 / 2-2 / 2-1-1 / 1-1-1-1
 *   ④ 주 유형·보조 유형: 개수가 많은 순, 같으면 왼손 엄지 → 오른손 엄지 → 왼손 검지 → 오른손 검지 순(회사 원본 비율 순서)
 *   ⑤ 같은 손의 엄지·검지 관계: 같은 유형 / 같은 계열(활꼴·고리·소용돌이) / 다른 계열
 *   ⑦ (v3) 결과는 한 사람의 이야기 세 문단: 중심 성향(네 손가락) · 겉과 속(왼손 2개 ↔ 오른손 2개) · 말과 결정(양손 검지)
 *   ⑥ (v2) 손마다 엄지 + 검지 짝 문장 49가지 — 같은 검지라도 엄지가 다르면 다른 문장
 * 역할·문구는 config.js의 C.fingerRules에 있고, 회사 검수 전 초안이에요. */
(function (root) {
  'use strict';
  const VERSION = 'FOUR-2026.12.28-v4';
  const KEYS = ['L1', 'R1', 'L2', 'R2'];
  const PRIORITY = ['L1', 'R1', 'L2', 'R2'];   // v4: 회사 원본 비율(왼손 엄지 60 · 오른손 엄지 40 · 검지 30·30) 순서

  const fill = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (v[k] != null ? v[k] : ''));
  const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b; };

  /* 패턴과 주·보조 유형 */
  function patternOf(f) {
    const cnt = new Map();
    PRIORITY.forEach(k => cnt.set(f[k], (cnt.get(f[k]) || 0) + 1));
    const first = id => PRIORITY.findIndex(k => f[k] === id);
    const order = [...cnt.keys()].sort((x, y) => cnt.get(y) - cnt.get(x) || first(x) - first(y));
    const shape = order.map(id => cnt.get(id)).join('-');
    const odd = shape === '3-1' ? PRIORITY.find(k => f[k] === order[1]) : '';
    return { shape, order, count: Object.fromEntries(order.map(id => [id, cnt.get(id)])), odd };
  }
  function linkOf(thumb, index) {
    if (thumb.id === index.id) return 'same';
    return thumb.group && thumb.group === index.group ? 'kin' : 'diff';
  }

  /* fingers: {L1,R1,L2,R2} 유형 id, types: id → 유형 객체(config), rules: C.fingerRules, opt.child */
  function read(fingers, types, rules, opt = {}) {
    const f = {}, t = {};
    for (const k of KEYS) {
      const id = fingers && fingers[k], ty = id && types[id];
      if (!ty || !ty.nick) return null;
      f[k] = id; t[k] = ty;
    }
    const R = rules || {}, aud = opt.child ? 'child' : 'adult', I = R.index || {};
    const P = patternOf(f);
    const nm = id => types[id].name;
    const v = { main: nm(P.order[0]), sub: P.order[1] ? nm(P.order[1]) : '', third: P.order[2] ? nm(P.order[2]) : '',
      odd: P.odd ? (R.roles[P.odd] || {}).finger : '', who: opt.who || '' };
    v.mainI = v.main + josa(v.main, '이', '가'); v.subI = v.sub + josa(v.sub, '이', '가');
    v.thirdI = v.third + josa(v.third, '이', '가'); v.subGwa = v.sub + josa(v.sub, '과', '와'); v.mainGwa = v.main + josa(v.main, '과', '와');
    const pat = ((R.pattern || {})[P.shape] || {})[aud] || '';
    const lk = { left: linkOf(t.L1, t.L2), right: linkOf(t.R1, t.R2) };
    const linkText = side => ((((R.link || {})[side] || {})[lk[side]]) || {})[aud] || '';
    const idx = k => { const p = (I[k] && I[k].prefix && I[k].prefix[aud]) || '', body = (I[k] && I[k].text && I[k].text[f[k]]) || ''; return body ? `${p} ${body}`.trim() : ''; };
    const pairText = side => { const th = side === 'left' ? f.L1 : f.R1, ix = side === 'left' ? f.L2 : f.R2; return ((((R.pair || {})[side] || {})[aud] || {})[th] || {})[ix] || ''; };
    const PL = (R.pairLabel || {})[aud] || {}, LT = R.linkTag || {};
    /* v12.34: 같은 손 엄지 + 검지 짝 문장이 있으면 그걸 써요 (손마다 49가지). 없으면 예전 블록 방식 */
    const lines = R.pair ? ['left', 'right'].map(side => ({ key: side, label: PL[side] || '', tag: LT[lk[side]] || '', text: pairText(side) })).filter(x => x.text) : [
      { key: 'L2', label: (R.roles.L2 || {}).short || (R.roles.L2 || {}).role, text: idx('L2') },
      { key: 'R2', label: (R.roles.R2 || {}).short || (R.roles.R2 || {}).role, text: idx('R2') },
      { key: 'left', label: (R.linkLabel || {}).left, text: linkText('left') },
      { key: 'right', label: (R.linkLabel || {}).right, text: linkText('right') }
    ].filter(x => x.text);
    const tip = ((R.tip || {})[aud] || {})[P.order[0]] || '';
    /* v3: 네 손가락을 한 사람의 이야기로 — 문단마다 양손을 함께 봐요 */
    let story = null;
    if (R.story && R.pair) {
      const S = R.story, add = id => (S.add || {})[id] || '';
      const w = { ...v, fourth: P.order[3] ? nm(P.order[3]) : '' };
      w.mainAdd = add(P.order[0]); w.subAdd = add(P.order[1]); w.thirdAdd = add(P.order[2]);
      w.subAddI = w.subAdd + josa(w.subAdd, '이', '가'); w.subAddEul = w.subAdd + josa(w.subAdd, '을', '를'); w.thirdAddI = w.thirdAdd + josa(w.thirdAdd, '이', '가');
      w.mainAddGwa = w.mainAdd + josa(w.mainAdd, '과', '와'); w.subAddGwa = w.subAdd + josa(w.subAdd, '과', '와');
      const topic = opt.who ? `${opt.who}${josa(opt.who, '은', '는')} ` : '';
      const core = `${topic}${v.mainI} 중심이에요. ${((S.trait || {})[aud] || {})[P.order[0]] || ''} ${fill(((S.core || {})[P.shape] || {})[aud] || '', w)}`.replace(/\s+/g, ' ').trim();
      const sideSet = (a, b) => [a, b].sort().join('+');
      const gk = sideSet(f.L1, f.L2) === sideSet(f.R1, f.R2) ? 'same'
        : ([t.L1, t.L2].some(x => [t.R1, t.R2].some(y => x.id === y.id || (x.group && x.group === y.group))) ? 'kin' : 'diff');
      const G = S.gap || {}, lead = G.lead || {};
      const gap = `${lead.outer || ''}${pairText('left')} ${(G.conn || {})[gk] || ''}${lead.inner || ''}${pairText('right')} ${((G.close || {})[aud] || {})[gk] || ''}`.replace(/\s+/g, ' ').trim();
      const talk = (((S.talk || {})[aud] || {})[f.L2] || {})[f.R2] || '';
      const TT = (aud === 'child' ? S.titlesChild : S.titles) || {};
      story = { gap: gk, paras: [{ key: 'core', title: TT.core || '', text: core }, { key: 'gap', title: TT.gap || '', text: gap }, { key: 'talk', title: TT.talk || '', text: talk }].filter(x => x.text) };
    }
    return {
      v: VERSION,
      sig: KEYS.map(k => f[k]).join('.'),
      fingers: KEYS.map(k => ({ key: k, finger: (R.roles[k] || {}).finger, role: (R.roles[k] || {}).role, chip: (R.roles[k] || {}).chip || (R.roles[k] || {}).role, id: f[k], name: t[k].name })),
      outerNick: `${t.L1.nick.adj} ${t.R1.nick.noun}`,
      innerNick: `${t.L2.nick.adj} ${t.R2.nick.noun}`,
      shape: P.shape, main: P.order[0], sub: P.order[1] || '', count: P.count, odd: P.odd,
      link: lk,
      headline: fill(pat, v),
      lines,
      tip: tip ? fill(tip, v) : '',
      story
    };
  }
  /* 해시태그: f = {L1,R1,(L2,R2)} 유형 id, H = C.hashtags, ex = { yearCat, star } (있을 때만)
   * 순서 고정 ① 중심 ② 겉과 속 ③ 말과 결정(검지 없으면 오른손 엄지 기존 태그) ④ 생년월일, 겹치면 빼고 최대 H.max개 */
  function tags(f, types, H, opt = {}) {
    if (!H || !f || !types[f.L1] || !types[f.R1]) return [];
    const aud = opt.child ? 'child' : 'adult', full = !!(types[f.L2] && types[f.R2]);
    const main = full ? patternOf(f).order[0] : f.L1;   // 검지 전: 회사 비율이 큰 왼손 엄지
    const g = full ? (() => { const s = (a, b) => [a, b].sort().join('+'); if (s(f.L1, f.L2) === s(f.R1, f.R2)) return 'same';
      const L = [types[f.L1], types[f.L2]], R = [types[f.R1], types[f.R2]]; return L.some(x => R.some(y => x.id === y.id || (x.group && x.group === y.group))) ? 'kin' : 'diff'; })()
      : f.L1 === f.R1 ? 'same' : types[f.L1].group === types[f.R1].group ? 'kin' : 'diff';
    const p3 = full ? ((H.talk || {})[f.L2] || {})[f.R2] : ((types[f.R1].punch || {}).tags || [])[0];
    const p4 = opt.yearCat ? (H.year || {})[opt.yearCat] : opt.star ? `#${String(opt.star).replace(/\s+/g, '')}` : '';
    const out = [];
    [((H.core || {})[aud] || {})[main], (H.gap || {})[g], p3, p4].forEach(x => { if (x && !out.includes(x)) out.push(x); });
    return out.slice(0, H.max || 4);
  }
  /* 화면·테스트에서 같은 결과인지 비교할 때 쓰는 전체 문장 */
  const textOf = x => (x ? [x.outerNick, x.innerNick, ...(x.story ? x.story.paras.map(p => `${p.title}: ${p.text}`) : [x.headline, ...x.lines.map(l => `${l.label}: ${l.text}`)]), x.tip].join('\n') : '');

  const api = Object.freeze({ version: VERSION, KEYS, PRIORITY, read, patternOf, linkOf, textOf, tags });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FIL_FOUR = api;
})(typeof window !== 'undefined' ? window : globalThis);
