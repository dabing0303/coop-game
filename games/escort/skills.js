/* ========== 殭屍潮 ==========
   殭屍不放進 G.humans，全部在 G.zs：數量多，所以不各自找路，共用一張「離人多遠」的地圖（zField），每一隻往數字小的地方走。
      真人死後可以變成殭屍王：一樣是 G.zs 裡的一隻，z.own 是那個人，走路和出招聽他的 */
let ZW=null,ZWV=-1;
function zWalk(){if(ZWV!==gridVer||!ZW||ZW.length!==W*H){ZW=new Uint8Array(W*H);ZWV=gridVer;for(let i=0;i<W*H;i++){const v=grid[(i/W)|0][i%W];ZW[i]=v===0||v===3?1:0}}return ZW}
function zField(){const w=zWalk(),d=G.zd&&G.zd.length===W*H?G.zd.fill(-1):(G.zd=new Int16Array(W*H).fill(-1)),q=G.zq&&G.zq.length===W*H?G.zq:(G.zq=new Int32Array(W*H));let a=0,b=0;
  const L=G.humans.filter(alive);for(const u of L.length?L:G.humans){const c=tileOf(u);if(d[c]<0){d[c]=0;q[b++]=c}}
  while(a<b){const c=q[a++],n1=d[c]+1,x=c%W;if(x>0&&w[c-1]&&d[c-1]<0){d[c-1]=n1;q[b++]=c-1}if(x<W-1&&w[c+1]&&d[c+1]<0){d[c+1]=n1;q[b++]=c+1}if(c>=W&&w[c-W]&&d[c-W]<0){d[c-W]=n1;q[b++]=c-W}if(c<W*H-W&&w[c+W]&&d[c+W]<0){d[c+W]=n1;q[b++]=c+W}}
  return d}
const zOk=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&ZW[y*W+x]>0;
function zHit(x,y,r){const a=tile(x-r),b=tile(x+r),c=tile(y-r),e=tile(y+r);return!(zOk(a,c)&&zOk(b,c)&&zOk(a,e)&&zOk(b,e))}
function zMove(z,dx,dy){const r=Math.min(z.r,11)*.8;if(dx&&!zHit(z.x+dx,z.y,r))z.x+=dx;if(dy&&!zHit(z.x,z.y+dy,r))z.y+=dy}
/* 往人的方向走一格：八個方向裡挑數字最小的，斜的要兩邊都通 */
function zDir(z){const d=G.zd,x=tile(z.x),y=tile(z.y),c=y*W+x;let bx=0,by=0,bv=d[c]<0?1e9:d[c];
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j||!zOk(x+i,y+j)||i&&j&&!(zOk(x+i,y)&&zOk(x,y+j)))continue;const v=d[(y+j)*W+x+i];if(v<0)continue;const k=v+(i&&j?.35:0);if(k<bv){bv=k;bx=i;by=j}}
  if(!bx&&!by)return[0,0];return[(x+bx)*T+T/2+(bx&&by?0:z.ox)-z.x,(y+by)*T+T/2+(bx&&by?0:z.oy)-z.y]}
let ZID=0;
function mkZ(k,x,y,o){const Z0=ZT[k],K=KT[k],hx=HX[HARD],sp=Z0?rnd(Z0.sp[0],Z0.sp[1]):K.sp,hp=Math.round((Z0?Z0.hp*(1+.12*G.sec):K.hp*N_HUMAN*hx.king*(.75+.12*G.sec))*(1+.1*pw('g','hp')));ZID=(ZID+1)%8000;
  return{kind:'z',i:1000+ZID,id:ZID,t:k,kt:K?k:'',x,y,ox:rnd(-7,7),oy:rnd(-7,7),r:Z0?Z0.r:K.r,hp,mh:hp,sp:sp*hx.sp*(1+.03*pw('g','sp')),dmg:Z0?Z0.dmg:K.dmg,v:rnd(0,2),face:0,aim:0,dir:{x:0,y:0},cd:.4,bw:0,sl:0,st:0,hurt:0,tk:Math.random()*.2,wt:0,sk:3,ai:true,state:'alive',...o}}
