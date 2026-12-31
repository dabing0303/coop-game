"""把每個音效離線算出來，調整 engine/audio.js 的 GAIN，讓最大音量等於下面的目標。python3 test/soundcal.py（改完要重新打包）"""
import asyncio,json,re,subprocess
from playwright.async_api import async_playwright
A='/home/claude/mini-games/engine/audio.js'
T=dict(laugh=.3,carousel=.16,whistle=.22,chug=.2,swish=.14,slash=.5,thud=.4,scream=.36,growl=.5,snarl=.32,groan=.24,screech=.34,howl=.5,bite=.42,chain=.24,wisp=.22,whoosh=.26,smash=.45,shutter=.35,spray=.3,board=.3,wood=.16,poof=.24,gate=.5,locker=.28,bang=.5,pant=.16,reload=.2,click=.12,tinker=.13,gun_pistol=.55,gun_rifle=.48,gun_shotgun=.72,gun_sniper=.75,
 stone=.15,soft=.09,grass=.11,gravel=.13,butcher=.42,spider=.2,wraith=.12,hexer=.16,shade=.09,zombie=.2,giant=.5)
T.update({'*creak':.045,'*door':.09,'*clock':.022,'*sigh':.022,'*rat':.02,'*piano':.04,'*drip':.035,'*bell':.07,'*owl':.04,'*bamboo':.045,'*suzu':.02,'*crow':.03,'*jingle':.045,'*metal':.04,'*giggle':.03})
JS="""(async()=>{const ORG=ac,O2=SM,out={};const run=async(f,s)=>{let p=0;for(let k=0;k<4;k++){ac=new OfflineAudioContext(2,44100*s,44100);SM=null;sndInit();SM.am.gain.value=1;f();const b=await ac.startRendering();let q=0;for(const c of[0,1])for(const v of b.getChannelData(c))q=Math.max(q,Math.abs(v));p+=q/4}return p};
for(const n of new Set([...Object.keys(SND),...Object.keys(FEET)]))out[n]=await run(()=>playSnd(n,HERE),3);for(const n of Object.keys(ODD))out['*'+n]=await run(()=>{SP={...ambAt(),pan:.3,lp:1700,g:GAIN['*'+n]??1};ODD[n](placed());SP=HERE},5);ac=ORG;SM=O2;return out})()"""
import re as _r
L=float(_r.search(r'const LOUD=([\d.]+)',open('/home/claude/mini-games/engine/audio.js').read())[1]);T={k:v*L for k,v in T.items()}      # 目標跟著整體音量換算，重新校正才不會又變大聲
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');gain={}
    for _ in range(4):
      subprocess.run(['node','build.mjs','--test'],cwd='/home/claude/mini-games',check=True,capture_output=True)
      g=await b.new_page();await g.goto('file:///home/claude/mini-games/test/ghost.html');m=await g.evaluate('c=>window.__E(c)',JS);await g.close()
      miss=[k for k in m if k not in T];assert not miss,miss
      s=open(A).read();old=json.loads(re.search(r'GAIN=/\*GAIN\*/(\{.*?\});',s)[1] or '{}')
      gain={k:round(old.get(k,1)*T[k]/max(m[k],1e-5),2) for k in m};s=re.sub(r'(GAIN=/\*GAIN\*/)\{.*?\};',lambda _:_[1]+json.dumps(gain,ensure_ascii=False,separators=(',',':'))+';',s);open(A,'w').write(s)
      print('最大誤差',max((round(abs(m[k]/T[k]-1),2),k) for k in m))
    print(gain);await b.close()
asyncio.run(main())
