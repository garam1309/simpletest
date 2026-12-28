import sys, asyncio, subprocess, time, json, hashlib
from playwright.async_api import async_playwright
ROOT = sys.argv[1]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8795', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
JS = r"""
() => {
  const A = window.FIL_ALGO, C = window.FIL_CONFIG, ids = C.activeTypes;
  const out = { version: A.version(), adult: [], child: [], idx: 0, compat: { n: 0, mismatch: 0, snapMismatch: 0, examples: [] }, saju: [] };
  const rec = (sub, L1, R1, L2, R2, birth) => ({ id: 'x', subject: sub, fingers: { L1, R1, L2, R2 }, items: L2 ? ['report'] : [], birth: birth || '', name: '테스트' });
  for (const sub of ['self', 'child']) for (const L of ids) for (const R of ids) {
    const r = rec(sub, L, R), a = A.type(L), b = A.type(R), S = A.radarSet(r), E = A.earnRank(r, a, b);
    out[sub === 'self' ? 'adult' : 'child'].push({ L, R, nick: A.nickOf(a, b), tags: A.tagsOf(a, b), radar: S ? S.mix : null, earn: E ? E.map(x => x.id + ':' + x.v) : null });
  }
  // 검지(유료): 모든 엄지 × 검지 조합의 '숨은 나'
  let h = 0; for (const L of ids) for (const R of ids) for (const L2 of ids) for (const R2 of ids) { const S = A.radarSet(rec('self', L, R, L2, R2)); h = (h * 31 + S.hid.join(',').split('').reduce((x, c) => (x * 33 + c.charCodeAt(0)) >>> 0, 7)) >>> 0; }
  out.idx = h;
  // 궁합: 정해진 씨앗으로 만든 1,000쌍 — 내 쪽 점수 == 상대 쪽 점수?
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = arr => arr[Math.floor(rnd() * arr.length)], n = C.survey.axes.length, ans = () => Array.from({ length: n }, () => (rnd() < .5 ? 'a' : 'b')).join(''), imp = () => Array.from({ length: n }, () => (rnd() < .2 ? '1' : '0')).join('');
  const births = ['19950315', '19960707', '19881130', '20010101', '19790522', ''];
  for (let i = 0; i < 1000; i++) {
    const m = pick(['couple', 'spouse', 'friend', 'family']);
    const ra = rec('self', pick(ids), pick(ids), null, null, pick(births)), rb = rec('self', pick(ids), pick(ids), null, null, pick(births));
    ra.srel = rb.srel = m; ra.survey = ans(); ra.imp = imp(); rb.survey = ans(); rb.imp = imp();
    const g = r => A.sajuIndex(r);
    const invA = { a: ra.fingers.L1, b: ra.fingers.R1, n: 'A', m, s: ra.survey + ra.imp, g: g(ra), k: 0 };
    const invB = { a: rb.fingers.L1, b: rb.fingers.R1, n: 'B', m, s: rb.survey + rb.imp, g: g(rb), k: 0 };
    const sB = A.compatFull(rb, A.type(rb.fingers.R1), invA).score;           // 받은 사람 화면
    const sA = A.compatFull(ra, A.type(ra.fingers.R1), invB).score;           // 보낸 사람 화면
    out.compat.n++; if (sA !== sB) { out.compat.mismatch++; if (out.compat.examples.length < 3) out.compat.examples.push({ m, sA, sB }); }
    // 보낸 사람이 나중에 답·엄지·생일을 바꿔도, 답장 스냅샷(ys·yw·yg)으로 계산하면 같은 점수
    const ra2 = { ...ra, survey: ans(), imp: imp(), birth: pick(births), fingers: { L1: pick(ids), R1: pick(ids) } };
    const invB2 = { ...invB, ys: invA.s, yw: invA.a + '.' + invA.b, yg: Number.isInteger(invA.g) ? invA.g : -1 };
    const sA2 = A.compatFull(ra2, A.type(ra2.fingers.R1), invB2).score;
    if (sA2 !== sB) out.compat.snapMismatch++;
  }
  // 사주 일간 대조 (알려진 날짜)
  [['20000101', '戊'], ['19840202', '丙'], ['19950315', null], ['19491001', '甲']].forEach(([d, want]) => { const st = A.sajuOf(rec('self', ids[0], ids[0], null, null, d)); out.saju.push([d, st && st.han, want]); });
  return out;
}
"""
async def run(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(); pg = await ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8795/index.html'); await pg.wait_for_timeout(800)
    out = await pg.evaluate(JS); await b.close(); return out, errs
async def main():
    async with async_playwright() as p:
        o1, e1 = await run(p); o2, e2 = await run(p)
    h = lambda o: hashlib.sha256(json.dumps(o, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]
    print('version', o1['version'])
    print('run1', h(o1), 'run2', h(o2), 'SAME' if h(o1) == h(o2) else 'DIFFERENT')
    print('adult combos', len(o1['adult']), 'child combos', len(o1['child']), 'index hash', o1['idx'])
    print('compat pairs', o1['compat']['n'], 'A≠B', o1['compat']['mismatch'], 'snapshot A≠B', o1['compat']['snapMismatch'], o1['compat']['examples'])
    print('saju', o1['saju'])
    print('nick unique', len({x['nick'] for x in o1['adult']}), 'radar null', sum(1 for x in o1['adult'] if not x['radar']))
    print('errors', e1, e2)
    json.dump(o1, open('/home/claude/algo_dump.json', 'w'), ensure_ascii=False)
asyncio.run(main()); srv.terminate()
