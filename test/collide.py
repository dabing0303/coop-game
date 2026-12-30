"""友軍碰撞：四款都檢查「開」會擋、「關」會穿過，敵人一律會擋"""
import asyncio
from playwright.async_api import async_playwright
JS="""k=>window.__E(`(()=>{const out={};for(const col of[1,0]){CONF=okConf({...defConf(),col});newGame('h');const a=G.humans.filter(u=>(u.kind==='h'))[0],c=G.humans.find(u=>u!==a&&u.kind===a.kind&&(u.side||0)===(a.side||0));G.conf||(G.conf=CONF);
for(const u of G.humans)if(u!==a&&u!==c){u.x=-999;u.y=-999}a.x=500;a.y=500;c.x=516;c.y=500;const f=bodyHit(a,504,500);let e='-';const foeU='${k}'==='war'?G.humans.find(u=>u.side!==a.side):'${k}'==='ghost'?G.ghosts[0]:'${k}'==='zombie'?(()=>{const z=G.humans.find(u=>u!==a&&u!==c);z.kind='z';return z})():null;c.x=-999;if(foeU){foeU.x=514;foeU.y=500;e=bodyHit(a,504,500)}out[col?'開':'關']='隊友擋住 '+f+'、敵人擋住 '+e}
return JSON.stringify(out)+' 設定裡有 '+GAME.confCols.map(c=>c[1].includes('col')).join()})()`)"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in('ghost','zombie','hide','war'):
      g=await b.new_page(); g.on('pageerror',lambda e:print('ERR',e)); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); await g.wait_for_timeout(300); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); print(k,await g.evaluate(JS,k)); await g.close()
    await b.close()
asyncio.run(main())
