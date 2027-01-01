"""滑鼠停在格子上看說明：每一格都有、0.3 秒才出現、移開或開槍就消失、不擋射擊、英文沒有漏翻"""
import asyncio,os
from playwright.async_api import async_playwright
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
KS={'ghost':["newGame('h','archer')","newGame('h','stunt')","newGame('h','monitor')","newGame('g','spider');G.player.drain=50","newGame('g','mother')"],'zombie':["newGame();G.player.sl=[{k:'shotgun',a:5},{k:'bat',a:0},{k:'med',a:0},null]","window.__kt='hook';newGame();G.player.kind='z';G.player.king=true;G.player.kt='hook'"],'hide':["newGame()","newGame();G.player.item=Object.keys(ITM)[0]"],'war':["newGame();G.player.sl=[pistolNew(),{k:'sniper',a:5},{k:'rifle',a:9},null]"],'escort':["newGame();die(G.player);G.time=5;zField();toKing(G.player,'hook')","newGame();G.player.sl=[pistolNew(),{k:'mg',a:99},{k:'med',a:0},null]"]}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for lang in('zh','en'):
      for k,L in KS.items():
        if not os.path.exists(k+'.html'):continue
        c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(k,'ERR',str(e)[:300]));await g.add_init_script(f"try{{localStorage.setItem('mini-lang','{lang}')}}catch(e){{}}");await g.goto(f'file:///home/claude/mini-games/test/{k}.html');E=lambda s:g.evaluate('c=>window.__E(c)',s)
        for n,q in enumerate(L):
          await g.mouse.move(600,200);await E("(()=>{CONF=okConf(defConf());"+q+";document.querySelectorAll('#menu,#lobby').forEach(e=>e.style.display='none');step=()=>{};SEL=0})()" if k not in('ghost','hide') else "(()=>{CONF=okConf(defConf());"+q+";document.querySelectorAll('#menu,#lobby').forEach(e=>e.style.display='none');step=()=>{}})()");await g.wait_for_timeout(400)
          bad=await g.evaluate("()=>[...document.querySelectorAll('#hudL .slot')].filter(e=>!e.dataset.tip).map(e=>e.textContent)");R=await g.evaluate("()=>[...document.querySelectorAll('#hudL [data-tip]')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})");out=[]
          for i,(x,y) in enumerate(R):
            await g.mouse.move(x,y);await g.wait_for_timeout(120)
            if i==0 and n==0 and lang=='zh':ok(k+' 剛滑過去不會馬上跳出來',not await g.evaluate("()=>!!document.querySelector('.tipbox.on')"))
            await g.wait_for_timeout(430);t=await g.evaluate("()=>{const e=document.querySelector('.tipbox.on');if(!e)return null;const r=e.getBoundingClientRect();return[e.innerText.replace(/\\n+/g,'｜'),r.left>=0&&r.right<=innerWidth&&r.top>=0]}");out.append(t)
          import re
          ok(f'{lang} {k}{n} {len(R)} 格都有說明',not bad and all(t and t[1] for t in out) and (lang=='zh' or not any(re.search('[\u3400-\u9fff]',t[0]) for t in out)),bad or [t and t[0] for t in out])
          if lang=='zh' and n==0 or k=='ghost' and n==0:await g.mouse.move(*R[-1] if k=='ghost' else R[min(1,len(R)-1)]);await g.wait_for_timeout(500);await g.screenshot(path=f'out/tip_{lang}_{k}.png')
        if k=='war' and lang=='zh':
          x,y=R[1];await g.mouse.move(x,y);await g.wait_for_timeout(500);await g.mouse.down();await g.wait_for_timeout(200);ok('按著攻擊就收起來，而且照樣開槍',await E("mouse.on&&!document.querySelector('.tipbox.on')"));await g.mouse.up();await g.mouse.move(600,200);await g.wait_for_timeout(200);ok('移開就消失',not await g.evaluate("()=>!!document.querySelector('.tipbox.on')"))
        await c.close()
    await b.close()
asyncio.run(main())
