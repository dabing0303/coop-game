"""五款遊戲的大量模擬：全電腦對打，結果一場一場存檔，中斷了再跑一次會接著跑。
  python3 test/night.py run  標籤 [每組場數=40] [這次最多跑幾秒=540] [只跑名稱含這個字的組]
  python3 test/night.py show 標籤 [對照的標籤]      整理成表，寫到 test/out/night/標籤.md
readLocal 要關掉：不然代打的房主會一直被鍵盤輸入蓋掉（永遠拿第 1 格）。
改過遊戲就換一個新標籤，不然新舊數字會混在一起（檔案會記住打包內容，不一樣時會擋下來）。"""
import asyncio,sys,json,time,os,math,hashlib,collections
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/out/night';MAPS=['洋館','神社','遊樂園']
KINGS={'hunter':'獵王','brute':'巨屍王','mother':'屍母','toxic':'毒王','shade':'影王','hook':'鉤王','web':'蛛王'}
SLOW=600      # 一場超過幾秒算拖太久；護送一段超過 180 秒也算
# (組名, 遊戲, 設定, 附加選項, 目標下限, 目標上限)
def jobs():
  J=[]
  for g,n in(('ghost','厲鬼逃脫'),('zombie','殭屍逃脫'),('hide','躲鬼任務')):
    for m in range(3):J.append((f'{n}・{MAPS[m]}',g,{'map':m},{},40,60))
    for t in{'ghost':(8,24),'zombie':(8,24),'hide':(6,20)}[g]:J.append((f'{n}・{t} 人',g,{'map':0,'total':t},{},35,65))
  for k,kn in KINGS.items():J.append((f'殭屍逃脫・{kn}','zombie',{'map':0},{'kt':k},40,60))
  for md,mn in enumerate(('殲滅','守護')):
    for m in range(3):J.append((f'紅藍對戰・{mn}・{MAPS[m]}','war',{'map':m,'mode':md,'rd':1},{},40,60))
  for m in range(3):J.append((f'護送・{MAPS[m]}','escort',{'map':m},{},65,80))
  J+=[('護送・簡單','escort',{'map':0,'hard':0},{},80,100),('護送・困難','escort',{'map':0,'hard':2},{},35,60),('護送・2 人','escort',{'map':0,'total':2},{},55,85),('護送・4 人','escort',{'map':0,'total':4},{},60,85),
    ('護送・死 1 人不變王','escort',{'map':0},{'pk':1,'nk':1},0,100),('護送・死 1 人變殭屍王','escort',{'map':0},{'pk':1},40,70),('護送・死 2 人不變王','escort',{'map':0},{'pk':2,'nk':1},0,100),('護送・死 2 人變殭屍王','escort',{'map':0},{'pk':2},25,60)]
  return J
CONFJ="readLocal=()=>{};const q=okConf({...baseConf(C.map),...C});CONF=okConf({...q,...GAME.rec(q),...C});"
RUN="let t=0;while(G.running&&t<1500){update(.04);t+=.04}"
JS={
 'ghost':"newGame('h');G.player.ai=true;"+RUN+"return{w:G.escaped>=WIN_ESC,t:G.time,end:!G.running,esc:G.escaped,h:G.humans.map(h=>[CLS[h.cls].name,h.state==='escaped']),g:G.ghosts.map(g=>GCLS[g.cls].name)}",
 'zombie':"KINGS=['ai'];newGame('h');G.player.ai=true;if(window.__kt&&!KT[window.__kt])throw Error('沒有這種王');"+RUN+"return{w:G.escaped>=WIN_ESC,t:G.time,end:!G.running,esc:G.escaped}",
 'hide':"newGame();G.player.ai=true;const M=[];let w=0,l=0,t=0;while(G.running&&t<1500){update(.04);t+=.04;if(G.won>w||G.lost>l){M.push([MIS[G.last.k].name,G.last.ok]);w=G.won;l=G.lost}}return{w:!!G.win,t:G.time,end:!G.running,m:M}",
 'war':"newGame();let t=0,g0=null;while(G.running&&t<2000){if(G!==g0){g0=G;G.player.ai=true;G.player={...G.player,i:-1}}update(.04);t+=.04}return{w:G.win==='h',d:G.win==='d',t:G.rd.t,end:!G.running}",
 'escort':"""newGame();G.player.ai=true;let t=0;const D=O.pk?men().filter(u=>!u.res).slice(1,1+O.pk):[],at=[0];let sc=0;
  while(G.running&&t<1500){if(D.length&&G.time>40)for(const u of D){if(!u.gone0){u.gone0=1;u.hp=0;die(u)}
      if(O.nk)continue;if(u.state==='gone'){u.ai=false;u.turned0=1;if(!u.kw)pickKing(u,KTS[Math.random()*KTS.length|0])}
      else if(u.state==='king'){const S=sciOf(),L=G.humans.filter(alive).sort((a,b)=>dist(a,u)*(a.sci?.6:1)-dist(b,u)*(b.sci?.6:1)),h=L[0],I=u.in||(u.in=blankIn());if(!h)continue;
        const d=dist(h,u),v=los(u.x,u.y,h.x,h.y);if(!(u.gt0>G.time)){u.gt0=G.time+.35;goTo(u,h.x,h.y)}I.d=v&&d<34?{x:0,y:0}:walkAI(u,.04);
        const a=Math.atan2(h.y-u.y,h.x-u.x);u.aim=a+(Math.random()-.5)*.25;u.aimD=d;I.f=v&&d<44;const k=KTS[u.ki],R={brute:3*T,hook:6*T,toxic:6*T,hunter:5*T}[k]||4*T;I.S=v&&d<R&&d>(k==='brute'?0:30)&&Math.random()<.08}}
    update(.04);t+=.04;if(G.sec!==sc){sc=G.sec;at.push(Math.round(G.time))}}
  return{w:G.win,t:G.time,end:!G.running,why:G.why||'',sec:G.sec,k:G.mis.map(m=>MIS[m.t].name),at,dead:roster().filter(u=>u.state==='gone').length,sd:sciOf().deaths,zk:D.reduce((a,u)=>a+(u.zk||0),0)}"""}
