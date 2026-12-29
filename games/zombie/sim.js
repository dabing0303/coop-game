/* ========== 殭屍逃脫：規則 ==========
   所有角色都放在 G.humans（人類 kind 'h'、殭屍 kind 'z'），G.ghosts 永遠是空的，這樣連線與畫圖的共用程式可以直接沿用。
   state：alive 活著、turning 剛被咬死正在變、corpse 殭屍屍體、gone 出局、escaped 逃出去 */
const HV=5.6,ZV=8.5,H_SP=112,Z_SP=134,H_HP=10,Z_HP=8,TURN_T=3,REVIVE_T=1.4,REVIVE_R=46,PICK_R=20;
const BITE={dmg:3,reach:15,arc:1.15,cd:.75,wind:.15,windAI:.22};
const LUNGE={cd:6,t:.32,mul:3,windAI:.38},SENSE={t:4};
const WPN={
  fist:{name:'空手',dmg:1,cd:.5,reach:20,knock:12,melee:1},
  knife:{name:'匕首',dmg:4,cd:.42,reach:27,knock:6,melee:1,w:4,c:'#dfe6ee'},
  bat:{name:'球棒',dmg:2,cd:.7,reach:30,knock:46,stun:.6,melee:1,w:3,c:'#d9a066'},
  pistol:{name:'手槍',dmg:3,cd:.34,range:9,ammo:10,max:40,knock:7,noise:12,spread:.03,box:8,w:4,c:'#9fc4e8'},
  shotgun:{name:'霰彈槍',dmg:2,pel:6,cd:.95,range:5.5,ammo:5,max:20,knock:9,noise:15,spread:.2,box:4,w:2,c:'#ffb36b'},
  rifle:{name:'步槍',dmg:2,cd:.13,range:11,ammo:24,max:96,knock:4,noise:14,spread:.055,auto:1,box:18,w:1.5,c:'#b6e08a'},
  med:{name:'急救包',heal:5,use:1,w:4,c:'#5dff9a'},
  ammo:{name:'彈藥盒',w:5,c:'#ffe08c'}};
const WK=Object.keys(WPN),LOOT=WK.filter(k=>WPN[k].w),isGun=k=>!!(k&&WPN[k].range);
const isH=u=>u.kind==='h',held=u=>u.sl[u.sel],armed=u=>u.sl.some(s=>s&&isGun(s.k)&&s.a>0);
const living=k=>G.humans.filter(u=>u.kind===k&&u.state==='alive');
const uVis=u=>isH(u)?HV*(G.gas&&G.gas.length&&inGas(u)?.55:1):ZV+(u.king?1:0)+.2*G.gB;
const uSp=u=>{if(u.state!=='alive'||u.stun>0||G.time<(isH(u)?WAKE:GRACE))return 0;
  if(isH(u))return H_SP*(1+.015*G.hB)*(u.adr>0?1.35:1)*(u.slowH>0?.55:1)*(u.useT>0?.5:1)*(u.cdT>0&&isGun((held(u)||{}).k)?.82:1);
  return(u.king?kSp(u):Z_SP*(nearMother(u)?1.16:1))*(u.hid>0?VEIL.sp:1)*(u.qW>0?.1:1)*(1+.015*G.gB)*(G.time>TIME_LIMIT-60?1.08:1)*(u.slowT>0?u.king?kSlow(u):.55:1)*(u.rec>0?.45:1)*(u.biW>0?u.king?1.1:u.ai?.6:.9:1)*(u.lungeW>0?.35:1)*(u.lungeT>0?LUNGE.mul:1)*(u.ai&&G.time<u.noteT?.6:1)};
const spdDir=u=>u.lungeT>0?{x:Math.cos(u.lungeA),y:Math.sin(u.lungeA)}:u.dir;

function bodyHit(e,x,y){const test=b=>{const R=e.r+b.r-(e.kind===b.kind?5:0),dn=Math.hypot(x-b.x,y-b.y);return dn<R&&dn<Math.hypot(e.x-b.x,e.y-b.y)};
  for(const b of G.humans)if(b!==e&&b.state==='alive'&&test(b))return true;return false}

