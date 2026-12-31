"""換遊戲時地圖不變；其他設定仍然每款分開；重新整理也記得"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');await H.click('#btnHost');await H.wait_for_timeout(1500);code=await H.frames[-1].inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await G.wait_for_timeout(1500)
    async def pick(v): f=H.frames[-1];await f.click('#mapBtn');await f.click(f'#mapList button[data-v="{v}"]');await H.wait_for_timeout(300)
    async def go(k): await H.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await H.wait_for_timeout(1800)
    async def nm(): return [await x.frames[-1].inner_text('#mapBtn') for x in(H,G)]
    await pick(1);tot=await H.frames[-1].evaluate(E1,'CONF.total');await H.frames[-1].evaluate(E1,'setConf({...CONF,total:CONF.total-2},"total")')
    for k in('zombie','hide','war','ghost'): await go(k);n=await nm();ok(k+' 還是神社，朋友也看到',n==['荒廢神社']*2,n)
    ok('人數設定每款分開',await H.frames[-1].evaluate(E1,'CONF.total')==tot-2);await go('zombie');await pick(2);await go('ghost');n=await nm();ok('在別款改的也帶回來',n==['廢棄遊樂園']*2,n)
    await pick(-1);await go('hide');n=await nm();ok('隨機也沿用',n==['隨機地圖']*2,n);await pick(2)
    await H.reload();await H.click('#btnHost');await H.wait_for_timeout(1800);ok('重新整理後記得',await H.frames[-1].inner_text('#mapBtn')=='廢棄遊樂園');await b.close()
asyncio.run(main())
