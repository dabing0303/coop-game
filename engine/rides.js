/* ========== 遊樂園的電力和會動的設施 ==========
   設施：train 小火車、car 旋轉木馬、bump 碰碰車、clown 小丑（鬼屋大嘴和小丑看板）、ferris 倒塌的摩天輪。
   啟動的方式：園區自己來電（火車加隨機兩座）、有人在配電箱按住互動鍵、修好「重啟園區電源」（全部一起）。
   房主決定誰什麼時候動（G.pk），朋友只收「開始、結束、起始狀態」，中間的動作每個人自己算，算出來會一樣。都不扣血。
   G.pk.f[設施]＝{go 開始, end 結束, c 充電進度 0～1, …}；火車多 s、len，木馬多 th（轉到哪），碰碰車多 cars（起始位置） */
const FACS=['train','car','bump','clown','ferris'],RIDE_T={car:14,bump:12,clown:6,ferris:16},CHARGE={need:3,train:4.5,rest:16,R:1.9*T};
const FACN={train:'小火車充好電，要開了',car:'旋轉木馬開始轉了',bump:'碰碰車失控亂衝',clown:'小丑開始大笑，附近的敵人會過來看',ferris:'摩天輪的燈亮了，走進去的人會出現在小地圖上'};
let PCARS=[],PKIN=null;      // 產生地圖時碰碰車的位置；朋友收到的初始狀態
/* 設施在哪：從地圖外觀找，兩邊都算得出來 */
let SITE=null,SITEK=null;
function site(){if(SITEK===OB)return SITE;SITEK=OB;const S={clown:[],box:{}},m=[1e9,1e9,-1,-1],B=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=OB[y][x];if(k==='O')S.car={x:(x+1.5)*T,y:(y+1.5)*T};else if(k==='E')S.ferris={x:(x+1.5)*T,y:(y+1.5)*T};else if(k==='G')S.clown.unshift({x:(x+2.5)*T,y:(y+2)*T});else if(k==='N')S.clown.push({x:(x+1.5)*T,y:(y+3.5)*T});else if(k==='I')B.push({x:(x+.5)*T,y:(y+.5)*T});if(FL[y][x]==='m'){m[0]=Math.min(m[0],x);m[1]=Math.min(m[1],y);m[2]=Math.max(m[2],x);m[3]=Math.max(m[3],y)}}
  S.bump={x:(m[0]+m[2]+1)/2*T,y:(m[1]+m[3]+1)/2*T};
  /* 配電箱屬於最近的那座設施 */
  for(const k of FACS.slice(1)){const c=k==='clown'?S.clown[0]:S[k];if(!c)continue;let b=null,bd=1e9;for(const q of B){const d=dist(q,c);if(d<bd){bd=d;b=q}}if(b&&!Object.values(S.box).includes(b))S.box[k]=b}
  return SITE=S}