/* ---------- 開局 ---------- */
function mkUnit(i,o){return{kind:'h',i,king:false,cls:'archer',name:'路人',pid:null,rem:false,tp:0,color:COLORS[i],x:0,y:0,r:10,hp:H_HP,maxHp:H_HP,state:'alive',ai:true,sl:[null,null,null,null],sel:0,
  dir:{x:0,y:0},face:Math.PI/2,aim:Math.PI/2,t:0,rv:0,cdT:0,swT:0,sw:0,useT:0,inv:0,adr:0,stun:0,slowT:0,rec:0,biW:0,lungeT:0,lungeA:0,lungeW:0,lungeCd:2,senseCd:4,hurtFx:0,stag:0,kt:'',pois:0,slowH:0,hid:0,rvl:0,qW:0,kills:0,bites:0,
  path:[],think:Math.random()*.2,lx:0,ly:0,stuckT:0,nudgeT:0,working:false,noteT:0,sawT:-9,noPick:0,...o}}
/* 候選名單＝房主指定的＋自願的；'ai' 代表指定由 AI 當 */
const pool=()=>[...(KINGS.includes('ai')?['ai']:[]),...PL.filter(p=>p.want||KINGS.includes(p.id)).map(p=>p.id)];
/* 候選人比名額多就抽籤；不夠的名額，有選 AI 就由 AI 補，沒選就從其他人（含 AI）隨機抽 */
function pickKings(E){const c=pool(),ai=()=>pick(E.filter(u=>u.ai&&!out.includes(u))),out=[];
  for(const id of shuffle(c.slice()).slice(0,N_KING))out.push(id==='ai'?ai():E.find(u=>u.pid===id)||ai());
  while(out.length<N_KING)out.push(c.includes('ai')?ai():pick([...E.filter(u=>u.pid&&!out.includes(u)),null])||ai());return out}
function startMatch(players,diff){
  const conf=okConf(CONF);applyConf(conf);const {tasks,exitCands}=genMap();
  conf.need=NEED=Math.min(NEED,tasks.reduce((a,t)=>a+(t.big?2:1),0));renderMap();
  players=players.slice(0,N_HUMAN);const aiN=['小明',...NAMES.slice(1)].filter(n=>!players.some(p=>p.name===n));
  /* 開場全部都是人類，隨機散在整張地圖，彼此盡量隔開 */
  const sd=bfs(tIdx(rooms[0].spawns[0].x,rooms[0].spawns[0].y)),cells=[],E=[],cl=shuffle(CLS_KEYS.concat(CLS_KEYS)),order=shuffle(players.concat(Array(N_HUMAN-players.length).fill(null)));let ci=0;
  for(let i=0;i<W*H;i++)if(sd[i]>=0&&!collideW((i%W)*T+T/2,((i/W)|0)*T+T/2,11)&&!tasks.some(t=>Math.hypot(t.x-(i%W)*T-16,t.y-((i/W)|0)*T-16)<44))cells.push(i);
  for(let i=0;i<N_HUMAN;i++){const p=order[i];let x=0,y=0;for(let n=0;n<200;n++){const c=pick(cells);x=(c%W)*T+T/2;y=((c/W)|0)*T+T/2;const gap=(9-n*.045)*T;if(!E.some(u=>Math.hypot(u.x-x,u.y-y)<gap))break}
    E.push(mkUnit(i,{cls:p?p.cls:cl[i%cl.length],name:p?p.name:aiN[ci++%aiN.length],pid:p?p.id:null,ai:!p,rem:!!p&&p.id!==ME,x,y,lx:x,ly:y,hp:H_HP+DIFF0(diff).h,maxHp:H_HP+DIFF0(diff).h}))}
  const kingU=pickKings(E);giveKinds(kingU);
  const mine=E.find(e=>e.pid===ME)||E[0],df=okDiff(diff);
  G={gas:[],role:mine.kind,cls:mine.cls,humans:E,ghosts:[],tasks,items:[],exitCands,done:0,exitOpen:false,exits:null,time:0,parts:[],shake:0,pings:[],fts:[],tr:[],senseT:0,escaped:0,over:false,running:true,ff:false,player:mine,spectate:false,pulse:0,hb:0,catchFx:0,lootT:12,cells,kingU,hide:pool().length>0,
    hB:df.h,gB:df.g,diff:df.h||df.g?diffText(df):'',players,solo:players.length===1,conf};
  // 每種武器先保底放幾件，其餘照機率
  const first=['knife','knife','bat','pistol','pistol','shotgun','rifle','med','ammo','ammo'];for(let i=0;i<N_LOOT;i++)spawnLoot(i<first.length?first[i]:null);
  beginView();if(!G.solo)netAll(goMsg())}
