"""比賽中才進來的人：先觀戰、看得到畫面在動、能切換看誰、結束後回待機室一起玩下一場"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:400])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); f=lambda P:P.frames[-1]; w=H.wait_for_timeout; await H.click('#btnHost'); await w(1500); code=await f(H).inner_text('#lobCode')
    for k in('ghost','zombie','hide'):
      if await f(H).evaluate(E1,'META.id')!=k: await f(H).dispatch_event(f'#gameTabs button[data-k={k}]','click'); await w(1500)
      G=await mk('朋友'); h=lambda c:f(H).evaluate(E1,c); g=lambda c:f(G).evaluate(E1,c)
      await f(H).click('#goBtn'); await w(4500); solo=await h('G.solo')
      if k=='zombie': await h('G.time=11;0')
      await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(1500); await G.screenshot(path=f'out/w_{k}1.png'); await w(1500)
      print(k,'開場單人',solo,'→ 觀戰',await g('G.watch'),'在跑',await g('G.running'),'房主 solo',await h('G.solo'),'房主場上人數',await h('G.humans.length'),await g('G.humans.length'))
      print('  提示',await f(G).inner_text('#hint'),'｜看著',(await f(G).inner_text('#specWho')).replace('\n',' '),'｜房主訊息',(await f(H).inner_text('#log')).replace('\n','｜')[-40:])
      t=await g('G.time'); a=await g('camTarget().name'); X=await g("JSON.stringify(G.humans.map(u=>Math.round(u.x)))"); await G.keyboard.press('d'); await w(700); print('  按 D 換人',a,'→',await g('camTarget().name'),'時間在走',await g('G.time')-t>.4,'畫面在動',X!=await g("JSON.stringify(G.humans.map(u=>Math.round(u.x)))"))
      for q in ('w','e','q','f',' '): await G.keyboard.press('Space' if q==' ' else q)
      await G.mouse.click(700,300); await G.keyboard.press('d'); await w(400); await G.screenshot(path=f'out/w_{k}2.png')
      if k=='zombie':
        await h("SPEC='team';pushLobby();0"); await w(400); await G.keyboard.press('a'); await w(300); print('  只看隊友模式',await g('SPEC+" "+(eyes()===camTarget())')); await h("SPEC='all';pushLobby();0")
      await h({'ghost':"for(const u of G.humans)u.state='escaped';0",'zombie':"for(const u of G.humans)u.state='gone';0",'hide':"G.won=MISN-1;G.mis=null;G.restT=0;0"}[k])
      if k=='hide': await w(200); await h('endMis(true)')
      await w(3800); print('  結算',await f(G).inner_text('#endT'),'｜',await f(G).inner_text('#endS')); await f(H).click('#toMenu'); await w(700); print('  回待機室',await f(G).is_visible('#menu'),await f(G).inner_text('#goBtn'))
      await f(G).click('#goBtn'); await w(400); await f(H).click('#goBtn'); await w(3500); print('  下一場一起玩',await g('G.running+" 觀戰="+!!G.watch+" "+G.player.name'),'操作列',await f(G).is_visible('#hudL'))
      # 上場的人斷線回來要接回原本的角色，不是觀戰
      if k=='hide': await G.reload(); await w(1000); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(3000); print('  斷線回來',await g('"觀戰="+!!G.watch+" "+G.player.name'))
      await h('goHome()'); await w(500); await G.close(); await w(800)
      for _ in range(30):
        if await h('PL.length')==1: break
        await w(500)
    await b.close()
asyncio.run(main())
