/* ========== 紅藍對戰：規則 ==========
   所有角色都放在 G.humans，kind 一律 'h'（共用程式都把他們當人畫），隊伍看 side：'h' 藍、'g' 紅。
   state：alive 活著、dead 等復活（守護玩法）、gone 出局（殲滅玩法）。vip 是守護對象，不會復活 */
const DEF_K=.28,HV=7,H_SP=118,SAFE_T=2.5,SHOW_T=3,BREAK_T=5;
const WPN={
  pistol:{name:'手槍',dmg:2,cd:.36,range:9,ammo:12,max:12,inf:1,rl:1.5,knock:4,noise:12,spread:.035,c:'#9fc4e8'},
  shotgun:{name:'霰彈槍',dmg:1,pel:6,cd:1,range:5.5,ammo:5,max:20,knock:8,noise:15,spread:.2,box:5,w:2.2,c:'#ffb36b'},
  rifle:{name:'步槍',dmg:1,cd:.14,range:11,ammo:24,max:96,knock:2,noise:14,spread:.06,auto:1,box:24,w:1.8,c:'#b6e08a'},
  sniper:{name:'狙擊槍',dmg:6,cd:1.6,range:14,ammo:5,max:15,knock:14,noise:18,spread:.006,box:5,w:1.3,scope:3,slow:.85,c:'#c9a0ff'},
  armor:{name:'防彈衣',arm:5,w:2.6,c:'#7fb8ff'},
  med:{name:'急救包',heal:5,use:1.2,w:3.2,c:'#5dff9a'},
  ammo:{name:'彈藥盒',w:3.4,c:'#ffe08c'}};
const alive=u=>u.state==='alive',team=s=>G.humans.filter(u=>u.side===s),living=s=>G.humans.filter(u=>u.side===s&&u.state==='alive'),foe=(a,b)=>a.side!==b.side;
const wpnOf=u=>WPN[(held(u)||{}).k]||{},pistolNew=()=>({k:'pistol',a:WPN.pistol.ammo});
const uVis=u=>HV+(wpnOf(u).scope||0)+.2*pw(u.side,'vis');
const uSp=u=>G.brk>0||u.state!=='alive'||u.stun>0||G.time<WAKE?0:H_SP*(1+.015*pw(u.side,'sp'))*(u.useT>0?.5:1)*(u.rlT>0?.85:1)*(wpnOf(u).slow||1)*(u.cdT>0&&isGun((held(u)||{}).k)?.82:1);

/* ---------- 開局 ---------- */
function mkUnit(i,o){return{kind:'h',side:'h',i,vip:false,cls:'archer',name:'路人',pid:null,rem:false,tp:0,color:TEAM.h.c,x:0,y:0,r:10,hp:10,maxHp:10,state:'alive',ai:true,sl:[pistolNew(),null,null,null],sel:0,rlT:0,arm:0,
  dir:{x:0,y:0},face:Math.PI/2,aim:Math.PI/2,t:0,cdT:0,sw:0,useT:0,inv:0,stun:0,hurtFx:0,kills:0,deaths:0,role:'atk',
  path:[],think:Math.random()*.2,lx:0,ly:0,stuckT:0,nudgeT:0,working:false,noteT:0,...o}}
/* 守護對象：從房主指定和自願的人裡抽，都沒有就全隊公平抽（含 AI） */
const pool=s=>PL.filter(p=>p.side===s&&(p.want||VIPS.includes(p.id))).map(p=>p.id);
const pickVip=(E,s)=>{const c=pool(s),id=c.length?pick(c):null;return id&&E.find(u=>u.pid===id)||pick(E)};
/* 基地：地圖最左和最右各一間，附近的格子當出生點 */
function mkBase(s,ry){const r=rooms[ry*RX+(s==='h'?0:RX-1)],c0=G.cells.reduce((a,c)=>{const p=cellXY(c),d=Math.hypot(p.x-(r.cx*T+16),p.y-(r.cy*T+16));return d<a[1]?[c,d]:a},[0,1e9])[0],p=cellXY(c0),d=bfs(c0);
  return{side:s,x:p.x,y:p.y,d,spots:G.cells.filter(c=>d[c]>=0&&d[c]<7&&roomOf(c%W,(c/W)|0)===ry*RX+(s==='h'?0:RX-1))}}
