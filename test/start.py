"""按下開始後，主畫面卡住多久（毫秒），以及花在哪些步驟"""
import asyncio
from playwright.async_api import async_playwright
JS="""k=>window.__E(`(()=>{const T0={},R=[];const wrap=(n,f)=>(...a)=>{const t=performance.now(),r=f(...a);T0[n]=(T0[n]||0)+performance.now()-t;return r};
genMap=wrap('genMap',genMap);renderMap=wrap('renderMap',renderMap);if(typeof addFixtures!=='undefined'){addFixtures=wrap('addFixtures',addFixtures);paintFixtures=wrap('paintFixtures',paintFixtures)}beginView=wrap('beginView',beginView);
for(let i=0;i<4;i++){for(const q in T0)delete T0[q];const t=performance.now();newGame();const a=performance.now()-t,f=performance.now();draw(f/1000);hud();mapCv.getContext('2d').getImageData(0,0,1,1);R.push({total:Math.round(a),first:Math.round(performance.now()-f),...Object.fromEntries(Object.entries(T0).map(([k,v])=>[k,Math.round(v)]))})}return R})()`)"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in('ghost','zombie','hide'):
      g=await b.new_page(viewport={'width':1180,'height':664}); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); await g.wait_for_timeout(500)
      print(k); [print('  ',x) for x in await g.evaluate(JS,k)]; await g.close()
    await b.close()
asyncio.run(main())
