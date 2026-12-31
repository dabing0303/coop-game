"""音效風格「簡潔」：只留重要的聲音，沒有環境音和自己的腳步；連發不會疊在一起；比擬真小聲；記得選擇"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
PEAK="""(async()=>{const a=ac.createAnalyser();a.fftSize=2048;SM.fx.connect(a);const b=new Float32Array(2048),R={};for(const n of['scream','slash','bite','thud','howl','growl','snarl','gun_pistol','gun_shotgun','gun_sniper','gate','bang','wood']){await new Promise(r=>setTimeout(r,STYLE==='lite'?700:1500));playSnd(n,HERE);let m=0;const t=performance.now();while(performance.now()-t<300){a.getFloatTimeDomainData(b);let s=0;for(const v of b)s+=v*v;m=Math.max(m,Math.sqrt(s/2048));await new Promise(r=>setTimeout(r,8))}R[n]=+m.toFixed(3)}SM.fx.disconnect(a);return R})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']);c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    await g.goto('file:///home/claude/mini-games/test/ghost.html');h=lambda q:g.evaluate(E1,q);await h('audio()')
    await h("CONF=okConf({...defConf(),map:0});newGame('h');for(const q of G.ghosts)q.stun=1e9;0");await g.wait_for_timeout(1500);ok('擬真有環境音',await h('SM.am.gain.value>.05'))
    await h('openSet()');A=await h(PEAK);await g.click('#styR [data-s=lite]');await g.wait_for_timeout(300);await g.screenshot(path='out/lite.png');B=await h(PEAK)
    ok('簡潔都有聲音、整體比較小聲',all(v>.004 for v in B.values()) and sum(B.values())<sum(A.values())*.8,(round(sum(A.values()),2),round(sum(B.values()),2),B))
    ok('每個音效都有寫簡潔版',await h("Object.keys(SND).every(n=>n in LITE)"));ok('環境音滑桿停用',await g.is_disabled('#ambR'))
    await h("window.OSC=0;{const o=ac.createOscillator.bind(ac);ac.createOscillator=()=>{OSC++;return o()}}0");await g.wait_for_timeout(500)
    ok('連發不會疊',await h("(()=>{OSC=0;for(let i=0;i<20;i++)playSnd('gun_pistol',HERE);const a=OSC;for(const n of['slash','bite','thud','growl','bang'])playSnd(n,HERE);return[a,OSC]})()")==[1,3])
    await h('closeSet()');await g.wait_for_timeout(2500);ok('環境音安靜',await h('SM.am.gain.value<.01'))
    await h("OSC=0;0");await g.keyboard.down('d');await g.wait_for_timeout(700);await g.keyboard.up('d');await g.keyboard.down('a');await g.wait_for_timeout(700);await g.keyboard.up('a');n=await h('OSC');ok('自己走路沒有聲音',n==0,n)
    await g.reload();ok('重開還記得',await h("STYLE")=='lite');await h('openSet()');await g.click('#styR [data-s=full]');ok('切回擬真',await h("STYLE==='full'&&!$('ambR').disabled"));await b.close()
asyncio.run(main())