function rollZ(){const r=Math.random(),s=G.sec;return r<(s<1?.05:.1+s*.035)?'r':r<(s<1?.05:.14+s*.06)?'f':'w'}
/* 從遠處補進來：離隊伍要走 13 格以上，而且沒有人看得到 */
function spotZ(lo,hi){const d=G.zd;for(let n=0;n<26;n++){const c=pick(G.cells),v=d[c];if(v<lo||v>hi)continue;const p=cellXY(c);if(G.humans.some(u=>onField(u)&&dist(u,p)<11*T&&(dist(u,p)<6*T||los(u.x,u.y,p.x,p.y))))continue;return p}return null}
const NOTN=z=>z.t!=='nest';
function zWant(){const s=G.sec,hx=HX[HARD],M0=G.mis[s],calm=13+s*3,hot=M0.t==='evac'?78:42+s*9,team=.1+.9*G.humans.filter(u=>!u.sci&&onField(u)&&u.sv!==1).length/8,linger=1+Math.min(.6,Math.max(0,G.time-G.secT-25)/110);
  return Math.min(ZMAX,Math.round((G.hot?hot:calm)*team*linger*ZN*hx.n*(G.time<14?.35:1)))}
function hordeSpawn(dt){G.spT-=dt;if(G.spT>0||G.time<WAKE+2)return;const want=zWant(),n=G.zs.length;G.spT=.25;if(n>=want)return;
  const k=Math.max(1,Math.round((G.hot?11:3)*ZN*.25*(want-n>30?1.6:1)));for(let i=0;i<k&&G.zs.length<want;i++){const p=spotZ(13,G.hot?30:36);if(!p)return;G.zs.push(mkZ(rollZ(),p.x,p.y))}}
