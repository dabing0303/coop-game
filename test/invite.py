import asyncio
from playwright.async_api import async_playwright
U='file:///home/claude/mini-games/test/test.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def ctx(): 
      c=await b.new_context(viewport={'width':1180,'height':664}); await c.grant_permissions(['clipboard-read']); return c
    async def pg(c,u,n): g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto(u); return g
    c1=await ctx(); H=await pg(c1,U,'H'); await H.fill('#name','大冰'); await H.click('#btnHost'); await H.wait_for_timeout(1500); hf=H.frames[-1]; code=await hf.inner_text('#lobCode')
    clip=lambda: H.evaluate("navigator.clipboard.readText().catch(e=>'ERR '+e)")
    await H.screenshot(path='out/lk0.png')
    await hf.click('#copyBtn'); await H.wait_for_timeout(200); print('code',code,'| label',await hf.inner_text('#copyBtn')); await H.evaluate("window.focus()"); 
    print('clip',await clip()); await hf.click('#linkBtn'); await H.wait_for_timeout(200); link=await clip(); print('link',link); await H.wait_for_timeout(1600); print('label back',await hf.inner_text('#linkBtn'))
    q=link.split('?')[1]
    c2=await ctx(); G=await pg(c2,U+'?'+q,'G'); await G.wait_for_timeout(300); print('new friend msg:',await G.inner_text('#msg'),'| code',await G.input_value('#code'),'| url',G.url.split('/')[-1],'| focus',await G.evaluate('document.activeElement.id')); await G.screenshot(path='out/lk1.png')
    await G.keyboard.type('朋友'); await G.keyboard.press('Enter'); await G.wait_for_selector('#gameFrame',timeout=45000); await G.wait_for_timeout(1500); print('joined',await G.frames[-1].inner_text('#lobCode'))
    await G.close(); await H.wait_for_timeout(1500); G=await pg(c2,U+'?'+q.lower().replace('room=','room='),'G2'); await G.wait_for_selector('#gameFrame',timeout=45000); print('returning friend auto joined'); await G.reload(); await G.wait_for_timeout(500); print('reload stays in menu',await G.is_visible('#menu'),repr(await G.inner_text('#msg')))
    X=await pg(c2,U+'?room=<b>x','X'); await X.wait_for_timeout(300); print('bad link ignored',repr(await X.input_value('#code')))
    await b.close()
asyncio.run(main())
