/* ========== 護送研究員：路線、任務和主流程 ==========
   G.humans 是隊員，最後一個是研究員（sci）。state：alive 活著、down 倒地等救、gone 死了、king 真人死後變成殭屍王（本體在 G.zs，z.own 指回這個人）。
   路線：從一個角落走到對角。用「離起點多遠」把地圖切成 5 段，做完一段的任務，研究員才往下一段走。隊員可以到處跑 */
const HV=HUM.war,H_SP=HUM.sp;
const alive=u=>u.state==='alive',wpnOf=u=>WPN[(held(u)||{}).k]||{},pistolNew=()=>({k:'pistol',a:WPN.pistol.ammo}),sciOf=()=>G.humans.find(u=>u.sci),men=()=>G.humans.filter(u=>!u.sci),roster=()=>men().filter(u=>!u.res||u.sv>1),NRES=2;      // NRES 預留幾個倖存者的位置，救到才算進隊伍
const uVis=u=>u.state==='king'?HV+1.5:HV+(u.sci?0:wpnOf(u).scope||0);
/* 被殭屍貼住會走不快，但不會完全卡住 */
const uSp=u=>u.state!=='alive'||u.stun>0||G.time<WAKE?0:(u.sci?H_SP*.88:H_SP)*(1+.015*pw('h','sp'))*(u.useT>0?.5:1)*(u.sci?1:wpnOf(u).slow||1)*(u.grab>0?Math.max(.55,1-.13*u.grab):1)*(u.carry?CARRY:1);
function mkUnit(i,o){return{kind:'h',side:'h',i,sci:false,cls:'archer',name:'路人',pid:null,rem:false,tp:0,color:COLORS[i%COLORS.length],x:0,y:0,r:10,hp:20,maxHp:20,state:'alive',ai:true,sl:[pistolNew(),null,null,null],sel:0,rlT:0,arm:0,gear:'grenade',gcd:0,pois:0,grab:0,
  dir:{x:0,y:0},face:Math.PI/2,aim:Math.PI/2,aimD:0,t:0,rv:0,cdT:0,sw:0,useT:0,inv:0,stun:0,hurtFx:0,kills:0,deaths:0,saves:0,carry:0,sv:0,res:false,ki:-1,kw:'',rs:0,wind:0,dash:0,da:0,dn:0,sk:0,kst:0,kbw:0,zid:0,zk:0,path:[],think:Math.random()*.2,lx:0,ly:0,stuckT:0,nudgeT:0,working:false,noteT:0,...o}}
/* ---------- 路線 ---------- */
/* 起點和終點是對角的兩間。d 離起點幾格、off 偏離最短路線多少、seg 第幾段 */
function mkRoute(cells){const R=[0,RX-1,RX*(RY-1),RX*RY-1],i=rnd(0,3),near=r=>cells.reduce((a,c)=>{const p=cellXY(c),q=Math.hypot(p.x-r.cx*T-16,p.y-r.cy*T-16);return q<a[1]?[c,q]:a},[0,1e9])[0],start=near(rooms[R[i]]),goal=near(rooms[R[3-i]]),d=bfsRaw(start),e=bfsRaw(goal),D=d[goal],off=new Int16Array(W*H),seg=new Int8Array(W*H).fill(-1);
  for(let c=0;c<W*H;c++)if(d[c]>=0){off[c]=d[c]+e[c]-D;seg[c]=Math.min(SECS-1,(d[c]*SECS/D)|0)}
  return{start,goal,D,d,off,seg}}
/* 在第 k 段找放東西的空地：ok(格子) 是額外條件，離已經放的東西至少 gap 格 */
function spotIn(R,k,ok,used,gap=4){const L=shuffle(G0CELLS.filter(c=>R.seg[c]===k)),free=c=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(!walk(c%W+i,((c/W)|0)+j)||R.seg[c+j*W+i]!==k)return false;return true},far=(c,m)=>used.every(q=>Math.hypot(c%W-q%W,((c/W)|0)-((q/W)|0))>=m);
  for(const[a,b,f]of[[1,gap,1],[1,gap*.5,1],[0,gap*.5,1],[0,1,0]])for(const c of L)if((!a||ok(c))&&far(c,b)&&(!f||free(c))){used.push(c);return c}
  const c=L[0]??R.start;used.push(c);return c}
