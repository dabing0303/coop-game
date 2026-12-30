"""語言和字體大小：四款遊戲切成英文，逛過每個視窗、打一整場，列出還沒翻到的中文；順便截圖。python3 lang.py [en|zh] [字級]"""
import asyncio,sys
from playwright.async_api import async_playwright
LG=sys.argv[1] if len(sys.argv)>1 else 'en'; FS=sys.argv[2] if len(sys.argv)>2 else '1'
CN="()=>{const o=[];const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(/[\\u3400-\\u9fff]/.test(n.data)&&!e.closest('[data-raw],script,style')&&/[\\u3400-\\u9fff]/.test(n.data.replaceAll('大冰','')))o.push(n.data.trim().slice(0,60))}return[...new Set(o)]}"
OV="""()=>{const o=[];for(const e of document.querySelectorAll('button,.nm,.nx,.ht,.team,#leg,.vs,#hint,h2,h3,.crow,.krow,.urow,.lrow,.pk2,.slot,.wt,.mt')){const r=e.getBoundingClientRect();if(!r.width||e.id==='newsBtn'||getComputedStyle(e).visibility==='hidden')continue;if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).overflowX!=='auto'&&!e.matches('.slot'))o.push((e.id||e.className)+':'+e.textContent.trim().slice(0,30)+' '+e.scrollWidth+'>'+e.clientWidth);if(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1&&!e.closest('.overlay,#lobList,#picks'))o.push('出界 '+(e.id||e.className)+':'+e.textContent.trim().slice(0,30))}return[...new Set(o)].slice(0,12)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in ['ghost','zombie','hide','war']:
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print('ERR',k,str(e)[:300]))
      await g.goto('file:///home/claude/mini-games/test/test.html');await g.evaluate(f"()=>{{localStorage.setItem('mini-lang','{LG}');localStorage.setItem('mini-fs','{FS}');localStorage.setItem('mini-game','{k}')}}");await g.reload();await g.fill('#name','大冰')
      rep=lambda n,L:[print(f'{k} {n}:',x) for x in L]
      if k=='ghost':
        await g.screenshot(path=f'out/l_{LG}{FS}_home.png');rep('首頁',await g.evaluate(CN) if LG=='en' else []);await g.click('#newsBtn');rep('公告',await g.evaluate(CN) if LG=='en' else []);await g.screenshot(path=f'out/l_{LG}{FS}_news.png');await g.click('#newsClose')
      await g.click('#btnHost');await g.wait_for_selector('.gameFrame.show',timeout=20000);await g.wait_for_timeout(500);f=g.frames[-1];E=lambda s:f.evaluate('s=>window.__E(s)',s)
      async def look(n,shot=True):
        await g.wait_for_timeout(250)
        if LG=='en':rep(n+' 沒翻',await f.evaluate(CN))
        rep(n+' 擠到',await f.evaluate(OV))
        if shot:await g.screenshot(path=f'out/l_{LG}{FS}_{k}_{n}.png')
      await look('lobby')
      for i in range(len(await f.query_selector_all('#picks button'))):
        q=await f.query_selector_all('#picks button')
        if i<len(q):await f.evaluate('i=>document.querySelectorAll("#picks button")[i]?.click()',i);await g.wait_for_timeout(60)
        if LG=='en':rep('角色',await f.evaluate(CN))
      n=len(await f.query_selector_all('#sideSeg button'))
      if n>1:
        await f.evaluate('()=>document.querySelectorAll("#sideSeg button")[1].click()');await look('side2')
        for i in range(len(await f.query_selector_all('#picks button'))):
          q=(await f.query_selector_all('#picks button'))
          if i<len(q):
            await f.evaluate('i=>document.querySelectorAll("#picks button")[i]?.click()',i);await g.wait_for_timeout(60)
            if LG=='en':rep('角色',await f.evaluate(CN))
        await f.evaluate('()=>document.querySelectorAll("#sideSeg button")[0].click()')
      for o,cl,m in [('confBtn','confClose','conf'),('keysBtn','keysClose','keys'),('gameBtn','gameClose','game'),('mapBtn','mapClose','map'),('menuGear','setClose','set')]:
        await f.click('#'+o);await look(m)
        if m=='conf':await f.click('#confSeg button[data-t=power]');await look('power')
        await f.click('#'+cl)
      await f.click('#rulesBtn')
      for i in range(3):await f.click(f'#ruleSeg button[data-p="{i}"]');await look(f'rules{i}',i<2)
      await f.click('#rulesClose');await f.click('#goBtn');await g.wait_for_timeout(5000);await look('play')
      # 讓電腦替玩家打完，一路收集沒翻到的字（包含畫布上的）
      await E("G.player.ai=true;for(let i=0;i<900&&G.running;i++){update(.1);if(i%5===0){viewTick(.1);hud();render(i/10)}}0") if k!='war' else await E("G.player.ai=true;for(let i=0;i<2500&&G.running;i++){update(.1);if(i%5===0){hud();render(i/10)}}0")
      await look('mid')
      await E("for(let i=0;i<9000&&G.running;i++){update(.1);if(i%5===0){hud();render(i/10)}}0");await g.wait_for_timeout(6500);await look('end')
      if LG=='en':print(k,'畫布或文字沒翻到',await E("JSON.stringify([...UI18.miss])"))
      await c.close()
    await b.close()
asyncio.run(main())
