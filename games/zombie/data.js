/* ========== 殭屍王的種類 ==========
   reach 手多長（從身體邊緣算，32 是 1 格）、sp 速度、bite 咬多痛、stag 累積多少傷害會暈、knock 被打退多少（1 正常）、slow 被打時剩多少速度、lunge 飛撲冷卻（0 不能飛撲）、
   rev 復活手下的時間倍數、scale 體型、skin/eye/glow 顏色、cd 技能冷卻、q 技能名稱、ic 圖示 */
const KT={
  hunter:{name:'獵王',reach:30,sp:140,bite:4,stag:18,knock:.35,slow:.55,lunge:6,rev:1,scale:1.35,skin:'#6f8f4a',eye:'#ff4632',glow:'150,220,70',cd:18,q:'感應人類',ic:'sense',trait:'各項平均，飛撲冷卻短',act:'4 秒內看到所有人類的位置',weak:'沒有特別突出的地方',warn:'躲起來也會被他感應到'},
  brute:{name:'巨屍王',reach:38,sp:123,bite:5,stag:25,knock:.08,slow:.85,lunge:0,rev:1,scale:1.7,skin:'#7f8a62',eye:'#ffb02e',glow:'220,150,60',cd:10,q:'震地',ic:'quake',trait:'咬人很痛，幾乎打不退，也很難打暈',act:'震倒身邊 3 格的人：半秒不能動，接著變慢 1.5 秒。出招時還能走',weak:'跑得比一般殭屍慢，不能飛撲',warn:'他跑得慢但咬人很痛，別靠近'},
  mother:{name:'屍母',reach:34,sp:141,bite:3,stag:18,knock:.35,slow:.52,lunge:5.5,rev:.5,scale:1.35,skin:'#aab79c',eye:'#ff5a8a',glow:'230,120,170',cd:20,q:'召喚',ic:'rise',trait:'復活手下只要一半時間，8 格內的手下跑得更快',act:'身邊爬出 2 隻殭屍，會自己找人。很脆弱，12 秒後消失，不能復活',weak:'咬人比較輕，召喚的殭屍也很好打',warn:'她會從地下叫出殭屍，冒土的地方別站'},
  toxic:{name:'毒王',reach:28,sp:141,bite:2,stag:18,knock:.35,slow:.55,lunge:8,rev:1,scale:1.4,skin:'#8fbf3a',eye:'#f4ff5a',glow:'170,240,40',cd:12,q:'毒菇',ic:'mush',trait:'咬到或撞到都會中毒 3 秒，每秒扣 1 滴血',act:'往游標的位置種 3 朵毒菇（最遠 4.5 格）。踩到會中毒 4 秒，每秒扣 1 滴血',weak:'飛撲冷卻最長，毒菇看得到，可以繞開',warn:'小心地上的毒菇，急救包可以解毒'},
  shade:{name:'影王',reach:28,sp:140,bite:4,stag:14,knock:.35,slow:.55,lunge:6.5,rev:1,scale:1.3,skin:'#3d3650',eye:'#c58bff',glow:'150,90,230',cd:11,q:'潛行',ic:'veil',trait:'離人 4 格以外很難看見',act:'隱身 3 秒並加速，咬人就現形',weak:'被打到會馬上現形，也比較容易被打暈',warn:'遠遠看不到他，聽到心跳聲就要小心'}};
const zReach=z=>z.king?kOf(z).reach:BITE.reach;
const KTS=Object.keys(KT),kOf=u=>KT[u.kt]||KT.hunter,QUAKE={r:3,wind:.45,walk:.6,stun:.5,slow:2},MUSH={far:4.5,n:3,max:9,grow:.7,life:45,r:15,pois:4,bite:3},VEIL={t:3,sp:1.35,far:4,near:1.6};
/* 殭屍王越多，每一隻越弱：跑得沒那麼快、咬得輕一點、比較容易被打暈，復活手下也比較慢 */
const kStag=u=>Math.round(kOf(u).stag*[1,.56,.4][N_KING-1]),kSp=u=>kOf(u).sp-[0,10,16][N_KING-1],kBite=u=>Math.max(Math.min(2,kOf(u).bite),kOf(u).bite-(N_KING>1?1:0)),kRev=u=>REVIVE_T*kOf(u).rev*[1,2,3][N_KING-1],kSlow=u=>kOf(u).slow*[1,.82,.73][N_KING-1];
/* 開場決定每隻王的種類：玩家選好的照他的，其他的隨機，盡量不重複 */
function giveKinds(K){const used=[];for(const u of K){const p=u.pid&&PL.find(p=>p.id===u.pid);if(p&&KT[p.kt]){u.kt=p.kt;used.push(p.kt)}else u.kt=''}
  for(const u of K)if(!u.kt){const left=KTS.filter(k=>!used.includes(k));u.kt=window.__kt||pick(left.length?left:KTS);used.push(u.kt)}}