function pk(){if(G.pk&&G.pk.ob===OB)return G.pk;const Q={ob:OB,next:rnd(12,20),fuse:false,on:new Map(),f:{}};for(const k of FACS)Q.f[k]={go:-99,end:-98,c:0};Object.assign(Q.f.train,{s:Math.round(Math.random()*railLen()),len:0});Q.f.car.th=0;Q.f.bump.cars=PCARS.map(c=>c.slice());G.pk=Q;if(PKIN){const m=PKIN;PKIN=null;pkRead(m)}return Q}
const pkMsg=()=>{const Q=pk();return{f:FACS.map(k=>{const q=Q.f[k];return[q.go,q.end,F2(q.c),k==='train'?[q.s,q.len]:k==='car'?q.th:k==='bump'?q.cars:0]})}};
function pkRead(m){const Q=pk();m.f.forEach(([go,end,c,z],i)=>{const k=FACS[i],q=Q.f[k];q.go=go;q.end=end;q.c=c;if(k==='train')[q.s,q.len]=z;else if(k==='car')q.th=z;else if(k==='bump')q.cars=z})}
/* 跟快照一起送：有變動馬上送完整的，平常每秒一次；充電進度隨時送 */
function pkSnap(m){if(!trainOn())return m;const Q=pk(),v=FACS.map(k=>Q.f[k].go).join();if(v!==Q.sent||G.snapN%20===0){Q.sent=v;m.pk=pkMsg()}else if(FACS.some(k=>Q.f[k].c>0)||Q.pc){const a=FACS.map(k=>F2(Q.f[k].c));Q.pc=a.some(x=>x>0);m.pc=a}return m}
function pkSnapIn(m){if(!trainOn()||!G.remote)return;if(m.pk)pkRead(m.pk);else if(m.pc)m.pc.forEach((c,i)=>{pk().f[FACS[i]].c=c})}
const running=(k,t)=>{const q=pk().f[k];return t>=q.go&&t<q.end};
/* ---------- 房主：什麼時候動 ---------- */
function rideStart(k,wait){const Q=pk(),q=Q.f[k],t=G.time;if(k!=='train'&&!site().box[k]&&!(k==='clown'?site().clown[0]:site()[k]))return false;if(t<q.end)return false;
  if(k==='train'){q.s=Math.round(trainS(t)%railLen());q.len=rnd(55,95)*T}else if(k==='car')q.th=F3(carTh(t)%6.2832);else if(k==='bump')q.cars=bumpCars(t).map(c=>[Math.round(c[0]),Math.round(c[1]),F2(c[2])]);
  q.c=0;q.lured=false;q.go=F2(t+wait);q.end=F2(q.go+(k==='train'?q.len/TRN.v+1.2:RIDE_T[k]));return true}
const F3=v=>Math.round(v*1000)/1000;
function parkStep(dt){const Q=pk(),t=G.time;
  if(t>=Q.next){Q.next=t+rnd(36,56);rideStart('train',WARN);for(const k of shuffle(FACS.slice(1)).slice(0,2))rideStart(k,WARN);Q.why='auto'}
  /* 修好「重啟園區電源」：全部一起動 */
  if(!Q.fuse&&G.tasks&&G.tasks.some(x=>x.name===PBIGS[0]&&x.done)){Q.fuse=true;for(const k of FACS)rideStart(k,WARN);Q.next=t+rnd(40,60);addLog('園區電源重啟，所有設施一起動起來了！','#ffe45a',1)}
  /* 配電箱充電：多人一起按比較快，放手會慢慢退 */
  for(const k of FACS){const q=Q.f[k];let n=0;for(const[id,w]of Q.on){if(w!==k)continue;const e=[...G.humans,...G.ghosts].find(u=>id===ME?u===G.player:u.pid===id);if(e&&canCharge(e)&&facNear(e)===k)n++}
    if(!facReady(k,t)){q.c=0;continue}if(!n){q.c=Math.max(0,q.c-dt/4);continue}q.c+=dt/(k==='train'?CHARGE.train:CHARGE.need)*(1+.6*(n-1));if(q.c>=1)rideStart(k,.8)}
  /* 小丑大笑：把電腦對手引過去看 */
  if(running('clown',t)&&!Q.f.clown.lured){Q.f.clown.lured=true;for(const u of[...G.humans,...G.ghosts])if(u.ai&&'heard'in u&&!u.tgt&&!u.chase){const c=site().clown.slice().sort((a,b)=>dist(a,u)-dist(b,u))[0];if(c&&dist(c,u)<30*T)u.heard={x:c.x+ra(-30,30),y:c.y+ra(-8,12),t}}}}
