"""切換遊戲時會不會閃：連拍切換過程，看有沒有空白畫面（跟切換前後相比少掉的亮點）"""
import asyncio,base64,io,sys
from playwright.async_api import async_playwright
from PIL import Image
def lit(b):
  h=Image.open(io.BytesIO(b)).convert('L').resize((590,332)).histogram(); return sum(h[60:])/sum(h)*100
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    async def mk(n):
      c=await b.new_context(viewport={'width':1180,'height':664}); g=await c.new_page(); g.on('pageerror',lambda e:print(n,'ERR',str(e)[:300])); await g.goto('file:///home/claude/mini-games/test/test.html'); await g.fill('#name',n); return g
    H=await mk('大冰'); G=await mk('朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1500); code=await H.frames[-1].inner_text('#lobCode'); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); await H.wait_for_timeout(2500)
    shots={}
    for n,P in(('房主',H),('朋友',G)):
      s=await P.context.new_cdp_session(P); shots[n]=[]
      def on(e,s=s,n=n): shots[n].append((e['metadata']['timestamp'],base64.b64decode(e['data']))); asyncio.ensure_future(s.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})).add_done_callback(lambda t:t.exception())
      s.on('Page.screencastFrame',on); await s.send('Page.startScreencast',{'format':'jpeg','quality':80,'everyNthFrame':1})
    bad=0
    for k in('zombie','hide','ghost','hide'):
      for v in shots.values(): v.clear()
      await H.wait_for_timeout(200); await H.frames[-1].dispatch_event(f'#gameTabs button[data-k={k}]','click'); await H.wait_for_timeout(1600)
      for n,v in shots.items():
        L=[lit(x) for _,x in v]; lo=min(range(len(L)),key=L.__getitem__); ends=min(L[0],L[-1]); f=L[lo]<ends*.7; bad+=f
        print(k,n,'張數',len(L),'前後亮點 %.1f→%.1f'%(L[0],L[-1]),'最低 %.1f'%L[lo],'閃了' if f else '沒有閃'); open(f'out/fl_{k}_{"h" if n=="房主" else "g"}.jpg','wb').write(v[lo][1])
    print('閃爍次數',bad,'畫面數',len(H.frames),len(G.frames)); await H.wait_for_timeout(300); await b.close(); return bad
sys.exit(1 if asyncio.run(main()) else 0)
