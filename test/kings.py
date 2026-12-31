"""每種殭屍王：待機室選種類、技能效果、兩邊畫面一致，並輸出截圖到 out/"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1500); await H.frames[-1].dispatch_event('#gameTabs button[data-k=zombie]','click'); await H.wait_for_timeout(1200); hf=H.frames[-1]; code=await hf.inner_text('#lobCode')
    await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await G.wait_for_timeout(2000); gf=G.frames[-1]
    h=lambda c:hf.evaluate(E1,c); g=lambda c:gf.evaluate(E1,c); w=G.wait_for_timeout; F="G.humans.find(u=>u.pid&&u.pid!=='host')"
    for k in ('brute','mother','toxic','shade','hunter','hook','web'):
      if k=='brute': await gf.click('#sideSeg button[data-side=g]')
      await gf.click(f'#picks button[data-k={k}]'); await w(300)
      if k=='toxic': await G.screenshot(path='out/k_lobby.png')
      await gf.click('#goBtn'); await w(400); await hf.click('#goBtn'); await w(600)
      # 其他人先停住，直接跳到揭曉
      await h("window.__a||=[aiH,aiZ];aiH=u=>{u.dir={x:0,y:0}};aiZ=aiH;G.time=9.6;0"); await w(1000)
      print(k,'種類 房主/朋友',await h(F+'.kt'),await g('G.player.kt'),'|',(await hf.inner_text('#ban')).replace('\n',' ｜ '),'|',(await gf.inner_text('#ban')).replace('\n',' ｜ '))
      await h("""(()=>{const F="""+F+""",P=G.player;let best=null;for(const c of G.cells){const x=(c%W)*32+16,y=((c/W)|0)*32+16;let n=0;for(let a=0;a<12;a++)if(clearLine(x,y,x+Math.cos(a*.52)*120,y+Math.sin(a*.52)*120,12))n++;if(!best||n>best[0])best=[n,x,y]}
        const O=G.humans.filter(u=>u.ai);O.forEach((u,i)=>{const c=G.cells[(i*37)%G.cells.length];u.x=(c%W)*32+16;u.y=((c/W)|0)*32+16});F.x=best[1];F.y=best[2];F.tp++;F.senseCd=0;P.x=best[1]+78;P.y=best[2]+6;P.sl[0]={k:'shotgun',a:5};SEL=0;P.aim=3.1;
        O[0].x=best[1]-60;O[0].y=best[2]-50;becomeZ(O[0]);O[1].x=best[1]-70;O[1].y=best[2]+50;becomeZ(O[1]);hurtZ(O[1],99,0,0,0,null);hurtZ(O[0],99,0,0,0,null);O[2].x=best[1]+20;O[2].y=best[2]+80})()""")
      await H.mouse.move(300,332); await G.mouse.move(590+200,332+16); await w(2600); hp=await h('G.player.hp'); x=await h('G.player.x'); await h("window.__st=0;window.__iv=setInterval(()=>{if(G&&G.player.stun>0)window.__st=1},20);0"); await G.keyboard.press('q'); await w(260); await G.screenshot(path=f'out/k_{k}0.png'); await w(650)
      print('  技能：冷卻',round(await h(F+'.senseCd'),1),'感應',await h('G.senseT>0'),'屍體剩',await h("G.humans.filter(u=>u.state==='corpse').length"),'房主位移',round(await h('G.player.x')-x),'震倒過',await h('!!window.__st'),'變慢',await h('G.player.slowH>0'),'毒菇 房主/朋友',await h('G.mush.length'),await g('G.mush.length'),'隱身',await g('G.player.hid>0'),'房主看到的清楚度',await h('clearness('+F+',G.player).toFixed(2)'))
      if k=='shade': await h("G.player.x+=0;"+F+".x-=0"); 
      await H.screenshot(path=f'out/k_{k}1.png'); await G.screenshot(path=f'out/k_{k}2.png'); await w(1800); print('  2 秒後血量',hp,'→',await h('G.player.hp'))
      await h("(()=>{const F="+F+",P=G.player;P.x=F.x+46;P.y=F.y;P.inv=0;P.hp=10;P.pois=0;G.mush=[];F.hid=0;F.cdT=0})()"); await w(250); await G.mouse.down(); await w(230); await G.screenshot(path=f'out/k_{k}bite.png'); await G.mouse.up(); await w(250); print('  隔 46 像素咬（以前上限 35）',10,'→',await h('G.player.hp')); await h('G.player.inv=0;G.player.pois=0;G.player.hp=10;0')
      if k=='brute': await G.keyboard.press('Space'); await w(200); print('  飛撲(應該不行)',await h(F+'.lungeT'),'格數',await gf.inner_text('.slots'))
      if k=='toxic':
        await h("(()=>{const F="+F+",P=G.player;G.mush=[{x:P.x,y:P.y,age:2,by:F.i}];F.x+=200;P.pois=0;P.hp=10;P.inv=0})()"); await w(400); print('  踩到毒菇：剩',await h('G.mush.length'),'中毒',await h('G.player.pois.toFixed(1)'),end=' '); L=[]
        for _ in range(5): L.append(await h('G.player.hp')); await w(1000)
        print('每秒血量',L)
        await h("(()=>{const F="+F+",P=G.player;G.mush=[];P.pois=0;P.hp=10;P.inv=0;hurtH(P,F,3)})()"); await w(6200); print('  被咬 3 滴加中毒',10,'→',await h('G.player.hp'))
      if k=='mother':
        S="G.humans.filter(u=>u.min).map(u=>u.state+' '+u.hp+' '+u.t.toFixed(0)).join('、')"
        print('  召喚 房主:',await h(S),'｜朋友:',await g(S),'｜屍體沒有被叫起來',await h("G.humans.filter(u=>u.state==='corpse').length"),'｜上面的殭屍數',(await gf.inner_text('.vs .z')))
        await h("aiZ=window.__a[1];G.player.x=99999;G.humans.filter(u=>u.ai&&u.kind==='h').forEach((u,i)=>{if(i<1){const m=G.humans.find(q=>q.min);u.x=m.x+90;u.y=m.y;u.hp=10;u.inv=0}});0"); await w(1500); await G.screenshot(path='out/k_mother3.png'); print('  召喚的有去咬人：',await h("G.humans.filter(u=>u.min).reduce((a,u)=>a+u.bites,0)"),'口')
        await h("(()=>{const m=G.humans.find(q=>q.min&&q.state==='alive');if(m)hurtZ(m,4,0,0,0,null)})()"); await w(200); print('  打掉一隻後（不能留屍體）',await h(S),'｜屍體',await h("G.humans.filter(u=>u.min&&u.state==='corpse').length"))
        await h("G.humans.forEach(u=>{if(u.min&&u.state==='alive')u.t=.2});0"); await w(700); print('  時間到',await h(S),'｜朋友',await g(S)); await h("aiZ=aiH;0")
        await h(F+".senseCd=0;0"); await w(150); await G.keyboard.press('q'); await w(1500); print('  再叫一次',await h(S))
      if k=='shade':
        await h(F+".hid=0;"+F+".rvl=0;G.player.x="+F+".x+175"); await w(300); print('  5 格外清楚度',await h('clearness('+F+',G.player).toFixed(2)')); await H.screenshot(path='out/k_shade3.png'); await h("hurtZ("+F+",3,0,0,0,null)"); await w(300); print('  被打後',await h('clearness('+F+',G.player).toFixed(2)'))
      await h("aiH=window.__a[0];aiZ=window.__a[1];goHome()"); await w(700)
    # 小殭屍看不到遠處提示、殭屍王看得到
    await gf.click('#goBtn'); await w(400); await hf.click('#goBtn'); await w(600); await h("aiH=u=>{u.dir={x:0,y:0}};aiZ=aiH;noise=()=>{};G.time=9.6;0"); await w(1200)
    cnt="(()=>{let n=0;const o=poly;poly=(m,p,c,...a)=>{if(m===mx&&(c==='#ff3b55'||c==='#8fd05a'||c==='#ff6a4a'||c==='#b6f06a'||typeof a[0]==='string'&&a[0].startsWith('rgba(255,90')))n++;return o(m,p,c,...a)};drawMini();poly=o;return n})()"
    await h("(()=>{const O=G.humans.filter(u=>u.ai);becomeZ(O[0]);G.senseT=30;0})()"); keep="G.senseT=30;G.pings=[{x:900,y:900,age:0,big:1}];0"
    await h(keep); await w(150); print('殭屍王看到的提示數',await g(cnt)); await h(F+'.king=false;0'); await h(keep); await w(150); await h(keep); await w(150); print('變成小殭屍後',await g(cnt)); await G.screenshot(path='out/k_small.png')
    await b.close()
asyncio.run(main())
