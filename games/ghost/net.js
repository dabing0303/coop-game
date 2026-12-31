const HF=['hp','maxHp','inv','boostT','stealthT','chargeT','slow','silenceT','rootT','adrT','sprintT','skillCd','xp','downT','revP','healT','stillT','flee','pois'];
const GF=['stun','dashCd','dashT','senseCd','senseT','howlCd','slowT','blindT','blindMul','lurkT','drain','hits','kills','hurtFx','howlFx','down','wind','cdT','biW','sw','rec','hitT','camT'];
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),x:G.exitOpen?G.exits:0,...mapMsg(),diff:G.diff,
  H:G.humans.map(h=>[h.name,h.cls,h.pid,R1(h.x),R1(h.y),h.hp,h.maxHp]),Q:G.ghosts.map(g=>[g.name,g.cls,g.pid,R1(g.x),R1(g.y),g.r]),
  T:G.tasks.map(t=>[t.tx,t.ty,t.x,t.y,t.big?1:0,t.name]),C:G.cargos.map(c=>[c.name,c.fx,c.col,c.x,c.y,c.bx,c.by,c.btx,c.bty])}}
function snapMsg(slow){const m={t:'s',n:F2(G.time),g:[G.done,G.escaped,G.dead,F2(G.flareT),F2(G.flareFx),G.flareP?[R1(G.flareP.x),R1(G.flareP.y)]:0,F2(G.revealT||0)],
  H:G.humans.map(h=>[...E0(h),ST.indexOf(h.state),(h.working?1:0)|(h.reviving?2:0),h.item?ITEM_KEYS.indexOf(h.item)+1:0,...HF.map(k=>F2(h[k]||0))]),
  Q:G.ghosts.map(g=>[...E0(g),...GF.map(k=>F2(g[k]||0))]),
  hk:hookPack(g=>g.gi),wi:G.wisps.map(w=>[R1(w.x),R1(w.y),w.tg?w.tg.i:-1]),fl:G.flashes.map(f=>[R1(f.x),R1(f.y),F2(f.age),f.strong?1:0,f.spray?1:0,f.R,F2(f.a),F2(f.half)]),
  ba:G.barriers.map(w=>[R1(w.x),R1(w.y),F2(w.t),F2(w.max)]),pi:G.pings.map(p=>[R1(p.x),R1(p.y),F2(p.age),p.big?1:0]),sm:G.smokes.map(p=>[R1(p.x),R1(p.y),F2(p.age)]),
  bl:G.humans.filter(h=>h.blinkFx).map(h=>[h.i,R1(h.blinkFx.x),R1(h.blinkFx.y),F2(h.blinkFx.age)]),rp:G.ghosts.filter(g=>g.repelFx).map(g=>[g.gi,R1(g.repelFx.x),R1(g.repelFx.y),F2(g.repelFx.age)]),ev:EV};
  if(G.doubles.length)m.db=G.doubles.map(d=>[d.fake.i,R1(d.x),R1(d.y),F2(d.face)]);if(G.traps.length)m.wb=webPack(g=>g.gi);if(G.mush.length)m.mu=mushPack();if(G.imps.length)m.im=G.imps.map(i=>[R1(i.x),R1(i.y),F2(Math.max(0,i.t)),F2(i.face)]);if(G.cams.length)m.cm=G.cams.map(c=>[R1(c.x),R1(c.y),c.n,c.owner.i,c.on?1:0]);
  if(slow){m.T=G.tasks.map(t=>[F2(t.prog*100)/100,t.done?1:0,F2(t.lost||0),F2(Math.max(0,t.sabCd||0)),F2(t.sabFx||0)]);m.I=G.items.map(i=>[i.tx,i.ty,ITEM_KEYS.indexOf(i.type)]);m.gr=G.graves.map(q=>[R1(q.x),R1(q.y),q.color])}
  m.C=G.cargos.map(c=>[CS.indexOf(c.state),R1(c.x),R1(c.y),c.carrier?c.carrier.i:-1]);EV=[];return m}
