"""全 AI 對打看勝率：python3 test/balance.py zombie 100 '{"kings":2}'"""
import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
  k=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 60; conf=sys.argv[3] if len(sys.argv)>3 else '{}'; json.loads(conf); kt=sys.argv[4] if len(sys.argv)>4 else ''      # kt：指定殭屍王種類
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:200])); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); await g.evaluate("k=>{window.requestAnimationFrame=()=>0;window.__kt=k}",kt);
      out=[]
      for _ in range(n):
        out.append(await g.evaluate("c=>window.__E(`(()=>{CONF=okConf({...baseConf((${c}).map||0),...${c}});if(typeof KINGS!=='undefined')KINGS=['ai'];readLocal=()=>{};newGame('h');G.player.ai=true;let t=0;while(G.running&&t<900){update(.04);t+=.04}return{win:G.escaped>=WIN_ESC,t:G.time,open:G.exitOpen,esc:G.escaped,end:!G.running}})()`)",conf))
      return out,err
    r=await asyncio.gather(run(N//2),run(N-N//2)); R=r[0][0]+r[1][0]; av=lambda f:sum(x[f] for x in R)/len(R)
    print(f"{k} {conf} {kt} 共 {len(R)} 場：人類勝 {av('win')*100:.0f}%，平均 {av('t'):.0f} 秒，開門 {av('open')*100:.0f}%，逃出 {av('esc'):.1f} 人，正常結束 {av('end')*100:.0f}%，錯誤 {r[0][1]+r[1][1]}"); await b.close()
asyncio.run(main())
