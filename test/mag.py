"""換彈：步槍、機槍、手槍的彈匣；自動換、R 先換、切格子中斷、丟掉、電腦會換、連線看得到。三款有槍的遊戲"""
import asyncio,sys
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in('war','zombie','escort'):
      g=await b.new_page(viewport={'width':1180,'height':664}); g.on('pageerror',lambda e:(print(k,'ERR',str(e)[:300]),bad.append('錯誤'))); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); E=lambda s:g.evaluate('c=>window.__E(c)',s); print('==',k)
      await E("newGame();G.time=20;G.items=[];"+("G.kingU=null;" if k=='zombie' else '')+"G.running=true;window.U=G.player;U.inv=999;window.go=s=>{for(let t=0;t<s-1e-6;t+=.02){for(const q of['cdT','rlT'])if(U[q]>0)U[q]=Math.max(0,U[q]-.02);rlTick(U)}};window.use=n=>{let k=0;for(let i=0;i<n;i++){U.cdT=0;const a=U.sl[U.sel].a;fire(U,true);if(U.sl[U.sel].a<a)k++}return k};G.paused=true;update=()=>{};0")
      await E("U.sl=[{k:'pistol',a:12},{k:'rifle',a:75},null,null];U.sel=1;U.rlT=0;U.rl0=false;0")
      ok('步槍 30 發就停',await E('use(40)')==30,await E("ammoTag(U,U.sl[1])")); ok('自動開始換彈',await E('U.rlT')>1.5); await E('go(1.9)'); ok('換好是滿的',await E("ammoTag(U,U.sl[1])")=='30 / 15',await E("ammoTag(U,U.sl[1])"))
      await E('use(10);reload(U);go(1.9)'); ok('R 先換',await E("ammoTag(U,U.sl[1])")=='30 / 5')
      await E('use(30);go(1.9)'); ok('最後不滿一匣',await E("ammoTag(U,U.sl[1])")=='5 / 0'); ok('打完 75 發',await E('use(20)')==5 and await E('U.sl[1].a')==0)
      await E("U.sl[1]={k:'rifle',a:60};use(30);go(.8);U.sel=0;go(2);0"); ok('切到別格會中斷',await E("magNow(U,U.sl[1])")==0 and await E('U.rlT')==0); await E("U.sel=1;fire(U,true);0"); ok('切回來再按就重新換',await E('U.rlT')>1.5); await E("dropSlot(U,1);go(.1);0"); ok('換到一半丟掉不會出錯',await E('U.rlT')==0)
      await E("U.sel=0;U.rlT=0;U.rl0=false;U.sl[0]={k:'pistol',a:"+('20' if k=='zombie' else '12')+"};0"); ok('手槍 12 發換一次',await E('use(15)')==12 and await E('U.rlT')>1.2); await E('go(1.6)'); ok('手槍換好',await E("ammoTag(U,U.sl[0])")==('8 / 0' if k=='zombie' else '12 / ∞'),await E("ammoTag(U,U.sl[0])"))
      await E("U.sl[2]={k:'shotgun',a:6};U.sel=2;0"); ok('霰彈槍不用換彈',await E('use(9)')==6 and await E('U.rlT')==0)
      await E("U.sl=[{k:'pistol',a:12},{k:'rifle',a:60,m:0},null,null];U.sel=0;U.rlT=0;U.rl0=false;U.useT=0;0"); ok('電腦：貼近了改拿手槍',await E('bestGun(U,3*T)')==0); ok('電腦：還遠就先換彈',await E('bestGun(U,6*T)')==1); ok('電腦：換到一半不會亂切',await E('(U.sel=1,reload(U),bestGun(U,3.5*T)===1&&bestGun(U,2*T)===0)')); await E('U.sel=0;U.rlT=0;U.rl0=false;0'); ok('電腦有空會先換好',await E('aiReload(U)&&U.sel===1&&U.rlT>0'))
      ok('連線傳得過去',await E("JSON.stringify(slRead(JSON.parse(JSON.stringify(slPack({k:'rifle',a:60,m:7})))))")=='{"k":"rifle","a":60,"m":7}')
      if k=='escort': await E("U.sl[1]={k:'mg',a:120};U.sel=1;U.rlT=0;U.rl0=false;0"); ok('機槍 60 發',await E('use(70)')==60 and await E('U.rlT')>2.4)
      if k=='war': await E("U.pk={mag:1,fast:2};U.sl[1]={k:'rifle',a:90};U.sel=1;U.rlT=0;U.rl0=false;0"); ok('大彈匣 45 發、快手換得快',await E('use(50)')==45 and abs(await E('U.rlT')-.72)<.02,await E('U.rlT'))
      await g.close()
      g=await b.new_page(viewport={'width':1180,'height':664}); await g.goto(f'file:///home/claude/mini-games/test/{k}.html'); E=lambda s:g.evaluate('c=>window.__E(c)',s); await E("newGame();G.time=20;G.items=[];"+("G.kingU=null;" if k=='zombie' else '')+"for(const u of[...G.humans,...(G.ghosts||[])])if(u!==G.player)u.think=1e9;G.player.inv=99;G.player.sl=[{k:'pistol',a:12},{k:'rifle',a:75,m:9},null,null];SEL=1;0"); await g.wait_for_timeout(300); t0=await g.inner_text('.slot.cur'); await g.keyboard.press('r'); await g.wait_for_timeout(500); r=await E('G.player.rlT'); await g.screenshot(path=f'out/mag_{k}.png'); await g.wait_for_timeout(1700); t1=await g.inner_text('.slot.cur'); ok('按 R：畫面上的數字',('9 / 66' in t0) and r>0 and ('30 / 45' in t1),f'{t0!r} {t1!r}'); await g.close()
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
