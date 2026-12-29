/* ========== 躲鬼任務：規則 ==========
   所有角色都放在 G.humans（人 kind 'h'、鬼 kind 'g'），G.ghosts 永遠是空的。
   人的 state：alive 自由、caught 剛被抓住、jail 在牢裡。hide 是躲在第幾個櫃子（-1 沒躲） */
const HV=6.8,GV=8,CONE=1.15,H_SP=120,G_WALK=84,G_RUN=150,RUN_T=5.5,TIRE_T=3,CATCH_T=1.5,CARRY_K=.72,BREATH=12;
const LEVER_ON=5,COFFIN_T=9,SMOKE={r:2.2,t:7},CHARM={r:5.5,t:4},SHOE_T=3.5;
const isH=u=>u.kind==='h',free=u=>u.kind==='h'&&u.state==='alive',runners=()=>G.humans.filter(isH),foes=()=>G.humans.filter(u=>u.kind==='g');
const uVis=u=>isH(u)?(u.hide>=0?3.2:HV):GV+.3*pw('g','vis');
const uSp=u=>{if(u.stun>0||G.time<WAKE)return 0;if(u.kind==='g')return u.pauseT>0||u.openT>0?0:u.run?(u.tire>0?.72:1)*G_RUN*(1+.015*pw('g','sp')):G_WALK;
  if(u.state==='jail')return 70;if(u.state!=='alive'||u.hide>=0)return 0;return H_SP*(1+.015*pw('h','sp'))*(u.fast>0?1.4:1)*(u.carry?CARRY_K:1)};
function bodyHit(e,x,y){if(e.kind==='g')return false;for(const b of G.humans){if(b===e||b.kind!=='h'||b.state!==e.state||b.hide>=0)continue;const R=e.r+b.r-9,dn=Math.hypot(x-b.x,y-b.y);if(dn<R&&dn<Math.hypot(e.x-b.x,e.y-b.y))return true}return false}

/* ---------- 開局 ---------- */
function mkUnit(i,o){return{kind:'h',i,cls:'archer',name:'路人',pid:null,rem:false,tp:0,color:COLORS[i%COLORS.length],x:0,y:0,r:10,state:'alive',ai:true,item:'',carry:0,pc:0,hide:-1,hideT:0,
  dir:{x:0,y:0},face:Math.PI/2,aim:Math.PI/2,t:0,cdT:0,inv:0,stun:0,fast:0,run:false,runT:0,tire:0,pauseT:0,openT:0,saves:0,done:0,got:0,
  path:[],think:Math.random()*.2,lx:0,ly:0,stuckT:0,nudgeT:0,working:false,noteT:0,brave:Math.random(),...o}}
function far(from,gap,list){let b=null,bd=-1;for(let n=0;n<60;n++){const c=pick(G.cells),p={x:(c%W)*T+T/2,y:((c/W)|0)*T+T/2},d=Math.min(gap*T,...from.map(o=>dist(o,p)))+Math.random()*T;if(list&&list(p))continue;if(d>bd){bd=d;b=p}}return b}
function startMatch(players){
  const conf=okConf(CONF);applyConf(conf);genMap();addFixtures();renderMap();paintFixtures();players=players.slice(0,N_HUMAN);
  const aiN=['小明',...NAMES.slice(1)].filter(n=>!players.some(p=>p.name===n)),cells=[],E=[],cl=shuffle(CLS_KEYS.concat(CLS_KEYS,CLS_KEYS)),sd=bfs(rooms[0].cy*W+rooms[0].cx);let ci=0;
  for(let i=0;i<W*H;i++)if(sd[i]>=0&&!collideW((i%W)*T+T/2,((i/W)|0)*T+T/2,11))cells.push(i);
  G={role:'h',humans:E,ghosts:[],tasks:[],cells,items:[],smk:[],shots:[],mis:null,bag:shuffle(MK.slice()),restT:8,won:0,lost:0,jailP:0,exitOpen:false,exits:null,time:0,parts:[],shake:0,pings:[],fts:[],tr:[],win:false,over:false,running:true,ff:false,spectate:false,pulse:0,hb:0,catchFx:0,itemT:10,diff:pwText(conf),players,solo:players.length===1,conf};
  for(let i=0;i<N_HUMAN;i++){const p=players[i],q=far(E,5);E.push(mkUnit(i,{cls:p?p.cls:cl[i],name:p?p.name:aiN[ci++%aiN.length],pid:p?p.id:null,ai:!p,rem:!!p&&p.id!==ME,x:q.x,y:q.y,lx:q.x,ly:q.y}))}
  for(let i=0;i<N_FOE;i++)addFoe(true);G.player=E.find(e=>e.pid===ME)||E[0];G.cls=G.player.cls;for(let i=0;i<N_ITEM;i++)dropItem();
  beginView();if(!G.solo)netAll(goMsg())}