def wil(k,n):
  if not n:return 0,100
  z=1.96;p=k/n;d=1+z*z/n;c=p+z*z/2/n;r=z*math.sqrt(p*(1-p)/n+z*z/4/n/n);return max(0,(c-r)/d*100),min(100,(c+r)/d*100)
def sig():
  import re
  return {g:hashlib.md5(re.sub(r'26\d{8}','',open(f'{HERE}/{g}.html').read()).encode()).hexdigest()[:10] for g in JS if os.path.exists(f'{HERE}/{g}.html')}
def load(tag):
  f=f'{OUT}/{tag}.jsonl';return [json.loads(l) for l in open(f)] if os.path.exists(f) else []
async def run(tag,N,budget,only):
  os.makedirs(OUT,exist_ok=True);S=sig();old=load(tag);R=[r for r in old if 'job' in r];cnt=collections.Counter(r['job'] for r in R)
  for r in old:
    if 'sig' in r:
      ch=[g for g in S if r['sig'].get(g) not in(None,S[g])]
      if ch:print('遊戲內容跟這個標籤開始時不一樣（',ch,'），請換新標籤');return
  F=open(f'{OUT}/{tag}.jsonl','a')
  if not any('sig' in r for r in old):F.write(json.dumps({'sig':S})+'\n')
  J=[j for j in jobs() if j[1] in S and only in j[0]];t0=time.time();todo=[]
  for k in range(N):                                   # 每組輪流各跑一場，提早停也每組都有數字
    for j in J:
      if cnt[j[0]]<=k:todo.append(j)
  total=len(todo);todo=todo[::-1];n=0
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def work():
      nonlocal n;P={}
      while todo and time.time()-t0<budget:
        name,g,C,O,lo,hi=todo.pop()
        if g not in P:
          P[g]=await b.new_page();await P[g].goto(f'file://{HERE}/{g}.html');await P[g].evaluate("()=>{window.requestAnimationFrame=()=>0;window.__fast=1}")
        a=time.time()
        try:
          await P[g].evaluate("k=>{window.__kt=k}",O.get('kt',''));r=await asyncio.wait_for(P[g].evaluate("c=>window.__E(c)",f"(()=>{{const C={json.dumps(C)},O={json.dumps(O)};{CONFJ}{JS[g]}}})()"),240)
        except Exception as e:
          r={'err':str(e)[:300]}
          try:await P.pop(g).close()
          except Exception:pass
        r['job']=name;r['sec_']=round(time.time()-a,2);F.write(json.dumps(r,ensure_ascii=False)+'\n');F.flush();n+=1
    await asyncio.gather(*[work() for _ in range(max(2,os.cpu_count() or 2))]);await b.close()
  left=len(todo);sp=(time.time()-t0)/max(1,n);print(f'這次跑了 {n} 場，還剩 {left} 場'+(f'，約 {left*sp/60:.0f} 分鐘' if left else '，全部完成'))
