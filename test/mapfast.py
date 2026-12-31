"""打開選地圖不會卡：預覽圖用打包好的，張數跟地圖一樣，換遊戲後也不用重畫"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');g=await b.new_page(viewport={'width':1180,'height':664});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/test.html');await g.fill('#name','大冰');await g.click('#btnHost');await g.wait_for_timeout(1800)
    for k in('ghost','zombie','hide','war'):
      if k!='ghost':await g.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await g.wait_for_timeout(1800)
      f=g.frames[-1];ms=await f.evaluate("()=>{const t=performance.now();document.querySelector('#mapBtn').click();document.body.offsetHeight;return Math.round(performance.now()-t)}");await g.wait_for_timeout(250)
      n=await f.evaluate("[...document.querySelectorAll('#mapList img')].filter(i=>i.naturalWidth>0).length");ok(k+' 開選單的時間',ms<40 and n==await f.evaluate(E1,'MAPS.length'),f'{ms} 毫秒，{n} 張')
      if k=='ghost':await g.screenshot(path='out/mapfast.png')
      await g.keyboard.press('Escape')
    await b.close()
asyncio.run(main())
