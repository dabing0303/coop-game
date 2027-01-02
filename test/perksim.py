"""強化亂鬥的強弱。藍隊全員有一種強化、紅隊沒有的勝率（50% 代表沒用）。換邊各半，抵銷地圖差異。
python3 test/perksim.py [每種場數=60] [幾級=1] [只跑哪些，逗號分開]；python3 test/perksim.py all [場數] 整場玩（兩隊都自己選）"""
import asyncio,sys,collections,os
MD=int(os.environ.get('MD','0'))   # 0 殲滅、1 守護
VS=int(os.environ.get('VS','0'))   # 多放幾件防彈衣，模擬後面的回合
from playwright.async_api import async_playwright
ALL=len(sys.argv)>1 and sys.argv[1]=='all'; N=int(sys.argv[2 if ALL else 1]) if len(sys.argv)>(2 if ALL else 1) else 60; LV=int(sys.argv[2]) if not ALL and len(sys.argv)>2 else 1; ONLY=sys.argv[3].split(',') if not ALL and len(sys.argv)>3 else None
ONE="""c=>window.__E(`(()=>{const C=${JSON.stringify(c)};readLocal=()=>{};window.__fast=1;const q=okConf({...baseConf(C.map),...C,pk:0,rd:1});CONF=okConf({...q,...GAME.rec(q),mode:C.mode,rd:1,pk:0});newGame();for(let i=0;i<(C.vs||0);i++)for(const L of G.half)spawnLoot('armor',L);G.player.ai=true;G.player={...G.player,i:-1};if(C.k)for(const u of team(C.s)){u.pk={[C.k]:C.lv};u.maxHp+=pkV(u,'hp');u.hp=u.maxHp;pkKit(u)}let t=0;while(G.running&&t<1500){update(.04);t+=.04}return{w:G.win==='d'?.5:G.win===C.s?1:0,t:G.time}})()`)"""
FULL="""c=>window.__E(`(()=>{const C=${JSON.stringify(c)};readLocal=()=>{};window.__fast=1;const q=okConf({...baseConf(C.map),...C,pk:1});CONF=okConf({...q,...GAME.rec(q),mode:C.mode,pk:1,...(C.rd?{rd:C.rd}:{})});newGame();let t=0,g0=null;const W=[],K=[],V=[];const h0=hurt,d0=die;hurt=(o,...a)=>{if(alive(o)&&G.time-(o._l??-99)>5)o._f=G.time;o._l=G.time;return h0(o,...a)};die=(o,...a)=>{(K[G.rd.n]=K[G.rd.n]||[]).push(G.time-(o._f??G.time));return d0(o,...a)};while(G.running&&t<4000){if(G!==g0){V[G.rd.n]=G.items.filter(i=>i.k==='armor').length;if(g0)W.push(g0.rw);g0=G;G.player.ai=true;G.player={...G.player,i:-1}}update(.04);t+=.04}W.push(G.rw);return{w:G.win,t:G.rd.t,W,K,V,end:!G.running,n:Object.values(G.humans[0].pk).reduce((a,b)=>a+b,0),pk:G.humans.map(u=>u.pk),sd:G.humans.map(u=>u.side)}})()`)"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); P=[await b.new_page() for _ in range(2)]
    for g in P: g.on('pageerror',lambda e:print('ERR',str(e)[:200])); await g.goto('file:///home/claude/mini-games/test/war.html')
    async def many(L,js):
      R=[None]*len(L);it=iter(enumerate(L))
      async def wk(g):
        for i,c in it: R[i]=await g.evaluate(js,c)
      await asyncio.gather(*[wk(g) for g in P]); return R
    if ALL:
      for md in(0,1):
        R=await many([{'map':i%3,'mode':md} for i in range(N)],FULL); W=[r['w'] for r in R]; c=collections.Counter(len(r['W']) for r in R); s=sum(1 for r in R for a,b_ in zip(r['W'],r['W'][1:]) if a==b_ and a!='d'); m=sum(1 for r in R for a,b_ in zip(r['W'],r['W'][1:]) if a!='d' and b_!='d')
        kt=collections.defaultdict(list);vt=collections.defaultdict(list)
        for r in R:
          for i,x in enumerate(r['K']): kt[i]+=x or []
          for i,x in enumerate(r['V']):
            if x is not None: vt[i].append(x)
        print('   每回合 中槍到倒下秒數/開場防彈衣',' '.join(f"{i}:{sorted(kt[i])[len(kt[i])//2]:.1f}s({sum(kt[i])/len(kt[i]):.1f})/{sum(vt[i])/len(vt[i]):.1f}" for i in sorted(kt) if kt[i]))
        win=collections.Counter();tot=collections.Counter()
        for r in R:
          for pk,sd in zip(r['pk'],r['sd']):
            for k,n in pk.items(): tot[k]+=n; win[k]+=n*(sd==r['w'])
        print(['殲滅','守護'][md],f"{N} 場：藍勝 {W.count('h')}｜平均 {sum(r['t'] for r in R)/N/60:.1f} 分｜沒打完 {sum(not r['end'] for r in R)}｜選 {sum(r['n'] for r in R)/N:.1f} 次｜回合數 {dict(sorted(c.items()))}"+(f"｜贏的隊下一回合又贏 {s*100//m}%" if m else '')); print('   持有者勝率',' '.join(f"{k}{win[k]*100//tot[k]}%({tot[k]})" for k in sorted(tot,key=lambda k:-win[k]/tot[k])),flush=True)
    else:
      K=ONLY or await P[0].evaluate("window.__E('PKK')")
      for k in K:
        r=await many([{'map':i%3,'mode':MD,'k':k,'lv':LV,'vs':VS,'s':'hg'[i//3%2]} for i in range(N)],ONE); print(k,LV,f"{sum(x['w'] for x in r)/N*100:.0f}%",f"{sum(x['t'] for x in r)/N:.0f} 秒",flush=True)
    await b.close()
asyncio.run(main())