def show(tag,base):
  R=[r for r in load(tag) if 'job' in r];B=collections.defaultdict(list)
  for r in (load(base) if base else []):
    if 'job' in r and 'err' not in r:B[r['job']].append(r['w'])
  G=collections.defaultdict(list)
  for r in R:G[r['job']].append(r)
  L=[f'# 模擬結果：{tag}'+(f'（對照 {base}）' if base else ''),'','紅藍對戰的「勝率」是藍隊，越接近 50% 越公平；護送是過關率。範圍是 95% 信賴區間。','','| 組別 | 場數 | 勝率 | 範圍 | 目標 | 平均幾分 | 判定 |'+(' 對照 |' if base else ''),'|---|---|---|---|---|---|---|'+('---|' if base else '')]
  bad=[];long=[]
  for name,g,C,O,lo,hi in jobs():
    q=G.get(name);
    if not q:continue
    ok=[r for r in q if 'err' not in r and r.get('end')];n=len(ok);dr=sum(r.get('d',False) for r in ok);k=sum(r['w'] for r in ok);m=n-dr;a,b=wil(k,m);p=k/m*100 if m else 0
    v='不判定' if (lo,hi)==(0,100) else '場數太少' if m<15 else '可以' if lo<=p<=hi else ('**偏低，要調**' if b<lo else '**偏高，要調**' if a>hi else '差一點，場數不夠確定')
    if len(ok)<len(q):bad.append(f"- {name}：{len(q)-len(ok)} 場出錯或沒有正常結束 "+str(next((r['err'] for r in q if 'err' in r),'（超過時間）'))[:200])
    for r in ok:
      s=[f'第 {i+1} 段（{r["k"][i]}）{y-x} 秒' for i,(x,y) in enumerate(zip(r.get('at',[]),r.get('at',[])[1:]+[round(r['t'])])) if y-x>180] if 'at' in r else []
      if s or r['t']>SLOW:long.append(f"- {name}：{r['t']/60:.1f} 分鐘 "+'、'.join(s))
    x=B.get(name);L.append(f"| {name} | {n} | {p:.0f}% | {a:.0f}～{b:.0f}% | {lo}～{hi}% | {sum(r['t'] for r in ok)/max(1,n)/60:.1f} | {v} |"+(f" {sum(x)/len(x)*100:.0f}%（{len(x)} 場）→ {p-sum(x)/len(x)*100:+.0f} |" if base and x else ' — |' if base else ''))
  L+=['','## 出錯的場次','']+(bad or ['沒有'])+['',f'## 拖太久的場次：{len(long)}','']+(long[:15] or ['沒有'])
  def tab(title,D,note=''):
    if D:L.extend(['',f'## {title}','']+([note,''] if note else [])+['| 項目 | 次數 | 比例 | 範圍 |','|---|---|---|---|']+[f"| {k} | {len(v)} | {sum(v)/len(v)*100:.0f}% | {wil(sum(v),len(v))[0]:.0f}～{wil(sum(v),len(v))[1]:.0f}% |" for k,v in sorted(D.items(),key=lambda x:-sum(x[1])/len(x[1]))])
  H=collections.defaultdict(list);K=collections.defaultdict(list);M=collections.defaultdict(list);E=collections.defaultdict(list);TM=collections.defaultdict(list);W=collections.Counter()
  for r in R:
    if 'err' in r:continue
    for c,e in r.get('h',[]):H[c].append(e)
    for c in set(r.get('g',[])):K[c].append(r['w'])
    for c,o in r.get('m',[]):M[c].append(bool(o))
    if 'k' in r and '變' not in r['job']:
      for i,t in enumerate(r['k']):
        if i<r['sec'] or r['w']:E[t].append(True)
        elif i==r['sec']:E[t].append(False);W['研究員死' if r['why']=='sci' else '全隊倒下']+=1
        if i+1<len(r['at']):TM[t].append(r['at'][i+1]-r['at'][i])
  tab('厲鬼逃脫：各職業逃脫率',H);tab('厲鬼逃脫：場上有這種鬼時，人類勝率',K);tab('躲鬼任務：各任務成功率',M);tab('護送：各任務通過率',E,'平均秒數：'+'、'.join(f'{k} {sum(v)/len(v):.0f}' for k,v in TM.items())+f"。失敗原因：{dict(W)}")
  Z=[(r['job'],r['zk']) for r in R if '變殭屍王' in r['job'] and 'zk' in r]
  if Z:L+=['','電腦模擬的「真人殭屍王」每場撲倒：'+'、'.join(f'{j} {sum(z for a,z in Z if a==j)/sum(a==j for a,_ in Z):.1f} 人' for j in dict.fromkeys(a for a,_ in Z))]
  os.makedirs(OUT,exist_ok=True);s='\n'.join(L)+'\n';open(f'{OUT}/{tag}.md','w').write(s);print(s)
a=sys.argv[1:]
if len(a)<2 or a[0] not in('run','show'):print(__doc__)
elif a[0]=='run':asyncio.run(run(a[1],int(a[2]) if len(a)>2 else 40,int(a[3]) if len(a)>3 else 540,a[4] if len(a)>4 else ''))
else:show(a[1],a[2] if len(a)>2 else '')