function spawnKing(kt,at){let p=null;for(let n=0;n<12&&!p;n++)p=spotZ(12,24);if(!p&&at){p={x:at.x,y:at.y}}if(!p)return null;const z=mkZ(kt||pick(KTS),p.x,p.y);G.zs.push(z);G.king=z;G.kings++;snd('growl',null);addLog(`${kOf(z).name}來了！${kOf(z).warn}`,'#ff8c5a',1);return z}
/* ---------- 每一步 ---------- */
/* 踩到火或鐵絲網：扣血，回傳變慢多少 */
function burn(z,dt,fires){for(const g of fires)if(Math.abs(g.x-z.x)<3*T&&dist(g,z)<GEAR[g.k].R*T+4){z.wt+=dt;if(z.wt>.5){z.wt=0;hitZ(z,g.k==='wire'?1:GEAR.molotov.dmg,0,0,G.humans[g.by])}return g.k==='wire'?z.kt?.7:.3:.65}return 1}
/* 巢穴：附近有人就一直冒殭屍，不打掉不會停 */
function nestStep(z,dt,A){if(!A.some(u=>dist(u,z)<NEST.see*T))return;z.nt-=dt*(.25+.75*Math.min(1,A.length/9))*ZN*HX[HARD].n;if(z.nt>0||G.zs.length>ZMAX-8)return;z.nt=NEST.every;for(let i=0;i<8;i++){const a=Math.random()*6.28,x=z.x+Math.cos(a)*26,y=z.y+Math.sin(a)*26;if(zHit(x,y,8))continue;G.zs.push(mkZ(Math.random()<.25?'r':'w',x,y));fxP(x,y,{n:5,c:'#7a1c22',sp:70,life:.4,sz:3,add:false,g:160});return}}
const zTarget=u=>alive(u)&&!(u.inv>1);
function hordeStep(dt){zWalk();G.zfT-=dt;if(G.zfT<=0||!G.zd){G.zfT=.3;zField()}
  hordeSpawn(dt);const A=G.humans.filter(zTarget),zs=G.zs,grid0=new Map();
  for(const u of G.humans)u.grab=0;
  for(const z of zs){const c=tile(z.y)*W+tile(z.x);let L=grid0.get(c);if(!L)grid0.set(c,L=[]);L.push(z)}G.zg=grid0;
  const baits=G.gz.filter(g=>g.k==='decoy'&&!(g.f>0)),fires=G.gz.filter(g=>(g.k==='molotov'||g.k==='wire')&&!(g.f>0));
  for(const z of zs){if(z.hp<=0)continue;for(const k of['cd','sl','st','hurt','sk'])if(z[k]>0)z[k]=Math.max(0,z[k]-dt);
    if(z.t==='nest'){nestStep(z,dt,A);burn(z,dt,fires);continue}
    z.tk-=dt;if(z.tk<=0){z.tk=.18+Math.random()*.1;let b=null,bd=1e9;for(const u of A){const q=dist(u,z)*(u.sci?z.id%3?.85:.25:1);if(q<bd){bd=q;b=u}}z.tg=b;z.see=!!b&&bd<6*T&&los(z.x,z.y,b.x,b.y);z.bait=z.kt?null:baits.find(g=>dist(g,z)<GEAR.decoy.R*T)||null;
      /* 離太遠跟不上的，換到近一點的地方再來 */if(!z.kt&&G.zd[tileOf(z)]>46){const p=spotZ(13,30);if(p){z.x=p.x;z.y=p.y;z.far=(z.far||0)+1}}}
    if(z.st>0){z.bw=0;z.dir={x:0,y:0};continue}
    if(z.kt&&kingStep(z,dt))continue;
    const u=z.tg&&zTarget(z.tg)?z.tg:null,d=u?dist(u,z):1e9;let dx=0,dy=0,slow=z.sl>0?.45:1;
    if(u&&d<z.r+u.r+9)u.grab++;
    if(z.own)ownBite(z,dt);else if(z.bw>0){z.bw-=dt;slow*=.3;if(z.bw<=0){z.bw=0;z.cd=z.kt?.85+Math.random()*.3:1.7+Math.random()*.6;if(u&&d<z.r+u.r+15)hurt(u,z.dmg,z)}}
    else if(u&&z.cd<=0&&d<z.r+u.r+9)z.bw=z.t==='f'||z.kt?.42:.28;
    slow*=burn(z,dt,fires);
    if(z.hp<=0||z.own)continue;
    if(z.bait&&G.gz.includes(z.bait)){if(dist(z.bait,z)>14){if(los(z.x,z.y,z.bait.x,z.bait.y)){dx=z.bait.x-z.x;dy=z.bait.y-z.y}else[dx,dy]=zDir(z)}}
    else if(u&&z.see&&d<6*T){if(d>z.r+u.r+3){dx=u.x-z.x;dy=u.y-z.y}}else[dx,dy]=zDir(z);
    const l=Math.hypot(dx,dy);
    if(l>.5){dx/=l;dy/=l;z.face=Math.atan2(dy,dx);const s=z.sp*slow*dt;z.dir={x:dx,y:dy};const x0=z.x,y0=z.y;zMove(z,dx*s,dy*s);
      /* 卡在牆角：換一個方向擠 */if(Math.hypot(z.x-x0,z.y-y0)<s*.2){z.jam=(z.jam||0)+dt;if(z.jam>.35){z.jam=0;z.ox=rnd(-3,3);z.oy=rnd(-3,3);z.tk=0;z.see=false}}else z.jam=0}
    else z.dir={x:0,y:0}}
  /* 互相推開，不會疊成一團 */
  for(const z of zs){if(z.own||z.t==='nest')continue;const cx=tile(z.x),cy=tile(z.y);let px=0,py=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const L=grid0.get((cy+j)*W+cx+i);if(!L)continue;for(const o of L){if(o===z)continue;const x=z.x-o.x,y=z.y-o.y,R=(z.r+o.r)*.92,q=x*x+y*y;if(q>=R*R)continue;const m=Math.sqrt(q)||.1,k=(R-m)/R*(o.r/z.r);px+=(q?x/m:Math.random()-.5)*k;py+=(q?y/m:Math.random()-.5)*k}}
    if(px||py){const m=Math.hypot(px,py),s=Math.min(1,m)*95*dt;zMove(z,px/m*s,py/m*s)}}
  if(zs.some(z=>z.hp<=0))G.zs=zs.filter(z=>z.hp>0);
  G.moan-=dt;if(G.moan<=0){G.moan=1.2+Math.random()*2;const L=G.zs.filter(z=>A.some(u=>dist(u,z)<9*T));if(L.length)snd(Math.random()<.7?'groan':'snarl',pick(L),10)}}