let G0CELLS=[];
/* 每一段抽一種任務：第一段簡單一點；最後一段固定撤離 */
function mkMissions(R){const kinds=[...rollMis(),'evac'];const tasks=[],used=[R.start];
  const obj=(c,name)=>{const p=cellXY(c);tasks.push({tx:c%W,ty:(c/W)|0,x:p.x,y:p.y,big:false,name,prog:0,done:false});return tasks.length-1},left=(c,k)=>R.D*(k+1)/SECS-R.d[c];      // 離這一段的終點還有幾格
  const mis=kinds.map((t,k)=>{const M0=MIS[t],m={t,obj:[],parts:[]};
    if(t==='evac'){used.push(R.goal);m.pad=cellXY(R.goal);m.obj=[obj(spotIn(R,k,c=>{const q=Math.hypot(c%W-R.goal%W,((c/W)|0)-((R.goal/W)|0));return q>=2.5&&q<5.5},used,2),M0.obj)];return m}
    if(t==='sw')for(let i=0;i<2;i++)m.obj.push(obj(spotIn(R,k,c=>left(c,k)<13&&R.off[c]<=22,used,8),M0.obj));
    else m.obj=[obj(spotIn(R,k,c=>left(c,k)<8&&R.off[c]<=10,used),M0.obj)];
    if(t==='parts'||t==='fuel'){const q=bfsRaw(tileOf(tasks[m.obj[0]]));for(let i=0;i<M0.n;i++){const p=cellXY(spotIn(R,k,c=>R.off[c]<=24&&(t==='parts'||q[c]>=9&&q[c]<=22),used,t==='fuel'?5:7));m.parts.push({x:p.x,y:p.y,got:false,by:-1})}}
    if(t==='cart')m.path=cartPath(R,k,tileOf(tasks[m.obj[0]]));
    return m});
  R.used=used;return{mis,tasks}}
/* ---------- 開局 ---------- */
function startMatch(players){
  players=rollCls(players);const conf=matchConf();applyConf(conf);genMap(conf.map);renderMap();
  const sd=bfs(rooms[0].cy*W+rooms[0].cx),cells=[];for(let i=0;i<W*H;i++)if(sd[i]>=0&&!collideW((i%W)*T+T/2,((i/W)|0)*T+T/2,11))cells.push(i);G0CELLS=cells;
  const R=mkRoute(cells),{mis,tasks}=mkMissions(R),E=[],names=shuffle(['小明',...NAMES.slice(1)].filter(n=>!players.some(p=>p.name===n))),cl=shuffle(CLS_KEYS.concat(CLS_KEYS));
  const ps=players.slice(0,N_HUMAN),took=ps.map(p=>GEAR[p.gear]?p.gear:null),left=shuffle(GEARS.filter(k=>!took.includes(k)).concat(shuffle(GEARS.slice())));
  G={role:'h',humans:E,ghosts:[],zs:[],dec:[],gz:[],hooks:[],mush:[],traps:[],tasks,cells,route:R,mis,sec:0,secT:0,hot:false,stay:false,evT:0,heli:0,king:null,kings:0,kingDead:false,parts0:0,spT:0,zfT:0,moan:3,kills:0,items:[],done:0,exitOpen:false,exits:null,time:0,parts:[],shake:0,pings:[],fts:[],tr:[],win:false,why:'',saved:0,over:false,running:true,ff:false,spectate:false,pulse:0,hb:0,catchFx:0,diff:pwText(conf),players,solo:players.length===1,conf};
  const sp=cells.filter(c=>R.d[c]>=0&&R.d[c]<7&&R.seg[c]===0),take=()=>{let q=null;for(let n=0;n<50;n++){q=cellXY(pick(sp));if(!E.some(u=>dist(u,q)<(n<30?30:12)))break}return q};
  for(let i=0;i<=N_HUMAN+NRES;i++){const p=i<N_HUMAN?ps[i]:null,sci=i===N_HUMAN+NRES,res=i>=N_HUMAN&&!sci,q=take(),hp=sci?SCI_HP:BASE_HP+pw('h','hp');E.push(mkUnit(i,sci?{sci:true,cls:'priest',name:'研究員',color:'#e8ecf2',x:q.x,y:q.y,lx:q.x,ly:q.y,hp,maxHp:hp,sl:[null,null,null,null]}:{cls:p?p.cls:cl[i%cl.length],name:p?p.name:names[i%names.length],pid:p?p.id:null,ai:!p,rem:!!p&&p.id!==ME,x:q.x,y:q.y,lx:q.x,ly:q.y,hp,maxHp:hp,gear:p&&took[i]||left.shift()||pick(GEARS),gcd:3,...(res?{state:'gone',res:true}:{})}))}
  /* 第一段附近放足夠的槍，大家很快就有得用；之後每段的補給在換段時放 */
  const guns=shuffle(['rifle','rifle','shotgun','shotgun','mg','rifle','sniper','shotgun','rifle']).slice(0,Math.max(3,Math.round((N_HUMAN+1)*Math.min(1.2,LOOT_X))));for(const k of guns)lay(k,0,c=>R.d[c]>2&&R.d[c]<16);supply(0);
  G.player=E.find(e=>e.pid===ME)||E[0];G.cls=G.player.cls;secStart();beginView();if(!G.solo)netAll(goMsg())}
