/* ========== 電腦隊友和研究員 ==========
   隊友守在研究員身邊各看一個方向，看得到的殭屍才會打；研究員身邊有人才敢往前走 */
const good=s=>s&&isGun(s.k)&&s.k!=='pistol';
function lootWant(u,max){const gun=u.sl.filter(good).length,ammo=u.sl.reduce((a,s)=>a+(good(s)?s.a/WPN[s.k].ammo:0),0),free=u.sl.some(s=>!s),sd=bfs(tileOf(u));let b=null,bv=0;
  for(const it of remembers(u,G.items,it=>seen(u,it,uVis(u)))){const d=sd[tileOf(it)];if(d<0||d>max||u.sl.some(good)&&dist(it,sciOf())>9.5*T||it.cl!=null&&it.cl!==u.i&&G.time<it.ct)continue;const k=it.k;let v=0;
    if(isGun(k)&&!(it.a>0))continue;      // 空槍不撿，不然會一直站在上面
    if(isGun(k))v=!gun?34:u.sl.some(s=>s&&s.k===k)?ammo<1.2?18:0:free&&gun<2?15:0;else if(k==='ammo')v=gun?ammo<.6?28:ammo<1.8?14:0:0;else if(k==='armor')v=u.arm<=0?20:0;else v=free&&u.sl.filter(s=>s&&s.k==='med').length<2?u.hp<=u.maxHp*.6?28:11:0;
    v-=d;if(v>bv){bv=v;b=it}}
  if(b){b.cl=u.i;b.ct=G.time+4}return b}
const bots=()=>men().filter(u=>u.ai&&alive(u)),humans0=()=>men().filter(u=>!u.ai&&alive(u));
/* 人很少時大家一起去拿的那一個：零件、燃料桶、倖存者 */
const farThing=m=>m.t==='parts'||m.t==='fuel'?m.parts.find(p=>!p.got):m.t==='save'?men().find(h=>h.sv===1):null;
const leftN=m=>m.t==='parts'||m.t==='fuel'?m.parts.filter(p=>!p.got).length:m.t==='save'?men().filter(h=>h.sv===1).length:0;
/* 這個人該負責的零件或開關：兩人一組去，其他人留在研究員旁邊 */
function errand(u){const m=misNow(),B=bots(),n=B.indexOf(u),all=B.length+humans0().length;let L=[];
  if(m.t==='parts')L=m.parts.filter(p=>!p.got&&!humans0().some(h=>dist(h,p)<3*T));else if(m.t==='sw')L=m.obj.map(i=>G.tasks[i]).filter(t=>!t.done&&!humans0().some(h=>h.working&&dist(h,t)<40));
  const S=sciOf(),keep=(o,r)=>dist(u,o)<r&&los(u.x,u.y,o.x,o.y)?{stay:1}:{x:o.x,y:o.y};if(u.sv===2)return keep(S,3*T);
  if(m.t==='cart'){if(n>=Math.max(1,Math.min(4,all-humans0().length)))return null;const c=cartAt(m);return keep(c,(1.1+.25*(n%3))*T)}      // 幾個人推，其他人守
  if(m.t==='nests'){if(n>=Math.ceil(B.length*.6))return null;const z=nests().sort((a,b)=>dist(a,S)-dist(b,S))[0];return z?keep(z,(3+.5*(n%4))*T):null}
  if(m.t==='fuel'||m.t==='save'){const two=all>=5&&leftN(m)>1?2:9,Q=m.t==='fuel'?m.parts.filter(p=>!p.got&&!(p.by>=0&&!G.humans[p.by].ai)):men().filter(h=>h.sv===1),p=Q[(n/two)|0];if(!p||n>=Math.max(1,B.length-2))return null;if(m.t==='save')return{x:p.x,y:p.y};if(p.by>=0)return keep(p,1.6*T);if(n%two)return keep(p,1.6*T);if(dist(u,p)<30){lift(u,p);return{stay:1}}return{x:p.x,y:p.y}}
  if(!L.length)return null;L.sort((a,b)=>dist(a,S)-dist(b,S));const pair=m.t==='parts'&&(all<5||leftN(m)===1)?9:m.t==='sw'&&L.length===1?Math.max(1,Math.min(3,B.length-1)):all>=6?2:1,i=(n/pair)|0;if(m.t==='parts'){if(i<L.length&&n<Math.max(1,B.length-2))return L[i]}else if(i<L.length)return L[i];return null}