/* ---------- 殭屍王的招式。回傳 true 代表這一步不走路 ---------- */
function kingStep(z,dt){const K=kOf(z),u=z.tg&&zTarget(z.tg)?z.tg:null,d=u?dist(u,z):1e9;
  if(z.dash>0){z.dash-=dt;const s=430*dt;if(!z.own)for(let i=0;i<4;i++)zMove(z,Math.cos(z.aim)*s/4,Math.sin(z.aim)*s/4);for(const h of G.humans)if(alive(h)&&!z.hitL.includes(h)&&dist(h,z)<h.r+z.r+5){z.hitL.push(h);hurt(h,3,z);shove(h,z.aim,26);h.stun=Math.max(h.stun,.35)}if(z.dash<=0)z.st=.5;return true}
  if(z.wind>0){z.wind-=dt;z.dir={x:0,y:0};if(z.wind>0)return true;z.wind=0;z.sk=K.cd*(HARD===2?.85:1);
    if(z.kt==='brute'){fxRing(z.x,z.y,3*T,'#ffb02e',.5,6);fxP(z.x,z.y+8,{n:26,c:'#8a7560',sh:'smoke',add:false,sp:230,life:.6,sz:4,grow:8});shakeFor(.8,...G.humans.filter(h=>dist(h,z)<7*T));sfx(null,0,90,35,.5,.12,'square');for(const h of G.humans)if(alive(h)&&dist(h,z)<3*T&&los(z.x,z.y,h.x,h.y)){hurt(h,2,z);h.stun=Math.max(h.stun,.6);shove(h,Math.atan2(h.y-z.y,h.x-z.x),18)}}
    else if(z.kt==='hook')throwHook(z,z.aim,7);
    else if(z.kt==='toxic'){if(z.own)z.aimD=z.own.aimD;else if(u)mushAhead(z,u);plantMush(z,z.i,4,14)}
    else{z.dash=.42;z.hitL=[];if(z.own){z.own.dn=(z.own.dn+1)%90;z.own.da=z.aim;z.own.dash=.42;if(z.own.rem)z.dash=.52}snd('whoosh',z,10)}
    return true}
  if(z.own||!u||z.sk>0||z.bw>0)return false;
  const s=los(z.x,z.y,u.x,u.y);let go=false;
  if(z.kt==='brute')go=d<2.7*T&&s;else if(z.kt==='hook')go=d>1.6*T&&d<6.4*T&&s;else if(z.kt==='toxic')go=d<5.2*T&&s;else go=d>1.3*T&&d<5.2*T&&s;
  if(!go)return false;return windUp(z,Math.atan2(u.y-z.y,u.x-z.x))}
function windUp(z,a){const K=kOf(z);z.wind=K.wind;z.bw=0;z.aim=a;if(z.own)z.own.da=a;z.face=z.aim;if(z.kt==='brute')fxRing(z.x,z.y,3*T,'#ff5a3a',K.wind,3);snd(z.kt==='hunter'?'snarl':'growl',z,12);return true}
/* 鉤子和毒菇碰到人 */
function kingMoves(dt){const P=()=>G.humans;
  if(G.hooks.length)hookStep(dt,P,(k,h)=>alive(h)&&Math.hypot(h.x-k.x,h.y-k.y)<h.r+HOOK.r,(k,h)=>{reel(h,k.owner);hurt(h,1,k.owner);h.stun=Math.max(h.stun,.35);h.tp++;addLog(`${h.name} 被鎖鏈鉤拉了過去！`,'#ff8c5a',1)});
  if(G.mush.length||G.humans.some(h=>h.pois>0))mushStep(dt,P,alive,(m,h)=>envenom(h,MUSH.pois),h=>{h.hp=Math.max(1,h.hp-1);h.hurtFx=.15})}
/* ---------- 打殭屍 ---------- */
/* 開槍和死亡的特效用自己的事件傳：一秒幾十發，照一般特效傳會塞爆朋友的網路 */
function shotFx(u,k,P,a){const q=REC;REC=false;const c=WPN[k]?WPN[k].c:'#7fe0ff',tu=k==='turret',M0=tu?[u.x+Math.cos(a)*17,u.y-3+Math.sin(a)*17]:muzzle(u,k,a);for(const[x,y,h]of P){if(tu)tracer(...M0,x,y,c);else gunLine(u,k,a,x,y,c);if(h)fxP(x,y-4,{n:4,c:h>1?'#c8a03c':'#7a1c22',sp:120,a,spread:1.1,life:.35,sz:2.4,add:false,g:220});else fxP(x,y,{n:2,c:'#d8c8a8',sp:70,life:.2,sz:1.6})}
  fxP(...M0,{n:4,c:'#ffe6a0',a,spread:.6,sp:200,life:.12,sz:2.6});if(!(performance.now()-(u.sndT||0)<70)||k!=='mg'){u.sndT=performance.now();snd('gun_'+(k==='mg'||k==='turret'?'rifle':k),u,k==='turret'?9:13)}REC=q}