const DIFF0=d=>okDiff(d);
function rollLoot(){let s=Math.random()*LOOT.reduce((a,k)=>a+WPN[k].w,0);for(const k of LOOT){s-=WPN[k].w;if(s<=0)return k}return'ammo'}
function spawnLoot(k){k=k||rollLoot();for(let n=0;n<40;n++){const c=pick(G.cells),x=(c%W)*T+T/2,y=((c/W)|0)*T+T/2;if(G.items.some(i=>Math.hypot(i.x-x,i.y-y)<3*T)||G.humans.some(u=>u.state==='alive'&&Math.hypot(u.x-x,u.y-y)<(G.time?5:2)*T))continue;G.items.push({k,a:WPN[k].ammo||0,x,y});return}}

/* ---------- 物品 ---------- */
function dropSlot(u,i,far){const s=u.sl[i];if(!s)return;u.sl[i]=null;const a=far?Math.random()*6.28:u.face,d=far?14:20;let x=u.x+Math.cos(a)*d,y=u.y+Math.sin(a)*d;if(collideW(x,y,6)){x=u.x;y=u.y}G.items.push({k:s.k,a:s.a,x,y,by:u.i,bt:G.time+1.5})}
function takeItem(u,it,force){      // 走過去自動撿；格子滿了要按鍵交換
  const W0=WPN[it.k];
  if(it.k==='ammo'){const g=u.sl.filter(s=>s&&isGun(s.k)&&s.a<WPN[s.k].max);if(!g.length)return false;for(const s of g)s.a=Math.min(WPN[s.k].max,s.a+WPN[s.k].box);ft(u.x,u.y-30,'+彈藥',W0.c)}
  else{const same=isGun(it.k)&&u.sl.find(s=>s&&s.k===it.k);
    if(same){if(!it.a||same.a>=W0.max)return false;same.a=Math.min(W0.max,same.a+it.a);ft(u.x,u.y-30,'+彈藥',W0.c)}
    else{if(it.k!=='med'&&u.sl.some(s=>s&&s.k===it.k)&&!force)return false;let i=u.sl.findIndex(s=>!s);if(i<0){if(!force)return false;i=u.sel;dropSlot(u,i)}u.sl[i]={k:it.k,a:it.a};ft(u.x,u.y-30,W0.name,W0.c)}}
  G.items=G.items.filter(x=>x!==it);sfx(u,0,620,880,.09,.05);return true}
const nearItem=(u,R)=>{let b=null,bd=R||28;for(const it of G.items){const d=Math.hypot(it.x-u.x,it.y-u.y);if(d<bd){bd=d;b=it}}return b};

/* ---------- 戰鬥 ---------- */
function tracer(x,y,x2,y2,c){if(REC)EV.push(['b',Math.round(x),Math.round(y),Math.round(x2),Math.round(y2),c]);G.tr.push({x,y,x2,y2,c,age:0})}
function noise(x,y,R){G.pings.push({x,y,age:0,big:R>8});for(const z of G.humans)if(z.kind==='z'&&z.ai&&z.state==='alive'&&Math.hypot(z.x-x,z.y-y)<R*T&&!z.tgt)z.heard={x:x+(Math.random()-.5)*60,y:y+(Math.random()-.5)*60,t:G.time}}
function shove(u,a,d){const f=u.face;moveEnt(u,Math.cos(a),Math.sin(a),d,1);u.face=f}
function hurtZ(z,d,a,kn,stun,by){
  z.hurtFx=.18;fxP(z.x,z.y-4,{n:5,c:'#7fae4a',sp:120,a,spread:1.2,life:.35,sz:2.2,add:false,g:200});if(kn)shove(z,a,z.king?kn*kOf(z).knock:kn);
  if(z.king){z.hid=0;z.rvl=2;z.slowT=Math.max(z.slowT,.55);z.stag+=d;if(z.stag>=kStag(z)&&z.stun<=0){z.stag=0;z.stun=2;z.biW=z.lungeT=z.qW=0;ft(z.x,z.y-40,'暈眩！','#ffe08c');fxRing(z.x,z.y,40,'#ffe08c',.5);sfx(null,0,160,70,.3,.08,'square')}return}
  z.hp-=d;ft(z.x+(Math.random()-.5)*14,z.y-26,'-'+d,'#d6f0a0');if(stun)z.stun=Math.max(z.stun,stun);
  if(z.hp<=0){z.hp=0;z.state='corpse';z.t=CORPSE_T;z.rv=0;z.stun=z.biW=z.lungeT=z.lungeW=0;z.dir={x:0,y:0};z.tgt=null;if(by){by.kills++;if(!by.ai||!z.ai)addLog(`${by.name} 打倒了 ${z.name}`,'#b6e08a',1)}fxP(z.x,z.y,{n:16,c:'#5f8a3a',sp:130,life:.6,sz:3,add:false,g:180});sfx(null,0,130,50,.25,.07,'triangle')}}
