"""躲鬼任務：全 AI 跑，看勝率和每種任務的成功率。python3 test/hideai.py 場數 '{conf}'"""
import asyncio,sys,json
from collections import defaultdict
from playwright.async_api import async_playwright
JS="""c=>window.__E(`(()=>{CONF=okConf({...defConf(),...${c}});readLocal=()=>{};newGame();G.player.ai=true;const S={m:[],grab:0,hides:0,resc:0,found:0};let t=0,k='',w=0,l=0,ph={},ps={};
while(G.running&&t<1200){update(.04);t+=.04;if(G.won>w||G.lost>l){S.m.push([G.last.k,G.last.ok]);w=G.won;l=G.lost}for(const u of G.humans){if(u.kind==='g')continue;if(u.hide>=0&&!(ph[u.i]>=0))S.hides++;if(u.state==='caught'&&ps[u.i]!=='caught'){S.grab++;if(ph[u.i]>=0)S.found++}if(u.state==='alive'&&ps[u.i]==='jail')S.resc++;ph[u.i]=u.hide;ps[u.i]=u.state}}
S.win=G.win;S.t=G.time;S.end=!G.running;S.foe=G.humans.filter(u=>u.kind==='g').length;S.jail=G.humans.filter(u=>u.state==='jail').length;return S})()`)"""
async def main():
  N=int(sys.argv[1]) if len(sys.argv)>1 else 40; conf=sys.argv[2] if len(sys.argv)>2 else '{}'; json.loads(conf)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/hide.html'); await g.evaluate("()=>{window.requestAnimationFrame=()=>0}"); return [await g.evaluate(JS,conf) for _ in range(n)],err
    r=await asyncio.gather(*[run(N//4) for _ in range(4)]); R=[x for a,_ in r for x in a]; s=lambda k:sum(x[k] for x in R)/len(R); M=defaultdict(list)
    for x in R:
      for k,ok in x['m']: M[k].append(ok)
    print(f"{conf} 共 {len(R)} 場：人類勝 {s('win')*100:.0f}%，平均 {s('t'):.0f} 秒，正常結束 {s('end')*100:.0f}%，每場被抓 {s('grab'):.1f}、救出 {s('resc'):.1f}、躲櫃子 {s('hides'):.1f}（被從櫃子抓到 {s('found'):.1f}）、最後鬼 {s('foe'):.1f} 隻")
    print('  任務成功率',{k:f"{sum(v)/len(v)*100:.0f}% ({len(v)})" for k,v in sorted(M.items())},'錯誤',[e for _,e in r if e][:2]); await b.close()
asyncio.run(main())
