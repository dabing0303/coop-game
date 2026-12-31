"""細項音量：每一種都真的調得到、關得掉，不影響其他種，重開還記得"""
import asyncio
from playwright.async_api import async_playwright
E1='c=>window.__E(c)'
def ok(n,c,x=''):print('OK ' if c else 'ERR',n,x)
# 量某一段聲音實際有多大（接在效果音輸出上）
PEAK="""(async f=>{const a=ac.createAnalyser();a.fftSize=2048;SM.fx.connect(a);const b=new Float32Array(2048);await new Promise(r=>setTimeout(r,2200));f();let m=0;const t=performance.now();while(performance.now()-t<420){a.getFloatTimeDomainData(b);for(const v of b)m=Math.max(m,Math.abs(v));await new Promise(r=>setTimeout(r,12))}SM.fx.disconnect(a);return m})(()=>MIXS['%s'][1]())"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']);c=await b.new_context(viewport={'width':1180,'height':664});g=await c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    U='file:///home/claude/mini-games/test/ghost.html';await g.goto(U);h=lambda q:g.evaluate(E1,q);await h('audio()');await h("CONF=okConf({...defConf(),map:0});newGame('h');for(const q of G.ghosts)q.stun=1e9;G.paused=true;0");await g.wait_for_timeout(300)
    await h('openSet()');ok('平常收起來',not await g.is_visible('#mix_foot'));await g.click('#mixB');ok('按了會打開',await g.is_visible('#mix_foot'));await g.screenshot(path='out/mix.png')
    S="(()=>{const r=$('mix_%s');r.value=%d;r.dispatchEvent(new Event('input'))})()"
    for k in('foot','voice','hit','heart','tool','tip'):
      full=await h(PEAK%k);await h(S%(k,30));low=await h(PEAK%k);await h(S%(k,0));z=await h(PEAK%k);ok(k+' 調小、關掉',full>.02 and low<full*.6 and z<.003,[round(v,4) for v in(full,low,z)])
      if k=='foot':ok('關腳步不影響其他',await h(PEAK%'voice')>.02)
    ok('每個音效都有歸類',await h("[...Object.keys(SND),...Object.keys(FEET)].every(n=>mixOf(n)===0)"))
    await h(S%('tip',100));await h(S%('hit',50));await g.click('#mixB');ok('收起時寫出調整過幾項','5' in await g.inner_text('#mixB'),await g.inner_text('#mixB'));await g.screenshot(path='out/mix2.png')
    await g.reload();ok('重開還記得',await h("[MIX.foot,MIX.hit,MIX.tip].join()")=='0,0.5,1');await h('openSet()');await g.click('#mixB');await g.click('#mixR');ok('全部恢復',await h("Object.values(MIX).every(v=>v===1)"))
    await g.set_viewport_size({'width':740,'height':360});await g.wait_for_timeout(200);await g.screenshot(path='out/mix3.png');await b.close()
asyncio.run(main())