/* 站哪裡：研究員走路時一半的人走前面，停下來時圍一圈。各看一個方向 */
function guardAt(u){const S=sciOf(),B=bots(),n=Math.max(0,B.indexOf(u)),k=B.length||1,sd=bfs(tileOf(S));let tx=S.x,ty=S.y;
  if(S.path&&S.path.length>4&&n%2===0){const c=S.path[Math.min(S.path.length-1,4+(n>>1)*2)],p=cellXY(c);tx=p.x;ty=p.y}
  else{const a=n/k*Math.PI*2+.4,R=(G.hot?3.1:2.4)*T;tx+=Math.cos(a)*R;ty+=Math.sin(a)*R}
  let b=-1,bv=1e9;const cx=tile(tx),cy=tile(ty);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=cx+i,Y=cy+j;if(X<1||Y<1||X>=W-1||Y>=H-1)continue;const c=Y*W+X;if(sd[c]<1||sd[c]>12)continue;const p=cellXY(c);if(collideW(p.x,p.y,11))continue;const v=Math.hypot(p.x-tx,p.y-ty)+(G.humans.some(o=>o!==u&&alive(o)&&dist(o,p)<20)?40:0);if(v<bv){bv=v;b=c}}
  return b<0?S:cellXY(b)}
function gearAI(u,L){if(u.gcd>0||!clickNow(u)||Math.random()>.35+handOf(u).skill*.4)return;const k=u.gear,q=GEAR[k],near=L.filter(z=>dist(z,u)<5*T).length;
  if(k==='bandage'){const hurtN=G.humans.filter(h=>onField(h)&&dist(h,u)<q.R*T*.9&&(h.state==='down'||h.hp<=h.maxHp*.55)).length;if(hurtN)useGear(u);return}
  if(k==='turret'){if(L.length>=4||G.hot&&L.length>=2)useGear(u);return}
  if(k==='wire'){if(L.length>=3&&near){const z=L[0];u.aim=Math.atan2(z.y-u.y,z.x-u.x);useGear(u)}return}
  const need=k==='decoy'?6:k==='molotov'?4:4,far=q.far*T;let b=null,bn=0;for(const z of L){const d=dist(z,u);if(d>far||d<2.6*T)continue;const n=L.filter(o=>dist(o,z)<q.R*T*(k==='decoy'?.4:.9)).length+(z.kt?4:0);if(n>bn){bn=n;b=z}}
  if(k==='decoy'?near<need:bn<need)return;if(!b)return;u.aim=Math.atan2(b.y-u.y,b.x-u.x)+(Math.random()-.5)*.15;u.aimD=dist(b,u)*(.9+Math.random()*.15);if(k==='decoy')u.aimD=Math.min(far,u.aimD+2*T);useGear(u)}
