/* ========== 紅藍對戰：規則 ==========
   所有角色都放在 G.humans，kind 一律 'h'（共用程式都把他們當人畫），隊伍看 side：'h' 藍、'g' 紅。
   state：alive 活著、dead 等復活（守護玩法）、gone 出局（殲滅玩法）。vip 是守護對象，不會復活 */
const DEF_K=.28,HV=HUM.war,H_SP=HUM.sp,SAFE_T=2.5,SHOW_T=3,BREAK_T=5;
const WPN=gunSet({pistol:{inf:1},shotgun:{w:2.2},rifle:{w:1.8},sniper:{w:1.3},armor:{w:2.6},med:{w:3.2},ammo:{w:3.4}});
WPN.scan={name:'掃描器',c:'#7fe0ff',tool:1,cd:20,r:15,t:5};WPN.crate={name:'補給箱',c:'#ffc46b',tool:1,cd:25};      // 守護對象的工具，固定在第 3、4 格，s.a 是還要等幾秒
WPN.shield={name:'盾牌',c:'#8fb4d8'};      // 強化給的，只會出現在第 2 格
const alive=u=>u.state==='alive',team=s=>G.humans.filter(u=>u.side===s),living=s=>G.humans.filter(u=>u.side===s&&u.state==='alive'),foe=(a,b)=>a.side!==b.side;
const wpnOf=u=>WPN[(held(u)||{}).k]||{},pistolNew=u=>({k:'pistol',a:magOf(u,'pistol')});
const uVis=u=>HV+(wpnOf(u).scope||0)+.2*pw(u.side,'vis');
const uSp=u=>G.brk>0||G.pick>0||u.state!=='alive'||u.stun>0||G.time<WAKE?0:H_SP*(1+.015*pw(u.side,'sp'))*pkSp(u)*(u.useT>0?.5:1)*(u.rlT>0?.85:1)*(wpnOf(u).slow||1)*(u.cdT>0&&isGun((held(u)||{}).k)?.82:1);

/* ---------- 開局 ---------- */
function mkUnit(i,o){return{kind:'h',side:'h',i,vip:false,cls:'archer',name:'路人',pid:null,rem:false,tp:0,color:TEAM.h.c,x:0,y:0,r:10,hp:10,maxHp:10,state:'alive',ai:true,sl:[pistolNew(),null,null,null],sel:0,rlT:0,arm:0,
  dir:{x:0,y:0},face:Math.PI/2,aim:Math.PI/2,t:0,cdT:0,sw:0,useT:0,inv:0,stun:0,hurtFx:0,kills:0,deaths:0,role:'atk',
  path:[],think:Math.random()*.2,lx:0,ly:0,stuckT:0,nudgeT:0,working:false,noteT:0,pk:{},of:null,ofT:0,scT:0,icT:0,icV:0,brT:0,brN:0,brB:0,shH:0,shC:0,kb:0,...o}}
/* 守護對象：從房主指定和自願的人裡抽，都沒有就全隊公平抽（含 AI） */
const pool=s=>PL.filter(p=>p.side===s&&(p.want||VIPS.includes(p.id))).map(p=>p.id);
const pickVip=(E,s)=>{const c=pool(s),id=c.length?pick(c):null;return id&&E.find(u=>u.pid===id)||pick(E)};
/* 基地：地圖最左和最右各一間，附近的格子當出生點 */
function mkBase(s,ry){const r=rooms[ry*RX+(s==='h'?0:RX-1)],c0=G.cells.reduce((a,c)=>{const p=cellXY(c),d=Math.hypot(p.x-(r.cx*T+16),p.y-(r.cy*T+16));return d<a[1]?[c,d]:a},[0,1e9])[0],p=cellXY(c0),d=bfs(c0);
  const spots=G.cells.filter(c=>d[c]>=0&&d[c]<7&&roomOf(c%W,(c/W)|0)===ry*RX+(s==='h'?0:RX-1)),on=new Set(spots),far=c=>{const q=cellXY(c);return Math.hypot(q.x-p.x,q.y-p.y)},pr=spots.filter(c=>on.has(c+1)&&d[c]>1&&d[c+1]>1).sort((a,b)=>Math.abs(Math.min(far(a),far(a+1))-2.6*T)-Math.abs(Math.min(far(b),far(b+1))-2.6*T)),k=pr.length?pr[(Math.random()*Math.min(3,pr.length))|0]:c0;
  return{side:s,x:p.x,y:p.y,d,spots,rack:[cellXY(k),cellXY(on.has(k+1)?k+1:k)].map(q=>({x:q.x,y:q.y,t:0,it:null}))}}