function deadFx(x,y,t,v,f){const q=REC;REC=false;fxP(x,y,{n:9,c:'#6a1a20',sp:120,life:.55,sz:3,add:false,g:200});fxP(x,y,{n:4,c:'#5a6a3a',sh:'smoke',add:false,sp:40,life:.6,sz:3,grow:6});if(Math.random()<.35)snd('thud',{x,y},8);G.dec.push({x,y,t,v,f,age:0,a:Math.random()*.6-.3});if(G.dec.length>70)G.dec.shift();REC=q}
function hitZ(z,d,a,kn,by){if(z.hp<=0)return;z.hp-=d;z.hurt=.12;if(kn&&!z.kt&&NOTN(z)){const k=kn*(z.t==='f'?.35:1);zMove(z,Math.cos(a)*k,Math.sin(a)*k)}if(!z.kt)z.sl=Math.max(z.sl,z.t==='f'?.08:.16);if(z.hp<=0)killZ(z,by)}
function killZ(z,by){if(!NOTN(z)){z.hp=0;const n=nests().filter(o=>o.hp>0).length;fxRing(z.x,z.y,80,'#ff8c5a',.7,6);fxP(z.x,z.y,{n:30,c:'#7a1c22',sp:240,life:.8,sz:5,add:false,g:240});sfx(null,0,180,60,.4,.1,'square');addLog(n?`巢穴毀了一個，還剩 ${n} 個`:'巢穴全部清除了','#5dff9a',1);dropAt('ammo',z.x,z.y);return}z.hp=0;G.kills++;if(by)by.kills++;deadFx(z.x,z.y,ZKS.indexOf(z.t),z.v,z.face);if(REC)EV.push(['d',Math.round(z.x),Math.round(z.y),ZKS.indexOf(z.t),z.v,F2(z.face)]);
  if(z.own){const u=z.own;Object.assign(u,{state:'gone',rs:kBack(),kw:'',ki:-1,hp:0});addLog(`${u.name}（${kOf(z).name}）被打倒了，${kBack()} 秒後可以再來`,'#5dff9a',1);fxRing(z.x,z.y,70,'#ffd98a',.8,4);dropAt('ammo',z.x,z.y);return}
  if(z.kt){if(z!==G.king)return;G.king=null;G.kingDead=true;addLog(`${kOf(z).name}倒下了！`,'#5dff9a',1);fxRing(z.x,z.y,90,'#ffd98a',.9,5);sfx(null,0,440,880,.35,.08,'triangle');for(const k of['med','ammo','ammo',pick(['mg','sniper','armor'])])dropAt(k,z.x+rnd(-26,26),z.y+rnd(-26,26));return}
  if(Math.random()<.055*LOOT_X&&G.items.length<60)dropAt(Math.random()<.68?'ammo':Math.random()<.75?'med':'armor',z.x,z.y)}
