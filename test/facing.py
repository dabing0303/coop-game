"""角色面向準心：五款的真人角色，往右走、滑鼠在左邊，臉都要朝左；站著也一樣。比賽中有準心、藏滑鼠箭頭，結束後箭頭回來"""
import asyncio,sys
from playwright.async_api import async_playwright
bad=[]
CASES=[('ghost','人類',"{const h=G.humans[0];G.player.ai=true;h.ai=false;h.in=null;h.auto=false;G.player=h;G.role='h';if(AUTO.on)toggleAuto()}"),('ghost','鬼',"{const g=G.ghosts[0];G.player.ai=true;g.ai=false;g.in=null;G.player=g;G.role='g'}"),('zombie','人類',"G.kingU=null;"),('zombie','殭屍王',"G.kingU=[G.player];reveal();"),('hide','人類',''),('war','隊員',''),('escort','隊員','')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k,n,pre in CASES:
      g=await b.new_page(viewport={'width':1180,'height':664}); g.on('pageerror',lambda e:(print(k,'ERR',str(e)[:200]),bad.append(k))); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); E=lambda s:g.evaluate('c=>window.__E(c)',s)
      await E("CONF=okConf({...baseConf(2),map:2});newGame();G.time=40;"+pre+"for(const u of[...G.humans,...G.ghosts])if(u!==G.player){u.think=1e9;u.ai=false;u.in=null}0"); await g.wait_for_timeout(300)
      lost=await E("(()=>{const a=mapMsg(),b=goMsg();return Object.keys(a).filter(k=>k!=='g'&&JSON.stringify(a[k])!==JSON.stringify(b[k])).join()})()")
      if lost: bad.append(f'{k}{n}'); print('   開場訊息蓋掉了地圖的欄位：',lost)
      r=[]
      for key,mx in((None,200),('d',200),('a',980)):
        await E("{const c=(G.cells||[...Array(W*H).keys()].filter(i=>!collideW((i%W+.5)*T,((i/W|0)+.5)*T,14))).map(c=>({x:(c%W+.5)*T,y:((c/W|0)+.5)*T})).find(q=>clearLine(q.x-120,q.y,q.x+120,q.y,15));G.player.x=c.x;G.player.y=c.y;G.player.inv=9}0")
        await g.mouse.move(mx,332)
        if key: await g.keyboard.down(key)
        x0=await E('G.player.x'); await g.wait_for_timeout(350); f=await E('Math.cos(G.player.face)'); x1=await E('G.player.x')
        if key: await g.keyboard.up(key)
        r.append((round(f,2),round(x1-x0))); v=(f<-.7 if mx<590 else f>.7) and (not key or abs(x1-x0)>4)
        if not v: bad.append(f'{k}{n}')
      c=lambda:g.evaluate("getComputedStyle(document.querySelector('#c')).cursor")
      import io;from PIL import Image
      await g.mouse.move(900,140);await g.wait_for_timeout(200);im=Image.open(io.BytesIO(await g.screenshot(clip={'x':885,'y':125,'width':30,'height':30}))).convert('L');lit=sum(1 for p in im.getdata() if p>90)
      if not 10<lit<300: bad.append(f'{k}{n}');print('   滑鼠的位置沒看到準心',lit)
      on=await c(); on2=await g.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>r(1)))"); await g.screenshot(path=f'out/xh_{k}_{len(r)}{n}.png')
      await E("G.running=false;0"); await g.wait_for_timeout(150); off=await c()
      if not(on=='none' and on2 and off!='none'): bad.append(f'{k}{n}'); print('   準心/滑鼠不對',on,on2,off)
      print('  ✓' if f'{k}{n}' not in bad else '  ✗',k,n,'站著、往右走、往左走（臉的左右, 走了幾點）',r); await g.close()
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
