/* ========== 連線：快照 ========== */
const ZS=['alive','turning','corpse','gone','escaped'],ZF=['hp','maxHp','t','rv','cdT','lungeCd','senseCd','stun','slowT','inv','hurtFx','sw','biW','lungeW','lungeT','useT','adr','rec','kills','stag','pois','slowH','hid','rvl','qW'];
const eid=e=>e==null?-1:typeof e==='string'?e:e.i,ent=c=>typeof c==='string'?c:G.humans[c];
const forMe=w=>w==null||w===G.player||typeof w==='string'&&w===G.player.kind;
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),x:G.exitOpen?G.exits:0,grid:grid.map(r=>r.join('')),rooms:rooms.map(r=>[r.x0,r.y0]),diff:[G.diff,G.hB,G.gB],hd:G.hide?1:0,
  E:G.humans.map(u=>[u.name,u.cls,u.pid,R1(u.x),R1(u.y),u.kind,u.king?1:0,u.r,ZS.indexOf(u.state)]),T:G.tasks.map(t=>[t.tx,t.ty,t.x,t.y,t.big?1:0,t.name])}}
function snapMsg(slow){const m={t:'s',n:F2(G.time),g:[G.done,G.escaped,F2(G.senseT)],E:G.humans.map(u=>[...E0(u),ZS.indexOf(u.state),(isH(u)?0:1)|(u.working?2:0)|(u.ai?4:0)|(u.king?8:0)|(KTS.indexOf(u.kt)+1<<4),u.sel,u.sl.map(s=>s?[WK.indexOf(s.k),s.a]:0),...ZF.map(k=>F2(u[k]||0))]),pi:G.pings.map(p=>[R1(p.x),R1(p.y),F2(p.age),p.big?1:0]),gs:G.gas.map(g=>[R1(g.x),R1(g.y),F2(g.t)]),ev:EV};
  if(slow){m.T=G.tasks.map(t=>[F2(t.prog),t.done?1:0]);m.I=G.items.map(i=>[R1(i.x),R1(i.y),WK.indexOf(i.k)])}EV=[];return m}
function applyIn(id,m){const e=G.humans.find(q=>q.pid===id);if(!e||e.ai)return;const I=e.in||(e.in=blankIn()),n=v=>Number.isFinite(+v)?+v:0;
  I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.e=!!m.e;I.f=!!m.h;I.s=clamp(n(m.s)|0,0,3);for(const k of String(m.p||''))if('ALQFG'.includes(k))I[k]=1;e.aim=n(m.f);
  if(m.tp===e.tp&&e.state==='alive'&&G.time>=(isH(e)?WAKE:GRACE)){e.x=clamp(n(m.x),T,W*T-T);e.y=clamp(n(m.y),T,H*T-T);if(e.rbTp!==e.tp||!e.rb){e.rb=[];e.rbTp=e.tp}const at=performance.now(),st=m.c?srcTime(e,n(m.c),at):at,l=e.rb[e.rb.length-1];if(!l||st>l[0]){e.rb.push([st,e.x,e.y,e.aim]);if(e.rb.length>12)e.rb.shift()}}}
