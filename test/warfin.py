"""殲滅的決戰時刻：開始後全部人曝光、守護不變；有沒有決戰的對戰長度比較。python3 test/warfin.py [場數]"""
import asyncio,sys
from playwright.async_api import async_playwright
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
async def main():
  N=int(sys.argv[1]) if len(sys.argv)>1 else 0
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def page():
      t=await b.new_page();t.on('pageerror',lambda e:print('ERR',str(e)[:300]));await t.goto('file:///home/claude/mini-games/test/war.html');await t.evaluate("()=>{window.requestAnimationFrame=()=>0}");return t
    t=await page();E=lambda t,c:t.evaluate('c=>window.__E(c)',c)
    r=await E(t,"(()=>{const R={};CONF=okConf({...defConf(),map:0,mode:0,rd:1,fin:3});newGame();aiW=u=>{u.dir={x:0,y:0}};const run=s=>{for(let i=0;i<s/.02&&G.running;i++)step(.02)};run(1);G.time=170;G.showT=8;run(1);R.before=G.show.length;G.time=180;run(.1);R.after=G.show.length;R.n=living('h').length+living('g').length;run(7);R.keep=G.show.length;R.txt=finalOn();CONF=okConf({...CONF,fin:0});newGame();G.time=300;run(1);R.off=G.show.length;CONF=okConf({...CONF,mode:1,fin:3,vs:0});newGame();G.time=200;run(1);R.vip=G.show.length;return R})()")
    ok('決戰前不曝光',r['before']==0,r);ok('決戰後所有人持續曝光',r['after']==r['n']==r['keep']);ok('設成關就沒有、守護不受影響',r['off']==0 and r['vip']==0);await t.close()
    t=await page();await t.evaluate("c=>window.__E(c)","(()=>{CONF=okConf({...defConf(),map:0,mode:0,rd:2,fin:3});newGame();aiW=u=>{u.dir={x:0,y:0}};for(let i=0;i<150;i++)step(.02);G.time=179.9;for(let i=0;i<30;i++){step(.02)}document.querySelectorAll('#menu,#lobby').forEach(e=>e.style.display='none');hud();render(performance.now()/1000)})()");await t.set_viewport_size({'width':1180,'height':664});await t.wait_for_timeout(300);await t.evaluate("c=>window.__E(c)","hud();render(performance.now()/1000);0");await t.screenshot(path='test/out/warfin.png');await t.close()
    if N:
      async def run(fin,m,n):
        t=await page();o=[]
        for _ in range(n):o.append(await E(t,"(()=>{const c={...baseConf(%d),map:%d,mode:0,rd:1,fin:%d};CONF=okConf(c);newGame();G.player.ai=true;let t=0;while(G.running&&t<900&&!G.brk){update(.04);t+=.04}return[G.time,G.byTime?1:0]})()"%(m,m,fin)))
        await t.close();return o
      for m in(0,2):
        for fin in(0,3):
          q=sum(await asyncio.gather(*[run(fin,m,N//4) for _ in range(4)]),[]);T=sorted(x[0] for x in q);print(f"地圖{m} 決戰{fin or '關'}：平均 {sum(T)/len(T):.0f} 秒，最長 {T[-1]:.0f}，超過 3 分 {sum(x>180 for x in T)}/{len(T)}，超過 5 分 {sum(x>300 for x in T)}，拖到時間到 {sum(x[1] for x in q)}")
    await b.close()
asyncio.run(main())
