/* ========== 殭屍王的種類 ==========
   reach 手多長（從身體邊緣算，32 是 1 格）、sp 速度、bite 咬多痛、stag 累積多少傷害會暈、knock 被打退多少（1 正常）、slow 被打時剩多少速度、lunge 飛撲冷卻（0 不能飛撲）、
   rev 復活手下的時間倍數、scale 體型、skin/eye/glow 顏色、cd 技能冷卻、q 技能名稱、ic 圖示 */
const KT={
  hunter:{name:'獵王',reach:30,sp:140,bite:4,stag:18,knock:.35,slow:.55,lunge:6,rev:1,scale:1.35,skin:'#6f8f4a',eye:'#ff4632',glow:'150,220,70',cd:18,q:'感應人類',ic:'sense',trait:'各項平均，飛撲冷卻短',act:'4 秒內看到所有人類的位置',weak:'沒有特別突出的地方',warn:'躲起來也會被他感應到'},
  brute:{name:'巨屍王',reach:38,sp:123,bite:5,stag:25,knock:.08,slow:.85,lunge:0,rev:1,scale:1.7,skin:'#7f8a62',eye:'#ffb02e',glow:'220,150,60',cd:10,q:'震地',ic:'quake',trait:'咬人很痛，幾乎打不退，也很難打暈',act:'震倒身邊 3 格的人：半秒不能動，接著變慢 1.5 秒。出招時還能走',weak:'跑得比一般殭屍慢，不能飛撲',warn:'他跑得慢但咬人很痛，別靠近'},
  mother:{name:'屍母',reach:34,sp:141,bite:3,stag:18,knock:.35,slow:.52,lunge:5.5,rev:.5,scale:1.35,skin:'#aab79c',eye:'#ff5a8a',glow:'230,120,170',cd:20,q:'召喚',ic:'rise',trait:'復活手下只要一半時間，8 格內的手下跑得更快',act:'身邊爬出 2 隻殭屍，會自己找人。很脆弱，12 秒後消失，不能復活',weak:'咬人比較輕，召喚的殭屍也很好打',warn:'她會從地下叫出殭屍，冒土的地方別站'},
  toxic:{name:'毒王',reach:28,sp:141,bite:2,stag:18,knock:.35,slow:.55,lunge:8,rev:1,scale:1.4,skin:'#8fbf3a',eye:'#f4ff5a',glow:'170,240,40',cd:12,q:'毒菇',ic:'mush',trait:'咬到或撞到都會中毒 3 秒，每秒扣 1 滴血',act:'往游標的位置種 3 朵毒菇（最遠 4.5 格）。踩到會中毒 4 秒，每秒扣 1 滴血',weak:'飛撲冷卻最長，毒菇看得到，可以繞開',warn:'小心地上的毒菇，急救包可以解毒'},
  shade:{name:'影王',reach:28,sp:140,bite:4,stag:14,knock:.35,slow:.55,lunge:6.5,rev:1,scale:1.3,skin:'#3d3650',eye:'#c58bff',glow:'150,90,230',cd:11,q:'潛行',ic:'veil',trait:'離人 4 格以外很難看見',act:'隱身 3 秒並加速，咬人就現形',weak:'被打到會馬上現形，也比較容易被打暈',warn:'遠遠看不到他，聽到心跳聲就要小心'},
  hook:{name:'鉤王',reach:32,sp:134,bite:5,stag:23,knock:.2,slow:.65,lunge:0,rev:1,scale:1.5,skin:'#8d7466',eye:'#ff9a4a',glow:'255,140,80',cd:8,q:'鎖鏈鉤',ic:'hook',trait:'咬人很痛，比較不怕被打退',act:'朝前方甩出鉤子（6 格），把鉤到的人拉到身邊並短暫變慢。出手前會停頓一下',weak:'跑得比較慢，不能飛撲，鉤子會被牆擋住',warn:'別跟他站在一直線上，躲到牆或櫃子後面'},
  web:{name:'蛛王',reach:30,sp:141,bite:4,stag:17,knock:.35,slow:.6,lunge:6,rev:1,scale:1.35,skin:'#7a6a8c',eye:'#ff4a6a',glow:'210,90,150',cd:5,q:'結網',ic:'web',trait:'有人踩到網，他馬上知道位置',act:'在腳下放蛛網（最多 5 張）。踩到的人變慢 4 秒、位置曝光，那張網就消失',weak:'比較容易被打暈，網子走近就看得到',warn:'門口和任務旁的地上可能有蛛網，看清楚再走'}};
