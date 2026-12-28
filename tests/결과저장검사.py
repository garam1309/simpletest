import sys, asyncio, subprocess, time, json, base64
from playwright.async_api import async_playwright
ROOT, OUT = sys.argv[1], sys.argv[2]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8797', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
posted = []
BASE = 'http://127.0.0.1:8797/index.html'

async def newpage(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    await ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type in ('error', 'warning') and errs.append(m.text))
    async def handle(route):
        posted.append(route.request.post_data)
        await route.fulfill(status=200, body='{"ok":true}', headers={'Access-Control-Allow-Origin': '*'})
    await pg.route('https://lead.example.test/**', handle)
    return b, pg, errs

async def pick(pg, g, t, wait=900, shot=None):
    await pg.click(f'[data-action="pick-group"][data-value="{g}"]'); await pg.wait_for_timeout(350)
    if shot: await pg.screenshot(path=shot)
    await pg.click(f'.pick-sheet [data-action="pick"][data-value="{t}"]'); await pg.wait_for_timeout(wait)

async def start(pg, url, name, who='self', birth='19950315', shots=None):
    await pg.goto(url); await pg.wait_for_timeout(1000)
    await pg.evaluate("FIL_CONFIG.lead.endpoint='https://lead.example.test/submit'; navigator.share=undefined")
    if shots: await pg.screenshot(path=f'{shots}_01_home.png', full_page=True)
    if who == 'child':
        await pg.click('[data-action="home-who"][data-value="child"]'); await pg.wait_for_timeout(300)
    await pg.click('[data-action="start-intro"]'); await pg.wait_for_timeout(300)
    await pg.fill('[name="name"]', name); await pg.fill('[name="birth"]', birth); await pg.check('[name="agree"]')
    if shots: await pg.screenshot(path=f'{shots}_02_intro.png')
    await pg.click('[data-action="intro-next"]'); await pg.wait_for_timeout(400)

async def survey(pg, ans, must):
    for a in ans:
        await pg.click(f'[data-action="answer"][data-value="{a}"]'); await pg.wait_for_timeout(600)
    for k in must:
        await pg.click(f'[data-action="must"][data-value="{k}"]'); await pg.wait_for_timeout(150)
    await pg.click('[data-action="survey-done"]'); await pg.wait_for_timeout(800)


async def run_story(pg, OUTP, hits='yynyy', kakao=True):
    keys = []
    for step in range(20):
        k = await pg.evaluate("(document.querySelector('.st-body')||{}).className||''")
        if not k: break
        k = k.replace('st-body ','').replace('st-','')
        keys.append(k)
        await pg.screenshot(path=f'{OUTP}_s{step:02d}_{k}.png')
        if k == 'hit':
            for a in hits:
                await pg.click(f'[data-action="hit"][data-value$=":{"y" if a=="y" else "n"}"]'); await pg.wait_for_timeout(250)
            await pg.screenshot(path=f'{OUTP}_s{step:02d}_hitdone.png')
        if k in ('mirror','radar','story'):
            print('   ', k, 'pay-btns:', await pg.locator('.st-body [data-action="pay"]').count(), 'kakao-btns:', await pg.locator('.st-body [data-action="channel-unlock"]').count())
        if k == 'kakao' and kakao:
            await pg.click('.st-body [data-action="channel-unlock"]'); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'{OUTP}_s{step:02d}_kakao_open.png')
        if k == 'compat':
            return keys
        nxt = await pg.inner_text('.st-next')
        await pg.click('.st-next'); await pg.wait_for_timeout(350)
        if '모아보기' in nxt: break
    return keys

async def shot_tabs(pg, OUTP):
    tabs = await pg.evaluate("[...document.querySelectorAll('[data-action=tab]')].map(b=>b.dataset.value)")
    for t in tabs:
        await pg.click(f'[data-action="tab"][data-value="{t}"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUTP}_tab_{t}.png', full_page=True)
    return tabs

PATCH = "\n;(function(){var C=window.FIL_CONFIG;C.algoVersion='FIL-TEST-v2';C.radar.adult.scores.relational=[10,10,10,10,10];C.radar.adult.scores.practical=[20,20,20,20,20];C.earn.scores.practical=[1,2,3,4,5];C.survey.fingerScore.best=0.1;C.survey.fingerScore.same=0.1;C.survey.fingerScore.fill=0.1;C.survey.fingerScore.spark=0.1;})();\n"
async def nums(pg):
    await pg.click('.r-tabs [data-action="tab"][data-value="radar"]'); await pg.wait_for_timeout(300)
    r = await pg.evaluate("[...document.querySelectorAll('.rd-list .rd-row b')].map(x=>x.textContent).join(',')")
    await pg.click('.r-tabs [data-action="tab"][data-value="earn"]'); await pg.wait_for_timeout(300)
    e = await pg.evaluate("(document.querySelector('.earn-card h2, .earn-card .earn-top')||{}).textContent||''")
    return r, e.strip()[:30]
async def main():
    async with async_playwright() as p:
        b, pg, e = await newpage(p)
        await start(pg, BASE, '가람')
        await pick(pg, 'whorl', 'relational'); await pick(pg, 'whorl', 'practical'); await pg.wait_for_timeout(3300)
        await pg.click('[data-action="story-close"]'); await pg.wait_for_timeout(300)
        await pg.click('.action-dock [data-action="channel-unlock"]'); await pg.wait_for_timeout(800); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        before = await nums(pg); print('before', before)
        print('snap', await pg.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('fil_finger_compare_v3')).records[0].snap)"))
        # 점수표가 바뀐 새 버전으로 다시 열기
        async def patched(route):
            resp = await route.fetch(); body = await resp.text()
            await route.fulfill(response=resp, body=body + PATCH)
        await pg.route('**/js/config.js*', patched)
        await pg.reload(); await pg.wait_for_timeout(1200)
        print('version now', await pg.evaluate('FIL_CONFIG.algoVersion'))
        after = await nums(pg); print('after ', after, 'SAME' if before == after else 'CHANGED')
        # 새 기록은 새 점수표
        await pg.goto(BASE); await pg.wait_for_timeout(600)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(800)
        await pg.click('[data-action="start-intro"]'); await pg.wait_for_timeout(300)
        await pg.fill('[name="name"]', '새사람'); await pg.check('[name="agree"]'); await pg.click('[data-action="intro-next"]'); await pg.wait_for_timeout(400)
        await pick(pg, 'whorl', 'relational'); await pick(pg, 'whorl', 'practical'); await pg.wait_for_timeout(3300)
        await pg.click('[data-action="story-close"]'); await pg.wait_for_timeout(300)
        if await pg.locator('.action-dock [data-action="channel-unlock"]').count():
            await pg.click('.action-dock [data-action="channel-unlock"]'); await pg.wait_for_timeout(800); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        new = await nums(pg); print('new rec', new)
        print('errors', e); await b.close()
asyncio.run(main()); srv.terminate()
