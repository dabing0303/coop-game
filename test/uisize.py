"""介面大小：每款在最小／標準／大都不重疊、不超出畫面，設定會記住。截圖 out/uz_*.png"""
import asyncio
from playwright.async_api import async_playwright
bad=[]
CHK="""(()=>{const q=s=>{const e=document.querySelector(s);if(!e||getComputedStyle(e).display==='none')return null;const r=e.getBoundingClientRect();return r.width?{s,l:r.left,t:r.top,r:r.right,b:r.bottom}:null};const L=['#hudL','#hudC','#hudR','#hint','#touch'].map(q).filter(Boolean),o=[];
for(const a of L)if(a.l<-1||a.t<-1||a.r>innerWidth+1||a.b>innerHeight+1)o.push(a.s+' 超出');for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if((a.s+b.s).includes('touch')&&(a.s+b.s).includes('hint'))continue;if(a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1)o.push(a.s+'×'+b.s)}return[o,Math.round(L.reduce((n,a)=>n+(a.s==='#touch'?0:(a.r-a.l)*(a.b-a.t)),0)/innerWidth/innerHeight*1000)/10]})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for dev,kw in(('pc',dict(viewport={'width':1180,'height':664})),('big',dict(viewport={'width':1920,'height':970})),('ph',dict(viewport={'width':780,'height':350},is_mobile=True,has_touch=True,device_scale_factor=2))):
      c=await b.new_context(**kw)
      for k in('ghost','zombie','hide','war','escort'):
        g=await c.new_page(); g.on('pageerror',lambda e:(print(k,'ERR',str(e)[:200]),bad.append(k))); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); await g.evaluate('c=>window.__E(c)',"newGame();G.time=20;G.player.inv=999;readLocal=()=>G.player.in||(G.player.in=blankIn());0"); out=[]
        for v in('xs','s','m','l')[:3 if dev=='ph' else 4]:
          await g.evaluate("v=>document.querySelector(`#gh_ui [data-v=${v}]`).click()",v); await g.wait_for_timeout(350); await g.evaluate('c=>window.__E(c)',"setHint('按住 '+kh('"+('act' if k=='hide' else 'pick' if k=='war' else 'task')+"')+' 測試提示')"); o,pc=await g.evaluate(CHK); out.append(f'{v} {pc}%'+(' ✗'+','.join(o) if o else ''))
          if o: bad.append(f'{dev} {k} {v}')
          await g.screenshot(path=f'out/uz_{dev}_{k}_{v}.png')
        print(dev,k,' | '.join(out))
        if k=='escort':
          await g.evaluate("document.querySelector('#gh_ui [data-v=s]').click()"); await g.reload(); r=await g.evaluate("document.body.classList.contains('cpt')"); print('   重開還記得',r); await g.evaluate('c=>window.__E(c)',"newGame();openSet();0"); await g.wait_for_timeout(300); await g.screenshot(path=f'out/uz_set_{dev}.png')
          if not r: bad.append('沒記住')
        await g.close()
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad))
asyncio.run(main())
import sys;sys.exit(1 if bad else 0)