const HKING={wind:.4,slow:1.2},WKING={max:5,slow:4};
const zReach=z=>z.king?kOf(z).reach:BITE.reach;
const KTS=Object.keys(KT),kOf=u=>KT[u.kt]||KT.hunter,QUAKE={r:3,wind:.45,walk:.6,stun:.5,slow:2},VEIL={t:3,sp:1.35,far:4,near:1.6};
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
function summon(k){let n=0;const S=minionsOf(k);
  for(const u of S){if(u.state!=='gone')continue;const p=digSpot(k,S.filter(o=>o!==u&&o.state!=='gone'));Object.assign(u,{x:p[0],y:p[1],lx:p[0],ly:p[1],state:'rise',t:MIN.rise,hp:MIN.hp,maxHp:MIN.hp,stun:0,slowT:0,rec:0,biW:0,cdT:0,tgt:null,last:null,heard:null,path:[],dir:{x:0,y:0},face:k.aim,aim:k.aim,think:0});u.tp++;n++;fxRing(u.x,u.y,26,'#ff7ab0',MIN.rise,3)}
  return n}
function minionGone(u){u.state='gone';u.t=0;u.dir={x:0,y:0};u.tgt=null;u.stun=u.biW=0;dirtPuff(u)}
/* 屍母身邊的手下跑得比較快 */
const nearMother=u=>!u.king&&!u.min&&G.humans.some(k=>k.king&&k.kt==='mother'&&k.state==='alive'&&dist(k,u)<8*T);
/* ---------- 技能（房主計算） ---------- */
const seesMush=(h,m)=>dist(h,m)<uVis(h)*T&&los(h.x,h.y,m.x,m.y);
function kingSkill(z){if(!z.king||z.senseCd>0||z.stun>0||z.qW>0||G.time<GRACE)return;const k=z.kt||'hunter';
  if(k==='mother'&&!minionsOf(z).some(u=>u.state==='gone')){if(!z.ai)ft(z.x,z.y-44,'還沒消失，不能再叫','#aaa');return}
  if(k==='web'&&!layWeb(z,WKING.max))return;
  z.senseCd=kOf(z).cd;
  if(k==='hunter'){G.senseT=SENSE.t;fxRing(z.x,z.y,9*T,'#ff3b55',.9,4);addLog('獵王感應到所有人類的位置！','#ff3b55',1);sfx(null,0,120,420,.5,.07,'sawtooth')}
  else if(k==='brute'){z.qW=QUAKE.wind;z.biW=0;fxRing(z.x,z.y,QUAKE.r*T,'#ffb02e',QUAKE.wind,3);sfx(z,10,60,140,.4,.09,'sawtooth')}
  else if(k==='hook'){z.qW=HKING.wind;z.biW=0;sfx(z,10,90,150,.3,.06,'sawtooth')}
  else if(k==='web');
  else if(k==='mother'){summon(z);fxRing(z.x,z.y,2*T,'#ff7ab0',.7,4);sfx(null,0,200,520,.7,.08,'triangle')}
  else if(k==='toxic')plantMush(z,z.i);
  else{z.hid=VEIL.t;z.rvl=0;fxP(z.x,z.y,{n:18,c:'#4a3a70',sh:'smoke',add:false,sp:70,life:.8,sz:5,grow:10});sfx(z,8,500,160,.35,.05,'triangle')}}
