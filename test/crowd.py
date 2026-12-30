"""隊友有沒有擠在一起：各款 AI 對打時，活著的隊友兩兩距離分布。python3 test/crowd.py [場數] ['{"col":1}']"""
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  N=int(sys.argv[1]) if len(sys.argv)>1 else 10; conf=sys.argv[2] if len(sys.argv)>2 else '{}'
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def one(k):
      g=await b.new_page(); g.on('pageerror',lambda e:print(k,'ERR',str(e)[:200])); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
      r=await g.evaluate("([n,c])=>window.__E(`(()=>{window.__fast=1;const B=[0,0,0,0,0];let S=0,run=0,L=0;const sd=u=>u.side||u.kind;for(let m=0;m<${n};m++){CONF=okConf({...defConf(),...${c}});if(typeof KINGS!=='undefined')KINGS=['ai'];newGame('h');G.player=G.humans[0];for(const u of G.humans)u.ai=true;let t=0,q=0;const O=new Map();while(G.running&&t<400){update(.04);t+=.04;if(++q%5)continue;const A=G.humans.filter(u=>u.state==='alive'&&!(u.hide>=0));if(G.time<12)continue;S+=A.length;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],k=a.i*99+b.i;if(sd(a)!==sd(b))continue;const d=dist(a,b),x=d<8?0:d<14?1:d<17?2:d<20?3:d<26?4:-1;if(x>=0)B[x]++;if(d<17){const o=(O.get(k)||0)+.2;O.set(k,o);L=Math.max(L,o)}else O.delete(k)}}}return{B:B.map(x=>(x*2/S*100).toFixed(2)+'%'),longest:L.toFixed(1)}})()`)",[N,conf]); print(k,'距離 <8,<14,<17,<20,<26 的人時比例',r['B'],'最久疊著',r['longest'],'秒',flush=True)
    await asyncio.gather(*[one(k) for k in('ghost','zombie','hide','war')]); await b.close()
asyncio.run(main())