const facReady=(k,t)=>{const q=pk().f[k];return t>=q.end+(k==='train'?6:CHARGE.rest)};
const canCharge=e=>!(e.hide>=0)&&!e.working&&!(e.stun>0)&&(e.kind==='g'||!e.state||e.state==='alive');
/* 站在哪個配電箱旁邊（火車是車頭） */
function facNear(e){const S=site();let b=null,bd=CHARGE.R;for(const k of FACS){const p=k==='train'?trainPose(trT)[0]:S.box[k];if(!p)continue;const d=dist(p,e);if(d<bd){bd=d;b=k}}return b}
/* ---------- 每個人自己算的動作 ---------- */
const carTh=t=>{const q=pk().f.car;return q.th+RIDE_T.car*.85*trnEase((t-q.go)/(q.end-q.go))};
const horseAt=(c,th,i)=>{const a=(i+.5)*.7854+th;return[c.x+Math.cos(a)*4*T,c.y+Math.sin(a)*3*T]};
/* 碰碰車：固定步長、固定亂數，從同一個起點算，兩邊結果一樣 */
let BS=null;
function bumpCars(t){const q=pk().f.bump;if(t<q.go)return q.cars;if(!BS||BS.go!==q.go||BS.src!==q.cars||BS.n>(Math.min(t,q.end)-q.go)*50+1)BS={go:q.go,src:q.cars,n:0,h:Math.round(q.go*100)|1,L:q.cars.map(c=>[c[0],c[1],c[2]])};
  const N=Math.floor((Math.min(t,q.end)-q.go)*50),L=BS.L,R=()=>{BS.h=Math.imul(BS.h^BS.h>>>15,2246822519)+0x6D2B79F5|0;return((BS.h^BS.h>>>13)>>>0)/4294967296},ok=(x,y)=>[[-17,-17],[17,-17],[-17,17],[17,17]].every(([a,b])=>{const i=tile(x+a),j=tile(y+b);return pFl(i,j)==='m'&&OB[j][i]===' '});
  for(;BS.n<N;BS.n++){const left=(q.end-q.go)-BS.n/50,v=210*Math.min(1,BS.n/40,left/1.2)/50;L.forEach((c,i)=>{if(R()<.012)c[2]+=(R()-.5)*1.6;const x=c[0]+Math.cos(c[2])*v,y=c[1]+Math.sin(c[2])*v;
    for(let j=0;j<L.length;j++)if(j!==i&&Math.hypot(L[j][0]-x,L[j][1]-y)<44&&Math.hypot(L[j][0]-x,L[j][1]-y)<Math.hypot(L[j][0]-c[0],L[j][1]-c[1])){c[2]=Math.atan2(c[1]-L[j][1],c[0]-L[j][0])+(R()-.5)*.9;return}
    if(ok(x,y)){c[0]=x;c[1]=y}else{const a=ok(x,c[1]),b=ok(c[0],y);c[2]=(a&&!b?-c[2]:b&&!a?Math.PI-c[2]:c[2]+Math.PI)+(R()-.5)*.6}})}
  return L}
/* 會擋路的東西：車頭、木馬、碰碰車。b 是長方形、c 是圓形 */
let BODY=null,BODYT=-1,BODYK=null;
function rideBodies(){if(BODYT===trT&&BODYK===OB)return BODY;BODYT=trT;BODYK=OB;const L=[],S=site(),p=trainPose(trT)[0];L.push({k:'train',x:p.x,y:p.y,a:p.a,l:22,m:13,r:27});if(S.car)for(let i=0;i<8;i++){const[x,y]=horseAt(S.car,carTh(trT),i);L.push({k:'car',x,y,r:12})}for(const c of bumpCars(trT))L.push({k:'bump',x:c[0],y:c[1],a:c[2],l:26,m:15,r:31});return BODY=L}
/* 碰到的話回傳往外的方向和陷多深 */
function touchOf(b,x,y,R){const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy);if(d>=b.r+R)return null;if(b.l==null)return{nx:d?dx/d:1,ny:d?dy/d:0,pen:b.r+R-d,b};
  const[u,v]=loc(b,x,y),cu=clamp(u,-b.l,b.l),cv2=clamp(v,-b.m,b.m);let nu=u-cu,nv=v-cv2,q=Math.hypot(nu,nv),pen;if(q>=R)return null;if(q>1e-4){nu/=q;nv/=q;pen=R-q}else{const a=b.l-Math.abs(u),c=b.m-Math.abs(v);if(a<c){nu=Math.sign(u)||1;nv=0;pen=a+R}else{nu=0;nv=Math.sign(v)||1;pen=c+R}}
  const c=Math.cos(b.a),s=Math.sin(b.a);return{nx:nu*c-nv*s,ny:nu*s+nv*c,pen,b}}
