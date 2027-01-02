/* ========== AI ========== */
/* ---------- 人類 ---------- */
function fleeFrom(u,zs){const hd=handOf(u),slip=Math.random()<hd.slip;if(u.path.length&&G.time<(u.planT||0))return;u.planT=G.time+hd.plan*(.8+Math.random()*.4);const du=bfs(tileOf(u)),dz=zs.map(z=>bfs(tileOf(z)));let b=-1,bv=-1e9;for(let n=0;n<14;n++){const c=pick(G.cells),a=du[c];if(a<4||a>26)continue;const m=Math.min(...dz.map(d=>d[c]<0?99:d[c]));if(m<=a+1)continue;const v=slip?Math.random()*20:m-a*.45+Math.random()*4;if(v>bv){bv=v;b=c}}
  if(b<0){for(let n=0;n<14;n++){const c=pick(G.cells),a=du[c];if(a<2||a>16)continue;const v=Math.min(...dz.map(d=>d[c]))-a;if(v>bv){bv=v;b=c}}}
  if(b>=0)u.path=buildPath(du,b)}
function lootWant(u){const gun=u.sl.some(s=>s&&isGun(s.k)),ammo=u.sl.reduce((a,s)=>a+(s&&isGun(s.k)?s.a/WPN[s.k].ammo:0),0),mel=u.sl.some(s=>s&&WPN[s.k].melee),free=u.sl.some(s=>!s),sd=bfs(tileOf(u));let b=null,bv=0;
  for(const it of remembers(u,G.items,it=>seen(u,it,uVis(u)))){const d=sd[tileOf(it)];if(d<0||d>28)continue;if(it.cl!=null&&it.cl!==u.i&&G.time<it.ct)continue;const k=it.k;let v=0;
    if(isGun(k))v=!free&&!gun?0:!gun?30:u.sl.some(s=>s&&s.k===k)?(ammo<1.2&&it.a>0?20:0):free?12:0;else if(k==='ammo')v=gun?(ammo<.7?26:ammo<1.6?12:0):0;else if(k==='med')v=free?(u.hp<=u.maxHp*.6?28:9):0;else v=!mel&&free?(gun?6:20):0;
    v-=d;if(v>bv){bv=v;b=it}}
  if(b){b.cl=u.i;b.ct=G.time+4}return b}
function thinkH(u){
  const zs=wary(u,G.humans.filter(z=>z.kind==='z'&&z.state==='alive'),z=>seen(u,z,uVis(u))&&spotted(u,z),()=>BEAT,u.working).sort((a,b)=>dist(u,a)-dist(u,b)),z=zs[0];u.tgt=null;u.melee=false;u.flee=false;
  if(z){{const d=dist(u,z),gi=bestGun(u,d);u.working=false;
      if(gi>=0){if(u.sel!==gi)u.clickT=G.time+.22;u.sel=gi;u.tgt=z;if(d<4.2*T||zs.length>2||z.king&&d<5*T){u.flee=true;fleeFrom(u,zs)}else u.path=[];return}
      const mi=u.sl.findIndex(s=>s&&WPN[s.k].melee);if(mi>=0&&!z.king&&zs.length===1&&u.hp>=u.maxHp*.5&&d<4*T){u.sel=mi;u.tgt=z;u.melee=true;if(d>40)goTo(u,z.x,z.y);else u.path=[];return}
      aiReload(u);u.flee=true;u.fleeT=G.time+1.2;fleeFrom(u,zs);return}}
  else if(G.time<u.fleeT&&u.path.length)return;
  const mi=u.sl.findIndex(s=>s&&s.k==='med');if(mi>=0&&(u.hp<=u.maxHp*.6||u.pois>1.5&&u.hp<=u.pois+1)&&u.useT<=0){u.sel=mi;u.path=[];u.working=false;fire(u,true);return}if(u.useT>0)return;
  if(!z&&!(G.time<(u.rlW||0))){aiReload(u);u.rlW=G.time+.6}
  if(G.exitOpen){u.working=false;const sd=bfs(tileOf(u)),e=G.exits.slice().sort((a,b)=>sd[a.ty*W+a.tx]-sd[b.ty*W+b.tx])[0];u.path=buildPath(sd,e.ty*W+e.tx);return}
  if(!u.working){const it=lootWant(u);if(it){goTo(u,it.x,it.y);return}}
  let t=u.task;if(!t||t.done){const sd=bfs(tileOf(u));let bv=1e9;t=null;for(const q of G.tasks){if(q.done)continue;const d=sd[tIdx(q.x-(q.big?4:0),q.y-(q.big?4:0))];if(d<0)continue;const n=G.humans.filter(o=>o!==u&&o.task===q&&o.kind==='h'&&o.state==='alive').length,v=d+n*(q.big?7:13)+Math.random()*4;if(v<bv){bv=v;t=q}}u.task=t}
  if(!t){u.working=false;if(!u.path.length){const c=pick(G.cells);goTo(u,(c%W)*T+16,((c/W)|0)*T+16)}return}
  if(dist(u,t)<taskR(t)*.8){u.working=true;u.path=[]}else{u.working=false;goTo(u,t.x-(t.big?4:0),t.y-(t.big?4:0))}}
