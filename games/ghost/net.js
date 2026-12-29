const eid=e=>e==null?-1:typeof e==='string'?e:e.kind==='h'?e.i:100+e.gi,ent=c=>c>=100?G.ghosts[c-100]:G.humans[c];
const forMe=w=>w==null||w===G.player||w==='h'&&G.player.kind==='h'||w==='g'&&G.player.kind==='g';
const HF=['hp','maxHp','inv','boostT','stealthT','chargeT','slow','silenceT','rootT','adrT','sprintT','skillCd','arrowCd','xp','downT','revP','healT','stillT','flee'];
const GF=['stun','dashCd','dashT','senseCd','senseT','howlCd','slowT','blindT','blindMul','lurkT','drain','hits','kills','hurtFx','howlFx','down','wind'];
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),x:G.exitOpen?G.exits:0,grid:grid.map(r=>r.join('')),rooms:rooms.map(r=>[r.x0,r.y0]),diff:[G.diff,G.hB,G.gB],
  H:G.humans.map(h=>[h.name,h.cls,h.pid,R1(h.x),R1(h.y),h.hp,h.maxHp]),Q:G.ghosts.map(g=>[g.name,g.cls,g.pid,R1(g.x),R1(g.y),g.r]),
  T:G.tasks.map(t=>[t.tx,t.ty,t.x,t.y,t.big?1:0,t.name]),C:G.cargos.map(c=>[c.name,c.fx,c.col,c.x,c.y,c.bx,c.by,c.btx,c.bty])}}
function snapMsg(slow){const m={t:'s',n:F2(G.time),g:[G.done,G.escaped,G.dead,F2(G.flareT),F2(G.flareFx),G.flareP?[R1(G.flareP.x),R1(G.flareP.y)]:0,F2(G.revealT||0)],
  H:G.humans.map(h=>[...E0(h),ST.indexOf(h.state),(h.working?1:0)|(h.reviving?2:0),h.item?ITEM_KEYS.indexOf(h.item)+1:0,...HF.map(k=>F2(h[k]||0))]),
  Q:G.ghosts.map(g=>[...E0(g),...GF.map(k=>F2(g[k]||0))]),
  hk:G.hooks.map(k=>[R1(k.x),R1(k.y),k.owner.gi]),wi:G.wisps.map(w=>[R1(w.x),R1(w.y),w.tg?w.tg.i:-1]),fl:G.flashes.map(f=>[R1(f.x),R1(f.y),F2(f.age),f.strong?1:0,f.spray?1:0,f.R,F2(f.a),F2(f.half)]),
  ba:G.barriers.map(w=>[R1(w.x),R1(w.y),F2(w.t),F2(w.max)]),pi:G.pings.map(p=>[R1(p.x),R1(p.y),F2(p.age),p.big?1:0]),sm:G.smokes.map(p=>[R1(p.x),R1(p.y),F2(p.age)]),
  bl:G.humans.filter(h=>h.blinkFx).map(h=>[h.i,R1(h.blinkFx.x),R1(h.blinkFx.y),F2(h.blinkFx.age)]),rp:G.ghosts.filter(g=>g.repelFx).map(g=>[g.gi,R1(g.repelFx.x),R1(g.repelFx.y),F2(g.repelFx.age)]),ev:EV};
  if(slow){m.T=G.tasks.map(t=>[F2(t.prog*100)/100,t.done?1:0,F2(t.lost||0),F2(Math.max(0,t.sabCd||0)),F2(t.sabFx||0)]);m.I=G.items.map(i=>[i.tx,i.ty,ITEM_KEYS.indexOf(i.type)]);m.gr=G.graves.map(q=>[R1(q.x),R1(q.y),q.color])}
  m.C=G.cargos.map(c=>[CS.indexOf(c.state),R1(c.x),R1(c.y),c.carrier?c.carrier.i:-1]);EV=[];return m}
/* 主機收到朋友的操作 */
function applyIn(id,m){const e=[...G.humans,...G.ghosts].find(q=>q.pid===id);if(!e||e.ai)return;const I=e.in||(e.in=blankIn()),n=v=>Number.isFinite(+v)?+v:0;
  I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.e=!!m.e;for(const k of m.p||'')if(k in I)I[k]=1;if(m.a!=null)I.a=n(m.a);e.auto=!!m.au;e.face=n(m.f);
  if(m.tp===e.tp&&(e.kind==='g'||e.state==='alive')&&!(e.kind==='g'&&G.time<GRACE)){e.x=clamp(n(m.x),T,W*T-T);e.y=clamp(n(m.y),T,H*T-T);if(e.rbTp!==e.tp||!e.rb){e.rb=[];e.rbTp=e.tp}const at=performance.now(),st=m.c?srcTime(e,n(m.c),at):at,l=e.rb[e.rb.length-1];if(!l||st>l[0]){e.rb.push([st,e.x,e.y,e.face]);if(e.rb.length>12)e.rb.shift()}}}
