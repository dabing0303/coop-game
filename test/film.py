"""攝影師：主動不變（扇形定身）；被動底片顯影：拍到的鬼 6 秒出現在小地圖，沒拍到的不會；不再自動緩速；朋友也看得到"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
JS="""(()=>{CONF=okConf({...defConf(),map:0});newGame('h');G.solo=true;const R={},P=G.humans[0],[a,b]=G.ghosts;for(const h of G.humans)if(h!==P){h.state='dead'}P.ai=false;P.cls='archer';P.skill='snare';G.time=30;for(const g of G.ghosts){g.ai=false;g.stun=0;g.camT=0}
const c=rooms[14];let s=null;for(const r of rooms){if([-3,-2,-1,0,1,2,3].every(i=>grid[r.cy][r.cx+i]===0)){s=r;break}}P.x=(s.cx-2)*T;P.y=s.cy*T+16;a.x=P.x+3*T;a.y=P.y;b.x=T*2;b.y=T*2;P.face=0;P.skillCd=0;
const run=t=>{for(let i=0;i<t/.02;i++){a.x=P.x+3*T;a.y=P.y;a.cdT=9;P.dir={x:0,y:0};step(.02)}};run(1.5);R.slow=a.slowT;R.auto=G.flashes.length;P.skillCd=0;P.in={...blankIn(),S:1};playerHuman(P);R.stun=+a.stun.toFixed(2);R.camA=a.camT;R.camB=b.camT;R.cd=+P.skillCd.toFixed(1);R.exp=+(snareDur()*ccM(a)).toFixed(2);run(5);R.at5=a.camT>0;run(1.3);R.at63=a.camT;return R})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns']);t=await b.new_page();t.on('pageerror',lambda e:print('ERR',str(e)[:300]));await t.goto('file:///home/claude/mini-games/test/ghost.html');await t.evaluate("()=>{window.requestAnimationFrame=()=>0}")
    r=await t.evaluate(E1,JS);ok('不再自動閃光緩速',r['slow']==0 and r['auto']==0,r);ok('主動一樣是定身',abs(r['stun']-r['exp'])<.05 and r['cd']>=3);ok('拍到的才顯影',r['camA']==6 and r['camB']==0);ok('6 秒後消失',r['at5'] and r['at63']==0)
    await t.evaluate(E1,"(()=>{newGame('h');G.player.cls='archer';G.player.skill='snare';return 0})()");await t.reload();await t.evaluate(E1,"CONF=okConf({...defConf(),map:0});CLS_KEYS;newGame('h');Object.assign(G.player,{cls:'archer',skill:'snare'});0");await t.wait_for_timeout(600);ok('被動欄位名稱','底片顯影' in await t.inner_text('body'));await t.screenshot(path='out/film.png')
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');await H.click('#btnHost');await H.wait_for_timeout(1500);code=await H.frames[-1].inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await G.wait_for_timeout(1500);hf=H.frames[-1];gf=G.frames[-1];await gf.click('#goBtn');await H.wait_for_timeout(400);await hf.click('#goBtn');await H.wait_for_timeout(4000)
    await hf.evaluate(E1,"G.time=40;const h=G.humans.find(u=>u.ai);G.ghosts[0].ai=false;h.x=G.ghosts[0].x-40;h.y=G.ghosts[0].y;h.state='alive';flashBurst(h);0");await G.wait_for_timeout(500);ok('朋友端也收到顯影',await gf.evaluate(E1,"G.ghosts[0].camT>4"));await b.close()
asyncio.run(main())
