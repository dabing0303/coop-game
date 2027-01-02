/* ========== AI：只知道自己看到、聽到的，加上小地圖上大家都看得到的（隊友位置、曝光的位置） ========== */
const ideal=k=>k==='shotgun'?2.4:k==='rifle'?6:k==='sniper'?8:5;
function fleeFrom(u,zs){const hd=handOf(u),slip=Math.random()<hd.slip;if(u.path.length&&G.time<(u.planT||0))return;u.planT=G.time+hd.plan*(.8+Math.random()*.4);const du=bfs(tileOf(u)),dz=zs.map(z=>bfs(tileOf(z)));let b=-1,bv=-1e9;
  for(let n=0;n<16;n++){const c=pick(G.cells),a=du[c];if(a<4||a>24)continue;const m=Math.min(...dz.map(d=>d[c]<0?99:d[c])),p=cellXY(c),v=(slip?Math.random()*20:m-a*.5+Math.random()*4)-(m<=a+1?25:0)+(zs.every(z=>!los(z.x,z.y,p.x,p.y))?8:0);if(v>bv){bv=v;b=c}}
  if(b>=0)u.path=buildPath(du,b)}
/* 手槍不算「好槍」：開場先去找更好的，拿到或過了一陣子才往前衝 */
const good=s=>s&&isGun(s.k)&&s.k!=='pistol';
function lootWant(u,max){const gun=u.sl.some(good),shd=pkLv(u,'shd')>0,ammo=u.sl.reduce((a,s)=>a+(good(s)?s.a/WPN[s.k].ammo:0),0),free=u.sl.some(s=>!s),sd=bfs(tileOf(u));let b=null,bv=0;
  for(const it of remembers(u,G.items,it=>seen(u,it,uVis(u)))){const d=sd[tileOf(it)];if(d<0||d>max)continue;if(it.cl!=null&&it.cl!==u.i&&G.time<it.ct)continue;const k=it.k;let v=0;
    if(isGun(k))v=shd?0:!free&&!gun?0:!gun?32:u.sl.some(s=>s&&s.k===k)?(ammo<1.2&&it.a>0?20:0):free?13:0;else if(k==='ammo')v=gun?(ammo<.7?26:ammo<1.6?12:0):0;else if(k==='armor')v=u.arm<=0?26:u.arm<4?14:0;else if(k==='med')v=free?(u.hp<=u.maxHp*.6?28:9):0;
    v-=d;if(v>bv){bv=v;b=it}}
  if(b){b.cl=u.i;b.ct=G.time+4}return b}