function lay(k,s,ok){const L=G.cells.filter(c=>G.route.seg[c]===s&&ok(c));for(let n=0;n<40;n++){const p=cellXY(pick(L.length?L:G.cells.filter(c=>G.route.seg[c]===s)));if(n<30&&G.items.some(i=>Math.hypot(i.x-p.x,i.y-p.y)<1.4*T))continue;G.items.push({k,a:WPN[k].ammo||0,x:p.x,y:p.y});return}}
function supply(s){const f=.45+.55*N_HUMAN/8,n=v=>Math.max(1,Math.round(v*LOOT_X*f)),L=[...Array(n(6)).fill('ammo'),...Array(n(3)).fill('med'),...Array(n(1.4)).fill('armor')];if(s)for(let i=0;i<n(2.6);i++)L.push(pick(['rifle','shotgun','mg','sniper','rifle','shotgun','mg']));const lo=Math.min(...G.cells.filter(c=>G.route.seg[c]===s).map(c=>G.route.d[c]));
  L.forEach((k,i)=>lay(k,s,c=>G.route.off[c]<=24&&(i%3>0||G.route.d[c]<lo+11)))}
/* ---------- 任務進行 ---------- */
const misNow=()=>G.mis[G.sec],mainObj=()=>G.tasks[misNow().obj[0]];
/* 幫忙的人越多越快：每人多 35%，最多算 2 人 */
function workOn(t,sec,dt,sci){const S=sciOf(),on=sci?alive(S)&&dist(S,t)<34&&G.time-(S.hitT??-9)>1:false,L=men().filter(u=>alive(u)&&u.working&&dist(u,t)<40),n=L.length;if(sci?!on:!n)return false;t.prog=Math.min(1,t.prog+dt/sec*(sci?1+.35*Math.min(2,n):.65+.35*Math.min(3,n)));
  t.nz=(t.nz||0)-dt;if(t.nz<=0){t.nz=1.4;snd('tinker',t,8)}if(t.prog>=1){t.done=true;fxRing(t.x,t.y,50,'#5dff9a',.8,4);sfx(null,0,660,990,.25,.07);return'done'}return true}
