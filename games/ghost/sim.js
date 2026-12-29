function spawnItem(){const used=new Set(G.items.map(i=>i.ty*W+i.tx));const c=G.itemCands.filter(i=>!used.has(i)&&!G.humans.some(h=>h.state==='alive'&&Math.hypot(h.x-((i%W)*T+T/2),h.y-(((i/W)|0)*T+T/2))<3*T));if(!c.length)return;const i=pick(c),tx=i%W,ty=(i/W)|0;G.items.push({tx,ty,x:tx*T+T/2,y:ty*T+T/2,type:pick(ITEM_KEYS),age:0})}
function useItem(h){const sfx0=(...a)=>sfx(h,6,...a);const k=h.item;if(!k||h.state!=='alive')return false;
  if(k==='heal'){if(h.hp>=h.maxHp){if(!h.ai)ft(h.x,h.y-30,'血量已滿','#aaa');return false}const a=Math.min(4,h.maxHp-h.hp);h.hp+=a;fxP(h.x,h.y,{n:14,c:'#5dff9a',sh:'plus',sp:40,up:50,life:1,sz:3,jit:18,drag:1});fxRing(h.x,h.y,30,'#5dff9a',.6);ft(h.x,h.y-30,'+'+a,'#5dff9a');sfx0(520,780,.2,.06)}
  else if(k==='speed'){h.adrT=4;fxRing(h.x,h.y,36,'#7fe0ff',.5);fxP(h.x,h.y,{n:16,c:'#7fe0ff',sh:'line',sp:260,life:.4,sz:2});ft(h.x,h.y-30,'腎上腺素！','#7fe0ff');sfx0(600,1200,.18,.06)}
  else{G.smokes.push({x:h.x,y:h.y,age:0});fxP(h.x,h.y,{n:26,c:'#9a90b0',sh:'smoke',add:false,sp:110,life:2.2,sz:9,grow:14,drag:2.2});let n=0;for(const g of G.ghosts)if(dist(g,h)<2.5*T){blindGhost(g,3,.45,'煙霧！',h);n++}ft(h.x,h.y-30,'煙霧彈！','#d6c8ff');sfx0(200,90,.3,.06,'triangle')}
  h.item=null;addLog(`使用了「${ITEMS[k].name}」`,ITEMS[k].c,1,h);return true}
function bodyHit(e,x,y){
  const test=b=>{const R=e.r+b.r,dn=Math.hypot(x-b.x,y-b.y);return dn<R&&dn<Math.hypot(e.x-b.x,e.y-b.y)};
  for(const b of G.humans){if(b===e||b.state!=='alive')continue;if(e.kind==='g'&&phase(b))continue;if(test(b))return true}
  for(const q of G.ghosts){if(q===e)continue;if(e.kind==='h'&&phase(e))continue;if(test(q))return true}
  if(e.kind==='g')for(const w of G.barriers){const R=BAR_R*T+e.r,dn=Math.hypot(x-w.x,y-w.y);if(dn<R&&dn<Math.hypot(e.x-w.x,e.y-w.y))return true}
  if(e.kind==='g')for(const w of G.wards){const R=WARD_R*T+e.r,dn=Math.hypot(x-w.x,y-w.y);if(dn<R&&dn<Math.hypot(e.x-w.x,e.y-w.y))return true}
  return false}
/* ---------- 遊戲狀態 ---------- */
function placeCargo(tasks,spawnRooms){const start=rooms[0].cy*W+rooms[0].cx;
  // 搬運任務：A 點與 B 點的走路距離至少 CARGO_MIN 格
  const cargos=[];{gridVer++;const okRooms=rooms.filter(r=>!spawnRooms.includes(r)),used=new Set(tasks.map(t=>t.ty*W+t.tx)),names=shuffle(CARGO_N.slice()),fxs=shuffle(Object.keys(CARGO_FX));
    const freeIn=r=>{const c=[];for(let y=r.y0+1;y<r.y0+RH-1;y++)for(let x=r.x0+1;x<r.x0+RW-1;x++){const i=y*W+x;if(grid[y][x]===0&&!used.has(i)&&D4.every(([dx,dy])=>grid[y+dy][x+dx]===0))c.push(i)}return c};
    for(let k=0;k<N_CARGO;k++){let best=null;
      for(let tr=0;tr<12;tr++){const ra=pick(okRooms),ca=freeIn(ra);if(!ca.length)continue;const a=pick(ca),da=bfsRaw(a);
        for(const rb of shuffle(okRooms.slice()).slice(0,8)){if(rb===ra)continue;const cb=freeIn(rb);if(!cb.length)continue;const b=pick(cb);if(da[b]<0)continue;if(!best||da[b]>best.d)best={a,b,d:da[b]}}
        if(best&&best.d>=CARGO_MIN)break}
      if(!best)continue;used.add(best.a);used.add(best.b);
      cargos.push({name:names[k],fx:fxs[k],col:CARGO_C[k%CARGO_C.length],x:(best.a%W)*T+T/2,y:((best.a/W)|0)*T+T/2,bx:(best.b%W)*T+T/2,by:((best.b/W)|0)*T+T/2,btx:best.b%W,bty:(best.b/W)|0,len:best.d,state:'hidden',carrier:null,courier:null})}}
  gridVer++;return cargos}
