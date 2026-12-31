"""小地圖樣式：展開、切換、記住、恢復預設、大面板不蓋到上方資訊、截圖"""
import asyncio
from playwright.async_api import async_playwright
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in('ghost','war'):
      c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print(k,'ERR',str(e)[:300]));await g.goto(f'file:///home/claude/mini-games/test/{k}.html');E=lambda s:g.evaluate('c=>window.__E(c)',s)
      START="(()=>{CONF=okConf({...baseConf(2),map:2});newGame();document.querySelectorAll('#menu,#lobby,#lob').forEach(e=>e.style.display='none');setNearby(false);G.time=20})()"
      await E(START);await g.wait_for_timeout(500);R="()=>{const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left,r.right]};return[q('#hudR'),q('#hudC')]}"
      w0=(await g.evaluate(R))[0];await g.click('#gearBtn');await g.click('#mmB');await g.wait_for_timeout(150);await g.screenshot(path=f'out/mm_{k}0.png')
      for m,v in(('size','l'),('icon','l'),('me','cross'),('back','color')):await g.click(f'#mmRows button[data-m={m}][data-v={v}]')
      await g.wait_for_timeout(150);await g.screenshot(path=f'out/mm_{k}1.png');ok('預覽和選項同時看得到',await g.evaluate("()=>{const t=document.querySelector('#mmP').getBoundingClientRect(),q=document.querySelector('#mmRows button[data-m=back]').getBoundingClientRect(),s=document.querySelector('#setM .sbtns').getBoundingClientRect(),c=document.querySelector('#setM .scard').getBoundingClientRect();return t.top>=c.top&&q.bottom<=s.top}"));await g.click('#mmB');ok('收起後寫幾項','4' in await g.inner_text('#mmB'),await g.inner_text('#mmB'));await g.click('#setClose');await g.wait_for_timeout(300)
      r=await g.evaluate(R);ok('面板變大、沒蓋到上方',r[0][1]>w0[1]+20 and r[0][1]<=r[1][0],r);await g.screenshot(path=f'out/mm_{k}2.png')
      await g.reload();ok('重開還記得',await E('MM.me+MM.back+MM.size')=='crosscolorl');await E(START);await g.wait_for_timeout(300);await g.click('#gearBtn');await g.click('#mmB');await g.click('#mmR');await g.click('#mmRows button[data-v=plain]');ok('恢復預設',await E('MM.size+MM.back')=='mauto');await g.click('#setClose');await g.wait_for_timeout(300);await g.screenshot(path=f'out/mm_{k}3.png');await c.close()
    await b.close()
  from PIL import Image
  S=Image.new('RGB',(1500,1000));S.paste(Image.open('out/mm_ghost0.png').crop((340,0,840,664)),(0,0));S.paste(Image.open('out/mm_ghost1.png').crop((340,0,840,664)),(500,0));S.paste(Image.open('out/mm_ghost2.png').crop((0,0,500,330)),(1000,0));S.paste(Image.open('out/mm_ghost3.png').crop((0,0,500,330)),(1000,335));S.paste(Image.open('out/mm_war2.png').crop((0,0,800,330)),(0,670));S.save('out/mm_all.png')
asyncio.run(main())