/* 基地的補給架：一格放槍、一格放彈藥，拿走後過一陣子自己補上。每隊人越多補得越快。位置大家都知道，對手也可以來搶 */
const rackT=()=>clamp(96/(N_HUMAN/2),8,20);
function rackTick(dt){for(const s of['h','g'])G.base[s].rack.forEach((r,i)=>{if(r.it&&G.items.includes(r.it)){r.t=rackT();return}if(r.it){r.it=null;r.t=rackT()}r.t-=dt;if(r.t<=0){const k=i?'ammo':pick(['rifle','shotgun','rifle']);r.it={k,a:WPN[k].ammo||0,x:r.x,y:r.y,rk:1};G.items.push(r.it);r.t=rackT()}})}
function baseSpot(s){const b=G.base[s];let q=null;for(let n=0;n<40;n++){q=cellXY(pick(b.spots));if(!G.humans.some(u=>alive(u)&&dist(u,q)<(n<25?26:12)))break}return q}
/* old：上一回合的 G。隊友、造型、擊倒數和比數會接續，地圖和武器重來；中途進來觀戰的人從這一回合開始上場 */
function startMatch(players,old){
  players=rollCls(players,old&&old.humans);
  const conf=matchConf();applyConf(conf);genMap(conf.map);renderMap();
  const half=N_HUMAN/2,cells=[],E=[],names=shuffle(['小明',...NAMES.slice(1)].filter(n=>!players.some(p=>p.name===n))),cl=shuffle(CLS_KEYS.concat(CLS_KEYS,CLS_KEYS)),sd=bfs(rooms[0].cy*W+rooms[0].cx);let ci=0;
  for(let i=0;i<W*H;i++)if(sd[i]>=0&&!collideW((i%W)*T+T/2,((i/W)|0)*T+T/2,11))cells.push(i);
  G={role:'h',humans:E,ghosts:[],tasks:[],cells,items:[],done:0,exitOpen:false,exits:null,time:0,parts:[],shake:0,pings:[],fts:[],tr:[],show:[],showT:MODE?VSHOW||1:12,win:'',rw:'',brk:0,rd:old?{...old.rd,n:old.rd.n+1}:{n:1,h:0,g:0,t:0},over:false,running:true,ff:false,spectate:false,pulse:0,hb:0,catchFx:0,lootT:10,base:{},diff:pwText(conf),players,solo:players.length===1,conf};
  const ry=(Math.random()*RY)|0;G.base={h:mkBase('h',ry),g:mkBase('g',RY-1-ry)};
  for(const s of['h','g']){const ps=players.filter(p=>p.side===s).slice(0,half),L=[];
    const was=old?old.humans.filter(u=>u.side===s):[],seat=Array(half).fill(null);if(old){was.forEach((u,i)=>{const j=ps.findIndex(p=>p.id===u.pid);if(u.pid&&j>=0)seat[i]=ps.splice(j,1)[0]});for(const p of ps.splice(0)){let i=was.findLastIndex((u,i)=>!seat[i]&&!u.back);if(i<0)i=seat.findLastIndex(q=>!q);if(i>=0)seat[i]=p}}
    for(let i=0;i<half;i++){const p=old?seat[i]:ps[i],b=was[i],same=b&&(p?b.pid===p.id:!b.pid||!!b.back),k=E.length,hp=BASE_HP+conf[s+'_hp'],q=baseSpot(s);const u=mkUnit(k,{side:s,color:TEAM[s].c,cls:p?p.cls:same?b.cls:cl[k%cl.length],name:p?p.name:same?b.name:names[ci++%names.length],pid:p?p.id:null,back:!p&&same?b.back||null:null,kills:same?b.kills:0,k0:same?b.kills:0,deaths:same?b.deaths:0,pk:b?{...b.pk}:{},ai:!p,rem:!!p&&p.id!==ME,x:q.x,y:q.y,lx:q.x,ly:q.y,hp,maxHp:hp});E.push(u);L.push(u)}
    if(MODE){const v=pickVip(L,s);v.vip=true;v.hp=v.maxHp=v.maxHp*VIP_X;v.role='vip';v.sl[2]={k:'scan',a:0};v.sl[3]={k:'crate',a:0};L.filter(u=>u!==v).slice(0,Math.round((half-1)*DEF_K)).forEach(u=>u.role='def')}
    L.forEach((u,i)=>u.sq=(i/3)|0);
    if(conf.pk)for(const u of L){u.maxHp+=pkV(u,'hp');u.hp=u.maxHp;pkKit(u);pkDeal(u,old&&old.rw&&old.rw!=='d'&&old.rw!==s?4:3)}}
  G.pick=conf.pk?PICK_T+PICK_SEE+.2:0;
  /* 開場物資兩邊一樣多、種類一樣，離各自基地近的地方各放一份 */
  const near=s=>cells.filter(c=>G.base[s].d[c]<G.base[other(s)].d[c]-3),NH=near('h'),NG=near('g'),first=shuffle(['shotgun','rifle','armor','ammo','rifle','shotgun']).concat(shuffle(['sniper','rifle','shotgun','armor','med','med','ammo','ammo']));G.half=[NH,NG];
  for(let i=0;i<Math.ceil(N_LOOT/2);i++){const k=first[i]||rollLoot();for(const L of[NH,NG])spawnLoot(k,L,i<8?s=>G.base[L===NH?'h':'g'].d[s]<22:null)}
  for(let i=0;i<pkVest();i++)for(const L of[NH,NG])spawnLoot('armor',L);
  G.player=E.find(e=>e.pid===ME)||E[0];G.cls=G.player.cls;beginView();if(!G.solo)netAll(goMsg())}
