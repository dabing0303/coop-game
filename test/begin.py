"""按開始後的過場：多快有反應、進度條會不會停、兩邊有沒有同步、有沒有收掉"""
import asyncio,base64,io,time
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
W="""()=>{const o=document.querySelector('#load'),L=window.__L=[];let l=performance.now();const f=t=>{L.push([Date.now(),+getComputedStyle(o).opacity,t-l,document.querySelector('#menu').style.display]);l=t;requestAnimationFrame(f)};requestAnimationFrame(f)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); w=H.wait_for_timeout; await w(1500); f=lambda P:P.frames[-1]; code=await f(H).inner_text('#lobCode'); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(2000)
    for k in('ghost','zombie','hide'):
      if await f(H).evaluate(E1,'META.id')!=k: await f(H).dispatch_event(f'#gameTabs button[data-k={k}]','click'); await w(1500)
      await f(G).click('#goBtn'); await w(400)
      for P in(H,G):
        await f(P).evaluate(W)
      t0=await f(H).evaluate("()=>{const t=Date.now();document.querySelector('#goBtn').click();return t}"); await w(110); await H.screenshot(path=f'out/b_{k}.png'); await w(2600)
      for n,P in(('房主',H),('朋友',G)):
        L=await f(P).evaluate('()=>window.__L'); A=[x for x in L if x[0]>=t0]; on=next(x[0]-t0 for x in A if x[1]>.3); full=next((x[0]-t0 for x in A if x[1]>.98),None); play=next(x[0]-t0 for x in A if x[3]=='none'); off=next(x[0]-t0 for x in A if x[0]-t0>on+50 and x[1]<.05 and x[0]-t0>=play); bare=max([x[2] for x in A if x[1]<.9],default=0)
        print(k,n,f'過場出現 {on}ms、蓋滿 {full}ms、進場 {play}ms、完全淡出 {off}ms，沒被蓋住時最長停頓 {bare:.0f}ms，進行中',await f(P).evaluate(E1,'!!(G&&G.running)'))
      await f(H).evaluate(E1,'goHome()'); await w(600); print('  回待機室後過場',await f(G).evaluate("()=>getComputedStyle(document.querySelector('#load')).opacity"))
    await b.close()
asyncio.run(main())
