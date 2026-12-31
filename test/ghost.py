import asyncio,re
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友')
    await H.screenshot(path='out/a0.png'); await H.click('#btnHost'); await H.wait_for_timeout(1500)
    hf=H.frames[1]; code=(await hf.inner_text('#lobCode')).split()[-1]; print('code',code)
    await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await G.wait_for_timeout(2500); gf=G.frames[1]
    print('lobby:',(await gf.inner_text('#lobList')).replace('\n',' '),'|',await hf.inner_text('#goBtn'),'|',await gf.inner_text('#goBtn'))
    await gf.click('#sideSeg [data-side=g]'); await G.wait_for_timeout(300); await gf.click('.pk2[data-k=butcher]'); await G.wait_for_timeout(300); await G.screenshot(path='out/a1.png'); await gf.click('#goBtn'); await H.wait_for_timeout(400); await H.screenshot(path='out/a2.png')
    print('host go:',await hf.inner_text('#goBtn')); await hf.click('#goBtn'); await H.wait_for_timeout(1500)
    Q="__G().ghosts.find(g=>g.pid&&g.pid!=='host')"
    print('guest role',await gf.evaluate("__G().role+' '+__G().player.cls+' '+__G().player.name+' diff '+__G().diff"),'host sees',await hf.evaluate(f'{Q}.name+" "+{Q}.cls+" ai="+{Q}.ai'),'same map',await hf.evaluate('__G().tasks.map(t=>t.tx+t.ty*99).join()')==await gf.evaluate('__G().tasks.map(t=>t.tx+t.ty*99).join()'))
    await G.wait_for_timeout(2200)
    HS="(()=>{const d=mapCv.getContext('2d').getImageData(0,0,mapCv.width,mapCv.height).data;let h=0;for(let i=0;i<d.length;i+=7)h=Math.imul(h^d[i],16777619);return h+' '+theme.join()})()"
    x=await hf.evaluate('c=>__E(c)',HS); y=await gf.evaluate('c=>__E(c)',HS); print('SCENE same',x==y,x[:60])
    await H.wait_for_timeout(5000)      # 等鬼甦醒
    a=await hf.evaluate(f'[{Q}.x,{Q}.y]'); await G.mouse.click(300,300)
    for k in ('a','w'): await G.keyboard.down(k); await G.wait_for_timeout(700); await G.keyboard.up(k)
    await G.wait_for_timeout(250); c=await hf.evaluate(f'[{Q}.x,{Q}.y]'); d=await gf.evaluate('[__G().player.x,__G().player.y]'); print('ghost moved',round(abs(c[0]-a[0])+abs(c[1]-a[1])),'desync',round(abs(c[0]-d[0])+abs(c[1]-d[1]),1))
    # host human moves, guest sees
    h0=await gf.evaluate('__G().humans[0].x'); await H.mouse.click(300,300); await H.keyboard.down('d'); await H.wait_for_timeout(600); await H.keyboard.up('d'); await H.wait_for_timeout(300); print('host moved, seen by guest',round(await gf.evaluate('__G().humans[0].x')-h0),'err',round(abs(await gf.evaluate('__G().humans[0].x')-await hf.evaluate('__G().humans[0].x')),1))
    # guest ghost teleported next to host player: attack
    await hf.evaluate(f"(()=>{{const g={Q},h=__G().humans[0];h.hp=h.maxHp=20;const x=h.x,y=h.y;g.x=x+30;g.y=y;g.tp++}})()"); await G.wait_for_timeout(700)
    print('host hp',await hf.evaluate('__G().humans[0].hp'),'drain',await hf.evaluate(f'{Q}.drain'),'guest sees drain',await gf.evaluate('__G().player.drain'),'pos adopt',round(await gf.evaluate('__G().player.x')-await hf.evaluate(f'{Q}.x'),1))
    await hf.evaluate(f"{Q}.drain=26;{Q}.stun=0;{Q}.dashCd=0"); await G.wait_for_timeout(200); await G.keyboard.press('q'); await G.keyboard.press('r'); await G.keyboard.press('Space'); await G.wait_for_timeout(250); await G.screenshot(path='out/a3.png'); await H.screenshot(path='out/a4.png')
    print('skills used cd',await hf.evaluate(f'[{Q}.senseCd>0,{Q}.howlCd>0,{Q}.dashCd>0]'))
    print('ghost log guest:',(await gf.inner_text('#log')).replace('\n',' / '))
    await hf.evaluate("(()=>{const G=__G();for(const t of G.tasks.slice(0,15)){t.prog=1;t.done=true}G.done=15;G.tasks[15].prog=.999;const h=G.humans[5];h.x=G.tasks[15].x;h.y=G.tasks[15].y;h.taskIdx=15;h.flee=0;h.think=0;for(const g of G.ghosts){g.stun=9}})()"); await gf.wait_for_function('__G().exits&&__G().exits.length',timeout=9000); print('exit open host/guest',await hf.evaluate('__G().exitOpen'),await gf.evaluate('__G().exitOpen+" "+JSON.stringify(__G().exits)?.length'),'guest grid door',await gf.evaluate("__G().exits.length"))
    print('fps',await G.evaluate("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})"))
    # end
    await hf.evaluate("(()=>{for(const h of __G().humans){if(h.state==='alive'||h.state==='downed'){h.state='escaped';__G().escaped++}}})()"); await H.wait_for_timeout(3400); print('end:',await hf.inner_text('#endT'),'|',await gf.inner_text('#endT'),(await gf.inner_text('#endS')),'| guest wait',await gf.is_visible('#endWait'))
    await G.screenshot(path='out/a5.png')
    await hf.click('#toMenu'); await H.wait_for_timeout(500); print('back to lobby',await hf.is_visible('#menu'),await gf.is_visible('#menu'),await gf.inner_text('#goBtn'))
    # second match: both human
    await gf.click('#sideSeg [data-side=h]'); await G.wait_for_timeout(200); await gf.click('.pk2[data-k=mage]'); await G.wait_for_timeout(200); await gf.click('#goBtn'); await H.wait_for_timeout(300); await hf.click('#pwBtn'); await hf.click('.pseg button[data-side=g] >> nth=3'); await hf.click('#confClose'); await H.wait_for_timeout(200); await hf.click('#goBtn'); await H.wait_for_timeout(4500)
    P="__G().humans.find(h=>h.pid&&h.pid!=='host')"
    print('2nd: guest',await gf.evaluate("__G().role+' '+__G().player.cls+' diff '+__G().diff"),'gB',await hf.evaluate('__G().conf.g_sp'))
    a=await hf.evaluate(f'[{P}.x,{P}.y]'); await hf.evaluate(f'{P}.skillCd=0'); await G.wait_for_timeout(200); await G.mouse.click(590,200); await G.keyboard.press('Shift'); await G.wait_for_timeout(600); c=await hf.evaluate(f'[{P}.x,{P}.y]'); d=await gf.evaluate('[__G().player.x,__G().player.y]'); print('blink dist tiles',round(((c[0]-a[0])**2+(c[1]-a[1])**2)**.5/32,1),'desync',round(abs(c[0]-d[0])+abs(c[1]-d[1]),1))
    await hf.evaluate(f"(()=>{{const G=__G(),h={P},t=G.tasks[0];h.x=t.x;h.y=t.y+4;h.tp++;h.inv=9}})()"); await G.wait_for_timeout(400); await G.keyboard.down('e'); await G.wait_for_timeout(1800); await G.screenshot(path='out/a6.png'); print('task prog',await hf.evaluate('__G().tasks[0].prog.toFixed(3)'),'guest',await gf.evaluate('__G().tasks[0].prog'),'hint',await gf.inner_text('#hint')); await G.keyboard.up('e')
    await G.close(); await H.wait_for_timeout(13000); print('after leave ai=',await hf.evaluate("__G().humans.filter(h=>!h.ai).length"),(await hf.evaluate("__G().running")))
    await b.close()
asyncio.run(main())