const nearestH=(z,far=1e9)=>{let b=null,bd=far;for(const h of G.humans)if(isH(h)&&h.state==='alive'){const d=dist(z,h);if(d<bd){bd=d;b=h}}return b};
/* ---------- 屍母的召喚：用完就消失的殭屍（min），不留屍體、不能復活。位子在揭曉時先排好，叫出來的時候重複用 ---------- */
const MIN={n:2,rise:1,life:12,hp:4,bite:2,smell:16};
function addMinions(k){for(let i=0;i<MIN.n;i++)G.humans.push(mkUnit(G.humans.length,{kind:'z',min:true,name:'召喚的殭屍',state:'gone',by:k.i,x:k.x,y:k.y,hp:MIN.hp,maxHp:MIN.hp,color:'#7d8a78'}))}
const minionsOf=k=>G.humans.filter(u=>u.min&&u.by===k.i);
function summon(k){let n=0;const S=minionsOf(k),A=[];for(let i=0;i<16;i++)A.push(k.aim+(i%2?1:-1)*(.9+(i>>1)*.3));
  for(const u of S){if(u.state!=='gone')continue;let p=null;for(const r of[42,30,20]){for(const a of A){const x=k.x+Math.cos(a)*r,y=k.y+Math.sin(a)*r;if(!collideW(x,y,11)&&clearLine(k.x,k.y,x,y,8)&&!S.some(o=>o!==u&&o.state!=='gone'&&Math.hypot(o.x-x,o.y-y)<24)){p=[x,y];break}}if(p)break}
    if(!p)p=[k.x,k.y];Object.assign(u,{x:p[0],y:p[1],lx:p[0],ly:p[1],state:'rise',t:MIN.rise,hp:MIN.hp,maxHp:MIN.hp,stun:0,slowT:0,rec:0,biW:0,cdT:0,tgt:null,last:null,heard:null,path:[],dir:{x:0,y:0},face:k.aim,aim:k.aim,think:0});u.tp++;n++;fxRing(u.x,u.y,26,'#ff7ab0',MIN.rise,3)}
  return n}
function minionGone(u){u.state='gone';u.t=0;u.dir={x:0,y:0};u.tgt=null;u.stun=u.biW=0;fxP(u.x,u.y+4,{n:18,c:'#6a5a4a',sh:'smoke',add:false,sp:60,life:.8,sz:4,grow:8})}
/* 屍母身邊的手下跑得比較快 */
const nearMother=u=>!u.king&&!u.min&&G.humans.some(k=>k.king&&k.kt==='mother'&&k.state==='alive'&&dist(k,u)<8*T);
/* ---------- 技能（房主計算） ---------- */
const seesMush=(h,m)=>dist(h,m)<uVis(h)*T&&los(h.x,h.y,m.x,m.y);
function kingSkill(z){if(!z.king||z.senseCd>0||z.stun>0||z.qW>0||G.time<GRACE)return;const k=z.kt||'hunter';
  if(k==='mother'&&!minionsOf(z).some(u=>u.state==='gone')){if(!z.ai)ft(z.x,z.y-44,'還沒消失，不能再叫','#aaa');return}
  z.senseCd=kOf(z).cd;
  if(k==='hunter'){G.senseT=SENSE.t;fxRing(z.x,z.y,9*T,'#ff3b55',.9,4);addLog('獵王感應到所有人類的位置！','#ff3b55',1);sfx(null,0,120,420,.5,.07,'sawtooth')}
  else if(k==='brute'){z.qW=QUAKE.wind;z.biW=0;fxRing(z.x,z.y,QUAKE.r*T,'#ffb02e',QUAKE.wind,3);sfx(z,10,60,140,.4,.09,'sawtooth')}
  else if(k==='mother'){summon(z);fxRing(z.x,z.y,2*T,'#ff7ab0',.7,4);sfx(null,0,200,520,.7,.08,'triangle')}
  else if(k==='toxic'){const a=z.aim,d=Math.max(20,Math.min(z.aimD||9e9,cast(z.x,z.y,a,MUSH.far*T,opaque,new Set())-14)),x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;for(let i=0;i<MUSH.n;i++){const q=a+Math.PI/2+i*Math.PI*2/MUSH.n,r=[24,-24,14,-14,0].find(r=>!collideW(x+Math.cos(q)*r,y+Math.sin(q)*r,7)&&!G.mush.some(m=>m.age===0&&Math.hypot(m.x-x-Math.cos(q)*r,m.y-y-Math.sin(q)*r)<16))??null;if(r===null)continue;const mx=x+Math.cos(q)*r,my=y+Math.sin(q)*r;G.mush.push({x:mx,y:my,age:0,by:z.i});fxP(mx,my,{n:6,c:'#c58bff',sp:50,up:40,life:.6,sz:2.2})}
    if(G.mush.length>MUSH.max)G.mush.splice(0,G.mush.length-MUSH.max);fxP(z.x,z.y-6,{n:10,c:'#d9b8ff',sh:'smoke',add:false,a,spread:.4,sp:260,life:.4,sz:3,grow:6});sfx(z,12,420,160,.3,.06,'triangle')}
  else{z.hid=VEIL.t;z.rvl=0;fxP(z.x,z.y,{n:18,c:'#4a3a70',sh:'smoke',add:false,sp:70,life:.8,sz:5,grow:10});sfx(z,8,500,160,.35,.05,'triangle')}}