/* 目標在當下，或在遠端玩家當時看到的位置，只要有一個算打中就算 */
function spots(u,o){const L=[[o.x,o.y]];if(u.rem&&o.trail){const t0=G.time-lagOf(u);for(const p of o.trail)if(p[0]>=t0)L.push([p[1],p[2]])}return L}
function fire(u,press){if(u.cdT>0||u.useT>0||u.swT>0)return;const s=held(u),W0=WPN[s?s.k:'fist'];
  if(W0.heal){if(!press)return;if(u.hp>=u.maxHp){if(!u.ai)ft(u.x,u.y-30,'血量已滿','#aaa');return}u.useT=W0.use;return}
  if(W0.melee){u.cdT=W0.cd;u.swT=.09;u.sw=.2;sfx(u,5,300,160,.07,.04,'triangle');return}
  if(s.a<=0){if(press){u.cdT=.25;sfx(u,0,900,700,.04,.04,'square');if(!u.ai)ft(u.x,u.y-30,'沒子彈了','#ff8ca0')}return}
  s.a--;u.cdT=W0.cd;u.sw=.12;const hits=new Map();
  for(let p=0;p<(W0.pel||1);p++){const a=u.aim+(Math.random()-.5)*2*W0.spread,c=Math.cos(a),n=Math.sin(a);let D=cast(u.x,u.y,a,W0.range*T,opaque,new Set()),b=null;
    for(const z of G.humans){if(z.kind!=='z'||z.state!=='alive')continue;for(const[x,y]of spots(u,z)){const al=(x-u.x)*c+(y-u.y)*n;if(al>0&&al<D&&Math.abs((x-u.x)*n-(y-u.y)*c)<z.r+4){D=al;b=z}}}
    tracer(u.x+c*14,u.y+n*14-2,u.x+c*D,u.y+n*D-2,W0.c);if(b){const h=hits.get(b)||[0,a];h[0]+=W0.dmg;hits.set(b,h)}else fxP(u.x+c*D,u.y+n*D,{n:3,c:'#d8c8a8',sp:70,life:.25,sz:1.6})}
  for(const[z,[d,a]]of hits)hurtZ(z,d,a,W0.knock*Math.max(1,d/W0.dmg*.7),0,u);
  fxP(u.x+Math.cos(u.aim)*16,u.y+Math.sin(u.aim)*16,{n:6,c:'#ffe6a0',a:u.aim,spread:.6,sp:200,life:.14,sz:2.6});shakeFor(s.k==='shotgun'?.45:.2,u);
  sfx(u,W0.noise,s.k==='shotgun'?190:s.k==='rifle'?420:330,60,s.k==='shotgun'?.22:.1,.09,'square');noise(u.x,u.y,W0.noise)}
function strike(u){const s=held(u),W0=WPN[s&&WPN[s.k].melee?s.k:'fist'],c=Math.cos(u.aim),n=Math.sin(u.aim);let b=null,bd=1e9;      // 正前方直刺
  for(const z of G.humans){if(z.kind!=='z'||z.state!=='alive')continue;for(const[x,y]of spots(u,z)){const al=(x-u.x)*c+(y-u.y)*n;if(al>-4&&al<u.r+W0.reach+z.r&&Math.abs((x-u.x)*n-(y-u.y)*c)<z.r+6&&al<bd&&los(u.x,u.y,z.x,z.y)){bd=al;b=z}}}
  if(b){hurtZ(b,W0.dmg,u.aim,W0.knock,W0.stun||0,u);sfx(u,6,220,90,.09,.07,'square')}}