const newGame=(role,cls)=>startMatch([{id:ME,name:'你',side:role,cls:cls||pick(role==='g'?GCLS_KEYS:CLS_KEYS)}],0);
function startMatch(players,diff){
  const conf=okConf(CONF);applyConf(conf);const {tasks,exitCands,spawnRooms}=genMap(),cargos=placeCargo(tasks,spawnRooms);
  conf.need=NEED=Math.min(NEED,tasks.reduce((a,t)=>a+(t.big?2:1),0));      // 萬一有任務放不下，也一定開得了門
  renderMap();
  const gs=rooms[rooms.length-1],ph=players.filter(p=>p.side==='h').slice(0,N_HUMAN),pg=players.filter(p=>p.side==='g').slice(0,N_GHOST);
  const g1=pg[0]?pg[0].cls:pick(GCLS_KEYS),g2=pg[1]?pg[1].cls:pick(GCLS_KEYS.filter(k=>k!==g1));
  const f=CLS_KEYS.concat(CLS_KEYS,Array.from({length:N_HUMAN-CLS_KEYS.length*2},()=>pick(CLS_KEYS)));
  for(const p of ph){const i=f.indexOf(p.cls);f.splice(i<0?f.length-1:i,1)}
  const classes=[...ph.map(p=>p.cls),...shuffle(f)],aiNames=['小明',...NAMES.slice(1)].filter(n=>!ph.some(p=>p.name===n));
  const spawnR=[rooms[0],rooms[1],rooms[RX],rooms[RX+1]],slots=[[-2,-1],[2,-1],[-2,1],[2,1]];
  const humans=Array.from({length:N_HUMAN},(_,i)=>{const pl=ph[i],n=pl?pl.name:aiNames[i-ph.length]||'路人',r=spawnR[i%4],sp=r.spawns[Math.floor(i/4)%6],x=sp.x,y=sp.y,c=classes[i],C=CLS[c];
    return{kind:'h',i,cls:c,skill:C.skill,name:n,pid:pl?pl.id:null,rem:!!pl&&pl.id!==ME,tp:0,color:COLORS[i],x,y,r:10,hp:C.hp,maxHp:C.hp,spd:C.spd||1,state:'alive',inv:0,boostT:0,stealthT:0,skillCd:2,arrowCd:0,healT:0,slow:0,ai:!pl,think:Math.random()*.2,path:[],taskIdx:-1,flee:0,mem:null,working:false,resting:false,dir:{x:0,y:0},face:Math.PI/2,lx:x,ly:y,stuckT:0,nudgeT:0,pingT:0,blinkFx:null,leapT:0,leapDir:null,chargeT:0,chargeHit:false,rootT:0}});
  const mkGhost=(gc,room,pl,ox)=>({kind:'g',gi:ox<0?0:1,name:pl?pl.name:'',pid:pl?pl.id:null,rem:!!pl&&pl.id!==ME,tp:0,cls:gc,lurkT:0,aim:null,x:room.spawns[ox<0?0:1].x,y:room.spawns[ox<0?0:1].y,r:gc==='butcher'?14:12,hp:G_HP,maxHp:G_HP,down:0,slowT:0,hits:0,drain:0,kills:0,stun:0,blindT:0,blindMul:1,dashCd:0,dashT:0,senseCd:0,senseT:0,howlCd:0,howlFx:0,ai:!pl,think:Math.random()*.2,path:[],lastSeen:null,heard:null,patrol:-1,chase:null,dir:{x:0,y:0},face:0,lx:0,ly:0,stuckT:0,nudgeT:0,hurtFx:0});
  const ghosts=[mkGhost(g1,gs,pg[0],-2),mkGhost(g2,gs,pg[1],2)],mine=[...humans,...ghosts].find(e=>e.pid===ME)||humans[0],role=mine.kind,cls=mine.cls;
  {const pk=Object.keys(HPERS),zones=shuffle(rooms.slice(1));let k=0;const order=shuffle(pk.slice());
    humans.forEach((h,i)=>{h.pers=AIF.pers?HPERS[order[i%order.length]]:{name:'',det:1,flee:1,crowd:7,zone:0,avoid:0,rest:.5};const z=zones[i%zones.length];h.zone={x:z.cx*T+T/2,y:z.cy*T+T/2};h.exitPref=rnd(0,2);h.taskT=0;h.hitsTaken=0});
    const gp=shuffle(Object.keys(GPERS));ghosts.forEach((g,i)=>{g.persKey=gp[i];g.pers=GPERS[gp[i]];g.zone=i===0?1:0;g.visited={};g.waitT=0;g.waited=false})}
  const itemCands=[];{const sd0=bfs(tIdx(humans[0].x,humans[0].y)),noR=[rooms[0],rooms[1],rooms[RX],rooms[RX+1],gs];for(let i=0;i<W*H;i++){if(sd0[i]<0)continue;const tx=i%W,ty=(i/W)|0;if(noR.some(r=>Math.abs(tx-r.cx)<=RW/2&&Math.abs(ty-r.cy)<=RH/2))continue;if(collideW(tx*T+T/2,ty*T+T/2,11)||tasks.some(t=>Math.abs(t.tx-tx)+Math.abs(t.ty-ty)<2))continue;itemCands.push(i)}}
  G={role,cls,humans,ghosts,tasks,items:[],itemCands,itemT:15,cargos,courierT:0,parts:[],shake:0,exit:null,exitCands,done:0,exitOpen:false,exitD:null,time:0,pings:[],graves:[],arrows:[],fts:[],wards:[],smokes:[],hooks:[],traps:[],wisps:[],flashes:[],barriers:[],flareT:0,flareFx:0,escaped:0,dead:0,ghostDowns:0,over:false,running:true,ff:false,player:mine,spectate:false,pulse:0,hb:0,warned:false,catchFx:0};
  const df=okDiff(diff);G.hB=df.h;G.gB=df.g;G.diff=df.h||df.g?diffText(df):'';      // 房主分別設定兩邊的強度
  G.players=players;G.solo=players.length===1;G.conf=conf;
  for(const h of humans){h.maxHp+=G.hB;h.hp=h.maxHp}for(const g of ghosts)g.drain=G.gB;
  for(let i=0;i<4;i++)spawnItem();
  beginView();
  if(!G.solo)netAll(goMsg());
}
/* ---------- 主更新 ---------- */
function openExit(){
  const gds=G.ghosts.map(q=>bfs(tIdx(q.x,q.y))),inn=c=>(c.ty-c.dy)*W+(c.tx-c.dx);
  let pool=G.exitCands.filter(c=>gds.every(d=>d[inn(c)]>=14));if(pool.length<N_EXIT)pool=G.exitCands;
  const picked=[pick(pool)];
  while(picked.length<N_EXIT){let best=null,bd=-1;for(let i=0;i<30;i++){const c=pick(pool);const d=Math.min(...picked.map(p=>Math.abs(p.tx-c.tx)+Math.abs(p.ty-c.ty)))+Math.random()*4;if(d>bd){bd=d;best=c}}picked.push(best)}
  G.exits=picked.map(c=>({tx:c.tx,ty:c.ty,dx:c.dx,dy:c.dy,x:c.tx*T+T/2,y:c.ty*T+T/2,inner:(c.ty-c.dy*2)*W+(c.tx-c.dx*2)}));
  showExits();if(REC)EV.push(['x',G.exits]);
  const ds=G.exits.map(e=>bfs(e.ty*W+e.tx));G.exitD=new Int16Array(W*H);for(let i=0;i<W*H;i++){let m=-1;for(const d of ds)if(d[i]>=0&&(m<0||d[i]<m))m=d[i];G.exitD[i]=m}
  G.ghosts.forEach((q,i)=>{const e=G.exits[i%G.exits.length];q.heard={x:e.x,y:e.y,t:G.time}});
  sfx(null,0,440,880,.5,.09,'triangle')}
