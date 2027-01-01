/* ========== 連線：快照 ==========
   殭屍很多，每一隻壓成 7 個字：編號 2、x 2、y 2、狀態 1。一百隻約 700 字 */
const HS=['alive','down','gone','king'],ZF=['hp','maxHp','t','cdT','stun','inv','hurtFx','sw','useT','kills','rlT','arm','gcd','pois','grab','rv','saves','zk','carry','sv'];
const C90=(()=>{let s='';for(let i=35;s.length<90&&i<127;i++)if(i!==92)s+=String.fromCharCode(i);return s})(),CN=C90.length,C_I=Object.fromEntries([...C90].map((c,i)=>[c,i])),c2=n=>{n=clamp(Math.round(n),0,CN*CN-1);return C90[(n/CN)|0]+C90[n%CN]},d2=(s,i)=>C_I[s[i]]*CN+C_I[s[i+1]];
const zPack=()=>G.zs.map(z=>c2(z.id)+c2(z.x/2)+c2(z.y/2)+C90[ZKS.indexOf(z.t)*12+z.v*4+(z.bw>0?1:0)+(z.hurt>0?2:0)]).join('');
const KF=['rs','wind','sk','kst','kbw','da','dn'];
function goMsg(){return{t:'go',c:G.conf,n:F2(G.time),...mapMsg(),diff:G.diff,sc:G.sec,M:G.mis.map(m=>[m.t,m.obj,m.parts.map(p=>[p.x,p.y]),m.pad?[m.pad.x,m.pad.y]:0,m.path||0]),TK:G.tasks.map(t=>[t.tx,t.ty,t.x,t.y,t.name]),E:G.humans.map(u=>[u.name,u.cls,u.pid,R1(u.x),R1(u.y),u.color,u.gear,HS.indexOf(u.state),u.res?1:0])}}
function snapMsg(slow){const k=G.king,m={t:'s',n:F2(G.time),g:[G.sec,G.stay?1:0,F2(G.evT),F2(G.heli),G.kills,G.win?1:0,G.why,G.saved,misNow().on?1:0,MTS.indexOf(misNow().t)],pr:G.tasks.map(t=>t.done?2:F2(t.prog)),pt:misNow().parts.map(p=>misNow().t==='fuel'?[p.got?1:0,Math.round(p.x),Math.round(p.y),p.by]:p.got?1:0),z:zPack(),k:k?[k.id,Math.max(0,Math.round(k.hp)),k.mh,F2(k.wind||0),F2(k.aim||0),F2(k.st),k.dash>0?1:0]:0,
    E:G.humans.map(u=>[...E0(u),HS.indexOf(u.state)|(u.ai?4:0)|(u.working?8:0),u.sel,u.sl.map(s=>s?[WK.indexOf(s.k),s.a]:0),...ZF.map(k=>F2(u[k]||0))]),gz:G.gz.map(g=>[GEARS.indexOf(g.k),Math.round(g.x),Math.round(g.y),F2(g.t),Math.round(g.x0),Math.round(g.y0),F2(g.f),F2(g.f0),F2(g.a||0)]),ev:EV};
  /* 死掉的真人和真人殭屍王 */const kg=G.humans.filter(u=>u.state==='king'||u.state==='gone'&&!u.ai);if(kg.length)m.kg=kg.map(u=>[u.i,u.ki,u.zid,...KF.map(k=>F2(u[k]||0))]);
  const M0=misNow();if(M0.t==='cart')m.ct=[F3(M0.cp||0),M0.n||0,M0.bk||0];if(M0.t==='nests')m.nx=nests().map(z=>[z.id,F2(z.hp/z.mh)]);
  if(G.hooks.length)m.hk=hookPack(z=>z.id);if(G.mush.length)m.mu=mushPack();if(slow)m.I=G.items.map(i=>[Math.round(i.x),Math.round(i.y),WK.indexOf(i.k)]);EV=[];return m}
