import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def POST(H,k):
  for _ in range(60):
    try: return await H.frames[-1].evaluate(E1,f"post({{game:'{k}'}})")
    except Exception: await H.wait_for_timeout(20)
  raise SystemExit('ERR 畫面一直沒準備好')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.screenshot(path='out/w0.png'); await H.click('#btnHost'); await H.wait_for_timeout(1500)
    F=lambda P:P.frames[-1]; h=lambda c:F(H).evaluate(E1,c); g=lambda c:F(G).evaluate(E1,c); w=H.wait_for_timeout
    code=await F(H).inner_text('#lobCode'); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(2000)
    async def st(t): print(t,'|',await F(H).inner_text('#gameBtn'),await F(G).inner_text('#gameBtn'),await F(G).inner_text('#lobCode'),'PL',await h('PL.map(p=>p.name+p.side+p.cls+p.ready).join()'),'| guest PL',await g('PL.length'),'DIFF',await h('pwText(CONF)'),await g('pwText(CONF)'),'frames',len(H.frames),len(G.frames))
    async def sw(k): await F(H).dispatch_event(f'#gameTabs button[data-k={k}]','click'); await w(1200)
    await F(G).click('#sideSeg button[data-side=g]'); await F(H).click('#pwBtn'); await F(H).click('.pseg button[data-side=h] >> nth=2'); await F(H).click('#confClose'); await F(G).click('#goBtn'); await w(400); await st('ghost'); await H.screenshot(path='out/w1.png'); print('guest tab disabled',await F(G).is_disabled('#gameTabs button[data-k=zombie]'))
    await sw('zombie'); await st('→zombie'); await F(G).click('#sideSeg button[data-side=g]'); await F(H).click('#lobList button[data-ai]'); await w(300); await G.screenshot(path='out/w2.png')
    await sw('ghost'); await st('→ghost'); await sw('zombie'); await st('→zombie'); print('pool kept',await h('pool()'),await g('pool()'))
    await F(G).click('#goBtn'); await w(400); await F(H).click('#goBtn'); await w(2500); print('zombie playing',await g('G.running+" "+G.humans.length'),await h('G.humans.length')); await h("for(const u of G.humans)u.state='gone';0"); await w(1500); await F(H).click('#toMenu'); await w(700)
    await sw('ghost'); await F(G).click('#goBtn'); await w(400); await F(H).click('#goBtn'); await w(2500); print('ghost playing',await g('G.running+" "+G.player.kind+" "+G.ghosts.length'))
    await G.reload(); await w(1000); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(3000); print('rejoin',await g('G&&G.running+" "+G.player.kind'))
    await h("for(const u of G.humans)u.state='escaped';0"); await w(2500); await F(H).click('#toMenu'); await w(600)
    for k in('zombie','ghost','zombie'): await POST(H,k); await w(30) if k!='zombie' else None
    await w(2000); await st('rapid'); await F(G).click('#leaveBtn'); await w(1500); print('guest left',await G.is_visible('#menu'),await h('PL.length')); await sw('ghost'); print('solo switch',await h('PL.length'))
    await b.close()
asyncio.run(main())