function quake(z){fxRing(z.x,z.y,QUAKE.r*T,'#ffd08a',.4,6);fxP(z.x,z.y+8,{n:26,c:'#8a7560',sh:'smoke',add:false,sp:230,life:.6,sz:4,grow:8});shakeFor(.8,...G.humans.filter(u=>dist(u,z)<6*T));sfx(null,0,90,35,.5,.12,'square');
  for(const h of G.humans)if(h.kind==='h'&&h.state==='alive'&&dist(h,z)<QUAKE.r*T&&los(z.x,z.y,h.x,h.y)){h.slowH=QUAKE.slow;h.useT=0;h.working=false;if(h.inv<=0)h.stun=Math.max(h.stun,QUAKE.stun);ft(h.x,h.y-30,'震倒！','#ffd08a')}}
/* 毒：中毒的人每秒扣 1 滴，時間到或用急救包才停。踩到毒菇會用掉那一朵，再踩到會重新計時，不會疊加 */
/* 重新中毒只延長時間，不打亂每秒扣血的節奏，不然連續咬會讓毒一直不發作 */
const envenom=(h,t)=>{h.pois=Math.max(h.pois,h.pois>0?t-Math.ceil(h.pois)+h.pois:t)};
function poison(dt){for(const m of G.mush)m.age+=dt;
  for(const h of G.humans){if(h.kind!=='h'||h.state!=='alive')continue;
    for(const m of G.mush)if(m.age>MUSH.grow&&!m.gone&&Math.hypot(m.x-h.x,m.y-h.y)<MUSH.r){m.gone=true;const first=!(h.pois>0);envenom(h,MUSH.pois);h.poisBy=m.by;fxP(m.x,m.y-4,{n:16,c:'#c58bff',sh:'smoke',add:false,sp:60,life:.9,sz:4,grow:9});ft(h.x,h.y-40,'中毒！','#b6ff3a');sfx(h,7,300,110,.25,.06,'triangle');if(first)addLog('你踩到毒菇：每秒扣 1 滴血，用急救包可以解毒','#b6ff3a',1,h)}
    if(h.pois>0){const a=Math.ceil(h.pois-1e-6);h.pois=Math.max(0,h.pois-dt);if(Math.ceil(h.pois-1e-6)<a)wound(h,1)}}
  G.mush=G.mush.filter(m=>!m.gone&&m.age<MUSH.life)}
function wound(h,d){h.hp-=d;h.hurtFx=.15;ft(h.x,h.y-28,'-'+d,'#b6ff3a');fxP(h.x,h.y-6,{n:6,c:'#b6ff3a',sp:50,up:40,life:.6,sz:2.4});if(!h.ai)shakeFor(.2,h);downH(h,G.humans[h.poisBy]||G.humans.find(u=>u.king))}

/* 影王在人類眼裡有多明顯：1 看得清楚、0 完全看不到 */
function clearness(z,v){if(!v||!isH(v))return z.hid>0?.55:1;if(z.kt!=='shade'||z.state!=='alive'||z.stun>0||z.rvl>0)return 1;const d=dist(z,v)/T;if(z.hid>0)return d<VEIL.near?.35:.05;return d<VEIL.far-1?1:d<VEIL.far?.15+.85*(VEIL.far-d):.15}
const spotted=(h,z)=>clearness(z,h)>.2;

/* ---------- 電腦什麼時候放技能 ---------- */
function kingThink(z,h,vis){if(z.senseCd>0||z.stun>0||G.time<GRACE+3)return;const k=z.kt,d=h?dist(z,h)/T:99;
  if(k==='brute'){if(h&&d<QUAKE.r-.5&&los(z.x,z.y,h.x,h.y))kingSkill(z)}
  else if(k==='mother'){if((h?d<9:!z.heard&&!z.last)&&minionsOf(z).every(u=>u.state==='gone'))kingSkill(z)}
  else if(k==='toxic'){if(h&&d>1.4&&d<MUSH.far+1&&los(z.x,z.y,h.x,h.y)){/* 種在他要跑過去的地方 */const v=h.dir||{x:0,y:0},l=Math.hypot(v.x,v.y)||1,x=h.x+v.x/l*1.9*T,y=h.y+v.y/l*1.9*T;z.aim=Math.atan2(y-z.y,x-z.x);z.aimD=Math.hypot(x-z.x,y-z.y);kingSkill(z)}
    else if(!h&&G.mush.length<MUSH.max-2){const x=tile(z.x),y=tile(z.y),door=opaque(x-1,y)&&opaque(x+1,y)||opaque(x,y-1)&&opaque(x,y+1);if((door||G.tasks.some(t=>!t.done&&dist(t,z)<2.5*T))&&!G.mush.some(m=>dist(m,z)<4*T)){z.aimD=10;kingSkill(z)}}}
  else if(k==='shade'){if(h&&d>2.5&&d<8)kingSkill(z)}
  else if(!vis.length)kingSkill(z)}