function hurtH(h,z,d){if(h.inv>0||h.state!=='alive')return false;h.hp-=d;h.inv=.7;h.adr=.9;h.useT=0;z.bites++;z.rec=.5;z.hid=0;if(z.king)z.rvl=1.5;if(z.kt==='toxic'){h.pois=5.4;h.poisBy=z.i}hitFx(h,z);shakeFor(.6,h);fxP(h.x,h.y-4,{n:12,c:'#c8283c',sp:130,life:.5,sz:2.8,add:false,g:220});ft(h.x,h.y-28,'-'+d,'#ff5a70');sfx(null,0,180,70,.18,.07,'sawtooth');
  downH(h,z);return true}
/* 血歸零：倒下，三秒後變成殭屍 */
function downH(h,z){if(h.hp<=0&&h.state==='alive'){h.pois=0;h.hp=0;h.state='turning';h.t=TURN_T;h.by=z.i;h.working=false;h.dir={x:0,y:0};z.kills++;for(let i=0;i<4;i++)dropSlot(h,i,true);addLog(`${h.name} 被${z.king?kOf(z).name:' '+z.name+' '}咬死了…`,'#ff8ca0',1);sfx(null,0,300,60,.6,.07,'sawtooth')}}
function becomeZ(h){Object.assign(h,{kind:'z',state:'alive',hp:Z_HP+G.gB,maxHp:Z_HP+G.gB,t:0,sel:0,sl:[null,null,null,null],stun:0,inv:0,adr:0,path:[],tgt:null,task:null,heard:null,lungeCd:2,noteT:0,sawT:-9,rec:0,pois:0,slowH:0,hid:0,rvl:0,qW:0});if(h===G.player)G.role='z';fxRing(h.x,h.y,44,'#8fd05a',.7);fxP(h.x,h.y,{n:18,c:'#8fd05a',sh:'smoke',add:false,sp:60,life:1,sz:5,grow:8});sfx(h,12,90,200,.4,.08,'sawtooth')}
/* 殭屍倒下後站起來：殭屍王在旁邊會快很多，沒人理也會在 CORPSE_T 秒後自己爬起來 */
function rise(c){c.state='alive';c.hp=c.maxHp;c.rv=0;c.t=0;c.think=0;c.path=[];c.tgt=null;c.cdT=.8;c.tp++;fxRing(c.x,c.y,50,'#8fd05a',.7,4);ft(c.x,c.y-34,'復活！','#b6f06a');sfx(c,10,80,240,.4,.08,'sawtooth')}
function biteStart(z){if(z.cdT>0||z.qW>0||z.biW>0||z.stun>0||z.lungeT>0||G.time<GRACE)return;z.biW=z.ai?BITE.windAI:BITE.wind;z.biOn=true}
/* 真人操作時，朝游標或朝自己跑的方向都算咬得到，不用瞄得很準 */
const biteAng=(z,a)=>Math.min(angDiff(a,z.aim),!z.ai&&Math.hypot(z.dir.x,z.dir.y)>.1?angDiff(a,Math.atan2(z.dir.y,z.dir.x)):9);
function biteHit(z,arc){let b=null,bd=1e9;for(const h of G.humans){if(h.kind!=='h'||h.state!=='alive'||h.inv>0)continue;for(const[x,y]of spots(z,h)){const d=Math.hypot(x-z.x,y-z.y);if(d<z.r+h.r+zReach(z)&&d<bd&&biteAng(z,Math.atan2(y-z.y,x-z.x))<arc&&los(z.x,z.y,h.x,h.y)){bd=d;b=h}}}
  return b?hurtH(b,z,z.king?kBite(z):BITE.dmg):false}
function lunge(z){if(z.king&&!kOf(z).lunge||z.qW>0||z.lungeCd>0||z.stun>0||z.lungeT>0||G.time<GRACE)return;z.lungeT=LUNGE.t;z.lungeA=z.aim;z.lungeCd=z.king?kOf(z).lunge:LUNGE.cd;z.biW=0;z.lungeHit=false;sfx(z,8,140,260,.16,.07,'sawtooth')}

