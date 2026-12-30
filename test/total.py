"""總人數設定：連動建議值、朋友同步、進來太多人自動加名額、最少和最多人都能開場"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1500); f=lambda P:P.frames[-1]; w=H.wait_for_timeout; code=await f(H).inner_text('#lobCode')
    await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(2000); h=lambda c:f(H).evaluate(E1,c); g=lambda c:f(G).evaluate(E1,c)
    for k in('ghost','zombie'):
      if k!=await h('META.id'): await f(H).dispatch_event(f'#gameTabs button[data-k={k}]','click'); await w(1200)
      keys="[CONF.total,CONF.need,CONF.win,CONF.loot]"
      for n in (99,-99):
        await f(H).click('#confBtn'); b2='#confRows button[data-k=total][data-d="%d"]'%(1 if n>0 else -1); c=0
        while c<40 and not await f(H).is_disabled(b2): await f(H).click(b2); c+=1
        await w(300); print(k,'按',c,'下 →',await h(keys),'朋友看到',await g(keys),'|',await f(H).inner_text('#confSum')); await H.screenshot(path=f'out/t_{k}{"max" if n>0 else "min"}.png'); await f(H).click('#confClose')
        await f(G).click('#goBtn'); await w(400); await f(H).click('#goBtn'); await w(2500)
        print('   開場 房主/朋友',await h('G.humans.length+G.ghosts.length'),await g('G.humans.length+G.ghosts.length'),'名字重複',await h('G.humans.length-new Set(G.humans.map(u=>u.name)).size'),'位置重疊',await h('G.humans.filter((u,i)=>G.humans.some((v,j)=>j>i&&Math.hypot(u.x-v.x,u.y-v.y)<15)).length'))
        await H.screenshot(path=f'out/t_{k}{"max" if n>0 else "min"}play.png'); await h("for(const u of G.humans)u.state='escaped';0"); await w(2300); await H.screenshot(path=f'out/t_{k}{"max" if n>0 else "min"}end.png'); await f(H).click('#toMenu'); await w(500)
      await h("setConf({...CONF,need:CONF.need+1},'need');setConf({...CONF,total:CONF.total+4},'total')"); print('   自己改過任務就不連動',await h(keys)); await h("setConf(defConf())"); print('   恢復預設',await h(keys))
    print('8 人都當人類時',await h("(()=>{setConf({...CONF,total:6},'total');const o=PL;PL=[...o,...Array.from({length:6},(_,i)=>({id:'x'+i,name:'x',side:'h',cls:'archer'}))];pushLobby();const r=CONF.total;PL=o;return r})()")); await b.close()
asyncio.run(main())
