"""護送研究員：全電腦跑完整場。python3 test/escsim.py 場數 '{"map":2,"total":8}'"""
import asyncio,sys,json,collections
from playwright.async_api import async_playwright
async def main():
  N=int(sys.argv[1]) if len(sys.argv)>1 else 12;C=json.loads(sys.argv[2]) if len(sys.argv)>2 else {};K=min(4,N)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:250]));await g.goto('file:///home/claude/mini-games/test/escort.html');await g.evaluate("()=>{window.requestAnimationFrame=()=>0}");o=[]
      for _ in range(n):
        try:o.append(await g.evaluate("c=>window.__E(c)","""(()=>{{const q=%d,e=%s,b=okConf({...baseConf(q),...e});CONF=okConf({...b,...GAME.rec(b),...e});if(e.mis)rollMis=()=>e.mis.slice()};readLocal=()=>{};newGame();G.player.ai=true;let t=0,mx=0,ms=0,n=0,sec=-1,at=[],far=0;while(G.running&&t<1500){const a=performance.now();step(.02);ms+=performance.now()-a;n++;t+=.02;mx=Math.max(mx,G.zs.length);if(G.sec!==sec){sec=G.sec;at.push(Math.round(G.time))}}
return{win:G.win,why:G.why||(G.running?'卡住':''),sec:G.sec,mis:G.mis[G.sec].t,time:Math.round(G.time),kills:G.kills,mx,ms:+(ms/n).toFixed(2),at,kinds:G.mis.map(m=>m.t).join(),downs:men().reduce((a,u)=>a+u.deaths,0),saves:men().reduce((a,u)=>a+u.saves,0),sd:sciOf().deaths,kings:G.kings,dead:roster().filter(u=>u.state==='gone').length,sci:sciOf().hp,map:MAPK,ph:G.tasks[G.mis[G.sec].obj[0]].prog.toFixed(2),pt:G.mis[G.sec].parts.map(p=>+p.got).join('')}})()"""%(C.get('map',0),json.dumps(C))))
        except Exception as e:er.append('X '+str(e)[:300]);break
      await g.close();return o,er
    r=await asyncio.gather(*[run(N//K) for _ in range(K)]);R=sum((x[0] for x in r),[]);print('錯誤',list(dict.fromkeys(sum((x[1] for x in r),[])))[:4]);n=len(R) or 1
    if '-v' in sys.argv:[print(x) for x in R]
    av=lambda k:sum(x[k] for x in R)/n;print(f"{C} {len(R)} 場：成功 {av('win')*100:.0f}%，{av('time')/60:.1f} 分，打倒 {av('kills'):.0f}，最多同場 {max([x['mx'] for x in R]+[0])}，倒地 {av('downs'):.1f}、救起 {av('saves'):.1f}、死 {av('dead'):.1f}，每步 {av('ms'):.2f}ms，失敗在",'各段秒數',[round(sum(x['at'][i+1]-x['at'][i] for x in R if len(x['at'])>i+1)/max(1,sum(len(x['at'])>i+1 for x in R))) for i in range(4)],dict(collections.Counter(f"{x['sec']+1}{x['mis']}:{x['why']}" for x in R if not x['win'])));await b.close()
asyncio.run(main())