function baseSpot(s){const b=G.base[s];let q=null;for(let n=0;n<40;n++){q=cellXY(pick(b.spots));if(!G.humans.some(u=>alive(u)&&dist(u,q)<(n<25?26:12)))break}return q}
/* old：上一回合的 G。隊友、造型、擊倒數和比數會接續，地圖和武器重來；中途進來觀戰的人從這一回合開始上場 */
function startMatch(players,old){
  const conf=okConf(CONF);applyConf(conf);genMap();renderMap();
  const half=N_HUMAN/2,cells=[],E=[],names=shuffle(['小明',...NAMES.slice(1)].filter(n=>!players.some(p=>p.name===n))),cl=shuffle(CLS_KEYS.concat(CLS_KEYS,CLS_KEYS)),sd=bfs(rooms[0].cy*W+rooms[0].cx);let ci=0;
  for(let i=0;i<W*H;i++)if(sd[i]>=0&&!collideW((i%W)*T+T/2,((i/W)|0)*T+T/2,11))cells.push(i);
  G={role:'h',humans:E,ghosts:[],tasks:[],cells,items:[],done:0,exitOpen:false,exits:null,time:0,parts:[],shake:0,pings:[],fts:[],tr:[],show:[],showT:MODE?VSHOW||1:12,win:'',rw:'',brk:0,rd:old?{...old.rd,n:old.rd.n+1}:{n:1,h:0,g:0,t:0},over:false,running:true,ff:false,spectate:false,pulse:0,hb:0,catchFx:0,lootT:10,base:{},diff:pwText(conf),players,solo:players.length===1,conf};
  const ry=(Math.random()*RY)|0;G.base={h:mkBase('h',ry),g:mkBase('g',RY-1-ry)};
  for(const s of['h','g']){const ps=players.filter(p=>p.side===s).slice(0,half),L=[];
    const was=old?old.humans.filter(u=>u.side===s):[],seat=Array(half).fill(null);if(old){was.forEach((u,i)=>{const j=ps.findIndex(p=>p.id===u.pid);if(u.pid&&j>=0)seat[i]=ps.splice(j,1)[0]});for(const p of ps.splice(0)){let i=was.findLastIndex((u,i)=>!seat[i]&&!u.back);if(i<0)i=seat.findLastIndex(q=>!q);if(i>=0)seat[i]=p}}
    for(let i=0;i<half;i++){const p=old?seat[i]:ps[i],b=was[i],same=b&&(p?b.pid===p.id:!b.pid||!!b.back),k=E.length,hp=BASE_HP+conf[s+'_hp'],q=baseSpot(s);const u=mkUnit(k,{side:s,color:TEAM[s].c,cls:p?p.cls:same?b.cls:cl[k%cl.length],name:p?p.name:same?b.name:names[ci++%names.length],pid:p?p.id:null,back:!p&&same?b.back||null:null,kills:same?b.kills:0,k0:same?b.kills:0,deaths:same?b.deaths:0,ai:!p,rem:!!p&&p.id!==ME,x:q.x,y:q.y,lx:q.x,ly:q.y,hp,maxHp:hp});E.push(u);L.push(u)}
    if(MODE){const v=pickVip(L,s);v.vip=true;v.hp=v.maxHp=v.maxHp*VIP_X;v.role='vip';L.filter(u=>u!==v).slice(0,Math.round((half-1)*DEF_K)).forEach(u=>u.role='def')}
    L.forEach((u,i)=>u.sq=(i/3)|0)}
  /* 開場物資兩邊一樣多、種類一樣，離各自基地近的地方各放一份 */
  const near=s=>cells.filter(c=>G.base[s].d[c]<G.base[other(s)].d[c]-3),NH=near('h'),NG=near('g'),first=shuffle(['shotgun','rifle','armor','ammo']).concat(shuffle(['sniper','shotgun','armor','med','med','ammo']));
  for(let i=0;i<Math.ceil(N_LOOT/2);i++){const k=first[i]||rollLoot();for(const L of[NH,NG])spawnLoot(k,L,i<6?s=>G.base[L===NH?'h':'g'].d[s]<22:null)}
  G.player=E.find(e=>e.pid===ME)||E[0];G.cls=G.player.cls;beginView();if(!G.solo)netAll(goMsg())}