function addFoe(first){if(foes().length>=FOE_MAX)return;const q=far(G.humans,12),i=G.humans.length,g=mkUnit(i,{kind:'g',name:'鬼',cls:'foe',color:'#d9d4de',x:q.x,y:q.y,lx:q.x,ly:q.y,r:11,pauseT:first?6:2.5});G.humans.push(g);if(!first){fxRing(g.x,g.y,60,'#ff3b55',.8);sfx(null,0,90,260,.7,.08,'sawtooth')}return g}
function dropItem(k){const q=far([...G.items,...G.humans],6);if(q)G.items.push({k:k||pick(['shoe','shoe','smoke','smoke','charm']),x:q.x,y:q.y})}

/* ---------- 任務 ---------- */
function startMis(){if(!G.bag.length)G.bag=shuffle(MK.slice());const k=G.bag.pop(),M=MIS[k],bad=p=>dist(p,{x:JAIL.lx,y:JAIL.ly})<6*T,m={id:G.won+G.lost+1,k,left:M.lim*LIMK,lim:M.lim*LIMK,obj:[],goal:null,zone:null,n:M.n};
  const put=(n,o)=>{for(let i=0;i<n;i++){const p=far(m.obj,16,bad);m.obj.push({x:p.x,y:p.y,st:0,p:0,by:-1,...o})}};
  if(k==='lever'||k==='coffin'||k==='crate'||k==='piece')put(M.n);
  if(k==='charm')put(4);
  if(k==='crate'||k==='piece')m.goal=far(m.obj,14,bad);
  if(k==='evac'){const jl=JAIL.r.rx<RX/2,jt=JAIL.r.ry<RY/2,z=pick([[0,0],[1,0],[0,1],[1,1]].filter(([a,b])=>!(jl===!a&&jt===!b))),hw=(RX/2)*(RW+1),hh=(RY/2)*(RH+1);m.zone={x0:z[0]*hw,y0:z[1]*hh,x1:z[0]*hw+hw,y1:z[1]*hh+hh}}
  G.mis=m;for(const u of G.humans){u.job=null;u.carry=0;u.pc=0}sfx(null,0,520,780,.35,.07);if(G.won===2||G.won===4&&MISN>4){addFoe();addLog('又多了一隻鬼','#ff8ca0',1)}}
const inZone=(o,z)=>o.x>z.x0*T&&o.x<z.x1*T+T&&o.y>z.y0*T&&o.y<z.y1*T+T;
const objLeft=m=>m.obj.filter(o=>o.st!==2).length;
function endMis(ok){const m=G.mis;G.last={k:m.k,ok};for(const u of G.humans){u.carry=0;u.pc=0;u.job=null;u.working=false}
  if(ok){G.won++;addLog(`任務完成！（${G.won}/${MISN}）`,'#5dff9a',1);sfx(null,0,520,1040,.35,.08)}else{G.lost++;addLog('任務失敗，多了一隻鬼','#ff5a70',1);addFoe();sfx(null,0,220,60,.7,.08,'sawtooth')}
  G.mis=null;G.restT=REST;if(ok&&G.won>=MISN)finish(true)}