/* ---------- 揭曉：時間到，被選中的人當場變成殭屍王 ---------- */
function reveal(){const K=G.kingU,L=[...K,...shuffle(G.humans.filter(u=>u.ai&&!K.includes(u))).slice(0,N_ZX)];G.kingU=null;
  for(const u of L){for(let i=0;i<4;i++)dropSlot(u,i,true);u.king=K.includes(u);u.working=false;u.useT=0;u.dir={x:0,y:0};becomeZ(u);u.cdT=1;u.senseCd=6}
  sfx(null,0,220,50,.9,.09,'sawtooth');for(const u of G.humans)u.think=0}
/* ---------- 主更新 ---------- */
function openExit(){const c=shuffle(G.exitCands.slice()),out=[];while(out.length<N_EXIT&&c.length){let b=0,bd=-1;for(let i=0;i<Math.min(40,c.length);i++){const d=Math.min(99,...out.map(p=>Math.abs(p.tx-c[i].tx)+Math.abs(p.ty-c[i].ty)))+Math.random()*6;if(d>bd){bd=d;b=i}}out.push(c.splice(b,1)[0])}
  G.exitOpen=true;G.exits=out.map(c=>({tx:c.tx,ty:c.ty,dx:c.dx,dy:c.dy,x:c.tx*T+T/2,y:c.ty*T+T/2}));showExits();if(REC)EV.push(['x',G.exits]);sfx(null,0,440,880,.5,.08);for(const u of G.humans)u.think=0}
