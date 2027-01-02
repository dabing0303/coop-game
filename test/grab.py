"""撿東西和扣扳機：三款有槍的遊戲，走過去不會撿、按 E 才撿、丟了不會自己回來、滿了交換、彈藥照樣走過去撿；急救包用完換回原本的槍、按著不放不會開槍"""
import asyncio,sys
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
SET={'war':"CONF=okConf({...baseConf(0),mode:0});newGame();G.time=20;",'zombie':"newGame();G.time=20;G.kingU=null;",'escort':"newGame();G.time=20;"}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in('war','zombie','escort'):
      print('==',k);g=await b.new_page(viewport={'width':1180,'height':664});g.on('pageerror',lambda e:'錯誤' in bad or (print('ERR',str(e)[:300]),bad.append('錯誤')));await g.goto(f'file:///home/claude/mini-games/test/{k}.html');E=lambda s:g.evaluate('c=>window.__E(c)',s);w=g.wait_for_timeout
      await E(SET[k]+"0")
      # 固定在安全的地方：無敵、附近沒有任務和別的東西
      await E("""{window.V=G.player;V.hp=V.maxHp;G.items=[];if(G.zs)G.zs=[];const pt=(x,y)=>!collideW(x,y,14)&&!(G.tasks||[]).some(t=>Math.hypot(t.x-x,t.y-y)<120)&&!collideW(x+24,y,14)&&!collideW(x-24,y,14);
        for(let n=0;n<4000&&!G.mis;n++){const c=G.cells?cellXY(pick(G.cells)):{x:V.x+(Math.random()-.5)*12*T,y:V.y+(Math.random()-.5)*8*T};if(c.x>0&&pt(c.x,c.y)){V.x=c.x;V.y=c.y;break}}window.PX0=V.x;window.PY0=V.y;window.KEEP=setInterval(()=>{V.inv=9;V.x=PX0;V.y=PY0;if(G.zs)G.zs=[];for(const u of G.humans)if(u!==V){u.x=u.y=3*T;u.think=9;u.inv=9;u.hp=u.maxHp}},15);window.PUT=(k,a,d)=>G.items.push({k,a,x:V.x+(d||10),y:V.y})}0""")
      await g.mouse.move(800,332);await E("PUT('rifle',30);0");await w(500);ok('走過去不會撿',await E("G.items.length===1&&!V.sl.some(s=>s&&s.k==='rifle')"));h=await g.text_content('#hint');ok('有提示','E' in h and '步槍' in h,h if 'E' in h else await E("JSON.stringify([G.player===V,V.state,V.kind,V.ai,G.running,G.over,V.x,V.y,V.working,V.sl,G.items,document.getElementById('hint').textContent,G.time,collideW(V.x,V.y,10),(pickWay(V)||{}).t])"));await g.screenshot(path=f'out/gr_{k}.png')
      await g.keyboard.press('e');await w(200);ok('按 E 撿起',await E("G.items.length===0&&V.sl.some(s=>s&&s.k==='rifle')"))
      i=await E("V.sl.findIndex(s=>s&&s.k==='rifle')");await g.keyboard.press(str(i+1));await w(150);await g.keyboard.press('g');await w(2200);ok('丟掉後站著不動，不會撿回來',await E("G.items.length===1&&!V.sl.some(s=>s&&s.k==='rifle')"));await g.keyboard.press('e');await w(200);ok('再按 E 撿得回來',await E("V.sl.some(s=>s&&s.k==='rifle')"))
      i=await E("V.sl.findIndex(s=>s&&s.k==='rifle')");await E("V.sl[V.sl.findIndex(s=>s&&s.k==='rifle')].a=40;PUT('ammo',0);0");await w(300);ok('彈藥走過去就撿',await E("!G.items.length&&V.sl.find(s=>s&&s.k==='rifle').a>40"))
      await E("PUT('med',0);0");await g.keyboard.press('e');await w(200);m=await E("V.sl.findIndex(s=>s&&s.k==='med')");ok('急救包按 E 撿',m>=0)
      await g.keyboard.press(str(i+1));await w(200);await E("V.hp=V.maxHp-4;0");await g.keyboard.press(str(m+1));await w(200);await g.mouse.down();a0=await E("V.sl.map(s=>s?s.a:0).join()");u=await E("WPN.med.use");await w(int(u*1000*1.3)+900)
      ok('急救包用完',await E("!V.sl.some(s=>s&&s.k==='med')"));ok('換回原本的步槍',await E("held(V)&&held(V).k")=='rifle');ok('按著不放沒有開槍',await E("V.sl.map(s=>s?s.a:0).join()")==a0)
      await g.mouse.up();await w(150);await g.mouse.down();await w(300);await g.mouse.up();ok('放開再按就能開槍',await E("V.sl.map(s=>s?s.a:0).join()")!=a0)
      await E("for(let i=0;i<4;i++)if(!V.sl[i])V.sl[i]={k:i%2?'shotgun':WPN.sniper?'sniper':'bat',a:5};G.items=[];PUT(V.sl.some(s=>s.k==='shotgun')?'med':'shotgun',6);0");await w(150);n=await E("G.items[0].k");await g.keyboard.press('e');await w(250);ok('滿了換掉手上的',await E("held(V).k")==n and await E("G.items.some(i=>i.k==='rifle')"))
      await E("V.sl.fill(null,1);if(V.sl[0]&&V.sl[0].k!=='pistol')V.sl[0]={k:'pistol',a:12};G.items=[];0");await g.evaluate("document.querySelector('#gh_ap [data-v=on]').click()");await E("PUT('rifle',30);0");await w(400);ok('開自動拾取：走過去就撿',await E("V.sl.some(s=>s&&s.k==='rifle')"))
      i=await E("V.sl.findIndex(s=>s&&s.k==='rifle')");await g.keyboard.press(str(i+1));await w(150);await g.keyboard.press('g');await w(2200);ok('自己丟的不會自動撿回來',await E("G.items.some(i=>i.k==='rifle'&&i.by===V.i)&&!V.sl.some(s=>s&&s.k==='rifle')"),await E("JSON.stringify([G.items.map(i=>[i.k,i.by,Math.round(Math.hypot(i.x-V.x,i.y-V.y))]),V.sl])"));await g.evaluate("document.querySelector('#gh_ap [data-v=off]').click()")
      await g.close()
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
