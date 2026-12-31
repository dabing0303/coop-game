"""毒王：一口 2 滴、毒 3 滴、碰撞 1 滴也中毒；連續咬毒照樣每秒發作；三隻王時也一樣"""
import asyncio
from playwright.async_api import async_playwright
ok=lambda n,v,x='':print('OK ' if v else 'ERR',n,x)
JS="""(()=>{window.__kt='toxic';CONF=okConf({...defConf(),kings:%d});newGame('h');const h=G.humans.find(u=>u.kind==='h'&&u!==G.player),z=G.humans.find(u=>u!==h&&u!==G.player);G.time=20;z.king=true;z.kind='z';z.kt='toxic';h.hp=h.maxHp=50;const one=zDmg(z);hurtH(h,z,one);const a=50-h.hp;for(let i=0;i<200;i++)poison(.02);const b=50-h.hp;
h.hp=50;h.pois=0;let n=0;for(let i=0;i<250;i++){if(i%%40===0){h.inv=0;hurtH(h,z,one);n+=one}poison(.02)}const c=50-h.hp-n;h.hp=50;h.pois=h.inv=0;GAME.claw.hit(z,h,true);for(let i=0;i<200;i++)poison(.02);return{one,a,b,c,e:50-h.hp}})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');g=await b.new_page();g.on('pageerror',lambda e:print('ERR',e));await g.goto('file:///home/claude/mini-games/test/zombie.html');await g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
    for k in (1,3):
      r=await g.evaluate('c=>window.__E(c)',JS%k);ok(f'{k} 隻王：一口 2 滴',r['a']==2,r);ok('  加上毒共 5 滴',r['b']==5);ok('  碰撞 1 滴、也中毒，共 4 滴',r['e']==4);ok('  5 秒內連續咬，毒扣了 4～5 滴',r['c'] in(4,5),r['c'])
    await b.close()
asyncio.run(main())
