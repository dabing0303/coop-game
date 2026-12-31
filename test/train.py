"""小火車：載人、推人、不會把人推進牆裡，朋友那邊看到的位置一樣"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
JS="""(()=>{const R={};CONF=okConf({...defConf(),map:2});newGame('h');G.solo=true;const P=G.player;for(const g of G.ghosts)g.stun=1e9;
const put=t=>{G.time=t;trT=t};R.track=railCells().filter(([x,y])=>grid[y][x]!==0).length;
// 上車廂，載一整趟
const Q=pk();Q.next=1e9;G.time=trT=50;rideStart('train',2);const L=Q.f.train;let c=trainPose(50)[2];P.x=c.x;P.y=c.y;P.dir={x:0,y:0};let off=0;while(G.time<L.end){G.time+=.02;rideTrain(.02,[P]);const q=trainPose(G.time)[2];off=Math.max(off,Math.hypot(P.x-q.x,P.y-q.y))}R.ride=Math.round(L.len/T);R.off=Math.round(off);
// 站在軌道上，跑 3 圈，看會不會卡進牆
let wall=0,mx=0;for(let k=0;k<60;k++){const[x,y]=pick(railCells());P.x=x*T+16;P.y=y*T+16;let px=P.x,py=P.y;rideStart('train',.5);for(let i=0;i<18/.02;i++){G.time+=.02;const loco=trainPose(G.time)[0];rideTrain(.02,[P]);if(collideW(P.x,P.y,P.r))wall++;mx=Math.max(mx,Math.hypot(P.x-px,P.y-py));px=P.x;py=P.y}}R.wall=wall;R.step=Math.round(mx*10)/10;
R.hp=P.hp===P.maxHp;const t0=performance.now();for(let i=0;i<500;i++)rideTrain(.02);R.us=Math.round((performance.now()-t0)*2);return R})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    t=await b.new_page();t.on('pageerror',lambda e:print('ERR',str(e)[:300]));await t.goto('file:///home/claude/mini-games/test/ghost.html');await t.evaluate("()=>{window.requestAnimationFrame=()=>0}")
    r=await t.evaluate(E1,JS);ok('載一站，人跟著車走',r['ride']>=20 and r['off']<=6,r);ok('軌道沒有東西擋',r['track']==0);ok('不會被推進牆裡、不會瞬移',r['wall']==0 and r['step']<=12);ok('不扣血',r['hp']);await t.close()
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');await H.click('#btnHost');await H.wait_for_timeout(1500);code=await H.frames[-1].inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await G.wait_for_timeout(1800)
    hf=H.frames[-1];gf=G.frames[-1];await hf.click('#mapBtn');await hf.click('#mapList button[data-v="2"]');await gf.click('#goBtn');await H.wait_for_timeout(400);await hf.click('#goBtn');await H.wait_for_timeout(4200);await hf.evaluate(E1,"pk().next=G.time+3;0")
    # 朋友站上車廂
    await gf.evaluate(E1,"(()=>{const c=trainPose(trT)[2];G.player.x=c.x;G.player.y=c.y;G.player.inv=99})()");await G.wait_for_timeout(1500);await gf.evaluate(E1,"(()=>{const c=trainPose(trT)[2];G.player.x=c.x;G.player.y=c.y})()");await G.wait_for_timeout(9000)
    a,c=await asyncio.gather(hf.evaluate(E1,"[trT,W,H,...trainPose(trT)[2]?[trainPose(trT)[2].x,trainPose(trT)[2].y]:[]]"),gf.evaluate(E1,"[trT,W,H,trainPose(trT)[2].x,trainPose(trT)[2].y,G.player.x,G.player.y]"))
    ok('兩邊車子位置接近',abs(a[0]-c[0])<.4 and a[1]==c[1]==85,(a,c));ok('朋友坐在車上',((c[3]-c[5])**2+(c[4]-c[6])**2)**.5<26)
    q=await hf.evaluate(E1,"(()=>{const u=G.humans.find(h=>h.rem);return[u.x,u.y]})()");ok('房主看到朋友也在車上',((a[3]-q[0])**2+(a[4]-q[1])**2)**.5<130,q)
    await G.screenshot(path='out/train.png');await b.close()
asyncio.run(main())
