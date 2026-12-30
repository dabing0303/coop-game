/* ========== 連線：快照 ========== */
const SS=['alive','caught','jail'],ZF=['t','cdT','inv','stun','fast','tire','pauseT','openT','hideT','saves','done','pc','sw','biW'];
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),grid:grid.map(r=>r.join('')),rooms:rooms.map(r=>[r.x0,r.y0]),diff:G.diff,j:[JAIL.x,JAIL.y,JAIL.x0,JAIL.y0,JAIL.w,JAIL.h,JAIL.bars,JAIL.lx,JAIL.ly],cl:CLO.map(c=>[c.tx,c.ty]),
  E:G.humans.map(u=>[u.name,u.cls,u.pid,R1(u.x),R1(u.y),u.kind==='g'?1:0,SS.indexOf(u.state)])}}
function snapMsg(slow){const q=G.mis,m={t:'s',n:F2(G.time),g:[G.won,G.lost,F2(G.restT),F2(G.jailP),G.win?1:0],M:q?[q.id,q.k,F2(q.left),q.lim,q.obj.map(o=>[R1(o.x),R1(o.y),o.st,F2(o.p),o.by]),q.goal?[q.goal.x,q.goal.y]:0,q.zone]:0,
    E:G.humans.map(u=>[...E0(u),SS.indexOf(u.state)|(u.working?4:0)|(u.ai?8:0)|(u.run?16:0)|(u.carry?32:0),u.hide,IK.indexOf(u.item),...ZF.map(k=>F2(u[k]||0))]),pi:G.pings.map(p=>[R1(p.x),R1(p.y),F2(p.age)]),sk:G.smk.map(s=>[R1(s.x),R1(s.y),F2(s.t)]),cf:CLO.map((c,i)=>c.fx>0?[i,F2(c.fx)]:0).filter(Boolean),ev:EV};
  if(slow)m.I=G.items.map(i=>[R1(i.x),R1(i.y),IK.indexOf(i.k)]);EV=[];return m}
function applyIn(id,m){const e=G.humans.find(q=>q.pid===id);if(!e||e.ai)return;const I=e.in||(e.in=blankIn()),n=v=>Number.isFinite(+v)?+v:0;
  I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.e=!!m.e;for(const k of String(m.p||''))if('EUG'.includes(k))I[k]=1;e.aim=n(m.f);
  if(m.tp===e.tp&&e.state!=='caught'&&e.hide<0&&G.time>=WAKE)moveIn(e,m)}
function buildReplica(m){readMap(m);
  const[x,y,x0,y0,w,h,bars,lx,ly]=m.j;JAIL={x,y,x0,y0,w,h,bars,lx,ly};CLO=m.cl.map(([tx,ty])=>({tx,ty,x:tx*T+T/2,y:(ty+1)*T+T/2,by:-1,fx:0}));renderMap();paintFixtures();
  const E=m.E.map(([name,cls,pid,x,y,g,st],i)=>mkUnit(i,{name,cls,pid,ai:!pid,x,y,kind:g?'g':'h',r:g?11:10,color:g?'#d9d4de':COLORS[i%COLORS.length],state:SS[st],buf:[]})),own=E.find(e=>e.pid===ME),mine=own||watcher(mkUnit(0,{}),'watch');
  G={remote:true,watch:!own,role:'h',cls:mine.cls,player:mine,humans:E,ghosts:[],tasks:[],items:[],smk:[],mis:null,won:0,lost:0,restT:9,jailP:0,parts:[],shake:0,exits:null,exitOpen:false,time:0,pings:[],fts:[],tr:[],win:false,over:false,running:true,spectate:!own,pulse:0,hb:0,catchFx:0,diff:m.diff};
  applyConf(G.conf=m.c);G.time=m.n||0;beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());G.time=m.n;let w;[G.won,G.lost,G.restT,G.jailP,w]=m.g;G.win=!!w;
  if(m.M){const[id,k,left,lim,obj,goal,zone]=m.M;G.mis={id,k,left,lim,n:MIS[k].n,obj:obj.map(([x,y,st,p,by])=>({x,y,st,p,by})),goal:goal?{x:goal[0],y:goal[1]}:null,zone}}else G.mis=null;
  if(m.E.length!==G.humans.length)fixFoes(m.E.length);for(const c of CLO){c.by=-1;c.fx=0}for(const[i,f]of m.cf)CLO[i].fx=f;
  m.E.forEach((a,i)=>{const u=G.humans[i],b=a[6];u.state=SS[b&3];u.ai=!!(b&8);u.run=!!(b&16);u.carry=b&32?1:0;u.hide=a[7];u.item=IK[a[8]]||'';if(u.hide>=0)CLO[u.hide].by=i;ZF.forEach((k,j)=>u[k]=a[9+j]);
    if(u===P){if(a[5]!==u.tp||u.state==='caught'||u.hide>=0){u.tp=a[5];u.x=a[0];u.y=a[1]}}else{const l=u.buf[u.buf.length-1];if(l&&a[5]!==u.tp)u.buf.length=0;u.tp=a[5];u.buf.push([at,a[0],a[1],a[2]]);if(u.buf.length>12)u.buf.shift();u.dir={x:a[3],y:a[4]};u.working=!!(b&4)}});
  G.pings=m.pi.map(([x,y,age])=>({x,y,age}));G.smk=m.sk.map(([x,y,t])=>({x,y,t}));if(m.I)G.items=m.I.map(([x,y,k])=>({x,y,k:IK[k]}));
  playEvents(m.ev)}
/* 鬼的數量會變：鬼都排在最後，跟房主對齊 */
function fixFoes(n){while(G.humans.length>n)G.humans.pop();while(G.humans.length<n){const i=G.humans.length;G.humans.push(mkUnit(i,{kind:'g',name:'鬼',cls:'foe',color:'#d9d4de',r:11,buf:[]}))}for(const u of G.humans)if(u.kind==='g')u.buf=[]}
/* 自己馬上動；隊友延遲 110ms 補間；鬼照移動方向預測到「現在」，才不會看起來還有距離就被抓 */
function clientTick(dt){const P=G.player,I=readLocal(),now=performance.now(),ahead=free(P);G.time+=dt;
  followAll(dt,e=>ahead&&e.kind==='g'&&e.stun<=0);
  P.dir=I.d;const a=nearAct(P);P.working=!!(G.time>=WAKE&&I.e&&a&&(a.k==='jail'||a.k==='lever'||a.k==='coffin'));let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const sp=uSp(P);if(sp>0&&!P.working)moveEnt(P,P.dir.x,P.dir.y,sp,s)}P.face=P.aim;
  const p=['E','U','G'].filter(k=>I[k]).join('');inT-=dt;
  if(p||inT<=0){inT=.045;toHost({t:'in',c:Math.round(now),x:R1(P.x),y:R1(P.y),f:F2(P.aim),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],e:I.e?1:0,p});doneIn(I)}}