/* 主機收到朋友的操作 */
function applyIn(id,m){const e=[...G.humans,...G.ghosts].find(q=>q.pid===id);if(!e||e.ai)return;const I=e.in||(e.in=blankIn()),n=v=>Number.isFinite(+v)?+v:0;
  I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.e=!!m.e;for(const k of m.p||'')if(k in I)I[k]=1;if(m.a!=null)I.a=n(m.a);if(m.r)e.aimD=clamp(n(m.r),0,999);e.auto=!!m.au;e.face=n(m.f);
  if(m.tp===e.tp&&(e.kind==='g'||e.state==='alive')&&!(e.kind==='g'&&G.time<GRACE))moveIn(e,m)}
/* 朋友端：用主機給的資料重建同一個 G，畫面程式完全共用 */
function buildReplica(m){readMap(m);renderMap();
  const base={dir:{x:0,y:0},face:0,path:[],tp:0,buf:[]};
  const humans=m.H.map(([name,cls,pid,x,y,hp,maxHp],i)=>({...base,buf:[],kind:'h',i,name,cls,skill:CLS[cls].skill,pid,ai:!pid,color:COLORS[i],x,y,r:10,hp,maxHp,spd:CLS[cls].spd||1,state:'alive',item:null,carry:null,...Object.fromEntries(HF.slice(2).map(k=>[k,0]))}));
  const ghosts=m.Q.map(([name,cls,pid,x,y,r],gi)=>({...base,buf:[],kind:'g',gi,name,cls,pid,ai:!pid,x,y,r,...Object.fromEntries(GF.map(k=>[k,0])),blindMul:1}));
  const own=[...humans,...ghosts].find(e=>e.pid===ME),mine=own||watcher(humans[0],'dead');
  G={remote:true,watch:!own,role:mine.kind,cls:mine.cls,player:mine,humans,ghosts,tasks:m.T.map(([tx,ty,x,y,big,name])=>({tx,ty,x,y,big:!!big,name,prog:0,done:false})),cargos:m.C.map(([name,fx,col,x,y,bx,by,btx,bty])=>({name,fx,col,x,y,bx,by,btx,bty,state:'hidden',carrier:null})),
    items:[],parts:[],shake:0,exits:null,exitOpen:false,done:0,time:0,pings:[],graves:[],arrows:[],fts:[],wards:[],smokes:[],hooks:[],traps:[],mush:[],imps:[],doubles:[],wisps:[],flashes:[],barriers:[],cams:[],flareT:0,flareFx:0,flareP:null,revealT:0,escaped:0,dead:0,over:false,running:true,spectate:false,pulse:0,hb:0,catchFx:0,diff:m.diff};
  applyConf(G.conf=m.c);G.time=m.n||0;if(m.x){G.exits=m.x;G.exitOpen=true}
  beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());G.time=m.n;[G.done,G.escaped,G.dead,G.flareT,G.flareFx]=m.g;G.flareP=m.g[5]?{x:m.g[5][0],y:m.g[5][1]}:null;G.revealT=m.g[6];
  const put=(e,a)=>{if(e===P){if(a[5]!==e.tp||e.state!=='alive'&&e.kind==='h'){e.tp=a[5];e.x=a[0];e.y=a[1]}}else{const l=e.buf[e.buf.length-1];if(l&&a[5]!==e.tp)e.buf.length=0;e.tp=a[5];e.buf.push([at,a[0],a[1],a[2]]);if(e.buf.length>12)e.buf.shift();e.dir={x:a[3],y:a[4]}}};
  m.H.forEach((a,i)=>{const h=G.humans[i];h.state=ST[a[6]];put(h,a);if(h!==P||h.state!=='alive'){h.working=!!(a[7]&1);h.reviving=!!(a[7]&2)}h.item=a[8]?ITEM_KEYS[a[8]-1]:null;HF.forEach((k,j)=>h[k]=a[9+j]);h.carry=null;h.blinkFx=null});
  m.Q.forEach((a,i)=>{const g=G.ghosts[i];put(g,a);GF.forEach((k,j)=>g[k]=a[6+j]);g.repelFx=null});
  for(const [i,x,y,age] of m.bl)G.humans[i].blinkFx={x,y,age};for(const [i,x,y,age] of m.rp)G.ghosts[i].repelFx={x,y,age};
  G.hooks=hookRead(m.hk,g=>G.ghosts[g]);const old=G.wisps;G.wisps=m.wi.map(([x,y,t],i)=>{const o=old.find(w=>w.tg===G.humans[t]&&Math.hypot(w.x-x,w.y-y)<60),trail=o?o.trail:[];trail.push([x,y]);if(trail.length>6)trail.shift();return{x,y,tg:G.humans[t],trail}});
  G.flashes=m.fl.map(([x,y,age,s,p,R,a,half])=>({x,y,age,strong:!!s,spray:!!p,R,a,half}));G.barriers=m.ba.map(([x,y,t,max])=>({x,y,t,max}));G.pings=m.pi.map(([x,y,age,big])=>({x,y,age,big}));G.smokes=m.sm.map(([x,y,age])=>({x,y,age}));
  G.cams=(m.cm||[]).map(([x,y,n,o,on])=>({x,y,n,owner:G.humans[o],on:!!on,age:9}));G.traps=webRead(m.wb,g=>G.ghosts[g]);G.mush=mushRead(m.mu);{const old=G.imps;G.imps=(m.im||[]).map(([x,y,t,face])=>{const o=old.filter(q=>!q.used&&Math.hypot(q.qx-x,q.qy-y)<30)[0];if(o)o.used=1;return{x:o?o.x:x,y:o?o.y:y,qx:x,qy:y,t,face,r:IMP.r}})}{const old=G.doubles;G.doubles=(m.db||[]).map(([i,x,y,face])=>{const o=old.find(d=>d.fake.i===i),h=G.humans[i],D=o||{x,y};return Object.assign(D,{...h,x:D.x,y:D.y,i:100+i,fake:h,state:'alive',inv:0,stealthT:0,slow:0,stillT:0,silenceT:0,rootT:0,chargeT:0,boostT:0,blinkFx:null,carry:null,working:false,qx:x,qy:y,face,dir:{x:Math.cos(face),y:Math.sin(face)},wx:D.wx,wy:D.wy,wp:D.wp,wt:D.wt})})}
  if(m.T){m.T.forEach((a,i)=>{const t=G.tasks[i];t.prog=a[0];t.done=!!a[1];t.lost=a[2];t.sabCd=a[3];t.sabFx=a[4]});G.items=m.I.map(([tx,ty,k])=>({tx,ty,x:tx*T+T/2,y:ty*T+T/2,type:ITEM_KEYS[k]}));G.graves=m.gr.map(([x,y,color])=>({x,y,color}))}
  m.C.forEach((a,i)=>{const c=G.cargos[i];c.state=CS[a[0]];c.x=a[1];c.y=a[2];c.carrier=a[3]>=0?G.humans[a[3]]:null;if(c.carrier)c.carrier.carry=c});
  playEvents(m.ev,e=>{G.exits=e[1];showExits()})}
