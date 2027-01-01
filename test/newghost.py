"""菇婆、鬼母：種菇、中毒（最少留 1 滴、急救包解毒）、小鬼爬出來找人、被箭打散、電腦會用、朋友端看得到、外觀圖"""
import asyncio,base64
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
SET="(()=>{CONF=okConf({...defConf(),map:0});newGame('g','%s');G.solo=true;aiHuman=()=>{};aiGhost=()=>{};autoSab=()=>{};const g=G.player,h=G.humans[0],R={};for(const u of G.humans){u.dir={x:0,y:0};u.ai=true;u.path=[]}for(const u of G.humans.slice(1))u.state='escaped';G.ghosts.find(q=>q!==g).x=T*1.5;G.escaped=0;let s=null;for(const r of rooms)if([-4,-3,-2,-1,0,1,2,3,4].every(i=>grid[r.cy][r.cx+i]===0)){s=r;break}G.time=30;g.x=(s.cx-3)*T;g.y=s.cy*T+16;g.aim=0;g.face=0;h.y=g.y;h.x=g.x+5*T;h.inv=0;const run=(t,f)=>{for(let i=0;i<t/.02&&G.running;i++){g.cdT=9;f&&f();step(.02)}};"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def page():
      t=await b.new_page();t.on('pageerror',lambda e:print('ERR',str(e)[:300]));await t.goto('file:///home/claude/mini-games/test/ghost.html');await t.evaluate("()=>{window.requestAnimationFrame=()=>0}");return t
    t=await page();r=await t.evaluate(E1,SET%'shroom'+"g.aimD=2.5*T;R.open=has(g,'dash');R.cast=ghostSkill(g,'dash');R.n=G.mush.length;R.cd=g.dashCd;run(1);const m=G.mush[0];const hp=h.hp;h.x=m.x;h.y=m.y;run(.1);R.pois=h.pois;R.left=G.mush.length;h.x=g.x+8*T;run(4.4);R.lost=hp-h.hp;h.hp=2;envenom(h,4);run(4.4);R.min=[h.hp,h.state];envenom(h,4);h.item='heal';h.hp=h.maxHp;R.cure=useItem(h)&&h.pois===0;return R})()")
    ok('菇婆：開局能用、一次 3 朵',r['open'] and r['cast'] and r['n']==3,r);ok('踩到用掉一朵、扣 4 滴',r['left']==2 and r['lost'] in(3,4) and r['pois']>3);ok('不會毒倒、急救包滿血也能解毒',r['min']==[1,'alive'] and r['cure'])
    await t.close();t=await page();r=await t.evaluate(E1,SET%'mother'+"R.lock=!has(g,'dash');g.drain=5;R.cast=ghostSkill(g,'dash');R.n=G.imps.length;R.rise=G.imps.every(i=>i.t>0);const hp=h.hp;run(4.5,()=>{h.stillT=0});R.lost=hp-h.hp;R.slow=h.slow>0;R.left=G.imps.length;h.hp=1;run(3,()=>{h.stillT=0});R.min=[h.hp,h.state];G.imps=[];g.dashCd=0;ghostSkill(g,'dash');run(1.1,()=>{h.x=g.x+7*T;h.inv=1});const q=G.imps[0];G.arrows.push({x:q.x-20,y:q.y,vx:500,vy:0,life:1,owner:h});step(.04);step(.02);R.shot=G.imps.length;run(12,()=>{h.inv=1});R.gone=G.imps.length;return R})()")
    ok('鬼母：先爬出來才動、2 隻',r['lock'] and r['cast'] and r['n']==2 and r['rise'],r);ok('抓到扣血變慢、用掉',r['lost'] in(2,4) and r['slow'] and r['left']<2);ok('不會抓倒人',r['min'][0]>=1 and r['min'][1]=='alive');ok('箭能打散、時間到消失',r['shot']==1 and r['gone']==0)
    u=await t.evaluate(E1,"(()=>{const c=document.createElement('canvas');c.width=1330;c.height=420;const m=c.getContext('2d');m.fillStyle='#3a3340';m.fillRect(0,0,1330,420);GCLS_KEYS.forEach((k,i)=>{for(const[j,fx,fy]of[[0,.45,.6],[1,-.9,.2]]){m.save();m.translate(85+i*165,120+j*195);const s=k==='spider'?3.4:4;m.scale(s,s);ghoArt(m,{k,fx,fy,t:1,atk:j});m.restore()}});for(const j of[0,1]){m.save();m.translate(1245,120+j*195);m.scale(4,4);impArt(m,j?-.9:.5,1+j);m.restore()}return c.toDataURL()})()");open('out/ghosts7.png','wb').write(base64.b64decode(u.split(',')[1]));await t.close()
    t=await page();r=await t.evaluate(E1,"(()=>{const R={mush:0,hit:0,imp:0,ihit:0};for(const c of['shroom','mother']){CONF=okConf(defConf());startMatch([{id:ME,name:'x',side:'g',cls:c}]);G.player.ai=true;let t=0,k=0;while(G.running&&t<240){update(.04);t+=.04;k=Math.max(k,G.mush.length)}R.mush=Math.max(R.mush,k);R.hit+=G.mushHit||0;R.imp+=G.impN||0;R.ihit+=G.impHit||0}return R})()");ok('電腦會種菇、會叫小鬼',r['mush']>0 and r['imp']>0,r);await t.close()
    async def mk(n):
      g=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');f=lambda P:P.frames[-1];w=H.wait_for_timeout;h=lambda c:f(H).evaluate(E1,c);g=lambda c:f(G).evaluate(E1,c)
    await H.click('#btnHost');await w(1800);code=await f(H).inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await w(1500)
    F="G.humans.concat(G.ghosts).find(u=>u.pid&&u.pid!=='host')"
    for i,c in enumerate(('shroom','mother')):
      await f(H).click('#sideSeg button[data-side=h]');await f(G).click('#sideSeg button[data-side=g]');await w(300);await f(G).click(f'#picks button[data-k={c}]');await w(300);await G.screenshot(path=f'out/ng_lobby{i}.png');await f(G).click('#goBtn');await w(400);await f(H).click('#goBtn');await w(8500)
      await h("(()=>{const P=G.player,F="+F+";const cs=rooms.map(r=>({x:r.cx*T+T/2,y:r.cy*T+T/2})),c=cs.find(q=>clearLine(q.x-90,q.y,q.x+90,q.y,12))||cs[0];for(const u of G.humans.concat(G.ghosts))if(u!==P&&u!==F){u.x=T*1.5;u.y=T*1.5;u.inv=99;u.think=1e9;u.path=[];u.stun=99}F.x=c.x-80;F.y=c.y;F.tp++;F.drain=6;F.dashCd=0;P.x=c.x+80;P.y=c.y+10;P.inv=0;P.hp=P.maxHp})()");await w(500);await G.mouse.move(760,332);await w(120);await G.keyboard.press('Space');await w(650 if i else 1000)
      k='mush' if i==0 else 'imps';ok(f'朋友用{c}，兩邊都看到',await h(f'G.{k}.length')>0 and await h(f'G.{k}.length')==await g(f'G.{k}.length'),await h(f'G.{k}.length'));await w(700);await H.screenshot(path=f'out/ng_h{i}.png');await G.screenshot(path=f'out/ng_g{i}.png')
      if i==0:
        await h("(()=>{const m=G.mush[0],P=G.player;P.x=m.x;P.y=m.y;P.inv=0})()");await w(500);ok('房主踩到中毒',await h('G.player.pois')>0 and await g("G.humans.find(u=>u.pid==='host').pois")>0)
      else:
        await H.keyboard.down('w');await w(400);await H.keyboard.up('w');await H.keyboard.down('s');await w(500);await H.keyboard.up('s');await H.keyboard.down('w');await w(500);await H.keyboard.up('w');await w(500);ok('小鬼抓到房主',await h('G.player.hp<G.player.maxHp'),await h('G.player.hp+"/"+G.player.maxHp'))
      await H.keyboard.press('Escape');await w(300);await f(H).click('#homeBtn');await w(200);await f(H).click('#homeBtn');await w(1200)
    await b.close()
asyncio.run(main())