/* 朋友端：用主機給的資料重建同一個 G，畫面程式完全共用 */
function buildReplica(m){grid=m.grid.map(r=>Uint8Array.from(r,Number));rooms=m.rooms.map(([x0,y0])=>({x0,y0,cx:x0+(RW>>1),cy:y0+(RH>>1)}));gridVer++;renderMap();
  const base={dir:{x:0,y:0},face:0,path:[],tp:0,buf:[]};
  const humans=m.H.map(([name,cls,pid,x,y,hp,maxHp],i)=>({...base,buf:[],kind:'h',i,name,cls,skill:CLS[cls].skill,pid,ai:!pid,color:COLORS[i],x,y,r:10,hp,maxHp,spd:CLS[cls].spd||1,state:'alive',item:null,carry:null,...Object.fromEntries(HF.slice(2).map(k=>[k,0]))}));
  const ghosts=m.Q.map(([name,cls,pid,x,y,r],gi)=>({...base,buf:[],kind:'g',gi,name,cls,pid,ai:!pid,x,y,r,...Object.fromEntries(GF.map(k=>[k,0])),blindMul:1}));
  const mine=[...humans,...ghosts].find(e=>e.pid===ME);if(!mine)return false;
  G={remote:true,role:mine.kind,cls:mine.cls,player:mine,humans,ghosts,tasks:m.T.map(([tx,ty,x,y,big,name])=>({tx,ty,x,y,big:!!big,name,prog:0,done:false})),cargos:m.C.map(([name,fx,col,x,y,bx,by,btx,bty])=>({name,fx,col,x,y,bx,by,btx,bty,state:'hidden',carrier:null})),
    items:[],parts:[],shake:0,exits:null,exitOpen:false,done:0,time:0,pings:[],graves:[],arrows:[],fts:[],wards:[],smokes:[],hooks:[],traps:[],wisps:[],flashes:[],barriers:[],flareT:0,flareFx:0,flareP:null,revealT:0,escaped:0,dead:0,over:false,running:true,spectate:false,pulse:0,hb:0,catchFx:0,diff:m.diff[0],hB:m.diff[1],gB:m.diff[2]};
  applyConf(G.conf=m.c);G.time=m.n||0;if(m.x){G.exits=m.x;G.exitOpen=true}
  beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());G.time=m.n;[G.done,G.escaped,G.dead,G.flareT,G.flareFx]=m.g;G.flareP=m.g[5]?{x:m.g[5][0],y:m.g[5][1]}:null;G.revealT=m.g[6];
  const put=(e,a)=>{if(e===P){if(a[5]!==e.tp||e.state!=='alive'&&e.kind==='h'){e.tp=a[5];e.x=a[0];e.y=a[1]}}else{const l=e.buf[e.buf.length-1];if(l&&a[5]!==e.tp)e.buf.length=0;e.tp=a[5];e.buf.push([at,a[0],a[1],a[2]]);if(e.buf.length>12)e.buf.shift();e.dir={x:a[3],y:a[4]}}};
  m.H.forEach((a,i)=>{const h=G.humans[i];h.state=ST[a[6]];put(h,a);if(h!==P||h.state!=='alive'){h.working=!!(a[7]&1);h.reviving=!!(a[7]&2)}h.item=a[8]?ITEM_KEYS[a[8]-1]:null;HF.forEach((k,j)=>h[k]=a[9+j]);h.carry=null;h.blinkFx=null});
  m.Q.forEach((a,i)=>{const g=G.ghosts[i];put(g,a);GF.forEach((k,j)=>g[k]=a[6+j]);g.repelFx=null});
  for(const [i,x,y,age] of m.bl)G.humans[i].blinkFx={x,y,age};for(const [i,x,y,age] of m.rp)G.ghosts[i].repelFx={x,y,age};
  G.hooks=m.hk.map(([x,y,g])=>({x,y,owner:G.ghosts[g]}));const old=G.wisps;G.wisps=m.wi.map(([x,y,t],i)=>{const o=old.find(w=>w.tg===G.humans[t]&&Math.hypot(w.x-x,w.y-y)<60),trail=o?o.trail:[];trail.push([x,y]);if(trail.length>6)trail.shift();return{x,y,tg:G.humans[t],trail}});
  G.flashes=m.fl.map(([x,y,age,s,p,R,a,half])=>({x,y,age,strong:!!s,spray:!!p,R,a,half}));G.barriers=m.ba.map(([x,y,t,max])=>({x,y,t,max}));G.pings=m.pi.map(([x,y,age,big])=>({x,y,age,big}));G.smokes=m.sm.map(([x,y,age])=>({x,y,age}));
  if(m.T){m.T.forEach((a,i)=>{const t=G.tasks[i];t.prog=a[0];t.done=!!a[1];t.lost=a[2];t.sabCd=a[3];t.sabFx=a[4]});G.items=m.I.map(([tx,ty,k])=>({tx,ty,x:tx*T+T/2,y:ty*T+T/2,type:ITEM_KEYS[k]}));G.graves=m.gr.map(([x,y,color])=>({x,y,color}))}
  m.C.forEach((a,i)=>{const c=G.cargos[i];c.state=CS[a[0]];c.x=a[1];c.y=a[2];c.carrier=a[3]>=0?G.humans[a[3]]:null;if(c.carrier)c.carrier.carry=c});
  for(const e of m.ev){const k=e[0];if(k==='p')fxP(e[1],e[2],e[3].tg!=null?{...e[3],tg:ent(e[3].tg)}:e[3]);else if(k==='r')fxRing(...e.slice(1).map(v=>v===null?undefined:v));else if(k==='f')ft(e[1],e[2],e[3],e[4]);else if(k==='l')addLog(e[1],e[2],1,e[3]===-1?null:typeof e[3]==='string'?e[3]:ent(e[3]));
    else if(k==='t')sfx(e[1]===-1?null:ent(e[1]),e[2],...e.slice(3).map(v=>v===null?undefined:v));else if(k==='c')hitFx(ent(e[1]),ent(e[2]));else if(k==='k')shakeFor(e[1],...e[2].map(ent));else if(k==='x'){G.exits=e[1];showExits()}}}