function aiH(u,dt){u.think-=dt;if(u.think<=0){u.think=.2+Math.random()*.08;thinkH(u)}
  u.aimOn=false;const z=u.tgt;if(z&&z.state==='alive'&&z.kind==='z'&&spotted(u,z)){u.aimOn=true;const d=dist(u,z),s=held(u);const off=turnTo(u,aimAtMan(u,z),handOf(u).turn,dt);u.face=u.aim;
      if(s&&isGun(s.k)){if(off<.16&&d<WPN[s.k].range*T*.95&&los(u.x,u.y,z.x,z.y)&&u.cdT<=0&&(WPN[s.k].auto||clickNow(u)))fire(u,true)}else if(d<u.r+z.r+24&&off<.45&&u.cdT<=0&&clickNow(u))fire(u,true)}
  u.dir=u.working?{x:0,y:0}:walkAI(u,dt);
  if(u.melee&&z&&dist(u,z)<36)u.dir={x:0,y:0}}
/* ---------- 殭屍 ---------- */
function thinkZ(u){
  const vis=noticed(u,G.humans.filter(h=>h.kind==='h'&&h.state==='alive'&&(coneSee(u,h,uVis(u))||u.king&&G.senseT>0&&dist(u,h)<18*T))).sort((a,b)=>dist(u,a)-(a===u.tgt?50:0)-dist(u,b)+(b===u.tgt?50:0)),h=vis[0];
  if(u.king&&clickNow(u))kingThink(u,h,vis);
  const cps=u.king?G.humans.filter(c=>c.state==='corpse'):[];
  if(cps.length){const sd=bfs(tileOf(u)),c=cps.map(c=>[sd[tileOf(c)],c]).filter(a=>a[0]>=0&&a[0]*T/kSp(u)<a[1].t).sort((a,b)=>a[0]-b[0])[0];if(c&&c[0]<34&&(!h||dist(u,h)>3*T)){u.tgt=null;if(dist(u,c[1])<REVIVE_R*.7)u.path=[];else u.path=buildPath(sd,tileOf(c[1]));return}}
  if(h){u.tgt=h;u.last={x:h.x,y:h.y,t:G.time};if(clearLine(u.x,u.y,h.x,h.y,u.r))u.path=[];else goTo(u,h.x,h.y);return}
  u.tgt=null;
  if(u.last&&G.time-u.last.t<4){goTo(u,u.last.x,u.last.y);if(Math.hypot(u.last.x-u.x,u.last.y-u.y)<30)u.last=null;return}
  if(u.heard&&G.time-u.heard.t<9){goTo(u,u.heard.x,u.heard.y);if(Math.hypot(u.heard.x-u.x,u.heard.y-u.y)<50||!u.path.length)u.heard=null;else return}
  /* 召喚的殭屍聞得到附近的人，自己走過去；屍母跟著牠們走 */
  if(u.min){const p=nearestH(u,MIN.smell*T);if(p){goTo(u,p.x,p.y);return}}
  if(u.king&&u.kt==='mother'){const m=minionsOf(u).filter(q=>q.state==='alive'&&q.tgt).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(m&&dist(u,m)>2*T){goTo(u,m.x,m.y);return}}
  if(!u.path.length||!(G.time<u.roamT)){u.roamT=G.time+14;const ts=G.exitOpen&&Math.random()<.6?G.exits.map(e=>({x:e.x-e.dx*T*2,y:e.y-e.dy*T*2})):G.tasks.filter(t=>!t.done);const c=pick(G.cells),g=ts.length&&Math.random()<.75?ts.map(t=>[dist(u,t)+Math.random()*12*T,t]).sort((a,b)=>a[0]-b[0])[0][1]:{x:(c%W)*T+16,y:((c/W)|0)*T+16};goTo(u,g.x-4,g.y-4)}}
function aiZ(u,dt){u.think-=dt;if(u.think<=0){u.think=.16+Math.random()*.06;thinkZ(u)}
  const h=u.tgt&&u.tgt.kind==='h'&&u.tgt.state==='alive'?u.tgt:null;u.aimOn=false;
  if(h){const p=sawAt(u,h),d=Math.hypot(p.x-u.x,p.y-u.y);if(u.lungeW<=0&&u.lungeT<=0)turnTo(u,aimAtMan(u,h),handOf(u).turn,dt);
    if(u.lungeW>0){u.lungeW-=dt;u.aimOn=true;u.face=u.aim;if(u.lungeW<=0){u.lungeW=0;lunge(u)}}
    else if(d<u.r+h.r+zReach(u)+6&&h.inv<.3&&u.cdT<=0&&u.biW<=0)clawAI(u,h);
    else if(!u.min&&!(u.king&&!kOf(u).lunge)&&u.lungeCd<=0&&u.lungeT<=0&&d>1.6*T&&d<3.6*T&&u.biW<=0&&clearLine(u.x,u.y,h.x,h.y,u.r)){u.lungeW=LUNGE.windAI;u.lungeA=u.aim}
    u.dir=u.path.length?walkAI(u,dt):d>u.r+h.r+2?{x:p.x-u.x,y:p.y-u.y}:{x:0,y:0}}
  else{u.lungeW=0;u.dir=walkAI(u,dt);if(Math.hypot(u.dir.x,u.dir.y)>.1)u.aim=Math.atan2(u.dir.y,u.dir.x);else u.aim=u.face=u.face+dt*1.6/* 停下來就轉頭找 */}}