function misStep(dt){const m=G.mis;if(!m){G.restT-=dt;if(G.restT<=0)startMis();return}
  m.left-=dt;const w=G.humans.filter(u=>u.working&&free(u)),K=1+.05*pw('h','task');
  if(m.k==='lever'){for(const o of m.obj){const on=w.some(u=>dist(u,o)<34);if(on){if(o.p<=0)sfx({x:o.x,y:o.y,kind:'o'},7,300,520,.12,.05);o.p=LEVER_ON}else o.p=Math.max(0,o.p-dt);o.st=o.p>0?1:0}if(m.obj.every(o=>o.st))return endMis(true)}
  if(m.k==='coffin'){for(const o of m.obj){if(o.st===2)continue;const n=w.filter(u=>dist(u,o)<38);o.p+=dt/COFFIN_T*K*Math.min(2.5,n.length);if(o.p>=1){o.p=1;o.st=2;for(const u of n)u.done++;fxRing(o.x,o.y,46,'#c58bff',.7);sfx(null,0,440,880,.2,.06)}}if(!objLeft(m))return endMis(true)}
  if(m.goal)for(const u of G.humans)if(free(u)&&dist(u,m.goal)<44&&(u.carry||u.pc)){for(const o of m.obj)if(o.by===u.i){o.st=2;o.by=-1;u.done++}u.carry=0;u.pc=0;fxRing(m.goal.x,m.goal.y,50,'#5dff9a',.7);sfx(null,0,440,880,.2,.06);if(!objLeft(m))return endMis(true)}
  if(m.k==='piece')for(const o of m.obj)if(o.st===0){const u=G.humans.find(u=>free(u)&&u.hide<0&&dist(u,o)<24&&!(u.i===o.ex&&G.time<o.et));if(u){o.st=1;o.by=u.i;u.pc++;ft(u.x,u.y-30,'碎片','#7fe0ff');sfx(u,8,620,880,.1,.05)}}
  if(m.k==='charm'&&!G.items.some(i=>i.k==='charm')&&!G.humans.some(u=>u.item==='charm')&&!(G.time<(m.ct||0))){m.ct=G.time+6;m.obj.forEach(o=>o.st=0)}
  if(m.k==='charm')for(const o of m.obj)if(o.st===0){o.st=1;G.items.push({k:'charm',x:o.x,y:o.y})}
  if(m.left<=0){if(m.k==='evac'){const L=G.humans.filter(u=>free(u)&&inZone(u,m.zone));for(const u of L){leaveCloset(u);fxRing(u.x,u.y,40,'#ff3b55',.6);jail(u)}if(L.length)addLog(`${L.map(u=>u.name).join('、')} 沒有離開詛咒區`,'#ff8ca0',1);return endMis(runners().some(free))}endMis(false)}}
function finish(win){if(G.over)return;G.win=win;G.over=true;G.running=false;if(!G.solo){G.snapT=0;netAll(snapMsg(true));netAll({t:'end'})}showEnd()}

/* ---------- 櫃子、互動、道具 ---------- */
function leaveCloset(u){if(u.hide<0)return;const c=CLO[u.hide];c.by=-1;c.fx=.5;u.hide=-1;u.x=c.x;u.y=c.y;u.tp++;u.cdT=.35;sfx(u,5,260,180,.1,.05,'triangle')}
function enterCloset(u,i){const c=CLO[i];if(c.by>=0||u.carry)return;c.by=u.i;c.fx=.5;u.hide=i;u.hideT=0;u.x=c.x;u.y=c.y-6;u.tp++;u.cdT=.5;u.working=false;u.dir={x:0,y:0};u.path=[];sfx(u,5,180,260,.1,.05,'triangle');
  for(const g of foes())if(g.stun<=0&&(g.tgt===u&&G.time-(g.sawT||-9)<.7||canSee(g,u)))g.check={i,t:G.time,u:u.i}}      // 鬼親眼看到有人躲進去
