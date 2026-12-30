"""紅藍對戰連線測試：選隊、守護對象、換設定、開槍打到人、復活、出局觀戰、斷線重連、結算"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:400])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); f=lambda P:P.frames[-1]; w=H.wait_for_timeout; h=lambda c:f(H).evaluate(E1,c); g=lambda c:f(G).evaluate(E1,c)
    await H.click('#btnHost'); await w(1500); await f(H).dispatch_event('#gameTabs button[data-k=war]','click'); await w(1500); await h('setConf({...CONF,rd:1},"rd");0'); await w(200); code=await f(H).inner_text('#lobCode'); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(2000)
    await H.screenshot(path='out/wr0.png'); await f(G).click('#sideSeg button[data-side=g]'); await w(400); await f(H).click('[data-mode="1"]'); await w(400); await f(G).click('.lrow.me button'); await w(400)
    print('隊伍',await h("PL.map(p=>p.name+p.side).join()"),'紅隊候選',await h("pool('g').length"),'朋友看到',await g("CONF.mode+' '+pool('g').length")); await G.screenshot(path='out/wr1.png')
    await f(H).click('#confBtn'); await w(200); await H.screenshot(path='out/wr2.png'); await f(H).click('#confRows button[data-k=vs][data-d="5"]'); await w(100); print('位置設定',await h('CONF.vs'),'文字',(await f(H).inner_text('#confRows')).count('每 5 秒')); await f(H).click('#confRows button[data-k=vs][data-d="-5"]'); await f(H).click('#confRows button[data-k=col][data-d="-1"]'); print('友軍碰撞',await h('CONF.col')); await f(H).click('#confReset'); print('恢復預設',await h("CONF.col+' '+CONF.mode")); await f(H).click('#confClose'); await h('setConf({...CONF,rd:1},"rd");0'); await f(H).click('[data-mode="1"]'); await w(300)
    await f(G).click('#goBtn'); await w(400); await f(H).click('#goBtn'); await w(4200); await G.screenshot(path='out/wr3.png'); F="G.humans.find(u=>u.pid&&u.pid!=='host')"
    print('朋友是守護對象',await g('G.player.vip+" "+G.player.side+" "+G.player.hp'),'朋友知道敵方對象位置',await g("Math.round(dist(vipOf('h'),{x:0,y:0}))"),await h("Math.round(dist(vipOf('h'),{x:0,y:0}))"))
    await h("aiW=(u)=>{u.dir={x:0,y:0}};0"); await h("(()=>{const F="+F+",P=G.player;for(const u of G.humans)if(u!==F&&u!==P){u.x=T*1.5;u.y=T*(2+u.i%4)}const c=G.cells.map(cellXY).find(q=>clearLine(q.x,q.y,q.x+100,q.y,12));F.x=c.x;F.y=c.y;P.x=c.x+100;P.y=c.y;F.tp++;P.tp++;F.sl[1]={k:'rifle',a:24};P.sl[1]={k:'shotgun',a:5};P.hp=P.maxHp})()"); await w(500)
    await G.keyboard.press('2'); await G.mouse.move(900,332); await w(300); await G.mouse.down(); await w(700); await G.screenshot(path='out/wr4.png'); await w(1200); await G.mouse.up(); print('房主被打後',await h('G.player.hp+" "+G.player.state'),'朋友子彈',await g('G.player.sl[1]&&G.player.sl[1].a')); await w(400)
    if await h("G.player.state")=='alive': await h("hurt(G.player,99,0,0,0,"+F+",'rifle')"); await w(300)
    print('房主倒下',await h("G.player.state+' '+G.player.t.toFixed(0)"),await f(H).inner_text('#hint')); await H.screenshot(path='out/wr5.png'); await w(8800); print('復活',await h("G.player.state+' '+JSON.stringify(G.player.sl[0])+' '+(dist(G.player,G.base.h)/T).toFixed(0)"))
    await G.reload(); await w(1500); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(3000); print('重連',await g('G.running+" "+G.player.vip+" "+G.player.side'))
    await h("hurt("+F+",99,0,0,0,G.player,'shotgun')"); await w(1500); print('結算',await f(H).inner_text('#endT'),'|',await f(H).inner_text('#endS'),'|',await f(G).inner_text('#endS')); await G.screenshot(path='out/wr6.png'); await f(H).click('#toMenu'); await w(600)
    await f(H).click('[data-mode="0"]'); await w(300); print('回房後隊伍',await h("PL.map(p=>p.name+p.side).join()")); await f(G).click('#goBtn'); await w(400); await f(H).click('#goBtn'); await w(3500); await h("(()=>{const F="+F+";hurt(F,99,0,0,0,G.player,'pistol')})()"); await w(800); print('殲滅出局',await g("G.player.state+' 觀戰 '+G.spectate"),await f(G).inner_text('#hint')); await w(2500); await G.screenshot(path='out/wr7.png')
    await b.close()
asyncio.run(main())
