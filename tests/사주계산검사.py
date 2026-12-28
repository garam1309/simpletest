import sys, asyncio, subprocess, time, json
from playwright.async_api import async_playwright
ROOT=sys.argv[1]
srv = subprocess.Popen([sys.executable,'-m','http.server','8798','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
JS = r"""
() => {
  const A = window.FIL_ALGO, out = [];
  const rec = (birth, cal, btime) => ({ id:'x', subject:'self', fingers:{}, items:[], birth, cal, btime });
  const show = p => p ? ['time','day','month','year'].map(k => p.P[k] ? '甲乙丙丁戊己庚辛壬癸'[p.P[k].g] + '子丑寅卯辰巳午未申酉戌亥'[p.P[k].z] : '--').join(' ') + ' | ' + JSON.stringify(p.els) + ' 양' + p.yang : null;
  const cases = [['19950315','s',''],['19950315','s','1430'],['19950215','l',''],['20200410','ll',''],['19950810','ll',''],['20000101','s','0010'],['19870615','s','0800'],['19580101','s','0010'],['19950229','s',''],['19950230','l','']];
  for (const [b,c,t] of cases) { const r = rec(b,c,t); out.push([b,c,t, show(A.pillarsOf(r)), A.sajuIndex(r), JSON.stringify(A.solarBirth(r))]); }
  out.push(['year', JSON.stringify(A.yearInfo())]);
  // 결정성: 1000개 날짜 2번
  let h1 = 0; for (let i=0;i<1500;i++){ const y=1940+(i%80), m=1+(i%12), d=1+(i%28), t=String((i*7)%24).padStart(2,'0')+String((i*13)%60).padStart(2,'0'); const p=A.pillarsOf(rec(`${y}${String(m).padStart(2,'0')}${String(d).padStart(2,'0')}`, 's', t)); h1=(h1*31 + show(p).split('').reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,7))>>>0; }
  out.push(['hash', h1]);
  // 시간 없을 때 일간 = 예전 JDN 방식과 같은지 (양력 1000개)
  let diff=0; for (let i=0;i<1000;i++){ const y=1940+(i%80), m=1+(i%12), d=1+(i%28); const b=`${y}${String(m).padStart(2,'0')}${String(d).padStart(2,'0')}`; const p=A.pillarsOf(rec(b,'s','')); if (p.P.day.g !== A.sajuIndex(rec(b,'s',''))) diff++; }
  out.push(['dayStemMismatchNoTime', diff]);
  return out;
}
"""
async def main():
    async with async_playwright() as p:
        res=[]
        for _ in range(2):
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await (await b.new_context()).new_page()
            errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://127.0.0.1:8798/index.html'); await pg.wait_for_timeout(900)
            res.append(await pg.evaluate(JS)); print('errors', errs); await b.close()
        for row in res[0]: print(row)
        print('two runs same:', json.dumps(res[0])==json.dumps(res[1]))
asyncio.run(main()); srv.terminate()