/* 拿盾牌的不用找槍，但會等隊友差不多拿好了再一起出發 */
const armedW=u=>pkLv(u,'shd')>0&&G.time>22+u.i%4*3||u.sl.some(s=>good(s)&&s.a>0)||G.time>40+u.i%5*5;
const vipOf=s=>G.humans.find(u=>u.side===s&&u.vip);
/* 沒看到敵人時要去哪裡 */
function goal(u){const V=MODE?vipOf(u.side):null,es=other(u.side),ex=G.known&&G.known[es];
  if(u.role==='vip'){const b=G.base[u.side];if(dist(u,b)>5*T)return goTo(u,b.x,b.y);if(!u.path.length&&Math.random()<.2){const q=cellXY(pick(b.spots));goTo(u,q.x,q.y)}return}
  /* 手上沒有好槍、離自己基地近：先去補給架拿。到了是空的就先走，等一下再來 */
  const rk=G.base[u.side].rack[0];if(!pkLv(u,'shd')&&!u.sl.some(s=>good(s)&&s.a>0)&&!(u.rackT>G.time)&&G.base[u.side].d[tileOf(u)]<16){if(dist(u,rk)>1.5*T)return goTo(u,rk.x,rk.y);u.rackT=G.time+15}
  /* 守護對象剛掃描到附近有敵人：離得近的過去看看，護衛不會追太遠 */
  const sc=((G.scn&&G.scn[u.side])||[]).filter(q=>G.time-q.t<7&&dist(u,q)<16*T&&dist(u,q)>2*T&&(u.role!=='def'||!V||dist(V,q)<9*T)).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(sc&&armedW(u))return goTo(u,sc.x,sc.y);
  if(u.role==='def'&&V&&alive(V)){if(dist(u,V)>5*T)return goTo(u,V.x,V.y);if(!u.path.length&&Math.random()<.3){const sd=bfs(tileOf(V)),L=[];for(let n=0;n<24&&!L.length;n++){const c=tIdx(V.x+(Math.random()-.5)*10*T,V.y+(Math.random()-.5)*10*T);if(sd[c]>1&&sd[c]<8)L.push(c)}if(L.length){const q=cellXY(L[0]);goTo(u,q.x,q.y)}}return}
  /* 進攻：三人一組，跟著組長走 */
  const ld=G.humans.find(o=>o.side===u.side&&alive(o)&&o.sq===u.sq&&o.role==='atk');
  /* 組長是真人：他在走就跟在附近，他停超過 3 秒就先各自行動，不會陪著發呆 */
  if(ld&&!ld.ai){if(ld.mx==null||Math.hypot(ld.x-ld.mx,ld.y-ld.my)>20){ld.mx=ld.x;ld.my=ld.y;ld.mt=G.time}
    if(armedW(u)&&G.time-ld.mt<3){const d=dist(u,ld);if(d>4*T&&d<22*T)return goTo(u,ld.x,ld.y);if(d<=4*T){if(!u.path.length){const sd=bfs(tileOf(ld));for(let n=0;n<14;n++){const c=tIdx(ld.x+(Math.random()-.5)*7*T,ld.y+(Math.random()-.5)*7*T);if(sd[c]>1&&sd[c]<6){const q=cellXY(c);return goTo(u,q.x,q.y)}}}return}}}
  else
  if(ld&&ld!==u&&armedW(u)&&!(MODE&&G.base[es].d[tileOf(ld)]>G.base[es].d[tileOf(u)]+3)){const d=dist(u,ld);if(d>4*T&&d<22*T){goTo(u,ld.x,ld.y);return}if(d<=4*T&&ld.path.length>1){if(!u.path.length){const c=ld.path[Math.min(d>1.5*T?2:4,ld.path.length-1)],q=cellXY(c);goTo(u,q.x,q.y)}return}}
  if(u.path.length&&G.time<(u.wayT||0))return;u.wayT=G.time+14;
  if(!armedW(u)){/* 沒武器先在自己這半邊和中間找 */const B=G.base[u.side].d,O=G.base[es].d;for(let n=0;n<30;n++){const c=pick(G.cells);if(B[c]<O[c]+6&&bfs(tileOf(u))[c]<30){const q=cellXY(c);return goTo(u,q.x,q.y)}}}
  if(ex&&ex.length&&G.time-ex[0].t<Math.max(22,VSHOW+8)){const q=pick(ex);if(dist(u,q)>2*T)return goTo(u,q.x,q.y)}
  if(MODE){const b=G.base[es];if(dist(u,b)>5*T)return goTo(u,b.x,b.y)}
  const B=G.base[u.side].d,O=G.base[es].d,push=G.time>70?8:-4;let c=pick(G.cells);for(let n=0;n<30;n++){c=pick(G.cells);if(B[c]>O[c]+push-14&&B[c]>12)break}const q=cellXY(c);goTo(u,q.x,q.y)}
