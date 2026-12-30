"""房間滿了的提示、房主離開後朋友回到首頁"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      g=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('主');await H.screenshot(path='out/home.png');await H.evaluate("for(const k in GAMES)GAMES[k].max=1");await H.click('#btnHost');await H.wait_for_timeout(2000);code=await H.frames[-1].inner_text('#lobCode');G=await mk('客');await G.fill('#code',code);await G.click('#btnJoin')
    for i in range(30):
      await G.wait_for_timeout(1000);t=await G.inner_text('#msg')
      if '已滿' in t:break
    print('滿房訊息:',t);await H.evaluate("for(const k in GAMES)GAMES[k].max=8");await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=40000);await H.evaluate('leaveRoom()');await G.wait_for_timeout(2500);print('房主離開後朋友:',await G.inner_text('#msg'),await G.is_visible('#menu'));await b.close()
asyncio.run(main())
