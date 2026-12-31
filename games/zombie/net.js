/* ========== 連線：快照 ========== */
const ZS=['alive','turning','corpse','gone','escaped','rise'],ZF=['hp','maxHp','t','rv','cdT','lungeCd','senseCd','stun','slowT','inv','hurtFx','sw','biW','lungeW','lungeT','useT','adr','rec','kills','stag','pois','slowH','hid','rvl','qW'];
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),x:G.exitOpen?G.exits:0,...mapMsg(),diff:G.diff,hd:G.hide?1:0,
  E:G.humans.map(u=>[u.name,u.cls,u.pid,R1(u.x),R1(u.y),u.kind,u.king?1:0,u.r,ZS.indexOf(u.state)]),T:G.tasks.map(t=>[t.tx,t.ty,t.x,t.y,t.big?1:0,t.name])}}
function snapMsg(slow){const m={t:'s',n:F2(G.time),g:[G.done,G.escaped,F2(G.senseT)],E:G.humans.map(u=>[...E0(u),ZS.indexOf(u.state),(isH(u)?0:1)|(u.working?2:0)|(u.ai?4:0)|(u.king?8:0)|(KTS.indexOf(u.kt)+1<<4)|(u.min?128:0),u.sel,u.sl.map(s=>s?[WK.indexOf(s.k),s.a]:0),...ZF.map(k=>F2(u[k]||0))]),pi:G.pings.map(p=>[R1(p.x),R1(p.y),F2(p.age),p.big?1:0]),gs:mushPack(),hk:hookPack(u=>u.i),wb:webPack(u=>u.i),ev:EV};
  if(slow){m.T=G.tasks.map(t=>[F2(t.prog),t.done?1:0]);m.I=G.items.map(i=>[R1(i.x),R1(i.y),WK.indexOf(i.k)])}EV=[];return m}
function applyIn(id,m){const e=G.humans.find(q=>q.pid===id);if(!e||e.ai)return;const I=e.in||(e.in=blankIn()),n=v=>Number.isFinite(+v)?+v:0;
  I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.e=!!m.e;I.f=!!m.h;I.s=clamp(n(m.s)|0,0,3);for(const k of String(m.p||''))if('ALQFG'.includes(k))I[k]=1;e.aim=n(m.f);if(m.r)e.aimD=clamp(n(m.r),0,999);
  if(m.tp===e.tp&&e.state==='alive'&&G.time>=(isH(e)?WAKE:GRACE))moveIn(e,m)}
function buildReplica(m){readMap(m);renderMap();
  const E=m.E.map(([name,cls,pid,x,y,kind,king,r,st],i)=>mkUnit(i,{name,cls,pid,ai:!pid,x,y,kind,king:!!king,r,state:ZS[st],buf:[]})),own=E.find(e=>e.pid===ME),mine=own||watcher(mkUnit(0,{}),'gone');
  G={mush:[],hooks:[],traps:[],remote:true,watch:!own,role:mine.kind,cls:mine.cls,player:mine,humans:E,ghosts:[],tasks:m.T.map(([tx,ty,x,y,big,name])=>({tx,ty,x,y,big:!!big,name,prog:0,done:false})),items:[],parts:[],shake:0,exits:null,exitOpen:false,done:0,time:0,pings:[],fts:[],tr:[],senseT:0,escaped:0,over:false,running:true,spectate:false,pulse:0,hb:0,catchFx:0,diff:m.diff,hide:!!m.hd};
  applyConf(G.conf=m.c);G.time=m.n||0;if(m.x){G.exits=m.x;G.exitOpen=true}beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());G.time=m.n;[G.done,G.escaped,G.senseT]=m.g;
  while(G.humans.length<m.E.length)G.humans.push(mkUnit(G.humans.length,{kind:'z',state:'gone',buf:[]}));      // 屍母召喚用的位子，揭曉後才有
  m.E.forEach((a,i)=>{const u=G.humans[i],keep=u===P?[u.lungeT,u.lungeCd]:0;u.state=ZS[a[6]];u.kind=a[7]&1?'z':'h';u.ai=!!(a[7]&4);u.king=!!(a[7]&8);u.kt=KTS[(a[7]>>4&7)-1]||'';if(a[7]&128&&!u.min){u.min=true;u.name='召喚的殭屍';u.color='#7d8a78'}
    if(u===P){if(a[5]!==u.tp||u.state!=='alive'){u.tp=a[5];u.x=a[0];u.y=a[1]}}else{const l=u.buf[u.buf.length-1];if(l&&a[5]!==u.tp)u.buf.length=0;u.tp=a[5];u.buf.push([at,a[0],a[1],a[2]]);if(u.buf.length>12)u.buf.shift();u.dir={x:a[3],y:a[4]};u.sel=a[8];u.working=!!(a[7]&2)}
    u.sl=a[9].map(s=>s?{k:WK[s[0]],a:s[1]}:null);ZF.forEach((k,j)=>u[k]=a[10+j]);if(keep){u.lungeT=keep[0];if(G.lgAt&&performance.now()-G.lgAt<400)u.lungeCd=keep[1]}});
  G.mush=mushRead(m.gs);G.hooks=hookRead(m.hk,i=>G.humans[i]);G.traps=webRead(m.wb,i=>G.humans[i]);
  G.pings=m.pi.map(([x,y,age,big])=>({x,y,age,big}));
  if(m.T){m.T.forEach((a,i)=>{G.tasks[i].prog=a[0];G.tasks[i].done=!!a[1]});G.items=m.I.map(([x,y,k])=>({x,y,k:WK[k]}))}
  playEvents(m.ev,e=>{G.exits=e[1];G.exitOpen=true;showExits()})}

/* 自己馬上動；其他人延遲 110ms 補間。當人類時，殭屍照移動方向預測到「現在」，才不會看起來還有距離就被咬 */
function clientTick(dt){const P=G.player,I=readLocal(),now=performance.now(),ahead=isH(P)&&P.state==='alive';G.time+=dt;
  followAll(dt,e=>ahead&&!isH(e)&&e.stun<=0&&e.state==='alive');
  P.lungeT=Math.max(0,P.lungeT-dt);
  if(P.state==='alive'){P.dir=I.d;P.working=isH(P)&&G.time>=WAKE&&I.e&&!I.f&&!!nearTask(P);
    if(I.L&&!isH(P)&&!(P.king&&!kOf(P).lunge)&&P.lungeCd<=0&&P.stun<=0&&G.time>=GRACE){P.lungeT=LUNGE.t;P.lungeA=P.aim;P.lungeCd=P.king?kOf(P).lunge:LUNGE.cd;G.lgAt=now}
    let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const sp=uSp(P),d=spdDir(P);if(sp>0&&!P.working)moveEnt(P,d.x,d.y,sp,s)}P.face=P.aim}
  const p=['A','L','Q','F','G'].filter(k=>I[k]).join('');inT-=dt;
  if(p||inT<=0){inT=.045;toHost({t:'in',c:Math.round(now),x:R1(P.x),y:R1(P.y),f:F2(P.aim),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],e:I.e?1:0,h:I.f?1:0,s:I.s,p,r:I.Q?Math.round(P.aimD||0):0});doneIn(I)}}
