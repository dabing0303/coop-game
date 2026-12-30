"""更新公告：首頁紅點、看過就消失、待機室也能開、Esc 關閉、開打時自動關掉"""
import asyncio
from playwright.async_api import async_playwright
U='file:///home/claude/mini-games/test/test.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    P=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();P.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    vis=lambda:P.is_visible('#news');dot=lambda f:f.evaluate("document.getElementById('newsBtn').classList.contains('fresh')")
    def ok(n,v): print('OK ' if v else 'ERR',n)
    fit=lambda f:f.evaluate("(L=>L.every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth&&r.bottom<=innerHeight&&b.scrollHeight<=b.clientHeight+1&&r.height>30&&r.height<60&&r.width>50}))([...document.querySelectorAll('.lfoot button')].filter(b=>b.offsetWidth))")
    await P.goto(U);ok('首頁有紅點',await dot(P));await P.screenshot(path='out/news_home.png')
    await P.click('#btnHost');await P.wait_for_timeout(1800);f=P.frames[-1];ok('沒看過，待機室有紅點',await dot(f));ok('有紅點時按鈕沒有擠壞',await fit(f));await P.screenshot(path='out/news_lobby.png')
    await f.click('#newsBtn');await P.wait_for_timeout(200);ok('待機室打得開',await vis());await P.screenshot(path='out/news_open.png')
    await P.keyboard.press('Escape');await P.wait_for_timeout(100);ok('Esc 關掉、紅點消失',not await vis() and not await dot(f))
    ok('鍵盤回到遊戲',await P.evaluate("document.activeElement.id")=='gameFrame')
    for k in('zombie','hide','war'):
      await P.frames[-1].click(f'#gameTabs button[data-k={k}]');await P.wait_for_timeout(1300);f=P.frames[-1];ok(k+' 沒有紅點',not await dot(f));await f.click('#newsBtn');await P.wait_for_timeout(100);ok(k+' 打得開',await vis());await P.click('#newsClose')
      ok(k+' 下排按鈕沒有擠壞',await fit(f))
    await f.click('#newsBtn');await f.evaluate("window.__E('begin()')");await P.wait_for_timeout(900);ok('開打時自動關掉',not await vis())
    await P.goto(U);ok('重新整理後記得看過',not await dot(P));await P.evaluate("localStorage.setItem('mini-news','舊的')");await P.reload();ok('有新公告又亮紅點',await dot(P));await P.click('#newsBtn');ok('首頁打得開',await vis())
    await b.close()
asyncio.run(main())