function spawnLoot(k,L,ok){k=k||rollLoot();for(let n=0;n<60;n++){const c=pick(L&&L.length?L:G.cells);if(ok&&n<40&&!ok(c))continue;const{x,y}=cellXY(c);if(G.items.some(i=>Math.hypot(i.x-x,i.y-y)<2.5*T)||G.humans.some(u=>alive(u)&&Math.hypot(u.x-x,u.y-y)<(G.time?5:2)*T))continue;G.items.push({k,a:WPN[k].ammo||0,x,y});return}}

/* ---------- 物品 ---------- */

/* ---------- 戰鬥 ---------- */
/* 槍聲：附近的 AI 會往那裡看 */
function noise(u,R){for(const o of G.humans)if(o.ai&&alive(o)&&foe(o,u)&&dist(o,u)<R*T)o.heard={x:u.x+(Math.random()-.5)*80,y:u.y+(Math.random()-.5)*80,t:G.time}}
function hurt(o,d,a,kn,stun,by,k){if(!alive(o)||o.inv>0)return;if(o.arm>0){const k=Math.min(o.arm,d);o.arm-=k;d-=k;ft(o.x+14,o.y-34,'-'+k,'#7fb8ff');if(!o.arm)ft(o.x,o.y-46,'防彈衣破了','#7fb8ff')}o.hp-=d;o.hurtFx=.18;o.hitT=G.time;o.hitA=a+Math.PI;fxP(o.x,o.y-4,{n:7,c:'#c8283c',sp:130,a,spread:1.2,life:.4,sz:2.5,add:false,g:220});if(d)ft(o.x+(Math.random()-.5)*14,o.y-26,'-'+d,'#ff8a80');hitFx(o,by);shakeFor(.25,o);
  if(kn)shove(o,a,kn);if(stun)o.stun=Math.max(o.stun,stun);if(o.hp<=0)die(o,by,k)}
/* 決戰時刻：到了設定的時間就不再復活，死掉就出局；已經在等復活的人還會再出來一次 */
const finalOn=()=>!!(MODE&&FINAL&&G.time>=FINAL);
function die(o,by,k){o.hp=0;o.deaths++;by.kills++;o.useT=0;o.dir={x:0,y:0};o.path=[];o.tgt=null;o.sl[0]=null;o.rlT=o.arm=0;for(let i=1;i<4;i++)if(o.sl[i]&&isGun(o.sl[i].k)&&o.sl[i].a<=0)o.sl[i]=null;else dropSlot(o,i,true);o.state=MODE&&!o.vip&&!finalOn()?'dead':'gone';o.t=RESP;
  addLog(`${by.name} 用${WPN[k].name}打倒了 ${o.vip?'守護對象 ':''}${o.name}`,TEAM[by.side].l,1);fxP(o.x,o.y,{n:18,c:'#8a1c2c',sp:140,life:.7,sz:3,add:false,g:200});sfx(o,14,260,60,.45,.07,'sawtooth')}
/* 手槍子彈無限，但一匣 12 發，打完會自動換彈；換彈時切到別的武器就中斷 */
function reload(u){const s=u.sl[0];if(!s||u.rlT>0||s.a>=WPN.pistol.ammo||u.useT>0)return;u.sel=0;u.rlT=WPN.pistol.rl;sfx(u,4,240,420,.12,.05,'square')}
function fire(u,press){if(u.cdT>0||u.useT>0||u.stun>0)return;const s=held(u);if(!s||u.rlT>0&&s.k==='pistol')return;const W0=WPN[s.k];u.inv=0;
  if(W0.heal){if(!press)return;if(u.hp>=u.maxHp){if(!u.ai)ft(u.x,u.y-30,'血量已滿','#aaa');return}u.useT=W0.use;return}
  if(s.a<=0&&s.k==='pistol')return reload(u);
  if(s.a<=0){if(press){u.cdT=.25;sfx(u,0,900,700,.04,.04,'square');if(!u.ai)ft(u.x,u.y-30,'沒子彈了','#ff8ca0')}return}
  s.a--;u.cdT=W0.cd;u.sw=.12;const hits=new Map();
  for(let p=0;p<(W0.pel||1);p++){const a=u.aim+(Math.random()-.5)*2*W0.spread,c=Math.cos(a),n=Math.sin(a);let D=cast(u.x,u.y,a,W0.range*T,opaque,new Set()),b=null;
    for(const o of G.humans){if(!foe(o,u)||!alive(o))continue;for(const[x,y]of spots(u,o)){const al=(x-u.x)*c+(y-u.y)*n;if(al>0&&al<D&&Math.abs((x-u.x)*n-(y-u.y)*c)<o.r+3){D=al;b=o}}}
    tracer(u.x+c*14,u.y+n*14-2,u.x+c*D,u.y+n*D-2,W0.c);if(b){const h=hits.get(b)||[0,a];h[0]+=W0.dmg;hits.set(b,h)}else fxP(u.x+c*D,u.y+n*D,{n:3,c:'#d8c8a8',sp:70,life:.25,sz:1.6})}
  for(const[o,[d,a]]of hits)hurt(o,d,a,W0.knock,0,u,s.k);
  fxP(u.x+Math.cos(u.aim)*16,u.y+Math.sin(u.aim)*16,{n:6,c:'#ffe6a0',a:u.aim,spread:.6,sp:200,life:.14,sz:2.6});shakeFor(s.k==='shotgun'||s.k==='sniper'?.4:.15,u);
  sfx(u,W0.noise,s.k==='shotgun'?190:s.k==='rifle'?420:s.k==='sniper'?140:330,s.k==='sniper'?30:60,s.k==='shotgun'?.22:s.k==='sniper'?.34:.1,.08,'square');noise(u,W0.noise);if(s.a<=0&&s.k==='pistol')reload(u)}
