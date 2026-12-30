"""操作：鬼的揮爪和碰撞（共用冷卻）、三種移動方式、M 鍵切換、設定會記住"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':1180,'height':664})
    for k,mk in(('ghost',"newGame('g','shade')"),('zombie',"newGame();G.kingU=null;becomeZ(G.player)"),('war',"newGame()"),('hide','newGame()')):
      P=await c.new_page(); P.on('pageerror',lambda e:print(k,'ERR',str(e)[:300])); await P.goto(f'file:///home/claude/mini-games/test/{k}.html'); w=P.wait_for_timeout; e=lambda s:P.evaluate('c=>window.__E(c)',s)
      try:
        await e(mk+";for(const u of[...G.humans,...G.ghosts])u.think=1e9;G.time=GRACE_();0".replace('GRACE_()','20')); await w(300)
        print('==',k,'移動方式',await e('MOVE'),await e('moveText()'))
        FREE="const P=G.player,c=(G.cells||rooms.map(r=>r.cy*W+r.cx)).map(q=>({x:(q%W)*T+T/2,y:((q/W)|0)*T+T/2})).find(q=>clearLine(q.x-70,q.y,q.x+120,q.y,14));"
        if k in('ghost','zombie'):
          SET=FREE+"for(const u of[...G.humans,...G.ghosts])if(u!==P){u.x=T*1.5;u.y=T*1.5;u.inv=99}const V=G.humans.find(u=>u!==P&&u.kind==='h'&&u.state==='alive');window.V=V;V.hp=V.maxHp=30;V.inv=0;V.ai=false;V.in=null;V.dir={x:0,y:0};P.x=c.x;P.y=c.y;P.stun=0;P.cdT=0;P.biW=0;P.rec=0;P.path=[];"
          for name,d in(('隔一小段','P.r+V.r+9'),('太遠','P.r+V.r+45'),('碰到','P.r+V.r+1')):
            await e("{"+SET+f"V.x=P.x+{d};V.y=P.y}}0"); await w(250); a=await e('V.hp'); await P.mouse.move(900,332)
            if name!='碰到': await P.mouse.down(); await w(60); await P.mouse.up()
            await w(300); z=await e('V.hp'); print(f'  {name}: 沒按 {30-a}、按左鍵後共 {30-z}')
          await P.screenshot(path=f'out/ct_{k}.png')
        async def walk(btn,n):
          await e("{"+FREE+"for(const u of[...G.humans,...G.ghosts])if(u!==P){u.x=T*1.5;u.y=T*1.5;u.inv=99}P.x=c.x;P.y=c.y;P.stun=0;P.pauseT=0;P.sl&&(P.sl[0]=null)}0"); await P.mouse.move(900,332); await w(100); x=await e('G.player.x'); await P.mouse.down(button=btn); await w(450); await P.mouse.up(button=btn); await w(80); y=await e('G.player.x'); await w(250); z=await e('G.player.x'); print(f'  {n}: 走了 {y-x:.0f}，放開後 {z-y:.0f}')
        await walk('left','鍵盤模式 左鍵'); await P.keyboard.press('m'); await w(150); print('  按 M →',await e('moveText()')); await walk('left','左鍵移動 左鍵'); await walk('right','左鍵移動 右鍵')
        await e('setMove(2);0'); await walk('right','右鍵移動 右鍵'); await walk('left','右鍵移動 左鍵'); print('  攻擊鍵顯示',await e('atkKey()')); await P.keyboard.press('m'); print('  再按 M →',await e('MOVE'),'記住',await e("localStorage.getItem('gh_move1')")); await e('setMove(0);localStorage.removeItem("gh_move1");0')
      except Exception as x: print(k,'失敗',str(x)[:500])
      await P.close()
    await b.close()
asyncio.run(main())