function dropAt(k,x,y){if(collideW(x,y,6)){const c=tIdx(x,y),q=G.cells.reduce((a,b)=>{const p=cellXY(b),d=Math.hypot(p.x-x,p.y-y);return d<a[1]?[b,d]:a},[c,1e9])[0],p=cellXY(q);x=p.x;y=p.y}G.items.push({k,a:WPN[k].ammo||0,x,y})}
/* 一條射線打到哪些殭屍，由近到遠 */
function rayZ(x,y,a,D,old){const c=Math.cos(a),n=Math.sin(a),L=[];for(const z of G.zs){if(z.hp<=0)continue;const P=old&&z.tr?[[z.x,z.y],...z.tr]:[[z.x,z.y]];for(const[zx,zy]of P){const X=zx-x,Y=zy-y,al=X*c+Y*n;if(al>0&&al<D&&Math.abs(X*n-Y*c)<z.r+3){L.push([al,z]);break}}}return L.sort((p,q)=>p[0]-q[0])}
function shoot(u,a,k,range,dmg,kn,pierce,old){const D=cast(u.x,u.y,a,range*T,opaque,new Set()),L=rayZ(u.x,u.y,a,D,old);let left=pierce,end=D,h=0;for(const[al,z]of L){hitZ(z,dmg,a,kn,u);h=z.kt?2:1;if(left--<=0){end=al;break}}return[u.x+Math.cos(a)*end,u.y+Math.sin(a)*end,h]}
function fire(u,press){if(u.carry||u.cdT>0||u.useT>0||u.stun>0)return;const s=held(u);if(!s||u.rlT>0&&s.k==='pistol')return;const W0=WPN[s.k];
  if(W0.heal){if(!press)return;if(u.hp>=u.maxHp&&!(u.pois>0)){if(!u.ai)ft(u.x,u.y-30,'血量已滿','#aaa');return}u.useT=W0.use;return}
  if(s.a<=0&&s.k==='pistol')return reload(u);
  if(s.a<=0){if(press){u.cdT=.25;snd('click',u,1);if(!u.ai)ft(u.x,u.y-30,'沒子彈了','#ff8ca0')}return}
  s.a--;u.cdT=W0.cd;u.sw=.12;const P=[];for(let p=0;p<(W0.pel||1);p++)P.push(shoot(u,u.aim+(Math.random()-.5)*2*W0.spread,s.k,W0.range,W0.dmg,W0.knock,W0.pierce||0,u.rem));
  emitShot(u,s.k,P,u.aim);if(s.k==='shotgun'||s.k==='sniper')shakeFor(.3,u);if(s.a<=0&&s.k==='pistol')reload(u)}
const SHK=[...Object.keys(WPN),'turret'];
function emitShot(u,k,P,a){shotFx(u,k,P,a);if(REC)EV.push(['q',Math.round(u.x),Math.round(u.y),SHK.indexOf(k),P.map(([x,y,h])=>[Math.round(x),Math.round(y),h]),F2(a)])}
function reload(u){const s=u.sl[0];if(!s||u.rlT>0||s.a>=WPN.pistol.ammo||u.useT>0)return;u.sel=0;u.rlT=WPN.pistol.rl;snd('reload',u,4)}
function wear(u,it){if(u.arm>WPN.armor.arm-3)return false;u.arm=WPN.armor.arm;ft(u.x,u.y-30,'防彈衣 +'+u.arm,WPN.armor.c);fxRing(u.x,u.y,26,WPN.armor.c,.4,3);G.items=G.items.filter(x=>x!==it);sfx(u,0,420,700,.12,.05);return true}
/* ---------- 裝備 ---------- */
function useGear(u){const k=u.gear,q=GEAR[k];if(!q||u.gcd>0||u.stun>0||u.carry||!alive(u)||u.sci)return false;const a=u.aim;let x=u.x,y=u.y;
  if(q.fly){const D=clamp(u.aimD||q.far*T,24,q.far*T),d=Math.min(D,cast(u.x,u.y,a,D,opaque,new Set())-8);x+=Math.cos(a)*d;y+=Math.sin(a)*d;const f=.2+d/520;G.gz.push({k,x,y,x0:u.x,y0:u.y,f,f0:f,t:q.t||.55,by:u.i,tk:0});snd('swish',u,6)}
  else if(k==='bandage'){let n=0;for(const h of G.humans)if(onField(h)&&dist(h,u)<q.R*T&&(h===u||los(u.x,u.y,h.x,h.y))){if(h.state==='down'){standUp(h,q.heal);n++}else if(h.hp<h.maxHp||h.pois>0){h.hp=Math.min(h.maxHp,h.hp+q.heal);h.pois=0;ft(h.x,h.y-30,'+'+q.heal,'#5dff9a');n++}fxP(h.x,h.y,{n:8,c:'#5dff9a',sh:'plus',sp:40,up:50,life:.9,sz:3,jit:18,drag:1})}
    if(!n){if(!u.ai)ft(u.x,u.y-30,'大家的血都是滿的','#aaa');return false}fxRing(u.x,u.y,q.R*T,'#5dff9a',.6,4);sfx(u,8,520,780,.2,.06)}
  else{if(k==='wire'){const d=Math.min(1.6*T,cast(u.x,u.y,a,1.6*T,(i,j)=>!walk(i,j),new Set())-10);x+=Math.cos(a)*Math.max(0,d);y+=Math.sin(a)*Math.max(0,d)}G.gz.push({k,x,y,x0:x,y0:y,f:0,f0:0,t:q.t,by:u.i,tk:0,a});snd('board',u,8)}
  u.gcd=q.cd;return true}