function thinkMan(u){const S=sciOf(),V=uVis(u),L0=noticed(u,G.zs.filter(z=>seen(u,z,V)),u.working||u.useT>0).sort((a,b)=>dist(u,a)*(a.kt?.75:1)-dist(u,b)*(b.kt?.75:1)),N0=L0.filter(z=>!NOTN(z)),L=L0.filter(NOTN),z=L[0],d=z?dist(u,z):1e9,near=L.filter(o=>dist(o,u)<2.6*T).length;u.tgt=null;u.kite=false;u.zl=L;
  /* 包紮中不換武器，不然會白包 */if(u.useT>0&&!(z&&d<1.3*T)){u.path=[];u.working=false;return}if(u.useT>0)u.useT=0;
  if(z){const gi=bestGun(u,d);if(gi>=0){if(u.sel!==gi)u.clickT=G.time+.2;u.sel=gi;u.tgt=z}else reload(u);gearAI(u,L);
    /* 離研究員很近的優先打 */const c=L.find(o=>dist(o,S)<2.2*T&&dist(o,u)<8*T);if(c&&d>2*T)u.tgt=c}
  else gearAI(u,L);
  if(N0.length&&(!z||d>4.2*T)){const o=N0[0],gi=bestGun(u,dist(u,o));if(gi>=0){if(u.sel!==gi)u.clickT=G.time+.2;u.sel=gi;u.tgt=o}if(!L.length)gearAI(u,[o,o,o,o])}
  /* 搬桶子的人只管走，靠隊友保護 */if(u.carry){u.tgt=null;const t=mainObj();if(u.hp<=u.maxHp*.25&&near>=3){putDown(u)}else{goTo(u,t.x,t.y);return}}
  const dn=G.humans.filter(h=>h.state==='down'&&dist(h,u)<(h.sci?40:16)*T).sort((a,b)=>(b.sci?1:0)-(a.sci?1:0)||dist(a,u)-dist(b,u)).find(h=>!G.humans.some(q=>q!==u&&alive(q)&&q.help===h&&(dist(q,h)<dist(u,h)||q.working)));
  u.help=null;if(dn&&(near<4||dn.sci)){u.help=dn;if(dist(u,dn)<32){u.working=true;u.path=[];return}u.working=false;goTo(u,dn.x,dn.y);return}
  if(near>=3&&d<2.2*T&&!u.working||d<1.3*T&&!u.working){u.kite=true;return}
  if(u.useT>0)return;
  const mi=u.sl.findIndex(s=>s&&s.k==='med');if(mi>=0&&(u.hp<=u.maxHp*.5||u.pois>2&&u.hp<=u.maxHp*.7)&&d>4*T){u.sel=mi;u.path=[];u.tgt=null;u.working=false;fire(u,true);return}
  if(!z&&u.sl[0]&&u.sl[0].a<=6)reload(u);
  const e=errand(u);if(e){if(e.stay){u.working=false;u.path=[];return}if(e.name&&dist(u,e)<30){u.working=true;u.path=[];return}u.working=false;goTo(u,e.x,e.y);return}
  /* 研究員在做事、附近沒什麼殭屍：最近的一個人過去幫忙 */
  const t=mainObj();if(t&&!t.done&&misNow().t!=='sw'&&MIS[misNow().t].sec&&t.prog>0&&L.length<3&&dist(u,t)<4*T&&!G.humans.some(o=>o!==u&&o.working&&dist(o,t)<40)&&u.gear!=='turret'){if(dist(u,t)<36){u.working=true;u.path=[];return}goTo(u,t.x,t.y);u.working=false;return}
  u.working=false;
  const it=(dist(u,S)<13*T||!u.sl.some(good))&&lootWant(u,L.length>4?5:u.sl.some(good)?10:32);if(it){/* 格子滿了：拿急救包或空槍跟他換 */if(isGun(it.k)&&dist(u,it)<22&&u.sl.every(s=>s)){const i=u.sl.findIndex((s,i)=>i&&(s.k==='med'||isGun(s.k)&&s.a<=0));if(i>0){u.sel=i;takeItem(u,it,true);return}}goTo(u,it.x,it.y);return}
  if(G.heli>=1||misNow().t==='evac'&&G.evT>0&&G.evT<4){const p=misNow().pad;if(dist(u,p)>1.6*T)goTo(u,p.x,p.y);else u.path=[];return}
  const p=guardAt(u),q=dist(u,p);if(q>(u.path.length?.5:1.3)*T){if(!u.path.length||!(G.time<u.wayT)){u.wayT=G.time+.7;goTo(u,p.x,p.y)}}else u.path=[]}
