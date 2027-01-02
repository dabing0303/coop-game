"""開槍間隔的顯示：三款有槍的遊戲，狙擊／霰彈有圈、連射的沒有、手槍換彈有圈；手機在開槍鈕。截圖 out/rof.png"""
import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); shots=[]
    for ph in(0,1):
      c=await b.new_context(**(dict(viewport={'width':780,'height':350},is_mobile=True,has_touch=True) if ph else dict(viewport={'width':1180,'height':664})))
      for k,gun in(('war','sniper'),('zombie','shotgun'),('escort','sniper')):
        g=await c.new_page(); g.on('pageerror',lambda e:(print(k,'ERR',str(e)[:300]),bad.append('錯誤'))); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); E=lambda s:g.evaluate('c=>window.__E(c)',s)
        await E("newGame();G.time=20;"+("G.kingU=null;" if k=='zombie' else '')+"for(const u of[...G.humans,...(G.ghosts||[])])if(u!==G.player)u.think=1e9;const P=G.player;P.inv=99;P.state='alive';P.sl=["+("{k:'pistol',a:12}" if k!='zombie' else "{k:'pistol',a:9}")+",{k:'"+gun+"',a:5},{k:'rifle',a:30},null];0"); await g.wait_for_timeout(300)
        if not ph: await g.mouse.move(760,260)
        r=await E("(()=>{SEL=1;G.player.sel=1;G.player.cdT=0;G.player.useT=0;fire(G.player,true);return G.player.cdT})()"); await g.wait_for_timeout(330)
        v=await E("JSON.stringify(rofRing(G.player))"); ok(f"{'手機' if ph else '電腦'} {k} {gun} 有圈",v!='null',v)
        if ph: ok('  開槍鈕有進度',await g.evaluate("parseFloat(document.querySelector('.tb.p0 i').style.height)")>10)
        else: ok('  武器格有進度',await g.evaluate("!!document.querySelector('.slot.cur .sq i')"))
        if not ph:
          _=await E("(()=>{const P=G.player,q=aimPt(P),c=G.cam;return q?Math.hypot(q[0]-c.ox-P.x*c.s,q[1]-c.oy-P.y*c.s)/c.s/T:-1})()") if gun=='shotgun' else None
          await g.mouse.move(1100,330); await g.wait_for_timeout(60); d=await E("(()=>{SEL=1;const P=G.player;P.sel=1;const q=aimPt(P),c=G.cam;return q?Math.hypot(q[0]-c.ox-P.x*c.s,q[1]-c.oy-P.y*c.s)/c.s/T:-1})()"); R=await E(f"WPN.{gun}.range"); mx=await E("(mouse.x*DPR-G.cam.ox-G.player.x*G.cam.s)/G.cam.s/T"); ok('  準心停在射程邊緣',abs(d-R)<.05 if mx>R else d==-1,f'{d:.1f} 格，射程 {R}，滑鼠在 {mx:.1f}')
          await E("SEL=0;G.player.sel=0;0"); await g.wait_for_timeout(90); await g.screenshot(path=f'out/xh_{k}.png'); await g.mouse.move(640,330); await g.wait_for_timeout(60); ok('  射程內就跟著滑鼠',await E("aimPt(G.player)===null"))
          await g.evaluate("document.querySelector('#gh_xh [data-v=free]').click()"); await g.mouse.move(1150,330); await g.wait_for_timeout(60); ok('  設定改成跟著滑鼠',await E("aimPt(G.player)===null")); await g.evaluate("document.querySelector('#gh_xh [data-v=in]').click()")
        f=f'out/rof_{k}{ph}.png'; await g.screenshot(path=f); shots.append(f)
        await g.wait_for_timeout(1500); ok('  好了圈就消失',await E("rofRing(G.player)===null")); await E("SEL=2;G.player.sel=2;fire(G.player,true);0"); ok('  步槍不顯示',await E("rofRing(G.player)===null"))
        if k!='zombie': await g.wait_for_timeout(300); await E("SEL=0;G.player.sel=0;G.player.sl[0].a=3;reload(G.player);0"); await g.wait_for_timeout(200); ok('  手槍換彈有圈',await E("(rofRing(G.player)||[])[1]==='#ffe08c'"))
        await g.close()
    await b.close(); a=Image.open(shots[0]).convert('RGB'); S=Image.new('RGB',(1180,664+350)); S.paste(a,(0,0)); S.paste(Image.open(shots[3]).convert('RGB').resize((780,350)),(0,664)); S.save('out/rof.png')
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