const nearCloset=u=>{let b=-1,bd=36;CLO.forEach((c,i)=>{const d=dist(u,c);if(d<bd&&c.by<0){bd=d;b=i}});return b};
const jailed=()=>G.humans.some(u=>u.state==='jail');
/* 身邊可以做什麼：{k:'jail'|'lever'|'coffin'|'crate'|'closet', o} */
function nearAct(u){if(!free(u)||u.hide>=0)return null;const m=G.mis;if(jailed()&&Math.hypot(u.x-JAIL.lx,u.y-JAIL.ly)<34)return{k:'jail'};
  if(m){for(const o of m.obj){const d=dist(u,o);if(m.k==='lever'&&d<34||m.k==='coffin'&&o.st!==2&&d<38)return{k:m.k,o};if(m.k==='crate'&&o.st===0&&d<34&&!u.carry)return{k:'crate',o}}}
  const c=u.carry?-1:nearCloset(u);return c>=0?{k:'closet',i:c}:null}
function act(u,press,hold){if(u.hide>=0){if(press&&u.cdT<=0)leaveCloset(u);u.working=false;return}
  const a=nearAct(u);u.working=!!(a&&hold&&(a.k==='jail'||a.k==='lever'||a.k==='coffin'));if(!a||!press||u.cdT>0)return;
  if(a.k==='crate'){a.o.st=1;a.o.by=u.i;u.carry=1;u.cdT=.4;sfx(u,5,200,300,.1,.05)}else if(a.k==='closet')enterCloset(u,a.i)}
function dropCarry(u){const m=G.mis;if(m)for(const o of m.obj)if(o.by===u.i&&o.st===1&&(m.k==='crate'||m.k==='piece')){o.st=0;o.by=-1;o.x=u.x+(Math.random()-.5)*(u.pc>1?26:4);o.y=u.y+(Math.random()-.5)*(u.pc>1?20:4);if(collideW(o.x,o.y,6)){o.x=u.x;o.y=u.y}o.ex=u.i;o.et=G.time+1.5}u.carry=0;u.pc=0}
function useItem(u){if(!u.item||u.cdT>0||!free(u)||u.hide>=0)return;const k=u.item;u.item='';u.cdT=.4;u.got=G.time;
  if(k==='shoe'){u.fast=SHOE_T;fxRing(u.x,u.y,34,'#7fe0ff',.5);sfx(u,6,420,840,.2,.06)}
  else if(k==='smoke'){G.smk.push({x:u.x,y:u.y,t:SMOKE.t});sfx(u,8,180,90,.35,.07,'triangle')}
  else{const c=Math.cos(u.aim),n=Math.sin(u.aim),D=cast(u.x,u.y,u.aim,CHARM.r*T,opaque,new Set());let b=null,bd=D;for(const g of foes()){const al=(g.x-u.x)*c+(g.y-u.y)*n;if(al>0&&al<bd&&Math.abs((g.x-u.x)*n-(g.y-u.y)*c)<g.r+12){bd=al;b=g}}
    tracer(u.x,u.y,u.x+c*bd,u.y+n*bd,'#ffe08c');sfx(u,8,700,300,.15,.07);if(b)charmHit(b,u)}}
function charmHit(g,u){fxRing(g.x,g.y,50,'#ffe08c',.7,5);fxP(g.x,g.y,{n:20,c:'#ffe08c',sp:140,life:.7,sz:3});u.done++;g.run=false;g.tgt=null;
  if(G.mis&&G.mis.k==='charm'){g.stun=foes().length>1?1.2:8;if(foes().length>1)g.goneT=1.2;addLog(`${u.name} 封住了一隻鬼！`,'#5dff9a',1);endMis(true)}else{g.stun=CHARM.t;addLog(`${u.name} 用符咒定住了鬼`,'#ffe08c',1)}}