function boom(g,q){fxRing(g.x,g.y,q.R*T*.9,'#ffb347',.45,6);fxP(g.x,g.y,{n:26,c:'#ff9a3c',sp:260,life:.45,sz:3.4});fxP(g.x,g.y,{n:14,c:'#3a3038',sh:'smoke',add:false,sp:110,life:1,sz:7,grow:14});snd('bang',g,18);shakeFor(.5,...G.humans.filter(u=>dist(u,g)<5*T));for(const z of G.zs){const d=dist(z,g);if(d<q.R*T+z.r&&los(g.x,g.y,z.x,z.y))hitZ(z,Math.round(q.dmg*(d<q.R*T*.55?1:.65)*(z.kt?1.6:1)),Math.atan2(z.y-g.y,z.x-g.x),26,G.humans[g.by])}}
function gearStep(dt){for(const g of G.gz){const q=GEAR[g.k];if(g.f>0){g.f-=dt;if(g.f<=0){g.f=0;if(g.k==='molotov'){fxRing(g.x,g.y,q.R*T,'#ff7a3a',.5,5);snd('smash',g,10)}else snd('click',g,6)}continue}
    g.t-=dt;if(g.k==='grenade'&&g.t<=0)boom(g,q);if(g.k==='decoy'){g.tk-=dt;if(g.tk<=0){g.tk=.5;sfx(g,14,1250,1250,.12,.05,'square')}if(g.t<=0)boom(g,{...q,R:1.9})}
    if(g.k==='turret'){g.tk-=dt;if(g.tk<=0){g.tk=.17;let b=null,bd=q.R*T;for(const z of G.zs){const d=dist(z,g);if(d<bd&&los(g.x,g.y,z.x,z.y)){bd=d;b=z}}if(b){g.a=Math.atan2(b.y-g.y,b.x-g.x);const o=G.humans[g.by],e={x:g.x,y:g.y,kills:0,i:o.i},p=shoot(e,g.a+(Math.random()-.5)*.08,'turret',q.R+1,1,2,0);o.kills+=e.kills;emitShot(e,'turret',[p],g.a)}}}}
  G.gz=G.gz.filter(g=>g.f>0||g.t>0)}
/* ---------- 受傷、倒地、救人 ---------- */
const DOWN={t:35,sci:25,need:2.5};
function hurt(o,d,z){if(!alive(o)||o.inv>0||G.over)return;if(o.arm>0){const k=Math.min(o.arm,d);o.arm-=k;d-=k;if(!o.arm)ft(o.x,o.y-46,'防彈衣破了','#7fb8ff')}o.hp-=d;o.hurtFx=.18;o.hitT=G.time;o.inv=.22;fxP(o.x,o.y-4,{n:5,c:'#c8283c',sp:130,life:.4,sz:2.5,add:false,g:220});if(d)ft(o.x+(Math.random()-.5)*14,o.y-26,'-'+d,'#ff8a80');hitFx(o,z);shakeFor(.25,o);snd('bite',o,8);if(o.useT>0)o.useT=0;
  if(o.hp<=0){putDown(o);fell(o);if(z&&z.own)z.own.zk++;Object.assign(o,{hp:0,state:'down',t:o.sci?DOWN.sci:DOWN.t,rv:0,pois:0,useT:0,rlT:0,working:false,path:[],tgt:null,dir:{x:0,y:0}});o.deaths++;snd('scream',o,14);addLog(o.sci?`研究員倒下了！${DOWN.sci} 秒內救起他`:`${o.name} 倒下了，快去救他`,'#ff6a5e',1)}}
