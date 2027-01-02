"""強化亂鬥連線：房主在待機室打開、兩邊各選各的、朋友看得到自己的卡和別人的強化、跑得比較快不會被拉回、換回合接續、朋友用手機。截圖 out/pn_*.png"""
import asyncio,sys
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n,**k):
      g=await (await b.new_context(**k)).new_page(); g.on('pageerror',lambda e:(print(n,'ERR',str(e)[:400]),bad.append('錯誤'))); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰',viewport={'width':1180,'height':664}); G=await mk('朋友',viewport={'width':780,'height':350},device_scale_factor=2,is_mobile=True,has_touch=True); f=lambda P:P.frames[-1]; w=H.wait_for_timeout; h=lambda c:f(H).evaluate('c=>window.__E(c)',c); g=lambda c:f(G).evaluate('c=>window.__E(c)',c)
    await H.click('#btnHost'); await w(1500); await f(H).dispatch_event('#gameTabs button[data-k=war]','click'); await w(1500); code=await f(H).inner_text('#lobCode'); await G.fill('#code',code); await G.tap('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(2000)
    await f(H).click('.pkr button'); await w(500); ok('待機室打開，回合跟著變 3',await h('CONF.pk+","+CONF.rd')=='1,3'); ok('朋友看到是開的',await f(G).inner_text('.pkr button')=='開' and await f(G).is_disabled('.pkr button')); await H.screenshot(path='out/pn_lobby.png'); await G.screenshot(path='out/pn_lobby2.png')
    await f(G).tap('#sideSeg button[data-side=g]'); await w(300); await f(G).tap('#goBtn'); await w(400); await f(H).click('#goBtn')
    for _ in range(40):
      await w(150)
      try:
        if await g("G&&!!G.player.of"): break
      except Exception: pass
    await w(400); ok('朋友有自己的三張',await g("G.player.of.join()")==await h("G.humans.find(u=>u.name==='朋友').of.join()")); await G.screenshot(path='out/pn_pick.png'); k=await g('G.player.of[2]'); await f(G).tap('#pkp button[data-i="2"]'); await w(400); ok('朋友點第三張',await h(f"G.humans.find(u=>u.name==='朋友').pk['{k}']")==1 and await g(f"G.player.pk['{k}']")==1)
    ok('房主還沒選，比賽不會開始',await h('G.pick>1&&!!G.player.of')); await f(H).click('#pkp button[data-i="0"]'); await w(6400); ok('兩邊都開打',await h('G.time>.5&&!G.pick') and await g('G.time>.5&&!G.pick'))
    ok('兩邊看到的強化一樣',await h("pkPack().map(q=>q[0]).join()")==await g("pkPack().map(q=>q[0]).join()"))
    await h("{aiW=u=>{u.dir={x:0,y:0}};const u=G.humans.find(u=>u.name==='朋友');u.pk={fast:2};G.pkD=true;for(const q of G.humans)q.inv=999}0"); await w(1800); tp=await h("G.humans.find(u=>u.name==='朋友').tp"); await g("{window.__k=0;const o=readLocal;readLocal=()=>{const I=o();const a=(__k++/40|0)%4;I.d=[{x:1,y:0},{x:0,y:1},{x:-1,y:0},{x:0,y:-1}][a];return I}}0"); await w(3000); ok('跑得快不會被拉回',await h("G.humans.find(u=>u.name==='朋友').tp")==tp and await g('uSp(G.player)>134')); await G.screenshot(path='out/pn_play.png')
    await h("for(const u of team('g')){u.inv=0;u.pk={...u.pk,undy:0};hurt(u,99,0,0,0,G.player,'pistol')}0"); await w(700); await G.screenshot(path='out/pn_dead.png'); ok('知道誰打倒的',await g('G.humans[G.player.kb-1].name')=='大冰')
    for _ in range(40):
      await w(250)
      if await g('G.rd.n===2&&!!G.player.of'): break
    ok('第 2 回合：快手還在、輸隊四選一',await g("G.player.pk.fast===2&&G.player.of.length===4")); await w(300); await G.screenshot(path='out/pn_pick4.png'); await H.screenshot(path='out/pn_pick3.png')
    await w(13800); ok('都沒選，時間到自動開打',await h('!G.pick&&Object.values(G.player.pk).reduce((a,b)=>a+b,0)===2') and await g('!G.pick&&!G.player.of'))
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
