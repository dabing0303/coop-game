"""守護對象工具的連線：朋友（手機）當守護對象，用畫面上的按鈕換到工具、使用、自動換回槍；房主看得到掃描結果。截圖 out/vn_*.png"""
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
    await h("CONF=okConf({...CONF,mode:1});VIPS.push(PL.find(p=>p.name==='朋友').id);0"); await f(G).tap('#goBtn'); await w(400); await f(H).click('#goBtn'); await w(6500)
    F="G.humans.find(u=>u.name==='朋友')"; ok('朋友是守護對象、有工具',await g("G.player.vip&&G.player.sl[2].k==='scan'&&G.player.sl[3].k==='crate'"))
    await h("{aiW=u=>{u.dir={x:0,y:0}};const u="+F+";G.time=Math.max(G.time,20);for(const q of G.humans)q.inv=999;for(const q of G.humans)if(q!==u&&q.side===u.side&&q!==G.player){q.state='dead';q.t=99}G.humans.filter(q=>q.side!==u.side).slice(0,2).forEach(q=>{q.x=u.x+6*T;q.y=u.y})}0"); await w(500)
    for k,nm in(('scan','掃描器'),('crate','補給箱')):
      for _ in range(4):
        if await g("held(G.player).k")==k: break
        await f(G).tap('.tb[data-a=wheel]'); await w(350)
      ok('用按鈕換到'+nm,await g("held(G.player).k")==k); await G.screenshot(path=f'out/vn_{k}.png'); await f(G).tap('.tb[data-a=atk]'); await w(600)
      ok(nm+'有用到、進冷卻',await h(F+f".sl.find(s=>s&&s.k==='{k}').a")>15 and await g(f"G.player.sl.find(s=>s&&s.k==='{k}').a")>15); ok('自動換回手槍',await g("held(G.player).k")=='pistol' and await h("held("+F+").k")=='pistol')
      if k=='scan': ok('朋友端看得到標記',await g("G.humans.filter(u=>u.scT>0).length")>=2)
    ok('地上有補給',await g("G.items.filter(i=>dist(i,G.player)<60).length")>=3); await G.screenshot(path='out/vn_done.png')
    await f(G).evaluate("document.querySelector('#gh_ap [data-v=on]').click()"); await h("{const u="+F+";G.items=[{k:'rifle',a:30,x:u.x,y:u.y}]}0"); await w(700); ok('朋友自己開自動拾取有效',await g("G.player.sl.some(s=>s&&s.k==='rifle')"))
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
