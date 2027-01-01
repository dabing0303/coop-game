"""護送：找出一段拖超過 150 秒的場次，每 15 秒記一次大家在幹嘛。python3 test/stall.py 場數 任務代號 [人數]"""
import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
  N=int(sys.argv[1]);K=sys.argv[2];tot=int(sys.argv[3]) if len(sys.argv)>3 else 8
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');out=[]
    async def w(n,s):
      g=await b.new_page();await g.goto('file:///home/claude/mini-games/test/escort.html');await g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
      for i in range(n):
        r=await g.evaluate('c=>window.__E(c)',"""(()=>{const q=okConf({...baseConf(%d),total:%d});CONF=okConf({...q,...GAME.rec(q)});rollMis=()=>['sw','cart','hack','%s'];readLocal=()=>{};newGame();G.player.ai=true;let t=0,s=0,at=0,L=[],nx=0;while(G.running&&t<900){update(.04);t+=.04;if(G.sec!==s){if(s===3)break;s=G.sec;at=G.time;nx=60;L=[]}
if(s===3&&G.time-at>nx){nx+=15;const m=misNow(),S=sciOf(),o=mainObj();L.push([Math.round(G.time-at),'研',S.state,S.hp,Math.round(dist(S,o)/T),S.working?'做':'',S.path.length,'進度',+(o.prog||0).toFixed(2),'殭',G.zs.length,G.zs.filter(z=>dist(z,S)<5*T).length,'物',m.parts.map(p=>p.got?'v':p.by>=0?'搬'+p.by:Math.round(dist(p,S)/T)).join('/'),stuckMen().map(u=>u.sv+':'+u.state+Math.round(dist(u,S)/T)).join('/'),'人',men().filter(onField).map(u=>u.i+(u.state==='down'?'倒':'')+(u.working?'做':'')+(u.kite?'退':'')+(u.carry?'搬':'')+'h'+u.hp+'d'+Math.round(dist(u,S)/T)+(u.path.length?'走':'站')+(u.sl.some(q=>good(q)&&q.a>0)?'':'空')).join(' ')].join(' '))}}
return{d:Math.round(G.time-at),L}})()"""%((i+s)%3,tot,K))
        out.append(r)
    await asyncio.gather(w(N//2,0),w(N-N//2,1));await b.close()
    D=sorted(o['d'] for o in out);print(K,'中位',D[len(D)//2],'最長',D[-5:]);X=[o for o in out if len(o['L'])>6][:2]
    for o in X:print('---',o['d']);print('\n'.join(o['L'][:14]))
asyncio.run(main())
