import asyncio,re,subprocess,sys,time
from playwright.async_api import async_playwright
open('aud.html','w').write(open('test.html').read())
E1='c=>window.__E(c)'
# 收集 RTC 統計、可以「暫停」某一端的送收
INIT="""window.PCS=[];const O=RTCPeerConnection;window.RTCPeerConnection=class extends O{constructor(...a){super(...a);PCS.push(this)}};
window.STAT=async()=>{let r={sent:0,recv:0,ms:0,mr:0,rtt:null};for(const p of PCS){if(p.connectionState!=='connected')continue;for(const x of (await p.getStats()).values()){if(x.type==='data-channel'){r.sent+=x.bytesSent;r.recv+=x.bytesReceived;r.ms+=x.messagesSent;r.mr+=x.messagesReceived}if(x.type==='candidate-pair'&&x.nominated)r.rtt=x.currentRoundTripTime}}return r}"""
async def mk(b,n):
  c=await b.new_context(viewport={'width':900,'height':560}); await c.add_init_script(INIT); g=await c.new_page(); g.on('pageerror',lambda e:print('  ',n,'ERR',str(e)[:200])); await g.goto('file:///home/claude/mini-games/test/aud.html'); await g.fill('#name',n); return g
async def join(G,code):
  t=time.time(); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_selector('#gameFrame',timeout=45000); return time.time()-t

def ipt(*a): return subprocess.run(['iptables',*a],capture_output=True,text=True)
GAP="new Promise(r=>{let l=performance.now();const o=[];const h=e=>{if(e.data&&e.data.m&&e.data.m.t==='s'){const n=performance.now();o.push(n-l);l=n}};addEventListener('message',h);setTimeout(()=>{removeEventListener('message',h);o.shift();o.sort((a,b)=>a-b);r('中位 '+Math.round(o[o.length>>1])+' p95 '+Math.round(o[Math.floor(o.length*.95)])+' 最長 '+Math.round(o[o.length-1])+' 超過150ms '+o.filter(x=>x>150).length+' 次/'+o.length)},12000)})"

