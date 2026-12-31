"""遊樂園地圖：產生 200 張檢查走得通；四款都能選、朋友看到同一張、兩邊畫面正常；隨機會抽到兩種。輸出截圖到 out/"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,v,x=''): print('OK ' if v else 'ERR',n,x)
GEN="""(()=>{CONF=okConf({...defConf(),map:2});applyConf(CONF);let bad=0,cen=0,few=0,ex=999,dead=0,ms=0,sp=0,car=0,pr=0,kinds={},op=0;const want=NTASK+N_BIG;
for(let k=0;k<200;k++){const t=performance.now(),g=genMap();ms=Math.max(ms,performance.now()-t);gridVer++;const d=bfsRaw(rooms[0].cy*W+rooms[0].cx);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(grid[y][x]===0){op++;if(OB[y][x]!==' ')bad+=1000;if(d[y*W+x]<0)bad++;if(!rooms.some(r=>r.cx===x&&r.cy===y)&&D4.filter(([a,b])=>grid[y+b][x+a]===0).length<1)dead++}else if(OB[y][x]===' ')bad+=1000;
for(const r of rooms)if(grid[r.cy][r.cx]!==0)cen++;if(g.tasks.length<want)few++;if(OB.flat().filter(k=>k==='O').length!==1)car++;if(PROOM==null)pr++;for(const c of'EVDNhYSOZGMR')if(OB.flat().includes(c))kinds[c]=(kinds[c]||0)+1;ex=Math.min(ex,g.exitCands.length);for(const i of[0,1,RX,RX+1])if(new Set(rooms[i].spawns.map(p=>p.x+','+p.y)).size<4)sp++}return{bad,cen,few,car,pr,ex,dead,ms:Math.round(ms),sp,open:Math.round(op/200),kinds}})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name',n);return g
    t=await b.new_page();await t.goto('file:///home/claude/mini-games/test/ghost.html');await t.evaluate("()=>{window.requestAnimationFrame=()=>0}");r=await t.evaluate(E1,GEN);ok('200 張遊樂園',all(r[k]==0 for k in('bad','cen','few','car','pr','dead','sp')) and r['ex']>=5 and r['kinds']['E']==200,r);await t.close()
    H=await mk('大冰');G=await mk('朋友');await H.click('#btnHost');await H.wait_for_timeout(1500);code=await H.frames[-1].inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await G.wait_for_timeout(1800)
    for k in('ghost','zombie','hide','war'):
      if k!='ghost': await H.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await H.wait_for_timeout(1800)
      hf=H.frames[-1];gf=G.frames[-1];h=lambda c:hf.evaluate(E1,c);g=lambda c:gf.evaluate(E1,c)
      await hf.click('#mapBtn');await hf.click('#mapList button[data-v="2"]');await H.wait_for_timeout(300);ok(k+' 選好就關閉',not await hf.is_visible('#mapM'));await hf.click('#mapBtn');await H.wait_for_timeout(500)
      if k=='ghost': await H.screenshot(path='out/pk_pick.png')
      await H.keyboard.press('Escape');ok(k+' Esc 關掉選單',not await hf.is_visible('#mapM'));await gf.click('#mapBtn');await G.wait_for_timeout(500);ok(k+' 朋友看到選遊樂園、不能改',await gf.inner_text('#mapBtn')=='廢棄遊樂園' and await gf.evaluate("[...document.querySelectorAll('#mapList button')].map(b=>b.dataset.v+b.disabled).join()")=='-1true,0true,1true,2false');await gf.click('#mapClose')
      ok(k+' 選地圖不算改過設定','已改' not in await hf.inner_text('#confBtn'))
      if k=='ghost': await H.screenshot(path='out/pk_lobby.png')
      await gf.click('#goBtn');await H.wait_for_timeout(400);await hf.click('#goBtn');await H.wait_for_timeout(4200)
      s="JSON.stringify([MAPK,grid.map(r=>r.join('')),FL,OB])";ok(k+' 兩邊同一張',await h(s)==await g(s) and await g('MAPK')==2);ok(k+' 比賽有在跑',await h('G.running') and await g('G.time>1'))
      await H.screenshot(path=f'out/pk_{k}.png');await G.screenshot(path=f'out/pk_{k}2.png');await h('goHome()');await H.wait_for_timeout(700)
    f=H.frames[-1];ok('隨機三種都會出現',await f.evaluate(E1,"(()=>{const s=new Set(),c=CONF;CONF={...c,map:-1};for(let i=0;i<30;i++){genMap();s.add(MAPK)}CONF=c;return s.size})()")==3)
    await b.close()
asyncio.run(main())
