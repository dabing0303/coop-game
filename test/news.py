"""更新公告：首頁紅點、看過就消失、待機室也能開、Esc 關閉、開打時自動關掉"""
import asyncio
from playwright.async_api import async_playwright
U='file:///home/claude/mini-games/test/test.html'
import json
NW=[n['v'] for n in json.load(open('../news.json'))]      # 當天上版的一版一個項目，不用每次改測試
TODAY='|'.join((['未上版（測試中）'] if not NW[0] else [])+[f'版本 20{v[:2]}/{v[2:4]}/{v[4:6]} {v[6:8]}:{v[8:]}' for v in NW if v[:6]=='261230']+['2026/12/29','2026/12/28'])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    P=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();P.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    vis=lambda:P.is_visible('#news');dot=lambda f:f.evaluate("document.getElementById('newsBtn').classList.contains('fresh')")
    def ok(n,v): print('OK ' if v else 'ERR',n)
    fit=lambda f:f.evaluate("(L=>L.every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth&&r.bottom<=innerHeight&&b.scrollHeight<=b.clientHeight+1&&r.height>30&&r.height<60&&r.width>50}))([...document.querySelectorAll('.lfoot button')].filter(b=>b.offsetWidth))")
    await P.goto(U);ok('首頁有紅點',await dot(P));await P.screenshot(path='out/news_home.png')
    await P.click('#btnHost');await P.wait_for_timeout(1800);f=P.frames[-1];ok('沒看過，待機室有紅點',await dot(f));ok('有紅點時按鈕沒有擠壞',await fit(f));await P.screenshot(path='out/news_lobby.png')
    await f.click('#newsBtn');await P.wait_for_timeout(200);ok('待機室打得開',await vis());await P.screenshot(path='out/news_open.png')
    await P.keyboard.press('Escape');await P.wait_for_timeout(100);ok('Esc 關掉、紅點消失',not await vis() and not await dot(f))
    ok('鍵盤回到遊戲',await P.evaluate("document.activeElement.id")=='gameFrame')
    for k in('zombie','hide','war'):
      await P.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await P.wait_for_timeout(1300);f=P.frames[-1];ok(k+' 沒有紅點',not await dot(f));await f.click('#newsBtn');await P.wait_for_timeout(100);ok(k+' 打得開',await vis());await P.click('#newsClose')
      ok(k+' 下排按鈕沒有擠壞',await fit(f))
    await f.click('#newsBtn');await f.evaluate("window.__E('begin()')");await P.wait_for_timeout(900);ok('開打時自動關掉',not await vis())
    await P.goto(U);ok('重新整理後記得看過',not await dot(P));await P.evaluate("localStorage.setItem('mini-news','舊的')");await P.reload();ok('有新公告又亮紅點',await dot(P));await P.click('#newsBtn');ok('首頁打得開',await vis())
    ok('本地顯示未上版',(await P.inner_text('#newsList h2'))=='未上版（測試中）');await P.screenshot(path='out/news_wip.png')
    for d,want in(('2026-12-30T09:00:00Z',TODAY),('2026-12-30T16:30:00Z','未上版（測試中）|2026/12/30|2026/12/29|2026/12/28'),('2027-01-05T09:30:00Z','未上版（測試中）|2026/12/30|2026/12/29'),('2027-03-01T00:00:00Z','未上版（測試中）')):
      Q=await (await b.new_context(viewport={'width':1180,'height':1000})).new_page();Q.on('pageerror',lambda e:print('ERR',str(e)[:300]));await Q.clock.set_fixed_time(d);await Q.goto(U);await Q.click('#newsBtn');L='|'.join(await Q.locator('#newsList h2').all_inner_texts());ok(d+' '+L,L==want)
      if 'T16' in d: await Q.add_style_tag(content='#newsCard{height:980px!important;max-height:none!important}');await Q.screenshot(path='out/news_merge.png')
      await Q.close()
    html=open(U[7:]).read();await P.route('https://dabing0303.github.io/**',lambda r:r.fulfill(body=html,content_type='text/html'));await P.goto('https://dabing0303.github.io/coop-game/');await P.click('#newsBtn')
    t=await P.inner_text('#newsList h2');v=await P.inner_text('#ver');ok('放上網站顯示版號：'+t,t==v and '未上版' not in await P.inner_text('#newsList'))
    await P.clock.set_fixed_time('2027-03-01T00:00:00Z');await P.reload();await P.click('#newsBtn');L=await P.locator('#newsList h2').all_inner_texts();ok('網站上很久沒更新，只留最新一天：'+'|'.join(L),len(L)==1 and '未上版' not in L[0])
    await b.close()
asyncio.run(main())
