"""守護對象的工具：只有他有、不能丟、掃描範圍、補給、冷卻、自動換回槍、電腦會用、連線"""
import asyncio,sys
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');g=await b.new_page(viewport={'width':1180,'height':664});g.on('pageerror',lambda e:(print('ERR',str(e)[:300]),bad.append('錯誤')));await g.goto('file:///home/claude/mini-games/test/war.html');E=lambda s:g.evaluate('c=>window.__E(c)',s);w=g.wait_for_timeout
    await E("CONF=okConf({...baseConf(0),mode:0});newGame();0");ok('殲滅沒有工具',await E("G.humans.every(u=>!u.sl[2]&&!u.sl[3])"))
    await E("CONF=okConf({...baseConf(0),mode:1});for(let n=0;n<300;n++){newGame();if(G.player.vip)break}G.time=20;window.V=G.player;V.inv=99;for(const u of G.humans)if(u!==V)u.think=1e9;0")
    ok('只有兩個守護對象有工具',await E("G.humans.filter(u=>u.sl[2]&&u.sl[2].k==='scan'&&u.sl[3].k==='crate').length===2&&V.vip"))
    await E("window.EN=G.humans.filter(u=>u.side!==V.side);EN.forEach((u,i)=>{u.x=V.x+(i<3?10:17)*T;u.y=V.y});0");await g.keyboard.press('3');await w(300);ok('按 3 拿在手上',await E("held(V).k")=='scan');await g.mouse.move(700,300);await g.mouse.down();await w(120);await g.mouse.up();await w(250)
    ok('掃描到範圍內的、範圍外的沒有',await E("EN.filter(u=>u.scT>0).length")==3);ok('隊友（電腦）知道位置',await E("G.scn[V.side].length")==3);ok('開始冷卻',18<await E("V.sl[2].a")<=20);ok('自動換回槍',await E("held(V).k")=='pistol');await g.screenshot(path='out/vt_scan.png')
    await g.keyboard.press('3');await w(200);n=await E("V.sl[2].a");await g.mouse.down();await w(100);await g.mouse.up();await w(200);ok('冷卻中不能用',await E("V.sl[2].a")<n);await E("for(const u of EN)u.scT=0;0")
    await E("G.items=[];0");await g.keyboard.press('4');await w(200);AM=await E('V.sl[0].a');await E("G.humans.filter(u=>u!==V&&u.side===V.side).forEach(u=>{u.x=V.x+30*T})");await g.mouse.down();await w(900);await g.mouse.up();await w(200);ok('按著不放不會順便開槍',await E('V.sl[0].a')==AM);ok('放下槍、彈藥、急救包，自己不會馬上撿走',await E("[G.items.filter(i=>i.by===V.i).length,G.items.some(i=>isGun(i.k)),G.items.some(i=>i.k==='ammo'),G.items.some(i=>i.k==='med')].join()")=='3,true,true,true');ok('不在牆裡',await E("G.items.every(i=>!collideW(i.x,i.y,5))"));await g.screenshot(path='out/vt_crate.png')
    await g.keyboard.press('4');await w(200);await g.keyboard.press('g');await w(200);ok('不能丟',await E("V.sl[3]&&V.sl[3].k")=='crate');await g.keyboard.press('f');await w(200);ok('不能換',await E("V.sl[3]&&V.sl[3].k")=='crate')
    ok('連線傳得過去',await E("JSON.stringify(slRead(slPack({k:'crate',a:12.345})))")=='{"k":"crate","a":12.3}')
    await E("V.inv=0;hurt(V,999,0,0,0,EN[0],'pistol');0");ok('死掉不會掉出工具',await E("G.items.every(i=>!WPN[i.k].tool)"))
    r=await E("(()=>{const R={s:0,c:0,t:0,f:0};for(let n=0;n<4;n++){CONF=okConf({...baseConf(0),mode:1,pk:n%2,rd:1});newGame();readLocal=()=>{};G.player.ai=true;const P0=G.player;G.player={...P0,i:-1};let t=0;const L=new Map();while(G.running&&t<150){update(.04);t+=.04;for(const u of G.humans)if(u.vip)for(const s of u.sl)if(s&&WPN[s.k].tool){const o=L.get(s)||0;if(s.a>o+5)R[s.k==='scan'?'s':'c']++;L.set(s,s.a)}}R.t+=t}return R})()");ok('電腦守護對象會用兩種工具',r['s']>3 and r['c']>3,r)
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
