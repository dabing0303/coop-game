"""手機操作：五款的搖桿、按鈕、自動瞄準（真的用觸控事件），並截圖 out/tc_*.png"""
import asyncio
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':844,'height':390},device_scale_factor=2,is_mobile=True,has_touch=True)
    for k,mk,foe in(('hide','newGame()',"foes()[0]"),('ghost',"newGame('h','archer')",None),('ghost',"newGame('g','shade')","G.humans[3]"),('zombie','newGame();G.kingU=null',"G.humans.find(u=>u!==P)"),('zombie',"newGame();G.kingU=null;becomeZ(G.player)","G.humans.find(u=>u!==P)"),('war','newGame()',"G.humans.find(u=>u.side!==P.side)"),('escort','newGame()',None)):
      P=await c.new_page(); P.on('pageerror',lambda e:(print(k,'ERR',str(e)[:300]),bad.append(k+' 錯誤'))); await P.goto(f'file:///home/claude/mini-games/test/{k}.html'); w=P.wait_for_timeout; e=lambda s:P.evaluate('c=>window.__E(c)',s); cdp=await c.new_cdp_session(P); T={}
      async def touch(ty): await cdp.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in T.items()]})
      async def down(i,x,y): T[i]=(x,y); await touch('touchStart')
      async def move(i,x,y): T[i]=(x,y); await touch('touchMove')
      async def up(i): T.pop(i); await touch('touchEnd')
      async def at(a): return await P.evaluate("a=>{const b=[...document.querySelectorAll('.tb')].find(b=>b.dataset.a===a&&b.style.display!=='none');if(!b)return null;const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}",a)
      tag=k+('_'+('g' if "'g'" in mk or 'becomeZ' in mk else 'h') if k in('ghost','zombie') else '')
      print('==',tag); await e(mk+";for(const u of[...G.humans,...G.ghosts])u.think=1e9;G.time=20;0"); await w(400)
      await e("{const P=G.player,c=(G.cells||rooms.map(r=>r.cy*W+r.cx)).map(q=>({x:(q%W)*T+T/2,y:((q/W)|0)*T+T/2})).find(q=>clearLine(q.x-70,q.y,q.x+120,q.y,14));P.x=c.x;P.y=c.y;P.inv=99;window.C=c;const F=(G.cells||rooms.map(r=>r.cy*W+r.cx)).map(q=>({x:(q%W)*T+T/2,y:((q/W)|0)*T+T/2})).sort((a,b)=>dist(b,c)-dist(a,c))[0];window.F=F}0"); await w(150)
      x0=await e('G.player.x'); await down(1,150,250); await move(1,198,250); await w(450); x1=await e('G.player.x'); ok('搖桿往右走',x1-x0>15,round(x1-x0)); await P.screenshot(path=f'out/tc_{tag}.png')
      await up(1); await w(150); x2=await e('G.player.x'); await w(250); ok('放開就停',abs(await e('G.player.x')-x2)<3)
      print('   按鈕',await P.evaluate("[...document.querySelectorAll('.tb')].filter(b=>b.style.display!=='none').map(b=>b.innerText.replace(/\\n/g,'／'))"))
      bt=await P.evaluate("(()=>{const R=[...document.querySelectorAll('.tb')].filter(b=>b.style.display!=='none').map(b=>b.getBoundingClientRect());let n=0;R.forEach((a,i)=>R.forEach((b,j)=>{if(j>i&&Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)<(a.width+b.width)/2-1)n++}));return n})()"); ok('按鈕沒有重疊',bt==0,bt)
      if foe and k!='hide':
        await e("{const P=G.player;P.x=C.x;P.y=C.y;const V="+foe+";window.V=V;for(const u of[...G.humans,...G.ghosts])if(u!==P&&u!==V){u.x=F.x;u.y=F.y}V.x=C.x+(isFinite(P.r)?P.r:10)+V.r+"+('60' if k in('war',) or 'becomeZ' not in mk and k=='zombie' else '8')+";V.y=C.y;V.state='alive';V.hp=V.maxHp=40;V.inv=0;V.dir={x:0,y:0};V.ai=false;V.in=null;"+("V.kind='z';V.king=false;V.kt='';" if tag=='zombie_h' else '')+("P.sl[0]={k:'pistol',a:12};" if tag=='zombie_h' else '')+"P.aim=2;P.stun=0;P.cdT=0}0")
        await w(500); ok('自動瞄準',abs(await e('G.player.aim'))<.25,round(await e('G.player.aim'),2)); h=await e('V.hp'); q=await at('atk'); await down(2,*q); await w(700); await P.screenshot(path=f'out/tc_{tag}2.png'); await up(2); await w(200); h2=await e('V.hp'); ok('按住攻擊打得到',h2<h,f'{h}→{h2}'); await w(400); ok('放開就不打',not await e('mouse.on'))
        # 隔著牆不瞄
        await e("{V.x=F.x;V.y=F.y}0"); await w(250); ok('看不到就不瞄',await e('TAIM.u===null'))
      if k=='hide':
        await e("{const P=G.player,o=CLO.findIndex(o=>o.fx===undefined||true);for(const g of foes()){g.x=T*1.5;g.y=T*1.5}const c=CLO[o];window.K=o;let d=[[0,1],[0,-1],[1,0],[-1,0]].find(([a,b])=>!collideW(c.tx*T+16+a*26,c.ty*T+16+b*26,P.r));P.x=c.tx*T+16+d[0]*26;P.y=c.ty*T+16+d[1]*26}0"); await w(250); print('   提示',await P.evaluate("document.getElementById('hint').innerText"))
        q=await at('act'); await down(2,*q); await w(120); await up(2); await w(200); ok('按互動躲進櫃子',await e('G.player.hide>=0'))
      if k=='war':
        await e("{const P=G.player;P.sl=[{k:'pistol',a:5},{k:'rifle',a:45,m:9},null,null]}0"); await w(200); q=await at('wheel'); await down(2,*q); await w(80); await up(2); await w(200); ok('換武器',await e('G.player.sel')==1); q=await at('reload'); await down(2,*q); await w(80); await up(2); await w(150); ok('換彈',await e('G.player.rlT>0'))
      if k=='escort':
        await e("{const P=G.player,z=mkZ?0:0}0") if False else None
        await w(300); q=await at('gear'); ok('有裝備鈕',bool(q)); await down(2,*q); await w(100); await up(2); await w(200); ok('用了裝備',await e('G.player.gcd>0'))
        await e("{const u=G.player;u.state='gone';G.spectate=true}0"); await w(300); await P.screenshot(path='out/tc_escort_pick.png')
      n0=await e('NEARBY'); r=await P.evaluate("(()=>{const r=document.getElementById('mini').getBoundingClientRect();return[r.x+20,r.y+20]})()"); await P.touchscreen.tap(*r); await w(120); ok('點地圖切換範圍',await e('NEARBY')!=n0)
      await P.close()
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad))
asyncio.run(main())
import sys;sys.exit(1 if bad else 0)
