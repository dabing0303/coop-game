"""找出哪個函式最花時間：python3 profile.py ghost|zombie（單人即可，不用連線）"""
import asyncio,sys,collections
from playwright.async_api import async_playwright
async def main():
  k=sys.argv[1] if len(sys.argv)>1 else 'zombie'
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=await b.new_context(viewport={'width':1920,'height':1080}); g=await c.new_page(); await g.goto(f'file:///home/claude/mini-games/test/{k}.html')
    await g.evaluate("window.__E(`PL=[{id:'host',name:'我',side:'h',cls:'archer'}];newGame('h','archer');G.player.ai=true;G.humans.forEach(u=>u.maxHp=u.hp=99);0`)"); await g.wait_for_timeout(1500)
    s=await c.new_cdp_session(g); await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval',{'interval':200}); await s.send('Profiler.start'); await g.wait_for_timeout(15000); r=(await s.send('Profiler.stop'))['profile']
    N={n['id']:n for n in r['nodes']}; self_=collections.Counter(); par={}
    for n in r['nodes']:
      for ch in n.get('children',[]): par[ch]=n['id']
    tot=collections.Counter()
    for i,d in zip(r['samples'],r['timeDeltas']):
      nm=N[i]['callFrame']['functionName'] or '(anon)'; self_[nm]+=d; seen=set(); j=i
      while j: 
        f=N[j]['callFrame']['functionName']; 
        if f and f not in seen: seen.add(f); tot[f]+=d
        j=par.get(j)
    T=sum(r['timeDeltas']); print('自己花的', [(a,f'{v/T*100:.1f}%') for a,v in self_.most_common(22)]); print('含呼叫', [(a,f'{v/T*100:.1f}%') for a,v in tot.most_common(26)]); await b.close()
asyncio.run(main())