function touches(g,x,y,h,R){if(Math.hypot(x-h.x,y-h.y)<R)return true;if(!g.rem||!h.trail)return false;const t0=G.time-lagOf(g)-(h.rem?.05:0);return h.trail.some(p=>p[0]>=t0&&Math.hypot(x-p[1],y-p[2])<R+4)}
function step(dt){STEP_DT=dt;const rem=[...G.humans,...G.ghosts].filter(e=>e.rem);for(const e of rem){e.rx=e.x;e.ry=e.y}
  const P=G.player,GH=G.ghosts;G.time+=dt;
  for(const h of G.humans){h.inv=Math.max(0,h.inv-dt);h.boostT=Math.max(0,h.boostT-dt);h.stealthT=Math.max(0,h.stealthT-dt);h.leapT=Math.max(0,h.leapT-dt);h.silenceT=Math.max(0,(h.silenceT||0)-dt);h.sprintT=Math.max(0,(h.sprintT||0)-dt);h.adrT=Math.max(0,(h.adrT||0)-dt);h.rootT=Math.max(0,h.rootT-dt);h.chargeT=Math.max(0,h.chargeT-dt);h.skillCd=Math.max(0,h.skillCd-dt*(1+.04*G.hB));h.arrowCd=Math.max(0,h.arrowCd-dt);h.flee=Math.max(0,h.flee-dt);h.slow=Math.max(0,h.slow-dt);if(h.blinkFx){h.blinkFx.age+=dt;if(h.blinkFx.age>.6)h.blinkFx=null}if(h.holyFx)h.holyFx=Math.max(0,h.holyFx-dt*1.5)}
  for(const g of GH){for(const k of['stun','dashCd','dashT','senseCd','senseT','howlCd','slowT','blindT','lurkT'])g[k]=Math.max(0,g[k]-dt*(k.endsWith('Cd')?1+.04*G.gB:1));g.howlFx=Math.max(0,g.howlFx-dt*1.5);if(g.repelFx){g.repelFx.age+=dt;if(g.repelFx.age>.5)g.repelFx=null}g.hurtFx=Math.max(0,g.hurtFx-dt*3)}
  for(const h of G.humans)if(G.time<WAKE){h.dir={x:0,y:0};h.working=false;if(h.in)doneIn(h.in)}else if(h.state==='alive')h.ai?aiHuman(h,dt):playerHuman(h);else if(h.in)doneIn(h.in);
  for(const t of G.tasks)if(t.sabCd>0)t.sabCd-=dt;
  for(const g of GH){g.ai?aiGhost(g,dt):playerGhost(g);if(g.down<=0)autoSab(g)}
  for(const h of G.humans){if(h.state!=='alive')continue;{const mv=h.px==null||Math.hypot(h.x-h.px,h.y-h.py)>.3;h.stillT=(mv||h.working)?0:(h.stillT||0)+dt;h.px=h.x;h.py=h.y}let dir=h.dir;if(h.nudgeT>0){h.nudgeT-=dt;dir=h.nudgeDir}
    if(h.rem)continue;const sp=humSp(h);if(sp>0)moveEnt(h,dir.x,dir.y,sp,dt)}
  for(const g of GH){let dir=g.dir;if(g.nudgeT>0){g.nudgeT-=dt;dir=g.nudgeDir}if(g.rem)continue;const sp=ghoSp(g);if(sp>0)moveEnt(g,dir.x,dir.y,sp,dt)}
  trailStep();
  for(const w of G.wards)w.t-=dt;G.wards=G.wards.filter(w=>w.t>0);
  for(const w of G.barriers)w.t-=dt;G.barriers=G.barriers.filter(w=>w.t>0);
  if(G.revealT>0)G.revealT-=dt;
  G.itemT-=dt;if(G.itemT<=0){G.itemT=14+Math.random()*8;if(G.items.length<ITEM_MAX)spawnItem()}
  for(const it of G.items){it.age+=dt;
    for(const h of G.humans)if(h.state==='alive'&&!h.item&&dist(h,it)<h.r+12){h.item=it.type;it.gone=1;fxP(it.x,it.y,{n:14,c:ITEMS[it.type].c,sh:'star',sp:90,life:.6,sz:2.5});fxRing(it.x,it.y,24,ITEMS[it.type].c,.45,2);ft(h.x,h.y-30,'撿到'+ITEMS[it.type].name,ITEMS[it.type].c);if(!h.ai){addLog(`撿到「${ITEMS[it.type].name}」：${ITEMS[it.type].desc}（{item} 鍵使用）`,ITEMS[it.type].c,1,h);sfx(h,0,700,1050,.12,.05)}break}
    if(!it.gone&&G.time>=GRACE)for(const g of GH)if(dist(g,it)<g.r+12){it.gone=1;fxP(it.x,it.y,{n:14,c:ITEMS[it.type].c,sh:'line',sp:220,life:.45,sz:2,g:300});fxP(it.x,it.y,{n:6,c:'#4a3a5a',sh:'smoke',add:false,sp:40,life:1,sz:6,grow:10});ft(it.x,it.y-20,'破壞！','#ff8c5a');if(!g.ai){addLog(`你破壞了「${ITEMS[it.type].name}」`,'#ff8c5a',1,g);sfx(g,0,260,120,.15,.05,'square')}break}}
  G.items=G.items.filter(i=>!i.gone);
  G.flareT=Math.max(0,G.flareT-dt);G.flareFx=Math.max(0,G.flareFx-dt*1.2);
  // 屠夫鉤子
  for(const k of G.hooks){const g=k.owner,n=Math.max(1,Math.ceil(k.sp*dt/6));for(let i=0;i<n&&!k.done;i++){k.x+=k.vx*dt/n;k.y+=k.vy*dt/n;k.d+=k.sp*dt/n;
      if(k.d>k.R*T||opaque(tile(k.x),tile(k.y))){k.done=true;break}
      for(const h of G.humans){if(h.state!=='alive'||h.inv>0||phase(h)||inWard(h))continue;if(touches(g,k.x,k.y,h,h.r+7)){k.done=true;
        const a=Math.atan2(g.y-h.y,g.x-h.x);for(let j=0;j<90;j++){if(dist(h,g)<h.r+g.r+3)break;const nx=h.x+Math.cos(a)*4,ny=h.y+Math.sin(a)*4;if(collideW(nx,ny,h.r))break;h.x=nx;h.y=ny}
        h.slow=Math.max(h.slow,1.2);if(k.evo)h.rootT=Math.max(h.rootT,.8);h.stealthT=0;h.path=[];h.think=0;ft(h.x,h.y-30,'被鉤住！','#ff8c5a');fxP(h.x,h.y,{n:16,c:'#ff8c5a',sh:'line',sp:240,life:.4,sz:2});shakeFor(.6,h);sfx(null,0,500,160,.25,.07,'square');if(!h.ai||!g.ai)addLog(`${h.name} 被鎖鏈鉤拉了過去！`,'#ff8c5a');break}}}}
  G.hooks=G.hooks.filter(k=>!k.done);
  // 咒術師追魂靈
  for(const w of G.wisps){w.life-=dt;const h=w.tg;if(!h||h.state!=='alive'||hidden(h)||still(h)){w.life=Math.min(w.life,.3);continue}
    const dx=h.x-w.x,dy=h.y-w.y,d=Math.hypot(dx,dy);w.trail.push([w.x,w.y]);if(w.trail.length>10)w.trail.shift();
    if(d<h.r+6){w.life=0;if(phase(h)||h.inv>0){ft(h.x,h.y-30,'閃過！','#7fe0ff');continue}
      h.slow=Math.max(h.slow,2.5);h.silenceT=SILENCE_T;h.stealthT=0;ft(h.x,h.y-30,'封印！','#c9a0ff');fxP(h.x,h.y,{n:20,c:'#c9a0ff',sp:150,life:.7,sz:2.5});fxRing(h.x,h.y,34,'#c9a0ff',.6);sfx(null,0,300,150,.3,.06,'triangle');if(!h.ai||!w.owner.ai)addLog(`${h.name} 被追魂靈纏上：緩速且不能放技能！`,'#c9a0ff');continue}
    const sp=(w.sp||WISP_SPD)*dt;w.x+=dx/d*sp;w.y+=dy/d*sp}
  G.wisps=G.wisps.filter(w=>w.life>0);
  // 咒術師陷阱
  for(const tr of G.traps){tr.age+=dt;if(tr.age<.5)continue;for(const h of G.humans){if(h.state!=='alive'||phase(h)||h.inv>0)continue;if(Math.hypot(h.x-tr.x,h.y-tr.y)<16){tr.hit=true;h.rootT=2.4;G.trapHit=(G.trapHit||0)+1;h.stealthT=0;
      G.pings.push({x:h.x,y:h.y,age:0,big:1});for(const g of GH){g.heard={x:h.x,y:h.y,t:G.time};g.lastSeen={x:h.x,y:h.y,t:G.time}}ft(h.x,h.y-30,'踩到陷阱！','#c9a0ff');fxRing(h.x,h.y,46,'#c9a0ff',.8,4);fxP(h.x,h.y,{n:18,c:'#a070ff',sp:60,up:60,life:1,sz:2.5,jit:20});sfx(null,0,220,110,.35,.07,'sawtooth');
      if(!h.ai||G.role==='g')addLog(`${h.name} 踩到詛咒陷阱，動彈不得！`,'#c9a0ff');break}}}
  G.traps=G.traps.filter(t=>!t.hit);
  // 保全衝撞撞暈
  for(const g of GH)for(const h of G.humans)if(h.state==='alive'&&h.chargeT>0&&!h.chargeHit&&dist(h,g)<h.r+g.r+6){h.chargeHit=true;g.stun=Math.max(g.stun,1.3*ccM(g));g.dashT=0;
    const a=Math.atan2(g.y-h.y,g.x-h.x);for(let k=0;k<Math.round(10*ccM(g));k++){const nx=g.x+Math.cos(a)*3,ny=g.y+Math.sin(a)*3;if(collideW(nx,ny,g.r))break;g.x=nx;g.y=ny}
    ft(g.x,g.y-30,'撞暈！','#ffd28a');fxP(g.x,g.y,{n:18,c:'#ffd28a',sh:'line',sp:280,life:.4,sz:2.5});fxRing(g.x,g.y,40,'#ffd28a',.5);shakeFor(.5,h,g);sfx(null,0,160,80,.25,.09,'square');if(!h.ai||!g.ai)addLog(`${h.name} 衝撞撞暈了鬼！`,'#ffd28a')}
  // 攝影師自動閃光燈
  for(const h of G.humans){if(h.state!=='alive'||h.cls!=='archer'||h.arrowCd>0)continue;
    if(ghostInFlash(h)){flashBurst(h,false);h.arrowCd=ARROW_CD}}
  for(const f of G.flashes)f.age+=dt;G.flashes=G.flashes.filter(f=>f.age<.45);
  for(const a of G.arrows){const n=Math.ceil(Math.hypot(a.vx,a.vy)*dt/6);for(let i=0;i<n&&a.life>0;i++){a.x+=a.vx*dt/n;a.y+=a.vy*dt/n;
      if(opaque(tile(a.x),tile(a.y))){a.life=0;break}
      for(const g of GH)if(Math.hypot(a.x-g.x,a.y-g.y)<g.r+5){a.life=0;
        g.hurtFx=1;if(a.snare){CUR=a.owner;g.stun=Math.max(g.stun,snareDur()*ccM(g));g.dashT=0;ft(g.x,g.y-40,'定身！','#ffd28a')}else{g.slowT=2.2;ft(g.x,g.y-40,'緩速','#7fe0ff')}break}}
    a.life-=dt}
  G.arrows=G.arrows.filter(a=>a.life>0);
  // 醫師回血
  const priests=G.humans.filter(p=>p.cls==='priest'&&p.state==='alive');
  for(const h of G.humans){if(h.state!=='alive')continue;const near=priests.some(p=>dist(p,h)<HEAL_R*T);
    if(near&&h.hp<h.maxHp){h.healT+=dt;if(h.healT>=HEAL_TIME){h.healT=0;h.hp++;ft(h.x,h.y-22,'+1','#5dff9a')}}else h.healT=0}
  // 任務
  for(const t of G.tasks){if(t.done)continue;const ws=G.humans.filter(h=>h.state==='alive'&&h.working&&dist(h,t)<taskR(t));if(!ws.length)continue;
    t.prog+=dt/(t.big?BIG_TIME:TASK_TIME)*(1+.03*G.hB)*(G.taskMul||1)*Math.min(3.5,ws.reduce((a,w)=>a+(w.cls==='engineer'?1.5:1),0));
    for(const w of ws){const before=lvOf(w);w.xp=(w.xp||0)+dt*(w.cls==='engineer'?1.5:1);const after=lvOf(w);if(after>before){w.maxHp+=LV_HP*(after-before);w.hp+=LV_HP*(after-before);ft(w.x,w.y-36,'Lv.'+after+'！','#7fe0ff');fxRing(w.x,w.y,50,'#7fe0ff',.8,4);fxP(w.x,w.y,{n:22,c:'#7fe0ff',sh:'star',sp:40,up:90,life:1.2,sz:2.5,jit:24,drag:1});if(!w.ai){addLog(`你升到 Lv.${after}！`,'#7fe0ff',1,w);sfx(w,0,880,1320,.2,.06)}}}
    for(const w of ws){w.pingT-=dt;if(w.pingT<=0){w.pingT=2.5;if(hidden(w))continue;G.pings.push({x:t.x,y:t.y,age:0});for(const g of GH)if(dist(t,g)<(g.pers?g.pers.hear:16)*T)g.heard={x:t.x,y:t.y,t:G.time}}}
    if(t.prog>=1){t.prog=1;t.done=true;G.done+=t.big?2:1;fxP(t.x,t.y,{n:30,c:'#5dff9a',sp:220,up:120,g:260,life:1.1,sz:2.5,drag:1.5});fxRing(t.x,t.y,60,'#5dff9a',.8,4);fxP(t.x,t.y,{n:10,c:'#fff7c0',sh:'star',sp:80,up:60,life:1,sz:3});sfx(null,0,660,990,.25,.07);
      addLog(`「${t.name}」完成！${t.big?'大型任務算 2 個':''}（${Math.min(G.done,NEED)}/${NEED}）`,'#5dff9a');
      if(G.done>=NEED&&!G.exitOpen)openExit();}}
  // 搬運任務（任務進度達 CARGO_AT 才出現）
  if(G.done>=CARGO_AT&&G.cargos.some(c=>c.state==='hidden')){for(const c of G.cargos)if(c.state==='hidden'){c.state='idle';fxRing(c.x,c.y,60,c.col,1,4);fxP(c.x,c.y,{n:20,c:c.col,sh:'star',sp:80,up:40,life:1,sz:2.5})}
    addLog(`特殊任務出現了！把木箱搬到小地圖上的 ◇，送達可觸發全隊效果（${G.cargos.map(c=>CARGO_FX[c.fx].name).join('、')}）`,'#ffd36b',1,'h')}
  for(const c of G.cargos){if(c.state!=='carried')continue;const h=c.carrier;
    if(!h||h.state!=='alive'){if(h){h.carry=null;c.x=h.x;c.y=h.y}c.state='idle';c.carrier=null;c.courier=null;continue}
    c.x=h.x;c.y=h.y;if(Math.hypot(h.x-c.bx,h.y-c.by)<28){c.state='done';h.carry=null;c.carrier=null;h.xp=(h.xp||0)+10;applyCargoFx(c);
      fxP(c.bx,c.by,{n:34,c:c.col,sp:230,up:120,g:260,life:1.2,sz:2.6,drag:1.5});fxRing(c.bx,c.by,70,c.col,.9,4);sfx(null,0,660,990,.3,.07);
      addLog(`「${c.name}」送達！${CARGO_FX[c.fx].name}：${CARGO_FX[c.fx].desc}`,c.col,1)}}
  G.courierT-=dt;if(G.courierT<=0){G.courierT=1;
    for(const c of G.cargos){if(c.state!=='idle'){continue}
      const ok=q=>q&&q.ai&&q.state==='alive'&&!q.carry;if(G.exitOpen){c.courier=null;continue}if(ok(c.courier))continue;
      const cd=bfs(tIdx(c.x,c.y));let best=null,bd=1e9;for(const q of G.humans){if(!ok(q)||G.cargos.some(o=>o!==c&&o.courier===q))continue;const v=cd[tIdx(q.x,q.y)];if(v>=0&&v<bd){bd=v;best=q}}c.courier=best}}
  // 鬼攻擊
  if(!G.awoke&&G.time>=GRACE){G.awoke=true;addLog('鬼甦醒了！獵捕開始','#ff3b55',1);sfx(null,0,140,70,.8,.09,'sawtooth')}
  for(const g of GH){if(g.stun>0||G.time<GRACE)continue;for(const h of G.humans){if(h.state!=='alive'||h.inv>0||phase(h)||inWard(h))continue;if(touches(g,g.x,g.y,h,h.r+g.r+2)){
    const amb=g.cls==='shade'&&evo(g)&&g.lurkT>0;if(amb){g.lurkT=0;ft(g.x,g.y-56,'偷襲！','#c9a0ff')}const dmg=Math.min(gDmg(g)+(amb?3:0),h.hp);h.hp-=dmg;h.hitsTaken=(h.hitsTaken||0)+1;g.hits++;g.stun=2.4;g.dashT=0;h.stealthT=0;
    const beforeD=gD(g),dmgBefore=gDmg(g);g.drain+=dmg;ft(g.x,g.y-40,'吸血 +'+dmg,'#c9a0ff');
    hitFx(h,g);sfx(null,0,900,180,.45,.08,'sawtooth');ft(h.x,h.y-24,'-'+dmg,'#ff3b55');fxP(h.x,h.y,{n:18,c:'#ff3b55',sp:200,life:.5,sz:2.5,g:200,add:false});fxP(h.x,h.y,{n:12,c:'#c9a0ff',sp:60,life:1.2,sz:2.5,tg:g});fxRing(g.x,g.y,26,'#c9a0ff',.4,3);
    const unlock=Object.keys(UNLOCK).filter(k=>beforeD<UNLOCK[k]&&gD(g)>=UNLOCK[k]).map(k=>({dash:SKG[gC(g).skill],sense:'感知',howl:'鬼嚎'})[k])[0];
    const dmgUp=gDmg(g)>dmgBefore;
    if(beforeD<T_RADAR&&gD(g)>=T_RADAR){addLog(`你覺醒「狩獵本能」：小地圖顯示 ${RADAR_R} 格內的人！`,'#ff3b55',!g.ai,g);addLog(`「${gC(g).name}」覺醒「狩獵本能」：小地圖顯示 ${RADAR_R} 格內的人！`,'#ff3b55',1,'h')}
    if(beforeD<T_EVO&&gD(g)>=T_EVO){fxRing(g.x,g.y,90,'#ff3b55',1.1,5);fxP(g.x,g.y,{n:40,c:'#ff3b55',sp:260,life:1,sz:3})}if(beforeD<T_EVO&&gD(g)>=T_EVO){addLog(`你的「${SKG[gC(g).skill]}」進化了：${GEVO[g.cls]}`,'#ff3b55',!g.ai,g);addLog(`「${gC(g).name}」的「${SKG[gC(g).skill]}」進化了：${GEVO[g.cls]}`,'#ff3b55',1,'h')}
    if(h.hp<=0){fxP(h.x,h.y,{n:10,c:'#5a0a18',sh:'smoke',add:false,sp:30,life:2.5,sz:6,grow:6,drag:4});fxRing(h.x,h.y,40,'#ff3b55',.7,4);h.state='downed';h.downT=DOWN_T;h.revP=0;h.working=false;h.reviving=null;h.stealthT=0;g.kills++;addLog(`${h.name}（${CLS[h.cls].name}）倒地了！${DOWN_T} 秒內救起他`,'#ff3b55');addLog('你倒地了…等隊友來救你','#ff8c5a',!h.ai,h)}
    else{h.inv=4;h.flee=3;h.mem={x:g.x,y:g.y};h.skillCd=0;if(h===P||g===P||G.role==='h')addLog(`${h.name} 被抓傷 -${dmg}，剩 ${h.hp} 血`,'#ff8c5a')}
    if(h.cls==='thief'&&h.state==='alive'){blindGhost(g,3,.45,'煙霧！',h);G.smokes.push({x:h.x,y:h.y,age:0})}
    if(unlock)addLog(`你解鎖技能「${unlock}」！`,'#c9a0ff',!g.ai,g);
    break}}}
  // 倒地與救援
  for(const h of G.humans){if(h.state!=='downed')continue;
    const rs=G.humans.filter(r=>r.state==='alive'&&r.reviving===h&&dist(r,h)<34);
    if(rs.length){const sp=Math.max(...rs.map(r=>r.cls==='priest'?2:1))*(1+(rs.length-1)*.5);h.revP+=dt/REV_T*sp;for(const r of rs)r.xp=(r.xp||0)+dt*.5;
      if(h.revP>=1){h.state='alive';h.hp=Math.max(1,Math.ceil(h.maxHp*REV_HP));h.inv=3;h.flee=2;{const q=nearestGhost(h);h.mem={x:q.x,y:q.y,t:G.time}}h.revP=0;for(const r of rs){r.reviving=null;r.rescueTg=null}
        ft(h.x,h.y-30,'救起來了！','#5dff9a');fxP(h.x,h.y,{n:24,c:'#b8ffcf',sh:'star',sp:30,up:110,life:1.3,sz:2.5,jit:22,drag:1});fxRing(h.x,h.y,44,'#5dff9a',.7,3);sfx(null,0,520,880,.3,.07);addLog(`${rs.map(r=>r.name).join('、')} 救起了 ${h.name}！`,'#5dff9a')}}
    else{h.revP=Math.max(0,h.revP-dt*.15);h.downT-=dt*(G.ghosts.some(q=>dist(q,h)<3*T)?2:1);
      if(h.downT<=0){h.state='dead';G.dead++;G.graves.push({x:h.x,y:h.y,color:h.color});addLog(`${h.name} 沒能被救起…`,'#ff3b55');addLog('你已出局，觀戰中','#aaa',!h.ai,h)}}}
  // 逃脫
  if(G.exitOpen)for(const h of G.humans)if(h.state==='alive'&&G.exits.some(e=>dist(h,e)<20)){fxP(h.x,h.y,{n:30,c:'#b8ffcf',sp:20,up:220,life:1.2,sz:2.5,jit:20,drag:.5});fxRing(h.x,h.y,50,'#5dff9a',.9,4);h.state='escaped';G.escaped++;addLog('你逃出鬼屋了！','#5dff9a',!h.ai,h);if(!h.ai)for(const q of[...G.humans,...G.ghosts])if(q!==h&&!q.ai)addLog(`${h.name} 逃出鬼屋了！`,'#5dff9a',1,q);sfx(null,0,520,1040,.3,.07);}
  for(const t of G.tasks)if(t.sabFx)t.sabFx=Math.max(0,t.sabFx-dt);
  for(const p of G.pings)p.age+=dt;G.pings=G.pings.filter(p=>p.age<1.6);
  for(const m of G.smokes)m.age+=dt;G.smokes=G.smokes.filter(m=>m.age<3);
  if(!G.warned&&G.time>TIME_LIMIT-60){G.warned=true;}
  if(G.time>=TIME_LIMIT){for(const h of G.humans)if(h.state==='alive'||h.state==='downed'){h.state='dead';G.dead++}addLog('時間到，鬼屋吞噬了剩下的人','#ff3b55',1)}
  if(!G.over&&G.humans.every(h=>h.state!=='alive')&&G.humans.some(h=>h.state==='downed')){for(const h of G.humans)if(h.state==='downed'){h.state='dead';G.dead++;G.graves.push({x:h.x,y:h.y,color:h.color})}addLog('屋內已經沒有能行動的人，倒地的人無人能救…','#ff3b55',1)}
  if(G.humans.every(h=>h.state==='dead'||h.state==='escaped')){G.over=true;G.running=false;const g0=G;setTimeout(()=>{if(G===g0){netAll({t:'end'});showEnd()}},1300)}
  for(const e of rem)if(Math.abs(e.x-e.rx)+Math.abs(e.y-e.ry)>.01)e.tp++;      // 被瞬移、鉤走、推開：通知那位玩家改用主機的位置
}
window.__sim=(role,secs,cls)=>{newGame(role,cls||(role==='g'?pick(GCLS_KEYS):pick(CLS_KEYS)));G.player.ai=true;const show0=0;let t=0;while(G.running&&t<secs){update(.05);t+=.05}return{gcls:G.ghosts[0].cls,time:G.time|0,done:G.done,escaped:G.escaped,dead:G.dead,hits:G.ghosts[0].hits+G.ghosts[1].hits,drain:G.ghosts[0].drain,downs:G.ghostDowns,over:G.over}};
