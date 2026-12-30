"""工程師的連線測試：房主當鬼、朋友當工程師，再反過來"""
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
    SPOT="const cs=rooms.map(r=>({x:r.cx*T+T/2,y:r.cy*T+T/2})),c=cs.find(q=>clearLine(q.x-60,q.y,q.x+150,q.y,12))||cs[0];window.c0=c;for(const u of G.humans.concat(G.ghosts))if(u!==P&&u!==F){u.x=T*1.5;u.y=T*1.5;u.inv=99;u.think=1e9;u.path=[];u.stun=99}"
    await pick(G,'h','monitor');await pick(H,'g','shade');await G.screenshot(path='out/c1.png');await go()
    await h("(()=>{const P=G.player,F="+F+";"+SPOT+"F.x=c.x;F.y=c.y;F.tp++;F.inv=0;F.skillCd=0;P.x=T*1.5;P.y=H*T-T*1.5;P.stun=99})()");await w(500);await G.keyboard.press('Space');await w(600)
    print('裝好 房主/朋友',await h('G.cams.length'),await g('G.cams.length'),'冷卻',await g('G.player.skillCd'),'格數',await g("document.querySelector('#hudL').innerText.replace(/\\s+/g,' ')"))
    await h("(()=>{const F="+F+";F.skillCd=0;F.x+=30;F.tp++})()");await w(300);await G.keyboard.press('Space');await w(400);print('太近不能裝',await h('G.cams.length'))
    await h("(()=>{const F="+F+",R=rooms.map(r=>({x:r.cx*T+T/2,y:r.cy*T+T/2})).sort((a,b)=>Math.hypot(b.x-c0.x,b.y-c0.y)-Math.hypot(a.x-c0.x,a.y-c0.y));window.far=R;window.fi=0;F.skillCd=0;F.x=R[0].x;F.y=R[0].y;F.tp++})()");await w(400);await G.keyboard.press('Space');await w(400);print('第二台',await h('G.cams.map(c=>c.n).join()'))
    await h("(()=>{const P=G.player;P.stun=0;P.x=c0.x+75;P.y=c0.y;P.cdT=0})()");await w(700);print('拍到：主機',await h('G.cams.map(c=>c.on).join()'),'朋友',await g('G.cams.map(c=>c.on).join()'),'朋友的小地圖有鬼',await g('G.ghosts.map(q=>q.camT>0).join()'),'鬼離朋友幾格',await h("Math.round(dist(G.player,"+F+")/T)"))
    await G.screenshot(path='out/c2.png');await H.screenshot(path='out/c3.png')
    await h("G.player.lurkT=2;0");await w(1300);print('潛伏時',await g('G.cams.map(c=>c.on).join()'));await h("G.player.lurkT=0;0")
    for k in range(2):
      await h("(()=>{const F="+F+";const q=far.find(q=>G.cams.every(c=>dist(c,q)>4*T));F.skillCd=0;F.x=q.x;F.y=q.y;F.tp++})()");await w(400);await G.keyboard.press('Space');await w(400)
    print('裝到第四台（拆最舊）',await h('G.cams.map(c=>c.n).join()'));
    await h("(()=>{const P=G.player,F="+F+";let a=0,c=null;for(const q of G.cams){if(q.owner!==F||c)continue;for(let i=0;i<16;i++){a=i*Math.PI/8;if(clearLine(q.x+Math.cos(a)*34,q.y+Math.sin(a)*34,q.x,q.y,4)&&!collideW(q.x+Math.cos(a)*34,q.y+Math.sin(a)*34,P.r)){c=q;break}}}window.mine=()=>G.cams.filter(q=>q.owner===F).length;window.m0=mine();window.an=a+Math.PI;P.stun=0;P.x=c.x+Math.cos(a)*34;P.y=c.y+Math.sin(a)*34;P.face=an;P.cdT=0})()");await w(300);an=await h('an');import math;await H.mouse.move(590+170*math.cos(an),332+170*math.sin(an));await w(200);await H.screenshot(path='out/c4.png');await H.mouse.down();await w(80);await H.mouse.up();await w(600);print('OK ' if await h('m0-mine()')==1 else 'ERR','揮爪打壞朋友的監視器',await h('m0'),'→',await h('mine()'),'朋友端',await g('camsOf(G.player).length'),'訊息',await g("document.querySelector('#log').innerText.split('\\n').slice(-3).join('／')"));await G.screenshot(path='out/c5.png')
    await H.keyboard.press('Escape');await w(300);await f(H).click('#homeBtn');await w(200);await f(H).click('#homeBtn');await w(900)
    await pick(H,'h','monitor');await pick(G,'g','wraith');await H.screenshot(path='out/c6.png');await go()
    await h("(()=>{const P=G.player,F="+F+";"+SPOT+"P.x=c.x;P.y=c.y;P.inv=99;P.skillCd=0;F.x=T*1.5;F.y=H*T-T*1.5;F.tp++})()");await w(400);await H.keyboard.press('Space');await w(400);await h("(()=>{const P=G.player,F="+F+";P.y+=90;F.x=c0.x+34;F.y=c0.y+4;F.face=Math.PI;F.tp++;F.cdT=0})()");await w(600);print('換邊 拍到',await h('G.cams.map(c=>c.on).join()'),'朋友提示',await g("document.querySelector('#hint').innerText"));await G.mouse.move(420,332);await w(200);await G.mouse.down();await w(80);await G.mouse.up();await w(600);print('朋友打壞：剩',await h('G.cams.length'))
    await b.close()
asyncio.run(main())
