/* ========== 連線：快照 ========== */
const RS=['alive','dead','gone'],ZF=['hp','maxHp','t','cdT','stun','inv','hurtFx','sw','useT','kills','deaths','rlT','arm'];
const pB=b=>[b.x,b.y];
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),grid:grid.map(r=>r.join('')),rooms:rooms.map(r=>[r.x0,r.y0]),diff:G.diff,b:[pB(G.base.h),pB(G.base.g)],
  E:G.humans.map(u=>[u.name,u.cls,u.pid,R1(u.x),R1(u.y),u.side==='g'?1:0,u.vip?1:0,RS.indexOf(u.state)]),rd:G.rd}}
function snapMsg(slow){const m={t:'s',n:F2(G.time),g:[G.win,G.byTime?1:0,F2(G.brk),G.rw,G.rd.h,G.rd.g,F2(G.rd.t)],E:G.humans.map(u=>[...E0(u),RS.indexOf(u.state)|(u.ai?4:0),u.sel,u.sl.map(s=>s?[WK.indexOf(s.k),s.a]:0),...ZF.map(k=>F2(u[k]||0))]),sh:G.show.map(p=>[p.side,R1(p.x),R1(p.y),F2(p.t),p.v||0]),ev:EV};
  if(slow)m.I=G.items.map(i=>[R1(i.x),R1(i.y),WK.indexOf(i.k)]);EV=[];return m}
function applyIn(id,m){const e=G.humans.find(q=>q.pid===id);if(!e||e.ai)return;const I=e.in||(e.in=blankIn()),n=v=>Number.isFinite(+v)?+v:0;
  I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.f=!!m.h;I.s=clamp(n(m.s)|0,0,3);for(const k of String(m.p||''))if('AFGR'.includes(k))I[k]=1;e.aim=n(m.f);
  if(m.tp===e.tp&&alive(e)&&G.time>=WAKE&&!(G.brk>0))moveIn(e,m)}
function buildReplica(m){readMap(m);renderMap();
  const E=m.E.map(([name,cls,pid,x,y,r,v,st],i)=>mkUnit(i,{name,cls,pid,ai:!pid,x,y,side:r?'g':'h',color:TEAM[r?'g':'h'].c,vip:!!v,state:RS[st],buf:[]})),own=E.find(e=>e.pid===ME),mine=own||watcher(mkUnit(0,{}),'gone'),B=(b,s)=>({side:s,x:b[0],y:b[1]});
  G={remote:true,watch:!own,role:'h',cls:mine.cls,player:mine,humans:E,ghosts:[],tasks:[],items:[],show:[],base:{h:B(m.b[0],'h'),g:B(m.b[1],'g')},parts:[],shake:0,exits:null,exitOpen:false,done:0,time:0,pings:[],fts:[],tr:[],win:'',rw:'',brk:0,rd:{...m.rd},over:false,running:true,spectate:false,pulse:0,hb:0,catchFx:0,diff:m.diff};
  applyConf(G.conf=m.c);G.time=m.n||0;beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());let bt;G.time=m.n;[G.win,bt,G.brk,G.rw,G.rd.h,G.rd.g,G.rd.t]=m.g;G.byTime=!!bt;
  m.E.forEach((a,i)=>{const u=G.humans[i];u.state=RS[a[6]&3];u.ai=!!(a[6]&4);
    if(u===P){if(a[5]!==u.tp||!alive(u)){u.tp=a[5];u.x=a[0];u.y=a[1]}}else{const l=u.buf[u.buf.length-1];if(l&&a[5]!==u.tp)u.buf.length=0;u.tp=a[5];u.buf.push([at,a[0],a[1],a[2]]);if(u.buf.length>12)u.buf.shift();u.dir={x:a[3],y:a[4]};u.sel=a[7]}
    u.sl=a[8].map(s=>s?{k:WK[s[0]],a:s[1]}:null);ZF.forEach((k,j)=>u[k]=a[9+j])});
  G.show=m.sh.map(([side,x,y,t,v])=>({side,x,y,t,v}));if(m.I)G.items=m.I.map(([x,y,k])=>({x,y,k:WK[k]}));
  playEvents(m.ev)}
/* 自己馬上動，其他人延遲 110ms 補間；打人時房主會用我當時看到的位置算（spots） */
function clientTick(dt){const P=G.player,I=readLocal(),now=performance.now();if(!(G.brk>0))G.time+=dt;
  followAll(dt);
  if(alive(P)){P.dir=I.d;let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const sp=uSp(P);if(sp>0)moveEnt(P,P.dir.x,P.dir.y,sp,s)}P.face=P.aim}
  const p=['A','F','G','R'].filter(k=>I[k]).join('');inT-=dt;
  if(p||inT<=0){inT=.045;toHost({t:'in',c:Math.round(now),x:R1(P.x),y:R1(P.y),f:F2(P.aim),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],h:I.f?1:0,s:I.s,p});doneIn(I)}}
