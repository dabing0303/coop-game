"""語言：房主英文、朋友中文一起玩，遊戲中切換、重開後記得、首頁設定"""
import asyncio,re
from playwright.async_api import async_playwright
CJK=re.compile('[\u3400-\u9fff]')
ok=lambda n,v,x='':print('OK ' if v else 'ERR',n,x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      g=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('Ice');G=await mk('朋友');f=lambda P:P.frames[-1];w=H.wait_for_timeout;h=lambda c:f(H).evaluate('c=>window.__E(c)',c);g=lambda c:f(G).evaluate('c=>window.__E(c)',c);T=lambda P,s:f(P).inner_text(s)
    await H.click('#setBtn');await H.click('.useg button[data-v=en]');await H.click('.useg button[data-v="1.15"]');ok('首頁切英文',await H.inner_text('#btnHost')=='Create room',await H.evaluate("getComputedStyle(document.querySelector('#setT')).fontSize"));await H.screenshot(path='out/l2_home.png');await H.keyboard.press('Escape');ok('Esc 關掉',not await H.is_visible('#set'))
    await H.click('#btnHost');await w(1800);code=await f(H).inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await w(1500)
    ok('房主英文',await T(H,'#goBtn')!='' and not CJK.search(await T(H,'#goBtn')),await T(H,'#goBtn'));ok('朋友中文',bool(CJK.search(await T(G,'#goBtn'))),await T(G,'#goBtn'))
    ok('朋友的名字不翻',('朋友' in await T(H,'#lobList')))
    await f(G).click('#goBtn');await w(400);await f(H).click('#goBtn');await w(7000)
    await h("REC=true;addLog('大型任務算 2 個','#fff',1);REC=false;0");await w(400);x,y=(await T(H,'#log')).split('\\n')[0],(await T(G,'#log')).split('\\n')[0];ok('同一則訊息各看各的',x.startswith('Big task') and y.startswith('大型任務'),x+' / '+y)
    await f(G).click('#gearBtn');await f(G).click('#setN [data-p=scr]');await f(G).click('.useg button[data-v=en]');await w(300);t=await T(G,'#hudC');ok('朋友遊戲中切英文',not CJK.search(t),t.replace('\n',' ')[:50]);await f(G).click('.useg button[data-v="1.3"]');await w(200);await G.screenshot(path='out/l2_g.png')
    await f(G).click('.useg button[data-v=zh]');await w(300);t=await T(G,'#hudC')+await T(G,'#setM');ok('切回中文',not re.search('Tasks|Settings|Escaped|Volume',t),t.replace('\n',' ')[:60])
    ok('規則切回中文',not re.search('[a-z]{5}',await f(G).evaluate("()=>[...document.querySelectorAll('.rp li')].map(e=>e.textContent).join()")))
    ok('外殼跟著換',await G.inner_text('#newsBtn')=='更新公告' or await G.evaluate("document.querySelector('#newsBtn').textContent")=='更新公告')
    await H.reload();ok('重開記得',await H.inner_text('#btnHost')=='Create room',await H.evaluate("document.documentElement.style.getPropertyValue('--fs')"))
    await b.close()
asyncio.run(main())