function spawnLoot(k,L,ok){k=k||rollLoot();for(let n=0;n<60;n++){const c=pick(L&&L.length?L:G.cells);if(ok&&n<40&&!ok(c))continue;const{x,y}=cellXY(c);if(G.items.some(i=>Math.hypot(i.x-x,i.y-y)<2.5*T)||G.humans.some(u=>alive(u)&&Math.hypot(u.x-x,u.y-y)<(G.time?5:2)*T))continue;G.items.push({k,a:WPN[k].ammo||0,x,y});return}}

/* ---------- 物品 ---------- */

/* ---------- 戰鬥 ---------- */
/* 槍聲：附近的 AI 會往那裡看 */
function noise(u,R){for(const o of G.humans)if(o.ai&&alive(o)&&foe(o,u)&&dist(o,u)<R*T)o.heard={x:u.x+(Math.random()-.5)*80,y:u.y+(Math.random()-.5)*80,t:G.time}}
function hurt(o,d,a,kn,stun,by,k){if(!alive(o)||o.inv>0)return false;if(pkDodge(o,k,a))return false;if(k!=='burn'){const q=pkBlock(o,d,a);if(q>=d&&q)return false;d-=q}if(o.arm>0){const k=Math.min(o.arm,d);o.arm-=k;d-=k;ft(o.x+14,o.y-34,'-'+k,'#7fb8ff');if(!o.arm)ft(o.x,o.y-46,'防彈衣破了','#7fb8ff')}o.hp-=d;if(o.hp<=0&&!o.und&&Math.random()<pkV(o,'undy')){o.und=true;o.hp=1;o.inv=1;ft(o.x,o.y-50,'不死！','#f2ead8');fxRing(o.x,o.y,40,'#f2ead8',.6,5)}o.hurtFx=.18;o.hitT=G.time;o.hitA=a+Math.PI;fxP(o.x,o.y-4,{n:7,c:'#c8283c',sp:130,a,spread:1.2,life:.4,sz:2.5,add:false,g:220});if(d)ft(o.x+(Math.random()-.5)*14,o.y-26,'-'+d,'#ff8a80');hitFx(o,by);shakeFor(.25,o);
  if(kn)shove(o,a,kn);if(stun)o.stun=Math.max(o.stun,stun);if(o.hp<=0)die(o,by,k);return true}
