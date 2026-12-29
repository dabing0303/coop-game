/* ========== AI ========== */
const tileOf=o=>tIdx(o.x,o.y);
function goTo(u,x,y){u.path=buildPath(bfs(tileOf(u)),tIdx(x,y))}
function walkAI(u,dt){if(u.nudgeT>0){u.nudgeT-=dt;return u.nudgeDir}stuckCheck(u,dt);return followPath(u)}
const cellXY=c=>({x:(c%W)*T+T/2,y:((c/W)|0)*T+T/2});
function roam(u){const p=cellXY(pick(G.cells));goTo(u,p.x,p.y)}
/* ---------- 鬼：只追自己看到的人，追丟了就到最後看到的地方找，附近的櫃子有時會打開看 ---------- */
function thinkG(g){const vis=noticed(g,G.humans.filter(u=>free(u)&&u.inv<=0&&canSee(g,u)),false,!!g.tgt).sort((a,b)=>dist(g,a)-(a===g.tgt?60:0)-dist(g,b)+(b===g.tgt?60:0)),u=vis[0];
  if(u){if(!g.run){g.run=true;if(!g.tire)g.runT=0;sfx(g,9,160,320,.3,.07,'sawtooth')}g.tgt=u;g.sawT=G.time;g.check=null;g.heard=null;const v=u.dir||{x:0,y:0},n=Math.hypot(v.x,v.y)||1;g.last={x:u.x,y:u.y,dx:v.x/n,dy:v.y/n,t:G.time};if(clearLine(g.x,g.y,u.x,u.y,g.r))g.path=[];else goTo(g,u.x,u.y);return}
  if(g.check){const c=CLO[g.check.i];g.tgt=null;g.run=G.time-g.check.t<4;if(G.time-g.check.t>12||c.by<0&&G.time-g.check.t>3&&!g.check.peek)g.check=null;else{if(dist(g,c)<26){g.path=[];if(!(g.openT>0))g.openT=.7}else goTo(g,c.x,c.y);return}}
  if(g.tgt&&G.time-g.sawT<.5&&g.path.length)return;      // 剛跟丟的一瞬間還會照原路追
  g.tgt=null;
  if(g.last){const age=G.time-g.last.t;if(age<4){
      if(!g.last.went&&dist(g,g.last)>30){goTo(g,g.last.x,g.last.y);return}
      if(!g.last.went){g.last.went=true;const D=cast(g.last.x,g.last.y,Math.atan2(g.last.dy,g.last.dx),4*T,(x,y)=>!walk(x,y),new Set())-14;if(D>20)goTo(g,g.last.x+g.last.dx*D,g.last.y+g.last.dy*D)}      // 往那個人跑掉的方向再找一段
      if(g.path.length)return}
    g.run=false;g.last=null;
    if(Math.random()<.35){const L=CLO.map((c,i)=>[dist(g,c),i]).filter(a=>a[0]<4.5*T).sort((a,b)=>a[0]-b[0]);if(L.length){g.check={i:pick(L.slice(0,2))[1],t:G.time,peek:true};return}}}
  g.run=false;
  if(g.heard&&G.time-g.heard.t<9){goTo(g,g.heard.x,g.heard.y);if(Math.hypot(g.heard.x-g.x,g.heard.y-g.y)<50||!g.path.length){g.heard=null;const L=CLO.map((c,i)=>[dist(g,c),i]).filter(a=>a[0]<3*T);if(L.length&&Math.random()<.6)g.check={i:pick(L)[1],t:G.time,peek:true}}else return}
  if(!g.path.length||!(G.time<g.roamT)){g.roamT=G.time+16;const m=G.mis,ps=m?[...m.obj.filter(o=>o.st!==2),...(m.goal?[m.goal]:[])]:[],r=Math.random();
    if(r<.3&&ps.length){const o=pick(ps),L=G.cells.filter(c=>{const p=cellXY(c),d=dist(p,o);return d<8*T&&d>2*T});const p=cellXY(L.length?pick(L):pick(G.cells));goTo(g,p.x,p.y)}
    else if(r<.42&&jailed()&&!foes().some(f=>f!==g&&dist(f,{x:JAIL.lx,y:JAIL.ly})<8*T))goTo(g,JAIL.lx+(Math.random()<.5?-1:1)*2*T,JAIL.ly);else{let b=null,bd=-1;for(let n=0;n<4;n++){const p=cellXY(pick(G.cells)),d=Math.min(...foes().filter(f=>f!==g).map(f=>dist(f,p)),20*T);if(d>bd){bd=d;b=p}}goTo(g,b.x,b.y)}}}
