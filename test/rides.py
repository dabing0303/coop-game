"""遊樂園設施：配電箱都在、充電會動、碰碰車兩邊算的一樣而且不出場、木馬會帶人、車頭擋得住、不會推進牆、連線同步"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
GEN="""(()=>{CONF=okConf({...defConf(),map:2});const R={box:0,unreach:0,cars:99,site:0,in:0};for(let k=0;k<120;k++){newGame('h');const S=site();if(Object.keys(S.box).length<4)R.box++;if(!S.car||!S.ferris||!S.clown.length)R.site++;R.cars=Math.min(R.cars,PCARS.length);const d=bfsRaw(rooms[0].cy*W+rooms[0].cx);for(const b of Object.values(S.box)){const x=tile(b.x),y=tile(b.y);if(!D4.some(([a,c])=>d[(y+c)*W+x+a]>=0))R.unreach++}for(const h of G.humans)if(rideTouch(h.x,h.y,h.r-2))R.in++}return R})()"""
SIM="""(()=>{CONF=okConf({...defConf(),map:2});newGame('h');G.solo=true;const R={},P=G.player,Q=pk();for(const g of G.ghosts)g.stun=1e9;Q.next=1e9;const put=(x,y)=>{P.x=x;P.y=y;P.kn=null};const run=(s,f)=>{for(let i=0;i<s/.02;i++){G.time+=.02;f&&f(i);rideTrain(.02,[P])}};
/* 按住配電箱 */R.start={};for(const k of FACS){G.time=200;trT=G.time;for(const f of FACS)Object.assign(Q.f[f],{go:-99,end:-98,c:0});const o=k==='train'?trainPose(G.time)[0]:site().box[k];let s=null;for(let r=28;r<60&&!s;r+=4)for(let a=0;a<6.28;a+=.4){const x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;if(!collideW(x,y,P.r)&&!rideTouch(x,y,P.r)){s=[x,y];break}}put(...s);P.working=false;parkIn(ME,k);let t=0;while(Q.f[k].go<0&&t<12){G.time+=.02;t+=.02;trT=G.time;parkStep(.02)}R.start[k]=+t.toFixed(1);parkIn(ME,'')}
/* 碰碰車：從頭算和分段算一樣；不出場 */Q.f.bump.go=300;Q.f.bump.end=312;const c0=JSON.stringify(Q.f.bump.cars);let out=0;for(let t=300;t<=312;t+=.05){for(const c of bumpCars(t)){if(pFl(tile(c[0]),tile(c[1]))!=='m')out++}}const a=JSON.stringify(bumpCars(312));BS=null;const b=JSON.stringify(bumpCars(312));R.same=a===b;R.out=out;R.moved=JSON.parse(a).filter((c,i)=>Math.hypot(c[0]-JSON.parse(c0)[i][0],c[1]-JSON.parse(c0)[i][1])>40).length;R.n=JSON.parse(a).length;
/* 在碰碰車場裡站著：會被撞、不扣血、不進牆 */let wall=0,hit=0,far=0;for(let k=0;k<6;k++){Q.f.bump.cars=bumpCars(400+k*40).map(c=>c.slice());G.time=trT=400+k*40;Q.f.bump.go=G.time;Q.f.bump.end=G.time+12;let p=null;for(let n=0;n<300&&!p;n++){const x=site().bump.x+ra(-250,250),y=site().bump.y+ra(-70,70);if(pFl(tile(x),tile(y))==='m'&&!collideW(x,y,P.r)&&!rideTouch(x,y,P.r))p=[x,y]}put(...p);P.bmpT=0;let px=P.x,py=P.y;run(12,()=>{if(collideW(P.x,P.y,P.r))wall++;far=Math.max(far,Math.hypot(P.x-px,P.y-py));px=P.x;py=P.y});if(P.dizT>400+k*40)hit++}R.hit=hit;R.wall=wall;R.jump=+far.toFixed(1);
/* 木馬帶人 */G.time=trT=900;Object.assign(Q.f.car,{go:900,end:914});const C=site().car;put(C.x+2.6*T,C.y);const a0=Math.atan2((P.y-C.y)/3,(P.x-C.x)/4);let rot=0,l=a0;run(14,()=>{const n=Math.atan2((P.y-C.y)/3,(P.x-C.x)/4);let d=n-l;if(d>3)d-=6.283;if(d<-3)d+=6.283;rot+=d;l=n;if(collideW(P.x,P.y,P.r))wall++});R.rot=+rot.toFixed(1);R.wall=wall;
/* 車頭擋得住：停著時從四面走過去 */G.time=trT=1000;const p=trainPose(1000)[0];let deep=0,go=0;for(let k=0;k<16;k++){const an=k*.3927,x=p.x+Math.cos(an)*64,y=p.y+Math.sin(an)*64;if(collideW(x,y,P.r))continue;go++;put(x,y);for(let i=0;i<60;i++){moveEnt(P,p.x-P.x,p.y-P.y,112,.02);const h=touchOf(rideBodies()[0],P.x,P.y,P.r);if(h)deep=Math.max(deep,h.pen)}}R.deep=+deep.toFixed(1);R.dirs=go;R.hp=P.hp===P.maxHp;
const t0=performance.now();for(let i=0;i<300;i++){G.time+=.02;rideTrain(.02)}R.us=Math.round((performance.now()-t0)/.3);return R})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    t=await b.new_page();t.on('pageerror',lambda e:print('ERR',str(e)[:300]));await t.goto('file:///home/claude/mini-games/test/ghost.html');await t.evaluate("()=>{window.requestAnimationFrame=()=>0}")
    r=await t.evaluate(E1,GEN);ok('120 張都有配電箱、走得到',r['box']==0 and r['unreach']==0 and r['site']==0 and r['cars']>=2 and r['in']==0,r)
    r=await t.evaluate(E1,SIM);ok('五座都能按住啟動',all(v<6 for v in r['start'].values()),r['start']);ok('碰碰車會亂跑、不出場、重算一樣',r['same'] and r['out']==0 and r['moved']>=r['n']-1,r);ok('會被撞到，不進牆、不扣血、不瞬移',r['hit']>=3 and r['wall']==0 and r['hp'] and r['jump']<24);ok('木馬帶著人轉',r['rot']>5,r['rot']);ok('車頭走不上去',r['deep']<3 and r['dirs']>=3,r['deep']);ok('算得夠快',r['us']<900,r['us']);await t.close()
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');await H.click('#btnHost');await H.wait_for_timeout(1500);code=await H.frames[-1].inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await G.wait_for_timeout(1800)
    for k in('ghost','zombie','hide','war'):
      if k!='ghost':await H.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await H.wait_for_timeout(1800)
      hf=H.frames[-1];gf=G.frames[-1];h=lambda c:hf.evaluate(E1,c);g=lambda c:gf.evaluate(E1,c)
      if k=='ghost':await hf.click('#mapBtn');await hf.click('#mapList button[data-v="2"]')
      await gf.click('#goBtn');await H.wait_for_timeout(400);await hf.click('#goBtn');await H.wait_for_timeout(5500)
      await h("pk().next=1e9;for(const u of[...G.humans,...G.ghosts])if(u.ai)u.stun=1e9;0")
      ok(k+' 一開始兩邊一樣',await h("JSON.stringify(pkMsg().f.map(f=>f[3]))")==await g("JSON.stringify(pkMsg().f.map(f=>f[3]))"))
      # 朋友站到碰碰車的配電箱旁，按住 E
      await g("(()=>{const o=site().box.bump,P=G.player;for(let r=28;r<60;r+=4)for(let a=0;a<6.28;a+=.3){const x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;if(!collideW(x,y,P.r)){P.x=x;P.y=y;return}}})()");await G.wait_for_timeout(400)
      await G.bring_to_front();await gf.evaluate("()=>window.focus()");await G.keyboard.down('e');await G.wait_for_timeout(1500);c=await h('pk().f.bump.c');await G.screenshot(path=f'out/ride_{k}.png');await G.wait_for_timeout(3300);await G.keyboard.up('e')
      ok(k+' 朋友按住會充電、啟動',c>.15 and await h('pk().f.bump.go>0'),c);await G.wait_for_timeout(4000)
      a,d=await asyncio.gather(h("(()=>{const t=G.time;return[t,JSON.stringify(bumpCars(pk().f.bump.go+3).map(c=>c.map(v=>Math.round(v))))]})()"),g("(()=>{const t=trT;return[t,JSON.stringify(bumpCars(pk().f.bump.go+3).map(c=>c.map(v=>Math.round(v))))]})()"));ok(k+' 兩邊碰碰車位置一樣',a[1]==d[1] and abs(a[0]-d[0])<.6,(a[0],d[0]));await H.screenshot(path=f'out/rideh_{k}.png')
      await h('goHome()');await H.wait_for_timeout(700)
    await b.close()
asyncio.run(main())