function step(dt){STEP_DT=dt;G.time+=dt;if(G.kingU&&G.time>=GRACE)reveal();trailStep();const E=G.humans;for(const u of E)if(u.rem){u.rx=u.x;u.ry=u.y}
  G.senseT=Math.max(0,G.senseT-dt);for(const p of G.pings)p.age+=dt;G.pings=G.pings.filter(p=>p.age<1.6);
  for(const u of E){for(const k of['cdT','useT','inv','adr','stun','slowT','rec','lungeCd','senseCd','hurtFx','sw','slowH','hid','rvl','qW'])if(u[k]>0){const was=u[k];u[k]=Math.max(0,u[k]-dt);if(k==='qW'&&u.qW===0&&was>0&&u.state==='alive'&&u.stun<=0)quake(u);
        if(k==='useT'&&u.useT===0&&was>0&&u.state==='alive'){const s=held(u);if(s&&s.k==='med'){const a=Math.min(WPN.med.heal,u.maxHp-u.hp);u.hp+=a;u.pois=0;u.sl[u.sel]=null;ft(u.x,u.y-30,'+'+a,'#5dff9a');fxP(u.x,u.y,{n:12,c:'#5dff9a',sh:'plus',sp:40,up:50,life:1,sz:3,jit:18,drag:1});sfx(u,5,520,780,.2,.06)}}}
    u.stag=Math.max(0,u.stag-dt*1.6);
    if(u.state==='turning'){u.t-=dt;if(u.t<=0)becomeZ(u);continue}
    if(u.state==='corpse'){u.t-=dt;if(u.t<=0)rise(u);continue}
    if(u.state!=='alive')continue;
    const awake=G.time>=(isH(u)?WAKE:GRACE);
    if(!awake){u.dir={x:0,y:0};u.working=false;if(u.in)doneIn(u.in);if(!u.ai)u.face=u.aim;continue}
    if(u.ai)(isH(u)?aiH:aiZ)(u,dt);else playerU(u);
    if(u.swT>0){u.swT-=dt;if(u.swT<=0)strike(u)}
    if(u.biW>0){u.biW-=dt;if(u.biW<=0){u.cdT=BITE.cd;u.sw=.2;if(!biteHit(u,BITE.arc))u.rec=Math.max(u.rec,u.ai?.25:.12)}}
    if(u.lungeT>0){u.lungeT-=dt;if(!u.lungeHit&&biteHit(u,1.5)){u.lungeHit=true;u.lungeT=0}if(u.lungeT<=0)u.rec=Math.max(u.rec,.4)}
    if(!u.rem){const sp=uSp(u),d=spdDir(u);if(sp>0&&!u.working){const f=u.face;moveEnt(u,d.x,d.y,sp,dt);if(!u.ai||u.aimOn)u.face=f}}
    if(isH(u)){for(const it of G.items)if(Math.hypot(it.x-u.x,it.y-u.y)<PICK_R&&!(it.by===u.i&&G.time<it.bt)&&takeItem(u,it))break;
      if(G.exitOpen&&G.exits.some(e=>dist(u,e)<20)){fxP(u.x,u.y,{n:30,c:'#b8ffcf',sp:20,up:220,life:1.2,sz:2.5,jit:20,drag:.5});fxRing(u.x,u.y,50,'#5dff9a',.9,4);u.state='escaped';u.working=false;G.escaped++;addLog(`${u.name} 逃出去了！`,'#5dff9a',1);sfx(null,0,660,990,.25,.07)}}
    if(u.king&&u.stun<=0){let c=null,cd=REVIVE_R;for(const q of E)if(q.state==='corpse'){const d=dist(u,q);if(d<cd){cd=d;c=q}}if(c){c.rv+=dt/kRev(u);c.rvT=G.time;if(Math.random()<dt*20)fxP(c.x,c.y,{c:'#8fd05a',up:50,sp:20,life:.7,sz:2.4,jit:20});
        if(c.rv>=1){rise(c);if(!c.ai||!u.ai)addLog(`${kOf(u).name}復活了 ${c.name}`,'#b6f06a',1,'z')}}}}
  for(const c of E)if(c.state==='corpse'&&c.rv>0&&!(G.time-c.rvT<.2))c.rv=Math.max(0,c.rv-dt);
  if(G.gas.length||E.some(h=>h.pois>0))poison(dt);
  // 任務
  for(const t of G.tasks){if(t.done)continue;const ws=E.filter(h=>h.working&&h.state==='alive'&&dist(h,t)<taskR(t));if(!ws.length)continue;
    t.prog+=dt/(t.big?BIG_TIME:TASK_TIME)*(1+.03*G.hB)*Math.min(3.5,ws.length);if(Math.random()<dt*.8){noise(t.x,t.y,6);sfx(ws[0],6,500,700,.05,.03)}
    if(t.prog>=1){t.prog=1;t.done=true;G.done+=t.big?2:1;for(const h of ws)h.working=false;fxRing(t.x,t.y,50,'#5dff9a',.7);fxP(t.x,t.y,{n:20,c:'#b8ffcf',sp:120,up:60,life:.9,sz:2.5});addLog(`「${t.name}」完成！（${Math.min(G.done,NEED)}/${NEED}）`,'#5dff9a',!0);sfx(null,0,520,1040,.2,.07);if(G.done>=NEED&&!G.exitOpen)openExit()}}
  G.lootT-=dt;if(G.lootT<=0){G.lootT=9;if(G.items.length<N_LOOT)spawnLoot(Math.random()<.6?pick(['ammo','ammo','med']):null)}
  for(const u of E)if(u.rem&&(Math.abs(u.x-u.rx)>.01||Math.abs(u.y-u.ry)>.01))u.tp++;
  if(G.time>=TIME_LIMIT)for(const h of E)if(h.kind==='h'&&(h.state==='alive'||h.state==='turning'))h.state='gone';
  if(!E.some(h=>h.kind==='h'&&(h.state==='alive'||h.state==='turning'))){G.over=true;G.running=false;if(!G.solo){G.snapT=0;netAll(snapMsg(true));netAll({t:'end'})}showEnd()}}
const newGame=()=>startMatch([{id:ME,name:'你',cls:pick(CLS_KEYS)}],DIFF);
/* 測試用：全部交給 AI 打完一場 */
window.__sim=(secs,conf,king,dt)=>{CONF={...defConf(),...conf};KINGS=king||['ai'];newGame();G.player.ai=true;let t=0;while(G.running&&t<secs){update(dt||.05);t+=dt||.05}return{t:G.time|0,done:G.done,open:G.exitOpen,esc:G.escaped,win:G.escaped>=WIN_ESC,turned:G.humans.filter(u=>u.kind==='z').length-N_KING-N_ZX,kills:G.humans.reduce((a,u)=>a+u.kills,0)}};
