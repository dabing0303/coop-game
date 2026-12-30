"""躲鬼任務連線測試：躲櫃子、被抓、救人、六種任務、道具、增減鬼、斷線重連、結算"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1500); f=lambda P:P.frames[-1]; w=H.wait_for_timeout; h=lambda c:f(H).evaluate(E1,c); g=lambda c:f(G).evaluate(E1,c)
    await f(H).dispatch_event('#gameTabs button[data-k=hide]','click'); await w(1200); code=await f(H).inner_text('#lobCode'); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(2500)
    await H.screenshot(path='out/h0.png'); await f(H).click('#confBtn'); await w(200); await H.screenshot(path='out/h1.png'); await f(H).click('#confClose'); await f(G).click('#goBtn'); await w(400); await f(H).click('#goBtn'); await w(3500)
    F="G.humans.find(u=>u.pid&&u.pid!=='host')"; await H.screenshot(path='out/h2.png'); print('開場',await h('G.humans.length'),await g('G.humans.length'),'櫃子',await g('CLO.length'))
    # 停住全部 AI，方便一步步測
    await h("aiH=u=>{u.dir={x:0,y:0};u.working=false};aiG=g=>{g.dir={x:0,y:0}};for(const g of foes()){g.x=JAIL.x-9*T>40?JAIL.x-9*T:JAIL.x+9*T;g.tp++}0")
    await h("(()=>{const F="+F+",c=CLO[0];F.x=c.x;F.y=c.y;F.tp++})()"); await w(500); print('提示',await f(G).inner_text('#hint')); await G.keyboard.press('e'); await w(500); print('躲進去',await h(F+'.hide'),await g('G.player.hide'),await f(G).inner_text('#hint')); await G.screenshot(path='out/h3.png'); await G.keyboard.press('e'); await w(500); print('出來',await g('G.player.hide'),'位置差',round(abs(await g('G.player.x')-await h(F+'.x'))))
    await h("(()=>{const F="+F+",g=foes()[0];g.x=F.x+20;g.y=F.y;g.tp++})()"); await w(500); print('被抓',await g('G.player.state')); await G.screenshot(path='out/h4.png'); await w(1700); print('牢房',await g('G.player.state'),await f(G).inner_text('#hint')); x0=await g('G.player.x'); await G.keyboard.down('a'); await w(1500); await G.keyboard.up('a'); await w(200); print('牢房裡走動',round(await g('G.player.x')-x0),'出得去嗎',await h(F+'.x>JAIL.x0*T')); await G.screenshot(path='out/h5.png')
    await h("jail(G.humans.find(u=>u.ai&&isH(u)));0"); await h("(()=>{const P=G.player;P.x=JAIL.lx;P.y=JAIL.ly+6;for(const g of foes()){g.x=T*3;g.y=T*3;g.tp++}})()"); await H.keyboard.down('e'); await w(1500); await H.screenshot(path='out/h6.png'); await w(3200); await H.keyboard.up('e'); print('牢裡還剩',await h("G.humans.filter(u=>u.state==='jail').length"),await f(H).inner_text('#hint')); await h("for(const u of G.humans)if(u.state==='jail')u.state='alive';0"); print('救出',await g('G.player.state'),'無敵',await g('G.player.inv'))
    for k in('lever','crate','piece','evac','coffin','charm'):
      won=await h('G.won'); await h("G.mis=null;G.bag=['"+k+"'];G.restT=0;G.won=0;G.lost=0;0"); await w(500); ob='charm' if k=='charm' else k
      if k=='evac': await h("(()=>{const z=G.mis.zone,F="+F+",c=G.cells.map(cellXY).filter(p=>inZone(p,z))[9];F.x=c.x;F.y=c.y;F.tp++;for(const u of G.humans)if(u!==F&&isH(u)){const q=G.cells.map(cellXY).filter(p=>!inZone(p,z))[u.i*7];u.x=q.x;u.y=q.y;u.tp++}G.mis.left=3})()")
      else: await h("(()=>{const m=G.mis,F="+F+",o=m.k==='charm'?G.items.find(i=>i.k==='charm'):m.obj[0];F.item='';F.x=o.x+(m.k==='charm'?0:26);F.y=o.y;if(!walk(tile(F.x),tile(F.y)))F.x=o.x-24;F.tp++})()")
      await w(1200); await G.screenshot(path=f'out/m_{k}.png'); print(k,'｜',(await f(G).inner_text('#hudC')).replace('\n',' ')[:60],'｜',await f(G).inner_text('#hint'))
      if k=='evac': await w(2500); print('  沒離開',await g('G.player.state'),'結果',await h('JSON.stringify(G.last)')); await h("(()=>{const F="+F+";F.state='alive';F.x=G.player.x;F.y=G.player.y;F.tp++})()")
      if k=='lever': await G.keyboard.down('e'); await w(400); await h("G.mis.obj[1].p=G.mis.obj[2].p=4;0"); await w(400); await G.keyboard.up('e'); print('  完成',await g('G.won'))
      if k=='crate':
        await G.keyboard.press('e'); await w(500); print('  搬起',await g('G.player.carry')); await G.screenshot(path='out/m_crate2.png'); await h("(()=>{const F="+F+",m=G.mis;m.obj[1].st=m.obj[2].st=2;F.x=m.goal.x+30;F.y=m.goal.y;F.tp++})()"); await w(500); print('  完成',await g('G.won'))
      if k=='piece': await h("(()=>{const F="+F+",o=G.mis.obj[0];F.x=o.x;F.y=o.y;F.tp++})()"); await w(500); print('  撿到',await g('G.player.pc')); await h("(()=>{const F="+F+";F.x=G.mis.goal.x+50;F.y=G.mis.goal.y;F.tp++})()"); await w(400); await G.screenshot(path='out/m_piece2.png')
      if k=='coffin': n0=await h('foes().length'); await h('G.mis.left=.05;0'); await w(700); print('  失敗後鬼',n0,'→',await h('foes().length'),'朋友端',await g('foes().length'))
      if k=='charm':
        print('  撿到',await g('G.player.item')); n0=await h('foes().length'); await h("(()=>{const F="+F+",g=foes()[0];const a=[0,1.57,3.14,4.71].find(a=>clearLine(F.x,F.y,F.x+Math.cos(a)*90,F.y+Math.sin(a)*90,12))??0;window.AA=a;g.x=F.x+Math.cos(a)*85;g.y=F.y+Math.sin(a)*85;g.pauseT=5;g.tp++})()"); a=await h('AA'); import math; await G.mouse.move(590+200*math.cos(a),332+200*math.sin(a)); await w(400); await G.screenshot(path='out/m_charm2.png'); await G.keyboard.press('Space'); await w(1900); print('  封住後鬼',n0,'→',await h('foes().length'),'朋友端',await g('foes().length'),await h('JSON.stringify(G.last)'))
    await h("(()=>{const F="+F+";F.item='smoke';G.mis=null;G.restT=99})()"); await w(300); await G.keyboard.press('Space'); await w(500); print('煙霧',await g('G.smk.length')); await G.screenshot(path='out/h7.png')
    await G.reload(); await w(1500); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(3500); print('重連',await g('G&&G.running+" "+G.player.state+" "+G.humans.length'),await h('G.humans.length'))
    await h('G.won=MISN-1;G.mis=null;G.restT=0;0'); await w(300); await h('endMis(true)'); await w(3200); print('結算',await f(H).inner_text('#endT'),'|',await f(G).inner_text('#endT')); await G.screenshot(path='out/h8.png'); await f(H).click('#toMenu'); await w(600); print('回待機室',await f(G).is_visible('#menu'))
    await b.close()
asyncio.run(main())
