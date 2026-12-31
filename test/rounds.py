"""紅藍對戰的回合：換回合兩邊同步、擊倒數接續、中途進來的人下一回合上場、跨回合斷線重連、結算比數"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      g=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:400]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');f=lambda P:P.frames[-1];w=H.wait_for_timeout;h=lambda c:f(H).evaluate('c=>window.__E(c)',c);g=lambda c:f(G).evaluate('c=>window.__E(c)',c)
    await H.click('#btnHost');await w(1500);await f(H).dispatch_event('#gameTabs button[data-k=war]','click');await w(1500);code=await f(H).inner_text('#lobCode')
    async def join(P): await P.fill('#code',code);await P.click('#btnJoin');await P.wait_for_selector('#gameFrame',timeout=45000);await w(2000)
    await join(G);await f(G).click('#sideSeg button[data-side=g]');await w(300);r0=await h('CONF.rd');await f(H).click('.lrds button[data-d="1"]');await w(400);print('待機室加一回合',await h('CONF.rd')-r0,'朋友看到',await f(G).inner_text('.lrds'),'朋友的按鈕',await f(G).locator('.lrds button').count());await H.screenshot(path='out/rdl_h.png');await G.screenshot(path='out/rdl_g.png');await f(H).click('.lrds button[data-d="-1"]');await w(300);await f(H).click('#confBtn');await w(200);print('回合設定',await h('CONF.rd'),'顯示',(await f(H).inner_text('#confRows')).count('先贏幾回合'));await H.screenshot(path='out/rd0.png');await f(H).click('#confClose')
    await f(G).click('#goBtn');await w(400);await f(H).click('#goBtn');await w(4500);await h("aiW=u=>{u.dir={x:0,y:0}};0");S="G.rd.n+' 回合 '+G.rd.h+':'+G.rd.g"
    wipe=lambda s:h(f"(()=>{{const A=team('{s}'),k=team('{'g' if s=='h' else 'h'}').find(u=>u.pid)||team('{'g' if s=='h' else 'h'}')[0];for(const u of A)if(alive(u)){{u.inv=0;hurt(u,99,0,0,0,k,'pistol')}}}})()")
    print('開始 房主',await h(S),'朋友',await g(S));mates=await h("team('g').map(u=>u.name).join()");grid0=await h("grid.map(r=>r.join('')).join('').length+rooms.length+'/'+G.items.length");await wipe('g');await w(700);print('第 1 回合結束 房主',await h("G.running+' '+G.brk.toFixed(1)+' '+G.rw"),'朋友',await g("G.running+' '+G.brk.toFixed(1)+' '+G.rw"),(await f(G).inner_text('#ban')).replace('\n',' ｜ '),'|',await f(G).inner_text('#hint'));await G.screenshot(path='out/rd1.png')
    x=await g('G.player.x');await G.keyboard.down('d');await w(500);await G.keyboard.up('d');print('休息時不能動',await g('G.player.x')==x)
    N=await mk('新人');await join(N);print('新人先觀戰',await f(N).evaluate("window.__E('G.watch+\" \"+G.rd.n')"));await w(3500);await H.wait_for_function("()=>1")
    for i in range(20):
      if await h('G.rd.n')==2 and await g('G.rd.n')==2: break
      await w(400)
    await w(3000);print('第 2 回合 房主',await h(S+"+' 時間 '+G.time.toFixed(0)"),'朋友',await g(S),'朋友',await g("G.player.side+' '+G.player.state+' 倒下 '+G.player.deaths"),'新人上場',await f(N).evaluate("window.__E('!G.watch+\" \"+G.player.side+\" \"+G.player.state')"));print('紅隊名單一樣',mates==await h("team('g').map(u=>u.name).join()"),'房主擊倒接續',await h('G.player.kills'),'人數',await h("team('h').length+'/'+team('g').length"),'手上清空',await h("G.player.sl[0].k==='pistol'&&G.player.sl.slice(1).every(s=>!s)"))
    await G.screenshot(path='out/rd2.png')
    # 朋友斷線，跨過一個回合再回來
    await G.goto('about:blank');await w(9500);await wipe('h');await w(6500);print('第 3 回合',await h(S),'朋友的位置由 AI 接手',await h("team('g').some(u=>u.name==='朋友'&&u.ai&&!!u.back)"));await G.goto('file:///home/claude/mini-games/test/test.html');await G.fill('#name','朋友');await join(G);await w(1500);print('朋友回來',await g("!G.watch+' '+G.player.side+' '+"+S))
    await wipe('h');await w(3200);print('結算',await f(H).inner_text('#endT'),'|',await f(H).inner_text('#endS'),'|',await f(G).inner_text('#endS'),'|',(await f(H).inner_text('#endStats')).replace('\n',' '));await H.screenshot(path='out/rd3.png');await f(H).click('#toMenu');await w(800);print('回待機室',await f(G).is_visible('#goBtn'));await b.close()
asyncio.run(main())
