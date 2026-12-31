"""終結鏡頭：四款的好結局和擊敗，房主和朋友都先看到特效、再進結算；可以點一下跳過；中途離開不會出錯"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,v,x=''): print('OK ' if v else 'ERR',n,x)
END={'ghost':[('輸',"G.humans.forEach(h=>{h.state='downed';h.downT=9;h.hp=0})"),('贏',"G.exitOpen=true;WIN_ESC=1;G.humans.forEach((h,i)=>{if(i){h.state='dead'}else{h.state='alive'}});G.exits=[{x:G.humans[0].x,y:G.humans[0].y,tx:1,ty:1,dx:0,dy:0}]"),('不足',"G.exitOpen=true;WIN_ESC=5;G.humans.forEach((h,i)=>{h.state=i?'dead':'alive'});G.exits=[{x:G.humans[0].x,y:G.humans[0].y,tx:1,ty:1,dx:0,dy:0}]")],
'zombie':[('輸',"G.kingU=null;G.time=20;G.humans.forEach((h,i)=>{if(i)becomeZ(h)});G.humans[1].king=true;G.humans[1].kt='hunter';G.humans[0].hp=1;wound(G.humans[0])"),('贏',"G.kingU=null;G.time=20;G.escaped=9;G.humans.forEach((h,i)=>{if(i)becomeZ(h)});G.humans[1].king=true;G.humans[1].kt='hunter';G.exitOpen=true;G.exits=[{x:G.humans[0].x,y:G.humans[0].y,tx:1,ty:1,dx:0,dy:0}]"),('不足',"G.kingU=null;G.time=20;WIN_ESC=5;G.humans.forEach((h,i)=>{if(h!==G.player)becomeZ(h)});const Z=G.humans.find(h=>h!==G.player);Z.king=true;Z.kt='hunter';G.exitOpen=true;G.exits=[{x:G.player.x,y:G.player.y,tx:1,ty:1,dx:0,dy:0}]")],
'hide':[('輸',"G.humans.forEach(u=>{if(isH(u))jail(u)})"),('贏',"G.won=MISN;finish(true)")],
'war':[('殲滅',"G.humans.filter(u=>u.side==='g').forEach(u=>{u.inv=0;u.arm=0;hurt(u,999,0,0,0,G.humans.find(q=>q.side==='h'),'rifle')})")]}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    H=await mk('大冰');G=await mk('朋友');await H.click('#btnHost');await H.wait_for_timeout(1500);code=await H.frames[-1].inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await G.wait_for_timeout(1500);w=H.wait_for_timeout
    for k in END:
      if k!='ghost': await H.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await w(1800)
      hf=H.frames[-1];gf=G.frames[-1];h=lambda c:hf.evaluate(E1,c);g=lambda c:gf.evaluate(E1,c)
      if k=='war': await h("setConf({...CONF,rd:1},'rd');0")
      for name,js in END[k]:
        await gf.click('#goBtn');await w(400);await hf.click('#goBtn');await w(1500);await h("aiH=typeof aiH==='function'?u=>{u.dir={x:0,y:0}}:0;0") if False else None
        await h("(()=>{G.time=Math.max(G.time,4);"+js+"})()")
        for _ in range(80):
          if await h('!!G.fin'): break
          await w(50)
        A=await h("G.fin&&G.fin.title+'／'+G.fin.sub");await w(180);await H.screenshot(path=f'out/fin_{k}_{name}0.png');await w(620);B=await g("G.fin&&G.fin.title+'／'+G.fin.sub");await H.screenshot(path=f'out/fin_{k}_{name}1.png');await G.screenshot(path=f'out/fin_{k}_{name}2.png')
        ok(f'{k} {name} 兩邊都有特效',A and A==B,A);ok('  結算還沒出來',not await hf.is_visible('#end') and not await gf.is_visible('#end'))
        if name=='不足': ok('  寫出還差幾人','還差 4 人' in A)
        if k=='zombie' and name=='不足': ok('  自己的結果不同',await h('G.fin&&G.fin.me')=='你逃出去了，但同伴不夠' and await g('G.fin&&G.fin.me')=='')
        if name=='贏': await H.mouse.click(300,300);await w(400);ok('  點一下跳過',await hf.is_visible('#end'));ok('  朋友沒被跳過',await g('!!G.fin') or await gf.is_visible('#end'))
        await w(2300);ok('  之後進結算',await hf.is_visible('#end') and await gf.is_visible('#end') and not await hf.evaluate("document.body.classList.contains('fin')"));await hf.click('#toMenu');await w(900)
    # 特效播到一半房主回待機室
    await gf.click('#goBtn');await w(400);await hf.click('#goBtn');await w(1500);await h("(()=>{"+END['war'][0][1]+"})()");await w(500);await h('goHome()');await w(2600);ok('播到一半回待機室',await hf.is_visible('#goBtn') and not await hf.is_visible('#end') and not await gf.is_visible('#end'));await b.close()
asyncio.run(main())
