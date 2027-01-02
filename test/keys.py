"""按鍵共用：四款預設一致、改一次全部生效、撞鍵互換、舊設定搬過來、恢復預設"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def new(old=''):
      P=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();P.on('pageerror',lambda e:print('ERR',str(e)[:300]));await P.goto('file:///home/claude/mini-games/test/test.html')
      if old: await P.evaluate("o=>localStorage.setItem('gh_keys_x','')||localStorage.setItem('zm_keys',o)",old)
      await P.click('#btnHost');await P.wait_for_timeout(1800);return P
    async def go(P,k): await P.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click');await P.wait_for_timeout(1300)
    e=lambda P,c:P.frames[-1].evaluate('c=>window.__E(c)',c)
    P=await new()
    for k in('zombie','hide','war','ghost'): await go(P,k);print(k,await e(P,"ACTS.map(a=>ACT[a][0].slice(0,6)+' '+kn(a)).join('、')"))
    f=P.frames[-1];await f.click('#keysBtn');await f.click('.krow button[data-a=skill]');await P.wait_for_timeout(100);await P.screenshot(path='out/keys0.png');await P.keyboard.press('v');print('改技能→V:',await f.inner_text('#keyMsg'),'鬼的技能',await e(P,"kn('gskill')"))
    await f.click('.krow button[data-a=task]');await P.keyboard.press('g');print('互動→G:',await f.inner_text('#keyMsg'));await P.screenshot(path='out/keys1.png');await f.click('#keysClose')
    await go(P,'zombie');print('殭屍: 互動',await e(P,"kn('task')"),'丟掉',await e(P,"kn('drop')"),'飛撲',await e(P,"kn('lunge')"));await go(P,'hide');print('躲鬼: 互動',await e(P,"kn('act')"),'放下',await e(P,"kn('drop')"));await P.frames[-1].click('#keysBtn');await P.frames[-1].click('#keysReset');await P.frames[-1].click('#keysClose');await go(P,'war');print('恢復後 紅藍:',await e(P,"kn('drop')+' '+kn('pick')"))
    P=await new('{"task":"KeyC","lunge":"KeyE","skill":"ShiftLeft"}');await go(P,'zombie');print('舊設定搬過來: 互動',await e(P,"kn('task')"),'飛撲',await e(P,"kn('lunge')"),'沒有重複',await e(P,'keysOk(KB)'));await go(P,'ghost');print('鬼屋也跟著: 互動',await e(P,"kn('task')"));await b.close()
asyncio.run(main())