/* 防彈衣走過去就穿上，不佔格子；還有護甲時，掉了 2 滴以上才會換新的 */
function wear(u,it){if(u.arm>WPN.armor.arm-2)return false;u.arm=WPN.armor.arm;ft(u.x,u.y-30,'防彈衣 +'+u.arm,WPN.armor.c);fxRing(u.x,u.y,26,WPN.armor.c,.4,3);G.items=G.items.filter(x=>x!==it);sfx(u,0,420,700,.12,.05);return true}
/* 守護玩法：在自己基地復活，手上有一把手槍，剛出來 2.5 秒不會受傷（開火就取消） */
function respawn(u){const q=baseSpot(u.side);Object.assign(u,{state:'alive',hp:u.maxHp,x:q.x,y:q.y,lx:q.x,ly:q.y,t:0,inv:SAFE_T,stun:0,cdT:.3,path:[],tgt:null,last:null,heard:null,fleeT:0,think:0,sel:0,rlT:0,arm:0,sl:[pistolNew(),null,null,null]});u.tp++;fxRing(u.x,u.y,44,TEAM[u.side].c,.7)}
/* 位置曝光：守護玩法照設定一直顯示（VSHOW 0）或每隔幾秒顯示一次雙方的守護對象；殲滅玩法只剩 2 人的隊伍每 10 秒曝光一次，才不會一直找不到人 */
function expose(dt){for(const p of G.show)p.t-=dt;G.show=G.show.filter(p=>p.t>0);G.showT-=dt;if(G.showT>0)return;G.showT=MODE?VSHOW||1:10;
  for(const s of['h','g']){const L=living(s),X=MODE?L.filter(u=>u.vip):L.length<=2&&L.length*2<=N_HUMAN/2+1?L:[];if(!MODE||VSHOW)for(const u of X)G.show.push({side:s,x:u.x,y:u.y,t:SHOW_T,v:u.vip?1:0});
    if(X.length)G.known={...G.known,[s]:X.map(u=>({x:u.x,y:u.y,t:G.time}))}}}

