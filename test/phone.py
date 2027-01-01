"""手機加入電腦開的房間：加入、準備、走路、分頁被收掉後自動接回、切到背景再回來。截圖 out/ph_*.png"""
import asyncio,os
from playwright.async_api import async_playwright
E1='c=>window.__E(c)';bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns']); U='file:///home/claude/mini-games/test/test.html'
    h=await b.new_context(viewport={'width':1180,'height':664}); H=await h.new_page(); await H.goto(U); ok('電腦首頁沒有手機提示',not await H.is_visible('#touchTip')); await H.fill('#name','大冰'); await H.evaluate("localStorage.setItem('mini-game','war')"); await H.reload(); await H.fill('#name','大冰'); await H.click('#btnHost'); await H.wait_for_timeout(1500); hf=H.frames[-1]; code=await hf.inner_text('#lobCode')
    m=await b.new_context(viewport={'width':780,'height':340},device_scale_factor=2,is_mobile=True,has_touch=True); G=await m.new_page(); G.on('pageerror',lambda e:(print('ERR',str(e)[:300]),bad.append('錯誤'))); await G.goto(U); ok('手機首頁有提示',await G.is_visible('#touchTip')); await G.fill('#name','手機'); await G.fill('#code',code); await G.tap('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await G.wait_for_timeout(2500); gf=G.frames[-1]
    await G.screenshot(path='out/ph_lobby.png'); q=await gf.evaluate("(()=>{const r=document.getElementById('goBtn').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>0})()"); ok('準備鈕在畫面裡',q); await gf.tap('#goBtn'); await H.wait_for_timeout(600); await hf.click('#goBtn'); await H.wait_for_timeout(4500); gf=G.frames[-1]
    ME="G.humans.find(u=>u.name==='手機')"; ok('進到比賽',await gf.evaluate(E1,'G.running')); cdp=await m.new_cdp_session(G)
    async def walk():
      a=await hf.evaluate(E1,f"[{ME}.x,{ME}.y]"); D=0
      for dx,dy in((48,0),(0,48),(-48,0),(0,-48)):
        t=lambda ty,pts:cdp.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':pts})
        await t('touchStart',[{'x':150,'y':200,'id':1}]); await t('touchMove',[{'x':150+dx,'y':200+dy,'id':1}]); await G.wait_for_timeout(350); await t('touchEnd',[]); await G.wait_for_timeout(150); c=await hf.evaluate(E1,f"[{ME}.x,{ME}.y]"); D=max(D,abs(c[0]-a[0])+abs(c[1]-a[1]))
      return D
    await hf.evaluate(E1,f"{{const u={ME};u.inv=999}}0"); ok('房主看到手機玩家在走',await walk()>15); n0=await hf.evaluate(E1,ME+".sl[0].a"); q=await gf.evaluate("(()=>{const r=document.querySelector('.tb.p0').getBoundingClientRect();return[r.x+40,r.y+40]})()"); await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':q[0],'y':q[1],'id':2}]}); await G.wait_for_timeout(700); await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await G.wait_for_timeout(200); ok('房主看到手機玩家開槍',await hf.evaluate(E1,ME+".sl[0].a")<n0); await G.screenshot(path='out/ph_game.png')
    async def back(n):
      for i in range(200):
        await G.wait_for_timeout(200)
        try:
          if await G.is_visible('#gameFrame') and abs(await G.frames[-1].evaluate(E1,'G?G.time:-1')-await hf.evaluate(E1,'G.time'))<.5 and not await hf.evaluate(E1,ME+'.ai'): return ok(n,True,f'{(i+1)*.2:.1f} 秒')
        except Exception: pass
      ok(n,False)
    await G.reload(); await back('分頁被收掉、重新載入後自動接回'); ok('接回後能走',await walk()>15)
    # 切到背景：整頁停住 14 秒再回來
    await cdp.send('Page.setWebLifecycleState',{'state':'frozen'}); await H.wait_for_timeout(14000); await cdp.send('Page.setWebLifecycleState',{'state':'active'}); await back('切到背景 14 秒後自動接回')
    gf=G.frames[-1]; await gf.tap('#gearBtn'); await G.wait_for_timeout(300); await G.screenshot(path='out/ph_set.png'); await gf.tap('#quitBtn'); await G.wait_for_timeout(300)
    if not await G.is_visible('#menu'): await gf.tap('#quitBtn'); await G.wait_for_timeout(500)
    ok('離開後回首頁',await G.is_visible('#menu')); await G.reload(); await G.wait_for_timeout(1500); ok('自己離開的不會再自動加入',await G.is_visible('#menu') and not await G.query_selector('#gameFrame'))
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad))
asyncio.run(main())
import sys;sys.exit(1 if bad else 0)