function rideTouch(x,y,R){if(!trainOn())return null;let q=null;for(const b of rideBodies()){if(Math.abs(b.x-x)>b.r+R||Math.abs(b.y-y)>b.r+R)continue;const h=touchOf(b,x,y,R);if(h&&(!q||h.pen>q.pen))q=h}return q}
/* 走路時擋不擋：只擋「越走越陷進去」，被疊到還是走得出來 */
function rideHit(e,x,y){const h=rideTouch(x,y,e.r-1);if(!h)return false;const o=touchOf(h.b,e.x,e.y,e.r-1);return h.pen>(o?o.pen:0)+1e-6}
/* 停著的設施也是障礙：找路時繞開（正在動的不算，動完就不在那裡了） */
let RB=null,RBS='',RBC=new Map();
function parked(){if(!trainOn())return null;const L=rideBodies().filter(b=>!running(b.k,trT)),k=gridVer+'|'+L.map(b=>Math.round(b.x)+','+Math.round(b.y)).join();if(k===RBS)return RB;RBS=k;RBC=new Map();RB={L,no:new Set()};
  for(const b of L){const n=Math.ceil((b.r+10)/T),cx=tile(b.x),cy=tile(b.y);for(let y=cy-n;y<=cy+n;y++)for(let x=cx-n;x<=cx+n;x++)if(x>=0&&y>=0&&x<W&&y<H&&touchOf(b,x*T+T/2,y*T+T/2,14))RB.no.add(y*W+x)}return RB}
/* 繞開停著的設施的路；走不到就傳回 null，照原本的走 */
function aroundPath(s,to){const P=parked();if(!P||!P.no.size||P.no.has(to))return null;let d=RBC.get(s);if(!d){bfs(s);const w=WALK;for(const c of P.no)if(c!==s&&w[c])w[c]=2;for(const c of P.no)if(w[c]===2)w[c]=0;else P.no.delete(c);d=bfsRaw(s);for(const c of P.no)w[c]=1;RBC.set(s,d);if(RBC.size>300)RBC.delete(RBC.keys().next().value)}return d[to]<0?null:buildPath(d,to)}
/* 直線走過去會不會撞到停著的設施 */
function rideLine(x1,y1,x2,y2,r){const P=parked();if(!P)return true;const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;for(const b of P.L){const t=clamp(((b.x-x1)*dx+(b.y-y1)*dy)/l,0,1);if(Math.hypot(x1+dx*t-b.x,y1+dy*t-b.y)>b.r+r)continue;const n=Math.ceil(Math.sqrt(l)/6);for(let i=1;i<=n;i++)if(touchOf(b,x1+dx*i/n,y1+dy*i/n,r-1))return false}return true}
const dizzy=e=>e.dizT>G.time?.58:1;
/* 設施對一個人的作用。p、t 是上一刻和現在 */
function rideFx(e,t0,t,dt){const S=site();
  if(running('car',t)&&S.car&&pFl(tile(e.x),tile(e.y))==='C'){const d=carTh(t)-carTh(t0),c=Math.cos(d),s=Math.sin(d),u=(e.x-S.car.x)/4,v=(e.y-S.car.y)/3,U=(u*c-v*s)*4,V=(u*s+v*c)*3;for(const g of[1,1.03,1.08]){const x=S.car.x+U*g,y=S.car.y+V*g;if(!collideW(x,y,e.r)){e.x=x;e.y=y;break}}}      // 被中柱卡到就往外滑一點
  /* 停著的設施只擋路，陷進去才推出來；外側是牆的話，順著他要走的那一邊推 */const h=rideTouch(e.x,e.y,e.r);if(h&&h.b.k!=='train'&&(running(h.b.k,t)||h.pen>1.2)){const k=Math.min(h.pen,(h.b.k==='bump'?420:260)*dt),g=e.dir&&e.dir.x*-h.ny+e.dir.y*h.nx<0?-1:1;for(const[a,b]of[[h.nx,h.ny],[-h.ny*g,h.nx*g],[h.ny*g,-h.nx*g]]){const x=e.x+a*k,y=e.y+b*k;if(!collideW(x,y,e.r)){e.x=x;e.y=y;break}}
    if(h.b.k==='bump'&&running('bump',t)&&!(e.bmpT>t)){e.bmpT=t+.7;e.dizT=t+1.4;e.kn={x:h.nx*430,y:h.ny*430,t:.26};fxRing(e.x,e.y,30,'#ffd28a',.4,3);snd('thud',e,9)}}
  if(e.kn){e.kn.t-=dt;const x=e.x+e.kn.x*dt,y=e.y+e.kn.y*dt;if(!collideW(x,e.y,e.r))e.x=x;if(!collideW(e.x,y,e.r))e.y=y;if(e.kn.t<=0)e.kn=null}}