function aiG(g,dt){
  if(g.openT>0){g.openT-=dt;g.dir={x:0,y:0};const c=g.check&&CLO[g.check.i];if(c)g.face=-Math.PI/2;if(g.openT<=0){g.openT=0;if(c){c.fx=1;sfx(g,8,120,70,.25,.07,'triangle');const u=c.by>=0&&G.humans.find(q=>q.i===c.by);if(u){u.inv=0;grab(u,g)}else g.pauseT=.6}g.check=null;g.think=0}return}
  if(g.run&&g.tire<=0){g.runT+=dt;if(g.runT>RUN_T){g.runT=0;g.tire=TIRE_T}}else if(!g.run)g.runT=Math.max(0,g.runT-dt*1.5);
  g.think-=dt;if(g.think<=0){g.think=.15+Math.random()*.06;thinkG(g)}
  const u=g.tgt;if(u&&free(u)&&!g.path.length){const p=sawAt(g,u);g.dir={x:p.x-g.x,y:p.y-g.y};const l=Math.hypot(g.dir.x,g.dir.y);if(l<3)g.dir={x:u.x-g.x,y:u.y-g.y}}else g.dir=walkAI(g,dt);
  if(!g.path.length&&!u&&!g.check)g.face+=Math.sin(G.time*2+g.i)*dt*1.6}
/* ---------- 人類 ---------- */
const spotFoe=(u,g)=>dist(u,g)<uVis(u)*T&&los(u.x,u.y,g.x,g.y)&&!smoky(u.x,u.y,g.x,g.y);
/* 逃跑：找鬼比較遠、又看不到的地方；附近有櫃子、鬼還沒看到就躲進去 */
function fleeH(u,zs){const hd=handOf(u);if(u.path.length&&G.time<(u.planT||0))return;u.planT=G.time+hd.plan*(.8+Math.random()*.4);const du=bfs(tileOf(u)),dz=zs.map(g=>bfs(tileOf(g))),slip=Math.random()<hd.slip;u.toC=-1;
  if(!u.carry){let bi=-1,bd=1e9;CLO.forEach((c,i)=>{if(c.by>=0)return;const a=du[tileOf(c)],z=Math.min(...dz.map(d=>d[tileOf(c)]));if(a<0||a>12||z<a+3)return;const hid=zs.every(g=>!los(g.x,g.y,c.x,c.y)),v=a+(hid?0:9);if(v<bd){bd=v;bi=i}});if(bi>=0&&bd<(slip?14:11)){u.toC=bi;u.path=buildPath(du,tileOf(CLO[bi]));return}}
  let b=-1,bv=-1e9;for(let n=0;n<16;n++){const c=pick(G.cells),a=du[c];if(a<4||a>26)continue;const m=Math.min(...dz.map(d=>d[c]<0?99:d[c])),p=cellXY(c),v=(slip?Math.random()*18:m-a*.5+Math.random()*4)-(m<=a+1?25:0)+(zs.every(g=>!los(g.x,g.y,p.x,p.y))?6:0);if(v>bv){bv=v;b=c}}
  if(b>=0)u.path=buildPath(du,b)}
/* 決定要做什麼：看距離和已經有幾個人去了（小地圖看得到隊友） */
function findJob(u){const m=G.mis,sd=bfs(tileOf(u)),L=[],D=o=>{const d=sd[tileOf(o)];return d<0?999:d},n=f=>G.humans.filter(o=>o!==u&&free(o)&&o.job&&f(o.job)).length;
  if(u.carry||u.pc&&(u.pc>1||!m.obj.some(o=>o.st===0)))return{k:'goal',o:m.goal};
  if(jailed()&&n(j=>j.k==='jail')<2&&u.brave>.25)L.push([D({x:JAIL.lx,y:JAIL.ly})+10-6*Math.min(4,G.humans.filter(q=>q.state==='jail').length)+n(j=>j.k==='jail')*14,{k:'jail',o:{x:JAIL.lx,y:JAIL.ly}}]);
  if(m){const cap={lever:2,crate:1,piece:1,coffin:3,charm:1}[m.k];if(cap)for(const o of m.obj){if(m.k==='charm'||o.st===2||o.st===1&&m.k!=='lever')continue;const c=n(j=>j.o===o);if(c<cap)L.push([D(o)+c*12+(1-u.brave)*8,{k:m.k,o}])}
    if(m.k==='evac'&&inZone(u,m.zone)){let b=null,bd=1e9;for(let i=0;i<80;i++){const c=pick(G.cells),p=cellXY(c),d=sd[c];if(d>=0&&d<bd&&!inZone(p,m.zone)){bd=d;b=p}}if(b)return{k:'go',o:b,z:1}}
    if(m.k==='charm'){if(u.item==='charm')return{k:'hunt',o:u};const it=G.items.filter(i=>i.k==='charm').map(i=>[D(i)+n(j=>j.o===i)*14,i]).sort((a,b)=>a[0]-b[0])[0];if(it&&it[0]<60)L.push([it[0],{k:'item',o:it[1]}])}
    if(u.pc&&m.goal)L.push([D(m.goal),{k:'goal',o:m.goal}])}
  if(!u.item){const it=remembers(u,G.items,i=>dist(u,i)<uVis(u)*T&&los(u.x,u.y,i.x,i.y)).map(i=>[D(i)+8,i]).sort((a,b)=>a[0]-b[0])[0];if(it&&it[0]<22)L.push([it[0]+(m?12:0),{k:'item',o:it[1]}])}
  L.sort((a,b)=>a[0]-b[0]);return L.length&&L[0][0]<900?L[0][1]:null}