/* 決戰時刻（兩種玩法都有）：守護是不再復活，已經在等復活的人還會再出來一次；殲滅是雙方所有人的位置每 FIN_SHOW 秒曝光一次 */
const FIN_SHOW=3;
const finalOn=()=>!!(FINAL&&G.time>=FINAL);
function die(o,by,k){fell(o);o.hp=0;o.deaths++;by.kills++;o.kb=by.i+1;o.icT=o.brT=o.shH=o.shC=0;const lc=pkV(by,'leech');if(lc&&alive(by)&&by.hp<by.maxHp){const a=Math.min(lc,by.maxHp-by.hp);by.hp+=a;ft(by.x,by.y-34,'+'+a,'#5dff9a')}o.useT=0;o.dir={x:0,y:0};o.path=[];o.tgt=null;o.sl[0]=null;o.rlT=o.arm=0;for(let i=1;i<4;i++)if(o.sl[i]&&(isGun(o.sl[i].k)&&o.sl[i].a<=0||o.sl[i].k==='shield'||WPN[o.sl[i].k].tool||bound(o,o.sl[i])))o.sl[i]=null;else dropSlot(o,i,true);o.state=MODE&&!o.vip&&!finalOn()?'dead':'gone';o.t=RESP;
  const nv=(o.vip?'守護對象 ':'')+o.name;addLog(k==='boom'?`${by.name} 的爆裂炸倒了 ${o.vip?'守護對象 ':''}${o.name}`:k==='burn'?`${by.name} 的火焰彈燒倒了 ${nv}`:k==='zap'?`${by.name} 的雷電彈電倒了 ${nv}`:`${by.name} 用${WPN[k].name}打倒了 ${o.vip?'守護對象 ':''}${o.name}`,TEAM[by.side].l,1);fxP(o.x,o.y,{n:18,c:'#8a1c2c',sp:140,life:.7,sz:3,add:false,g:200});snd('scream',o,12);if(Math.random()<pkV(by,'boom'))pkBoom(o,by)}
/* 守護對象的工具：不能丟、不能換，用完等冷卻。
   掃描器：自己周圍 WPN.scan.r 格內的敵人，全隊的小地圖上看得到 WPN.scan.t 秒。補給箱：在腳邊放一把好槍、彈藥、急救包；自己 8 秒內不會踩到就撿走 */
function useTool(u,s){if(s.a>0){if(!u.ai)ft(u.x,u.y-30,`還要 ${Math.ceil(s.a)} 秒`,'#aaa');return}const q=WPN[s.k];s.a=q.cd;u.cdT=.3;u.tlH=true;
  if(s.k==='scan'){const L=G.humans.filter(o=>foe(o,u)&&alive(o)&&dist(o,u)<q.r*T);for(const o of L)o.scT=q.t;fxRing(u.x,u.y,q.r*T,q.c,.9,5);fxRing(u.x,u.y,q.r*T*.6,q.c,.6,3);sfx(u,8,700,1500,.3,.06,'sine');addLog(L.length?`${u.name} 掃描到 ${L.length} 個敵人`:`${u.name} 掃描了四周，沒有敵人`,TEAM[u.side].l,1,u.side);
    G.scn={...G.scn,[u.side]:L.map(o=>({x:o.x,y:o.y,t:G.time}))}}
  else{const K=[pick(['rifle','rifle','shotgun','sniper']),'ammo','med'],a0=Math.random()*6.28;K.forEach((k,i)=>{let x=u.x,y=u.y;for(let n=0;n<12;n++){const a=a0+i*2.09+n*.5,r=34-n;x=u.x+Math.cos(a)*r;y=u.y+Math.sin(a)*r;if(!collideW(x,y,8)&&clearLine(u.x,u.y,x,y,6))break;x=u.x;y=u.y}G.items.push({k,a:WPN[k].ammo||0,x,y,by:u.i,bt:G.time+8})});fxRing(u.x,u.y,44,q.c,.5,4);fxP(u.x,u.y,{n:14,c:q.c,sp:110,life:.5,sz:3});snd('board',u,7);addLog(`${u.name} 放下了補給`,TEAM[u.side].l,1,u.side)}}