function rideTrain(dt,list){if(!trainOn())return;const t0=G.remote?trT:G.time-dt;if(G.remote){trainClock(dt);if(Math.abs(trT-t0)>.6)return}else{trT=G.time;parkStep(dt)}
  const p=trainPose(t0),q=trainPose(trT),S=GAME.solid||{};for(const e of list||[...G.humans,...G.ghosts]){if(!list&&e.rem||e.hide>=0||!(S.who?S.who(e):e.kind==='g'||e.state==='alive'))continue;rideOne(e,p,q,dt);rideFx(e,t0,trT,dt)}}
/* ---------- 自己按互動鍵 ---------- */
let pkSay=0,pkWas='';
function parkKey(dt){const P=G.player,k=!G.spectate&&P&&canCharge(P)?facNear(P):null,w=k&&(keys[KB.act]||keys[BIND.task]&&isTouch)&&facReady(k,trT)?k:'';pkSay-=dt;if(w!==pkWas||w&&pkSay<=0){pkWas=w;pkSay=.4;if(HOST)parkIn(ME,w);else toHost({t:'pk',k:w})}
  if(k&&!G.pkTip){G.pkTip=true;addLog(`站在配電箱或火車頭旁按住 ${codeName(KB.act)} 可以啟動設施`,'#ffe45a',1)}}
function parkIn(id,k){if(!trainOn()||G.remote)return;const Q=pk();if(FACS.includes(k))Q.on.set(id,k);else Q.on.delete(id)}
/* ---------- 提示和聲音（每台電腦自己放） ---------- */
let trC=0,muC=0,laC=0;
function trainSound(dt){if(!trainOn()||!G.running||G.fin||G.paused)return;const Q=pk(),t=trT,S=site();parkKey(dt);Q.say??={};const just=FACS.filter(k=>{const q=Q.f[k];if(Q.say[k]===q.go||q.go-t>WARN||t>=q.end)return false;Q.say[k]=q.go;return true});
  if(just.includes('train'))playSnd('whistle',hearAt(trainPose(t)[0],18,true));
  if(just.length>1)addLog('園區來電了，有些設施動起來了','#ffd98a',1);else if(just.length)addLog(FACN[just[0]],'#ffd98a',1);
  if(t>Q.f.train.go&&t<Q.f.train.end&&(trC-=dt)<=0){trC=.3;playSnd('chug',hearAt(trainPose(t)[0],9))}
  if(running('car',t)&&S.car&&(muC-=dt)<=0){muC=2.1;playSnd('carousel',hearAt(S.car,13))}
  if(running('clown',t)&&(laC-=dt)<=0){laC=1.5;for(const c of S.clown)playSnd('laugh',hearAt(c,20,c===S.clown[0]))}}