def block(on,tcp):
  for r in [['INPUT','-p','udp','-j','DROP']]+([['INPUT','-p','tcp','--dport','7001:7002','-j','DROP'],['INPUT','-p','tcp','--sport','7001:7002','-j','DROP']] if tcp else []): ipt('-A' if on else '-D',*r)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    H=await mk(b,'大冰'); G=await mk(b,'朋友'); await H.click('#btnHost'); await H.wait_for_timeout(1200); hf=H.frames[-1]; code=await hf.inner_text('#lobCode'); await join(G,code); await G.wait_for_timeout(2000); gf=G.frames[-1]
    await gf.click('.pk2[data-k=scout]'); await G.wait_for_timeout(200); await gf.click('#goBtn'); await H.wait_for_timeout(400); await hf.click('#goBtn'); await H.wait_for_timeout(3500); await hf.evaluate(E1,"for(const g of G.ghosts)g.stun=9999;(()=>{const h=G.humans.find(h=>h.pid&&h.pid!=='host');window.FI=h.i;h.hp=9;h.xp=30;h.item='smoke'})()")
    ST="(()=>{const h=G.humans[FI];return `真人=${!h.ai} ${h.name} ${CLS[h.cls].name} hp${h.hp} xp${Math.round(h.xp)} ${h.item}`})()"
    async def back(label,limit=70):
      t=time.time(); seen=set()
      while time.time()-t<limit:
        if await G.is_visible('#recon'): seen.add((await G.inner_text('#reconT')).split('…')[0])
        elif await G.is_visible('#gameFrame') and len(G.frames)>1:
          try:
            f=G.frames[-1]; g=await f.evaluate(E1,"G?G.time:-1"); h=await hf.evaluate(E1,'G.time')
            if abs(g-h)<.4: break
          except Exception as e: pass
        elif await G.is_visible('#result'): seen.add('結束:'+await G.inner_text('#resText')); break
        await G.wait_for_timeout(200)
      print(label,f'→ {time.time()-t:.1f} 秒後恢復，提示 {seen} |',await hf.evaluate(E1,ST),flush=True); return G.frames[-1]
    for sec,tcp in((4,0),(7,0),(14,0),(14,1)):
      block(True,tcp); await G.wait_for_timeout(sec*1000)
      if sec==14 and not tcp: await G.screenshot(path='out/rc1.png'); print('   斷線中房主看到',await hf.evaluate(E1,ST),'|',await hf.inner_text('#log'))
      block(False,tcp); gf=await back(f'斷網 {sec} 秒'+('（連配對服務也斷）' if tcp else ''))
    m0=await hf.evaluate(E1,"[G.humans[FI].x,G.humans[FI].y]"); 
    for k in 'dsaw': await G.keyboard.down(k); await G.wait_for_timeout(250); await G.keyboard.up(k)
    await G.keyboard.down('d'); await G.wait_for_timeout(200); await G.keyboard.up('d'); await G.wait_for_timeout(200); m1=await hf.evaluate(E1,"[G.humans[FI].x,G.humans[FI].y]"); d=await gf.evaluate(E1,"[G.player.x,G.player.y]"); print('回來後能動',m0!=m1,'兩邊位置差',round(abs(m1[0]-d[0])+abs(m1[1]-d[1]),1))
    # 出口開了之後重新整理
    await hf.evaluate(E1,"(()=>{for(const t of G.tasks){t.prog=1;t.done=true}G.done=15;G.tasks[15].done=false;G.tasks[15].prog=.999;const h=G.humans.find(h=>h.ai&&h.state==='alive');h.x=G.tasks[15].x;h.y=G.tasks[15].y;h.taskIdx=15;h.think=0})()"); await H.wait_for_timeout(1500); print('出口開',await hf.evaluate(E1,'G.exitOpen'))
    await G.reload(); await G.wait_for_timeout(800); await join(G,code); gf=await back('重新整理再加入'); print('   出口',await gf.evaluate(E1,"G.exitOpen+' '+G.exits.length"),'任務',await gf.evaluate(E1,'G.done')); await G.wait_for_timeout(500); await G.screenshot(path='out/rc2.png')
    # 同一個瀏覽器再開一頁：不能搶走角色
    c=G.context; X=await c.new_page(); await X.goto('file:///home/claude/mini-games/test/aud.html'); await X.fill('#name','第三人'); await join(X,code); await X.wait_for_timeout(1500); print('同瀏覽器第二頁：',await X.frames[-1].inner_text('#goBtn'),'| 原本的還在',await hf.evaluate(E1,ST)); await X.close()
    # 比賽結束後回待機室
    await hf.evaluate(E1,"for(const h of G.humans)if(h.state!=='dead')h.state='escaped'"); await H.wait_for_timeout(2300); await hf.click('#toMenu'); await H.wait_for_timeout(600); print('回待機室',(await gf.inner_text('#lobList')).replace('\n',' ')[:80])
    block(True,0); await G.wait_for_timeout(13000); print('待機室斷線提示',await G.is_visible('#recon')); await G.click('#btnGiveUp'); print('按離開 → 回大廳',await G.is_visible('#menu'),await G.is_visible('#recon')); block(False,0)
    await H.close(); await G.close()
    # 版本
    cur=open('aud.html').read(); v=re.search(r'const VER = (\d+)',cur).group(1); open('aud_new.html','w').write(cur.replace('const VER = '+v,'const VER = '+str(int(v)+1)))
    for hv,gv in(('aud_new','aud'),('aud','aud_new')):
      async def m2(n,f):
        c=await b.new_context(); g=await c.new_page(); g.on('pageerror',lambda e:print('  ',n,'ERR',str(e)[:200])); await g.goto(f'file:///home/claude/mini-games/test/{f}.html'); await g.fill('#name',n); return g
      H=await m2('大冰',hv); G=await m2('朋友',gv); await H.click('#btnHost'); await H.wait_for_timeout(1200); code=await H.frames[-1].inner_text('#lobCode'); await G.fill('#code',code); await G.click('#btnJoin'); await G.wait_for_timeout(4500); print('版本 房主',hv,'朋友',gv,'→ 朋友:',await G.inner_text('#msg'),'| 網址',G.url.split('/')[-1],'| 房主:',await H.frames[-1].inner_text('#lobNet')); await H.close(); await G.close()
    await b.close()
try: asyncio.run(main())
finally: subprocess.run(['iptables','-F','INPUT'])