function missionStep(dt){const m=misNow(),K=MIS[m.t],S=sciOf(),t=mainObj(),close=(o,r)=>G.humans.some(u=>alive(u)&&dist(u,o)<r*T);let fin=false;
  if(m.t==='hack'){const w=!t.done&&workOn(t,K.sec,dt,true);if(w)G.hot=true;fin=t.done}
  else if(m.t==='parts'){for(const p of m.parts)if(!p.got){const u=men().find(u=>alive(u)&&dist(u,p)<26);if(u){p.got=true;G.hot=true;const n=m.parts.filter(p=>!p.got).length;ft(u.x,u.y-34,'撿到零件','#ffd98a');sfx(null,0,620,930,.12,.06);addLog(n?`${u.name} 撿到零件，還差 ${n} 個`:'零件到齊了，保護研究員修發電機','#ffd98a',1)}}
    if(m.parts.every(p=>p.got)){workOn(t,K.sec,dt,true);fin=t.done}}
  else if(NEWMIS[m.t])fin=NEWMIS[m.t](m,t,dt,S);
  else if(m.t==='king'){if(!m.on&&close(t,9)){m.on=true;G.hot=true;G.kingDead=false;if(!G.king)spawnKing(null,t)}
    if(m.on&&!G.king){if(!m.say){m.say=true;addLog('打倒他了，保護研究員採集樣本','#5dff9a',1)}workOn(t,K.sec,dt,true);fin=t.done}}
  else if(m.t==='sw'){for(const i of m.obj)if(!G.tasks[i].done&&workOn(G.tasks[i],K.sec,dt,false)){G.hot=true}fin=m.obj.every(i=>G.tasks[i].done)}
  else{if(!t.done){if(workOn(t,K.sec,dt,true)==='done'){G.evT=EVAC_T;G.hot=true;G.say=0;addLog(`直升機 ${EVAC_T} 秒後到，守住停機坪`,'#ffd98a',1)}}
    else if(G.evT>0){G.evT-=dt;if(G.evT<=0){G.evT=0;G.heli=.01;addLog('直升機到了！快帶研究員上去','#5dff9a',1);sfx(null,0,440,880,.5,.09,'triangle')}}
    else{G.heli=Math.min(1,G.heli+dt/2);if(G.heli>=1){for(const u of G.humans)u.aboard=alive(u)&&dist(u,m.pad)<2.4*T;if(S.aboard){G.evB=(G.evB||0)+dt;const L=men().filter(alive);if(L.every(u=>u.aboard)||G.evB>12){G.win=true;G.saved=L.filter(u=>u.aboard).length;G.fall={x:m.pad.x,y:m.pad.y};G.over=true;G.running=false;finale();return}}}}}
  if(fin&&m.t!=='evac')nextSec()}
/* 這一段完成：補給、活著的人回一點血 */
function nextSec(){snd('gate',null);G.sec++;G.secT=G.time;G.hot=false;G.kingDead=false;swapSave();supply(G.sec);secStart();addLog(`任務完成，往第 ${G.sec+1} 段前進`,'#5dff9a',1);
  for(const u of men())if(alive(u))u.hp=Math.min(u.maxHp,u.hp+Math.round(u.maxHp*.2));
  G.kAt=G.sec<SECS-1&&G.mis[G.sec].t!=='king'&&Math.random()<KP||G.sec===SECS-1&&Math.random()<KP?G.time+14+Math.random()*16:0}
