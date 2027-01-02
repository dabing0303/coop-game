"""量每款遊戲最花時間的函式。python3 test/prof.py [遊戲,…] [秒=6]：全電腦對打，照正常畫面跑，列出主機每秒花幾毫秒在哪"""
import asyncio,sys,collections
from playwright.async_api import async_playwright
GS=sys.argv[1].split(',') if len(sys.argv)>1 else ['ghost','zombie','hide','war','escort'];SEC=float(sys.argv[2]) if len(sys.argv)>2 else 6
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in GS:
      g=await b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:print('ERR',str(e)[:200]));await g.goto(f'file:///home/claude/mini-games/test/{k}.html')
      await g.evaluate('c=>window.__E(c)',"readLocal=()=>G.player.in||(G.player.in=blankIn());CONF=okConf({...baseConf(2),map:2});newGame();G.player.ai=true;for(let i=0;i<500&&G.running;i++)update(.04);0")
      r=await g.evaluate('c=>window.__E(c)',"(()=>{let a=performance.now(),n=0;for(;n<300&&G.running;n++)update(.02);const s=(performance.now()-a)/Math.max(1,n);a=performance.now();for(let i=0;i<60;i++)draw(performance.now()/1000);ctx.getImageData(0,0,1,1);return[s.toFixed(2),((performance.now()-a)/60).toFixed(1)].join()})()")
      c=await g.context.new_cdp_session(g);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{'interval':300});await c.send('Profiler.start')
      await g.evaluate('c=>window.__E(c)',f"(()=>{{let t=0;while(t<{SEC}){{if(!G.running)break;update(.02);update(.02);t+=.04;if(Math.round(t/.04)%2)draw(performance.now()/1000)}}}})()")
      pr=(await c.send('Profiler.stop'))['profile'];T=collections.Counter();W=collections.Counter();N={n['id']:n for n in pr['nodes']}
      for s,d in zip(pr['samples'],pr['timeDeltas']): T[N[s]['callFrame']['functionName'] or '(匿名)']+=d/1000
      par={c:n['id'] for n in pr['nodes'] for c in n.get('children',[])}
      for s,d in zip(pr['samples'],pr['timeDeltas']):
        if s in par: W[(N[par[s]]['callFrame']['functionName'] or '(匿名)')+' › '+(N[s]['callFrame']['functionName'] or '(匿名)')]+=d/1000
      tot=sum(T.values());a,d=r.split(',');print(f'== {k}　一步運算 {a} 毫秒、一格畫面 {d} 毫秒');print('   ','　'.join(f'{f} {v/tot*100:.0f}%' for f,v in T.most_common(8)));print('    誰呼叫的：','　'.join(f'{f} {v/tot*100:.0f}%' for f,v in W.most_common(6)));await g.close()
    await b.close()
asyncio.run(main())