/* 木馬音樂蓋掉附近的腳步和心跳：0 完全蓋住、1 不影響 */
function rideMask(){if(!trainOn()||!running('car',trT))return 1;const P=camTarget(),c=site().car;return P&&c?clamp((dist(P,c)-6*T)/(4*T),.12,1):1}
/* ---------- 畫面 ---------- */
const RSPR={};
function rideSpr(k,h){const id=k+h;if(RSPR[id])return RSPR[id];const c=document.createElement('canvas');c.width=220;c.height=200;const m=c.getContext('2d');m.scale(2,2);m.translate(k==='C'?23:39,k==='C'?34:44);const n=GLOW.length;PART.draw(m,k,h);GLOW.length=n;return RSPR[id]=c}
function drawHorses(c,o,th){for(const i of[...Array(8).keys()].sort((a,b)=>horseAt(o,th,a)[1]-horseAt(o,th,b)[1])){const[x,y]=horseAt(o,th,i);c.drawImage(rideSpr('H',[.1,.62,.3,.75,.2,.55,.9,.4][i]),x-16-39,y-16-44,110,100)}}
function lightAt(c,x,y,r,rgb,a){const g=c.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function drawRides(c){if(!trainOn())return;const S=site(),t=trT,Q=pk(),pw=k=>powAt(Q.f[k],t);
  if(S.car){const th=carTh(t),o=S.car,p=pw('car');c.save();c.beginPath();const a=5.3*T,b=4.3*T,e=1.95*T;c.moveTo(o.x-a,o.y-b+e);for(const[x,y]of[[-a+e,-b],[a-e,-b],[a,-b+e],[a,b-e],[a-e,b],[-a+e,b],[-a,b-e]])c.lineTo(o.x+x,o.y+y);c.closePath();c.clip();c.strokeStyle='rgba(20,8,14,.4)';c.lineWidth=2.4;c.beginPath();for(let i=0;i<16;i++){const q=i*.3927+th;c.moveTo(o.x,o.y);c.lineTo(o.x+Math.cos(q)*a*1.3,o.y+Math.sin(q)*b*1.3)}c.stroke();c.restore();drawHorses(c,o,th);if(p>0){c.save();c.globalCompositeOperation='lighter';lightAt(c,o.x,o.y,230,'255,190,110',.3*p);for(let i=0;i<20;i++){const q=i*.31416;if((i+(t*8|0))%3===0){c.fillStyle=['#ff8a6a','#ffd98a','#8ae0d8'][i%3];c.fillRect(o.x+Math.cos(q)*5.1*T-4,o.y+Math.sin(q)*4.1*T-4,8,8)}}c.restore()}}
  const on=pw('bump');bumpCars(t).forEach((q,i)=>{c.save();c.translate(q[0],q[1]);const f=Math.cos(q[2])<0;c.rotate(f?q[2]+Math.PI:q[2]);if(f)c.scale(-1,1);c.drawImage(rideSpr('C',[.02,.27,.52,.77][i%4]),-32-23,-16-34,110,100);c.restore();if(on>0){c.save();c.globalCompositeOperation='lighter';lightAt(c,q[0]+Math.cos(q[2])*40,q[1]+Math.sin(q[2])*40,56,'255,236,170',.4*on);c.restore()}});
  if(S.ferris&&pw('ferris')>0){const p=pw('ferris'),o=S.ferris;c.save();c.globalCompositeOperation='lighter';lightAt(c,o.x,o.y,300,'255,170,220',.42*p);c.restore();for(let i=0;i<32;i++){const a=i*.19635;if((i+(t*10|0))%4===0)continue;c.fillStyle=['#ff8a6a','#ffe9a8','#8ae0d8'][i%3];c.fillRect(o.x+Math.cos(a)*7.2*T-4,o.y+Math.sin(a)*6.4*T-4,8,8)}}
  if(pw('clown')>0){const p=pw('clown');c.save();c.globalCompositeOperation='lighter';for(const o of S.clown)lightAt(c,o.x,o.y-T*1.4,120+Math.sin(t*14)*14,'255,60,50',.5*p);c.restore()}
  /* 配電箱的燈：黃＝可以按、綠＝正在動、暗＝休息中 */
  for(const k in S.box){const b=S.box[k],r=facReady(k,t),q=Q.f[k],m=t<q.end&&q.go-t<WARN;c.fillStyle=m?'#7dffb4':r?(Math.sin(t*4)>-.3?'#ffe45a':'#a8903a'):'#4a4048';c.fillRect(b.x-4,b.y-15,8,5);if(r||m){c.save();c.globalCompositeOperation='lighter';lightAt(c,b.x,b.y-12,34,m?'120,255,180':'255,226,90',.4);c.restore()}}}
/* 自己站在旁邊時的按鍵提示和充電進度，畫在最上面 */
function drawCharge(c){if(!trainOn()||G.spectate||!G.running)return;const P=G.player,k=P&&canCharge(P)?facNear(P):null;for(const f of FACS){const q=pk().f[f];if(f!==k&&!(q.c>0))continue;if(!facReady(f,trT))continue;const o=f==='train'?trainPose(trT)[0]:site().box[f];if(!o||f!==k&&dist(o,P)>9*T)continue;const x=f==='train'&&f===k?P.x:o.x,y=f==='train'&&f===k?P.y-54:o.y-34;
    c.save();c.lineWidth=5;c.strokeStyle='rgba(12,8,16,.85)';c.beginPath();c.arc(x,y,15,0,7);c.stroke();c.fillStyle='rgba(12,8,16,.85)';c.fill();if(q.c>0){c.strokeStyle='#ffe45a';c.lineWidth=4;c.beginPath();c.arc(x,y,15,-1.5708,-1.5708+q.c*6.2832);c.stroke()}c.fillStyle=f===k?'#fff':'#ffe45a';c.font='900 14px "Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(f===k?codeName(KB.act).slice(0,3):'⚡',x,y+1);c.restore()}}
/* 小地圖：配電箱、正在動的設施、小丑的位置、摩天輪照到的人 */
function miniRides(c,sc){if(!trainOn())return;const S=site(),t=trT,at=(o,f,s)=>{c.fillStyle='#150f16';c.fillRect(o.x/T*sc-s/2-1.5,o.y/T*sc-s/2-1.5,s+3,s+3);c.fillStyle=f;c.fillRect(o.x/T*sc-s/2,o.y/T*sc-s/2,s,s)};
  for(const k in S.box)at(S.box[k],running(k,t)?'#7dffb4':facReady(k,t)?'#ffe45a':'#6a5f70',sc*1.1);
  const ring=(o,col)=>{c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.arc(o.x/T*sc,o.y/T*sc,(2+(t*2.2%1)*4)*sc,0,7);c.stroke()};if(running('clown',t))for(const o of S.clown)ring(o,'#ff5a4a');
  if(running('ferris',t)&&S.ferris)for(const u of[...G.humans,...G.ghosts]){if(u.state&&u.state!=='alive'||u.hide>=0)continue;if(((u.x-S.ferris.x)/(7.6*T))**2+((u.y-S.ferris.y)/(6.8*T))**2<1)at(u,sideOf(u)===sideOf(G.player)?'#7fe0ff':'#ff5a70',sc*1.5)}}
/* 選單預覽圖用：木馬在哪 */
function SITE_CAR(){return site().car}
