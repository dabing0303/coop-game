"""技能有沒有用：每個角色隨機一半不能放招牌技能，比較兩邊的結果。python3 test/skilluse.py ghost|zombie 場數 [只測哪種王]"""
import asyncio,sys,collections
from playwright.async_api import async_playwright
JS={'ghost':"""(()=>{CONF=okConf(defConf());newGame('h');G.player.ai=true;const U=[...G.humans,...G.ghosts];for(const u of U)u.no=Math.random()<.5;let t=0;while(G.running&&t<900){for(const u of U)if(u.no){if(u.kind==='h')u.skillCd=99;else u.dashCd=99}update(.04);t+=.04}const w=G.escaped>=WIN_ESC;return U.map(u=>[u.cls,u.no,u.kind==='h'?u.state==='escaped':!w])})()""",
'zombie':"""(()=>{CONF=okConf(defConf());KINGS=['ai'];newGame('h');G.player.ai=true;let t=0;const no=Math.random()<.5;let K=null,b=0;while(G.running&&t<900){K=K||G.humans.find(u=>u.king);if(K&&no)K.senseCd=99;update(.04);t+=.04}return[[K.kt,no,G.escaped<WIN_ESC,K.bites]]})()"""}
async def main():
  k=sys.argv[1];kt=sys.argv[3] if len(sys.argv)>3 else '';N=int(sys.argv[2]);P=4
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:200]));await g.goto(f'file:///home/claude/mini-games/test/{k}.html');await g.evaluate("()=>{window.requestAnimationFrame=()=>0}");await g.evaluate('k=>{window.__kt=k}',kt);o=[]
      for _ in range(n):o+=await g.evaluate("c=>window.__E(c)",JS[k])
      return o
    R=sum(await asyncio.gather(*[run(N//P) for _ in range(P)]),[]);D=collections.defaultdict(lambda:{True:[],False:[]})
    for r in R:D[r[0]][r[1]].append(r[2:])
    m=lambda L,i=0:sum(x[i] for x in L)/max(1,len(L))
    for c,v in D.items():print(f"{c:9} 有技能 {m(v[False])*100:3.0f}%（{len(v[False])}） 沒技能 {m(v[True])*100:3.0f}%（{len(v[True])}） 差 {(m(v[False])-m(v[True]))*100:+.0f}%"+(f"  王咬到 {m(v[False],1):.1f} / {m(v[True],1):.1f} 口" if len(R[0])>3 else ''))
    await b.close()
asyncio.run(main())
