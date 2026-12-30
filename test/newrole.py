"""替身演員、絡新婦的連線測試：房主當鬼、朋友當替身演員，再反過來"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      g=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:400]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');f=lambda P:P.frames[-1];w=H.wait_for_timeout;h=lambda c:f(H).evaluate('c=>window.__E(c)',c);g=lambda c:f(G).evaluate('c=>window.__E(c)',c)
    await H.click('#btnHost');await w(1800);code=await f(H).inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await w(1500)
    async def pick(P,s,c): await f(P).click(f'#sideSeg button[data-side={s}]');await w(300);await f(P).click(f'#picks button[data-k={c}]');await w(300)
    async def go(): await f(G).click('#goBtn');await w(400);await f(H).click('#goBtn');await w(8500)
    F="G.humans.concat(G.ghosts).find(u=>u.pid&&u.pid!=='host')"
    SPOT="const cs=rooms.map(r=>({x:r.cx*T+T/2,y:r.cy*T+T/2})),c=cs.find(q=>clearLine(q.x-60,q.y,q.x+150,q.y,12))||cs[0];for(const u of G.humans.concat(G.ghosts))if(u!==P&&u!==F){u.x=T*1.5;u.y=T*1.5;u.inv=99;u.think=1e9;u.path=[];u.stun=99}"
    await pick(G,'h','stunt');await pick(H,'g','spider');await H.screenshot(path='out/n0.png');await G.screenshot(path='out/n1.png');await go()
    print('房主',await h("G.player.cls"),'朋友',await g("G.player.cls+' 看到的鬼 '+G.ghosts.map(q=>q.cls)"))
    await h("(()=>{const P=G.player,F="+F+";"+SPOT+"F.x=c.x;F.y=c.y;F.tp++;F.inv=0;F.skillCd=0;P.x=c.x-55;P.y=c.y+4;P.face=0;P.cdT=9})()");await w(400);await G.mouse.move(900,332);await G.keyboard.down('a');await G.keyboard.press('Space');await w(500);await G.keyboard.up('a')
    print('替身 房主/朋友',await h('G.doubles.length'),await g('G.doubles.length'),'位置差',await g('Math.round(G.doubles[0].qx-G.doubles[0].x)'),'冷卻',await g('G.player.skillCd'));await H.screenshot(path='out/n2.png');await G.screenshot(path='out/n3.png')
    await h("(()=>{const P=G.player,D=G.doubles[0];P.x=D.x-6;P.y=D.y;P.cdT=0;P.stun=0;window.hp0="+F+".hp})()");await w(250);print('打到替身：剩',await h('G.doubles.length'),'鬼停頓',await h('G.player.stun.toFixed(2)'),'本人掉血',await h("hp0-"+F+".hp"),'鬼吸血',await h('G.player.drain'))
    await h("(()=>{const F="+F+",P=G.player;P.stun=0;P.dashCd=0;P.x=F.x+140;P.y=F.y})()");await w(200);await H.keyboard.press('Space');await w(900);print('蛛網 房主/朋友',await h('G.traps.length'),await g('G.traps.length'),'朋友看得到',await g('G.traps.map(w=>seesWeb(G.player,w)).join()'))
    await h("(()=>{const F="+F+",W=G.traps[0],P=G.player;P.x=W.x+150;F.x=W.x-60;F.y=W.y;F.inv=0;F.tp++;P.cdT=99})()");await w(500);print('走近看得到',await g('G.traps.map(w=>seesWeb(G.player,w)).join()'));await G.screenshot(path='out/n4.png');await G.keyboard.down('d');await w(700);await G.keyboard.up('d');print('踩到：剩',await h('G.traps.length'),'變慢',await g('G.player.slow'),'曝光',await h('G.pings.length'))
    await h("(()=>{const F="+F+",P=G.player;F.hp=1;F.inv=0;F.stealthT=0;P.x=F.x+16;P.y=F.y;P.cdT=0;P.stun=0})()");await w(400);print('倒地',await g("G.player.state+' '+G.player.downT.toFixed(0)+' 秒'"));x=await h(F+'.x');await G.keyboard.down('a');await w(1500);await G.screenshot(path='out/n5.png');await G.keyboard.up('a');print('爬了',await h(f"Math.round({F}.x-({x}))"),'兩邊差',await g('G.player.x')-await h(F+'.x'))
    await h("(()=>{const P=G.player,F="+F+",V=G.humans.find(u=>u!==F&&u.state==='alive');const cs=rooms.map(r=>({x:r.cx*T+T/2,y:r.cy*T+T/2})).find(q=>clearLine(q.x-60,q.y,q.x+150,q.y,12));P.hitT=0;P.stun=0;P.cdT=0;window.v0=gVis(P);P.x=cs.x-50;P.y=cs.y;V.x=cs.x-28;V.y=cs.y;V.inv=0;V.hp=V.maxHp;V.stun=0;window.V=V})()");await w(250);x=await h('G.player.x');print('打中人：掉血',await h('V.maxHp-V.hp'),'暈眩',await h('G.player.stun'),'遲緩',await h('G.player.hitT.toFixed(1)'),'視野比例',await h('(gVis(G.player)/v0).toFixed(2)'),'朋友端',await g('G.ghosts.find(q=>q.pid).hitT'));await h("V.x=T*1.5;V.y=T*1.5;0");await H.keyboard.down('d');await w(1000);await H.screenshot(path='out/n8.png');await H.keyboard.up('d');print('遲緩中 1 秒走了',await h(f'Math.round(G.player.x-({x}))'),'px，正常約 158')
    await H.keyboard.press('Escape');await w(300);await f(H).click('#homeBtn');await w(200);await f(H).click('#homeBtn');await w(900)
    await pick(H,'h','stunt');await pick(G,'g','spider');await go();print('換邊 朋友',await g('G.player.cls'))
    await h("(()=>{const P=G.player,F="+F+";"+SPOT+"P.x=c.x;P.y=c.y;P.inv=0;P.skillCd=0;F.x=c.x-55;F.y=c.y;F.tp++;F.cdT=0;P.face=0})()");await w(300);await H.mouse.move(900,332);await H.keyboard.press('Space');await w(350);print('朋友看到替身',await g('G.doubles.length'),'名字',await g('G.doubles[0].name'));await h("G.player.y+=90;G.doubles[0].dir={x:0,y:0};G.doubles[0].life=9;"+F+".x=G.doubles[0].x-40;"+F+".y=G.doubles[0].y;"+F+".tp++;0");await w(300);await G.mouse.move(900,332);await G.screenshot(path='out/n6.png');await G.mouse.down();await w(80);await G.mouse.up();await w(500);print('朋友揮爪打替身：剩',await h('G.doubles.length'),'吸血',await g('G.player.drain'));await g("0");await G.keyboard.press('Space');await w(1300);await G.keyboard.press('Space');await w(700);print('朋友結網',await h('G.traps.length'),await g('G.traps.length'));await G.screenshot(path='out/n7.png')
    await b.close()
asyncio.run(main())
