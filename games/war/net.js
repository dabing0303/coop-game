/* ========== 連線：快照 ========== */
const RS=['alive','dead','gone'],ZF=['hp','maxHp','t','cdT','stun','inv','hurtFx','sw','useT','kills','deaths','rlT','arm','ofT','icT','icV','brT','scT','shH','shC','kb'];
const pB=b=>[b.x,b.y,...b.rack.flatMap(r=>[r.x,r.y])];
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),...mapMsg(),diff:G.diff,b:[pB(G.base.h),pB(G.base.g)],
  E:G.humans.map(u=>[u.name,u.cls,u.pid,R1(u.x),R1(u.y),u.side==='g'?1:0,u.vip?1:0,RS.indexOf(u.state)]),rd:G.rd,pz:pkPack(),pp:F2(G.pick||0)}}
function snapMsg(slow){const m={t:'s',n:F2(G.time),g:[G.win,G.byTime?1:0,F2(G.brk),G.rw,G.rd.h,G.rd.g,F2(G.rd.t),F2(G.pick||0)],E:G.humans.map(u=>[...E0(u),RS.indexOf(u.state)|(u.ai?4:0),u.sel,u.sl.map(slPack),...ZF.map(k=>F2(u[k]||0))]),sh:G.show.map(p=>[p.side,R1(p.x),R1(p.y),F2(p.t),p.v||0]),ev:EV};
  if(slow)m.I=G.items.map(i=>[R1(i.x),R1(i.y),WK.indexOf(i.k)]),m.K=['h','g'].flatMap(s=>G.base[s].rack.map(r=>r.it?0:Math.ceil(r.t)));if(G.conf.pk&&(slow||G.pkD)){m.P=pkPack();G.pkD=false}EV=[];return m}
function applyIn(id,m){const e=hostIn(id,m,'AFGR');if(e&&m.tp===e.tp&&alive(e)&&G.time>=WAKE&&!(G.brk>0)&&!(G.pick>0))moveIn(e,m)}
function buildReplica(m){readMap(m);renderMap();
  const E=m.E.map(([name,cls,pid,x,y,r,v,st],i)=>mkUnit(i,{name,cls,pid,ai:!pid,x,y,side:r?'g':'h',color:TEAM[r?'g':'h'].c,vip:!!v,state:RS[st],buf:[]})),own=E.find(e=>e.pid===ME),mine=own||watcher(mkUnit(0,{}),'gone'),B=(b,s)=>({side:s,x:b[0],y:b[1],rack:[{x:b[2],y:b[3],t:0},{x:b[4],y:b[5],t:0}]});
  G={remote:true,watch:!own,role:'h',cls:mine.cls,player:mine,humans:E,ghosts:[],tasks:[],items:[],show:[],base:{h:B(m.b[0],'h'),g:B(m.b[1],'g')},parts:[],shake:0,exits:null,exitOpen:false,done:0,time:0,pings:[],fts:[],tr:[],win:'',rw:'',brk:0,rd:{...m.rd},over:false,running:true,spectate:false,pulse:0,hb:0,catchFx:0,diff:m.diff};
  applyConf(G.conf=m.c);G.time=m.n||0;G.pick=m.pp||0;if(m.pz)pkLoad(m.pz);beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());let bt;G.time=m.n;[G.win,bt,G.brk,G.rw,G.rd.h,G.rd.g,G.rd.t,G.pick]=m.g;G.byTime=!!bt;
  m.E.forEach((a,i)=>{const u=G.humans[i];u.state=RS[a[6]&3];u.ai=!!(a[6]&4);
    if(!putUnit(u,a,at,!alive(u)))u.sel=a[7];
    u.sl=a[8].map(slRead);ZF.forEach((k,j)=>u[k]=a[9+j])});
  G.show=m.sh.map(([side,x,y,t,v])=>({side,x,y,t,v}));if(m.I)G.items=m.I.map(([x,y,k])=>({x,y,k:WK[k]}));
  if(m.K)m.K.forEach((t,i)=>{const r=G.base[i<2?'h':'g'].rack[i%2];r.t=t;r.it=t?null:1});
  if(m.P)pkLoad(m.P);
  playEvents(m.ev)}
/* 自己馬上動，其他人延遲 110ms 補間；打人時房主會用我當時看到的位置算（spots） */
function clientTick(dt){const P=G.player,I=readLocal(),now=performance.now();if(!(G.brk>0)&&!(G.pick>0))G.time+=dt;
  followAll(dt);
  if(alive(P)){P.dir=I.d;walkOwn(P,dt,()=>[P.dir.x,P.dir.y,uSp(P)])}
  sendIn(I,dt,'AFGR')}