/* ---------- 主更新 ---------- */
function step(dt){STEP_DT=dt;if(G.brk>0){G.brk=Math.max(.01,G.brk-dt);if(G.brk<=.01&&!G.nx){G.nx=true;nextRound()}return}G.time+=dt;trailStep();unstack(dt);const E=G.humans;for(const u of E)if(u.rem){u.rx=u.x;u.ry=u.y}
  expose(dt);
  /* 決戰時刻：AI 護衛全部改成進攻；只剩守護對象一個人時，他也會出門打 */
  if(finalOn())for(const u of E)if(u.role==='def'||u.role==='vip'&&u.ai&&alive(u)&&living(u.side).length===1){u.role='atk';u.path=[];u.think=0}
  /* 兩隊輪流先動，同時開槍時才公平 */
  G.odd=!G.odd;for(const u of G.odd?E:E.slice().reverse()){for(const k of['cdT','useT','rlT','inv','stun','hurtFx','sw'])if(u[k]>0){const was=u[k];u[k]=Math.max(0,u[k]-dt);
        if(k==='useT'&&u.useT===0&&was>0&&alive(u)){const s=held(u);if(s&&s.k==='med'){const a=Math.min(WPN.med.heal,u.maxHp-u.hp);u.hp+=a;u.sl[u.sel]=null;ft(u.x,u.y-30,'+'+a,'#5dff9a');fxP(u.x,u.y,{n:12,c:'#5dff9a',sh:'plus',sp:40,up:50,life:1,sz:3,jit:18,drag:1});sfx(u,5,520,780,.2,.06)}}}
    if(u.rlT>0&&u.sel!==0)u.rlT=0;else if(u.rlT===0&&u.rl0&&u.sl[0]){u.sl[0].a=WPN.pistol.ammo;sfx(u,3,420,700,.07,.05,'square')}u.rl0=u.rlT>0;
    if(u.state==='dead'){u.t-=dt;if(u.t<=0)respawn(u);continue}
    if(!alive(u))continue;
    if(G.time<WAKE){u.dir={x:0,y:0};if(u.in)doneIn(u.in);if(!u.ai)u.face=u.aim;continue}
    if(u.ai)aiW(u,dt);else playerU(u);
    if(!u.sl[u.sel])u.sel=0;
    if(u.ai&&!giveWay(u,dt))apart(u);
    if(!u.rem){const sp=uSp(u);if(sp>0){const f=u.face;moveEnt(u,u.dir.x,u.dir.y,sp,dt);if(!u.ai||u.aimOn)u.face=f}}
    for(const it of G.items)if(Math.hypot(it.x-u.x,it.y-u.y)<PICK_R&&!(it.by===u.i&&G.time<it.bt)&&(it.k==='armor'?wear(u,it):takeItem(u,it)))break}
  /* 補充的物資放在離兩邊基地差不多遠的地方，讓兩隊去搶 */
  G.lootT-=dt;if(G.lootT<=0){G.lootT=6;if(G.items.length<N_LOOT){const m=G.mid||(G.mid=G.cells.filter(c=>Math.abs(G.base.h.d[c]-G.base.g.d[c])<16));spawnLoot(Math.random()<.45?pick(['ammo','ammo','med','armor']):null,m)}}
  for(const u of E)if(u.rem&&(Math.abs(u.x-u.rx)>.01||Math.abs(u.y-u.ry)>.01))u.tp++;
  judge()}
/* 勝負：h 藍、g 紅、d 平手 */
function judge(){const lost=s=>MODE?!team(s).some(u=>u.vip&&alive(u)):!living(s).length,a=lost('h'),b=lost('g');let w=a&&b?'d':a?'g':b?'h':'';
  if(!w&&G.time>=TIME_LIMIT){const v=s=>MODE?team(s).filter(u=>u.vip).reduce((n,u)=>n+u.hp/u.maxHp,0)*1e3+team(s).reduce((n,u)=>n+u.kills-u.k0,0):living(s).length*1e4+living(s).reduce((n,u)=>n+u.hp,0),d=v('h')-v('g');w=d>0?'h':d<0?'g':'d';G.byTime=true}
  if(!w)return;
  /* 這一回合結束。還沒有隊伍拿到足夠的回合，就停幾秒再開下一回合；一直平手的話最多打 2 倍回合數 */
  const R=G.rd;G.rw=w;R.t+=G.time;if(w!=='d')R[w]++;const lead=R.h>R.g?'h':R.g>R.h?'g':'d';
  if(Math.max(R.h,R.g)<ROUNDS&&R.n<ROUNDS*2){G.brk=BREAK_T;for(const u of G.humans){u.dir={x:0,y:0};u.useT=0;u.path=[]}sfx(null,0,440,880,.35,.08,'triangle');return}
  if(ROUNDS>1)w=lead;G.win=w;G.over=true;G.running=false;if(!G.solo){G.snapT=0;netAll(snapMsg(true));netAll({t:'end'})}showEnd()}
/* 下一回合：先蓋上過場再產生地圖，朋友那邊同時出現 */
function nextRound(){const g0=G,go=()=>{if(G===g0&&HOST)startMatch(PL.length?PL.map(p=>({...p})):g0.players,g0)};if(window.__fast)return go();loadOn();netAll({t:'load',r:1});setTimeout(()=>{try{go()}finally{loadDone()}},170)}
const newGame=()=>startMatch([{id:ME,name:'你',side:'h',cls:pick(CLS_KEYS)}]);
window.__new=newGame;      // 測試用：全 AI 對打