function fire(u,press){if(u.cdT>0||u.useT>0||u.stun>0)return;const s=held(u);if(!s||loading(u))return;const W0=WPN[s.k];if(W0.tool)return press?useTool(u,s):undefined;if(!isGun(s.k)&&!W0.heal)return;u.inv=0;
  if(W0.heal){if(!press)return;if(u.hp>=u.maxHp){if(!u.ai)ft(u.x,u.y-30,'血量已滿','#aaa');return}u.useT=W0.use*hasteOf(u);return}
  if(s.a<=0&&WPN[s.k].inf)return reload(u);
  if(s.a<=0){if(press){u.cdT=.25;snd('click',u,1);if(!u.ai)ft(u.x,u.y-30,'沒子彈了','#ff8ca0')}return}
  if(!useAmmo(u,s))return;u.cdT=W0.cd/pkRate(u,s.k);const dmg=W0.dmg+(s.k==='pistol'&&pkLv(u,'gpi')>1?1:0),tc=s.k==='pistol'&&pkLv(u,'gpi')?'#ffcf5a':W0.c;u.sw=.12;const hits=new Map();/* 強化：每開一槍各判定一次，不是每顆子彈 */const crit=Math.random()<pkV(u,'crit')?2:1,bn=Math.random()<pkV(u,'bounce'),thru=Math.random()<pkV(u,'pierce')?2:1;
  const add=(hs,a)=>{for(const[,o]of hs){const h=hits.get(o)||[0,a];h[0]+=dmg*crit;hits.set(o,h)}},dust=(x,y)=>fxP(x,y,{n:3,c:'#d8c8a8',sp:70,life:.25,sz:1.6});
  for(let p=0;p<(W0.pel||1);p++){const a=u.aim+(Math.random()-.5)*2*W0.spread,R=W0.range*T,q=pkRay(u,u.x,u.y,a,R,thru,new Set(),true),x=u.x+Math.cos(a)*q.D,y=u.y+Math.sin(a)*q.D;
    add(q.hs,a);gunLine(u,s.k,u.aim,x,y,crit>1?'#ffd24a':tc);if(!q.hs.length||q.wall)dust(x,y);
    if(bn&&q.wall){/* 碰到的是直牆還是橫牆，看撞擊點落在哪條格線上 */const k=x/T,v=Math.abs(k-Math.round(k))<1e-3,b=v?Math.PI-a:-a,X=x-Math.cos(a),Y=y-Math.sin(a),z=pkRay(u,X,Y,b,Math.max(4*T,R-q.D),thru-q.hs.length>0?thru-q.hs.length:1,new Set(q.hs.map(h=>h[1])));add(z.hs,b);const x2=X+Math.cos(b)*z.D,y2=Y+Math.sin(b)*z.D;tracer(X,Y,x2,y2,'#9ff0c8');if(!z.hs.length)dust(x2,y2)}}
  if(crit>1)for(const[o]of hits)if(!(o.inv>0))ft(o.x,o.y-44,'暴擊！','#ffd24a');
  /* 槍自己的強化：狙擊槍爆頭、霰彈槍轟飛 */
  const up=s.k!=='rifle'&&Math.random()<gunUp(u,s.k);
  for(const[o,[d,a]]of hits){const h=up&&!(o.inv>0),sn=s.k==='sniper';const got=hurt(o,h&&sn?o.vip?d*2:o.hp+o.arm:d,a,h&&!sn?30:W0.knock,h&&!sn?1:0,u,s.k);if(!got)continue;if(h)ft(o.x,o.y-58,sn?'爆頭！':'轟飛！',sn?'#e0c8ff':'#ffb36b');pkEl(u,o,s.k)}
  fxP(...muzzle(u,s.k,u.aim),{n:6,c:'#ffe6a0',a:u.aim,spread:.6,sp:200,life:.14,sz:2.6});shakeFor(s.k==='shotgun'||s.k==='sniper'?.4:.15,u);
  snd('gun_'+s.k,u,W0.noise);noise(u,W0.noise);autoLoad(u,s)}
