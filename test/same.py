"""重構檢查：固定亂數跑同一批全 AI 比賽，印出過程的指紋。改程式前後指紋一樣，代表規則和 AI 完全沒變。
   python3 test/same.py > a；改完再跑 > b；diff a b"""
import asyncio
from playwright.async_api import async_playwright
SEED="""(()=>{let s=1;window.__seed=v=>{s=v>>>0};Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}})()"""
JS="""([k,seed,c])=>window.__E(`(()=>{__seed(${seed});CONF=okConf({...defConf(),...${c}});newGame('h');G.player.ai=true;const M=G.player;let t=0,h=0;const add=v=>{h=Math.imul(h^Math.round(v*100),16777619)>>>0};
while(G.running&&t<150){update(.04);t+=.04;if(((t/.04)|0)%25===0)for(const u of[...G.humans,...G.ghosts]){add(u.x);add(u.y);add(u.hp||0)}}return h.toString(16)+' '+G.time.toFixed(2)+' '+G.running})()`)"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in('ghost','zombie','hide','war'):
      for c in(['{}','{"mode":1}'] if k=='war' else ['{}']):
        for seed in(11,22,33):
          g=await b.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); await g.add_init_script(SEED); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); print(k,c,seed,await g.evaluate(JS,[k,seed,c])); await g.close()
    await b.close()
asyncio.run(main())
