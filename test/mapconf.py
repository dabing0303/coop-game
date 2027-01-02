"""每張地圖的預設：換地圖跟著變、手改過的不動、不算「已改」、隨機開場才套用、換遊戲也套用、舊存檔升級"""
import json,asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
KEY={'ghost':'need','zombie':'need','hide':'lim','war':'loot'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for g,k in KEY.items():
      c=await b.new_context();t=await c.new_page();t.on('pageerror',lambda e:print('ERR',str(e)[:300]));await t.goto(f'file:///home/claude/mini-games/test/{g}.html');h=lambda q:t.evaluate(E1,q);await t.evaluate("()=>{window.requestAnimationFrame=()=>0}")
      a=await h(f"CONF=baseConf(0);CONF.{k}");await h("setConf({...CONF,map:2},'map')");d=await h(f"CONF.{k}");ok(g+' 換到遊樂園會變、不算改過',(d>=a if g=='hide' else d>a) and await h("confSame(CONF,baseConf(CONF.map))"),(a,d))
      M="(()=>{openConf('rule');const n=document.querySelectorAll('#confRows .crow.mod').length;$('confM').style.display='none';return n})()"
      n=await h(M);await h(f"setConf({{...CONF,{k}:CONF.{k}-(CF.{k}[4])}},'{k}')");n2=await h(M);await h("CONF=baseConf(2);0");ok(g+' 地圖預設不變色，手改的才變',n==0 and n2==1,(n,n2))
      await h("setConf({...CONF,map:1},'map')");ok(g+' 換回來也變回來',await h(f"CONF.{k}")==a)
      await h(f"setConf({{...CONF,{k}:CONF.{k}-(CF.{k}[4])}},'{k}')");m=await h(f"CONF.{k}");await h("setConf({...CONF,map:2},'map')");ok(g+' 手改過的不動',await h(f"CONF.{k}")==m and not await h("confSame(CONF,baseConf(CONF.map))"),m)
      r=await h(f"(()=>{{CONF=baseConf(-1);const R={{}};for(let i=0;i<40;i++){{const q=matchConf();R[q.map]=q.{k}}}return[R,CONF.map]}})()");ok(g+' 隨機開場才套用',r[0]=={'0':a,'1':a,'2':d} and r[1]==-1,r)
      ok(g+' 開得起來、張數正確',await h("(()=>{CONF=baseConf(2);newGame('h');return[MAPK,G.conf.map,W].join()})()")=='2,2,85')
      await t.evaluate("s=>{localStorage.clear();localStorage.setItem(s+'_conf',JSON.stringify({map:2}))}",await h('META.store'));await t.reload();await h('useMap(null)');ok(g+' 舊存檔也換成新預設',await h(f"CONF.map===2&&CONF.{k}")==d);
      if g in('zombie','hide'):
        old={'zombie':{'total':14,'need':14,'mv':1,'map':0},'hide':{'total':12,'foes':2,'lim':100,'mv':1,'map':0}}[g]
        for nm,q,w in(('存的是舊建議就換新',old,a if g=='zombie' else None),('手動改過的不動',{**old,'auto':0},old.get(k))):
          await t.evaluate("([s,q])=>{localStorage.clear();localStorage.setItem(s+'_conf',JSON.stringify(q))}",[await h('META.store'),q]);await t.reload();r=await h("JSON.stringify([confSame(CONF,baseConf(0)),CONF.%s])"%k);v=json.loads(r);ok(g+' '+nm,v[0] if '新' in nm else (not v[0]),r)
      await c.close()
    await b.close()
asyncio.run(main())