/* 防彈衣走過去就穿上，不佔格子；還有護甲時，掉了 2 滴以上才會換新的 */
/* 守護玩法：在自己基地復活，手上有一把手槍，剛出來 2.5 秒不會受傷（開火就取消） */
function respawn(u){const q=baseSpot(u.side);Object.assign(u,{state:'alive',hp:u.maxHp,x:q.x,y:q.y,lx:q.x,ly:q.y,t:0,inv:SAFE_T,stun:0,cdT:.3,path:[],tgt:null,last:null,heard:null,fleeT:0,think:0,sel:0,rlT:0,arm:0,icT:0,icV:0,brT:0,shH:0,shC:0,sl:[pistolNew(u),null,null,null]});pkKit(u);u.tp++;fxRing(u.x,u.y,44,TEAM[u.side].c,.7)}
/* 位置曝光：守護玩法照設定一直顯示（VSHOW 0）或每隔幾秒顯示一次雙方的守護對象；殲滅玩法只剩 2 人的隊伍每 10 秒曝光一次，決戰時刻全部人都曝光，才不會一直找不到人 */
function expose(dt){for(const p of G.show)p.t-=dt;G.show=G.show.filter(p=>p.t>0);G.showT-=dt;const all=!MODE&&finalOn();if(all&&!G.allOn){G.allOn=true;G.showT=0}if(G.showT>0)return;G.showT=MODE?VSHOW||1:all?FIN_SHOW:10;
  for(const s of['h','g']){const L=living(s),X=MODE?L.filter(u=>u.vip):all||L.length<=2&&L.length*2<=N_HUMAN/2+1?L:[];if(!MODE||VSHOW)for(const u of X)G.show.push({side:s,x:u.x,y:u.y,t:SHOW_T,v:u.vip?1:0});
    if(X.length)G.known={...G.known,[s]:X.map(u=>({x:u.x,y:u.y,t:G.time}))}}}