/* ---------- 主更新 ---------- */
function step(dt){STEP_DT=dt;G.time+=dt;trailStep();unstack(dt);const E=G.humans;for(const u of E)if(u.rem){u.rx=u.x;u.ry=u.y}
  if(G.kAt&&G.time>G.kAt){G.kAt=0;if(!G.king)spawnKing()}
  for(const u of E){if(u.useT>0&&(held(u)||{}).k!=='med')u.useT=0;      // 換了武器就不包了，馬上可以開槍
    for(const k of['cdT','useT','rlT','inv','stun','hurtFx','sw','gcd','dash','rs'])if(u[k]>0){const was=u[k];u[k]=Math.max(0,u[k]-dt);
        if(k==='useT'&&u.useT===0&&was>0&&alive(u)){const s=held(u);if(s&&s.k==='med'){const a=Math.min(WPN.med.heal,u.maxHp-u.hp);u.hp+=a;u.pois=0;u.sl[u.sel]=null;ft(u.x,u.y-30,'+'+a,'#5dff9a');fxP(u.x,u.y,{n:12,c:'#5dff9a',sh:'plus',sp:40,up:50,life:1,sz:3,jit:18,drag:1});sfx(u,5,520,780,.2,.06)}}}
    if(u.rlT>0&&u.sel!==0)u.rlT=0;else if(u.rlT===0&&u.rl0&&u.sl[0]){u.sl[0].a=WPN.pistol.ammo;snd('click',u,3)}u.rl0=u.rlT>0;
    if(u.state==='down'){const L=E.filter(q=>q!==u&&alive(q)&&q.working&&downNear(q)===u);if(L.length){if(u.sv===1)G.hot=true;u.rv+=dt/(u.sv===1?6:DOWN.need)*(1+.4*(L.length-1));if(u.rv>=1){for(const q of L)q.saves++;standUp(u,0);continue}}else u.rv=Math.max(0,u.rv-dt*.3);
      if(!L.length&&u.sv!==1)u.t-=dt;if(u.t<=0){if(u.sci){u.state='gone';return lose('sci')}die(u)}if(u.in)doneIn(u.in);continue}
    if(u.state==='king'){kingU(u,dt);continue}
    if(!alive(u)){if(u.state==='gone'&&u.kw&&!u.ai&&!(u.rs>0))toKing(u,u.kw);if(u.in)doneIn(u.in);continue}
    if(G.time<WAKE){u.dir={x:0,y:0};if(u.in)doneIn(u.in);if(!u.ai)u.face=u.aim;continue}
    if(u.sci)aiSci(u,dt);else if(u.ai)aiMan(u,dt);else playerU(u);
    if(!u.sci&&!u.sl[u.sel])u.sel=0;
    if(u.ai&&!giveWay(u,dt)&&!u.kite)apart(u);
    if(!u.rem){const sp=uSp(u);if(sp>0){const f=u.face;moveEnt(u,u.dir.x,u.dir.y,sp,dt);if(!u.ai||u.aimOn)u.face=f}}
    if(!u.sci)for(const it of G.items)if(Math.hypot(it.x-u.x,it.y-u.y)<PICK_R&&!(it.by===u.i&&G.time<it.bt)&&(it.k==='armor'?wear(u,it):takeItem(u,it)))break}
  gearStep(dt);hordeStep(dt);kingSync();kingMoves(dt);missionStep(dt);if(!G.running)return;
  /* 朋友看到的殭屍比較舊：留一小段位置紀錄，讓他打得準 */
  G.ztT=(G.ztT||0)-dt;if(G.ztT<=0&&!G.solo){G.ztT=.06;for(const z of G.zs){const L=z.tr||(z.tr=[]);L.unshift([z.x,z.y]);if(L.length>4)L.length=4}}
  for(const u of E)if(u.rem&&(Math.abs(u.x-u.rx)>.01||Math.abs(u.y-u.ry)>.01))u.tp++;
  if(!men().some(alive))lose('team')}
function lose(w){if(G.over)return;G.why=w;G.win=false;G.over=true;G.running=false;finale()}
const newGame=()=>startMatch([{id:ME,name:'你',side:'h',cls:pick(CLS_KEYS),gear:''}]);
window.__new=newGame;
/* ---------- 推電源車、清除巢穴、搬燃料桶、救倖存者。都是傳回 true 代表做完 ---------- */
/* 車走的路：從這一段的前面推到接電的地方，約 15～22 格 */
function cartPath(R,k,to){const q=bfsRaw(to),L=G0CELLS.filter(c=>R.seg[c]===k&&q[c]>=15&&q[c]<=22&&R.off[c]<=14&&R.d[c]<R.d[to]),M0=L.length?L:G0CELLS.filter(c=>q[c]>=13&&q[c]<=20&&R.off[c]<=24);const s=M0.length?pick(M0):R.start;return[s,...buildPath(bfsRaw(s),to)]}
const cartAt=m=>{const f=clamp(m.cp||0,0,1)*(m.path.length-1),i=Math.min(m.path.length-2,f|0),a=cellXY(m.path[Math.max(0,i)]),b=cellXY(m.path[Math.min(m.path.length-1,i+1)]),k=f-i;return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,a:Math.atan2(b.y-a.y,b.x-a.x)}};
const nests=()=>G.zs.filter(z=>z.t==='nest'),stuckMen=()=>men().filter(u=>u.sv===1||u.sv===2);
/* 換任務種類時，兩邊都要做的事 */
function setMis(k,t){const m=G.mis[k];m.t=t;m.parts=[];m.obj=m.obj.slice(0,1);G.tasks[m.obj[0]].name=MIS[t].obj}
/* 隊友死得多：下一段比較容易變成救倖存者 */
function swapSave(){const k=G.sec;if(k<SECS-1&&G.mis[k].t!=='save'&&!G.mis.some((m,i)=>m.t==='save'&&i<k)&&men().filter(u=>!u.res&&!onField(u)).length>=2&&Math.random()<.7){for(let i=k+1;i<SECS-1;i++)if(G.mis[i].t==='save')return;setMis(k,'save')}}
/* 一段開始：放巢穴、放倖存者 */
function secStart(){const m=misNow(),K=MIS[m.t],k=G.sec,far=c=>G.route.off[c]<=24;
  if(m.t==='nests')for(let i=0;i<K.n;i++){const p=cellXY(spotIn(G.route,k,far,G.route.used,8)),hp=Math.round(NEST.hp*(N_HUMAN+1)*HX[HARD].king);G.zs.push(mkZ('nest',p.x,p.y,{hp,mh:hp,v:0,nt:1}))}
  if(m.t==='save')men().filter(u=>u.res&&!u.sv).slice(0,K.n).forEach(u=>{const p=cellXY(spotIn(G.route,k,far,G.route.used,12));Object.assign(u,{state:'down',sv:1,t:99,rv:0,hp:0,x:p.x,y:p.y,lx:p.x,ly:p.y,sl:[pistolNew(),{k:pick(['rifle','shotgun','mg']),a:0},null,null]});u.sl[1].a=WPN[u.sl[1].k].ammo*2;u.tp++})}