function applyIn(id,m){const e=G.humans.find(q=>q.pid===id);if(!e||e.ai)return;const I=e.in||(e.in=blankIn()),n=v=>Number.isFinite(+v)?+v:0;
  I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.f=!!m.h;I.e=!!m.e;I.s=clamp(n(m.s)|0,0,3);for(const k of String(m.p||''))if('AFGRSQ'.includes(k))I[k]=1;e.aim=n(m.f);if(m.r)e.aimD=clamp(n(m.r),0,999);
  if(m.tp===e.tp&&(alive(e)||e.state==='king')&&G.time>=WAKE)moveIn(e,m)}
function buildReplica(m){readMap(m);renderMap();
  const E=m.E.map(([name,cls,pid,x,y,color,gear,st,res],i)=>mkUnit(i,{name,cls,pid,ai:!pid,x,y,color,gear,sci:i===m.E.length-1,state:HS[st],res:!!res,buf:[]})),own=E.find(e=>e.pid===ME),mine=own||watcher(mkUnit(0,{}),'gone');
  G={remote:true,watch:!own,role:'h',cls:mine.cls,player:mine,humans:E,ghosts:[],zs:[],zm:new Map(),dec:[],gz:[],hooks:[],mush:[],traps:[],tasks:m.TK.map(([tx,ty,x,y,name])=>({tx,ty,x,y,name,big:false,prog:0,done:false})),mis:m.M.map(([t,obj,P,pad,path])=>({t,obj,path:path||null,cp:0,parts:P.map(([x,y])=>({x,y,got:false})),pad:pad?{x:pad[0],y:pad[1]}:null})),sec:m.sc,stay:false,evT:0,heli:0,king:null,kills:0,items:[],parts:[],shake:0,exits:null,exitOpen:false,done:0,time:0,pings:[],fts:[],tr:[],win:false,why:'',saved:0,over:false,running:true,spectate:false,pulse:0,hb:0,catchFx:0,diff:m.diff};
  applyConf(G.conf=m.c);G.time=m.n||0;beginView();return true}