function buildReplica(m){grid=m.grid.map(r=>Uint8Array.from(r,Number));rooms=m.rooms.map(([x0,y0])=>({x0,y0,cx:x0+(RW>>1),cy:y0+(RH>>1)}));gridVer++;renderMap();
  const E=m.E.map(([name,cls,pid,x,y,kind,king,r,st],i)=>mkUnit(i,{name,cls,pid,ai:!pid,x,y,kind,king:!!king,r,state:ZS[st],buf:[]})),mine=E.find(e=>e.pid===ME);if(!mine)return false;
  G={gas:[],remote:true,role:mine.kind,cls:mine.cls,player:mine,humans:E,ghosts:[],tasks:m.T.map(([tx,ty,x,y,big,name])=>({tx,ty,x,y,big:!!big,name,prog:0,done:false})),items:[],parts:[],shake:0,exits:null,exitOpen:false,done:0,time:0,pings:[],fts:[],tr:[],senseT:0,escaped:0,over:false,running:true,spectate:false,pulse:0,hb:0,catchFx:0,diff:m.diff[0],hB:m.diff[1],gB:m.diff[2],hide:!!m.hd};
  applyConf(G.conf=m.c);G.time=m.n||0;if(m.x){G.exits=m.x;G.exitOpen=true}beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());G.time=m.n;[G.done,G.escaped,G.senseT]=m.g;
  m.E.forEach((a,i)=>{const u=G.humans[i],keep=u===P?[u.lungeT,u.lungeCd]:0;u.state=ZS[a[6]];u.kind=a[7]&1?'z':'h';u.ai=!!(a[7]&4);u.king=!!(a[7]&8);u.kt=KTS[(a[7]>>4)-1]||'';
    if(u===P){if(a[5]!==u.tp||u.state!=='alive'){u.tp=a[5];u.x=a[0];u.y=a[1]}}else{const l=u.buf[u.buf.length-1];if(l&&a[5]!==u.tp)u.buf.length=0;u.tp=a[5];u.buf.push([at,a[0],a[1],a[2]]);if(u.buf.length>12)u.buf.shift();u.dir={x:a[3],y:a[4]};u.sel=a[8];u.working=!!(a[7]&2)}
    u.sl=a[9].map(s=>s?{k:WK[s[0]],a:s[1]}:null);ZF.forEach((k,j)=>u[k]=a[10+j]);if(keep){u.lungeT=keep[0];if(G.lgAt&&performance.now()-G.lgAt<400)u.lungeCd=keep[1]}});
  G.gas=m.gs.map(([x,y,t])=>({x,y,t}));
  G.pings=m.pi.map(([x,y,age,big])=>({x,y,age,big}));
  if(m.T){m.T.forEach((a,i)=>{G.tasks[i].prog=a[0];G.tasks[i].done=!!a[1]});G.items=m.I.map(([x,y,k])=>({x,y,k:WK[k]}))}
  const un=v=>v===null?undefined:v;for(const e of m.ev){const k=e[0];if(k==='p')fxP(e[1],e[2],e[3]);else if(k==='r')fxRing(...e.slice(1).map(un));else if(k==='f')ft(e[1],e[2],e[3],e[4]);else if(k==='l')addLog(e[1],e[2],1,e[3]===-1?null:ent(e[3]));else if(k==='t')sfx(e[1]===-1?null:ent(e[1]),e[2],...e.slice(3).map(un));else if(k==='c')hitFx(ent(e[1]),ent(e[2]));else if(k==='k')shakeFor(e[1],...e[2].map(ent));else if(k==='b')tracer(e[1],e[2],e[3],e[4],e[5]);else if(k==='x'){G.exits=e[1];G.exitOpen=true;showExits()}}}

/* 自己馬上動；其他人延遲 110ms 補間。當人類時，殭屍照移動方向預測到「現在」，才不會看起來還有距離就被咬 */
function clientTick(dt){const P=G.player,I=readLocal(),now=performance.now(),ahead=isH(P)&&P.state==='alive';G.time+=dt;
  for(const e of G.humans){if(e===P||!e.buf.length)continue;const pre=ahead&&!isH(e)&&e.stun<=0&&e.state==='alive',p=sampleAt(e.buf,now+(pre?20:-110));
    if(pre&&e.sm===e.tp&&Math.hypot(p[0]-e.x,p[1]-e.y)<60&&!opaque(tile(p[0]),tile(p[1]))){const k=1-Math.exp(-dt*22);e.x+=(p[0]-e.x)*k+(e.vx||0)*dt*(1-k);e.y+=(p[1]-e.y)*k+(e.vy||0)*dt*(1-k)}else if(!pre||!opaque(tile(p[0]),tile(p[1]))){e.x=p[0];e.y=p[1]}
    if(pre){const B=e.buf,b=B[B.length-1],a=B[B.length-2],d=a?(b[0]-a[0])/1000:0;e.vx=d>.01?(b[1]-a[1])/d:0;e.vy=d>.01?(b[2]-a[2])/d:0}e.sm=pre?e.tp:-1;e.face=p[2]}
  P.lungeT=Math.max(0,P.lungeT-dt);
  if(P.state==='alive'){P.dir=I.d;P.working=isH(P)&&G.time>=WAKE&&I.e&&!I.f&&!!nearTask(P);
    if(I.L&&!isH(P)&&!(P.king&&!kOf(P).lunge)&&P.lungeCd<=0&&P.stun<=0&&G.time>=GRACE){P.lungeT=LUNGE.t;P.lungeA=P.aim;P.lungeCd=P.king?kOf(P).lunge:LUNGE.cd;G.lgAt=now}
    let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const sp=uSp(P),d=spdDir(P);if(sp>0&&!P.working)moveEnt(P,d.x,d.y,sp,s)}P.face=P.aim}
  const p=['A','L','Q','F','G'].filter(k=>I[k]).join('');inT-=dt;
  if(p||inT<=0){inT=.045;toHost({t:'in',c:Math.round(now),x:R1(P.x),y:R1(P.y),f:F2(P.aim),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],e:I.e?1:0,h:I.f?1:0,s:I.s,p});doneIn(I)}}
