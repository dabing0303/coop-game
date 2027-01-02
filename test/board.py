"""雙方戰況表：選完自動出現、新拿的亮起來、按住才顯示、看的時候不能開槍、不會洩漏給還沒選的人"""
import asyncio,sys
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');g=await b.new_page(viewport={'width':1180,'height':664});g.on('pageerror',lambda e:(print('ERR',str(e)[:200]),bad.append('錯誤')));await g.goto('file:///home/claude/mini-games/test/war.html');E=lambda s:g.evaluate('c=>window.__E(c)',s);w=g.wait_for_timeout;vis=lambda i:g.evaluate("i=>getComputedStyle(document.getElementById(i)).display!=='none'",i)
    await E("CONF=okConf({...baseConf(0),pk:1});newGame();for(const u of G.humans)if(u.i%3){u.pk={crit:1,hp:2}}G.pk0=null;0");await w(400)
    ok('自己還沒選：只有選卡、看不到別人選了什麼',await vis('pkp') and not await vis('brd'));await g.keyboard.down('q');await w(250);ok('還沒選時按 Q 也不給看',not await vis('brd'));await g.keyboard.up('q')
    await E("pkMine(0);0");await w(400);ok('選完自動出現',await vis('brd') and not await vis('pkp'));await E("for(const u of G.humans)if(u.of)pkTake(u,u.of[0]);0");await w(300)
    ok('兩邊人都在',await g.locator('#brd .br').count()==await E('G.humans.length'));n=await g.locator('#brd .nw').count();ok('每人新拿的一個亮起來',n==await E('G.humans.length'),n);ok('全部選完還有幾秒看',2<await E('G.pick')<=3);await g.screenshot(path='out/board_pick.png')
    await w(3600);ok('開打就收起來',not await vis('brd') and await E('G.pick')==0);await E("for(const u of G.humans)if(u!==G.player)u.think=1e9;G.time=5;G.player.inv=99;G.humans[3].kills=4;G.humans[9].state='gone';0")
    await g.mouse.move(700,300);await g.mouse.down();await w(300);a=await E('G.player.sl[0].a');await g.keyboard.down('q');await w(300);a1=await E('G.player.sl[0].a');x0=await E('G.player.x+G.player.y');await g.keyboard.down('d');await w(700);await g.keyboard.up('d');a2=await E('G.player.sl[0].a');x1=await E('G.player.x+G.player.y')
    ok('按住 Q 顯示',await vis('brd'));ok('看的時候不能開槍',a1==a2,(a,a1,a2));ok('可以走路',abs(x1-x0)>5 or await E("collideW(G.player.x+14,G.player.y,10)"),x1-x0);await g.hover('#brd .pks i');await w(600);await g.screenshot(path='out/board_hold.png');t=await g.evaluate("()=>{const e=document.querySelector('.tipbox');return e&&getComputedStyle(e).display!=='none'?e.textContent:''}");ok('滑鼠移上去有說明',len(t)>6,t)
    await g.keyboard.up('q');await w(250);ok('放開就關',not await vis('brd'));await g.mouse.up()
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
