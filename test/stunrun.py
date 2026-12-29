"""鬼被符咒定住時，旁邊的 AI 會不會趁機跑：量定住 4 秒後離鬼多遠、醒來 3 秒內有沒有被抓"""
import asyncio
from playwright.async_api import async_playwright
JS="""n=>window.__E(`(()=>{let far=0,idle=0,got=0,N=0;for(let i=0;i<${n};i++){CONF=defConf();newGame();G.player.ai=true;for(let t=0;t<14;t+=.04)update(.04);if(!G.running)continue;
const g=foes()[0],u=G.humans.find(u=>free(u)&&u.hide<0);if(!u)continue;for(const f of foes())if(f!==g)f.pauseT=9;let p=null;for(const c of shuffle(G.cells.slice())){const q=cellXY(c),d=dist(u,q);if(d>60&&d<100&&clearLine(u.x,u.y,q.x,q.y,11)){p=q;break}}if(!p)continue;g.x=p.x;g.y=p.y;g.pauseT=0;g.run=true;u.item='';u.job=null;u.aware={};u.inv=0;
g.stun=CHARM.t;g.run=false;g.tgt=null;const x=u.x,y=u.y;let mv=0;for(let t=0;t<4;t+=.04){const a=u.x,b=u.y;update(.04);mv+=Math.hypot(u.x-a,u.y-b)}if(!G.running)continue;N++;const d=dist(g,u)/T;far+=d;if(d<4&&u.hide<0)idle++;let c=0;for(let t=0;t<3&&G.running;t+=.04){update(.04);if(u.state==='caught')c=1}got+=c}
return 'n='+N+' 定住結束時離鬼 '+(far/N).toFixed(1)+' 格，還在 4 格內沒躲 '+(idle/N*100).toFixed(0)+'%，醒來 3 秒內被抓 '+(got/N*100).toFixed(0)+'%'})()`)"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); g.on('pageerror',lambda e:print('ERR',e)); await g.goto('file:///home/claude/mini-games/test/hide.html'); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); print('結果',await g.evaluate(JS,150)); await b.close()
asyncio.run(main())
