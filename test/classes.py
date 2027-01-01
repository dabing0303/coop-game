"""厲鬼逃脫：每個職業的逃脫率、每種鬼在場時人類的勝率。python3 test/classes.py 場數"""
import asyncio,sys,collections
from playwright.async_api import async_playwright
async def main():
  N=int(sys.argv[1]) if len(sys.argv)>1 else 160; K=4
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:200])); await g.goto('file:///home/claude/mini-games/test/ghost.html'); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); out=[]
      for _ in range(n): out.append(await g.evaluate("""()=>window.__E(`(()=>{CONF=okConf(defConf());readLocal=()=>{};newGame('h');G.player.ai=true;const cast0=castDouble;let t=0,db=0,pop=0,seen=new Set();while(G.running&&t<900){update(.04);t+=.04;for(const d of G.doubles)if(!seen.has(d)){seen.add(d);db++}}for(const d of seen)if(d.life>0&&d.state==='gone')pop++;return{win:G.escaped>=WIN_ESC,h:G.humans.map(h=>[h.cls,h.state==='escaped',h.hitsTaken]),g:G.ghosts.map(g=>[g.cls,g.drain]),db,pop,web:G.trapN||0,hit:G.trapHit||0}})()`)"""))
      return out,err
    r=await asyncio.gather(*[run(N//K) for _ in range(K)]); R=sum((x[0] for x in r),[]); print('錯誤',sum((x[1] for x in r),[])[:3]); print(f"共 {len(R)} 場，人類勝 {sum(x['win'] for x in R)/len(R)*100:.0f}%")
    C=collections.defaultdict(list); H=collections.defaultdict(list); W=collections.defaultdict(list); D=collections.defaultdict(list)
    for x in R:
      for c,e,h in x['h']: C[c].append(e); H[c].append(h)
      for c,d in x['g']: W[c].append(x['win']); D[c].append(d)
    print('逃脫率（平均被打幾次）:',' '.join(f"{c} {sum(v)/len(v)*100:.0f}%({sum(H[c])/len(v):.1f})" for c,v in C.items())); print('有這種鬼時人類勝率（平均吸血）:',' '.join(f"{c} {sum(v)/len(v)*100:.0f}%({sum(D[c])/len(v):.0f})" for c,v in W.items()))
    s=lambda k:sum(x[k] for x in R)/len(R); print(f"每場替身 {s('db'):.1f} 次、被打到 {s('pop'):.1f}；蛛網 {s('web'):.1f} 張、踩到 {s('hit'):.1f}"); await b.close()
asyncio.run(main())
