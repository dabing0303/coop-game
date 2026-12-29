/* ========== 殭屍王的種類 ==========
   reach 手多長（從身體邊緣算，32 是 1 格）、sp 速度、bite 咬多痛、stag 累積多少傷害會暈、knock 被打退多少（1 正常）、slow 被打時剩多少速度、lunge 飛撲冷卻（0 不能飛撲）、
   rev 復活手下的時間倍數、scale 體型、skin/eye/glow 顏色、cd 技能冷卻、q 技能名稱、ic 圖示 */
const KT={
  hunter:{name:'獵王',reach:30,sp:140,bite:4,stag:18,knock:.35,slow:.55,lunge:6,rev:1,scale:1.35,skin:'#6f8f4a',eye:'#ff4632',glow:'150,220,70',cd:18,q:'感應人類',ic:'sense',trait:'各項平均，飛撲冷卻短',act:'4 秒內看到所有人類的位置',weak:'沒有特別突出的地方',warn:'躲起來也會被他感應到'},
  brute:{name:'巨屍王',reach:38,sp:123,bite:5,stag:30,knock:.08,slow:.85,lunge:0,rev:1,scale:1.7,skin:'#7f8a62',eye:'#ffb02e',glow:'220,150,60',cd:10,q:'震地',ic:'quake',trait:'咬人很痛，幾乎打不退，也很難打暈',act:'震開身邊 3 格的人，並讓他們變慢 2 秒',weak:'跑得比一般殭屍慢，不能飛撲',warn:'他跑得慢但咬人很痛，別靠近'},
  mother:{name:'屍母',reach:34,sp:141,bite:3,stag:18,knock:.35,slow:.52,lunge:5.5,rev:.5,scale:1.35,skin:'#aab79c',eye:'#ff5a8a',glow:'230,120,170',cd:12,q:'群起',ic:'rise',trait:'復活手下只要一半時間，8 格內的手下跑得更快',act:'8 格內的屍體全部站起來',weak:'咬人比較輕，沒有手下時很弱',warn:'打倒的殭屍會一起站起來，先把她打暈'},
  toxic:{name:'毒王',reach:28,sp:141,bite:3,stag:18,knock:.35,slow:.55,lunge:8,rev:1,scale:1.4,skin:'#8fbf3a',eye:'#f4ff5a',glow:'170,240,40',cd:10,q:'毒霧',ic:'gas',trait:'咬到會中毒，再扣 3 滴血',act:'往游標方向吐毒霧，留 6 秒，人在裡面會扣血、看不遠',weak:'飛撲冷卻最長，毒霧看得到也躲得掉',warn:'別待在毒霧裡，急救包可以解毒'},
  shade:{name:'影王',reach:28,sp:140,bite:4,stag:14,knock:.35,slow:.55,lunge:6.5,rev:1,scale:1.3,skin:'#3d3650',eye:'#c58bff',glow:'150,90,230',cd:11,q:'潛行',ic:'veil',trait:'離人 4 格以外很難看見',act:'隱身 3 秒並加速，咬人就現形',weak:'被打到會馬上現形，也比較容易被打暈',warn:'遠遠看不到他，聽到心跳聲就要小心'}};
const zReach=z=>z.king?kOf(z).reach:BITE.reach;
const KTS=Object.keys(KT),kOf=u=>KT[u.kt]||KT.hunter,QUAKE={r:3,wind:.45,slow:2,push:46},GAS={r:1.9,t:6,far:4.5,every:1.15},VEIL={t:3,sp:1.35,far:4,near:1.6};
/* 殭屍王越多，每一隻越弱：跑得沒那麼快、咬得輕一點、比較容易被打暈，復活手下也比較慢 */
const kStag=u=>Math.round(kOf(u).stag*[1,.56,.4][N_KING-1]),kSp=u=>kOf(u).sp-[0,10,16][N_KING-1],kBite=u=>Math.max(2,kOf(u).bite-(N_KING>1?1:0)),kRev=u=>REVIVE_T*kOf(u).rev*[1,2,3][N_KING-1],kSlow=u=>kOf(u).slow*[1,.82,.73][N_KING-1];
/* 開場決定每隻王的種類：玩家選好的照他的，其他的隨機，盡量不重複 */
function giveKinds(K){const used=[];for(const u of K){const p=u.pid&&PL.find(p=>p.id===u.pid);if(p&&KT[p.kt]){u.kt=p.kt;used.push(p.kt)}else u.kt=''}
  for(const u of K)if(!u.kt){const left=KTS.filter(k=>!used.includes(k));u.kt=window.__kt||pick(left.length?left:KTS);used.push(u.kt)}}

