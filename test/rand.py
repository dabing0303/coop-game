"""每款的選角色第一格都是「隨機」：選了之後名單顯示隨機、開場真的抽到一種、多抽幾次會不一樣"""
import asyncio
from playwright.async_api import async_playwright
def ok(n,v,x=''): print('OK ' if v else 'ERR',n,x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');P=await b.new_page(viewport={'width':1180,'height':664});P.on('pageerror',lambda e:print('ERR',str(e)[:300]));await P.goto('file:///home/claude/mini-games/test/test.html');await P.click('#btnHost');await P.wait_for_timeout(1500)
    for k in('ghost','zombie','hide','war'):
      await P.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await P.wait_for_timeout(1300);f=P.frames[-1];n=await f.locator('#sideSeg button').count();E=lambda c:f.evaluate("c=>window.__E(c)",c)
      for i in range(n):
        if n>1: await f.locator('#sideSeg button').nth(i).click();await P.wait_for_timeout(200)
        b0=f.locator('#picks button').first;await b0.click();await P.wait_for_timeout(200);fit=await f.evaluate("[...document.querySelectorAll('#picks button')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.offsetHeight<60)")
        ok(f'{k} 第 {i+1} 頁',(await b0.inner_text()).endswith('隨機') and 'on' in await b0.get_attribute('class') and fit and (await f.inner_text('#detail .dhead')).startswith('隨機'));await P.screenshot(path=f'out/rand_{k}{i}.png')
        if k=='zombie' and i: continue
        S=set()
        for _ in range(8): S.add(await E("(startMatch(PL.map(p=>({...p}))),G.running=false,G.player.cls)"))
        await E("closeGame()");ok(f'  抽到 {len(S)} 種',len(S)>1 and '' not in S,S)
    await b.close()
asyncio.run(main())
