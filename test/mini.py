"""四款的小地圖截圖（遊樂園全圖、附近；洋館全圖）"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in('ghost','zombie','hide','war'):
      g=await b.new_page(viewport={'width':1180,'height':664});g.on('pageerror',lambda e:print(k,'ERR',str(e)[:300]));await g.goto(f'file:///home/claude/mini-games/test/{k}.html');E=lambda c:g.evaluate('c=>window.__E(c)',c)
      for n,(m,near) in enumerate(((2,0),(2,1),(0,0))):
        await E("(()=>{CONF=okConf({...baseConf(%d),map:%d});newGame();document.querySelectorAll('#menu,#lobby,#lob').forEach(e=>e.style.display='none');setNearby(%s);G.time=20;for(const u of G.humans)if(u!==G.player)u.ai=true})()"%(m,m,'true' if near else 'false'));await g.wait_for_timeout(700)
        r=await g.evaluate("()=>{const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};return[q('#hudR'),q('#hudC')]}")
        if r[0][2]>r[1][0]: print('ERR 重疊',k,n,r)
        await g.screenshot(path=f'out/mini_{k}{n}.png',clip={'x':0,'y':0,'width':420,'height':330})
      await g.set_viewport_size({'width':980,'height':600});await g.wait_for_timeout(200)
      await g.close()
    await b.close()
  from PIL import Image
  S=Image.new('RGB',(1260,1320))
  for i,k in enumerate(('ghost','zombie','hide','war')):
    for n in range(3):S.paste(Image.open(f'out/mini_{k}{n}.png'),(n*420,i*330))
  S.save('out/mini_all.png');print('截圖完成')
asyncio.run(main())
