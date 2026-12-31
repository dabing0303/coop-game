"""聲音：每個音效離線算出來量音量（沒聲音、太大聲、壞掉），環境音兩張地圖，再實際連線打一場看左右聲道和節點有沒有越積越多"""
import asyncio
from playwright.async_api import async_playwright
OFF="""(async()=>{const ORG=ac,O2=SM,out=[];const run=async(f,s)=>{ac=new OfflineAudioContext(2,44100*s,44100);SM=null;sndInit();SM.fx.disconnect;f();const b=await ac.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1);let p=0,e=0,l=0,r=0,bad=0,n=0;for(let i=0;i<L.length;i++){const a=Math.max(Math.abs(L[i]),Math.abs(R[i]));if(!Number.isFinite(a))bad++;p=Math.max(p,a);l+=L[i]**2;r+=R[i]**2}e=Math.sqrt((l+r)/2/L.length);return{p:+p.toFixed(3),rms:+(20*Math.log10(e+1e-9)).toFixed(1),lr:+(10*Math.log10((l+1e-12)/(r+1e-12))).toFixed(1),bad}};
KIND}
)()"""
def ok(n,v,x=''):print('OK ' if v else 'ERR',n,x)
import re
LOUD=float(re.search(r'const LOUD=([\d.]+)',open('/home/claude/mini-games/engine/audio.js').read())[1])      # 整體音量，標準跟著換算
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns','--autoplay-policy=no-user-gesture-required'])
    g=await b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/ghost.html');E=lambda c:g.evaluate('c=>window.__E(c)',c)
    r=await E(OFF.replace('KIND',"for(const n of[...Object.keys(SND),...Object.keys(FEET)])out.push([n,await run(()=>playSnd(n,HERE),3)]);for(const n of Object.keys(ODD))out.push(['*'+n,await run(()=>{SM.am.gain.value=1;SP={...ambAt(),g:GAIN['*'+n],lp:1700};ODD[n](placed());SP=HERE},5)]);ac=ORG;SM=O2;return out;"))
    r+=[['提示音',await E(OFF.replace('KIND',"const a=await run(()=>tone(660,990,.25,.07),1);ac=ORG;SM=O2;return a;"))],['心跳',await E(OFF.replace('KIND',"const a=await run(()=>thump(.25),1);ac=ORG;SM=O2;return a;"))]]
    for n,x in r:
      if x['bad'] or x['p']<(.006 if n[0]=='*' else .05)*LOUD or x['p']>.98:ok(n,False,x)
    print('  音量',' '.join(f"{n}:{x['p']}" for n,x in r))
    for m in (0,1):
      x=await E(OFF.replace('KIND',"CONF=okConf({...defConf(),map:%d});newGame('h');const q={};for(const[nm,near]of[['平常',0],['鬼靠近',1]]){const P=G.player;GAME.near=()=>near?[[{x:P.x+40,y:P.y},8*T]]:[];q[nm]=await run(()=>{SM.odd=99;for(let i=0;i<60;i++)soundTick(.21)},6)}G=null;$('menu').style.display='';ac=ORG;SM=O2;return q;"%m));a,c=x['平常'],x['鬼靠近'];ok(['洋館','神社'][m]+'環境音',-60<a['rms']<-30 and not a['bad'],a);ok('  鬼靠近變緊繃',c['rms']>a['rms']+1.5 and c['p']<.35 and c['rms']>a['rms']+1.5,c)
    x=await E(OFF.replace('KIND',"const a=await run(()=>playSnd('thud',{pan:-.8,v:1,lp:20000,wet:0}),1),c=await run(()=>playSnd('thud',{pan:.8,v:1,lp:20000,wet:0}),1);ac=ORG;SM=O2;return[a.lr,c.lr];"));ok('左右分得出來',x[0]>8 and x[1]<-8,x)
    async def mk(n):
      q=await (await b.new_context(viewport={'width':1180,'height':664})).new_page();q.on('pageerror',lambda e:print(n,'ERR',str(e)[:300]));await q.goto('file:///home/claude/mini-games/test/test.html');await q.fill('#name',n);return q
    H=await mk('大冰');G=await mk('朋友');w=H.wait_for_timeout;f=lambda P:P.frames[-1];await H.click('#btnHost');await w(1500);code=await f(H).inner_text('#lobCode');await G.fill('#code',code);await G.click('#btnJoin');await G.wait_for_selector('#gameFrame',timeout=45000);await w(1500)
    h=lambda c:f(H).evaluate('c=>window.__E(c)',c);gg=lambda c:f(G).evaluate('c=>window.__E(c)',c)
    for k in ['ghost','zombie','hide','war']:
      if k!='ghost':await f(H).dispatch_event(f'#gameTabs button[data-k={k}]','click');await w(1800)
      await f(G).click('#goBtn');await w(400);await f(H).click('#goBtn');await w(300)
      LOG="window.L={};window.P0=playSnd;playSnd=(n,p,k)=>{if(p)L[n]=(L[n]||0)+1;return P0(n,p,k)};0"
      await h(LOG);await gg(LOG);await H.keyboard.down('d');await w(14000);await H.keyboard.up('d')
      print(' ',k,'房主聽到',await h('JSON.stringify(L)'));print('     朋友聽到',await gg('JSON.stringify(L)'));ok(k+' 兩邊都有聲音',await h("ac.state==='running'&&SM.am.gain.value>.3") and await gg("ac.state==='running'&&SM.am.gain.value>.3"))
      fps=await f(H).evaluate("()=>new Promise(r=>{let n=0,t=performance.now();const q=()=>{n++;performance.now()-t<1500?requestAnimationFrame(q):r(Math.round(n/1.5))};q()})");print('  每秒',fps,'張')
      if k=='ghost':
        await h("window.Q=[];const p1=playSnd;playSnd=(n,p,k)=>{Q.push([n,p&&+p.pan.toFixed(2),p&&+p.v.toFixed(2),p&&Math.round(p.lp)]);return p1(n,p,k)};0") ;await gg("window.Q=[];window.P1=playSnd;playSnd=(n,p,k)=>{Q.push([n,p&&+p.pan.toFixed(2),p&&+p.v.toFixed(2)]);return P1(n,p,k)};0")
        await h("REC=true;const c=G.humans.find(u=>u.pid&&u.pid!=='host');snd('smash',{x:c.x-90,y:c.y},9);snd('smash',{x:c.x+90,y:c.y},9);snd('smash',{x:c.x+3000,y:c.y},9);snd('scream',{x:c.x+3000,y:c.y},9,1);REC=false;0");await w(500);q=await gg("JSON.stringify(Q.filter(x=>x[0]==='smash'||x[0]==='scream'))");print('  朋友端位置',q)
        import json;q=json.loads(q);ok('朋友端左右正確、太遠聽不到、慘叫有回音',len(q)>=4 and q[0][1]<0<q[1][1] and q[2][1] is None and q[3][1]==0)
      await f(H).click('#gearBtn');await f(H).evaluate("()=>{const r=document.querySelector('#ambR');r.value=0;r.dispatchEvent(new Event('input'))}");
      if k=='ghost':await H.screenshot(path='out/snd.png')
      await f(H).click('#setClose');await w(1800);ok('環境音關得掉',await h('SM.am.gain.value<.02'));await f(H).evaluate("()=>{const r=document.querySelector('#ambR');r.value=100;r.dispatchEvent(new Event('input'))}")
      await f(H).click('#gearBtn');await f(H).click('#homeBtn');await w(200);await f(H).click('#homeBtn');await w(2500);ok('回待機室變安靜',await h('SM.am.gain.value<.03'))
    await b.close()
asyncio.run(main())