function applySnap(m){if(!G||!G.remote)return;const P=G.player,at=srcTime(G,m.n*1000,performance.now());G.time=m.n;let st,win,on,sc,mt;[sc,st,G.evT,G.heli,G.kills,win,G.why,G.saved,on,mt]=m.g;G.stay=!!st;G.win=!!win;G.sec=sc;if(MTS[mt]&&misNow().t!==MTS[mt])setMis(sc,MTS[mt]);misNow().on=!!on;
  m.pr.forEach((v,i)=>{const t=G.tasks[i];t.done=v===2;t.prog=t.done?1:v});m.pt.forEach((v,i)=>{const p=misNow().parts[i];if(!p)return;if(v.length){p.got=!!v[0];p.x=v[1];p.y=v[2];p.by=v[3]}else p.got=!!v});if(m.ct)[misNow().cp,misNow().n,misNow().bk]=m.ct;
  m.E.forEach((a,i)=>{const u=G.humans[i];u.state=HS[a[6]&3];u.ai=!!(a[6]&4);if(u!==P)u.working=!!(a[6]&8);
    if(u===P){if(a[5]!==u.tp||!alive(u)&&u.state!=='king'){u.tp=a[5];u.x=a[0];u.y=a[1]}}else{const l=u.buf[u.buf.length-1];if(l&&a[5]!==u.tp)u.buf.length=0;u.tp=a[5];u.buf.push([at,a[0],a[1],a[2]]);if(u.buf.length>12)u.buf.shift();u.dir={x:a[3],y:a[4]};u.sel=a[7]}
    u.sl=a[8].map(s=>s?{k:WK[s[0]],a:s[1]}:null);ZF.forEach((k,j)=>u[k]=a[9+j])});
  /* 殭屍：照編號對上，沒出現在這一批的就是死了或離開了 */
  const M0=G.zm,seenN=G.zn=(G.zn||0)+1;for(let i=0;i+6<m.z.length;i+=7){const id=d2(m.z,i),x=d2(m.z,i+2)*2,y=d2(m.z,i+4)*2,q=C_I[m.z[i+6]],t=ZKS[(q/12)|0];let z=M0.get(id);if(!z||z.t!==t){z={kind:'z',id,i:1000+id,t,kt:KT[t]?t:'',v:(q%12)>>2,x,y,r:(ZT[t]||KT[t]).r,buf:[],face:0,hp:1,mh:1,st:0,dir:{x:0,y:0}};M0.set(id,z)}const l=z.buf[z.buf.length-1];if(l&&Math.hypot(l[1]-x,l[2]-y)>90)z.buf.length=0;z.buf.push([at,x,y,0]);if(z.buf.length>8)z.buf.shift();z.bw=q&1;if(q&2)z.hurt=.12;z.n=seenN}
  for(const[id,z]of M0)if(z.n!==seenN)M0.delete(id);G.zs=[...M0.values()];for(const[id,h]of m.nx||[]){const z=M0.get(id);if(z){z.hp=h;z.mh=1}}for(const z of G.zs)z.own=null;
  for(const[i,ki,zid,...v]of m.kg||[]){const u=G.humans[i],d0=u.dn;u.ki=ki;u.zid=zid;KF.forEach((k,j)=>u[k]=v[j]);if(u.dn!==d0&&u.state==='king')u.dash=.42;const z=u.state==='king'&&M0.get(zid);if(z)Object.assign(z,{own:u,hp:u.hp,mh:u.maxHp,wind:u.wind,aim:u.da,st:u.kst,dash:u.dash})}
  G.king=null;if(m.k){const z=M0.get(m.k[0]);if(z){[,z.hp,z.mh,z.wind,z.aim,z.st,z.dash]=m.k;G.king=z}}
  G.gz=m.gz.map(([k,x,y,t,x0,y0,f,f0,a])=>({k:GEARS[k],x,y,t,x0,y0,f,f0,a}));G.hooks=hookRead(m.hk,id=>M0.get(id));G.mush=mushRead(m.mu);if(m.I)G.items=m.I.map(([x,y,k])=>({x,y,k:WK[k]}));
  playEvents(m.ev.filter(e=>{if(e[0]==='q'){shotFx({x:e[1],y:e[2],sndT:G['s'+e[3]]},SHK[e[3]],e[4],e[5]);G['s'+e[3]]=performance.now();return false}if(e[0]==='d'){deadFx(e[1],e[2],e[3],e[4],e[5]);return false}return true}))}
function clientTick(dt){const P=G.player,I=readLocal(),now=performance.now();G.time+=dt;followAll(dt);
  for(const z of G.zs){const p=sampleAt(z.buf,now-110),dx=p[0]-z.x,dy=p[1]-z.y;if(Math.hypot(dx,dy)>.35)z.face=Math.atan2(dy,dx);if(z.wind>0)z.face=z.aim;else if(z.own)z.face=z.own.face;z.x=p[0];z.y=p[1];if(z.hurt>0)z.hurt=Math.max(0,z.hurt-dt)}
  for(const g of G.gz)if(g.f>0)g.f=Math.max(.001,g.f-dt);
  if(alive(P)){P.working=!!(I.e&&canWork(P));P.dir=P.working?{x:0,y:0}:I.d;let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const sp=uSp(P);if(sp>0)moveEnt(P,P.dir.x,P.dir.y,sp,s)}P.face=P.aim}
  if(P.state==='king'){P.dir=I.d;let rem=dt;while(rem>1e-4){const s=Math.min(.02,rem);rem-=s;const[x,y,v]=kingGo(P,I.d);if(v)moveEnt(P,x,y,v,s);P.dash=Math.max(0,P.dash-s)}P.face=P.aim;const z=G.zs.find(z=>z.own===P);if(z){z.x=P.x;z.y=P.y;if(!(P.wind>0))z.face=P.aim}}
  const p=['A','F','G','R','S','Q'].filter(k=>I[k]).join('');inT-=dt;
  if(p||inT<=0){inT=.045;toHost({t:'in',c:Math.round(now),x:R1(P.x),y:R1(P.y),f:F2(P.aim),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],h:I.f?1:0,e:I.e?1:0,s:I.s,p,r:I.S?Math.round(P.aimD||0):0});doneIn(I)}}
