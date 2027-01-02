import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1500); await H.frames[-1].dispatch_event('#gameTabs button[data-k=zombie]','click'); await H.wait_for_timeout(1200); hf=H.frames[-1]; code=await hf.inner_text('#lobCode')
    await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await G.wait_for_timeout(2500); gf=G.frames[-1]
    h=lambda c:hf.evaluate(E1,c); g=lambda c:gf.evaluate(E1,c); w=G.wait_for_timeout
    print('title',await gf.inner_text('#gameBtn')); await gf.click('.pk2 >> nth=4'); await hf.click('#lobList button[data-ai]'); await w(300); print('guest sees',await g('JSON.stringify(KINGS)')); await gf.click('#sideSeg button[data-side=g]'); await w(300); print('want',await h('pool().length'),await hf.inner_text('.lgrp.g .lnone')); await H.screenshot(path='out/n0.png'); await G.screenshot(path='out/n0b.png'); await hf.click('.lrow:has-text("朋友") button'); await w(300); print('host cleared',await h('pool()'));await hf.click('.lgrp button[data-n="2"]'); await w(300); print('2 kings',await g('[CONF.need,CONF.win]')); await hf.click('.lgrp button[data-n="1"]'); await w(200); print('1 king',await g('[CONF.need,CONF.win]')); await gf.click('#goBtn'); await w(400); await G.screenshot(path='out/n1.png'); await hf.click('#goBtn'); await w(4500); print('before',await g('G.humans.filter(u=>u.kind==="z").length'),await g('noName()')); await G.screenshot(path='out/na.png'); await w(6300); print('after',await g('G.humans.filter(u=>u.king).length'),await g('G.humans.filter(u=>u.kind==="z").length')); await G.screenshot(path='out/nb.png')
    F="G.humans.find(u=>u.pid&&u.pid!=='host')"
    print('kinds',await h(F+'.kind+'+F+'.cls'),await g('G.player.kind+G.player.cls+G.items.length'))
    # 其他 AI 全部移走停住，找一塊空地
    await h("""(()=>{const F="""+F+""",P=G.player;let best=null;for(const c of G.cells){const x=(c%W)*32+16,y=((c/W)|0)*32+16;let n=0;for(let a=0;a<12;a++)if(clearLine(x,y,x+Math.cos(a*.52)*120,y+Math.sin(a*.52)*120,12))n++;if(!best||n>best[0])best=[n,x,y]}window.BB=best;
      const far=G.cells.slice().sort((a,b)=>Math.hypot((b%W)*32-best[1],((b/W)|0)*32-best[2])-Math.hypot((a%W)*32-best[1],((a/W)|0)*32-best[2]));aiH=(u)=>{u.dir={x:0,y:0}};aiZ=aiH;let i=0;for(const u of G.humans)if(u.ai){const c=far[i*2];i++;u.x=(c%W)*32+16;u.y=((c/W)|0)*32+16;u.path=[]}
      G.items=[];F.x=best[1];F.y=best[2];F.tp++;P.x=best[1]-100;P.y=best[2];G.time=30;window.Z=G.humans.filter(u=>u.ai&&!u.king)[0];becomeZ(Z);Z.x=best[1]+90;Z.y=best[2]+4;Z.tp++;G.items.push({k:'pistol',a:10,x:F.x+8,y:F.y+10},{k:'bat',a:0,x:F.x-8,y:F.y+10})})()""")
    await w(400); await G.keyboard.press('e'); await w(250); await G.keyboard.press('e'); await w(400); print('picked',await h(F+".sl.map(s=>s&&s.k)")); await G.mouse.move(590+300,332+12); await w(100)
    print('sel',await h(F+'.sel')); await G.mouse.wheel(0,100); await w(150); print('wheel sel',await h(F+'.sel')); await G.keyboard.press('1'); await w(150); print('key sel',await h(F+'.sel'),await h(F+'.sl[0].k'))
    gi=1+(await h(F+".sl.findIndex(s=>s&&s.k==='pistol')")); await G.keyboard.press(str(gi)); await w(120)
    hp=await h('Z.hp'); await G.mouse.down(); await w(60); await G.mouse.up(); await w(250); print('shot hp',hp,'→',await h('Z.hp'),'ammo',await h(F+f'.sl[{gi-1}].a'),'guest ammo',await g(f'G.player.sl[{gi-1}].a')); await G.mouse.down(); await w(900); await G.mouse.up(); print('Z',await h('Z.state'),await h('Z.hp'),'guest view',await g('G.humans.find(u=>u.state==="corpse")?.name')); await w(200); await G.screenshot(path='out/n2.png')
    await G.keyboard.press('g'); await w(300); print('after drop',await h(F+".sl.map(s=>s&&s.k)"),await h('G.items.map(i=>i.k)'))
    await h("(()=>{const K=G.humans.find(u=>u.king);K.x=Z.x+20;K.y=Z.y-20;K.tp++})()"); await w(2200); print('revived',await h('Z.state+Z.hp')); await w(100); await G.screenshot(path='out/n3.png')
    # 打王：打不死、會暈
    await h("(()=>{const K=G.humans.find(u=>u.king);for(let i=0;i<7;i++)hurtZ(K,3,0,5,0,null)})()"); await w(200); print('king',await h("(()=>{const K=G.humans.find(u=>u.king);return [K.state,K.hp,K.stun>0]})()"))
    # 朋友被咬死 → 變殭屍 → 咬房主
    await h("(()=>{const F="+F+",K=G.humans.find(u=>u.king);K.x=9*32;K.y=9*32;Z.x=300;Z.y=300;for(let i=0;i<4;i++){F.inv=0;hurtH(F,Z,3)}})()"); await w(300); print('bitten',await g('G.player.state'),await gf.inner_text('#hint')); await w(1000); await G.screenshot(path='out/n4.png'); await w(2300); print('now',await g('G.player.kind+G.player.state+G.role'),await h(F+'.kind'))
    await h("(()=>{const F="+F+",P=G.player;P.x=F.x+30;P.y=F.y;P.inv=0;P.hp=10})()"); await w(400); await G.mouse.move(590+200,332); await w(100); await G.mouse.down(); await w(100); await G.mouse.up(); await w(500); print('host hp after guest bite',await h('G.player.hp'))
    await h("(()=>{const F="+F+",P=G.player;P.x=F.x-60;P.y=F.y+60;F.lungeCd=0})()"); await w(300); x0=await h(F+'.x'); await G.keyboard.press('Space'); await w(600); print('lunge dx',round(await h(F+'.x')-x0),'guest/host pos diff',round(abs(await g('G.player.x')-await h(F+'.x')))) ; await G.screenshot(path='out/n5.png')
    # 被打死 → 出局觀戰
    await h("CORPSE_T=2;hurtZ("+F+",99,0,0,0,G.player)"); await w(400); print('corpse',await g('G.player.state'),await gf.inner_text('#hint')); await w(800); await G.screenshot(path='out/corpse.png'); await w(1500); print('自己復活',await g('G.player.state+G.player.hp'),'房主端',await h(F+'.state'),'位置差',round(abs(await g('G.player.x')-await h(F+'.x')))); await h(F+".state='gone';0"); await w(400); print('gone',await g('G.player.state'),await g('G.spectate'),await gf.inner_text('#hint')); await G.keyboard.press('d'); await w(300); await G.screenshot(path='out/n6.png'); print('spec',(await gf.inner_text('#specWho')).replace('\n',' '))
    # 房主開槍截圖、開門、逃出
    await h("(()=>{const P=G.player;P.inv=9;P.sl[0]={k:'shotgun',a:5};SEL=0;for(const t of G.tasks)t.prog=.999;})()")
    await h("for(const t of G.tasks){t.done=true}G.done=NEED;openExit()"); await w(500); print('exit guest',await g('G.exitOpen&&G.exits.length'))
    await h("(()=>{let i=0;for(const u of G.humans)if(u.kind==='h'&&u!==G.player&&i<4){i++;u.x=G.exits[0].x;u.y=G.exits[0].y}})()"); await w(300); await h("G.player.x=G.exits[1].x;G.player.y=G.exits[1].y;0"); await w(300); print('esc',await h('G.escaped')); await h("for(const u of G.humans)if(u.kind==='h'&&u.state==='alive')u.state='gone';0"); await w(1200); print(await hf.inner_text('#endT'),'|',await gf.inner_text('#endT'),'|',await gf.inner_text('#endS')); await G.screenshot(path='out/n7.png'); await H.screenshot(path='out/n8.png')
    # 第二場：指定朋友當王
    await hf.click('#toMenu'); await w(500); await hf.click('.lrow:has-text("AI") button'); await gf.click('#sideSeg button[data-side=g]'); await w(300); await gf.click('#goBtn'); await w(300); await hf.click('#goBtn'); await w(6000); print('hint',await gf.inner_text('#hint')); await w(12000); print('king guest',await g('G.player.king'),await g('G.player.x|0')); await G.keyboard.press('q'); await w(300); print('sense',await g('G.senseT'),await h(F+'.senseCd>0')); await G.screenshot(path='out/n9.png')
    x0=await g('[G.player.x,G.player.y]'); await G.keyboard.down('a'); await w(500); await G.keyboard.up('a'); await G.keyboard.down('w'); await w(500); await G.keyboard.up('w'); print('moved',x0,await g('[G.player.x,G.player.y]'))
    # 斷線 → AI 接手 → 重連
    await G.reload(); await H.wait_for_timeout(1500); print('after leave king ai',await h('G.humans.find(u=>u.king).ai')); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await w(3500); gf=G.frames[-1]; print('rejoin',await g('G&&G.player.king+" "+G.player.kind'),await h('G.humans.find(u=>u.king).pid!=null'))
    await b.close()
asyncio.run(main())