/* ---------- 主更新 ---------- */
function step(dt){STEP_DT=dt;if(G.brk>0){G.brk=Math.max(.01,G.brk-dt);if(G.brk<=.01&&!G.nx){G.nx=true;nextRound()}return}if(pkTick(dt))return;G.time+=dt;trailStep();unstack(dt);const E=G.humans;for(const u of E)if(u.rem){u.rx=u.x;u.ry=u.y}
  expose(dt);
  /* 決戰時刻：AI 護衛全部改成進攻；只剩守護對象一個人時，他也會出門打 */
  if(finalOn())for(const u of E)if(u.role==='def'||u.role==='vip'&&u.ai&&alive(u)&&living(u.side).length===1){u.role='atk';u.path=[];u.think=0}
  /* 兩隊輪流先動，同時開槍時才公平 */
  G.odd=!G.odd;for(const u of G.odd?E:E.slice().reverse()){if(u.useT>0&&(held(u)||{}).k!=='med')u.useT=0;      // 換了武器就不包了，馬上可以開槍
    for(const k of['cdT','useT','rlT','inv','stun','hurtFx','sw','icT'])if(u[k]>0){const was=u[k];u[k]=Math.max(0,u[k]-dt);
        if(k==='useT'&&u.useT===0&&was>0&&alive(u))medDone(u)}
    rlTick(u);if(u.scT>0)u.scT=Math.max(0,u.scT-dt);if(u.vip)for(const s of u.sl)if(s&&WPN[s.k].tool&&s.a>0&&G.time>=WAKE)s.a=Math.max(0,s.a-dt);
    if(u.state==='dead'){u.t-=dt;if(u.t<=0)respawn(u);continue}
    if(!alive(u))continue;pkStep(u,dt);if(!alive(u))continue;
    if(G.time<WAKE){u.dir={x:0,y:0};if(u.in)doneIn(u.in);if(!u.ai)u.face=u.aim;continue}
    if(u.ai)aiW(u,dt);else playerU(u);
    if(!u.sl[u.sel]||u.sl[u.sel].k==='shield')u.sel=0;
    if(u.ai&&!giveWay(u,dt))apart(u);
    if(!u.rem){const sp=uSp(u);if(sp>0){const f=u.face;moveEnt(u,u.dir.x,u.dir.y,sp,dt);if(!u.ai||u.aimOn)u.face=f}}
    pickUp(u,it=>(it.k==='armor'?wear(u,it):pkPick(u,it)))}
  rackTick(dt);
  /* 補充的物資放在離兩邊基地差不多遠的地方，讓兩隊去搶；地上剩不到一半時補得更快，而且兩邊各放一份一樣的 */
  G.lootT-=dt;if(G.lootT<=0){const n=G.items.filter(i=>!i.rk).length,cap=N_LOOT+pkVest()*2,low=n<cap/2;G.lootT=low?4:6;if(low&&(G.lootN=(G.lootN||0)+1)%2){const k=Math.random()<.5?pick(['rifle','shotgun','sniper']):pick(['ammo','ammo','med','armor',...Array(Math.ceil(pkVest()/2)).fill('armor')]);for(const L of G.half)spawnLoot(k,L)}else if(n<cap){const m=G.mid||(G.mid=G.cells.filter(c=>Math.abs(G.base.h.d[c]-G.base.g.d[c])<16));spawnLoot(Math.random()<.45?pick(['ammo','ammo','med','armor',...Array(Math.ceil(pkVest()/2)).fill('armor')]):null,m)}}
  for(const u of E)if(u.rem&&(Math.abs(u.x-u.rx)>.01||Math.abs(u.y-u.ry)>.01))u.tp++;
  judge()}
/* 勝負：h 藍、g 紅、d 平手 */
function judge(){const lost=s=>MODE?!team(s).some(u=>u.vip&&alive(u)):!living(s).length,a=lost('h'),b=lost('g');let w=a&&b?'d':a?'g':b?'h':'';
  if(!w&&G.time>=TIME_LIMIT){const v=s=>MODE?team(s).filter(u=>u.vip).reduce((n,u)=>n+u.hp/u.maxHp,0)*1e3+team(s).reduce((n,u)=>n+u.kills-u.k0,0):living(s).length*1e4+living(s).reduce((n,u)=>n+u.hp,0),d=v('h')-v('g');w=d>0?'h':d<0?'g':'d';G.byTime=true}
  if(!w)return;
  /* 這一回合結束。還沒有隊伍拿到足夠的回合，就停幾秒再開下一回合；一直平手的話最多打 2 倍回合數 */
  const R=G.rd;G.rw=w;R.t+=G.time;if(w!=='d')R[w]++;const lead=R.h>R.g?'h':R.g>R.h?'g':'d';
  if(Math.max(R.h,R.g)<ROUNDS&&R.n<ROUNDS*2){G.brk=BREAK_T;for(const u of G.humans){u.dir={x:0,y:0};u.useT=0;u.path=[]}sfx(null,0,440,880,.35,.08,'triangle');return}
  if(ROUNDS>1)w=lead;G.win=w;G.over=true;G.running=false;finale()}
/* 下一回合：先蓋上過場再產生地圖，朋友那邊同時出現 */
function nextRound(){const g0=G,go=()=>{if(G===g0&&HOST)for(const u of G.humans)if(u.of)pkTake(u,pick(u.of));if(G===g0&&HOST)startMatch(PL.length?PL.map(p=>({...p})):g0.players,g0)};if(window.__fast)return go();loadOn();netAll({t:'load',r:1});setTimeout(()=>{try{go()}finally{loadDone()}},170)}
const newGame=()=>startMatch([{id:ME,name:'你',side:'h',cls:pick(CLS_KEYS)}]);
window.__new=newGame;      // 測試用：全 AI 對打