const NEWMIS={
  cart(m,t,dt){const c=cartAt(m),L=men().filter(u=>alive(u)&&!u.carry&&dist(u,c)<CART.near*T),Z=G.zs.filter(z=>z.hp>0&&dist(z,c)<z.r+24);m.n=L.length;m.bk=Z.length>=CART.stop||Z.some(z=>z.kt)?1:0;
    if(L.length){G.hot=true;if(!m.bk){m.cp=(m.cp||0)+(CART.sp[0]+CART.sp[1]*Math.min(CART.most,L.length))*dt/((m.path.length-1)*T);t.nz=(t.nz||0)-dt;if(t.nz<=0){t.nz=1.1;snd('tinker',c,8)}}}
    if(m.cp>=1){t.done=true;t.prog=1;fxRing(t.x,t.y,50,'#5dff9a',.8,4);return true}t.prog=m.cp||0;return false},
  nests(m,t){const n=nests().length;t.prog=1-n/MIS.nests.n;if(n)return false;t.done=true;return true},
  fuel(m,t){for(const p of m.parts){if(p.got||p.by<0)continue;const u=G.humans[p.by];if(!u||!alive(u)||!u.carry){p.by=-1;if(u)u.carry=0;continue}p.x=u.x;p.y=u.y;
      if(dist(u,t)<46){p.got=true;p.by=-1;u.carry=0;u.eW=true;const n=m.parts.filter(p=>!p.got).length;t.prog=1-n/m.parts.length;ft(u.x,u.y-34,'送到了','#5dff9a');sfx(null,0,620,930,.12,.06);addLog(n?`${u.name} 送到一桶燃料，還差 ${n} 桶`:'燃料加滿，發電機啟動了','#ffd98a',1)}}
    if(!m.parts.every(p=>p.got))return false;t.done=true;fxRing(t.x,t.y,50,'#5dff9a',.8,4);return true},
  save(m,t,dt,S){for(const u of stuckMen())if(u.sv===2&&alive(u)&&alive(S)&&dist(u,S)<4.5*T){u.sv=3;ft(u.x,u.y-34,'加入隊伍','#5dff9a');addLog(`${u.name} 加入隊伍了`,'#5dff9a',1);sfx(null,0,620,930,.12,.06)}
    if(stuckMen().length)return false;t.done=true;return true}};
/* 搬燃料桶：按一下搬起來，再按一下放下 */
const fuelNear=u=>misNow().t==='fuel'?misNow().parts.find(p=>!p.got&&p.by<0&&dist(u,p)<34):null;
function lift(u,p){if(u.carry||!alive(u))return;p.by=u.i;u.carry=1;u.useT=0;G.hot=true;sfx(u,6,220,300,.12,.05);ft(u.x,u.y-34,'搬起來了','#ffd98a')}
function putDown(u){if(!u.carry)return;u.carry=0;for(const p of misNow().parts)if(p.by===u.i)p.by=-1;sfx(u,6,260,160,.12,.05)}