function standUp(h,hp){if(h.sv===1){h.sv=2;hp=Math.round(h.maxHp*.8);addLog(`${h.name} 得救了，帶他回研究員身邊`,'#5dff9a',1)}h.state='alive';h.hp=Math.min(h.maxHp,Math.max(hp,Math.round(h.maxHp*.4)));h.inv=1.6;h.t=0;h.rv=0;h.think=0;h.path=[];ft(h.x,h.y-30,'救起來了！','#5dff9a');fxP(h.x,h.y,{n:18,c:'#b8ffcf',sh:'star',sp:30,up:110,life:1.2,sz:2.5,jit:22,drag:1});sfx(h,8,520,880,.3,.07)}
const downNear=u=>{let b=null,bd=38;for(const h of G.humans)if(h!==u&&h.state==='down'){const d=dist(u,h);if(d<bd){bd=d;b=h}}return b};
/* ---------- 死亡：沒救到就真的死了，身上的槍留給隊友。電腦隊友死了就沒了；真人可以選一種殭屍王，換到殭屍那邊 ---------- */
/* 重生幾秒：只有一個真人死了 30 秒，兩個以上 60 秒 */
const kBack=()=>men().filter(u=>!u.ai&&!onField(u)).length>1?60:30,KSP=1.15,KHP=.4,onField=u=>u.state==='alive'||u.state==='down';
function die(u){u.state='gone';if(u.sv)u.sv=3;u.kw='';u.rs=0;for(let i=1;i<4;i++)dropSlot(u,i,true);addLog(`${u.name} 死了`,'#ff8ca0',1)}
/* 等人數少了，他的血也少一點：剩下的人才打得死 */
function toKing(u,kt){const p=spotZ(13,26)||spotZ(9,60);if(!p)return;const z=mkZ(kt,p.x,p.y,{own:u,sk:2});z.hp=z.mh=Math.round(z.hp*KHP*clamp((men().filter(onField).length+1)/N_HUMAN,.3,1));G.zs.push(z);
  Object.assign(u,{state:'king',ki:KTS.indexOf(kt),kw:'',zid:z.id,x:p.x,y:p.y,hp:z.hp,maxHp:z.mh,arm:0,pois:0,stun:0,inv:0,dash:0,wind:0,working:false,path:[],dir:{x:0,y:0}});u.tp++;snd('growl',null);addLog(`${u.name} 變成${KT[kt].name}，站到殭屍那邊了！`,'#ff8c5a',1)}
/* 往哪走、多快：房主和朋友自己的畫面都用這一份 */
function kingGo(u,d){if(u.dash>0)return[Math.cos(u.da),Math.sin(u.da),430];if(u.wind>0||u.kst>0||G.time<WAKE)return[0,0,0];let s=KT[KTS[u.ki]].sp*KSP*HX[HARD].sp*(1+.03*pw('g','sp'))*(u.kbw>0?.5:1);for(const g of G.gz)if((g.k==='molotov'||g.k==='wire')&&!(g.f>0)&&dist(g,u)<GEAR[g.k].R*T+4){s*=.68;break}return[d.x,d.y,s]}
function kingU(u,dt){const z=G.zs.find(z=>z.own===u);if(!z||u.ai){if(z)z.own=null;u.state='gone';u.ki=-1;return}
  const I=u.in||(u.in=blankIn());u.dir=I.d;if(!u.rem){const[x,y,s]=kingGo(u,I.d);if(s)moveEnt(u,x,y,s,dt)}u.face=u.aim;const p=u.rem?remPos(u,50):[u.x,u.y];z.x=p[0];z.y=p[1];z.dir=I.d;if(!(z.wind>0||z.dash>0))z.face=u.aim;
  if(!(z.wind>0||z.dash>0||z.st>0)){if(I.S&&z.sk<=0){if(!(z.bw>0))windUp(z,u.aim)}else if((I.f||I.A)&&z.cd<=0&&!(z.bw>0))z.bw=.24}doneIn(I)}
/* 真人咬人：咬游標方向最近的一個 */
function ownBite(z,dt){if(!(z.bw>0))return;z.bw-=dt;if(z.bw>0)return;z.bw=0;z.cd=.8;let b=null,bd=1e9;for(const h of G.humans){const d=dist(h,z);if(!alive(h)||d>z.r+h.r+20)continue;const a=angDiff(Math.atan2(h.y-z.y,h.x-z.x),z.face),v=d+a*22;if(d>24&&a>1.1||v>=bd)continue;bd=v;b=h}
  fxP(z.x+Math.cos(z.face)*20,z.y+Math.sin(z.face)*20,{n:8,c:'#ffd0c0',sh:'line',a:z.face,spread:.9,sp:170,life:.18,sz:2});if(b)hurt(b,z.dmg,z);else snd('swish',z,6)}
function kingSync(){for(const z of G.zs)if(z.own&&z.hp>0)Object.assign(z.own,{hp:z.hp,wind:z.wind||0,sk:z.sk,kst:z.st,kbw:z.bw})}
const pickKing=(u,k)=>{if(u&&KT[k]&&u.state==='gone'&&!u.ai&&!u.sci)u.kw=k};
