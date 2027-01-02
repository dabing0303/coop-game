"""電腦人類多遠才反應。python3 test/flee.py [場數=12] [遊戲]：追的人第一次進到視線內時多遠、開始有反應（跑、開槍、揮刀）時多遠，和「已經貼到 1.5 格還沒反應」的比例"""
import asyncio,sys,statistics as S
from playwright.async_api import async_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 12;GS=sys.argv[2].split(',') if len(sys.argv)>2 else ['zombie','ghost','hide']
JS="""c=>window.__E(`(()=>{const C=${JSON.stringify(c)};readLocal=()=>{};window.__fast=1;const q=okConf({...baseConf(C.map),map:C.map});CONF=okConf({...q,...GAME.rec(q)});newGame();G.player.ai=true;G.player={...G.player,i:-1};
const R=[],M=new Map(),hun=()=>G.ghosts.length?G.ghosts:G.humans.filter(u=>u.kind!=='h'&&u.state==='alive'),vis=u=>GAME.sight(u);let t=0;
while(G.running&&t<240){update(.04);t+=.04;for(const u of G.humans){if(u.kind!=='h'||u.state!=='alive'||u.hide>=0){M.delete(u);continue}let z=null,d=1e9;for(const g of hun()){const e=dist(u,g);if(e<d){d=e;z=g}}
 const seeing=z&&d<vis(u)*T&&los(u.x,u.y,z.x,z.y)&&!(z.stun>0);let m=M.get(u);
 if(!seeing){if(m&&G.time-m.last>1.5)M.delete(u);continue}
 if(!m){M.set(u,m={at:G.time,d0:d/T,last:G.time,w:!!u.working,b:angDiff(Math.atan2(z.y-u.y,z.x-u.x),u.face)>1.9,min:9})}
 m.last=G.time;if(m.done)continue;const re=u.flee===true||typeof u.flee==='number'&&u.flee>0||!!u.tgt||(u.fleeT||0)>G.time;m.min=Math.min(m.min,d/T);
 if(re){m.done=1;R.push([m.d0,d/T,G.time-m.at,m.w?1:0,m.b?1:0,m.min<1.5?1:0])}else if(m.min<1){m.done=1;R.push([m.d0,d/T,G.time-m.at,m.w?1:0,m.b?1:0,1])}}}return R})()`)"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in GS:
      g=await b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:200]));await g.goto(f'file:///home/claude/mini-games/test/{k}.html');R=[]
      for i in range(N): R+=await g.evaluate(JS,{'map':i%3})
      def sh(n,L):
        if L: print(f'  {n}：{len(L)} 次｜看到時 {S.median(x[0] for x in L):.1f} 格 → 反應時 {S.median(x[1] for x in L):.1f} 格，花 {S.median(x[2] for x in L):.2f} 秒｜貼到 1.5 格內才反應 {sum(x[5] for x in L)*100//len(L)}%')
      print('==',k);F=[x for x in R if x[0]>4];sh('全部',R);sh('4 格外就看到的',F);sh('　其中正在做任務',[x for x in F if x[3]]);sh('　其中在背後',[x for x in F if x[4]]);sh('　其中正面、沒在忙',[x for x in F if not x[3] and not x[4]]);await g.close()
    await b.close()
asyncio.run(main())
