"""流暢度與穩定度：每格花多少時間、最久卡多久、網路流量、記憶體會不會一直長大"""
import asyncio,json
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
U='file:///home/claude/mini-games/test/test.html'
WRAP="""(()=>{const M=window.__M={},w=(n,f)=>(...a)=>{const t=performance.now();try{return f(...a)}finally{(M[n]||=[]).push(performance.now()-t)}};
render=w('畫面',render);hud=w('介面',hud);drawMini=w('小地圖',drawMini);drawFog=w('視野',drawFog);if(HOST){step=w('規則',step);snapMsg=(f=>(...a)=>{const t=performance.now(),m=f(...a);(M['快照']||=[]).push(performance.now()-t);(M.bytes||=[]).push(JSON.stringify(m).length);return m})(snapMsg)}else applySnap=w('收快照',applySnap);
let l=performance.now();M.gap=[];const g=()=>{const n=performance.now();M.gap.push(n-l);l=n;requestAnimationFrame(g)};requestAnimationFrame(g)})()"""
STAT="""JSON.stringify(Object.fromEntries(Object.entries(window.__M).map(([k,a])=>{const s=a.slice().sort((x,y)=>x-y),q=p=>+s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(2);return[k,{n:s.length,avg:+(s.reduce((x,y)=>x+y,0)/s.length).toFixed(2),p95:q(.95),p99:q(.99),max:q(1)}]})))"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns','--js-flags=--expose-gc'])
    errs=[]
    async def mk(n):
      c=await b.new_context(viewport={'width':1920,'height':1080}); g=await c.new_page(); g.on('pageerror',lambda e:errs.append(n+' '+str(e)[:200])); g.on('console',lambda m:errs.append(n+' '+m.text[:200]) if m.type=='error' and 'WebSocket' not in m.text else None); await g.goto(U); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1500); code=await H.frames[-1].inner_text('#lobCode'); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await G.wait_for_timeout(1500)
    h=lambda c:H.frames[-1].evaluate(E1,c); g=lambda c:G.frames[-1].evaluate(E1,c)
    async def mem(P):
      s=await P.context.new_cdp_session(P); await s.send('HeapProfiler.collectGarbage'); await s.send('Performance.enable'); m={x['name']:x['value'] for x in (await s.send('Performance.getMetrics'))['metrics']}; await s.detach(); return f"{m['JSHeapUsedSize']/1048576:.1f}MB 節點{m['Nodes']:.0f} 事件{m['JSEventListeners']:.0f} 框架{m['Frames']:.0f}"
    async def start():
      await G.frames[-1].click('#goBtn'); await H.wait_for_timeout(400); await H.frames[-1].click('#goBtn'); await H.wait_for_timeout(1500)
    for k in ('ghost','zombie'):
      if k!=await h('META.id'): await H.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click'); await H.wait_for_timeout(1200)
      await start(); await h("G.player.ai=true;G.humans.forEach(u=>u.maxHp=u.hp=99)"); await h(WRAP); await g(WRAP); await H.wait_for_timeout(20000)
      for n,f in (('房主',h),('朋友',g)): print(f'【{k}】{n}'); [print(f"   {a:<5} {v}") for a,v in json.loads(await f(STAT)).items()]
      await h("goHome()"); await H.wait_for_timeout(500)
    print('記憶體 開始',await mem(H),'|',await mem(G))
    for i in range(8):
      await start(); await H.wait_for_timeout(1500); await h("goHome()"); await H.wait_for_timeout(300)
      if i%4==3: print(f'   打完 {i+1} 場',await mem(H),'|',await mem(G))
    for i in range(20): await H.frames[-1].dispatch_event(f"#gameTabs button[data-k={'ghost' if i%2==0 else 'zombie'}]",'click'); await H.wait_for_timeout(500)
    print('   換 20 次遊戲',await mem(H),'|',await mem(G)); print('PL',await h('PL.length'),await g('PL.length')); print('錯誤',errs[:6]); await b.close()
asyncio.run(main())