function aiMan(u,dt){u.think-=dt;if(u.think<=0){u.think=.2+Math.random()*.08;thinkMan(u)}
  u.aimOn=false;const z=u.tgt;
  if(z&&z.hp>0&&u.useT<=0){u.aimOn=true;const s=held(u),off=turnTo(u,aimAtMan(u,z),handOf(u).turn,dt);u.face=u.aim;if(s&&isGun(s.k)&&off<.2&&dist(u,z)<WPN[s.k].range*T*.95&&los(u.x,u.y,z.x,z.y)&&u.cdT<=0&&(WPN[s.k].auto||clickNow(u)))fire(u,true)}
  if(u.working&&u.help){if(u.help.state!=='down')u.working=false;u.dir={x:0,y:0};return}
  if(u.working){u.dir={x:0,y:0};return}
  if(u.kite&&u.zl){/* 邊打邊退：離開最近的幾隻，往研究員那邊靠 */let x=0,y=0;for(const o of u.zl.slice(0,6)){const q=dist(o,u)||1;if(o.hp>0&&q<3.2*T){x+=(u.x-o.x)/q/q;y+=(u.y-o.y)/q/q}}const S=sciOf(),q=dist(u,S)||1,m=Math.hypot(x,y)||1;x=x/m+(q>3*T?(S.x-u.x)/q*.6:0);y=y/m+(q>3*T?(S.y-u.y)/q*.6:0);
    if(collideW(u.x+x*14,u.y+y*14,9)){const k=u.i%2?1:-1;[x,y]=[-y*k,x*k]}u.dir={x,y};if(!u.aimOn)u.aim=Math.atan2(y,x);return}
  u.dir=u.useT>0?{x:0,y:0}:walkAI(u,dt);
  if(!u.aimOn){if(Math.hypot(u.dir.x,u.dir.y)>.1)u.aim=Math.atan2(u.dir.y,u.dir.x);else{const S=sciOf(),a=Math.atan2(u.y-S.y,u.x-S.x);turnTo(u,a+Math.sin(G.time*1.3+u.i*2)*.7,2,dt);u.face=u.aim}}}
/* ---------- 研究員：往任務走；身邊沒人就停下來等，被圍住會往隊友背後躲 ---------- */
function aiSci(u,dt){u.think-=dt;if(u.think<=0){u.think=.22+Math.random()*.08;const m=misNow(),t=mainObj(),Z=G.zs.filter(z=>NOTN(z)&&seen(u,z,4)),A=men().filter(alive),near=A.filter(o=>dist(o,u)<6.5*T).length,R=humans0(),lead=!R.length||R.some(o=>dist(o,u)<8.5*T);u.working=false;u.kite=false;
    const pad=m.t==='evac'&&t.done?m.pad:null,ns=m.t==='nests'?nests().sort((a,b)=>dist(a,u)-dist(b,u))[0]:null,to=pad||(m.t==='cart'?cartAt(m):m.t==='sw'?m.obj.map(i=>G.tasks[i]).find(t=>!t.done)||t:(A.length<5||leftN(m)===1)&&farThing(m)||ns||t)      /* 剩最後一樣、或人很少時，整隊一起過去 */,far=ns?5.5*T:m.t==='cart'?1.5*T:2.2*T,d=dist(u,to),busy=!pad&&!t.done&&(m.t==='hack'||m.t==='evac'||m.t==='parts'&&m.parts.every(p=>p.got)||m.t==='king'&&m.on&&!G.king);
    if(G.stay&&!pad)u.path=[];
    else if(d<(pad?20:28)){u.path=[];u.working=busy}
    else if(Z.filter(z=>dist(z,u)<2.4*T).length>=2&&A.length){const o=A.sort((a,b)=>dist(a,u)-dist(b,u))[0];if(dist(o,u)>1.6*T)goTo(u,o.x,o.y);else{u.kite=true;u.zl=Z}}
    else if(lead&&near>=Math.min(2,A.length)&&(Z.length<5||busy)&&!(m.t==='king'&&!busy&&d<6*T)&&!(!busy&&!pad&&d<far)){goTo(u,to.x,to.y);if(!busy&&!pad&&u.path.length)u.path=u.path.slice(0,Math.max(1,u.path.length-1))}
    else u.path=[]}
  if(u.kite&&u.zl&&!u.path.length){let x=0,y=0;for(const o of u.zl){const q=dist(o,u)||1;x+=(u.x-o.x)/q;y+=(u.y-o.y)/q}u.dir={x,y}}else u.dir=u.working?{x:0,y:0}:walkAI(u,dt);
  if(Math.hypot(u.dir.x,u.dir.y)>.1)u.aim=Math.atan2(u.dir.y,u.dir.x);else if(u.working)u.aim=Math.atan2(mainObj().y-u.y,mainObj().x-u.x);u.face=u.aim}
