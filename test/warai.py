"""紅藍對戰：全 AI 對打，看兩隊公不公平、一場多久。python3 test/warai.py 場數 '{conf}'"""
import asyncio,sys,json
from playwright.async_api import async_playwright
JS="""c=>window.__E(`(()=>{window.__fast=1;CONF=okConf({...defConf(),rd:1,...${c}});readLocal=()=>{};newGame();let t=0,n=0,ar=-1,f=0,g0=null;while(G.running&&t<4000){if(G!==g0){g0=G;G.player.ai=true;G.player={...G.player,i:-1}}update(.04);t+=.04;if(ar<0&&G.humans.filter(armedW).length>=N_HUMAN*.7)ar=G.time;if(!f&&G.humans.some(u=>u.deaths))f=G.time}
return{w:G.win,t:G.rd.t,n:G.rd.n,by:!!G.byTime,k:G.humans.reduce((a,u)=>a+u.kills,0),ar,f,end:!G.running}})()`)"""
async def main():
  N=int(sys.argv[1]) if len(sys.argv)>1 else 40; conf=sys.argv[2] if len(sys.argv)>2 else '{}'; json.loads(conf)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/war.html'); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); return [await g.evaluate(JS,conf) for _ in range(n)],err
    r=await asyncio.gather(*[run(N//4) for _ in range(4)]); R=[x for a,_ in r for x in a]; n=len(R); P=lambda f:sum(1 for x in R if f(x))/n*100; A=lambda k:sum(x[k] for x in R)/n; T=sorted(x['t'] for x in R)
    print(f"{conf} 共 {n} 場：藍 {P(lambda x:x['w']=='h'):.0f}% 紅 {P(lambda x:x['w']=='g'):.0f}% 平 {P(lambda x:x['w']=='d'):.0f}%，中位 {T[n//2]:.0f} 秒（{T[n//10]:.0f}～{T[n*9//10]:.0f}），時間到 {P(lambda x:x['by']):.0f}%，每場打倒 {A('k'):.1f}，首殺 {A('f'):.0f} 秒，七成有槍 {A('ar'):.0f} 秒，正常結束 {P(lambda x:x['end']):.0f}%，平均 {A('n'):.1f} 回合，錯誤 {[e for _,e in r if e][:2]}"); await b.close()
asyncio.run(main())
