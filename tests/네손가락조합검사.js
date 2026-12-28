/* node tests/네손가락조합검사.js
 * 엄지 2개 + 검지 2개 = 7⁴ = 2,401가지를 성인·아이 모두 계산해서 확인해요.
 *  1) 모든 조합에서 결과가 나오는지   2) 2,401가지 결과 문장이 전부 서로 다른지
 *  3) 같은 입력을 다시 계산해도 똑같은지   4) 패턴 개수가 수학적으로 맞는지 (4:7, 3-1:168, 2-2:126, 2-1-1:1260, 1-1-1-1:840)
 *  5) 빈 자리({main} 같은 글자)·금지 표현이 없는지   6) 손가락 하나라도 비면 결과를 내지 않는지 */
const path = require('path');
global.window = globalThis;
require(path.join(__dirname, '../js/config.js'));
const F = require(path.join(__dirname, '../js/finger-rules.js'));
const C = window.FIL_CONFIG, T = Object.fromEntries(C.types.map(t => [t.id, t])), A = C.activeTypes;
const BAN = /과학적|입증|증명된|확정|지능|IQ|반드시 성공|무조건|\{|\}|undefined|null/;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗', m); } };
const want = { '4': 7, '3-1': 168, '2-2': 126, '2-1-1': 1260, '1-1-1-1': 840 };
for (const child of [false, true]) {
  const seen = new Map(), shapes = {};
  for (const a of A) for (const b of A) for (const c of A) for (const d of A) {
    const f = { L1: a, R1: b, L2: c, R2: d }, x = F.read(f, T, C.fingerRules, { child }), s = F.textOf(x);
    ok(x && x.story && x.story.paras.length === 3 && x.story.paras.every(p => p.text.length > 20) && x.tip, `결과 없음 ${JSON.stringify(f)}`);
    ok(s === F.textOf(F.read({ ...f }, T, C.fingerRules, { child })), `반복 결과 다름 ${x.sig}`);
    ok(!BAN.test(s), `금지·빈 자리 ${x.sig}: ${s.match(BAN)}`);
    ok(!seen.has(s), `같은 문장 ${x.sig} = ${seen.get(s)}`); seen.set(s, x.sig);
    shapes[x.shape] = (shapes[x.shape] || 0) + 1;
  }
  ok(seen.size === 2401, `${child ? '아이' : '성인'} 서로 다른 결과 ${seen.size}`);
  for (const k in want) ok(shapes[k] === want[k], `${child ? '아이' : '성인'} 패턴 ${k} = ${shapes[k]} (기대 ${want[k]})`);
  console.log(`${child ? '아이' : '성인'}: 2,401가지 중 서로 다른 결과 ${seen.size}개 · 패턴 ${JSON.stringify(shapes)}`);
}
ok(F.read({ L1: 'stable', R1: 'stable', L2: 'stable' }, T, C.fingerRules) === null, '검지 하나 없을 때 null');
ok(F.read({ L1: 'stable', R1: 'stable', L2: 'stable', R2: 'nope' }, T, C.fingerRules) === null, '없는 유형일 때 null');
/* 기준 예시 — 규칙이 바뀌면 이 값도 같이 바뀌어야 해요 */
const ex = F.read({ L1: 'stable', R1: 'passionate', L2: 'emotional', R2: 'passionate' }, T, C.fingerRules);
ok(ex.shape === '2-1-1' && ex.main === 'passionate' && ex.sub === 'stable' && ex.link.left === 'diff' && ex.link.right === 'same', '기준 예시 1');
const ex2 = F.read({ L1: 'emotional', R1: 'observant', L2: 'emotional', R2: 'emotional' }, T, C.fingerRules);
ok(ex2.shape === '3-1' && ex2.main === 'emotional' && ex2.odd === 'R1' && ex2.link.left === 'same' && ex2.link.right === 'kin', '기준 예시 2');
const ex3 = F.read({ L1: 'stable', R1: 'research', L2: 'research', R2: 'stable' }, T, C.fingerRules);
ok(ex3.shape === '2-2' && ex3.main === 'stable' && ex3.sub === 'research', '기준 예시 3 (같은 개수면 왼손 엄지 우선)');
/* v12.34: 손마다 짝 문장 49가지가 모두 다르고, 같은 검지라도 엄지가 다르면 문장이 다른지 */
for (const child of [false, true]) for (const side of ['left', 'right']) {
  const got = new Set();
  for (const th of A) for (const ix of A) {
    const f = side === 'left' ? { L1: th, R1: 'stable', L2: ix, R2: 'stable' } : { L1: 'stable', R1: th, L2: 'stable', R2: ix };
    const l = F.read(f, T, C.fingerRules, { child }).lines.find(x => x.key === side); ok(l && l.text && l.tag, `짝 문장 없음 ${side} ${th}+${ix}`); got.add(l.text);
  }
  ok(got.size === 49, `${child ? '아이' : '성인'} ${side} 짝 문장 서로 다른 개수 ${got.size}`);
}
/* v12.35: 말과 결정(양손 검지) 49가지가 모두 다른지, 겉과 속 문단이 양손을 다 쓰는지 */
for (const child of [false, true]) {
  const talk = new Set(), gaps = {};
  for (const c of A) for (const d of A) talk.add(F.read({ L1: 'stable', R1: 'stable', L2: c, R2: d }, T, C.fingerRules, { child }).story.paras[2].text);
  ok(talk.size === 49, `${child ? '아이' : '성인'} 말과 결정 서로 다른 개수 ${talk.size}`);
  for (const a of A) for (const b of A) for (const c of A) for (const d of A) { const g = F.read({ L1: a, R1: b, L2: c, R2: d }, T, C.fingerRules, { child }).story.gap; gaps[g] = (gaps[g] || 0) + 1; }
  console.log(`${child ? '아이' : '성인'} 겉과 속 같은 결/비슷한 결/다른 결: ${JSON.stringify(gaps)}`);
}
const who = F.read({ L1: 'stable', R1: 'passionate', L2: 'emotional', R2: 'passionate' }, T, C.fingerRules, { who: '가람님' });
ok(who.story.paras[0].text.startsWith('가람님은 열정형이 중심이에요.'), '이름 넣기');
/* v12.37: 해시태그 규칙 — 순서·개수·겹침·반복 동일 */
{
  const H = C.hashtags, sets = new Set(); let maxN = 0;
  for (const child of [false, true]) for (const a of A) for (const b of A) for (const c of A) for (const d of A) {
    const f = { L1: a, R1: b, L2: c, R2: d }, t1 = F.tags(f, T, H, { child, yearCat: 'money' }), t2 = F.tags({ ...f }, T, H, { child, yearCat: 'money' });
    ok(JSON.stringify(t1) === JSON.stringify(t2), '태그 반복 다름'); ok(t1.length >= 3 && t1.length <= 4 && new Set(t1).size === t1.length, `태그 개수·겹침 ${t1}`);
    ok(t1[0] === H.core[child ? 'child' : 'adult'][F.patternOf(f).order[0]], '1번 태그는 중심 유형'); ok(t1.every(x => x.startsWith('#')), '태그 # 시작');
    if (!child) sets.add(t1.slice(0, 3).join(' ')); maxN = Math.max(maxN, t1.length);
  }
  const thumb = F.tags({ L1: 'stable', R1: 'passionate' }, T, H, {});
  ok(thumb[0] === H.core.adult.stable && thumb[1] === H.gap.diff && thumb[2] === T.passionate.punch.tags[0], `엄지만 있을 때 ${thumb}`);
  ok(F.tags({ L1: 'stable' }, T, H, {}).length === 0, '엄지 하나면 빈 값');
  ok(F.tags({ L1: 'stable', R1: 'stable' }, T, H, { star: '일백 수성' }).includes('#일백수성'), '별 태그');
  console.log(`해시태그 앞 3개 서로 다른 조합 (성인, 2,401가지 중): ${sets.size}`);
}
console.log(`통과 ${pass} · 실패 ${fail}`); process.exit(fail ? 1 : 0);