/* 手槍手拿兩次，手槍就比步槍好用 */
GAME.pistolV=u=>pkLv(u,'gpi')>1?4.5:pkLv(u,'gpi')?3.9:3;
/* o 的盾牌正對著 u：先打別人，只剩他時就繞大圈找側面 */
const fronted=(o,u)=>o.shH>0&&Math.cos(Math.atan2(u.y-o.y,u.x-o.x)-o.aim)>.45;
function thinkW(u){const V=uVis(u),es=noticed(u,G.humans.filter(o=>foe(o,u)&&alive(o)&&seen(u,o,V)),u.useT>0).sort((a,b)=>dist(u,a)-(a===u.tgt?50:0)-(a.vip?150:0)+(fronted(a,u)?90:0)-dist(u,b)+(b===u.tgt?50:0)+(b.vip?150:0)-(fronted(b,u)?90:0)),e=es[0],guard=u.role==='def'&&vipOf(u.side);u.tgt=null;u.flee=false;u.strafe=false;
  if(e){const d=dist(u,e),gi=bestGun(u,d),low=u.hp<=u.maxHp*(pkLv(u,'rage')?.2:.35),mates=G.humans.filter(o=>o!==u&&!foe(o,u)&&alive(o)&&dist(u,o)<6*T).length;u.last={x:e.x,y:e.y,t:G.time};u.known2=G.time;
    if(gi>=0){if(u.sel!==gi)u.clickT=G.time+.22;u.sel=gi;u.tgt=e;const I=(u.shH>0?3:ideal(u.sl[gi].k))*T;
      if(low&&es.length>mates&&u.role!=='def'){u.flee=true;fleeFrom(u,es)}
      else if(d>I+1.4*T&&u.role!=='vip'&&!(guard&&dist(u,guard)>8*T)){goTo(u,e.x,e.y)}
      else if(d<I-1.8*T&&u.sl[gi].k!=='shotgun'){u.flee=true;fleeFrom(u,es)}
      else{u.path=[];u.strafe=true}return}
    /* 正在換彈：先躲開 */
    aiReload(u);u.flee=true;u.fleeT=G.time+.5;fleeFrom(u,es);return}
  if(G.time<u.fleeT&&u.path.length)return;if(u.useT>0)return;if(G.time-(u.known2??-9)>1)aiReload(u);
  const mi=u.sl.findIndex(s=>s&&s.k==='med');if(mi>=0&&u.hp<=u.maxHp*.65&&G.time-(u.hitT??-9)>1.2){u.sel=mi;u.path=[];fire(u,true);return}
  if(G.time-(u.hitT??-9)<.8&&!u.last){u.last={x:u.x+Math.cos(u.hitA)*5*T,y:u.y+Math.sin(u.hitA)*5*T,t:G.time}}
  const it=lootWant(u,u.role==='vip'?10:u.role==='def'?14:26);if(it){goTo(u,it.x,it.y);return}
  if(armedW(u)&&u.role!=='vip'){
    if(u.last&&G.time-u.last.t<5&&!(guard&&dist(guard,u.last)>9*T)){goTo(u,u.last.x,u.last.y);if(Math.hypot(u.last.x-u.x,u.last.y-u.y)<40||!u.path.length)u.last=null;else return}
    if(u.heard&&G.time-u.heard.t<6&&!(guard&&dist(guard,u.heard)>9*T)){goTo(u,u.heard.x,u.heard.y);if(Math.hypot(u.heard.x-u.x,u.heard.y-u.y)<60||!u.path.length)u.heard=null;else return}}
  goal(u)}
/* 電腦守護對象用工具：沒在打、冷卻好了才用，先換到手上再按。掃描器：好一陣子沒看到敵人；補給箱：附近地上的東西不多 */
function vipTool(u,dt){if(u.tlI){if(!u.sl[u.tlI]||u.tgt)return u.tlI=0;u.sel=u.tlI;if(G.time>=u.tlT){fire(u,true);u.tlI=0;u.sel=0}return}
  if(!(u.tlN>0))u.tlN=5+Math.random()*5;if((u.tlN-=dt)>0||u.tgt||u.useT>0||u.rlT>0)return;u.tlN=1+Math.random()*2;
  for(const[i,ok]of[[3,()=>G.items.filter(o=>dist(o,u)<5*T).length<4],[2,()=>G.time>15&&G.time-(u.known2??-9)>5]]){const s=u.sl[i];if(s&&WPN[s.k].tool&&!(s.a>0)&&ok()){u.tlI=i;u.tlT=G.time+.3+handOf(u).react;return}}}
function aiW(u,dt){if(u.vip)vipTool(u,dt);u.think-=dt;if(u.think<=0){u.think=.2+Math.random()*.08;thinkW(u)}
  u.aimOn=false;const e=u.tgt;
  if(e&&alive(e)){u.aimOn=true;const d=dist(u,e),s=held(u),off=turnTo(u,aimAtMan(u,e),handOf(u).turn,dt);u.face=u.aim;
    if(s&&isGun(s.k)){if(off<.16&&d<WPN[s.k].range*T*.95&&los(u.x,u.y,e.x,e.y)&&u.cdT<=0&&(WPN[s.k].auto||clickNow(u)))fire(u,true)}}
  if(u.strafe&&e&&alive(e)){/* 對射時左右移動，每隔一下換方向 */if(!(G.time<u.stT)){u.stT=G.time+.5+Math.random()*.8;u.stD=Math.random()<.15?0:Math.random()<.5?1:-1}const a=Math.atan2(e.y-u.y,e.x-u.x)+(fronted(e,u)?1.25:Math.PI/2)*u.stD;u.dir=u.stD?{x:Math.cos(a),y:Math.sin(a)}:{x:0,y:0};return}
  u.dir=u.useT>0&&!u.flee?{x:0,y:0}:walkAI(u,dt);
  if(!u.aimOn){if(Math.hypot(u.dir.x,u.dir.y)>.1)u.aim=Math.atan2(u.dir.y,u.dir.x);else{/* 站崗時左右張望 */u.aim+=Math.sin(G.time*1.4+u.i*2)*dt*1.5;u.face=u.aim}}}