function clientTick(dt){const P=G.player,I=readLocal();G.time+=dt;
  // 其他人延遲 110ms 補間。當人類時，鬼改成照移動方向預測到「現在」，才不會看起來還有距離就被抓
  const now=performance.now(),ahead=P.kind==='h'&&P.state==='alive';for(const e of[...G.humans,...G.ghosts]){if(e===P||!e.buf.length)continue;const pre=ahead&&e.kind==='g'&&e.stun<=0,p=sampleAt(e.buf,now+(pre?20:-110));
    if(pre&&e.sm===e.tp&&Math.hypot(p[0]-e.x,p[1]-e.y)<60&&!opaque(tile(p[0]),tile(p[1]))){const k=1-Math.exp(-dt*22);e.x+=(p[0]-e.x)*k+(e.vx||0)*dt*(1-k);e.y+=(p[1]-e.y)*k+(e.vy||0)*dt*(1-k)}else if(!pre||!opaque(tile(p[0]),tile(p[1]))){e.x=p[0];e.y=p[1]}
    if(pre){const B=e.buf,b=B[B.length-1],a=B[B.length-2],d=a?(b[0]-a[0])/1000:0;e.vx=d>.01?(b[1]-a[1])/d:0;e.vy=d>.01?(b[2]-a[2])/d:0}e.sm=pre?e.tp:-1;e.face=p[2]}
  if(P.kind==='g'||P.state==='alive'){P.dir=I.d;
    if(P.kind==='h'&&G.time>=WAKE){const dn=nearDowned(P),tk=nearTask(P);P.reviving=!!(dn&&I.e&&!P.carry);P.working=!P.reviving&&!P.carry&&!!(tk&&I.e)}
    let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const sp=P.kind==='h'?humSp(P):ghoSp(P);if(sp>0)moveEnt(P,P.dir.x,P.dir.y,sp,s)}
    P.stillT=Math.hypot(I.d.x,I.d.y)>.1||P.working?0:P.stillT}
  const p=['E','S','F','Q','R'].filter(k=>I[k]).join('');inT-=dt;
  if(p||inT<=0){inT=.045;toHost({t:'in',c:Math.round(performance.now()),x:R1(P.x),y:R1(P.y),f:F2(P.face),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],e:I.e?1:0,p,a:I.a,au:P.auto?1:0});doneIn(I)}}