function tracer(x,y,x2,y2,c){if(REC)EV.push(['b',Math.round(x),Math.round(y),Math.round(x2),Math.round(y2),c]);G.tr.push({x,y,x2,y2,c,age:0})}
/* 煙霧擋視線；貼很近還是看得到 */
function smoky(x1,y1,x2,y2){for(const s of G.smk){const dx=x2-x1,dy=y2-y1,k=clamp(((s.x-x1)*dx+(s.y-y1)*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(x1+dx*k-s.x,y1+dy*k-s.y)<SMOKE.r*T*.85)return true}return false}
/* 鬼看得到誰：前方扇形，貼很近時四周都看得到；躲在櫃子裡的看不到 */
function canSee(g,u){const d=dist(g,u);if(u.hide>=0&&u.hideT>.1||d>uVis(g)*T||d>1.4*T&&angDiff(Math.atan2(u.y-g.y,u.x-g.x),g.face)>CONE)return false;return los(g.x,g.y,u.x,u.y)&&(d<1.1*T||!smoky(g.x,g.y,u.x,u.y))}
function noise(x,y,R){G.pings.push({x,y,R:R*T,age:0});for(const g of foes())if(Math.hypot(g.x-x,g.y-y)<R*T&&!g.tgt&&!g.check)g.heard={x:x+(Math.random()-.5)*70,y:y+(Math.random()-.5)*70,t:G.time}}

/* ---------- 被抓、牢房 ---------- */
function grab(u,g){if(u.state!=='alive'||u.inv>0)return;dropCarry(u);if(u.hide>=0){CLO[u.hide].by=-1;CLO[u.hide].fx=1;u.hide=-1;u.x=clamp(u.x,T,W*T);u.tp++}u.state='caught';u.t=CATCH_T;u.working=false;u.dir={x:0,y:0};u.path=[];g.pauseT=CATCH_T+.8;g.run=false;g.tgt=null;g.check=null;g.last=null;g.done++;hitFx(u,g);shakeFor(.8,u);addLog(`${u.name} 被鬼抓到了`,'#ff8ca0',1);sfx(null,0,300,60,.6,.08,'sawtooth')}
function jail(u){dropCarry(u);u.state='jail';u.t=G.time;u.working=false;u.stun=0;u.fast=0;u.x=JAIL.x+(Math.random()-.5)*50;u.y=JAIL.y+(Math.random()-.5)*20;u.tp++;u.path=[];u.job=null}
/* 一次救一個，關最久的先出來 */
const nextOut=()=>G.humans.reduce((a,u)=>u.state==='jail'&&(!a||u.t<a.t)?u:a,null);
function rescue(by){const L=[nextOut()];for(const u of L){u.state='alive';u.inv=4;u.x=JAIL.lx+(Math.random()-.5)*46;u.y=JAIL.ly+(Math.random()-.5)*12;u.tp++;u.think=0;u.fast=2.5}for(const u of by){u.saves+=L.length;u.inv=Math.max(u.inv,2)}
  addLog(`${by.map(u=>u.name).join('、')} 救出了 ${L[0].name}！`,'#5dff9a',1);fxRing(JAIL.lx,JAIL.ly,70,'#5dff9a',.9,4);sfx(null,0,440,990,.3,.08);noise(JAIL.lx,JAIL.ly,9)}

/* ---------- 主更新 ---------- */
function step(dt){STEP_DT=dt;G.time+=dt;trailStep();const E=G.humans;for(const u of E)if(u.rem){u.rx=u.x;u.ry=u.y}
  for(const p of G.pings)p.age+=dt;G.pings=G.pings.filter(p=>p.age<1.6);for(const s of G.smk)s.t-=dt;G.smk=G.smk.filter(s=>s.t>0);for(const c of CLO)c.fx=Math.max(0,c.fx-dt);
  if(G.time>=WAKE)misStep(dt);if(!G.running)return;
  for(const u of E){for(const k of['cdT','inv','stun','fast','tire','pauseT'])if(u[k]>0)u[k]=Math.max(0,u[k]-dt);
    if(u.kind==='g'){if(u.goneT>0){u.goneT-=dt;if(u.goneT<=0)u.out=true}if(G.time>=WAKE&&u.stun<=0&&u.pauseT<=0)aiG(u,dt);else u.dir={x:0,y:0};const sp=uSp(u);if(sp>0)moveEnt(u,u.dir.x,u.dir.y,sp,dt);continue}
    if(u.state==='caught'){u.t-=dt;if(u.t<=0)jail(u);continue}
    if(G.time<WAKE){u.dir={x:0,y:0};u.working=false;if(u.in)doneIn(u.in);if(!u.ai)u.face=u.aim;continue}
    if(u.hide>=0){u.hideT+=dt;if(u.hideT>BREATH&&!(G.time<u.brT)){u.brT=G.time+3.5;noise(u.x,u.y,6);sfx(u,7,140,110,.4,.05,'triangle');if(!u.ai)addLog('躲太久了，喘氣聲會引來鬼','#ffb347',1,u)}}
    if(u.ai)(u.state==='jail'?aiJail:aiH)(u,dt);else playerU(u);
    if(!u.rem){const sp=uSp(u);if(sp>0&&!u.working){const f=u.face;moveEnt(u,u.dir.x,u.dir.y,sp,dt);if(!u.ai||u.aimOn)u.face=f}}
    if(free(u)&&u.hide<0&&!u.item&&G.time-(u.got||-9)>.6)for(const it of G.items)if(Math.hypot(it.x-u.x,it.y-u.y)<22){u.item=it.k;G.items=G.items.filter(x=>x!==it);ft(u.x,u.y-30,ITM[it.k].name,ITM[it.k].c);sfx(u,0,620,880,.09,.05);break}}
  if(E.some(u=>u.out)){for(const u of E)if(u.out)fxP(u.x,u.y,{n:30,c:'#d9d4de',sh:'smoke',add:false,sp:60,life:1,sz:5,grow:9});dropFoe()}
  for(const g of foes())if(g.stun<=0&&g.pauseT<=0)for(const u of E)if(free(u)&&u.hide<0&&u.inv<=0&&dist(g,u)<g.r+u.r+7&&los(g.x,g.y,u.x,u.y)){grab(u,g);break}
  /* 救人 */
  {const by=jailed()?E.filter(u=>free(u)&&u.working&&Math.hypot(u.x-JAIL.lx,u.y-JAIL.ly)<36):[];if(by.length){G.jailP+=dt/RESCUE_T*(1+.05*pw('h','task'))*(1+.5*(Math.min(3,by.length)-1));if(Math.random()<dt*1.2)noise(JAIL.lx,JAIL.ly,6);if(G.jailP>=1){G.jailP=0;rescue(by)}}else G.jailP=Math.max(0,G.jailP-dt*.5)}
  G.itemT-=dt;if(G.itemT<=0){G.itemT=9;if(G.items.length<N_ITEM)dropItem()}
  for(const u of E)if(u.rem&&(Math.abs(u.x-u.rx)>.01||Math.abs(u.y-u.ry)>.01))u.tp++;
  if(!E.some(u=>isH(u)&&u.state!=='jail'))finish(false)}
/* 被封住的鬼離場：鬼都排在名單最後，拿掉以後重新編號 */
function dropFoe(){G.humans=G.humans.filter(u=>!u.out);G.humans.forEach((u,i)=>{u.i=i;if(u.kind==='g')u.aware={}});for(const u of G.humans)if(u.kind==='h')u.aware={}}
const newGame=()=>startMatch([{id:ME,name:'你',cls:pick(CLS_KEYS)}]);
window.__new=newGame;      // 測試用：全 AI 對打