/* 屍母身邊的手下跑得比較快 */
const nearMother=u=>!u.king&&G.humans.some(k=>k.king&&k.kt==='mother'&&k.state==='alive'&&dist(k,u)<8*T);
/* ---------- 技能（房主計算） ---------- */
const inGas=u=>!!G.gas&&G.gas.some(g=>Math.hypot(g.x-u.x,g.y-u.y)<GAS.r*T&&los(g.x,g.y,u.x,u.y));
function kingSkill(z){if(!z.king||z.senseCd>0||z.stun>0||z.qW>0||G.time<GRACE)return;const k=z.kt||'hunter';
  if(k==='mother'&&!G.humans.some(c=>c.state==='corpse'&&dist(c,z)<8*T)){if(!z.ai)ft(z.x,z.y-44,'附近沒有屍體','#aaa');return}
  z.senseCd=kOf(z).cd;
  if(k==='hunter'){G.senseT=SENSE.t;fxRing(z.x,z.y,9*T,'#ff3b55',.9,4);addLog('獵王感應到所有人類的位置！','#ff3b55',1);sfx(null,0,120,420,.5,.07,'sawtooth')}
  else if(k==='brute'){z.qW=QUAKE.wind;z.biW=0;fxRing(z.x,z.y,QUAKE.r*T,'#ffb02e',QUAKE.wind,3);sfx(z,10,60,140,.4,.09,'sawtooth')}
  else if(k==='mother'){let n=0;for(const c of G.humans)if(c.state==='corpse'&&dist(c,z)<8*T){rise(c);n++}fxRing(z.x,z.y,8*T,'#ff7ab0',.9,4);addLog(`屍母讓 ${n} 隻殭屍站起來了！`,'#ff9cc4',1);sfx(null,0,200,520,.7,.08,'triangle')}
  else if(k==='toxic'){const a=z.aim,d=Math.max(20,cast(z.x,z.y,a,GAS.far*T,opaque,new Set())-14),x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;G.gas.push({x,y,t:GAS.t,by:z.i});fxP(z.x,z.y-6,{n:16,c:'#b6ff3a',sh:'smoke',add:false,a,spread:.5,sp:260,life:.5,sz:4,grow:8});sfx(z,12,420,120,.35,.07,'sawtooth')}
  else{z.hid=VEIL.t;z.rvl=0;fxP(z.x,z.y,{n:18,c:'#4a3a70',sh:'smoke',add:false,sp:70,life:.8,sz:5,grow:10});sfx(z,8,500,160,.35,.05,'triangle')}}
function quake(z){fxRing(z.x,z.y,QUAKE.r*T,'#ffd08a',.4,6);fxP(z.x,z.y+8,{n:26,c:'#8a7560',sh:'smoke',add:false,sp:230,life:.6,sz:4,grow:8});shakeFor(.8,...G.humans.filter(u=>dist(u,z)<6*T));sfx(null,0,90,35,.5,.12,'square');
  for(const h of G.humans)if(h.kind==='h'&&h.state==='alive'&&dist(h,z)<QUAKE.r*T&&los(z.x,z.y,h.x,h.y)){h.slowH=QUAKE.slow;h.useT=0;h.working=false;const a=Math.atan2(h.y-z.y,h.x-z.x);shove(h,a,QUAKE.push);h.tp++;ft(h.x,h.y-30,'震開！','#ffd08a')}}
/* 毒：從進入毒霧或被毒王咬到開始，每隔一段時間扣 1 滴 */
function poison(dt){for(const g of G.gas)g.t-=dt;G.gas=G.gas.filter(g=>g.t>0);
  for(const h of G.humans){if(h.kind!=='h'||h.state!=='alive')continue;const g=G.gas.length&&inGas(h)?G.gas.find(g=>Math.hypot(g.x-h.x,g.y-h.y)<GAS.r*T):null;
    if(g){h.poisBy=g.by;h.gasT=(h.gasT||0)+dt;if(h.gasT>=GAS.every){h.gasT=0;wound(h,1)}}else h.gasT=Math.max(0,(h.gasT||0)-dt*.5);
    if(h.pois>0&&h.state==='alive'){const a=Math.ceil(h.pois/1.8);h.pois=Math.max(0,h.pois-dt);if(Math.ceil(h.pois/1.8)<a)wound(h,1)}}}
function wound(h,d){h.hp-=d;h.hurtFx=.15;ft(h.x,h.y-28,'-'+d,'#b6ff3a');fxP(h.x,h.y-6,{n:6,c:'#b6ff3a',sp:50,up:40,life:.6,sz:2.4});if(!h.ai)shakeFor(.2,h);downH(h,G.humans[h.poisBy]||G.humans.find(u=>u.king))}

/* 影王在人類眼裡有多明顯：1 看得清楚、0 完全看不到 */
function clearness(z,v){if(!v||!isH(v))return z.hid>0?.55:1;if(z.kt!=='shade'||z.state!=='alive'||z.stun>0||z.rvl>0)return 1;const d=dist(z,v)/T;if(z.hid>0)return d<VEIL.near?.35:.05;return d<VEIL.far-1?1:d<VEIL.far?.15+.85*(VEIL.far-d):.15}
const spotted=(h,z)=>clearness(z,h)>.2;

/* ---------- 電腦什麼時候放技能 ---------- */
function kingThink(z,h,vis){if(z.senseCd>0||z.stun>0||G.time<GRACE+3)return;const k=z.kt,d=h?dist(z,h)/T:99;
  if(k==='brute'){if(h&&d<QUAKE.r-.5&&los(z.x,z.y,h.x,h.y))kingSkill(z)}
  else if(k==='mother'){const n=G.humans.filter(c=>c.state==='corpse'&&dist(c,z)<8*T).length;if(n>1||n&&h&&d<6)kingSkill(z)}
  else if(k==='toxic'){if(h&&d>1.2&&d<GAS.far+.5&&los(z.x,z.y,h.x,h.y)){z.aim=Math.atan2(h.y-z.y,h.x-z.x);kingSkill(z)}}
  else if(k==='shade'){if(h&&d>2.5&&d<8)kingSkill(z)}
  else if(!vis.length)kingSkill(z)}
