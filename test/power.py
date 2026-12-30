"""強度分頁：預設、單項、朋友同步且不能改、恢復預設只還原這一頁、開場真的有效"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1500); f=lambda P:P.frames[-1]; w=H.wait_for_timeout; code=await f(H).inner_text('#lobCode')
    await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(2000); h=lambda c:f(H).evaluate(E1,c); g=lambda c:f(G).evaluate(E1,c)
    for k in('ghost','zombie'):
      if k!=await h('META.id'): await f(H).dispatch_event(f'#gameTabs button[data-k={k}]','click'); await w(1200)
      await H.screenshot(path=f'out/p_{k}0.png'); await f(H).click('#confBtn'); box=await f(H).evaluate("document.querySelector('#confM .kcard').getBoundingClientRect().height"); await f(H).click('#confSeg [data-t=power]'); print(k,'視窗高度 規則/強度',box,await f(H).evaluate("document.querySelector('#confM .kcard').getBoundingClientRect().height"))
      await f(H).click('.pseg button[data-side=h] >> nth=2'); await f(H).click('.pseg button[data-side=g] >> nth=3'); await f(H).click('#confRows button[data-k=g_ai][data-d="1"]'); await w(300); await H.screenshot(path=f'out/p_{k}1.png')
      await f(G).click('#pwBtn'); await w(200); print('  朋友看到',await f(G).inner_text('#pwBtn'),'｜按鈕全鎖',await f(G).evaluate("[...document.querySelectorAll('#confRows button')].every(b=>b.disabled)"),'｜房主',await f(H).inner_text('#pwBtn')); await f(G).click('#confClose')
      await h("setConf({...CONF,time:9},'time')"); await f(H).click('#confClose'); await f(G).click('#goBtn'); await w(400); await f(H).click('#goBtn'); await w(1500); q="[G.diff,pw('h','sp'),pw('g','ai'),G.humans.find(u=>u.ai&&u.kind==='h').maxHp,G.ghosts.map(x=>x.drain).join(),handOf(G.humans.find(u=>u.ai)).react<G.humans.find(u=>u.ai&&u.hand).hand.react]"; print('  開場 房主',await h(q)); print('  朋友端',await g("[G.diff,pw('h','sp'),pw('g','ai')]"))
      await h('goHome()'); await w(500); await f(H).click('#pwBtn'); await f(H).click('#confReset'); print('  恢復強度後',await f(H).inner_text('#pwBtn'),'時限仍是',await h('CONF.time')); await f(H).click('#confSeg [data-t=rule]'); await f(H).click('#confReset'); print('  恢復規則後',await h('CONF.time'),await f(H).inner_text('#confBtn')); await f(H).click('#confClose')
    await b.close()
asyncio.run(main())