/* 蓄力結束：巨屍王震地、鉤王甩鉤 */
const windDone=z=>z.kt==='hook'?throwHook(z,z.aim):quake(z);
/* 鉤子和蛛網碰到人類之後 */
function movesStep(dt){const prey=()=>G.humans.filter(h=>h.kind==='h');
  if(G.hooks.length)hookStep(dt,prey,(k,h)=>h.state==='alive'&&!(h.inv>0)&&spots(k.owner,h).some(([x,y])=>Math.hypot(x-k.x,y-k.y)<h.r+HOOK.r),(k,h)=>{reel(h,k.owner);h.slowH=Math.max(h.slowH,HKING.slow);h.useT=0;h.working=false;if(!h.ai||!k.owner.ai)addLog(`${h.name} 被鎖鏈鉤拉了過去！`,'#ff8c5a',1)});
  if(G.traps.length)webTouch(dt,prey,h=>h.state==='alive',(w,h)=>{h.slowH=Math.max(h.slowH,WKING.slow);h.useT=0;h.webT=WKING.slow;h.webP=0;h.working=false;if(!h.ai)addLog('你踩到蛛網：變慢，而且殭屍王知道你在哪裡','#ff9ab0',1,h);for(const z of G.humans)if(z.king&&z.ai&&!z.tgt&&(z===w.owner||dist(z,h)<14*T))z.heard={x:h.x,y:h.y,t:G.time}});
  for(const h of G.humans)if(h.webT>0){h.webT-=dt;h.webP-=dt;if(h.webP<=0&&isH(h)&&h.state==='alive'){h.webP=.5;G.pings.push({x:h.x,y:h.y,age:0,big:1})}}}
function quake(z){fxRing(z.x,z.y,QUAKE.r*T,'#ffd08a',.4,6);fxP(z.x,z.y+8,{n:26,c:'#8a7560',sh:'smoke',add:false,sp:230,life:.6,sz:4,grow:8});shakeFor(.8,...G.humans.filter(u=>dist(u,z)<6*T));sfx(null,0,90,35,.5,.12,'square');
  for(const h of G.humans)if(h.kind==='h'&&h.state==='alive'&&dist(h,z)<QUAKE.r*T&&los(z.x,z.y,h.x,h.y)){h.slowH=QUAKE.slow;h.useT=0;h.working=false;if(h.inv<=0)h.stun=Math.max(h.stun,QUAKE.stun);ft(h.x,h.y-30,'震倒！','#ffd08a')}}
/* 毒：中毒的人每秒扣 1 滴，時間到或用急救包才停。踩到毒菇會用掉那一朵，再踩到會重新計時，不會疊加 */
function poison(dt){mushStep(dt,()=>G.humans.filter(h=>h.kind==='h'),()=>true,(m,h)=>{envenom(h,MUSH.pois);h.poisBy=m.by},wound)}
function wound(h){h.hp--;h.hurtFx=.15;downH(h,G.humans[h.poisBy]||G.humans.find(u=>u.king))}

/* 影王在人類眼裡有多明顯：1 看得清楚、0 完全看不到 */
function clearness(z,v){if(!v||!isH(v))return z.hid>0?.55:1;if(z.kt!=='shade'||z.state!=='alive'||z.stun>0||z.rvl>0)return 1;const d=dist(z,v)/T;if(z.hid>0)return d<VEIL.near?.35:.05;return d<VEIL.far-1?1:d<VEIL.far?.15+.85*(VEIL.far-d):.15}
const spotted=(h,z)=>clearness(z,h)>.2;

/* ---------- 電腦什麼時候放技能 ---------- */
function kingThink(z,h,vis){if(z.senseCd>0||z.stun>0||G.time<GRACE+3)return;const k=z.kt,d=h?dist(z,h)/T:99;
  if(k==='brute'){if(h&&d<QUAKE.r-.5&&los(z.x,z.y,h.x,h.y))kingSkill(z)}
  else if(k==='mother'){if((h?d<9:!z.heard&&!z.last)&&minionsOf(z).every(u=>u.state==='gone'))kingSkill(z)}
  else if(k==='toxic'){if(h&&d>1.4&&d<MUSH.far+1&&los(z.x,z.y,h.x,h.y)){mushAhead(z,h);kingSkill(z)}
    else if(!h&&G.mush.length<MUSH.max-2&&mushSpot(z)){z.aimD=10;kingSkill(z)}}
  else if(k==='hook'){if(h&&d>1.6&&d<HOOK_R*.92&&h.inv<=0&&clearLine(z.x,z.y,h.x,h.y,5))kingSkill(z)}
  else if(k==='web'){if((G.traps.filter(w=>w.owner===z).length<WKING.max||Math.random()<.1)&&(webSpot(z)||h&&d>2&&d<5&&!webNear(z,2.5)))kingSkill(z)}
  else if(k==='shade'){if(h&&d>2.5&&d<8)kingSkill(z)}
  else if(!vis.length)kingSkill(z)}
