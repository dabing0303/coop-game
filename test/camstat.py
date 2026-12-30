"""厲鬼逃脫：工程師的監視器用得如何。python3 test/camstat.py 場數"""
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  N=int(sys.argv[1]) if len(sys.argv)>1 else 120
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); await g.goto('file:///home/claude/mini-games/test/ghost.html'); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); out=[]
      for _ in range(n): out.append(await g.evaluate("""()=>window.__E(`(()=>{CONF=okConf(defConf());newGame('h');G.player.ai=true;let t=0,on=0;while(G.running&&t<900){update(.04);t+=.04;if(G.ghosts.some(q=>q.camT>0))on+=.04}const M=G.humans.filter(h=>h.cls==='monitor');return{win:G.escaped>=WIN_ESC,m:M.length,esc:M.filter(h=>h.state==='escaped').length,put:G.camN||0,hit:G.camHit||0,out:G.camOut||0,on,t}})()`)"""))
      return out
    R=sum(await asyncio.gather(*[run(N//4) for _ in range(4)]),[])
    for k in sorted({x['m'] for x in R}):
      q=[x for x in R if x['m']==k];s=lambda f:sum(x[f] for x in q)/len(q);print(f"{k} 位工程師：{len(q)} 場，人類勝 {s('win')*100:.0f}%，逃脫 {s('esc'):.2f}，裝 {s('put'):.1f}、拍到 {s('hit'):.1f}、被打壞 {s('out'):.1f}，有鬼被拍到 {s('on'):.0f}/{s('t'):.0f} 秒")
    await b.close()
asyncio.run(main())
