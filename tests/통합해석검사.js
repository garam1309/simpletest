/* 통합 해석 검사 — 실행: node tests/통합해석검사.js
 * 지문 7 × 사주 일간 10 × 본명성 9 × 월명성 9 = 5,670가지 전부: 결과가 나오는지, 두 번 계산해도 같은지, 단어장 밖 단어가 없는지 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext('window.FIL_CONFIG = {};', ctx);
const cfgSrc = fs.readFileSync(path.join(__dirname, '..', 'js/config.js'), 'utf8');
const m = cfgSrc.match(/C\.integrate = \{[\s\S]*?\n  \};/); if (!m) { console.log('C.integrate를 찾지 못함'); process.exit(1); }
vm.runInContext('(function(){ const C = window.FIL_CONFIG; ' + m[0] + ' })();', ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js/integrate.js'), 'utf8'), ctx);
const I = ctx.FIL_CONFIG.integrate, E = ctx.FIL_INTEGRATE; let n = 0, fail = 0;
const fps = Object.keys(I.map.fp);
for (const fp of fps) for (let st = 0; st < 10; st++) for (let h = 1; h <= 9; h++) for (let g = 1; g <= 9; g++) {
  n++; const a = E.integrate({ fp, stem: st, hon: h, get: g }, I), b = E.integrate({ fp, stem: st, hon: h, get: g }, I);
  if (!a || a.core.length !== 3 || JSON.stringify(a) !== JSON.stringify(b)) { fail++; if (fail < 5) console.log('실패', fp, st, h, g); }
  for (const t of a ? a.core : []) if (!I.vocab[t]) { fail++; console.log('단어장 밖', t); }
}
/* 생년월일이 없으면(지문만) 통합하지 않음 */
if (E.integrate({ fp: 'practical', stem: null, hon: null, get: null }, I) !== null) { fail++; console.log('지문만 있을 때는 null이어야 함'); }
/* 예시: 현실형 · 무토 · 오황토성 · 일백수성 */
const ex = E.integrate({ fp: 'practical', stem: 4, hon: 5, get: 1 }, I);
console.log('예시 핵심 키워드:', ex.core.map(t => I.vocab[t].label).join(', '), '/ 공통:', ex.common.map(c => I.vocab[c.tag].label + '(' + c.systems.join('+') + ')').join(', '));
console.log(fail ? `실패 ${fail} / ${n}` : `통과 ${n}가지 전부`); process.exit(fail ? 1 : 0);