function jobOk(u){const j=u.job,m=G.mis;if(!j)return false;if(j.k==='jail')return jailed();if(j.k==='item')return!u.item&&G.items.includes(j.o);if(j.k==='goal')return m&&(u.carry||u.pc);if(j.k==='go')return m?j.o&&(!j.z||inZone(u,m.zone)):!j.z;if(j.k==='hunt')return u.item==='charm'&&m&&m.k==='charm';return m&&m.k===j.k&&(j.o.st===0||j.k==='lever')}
/* 被定住的鬼也算危險：趁他不能動的時候跑遠，不會待在旁邊等他醒 */
function thinkH(u){const zs=noticed(u,foes().filter(g=>!(g.goneT>0)&&spotFoe(u,g)),u.working).sort((a,b)=>dist(u,a)-dist(u,b)),bad=zs.filter(g=>g.stun>0?dist(u,g)<7*T:g.run?dist(u,g)<9*T:dist(u,g)<(angDiff(Math.atan2(u.y-g.y,u.x-g.x),g.face)<1.3?6.5:2.6)*T);u.aimG=null;
  if(u.hide>=0){if(u.hideT<1.5)return;if(zs.some(g=>g.stun<=0)){u.calmT=G.time+1.2+Math.random()*2;if(u.hideT<BREATH+3)return}if(G.time<(u.calmT||0)&&u.hideT<BREATH+1)return;leaveCloset(u);return}
  if(bad.length){const g=bad[0],d=dist(u,g);u.working=false;u.fleeT=G.time+1.8+Math.random();if(u.carry&&d<5*T&&g.run)dropCarry(u);
    if(u.item==='charm'&&d<4.6*T&&(g.run||G.mis&&G.mis.k==='charm')){u.aimG=g}
    else if(u.item==='smoke'&&g.run&&d<3.5*T&&clickNow(u))useItem(u);else if(u.item==='shoe'&&g.run&&d<4.5*T&&clickNow(u))useItem(u);
    if(u.toC>=0&&CLO[u.toC].by<0&&dist(u,CLO[u.toC])<30&&u.cdT<=0){enterCloset(u,u.toC);u.calmT=G.time+3+Math.random()*3;return}
    fleeH(u,bad);return}
  if(G.time<u.fleeT){if(u.toC>=0&&CLO[u.toC].by<0&&dist(u,CLO[u.toC])<30&&u.cdT<=0){enterCloset(u,u.toC);u.calmT=G.time+3+Math.random()*3;return}if(u.path.length)return}
  if(G.time<(u.dawdT||0))return;if(!jobOk(u)){u.job=findJob(u);if(!u.job&&u.path.length)return;if(!u.job){u.working=false;roam(u);if(Math.random()<.3)u.dawdT=G.time+1;return}}
  const j=u.job,o=j.o;
  if(j.k==='hunt'){u.working=false;const g=zs[0];if(g){u.aimG=g;if(dist(u,g)>4*T)goTo(u,g.x,g.y);else u.path=[]}else if(!u.path.length)roam(u);return}
  const R=j.k==='coffin'||j.k==='jail'?28:j.k==='goal'?30:22;
  if(dist(u,o)<R){u.path=[];if(j.k==='lever'||j.k==='coffin'||j.k==='jail')u.working=true;else if(j.k==='crate'){act(u,true,false)}else if(j.k==='go')u.job=null}else{u.working=false;goTo(u,o.x,o.y);if(!u.path.length&&dist(u,o)>=R)u.job=null}}
function aiH(u,dt){u.think-=dt;if(u.think<=0){u.think=.18+Math.random()*.08;thinkH(u)}if(u.state!=='alive')return;u.aimOn=false;
  const g=u.aimG;if(g&&u.item==='charm'){u.aimOn=true;const a=aimAtMan(u,g);let d=((a-u.aim+Math.PI*3)%(Math.PI*2))-Math.PI;const m=handOf(u).turn*dt;u.aim+=clamp(d,-m,m);u.face=u.aim;if(Math.abs(d)<.16&&dist(u,g)<CHARM.r*T*.85&&los(u.x,u.y,g.x,g.y)&&clickNow(u))useItem(u)}
  u.dir=u.working||u.hide>=0?{x:0,y:0}:walkAI(u,dt);if(!u.aimOn&&Math.hypot(u.dir.x,u.dir.y)>.1)u.aim=Math.atan2(u.dir.y,u.dir.x)}
function aiJail(u,dt){u.think-=dt;if(u.think<=0){u.think=1+Math.random()*2;const a=Math.random()*6.28;u.dir=Math.random()<.5?{x:0,y:0}:{x:Math.cos(a),y:Math.sin(a)}}}
