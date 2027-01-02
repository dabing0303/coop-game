"""紅藍對戰的武器：手槍無限和換彈、手槍不能丟、空格跳過、防彈衣、狙擊槍（朋友端操作，兩邊比對）"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      g=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:400]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');f=lambda P:P.frames[-1];w=H.wait_for_timeout;h=lambda c:f(H).evaluate('c=>window.__E(c)',c);g=lambda c:f(G).evaluate('c=>window.__E(c)',c)
    await H.click('#btnHost');await w(1500);await f(H).dispatch_event('#gameTabs button[data-k=war]','click');await w(1500);code=await f(H).inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await w(1500);await f(G).click('#sideSeg button[data-side=g]');await w(300);await f(G).click('#goBtn');await w(400);await f(H).click('#goBtn');await w(4500)
    F="G.humans.find(u=>u.pid&&u.pid!=='host')"
    await h("aiW=u=>{u.dir={x:0,y:0}};(()=>{const F="+F+",P=G.player;for(const u of G.humans)if(u!==F&&u!==P){u.x=T*1.5;u.y=T*(2+u.i%4);u.inv=1e9}const c=G.cells.map(cellXY).find(q=>q.x>T*8&&clearLine(q.x,q.y,q.x+150,q.y,12));F.x=c.x;F.y=c.y;P.x=c.x+140;P.y=c.y;F.tp++;P.tp++;P.inv=1e9;G.items=[]})()");await w(500)
    print('開場',await g("JSON.stringify(G.player.sl)+' sel '+G.player.sel"));await G.mouse.move(900,332)
    await G.keyboard.press('g');await w(200);await G.keyboard.press('3');await G.mouse.wheel(0,100);await w(200);print('按 G、按 3、滾輪之後',await g("G.player.sel+' '+(G.player.sl[0]||{}).k"))
    for _ in range(12): await G.mouse.down();await w(60);await G.mouse.up();await w(400)
    await w(150);print('打 12 發',await h(F+".sl[0].a"),'換彈中',await g('G.player.rlT>0'),'大冰看得到換彈',await h(F+'.rlT>0'));await G.screenshot(path='out/g0.png');await w(1700);print('換完',await g('G.player.sl[0].a'))
    await G.mouse.down();await w(60);await G.mouse.up();await w(300);await G.keyboard.press('r');await w(200);print('按 R 換彈',await g("G.player.sl[0].a+' '+(G.player.rlT>0)"));await w(1600)
    await h("(()=>{const F="+F+";G.items.push({k:'armor',a:0,x:F.x,y:F.y},{k:'sniper',a:5,x:F.x,y:F.y});G.player.inv=0;G.player.hp=G.player.maxHp;G.player.arm=0})()");await w(400);await G.keyboard.press('e');await w(400);print('撿到 護甲',await g('G.player.arm'),'格子',await g("G.player.sl.map(s=>s?s.k:'-').join()"));v=await g('uVis(G.player)')
    await G.keyboard.press('2');await w(300);print('狙擊槍視野',v,'→',await g('uVis(G.player)'));await G.screenshot(path='out/g1.png');hp=await h('G.player.hp');await G.mouse.down();await w(60);await G.mouse.up();await w(300);print('狙擊一槍',hp,'→',await h('G.player.hp'),'子彈',await g('G.player.sl[1].a'))
    await h("hurt("+F+",3,0,0,0,G.player,'pistol')");await w(200);print('有護甲被打 3',await g("'血 '+G.player.hp+'/'+G.player.maxHp+' 甲 '+G.player.arm"));await h("hurt("+F+",4,0,0,0,G.player,'pistol')");await w(200);print('再被打 4',await g("'血 '+G.player.hp+' 甲 '+G.player.arm"));await H.screenshot(path='out/g2.png')
    await h("hurt("+F+",99,0,0,0,G.player,'pistol')");await w(300);print('死掉掉落',await h("G.items.map(i=>i.k).join()"));await b.close()
asyncio.run(main())