function clientTick(dt){const P=G.player,I=readLocal();G.time+=dt;for(const i of G.imps){const k=1-Math.exp(-dt*18);i.x+=(i.qx-i.x)*k;i.y+=(i.qy-i.y)*k}for(const d of G.doubles){const k=1-Math.exp(-dt*18);d.x+=(d.qx-d.x)*k;d.y+=(d.qy-d.y)*k}
  // 其他人延遲 110ms 補間。當人類時，鬼改成照移動方向預測到「現在」，才不會看起來還有距離就被抓
  const ahead=P.kind==='h'&&P.state==='alive';followAll(dt,e=>ahead&&e.kind==='g'&&e.stun<=0);
  if(P.kind==='g'||P.state==='alive'){P.dir=I.d;
    if(P.kind==='h'&&G.time>=WAKE){const dn=nearDowned(P),tk=nearTask(P);P.reviving=!!(dn&&I.e&&!P.carry);P.working=!P.reviving&&!P.carry&&!!(tk&&I.e)}
    let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const sp=P.kind==='h'?humSp(P):ghoSp(P);if(sp>0)moveEnt(P,P.dir.x,P.dir.y,sp,s)}
    P.stillT=Math.hypot(I.d.x,I.d.y)>.1||P.working?0:P.stillT}
  const p=['E','S','F','Q','R','A'].filter(k=>I[k]).join('');inT-=dt;
  if(p||inT<=0){inT=.045;toHost({t:'in',c:Math.round(performance.now()),x:R1(P.x),y:R1(P.y),f:F2(P.face),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],e:I.e?1:0,p,a:I.a,r:I.S&&P.kind==='g'?Math.round(P.aimD||0):0,au:P.auto?1:0});doneIn(I)}}
