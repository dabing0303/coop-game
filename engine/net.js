/* 每個人類留 0.45 秒的走過路線；瞬移、被拉走時清掉，免得抓到殘影 */
function trailStep(){for(const h of[...G.humans,...G.ghosts,...(G.doubles||[])]){const L=h.trail||(h.trail=[]),l=L[L.length-1];if(l&&Math.hypot(l[1]-h.x,l[2]-h.y)>26)L.length=0;L.push([G.time,h.x,h.y]);while(L.length&&L[0][0]<G.time-.45)L.shift()}}
/* 朋友畫面落後的時間＝補間 0.11＋傳送間隔約 0.05＋來回延遲，最多補 0.35 秒 */
const lagOf=g=>{const p=PL.find(q=>q.id===g.pid);return Math.min(.35,.16+Math.max(0,p&&p.ping>0?p.ping:0)/1000)};
/* ---------- 連線：主機運算，朋友端送操作、收快照 ---------- */
const ST=['alive','downed','dead','escaped'],F2=v=>Math.round(v*100)/100,CS=['hidden','idle','carried','done'];
/* 平滑：用對方送出的時間（不是收到的時間）排位置，網路忽快忽慢也不會抖 */
const srcTime=(o,src,at)=>{const d=at-src;if(o.off==null||Math.abs(d-o.off)>400){o.off=d;o.offN=0}else o.off+=(d-o.off)*(o.offN++<20?.2:d<o.off?.04:.02);return src+o.off};
/* 取某個時間點的位置：兩筆之間補間；資料晚到時照原方向往前推，最多 0.08 秒 */
function sampleAt(B,t){let i=B.length-1;while(i>0&&B[i][0]>t)i--;const a=B[i],b=B[i+1];if(b){const k=clamp((t-a[0])/(b[0]-a[0]||1),0,1);return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,b[3]]}
  const p=B[i-1],dt=p?a[0]-p[0]:0;if(!p||dt<8||t<=a[0])return[a[1],a[2],a[3]];const k=Math.min(80,t-a[0])/dt;return[a[1]+(a[1]-p[1])*k,a[2]+(a[2]-p[2])*k,a[3]]}
/* 房主端：朋友的平滑位置；被強制移動時重新開始 */
function remPos(e,delay){if(e.rbTp!==e.tp||!e.rb||!e.rb.length){e.rbTp=e.tp;e.rb=[[performance.now(),e.x,e.y,e.face]]}return sampleAt(e.rb,performance.now()-delay)}
/* 房主畫圖時，朋友用平滑後的位置；畫完換回來，判定仍用原本的位置 */
function draw(t){if(G&&G.fin){render(t);return drawFin()}if(!G||G.remote||G.solo)return render(t);const R=[...G.humans,...G.ghosts].filter(e=>e.rem&&(e.kind==='g'||e.state==='alive')),S=R.map(e=>[e.x,e.y]);R.forEach(e=>{const p=remPos(e,G.spectate?100:50);e.x=p[0];e.y=p[1]});try{render(t)}finally{R.forEach((e,i)=>{[e.x,e.y]=S[i]})}}
const E0=e=>{const p=e.rem&&(e.kind==='g'||e.state==='alive')?remPos(e,50):[e.x,e.y];return[R1(p[0]),R1(p[1]),F2(e.face),F2(e.dir.x),F2(e.dir.y),e.tp]};
/* 自己馬上動，不等主機；其他人延遲 110ms 補間 */
let inT=0;
/* 朋友端送出操作：keys 是這款會用到的一次性按鍵，x 是額外要送的 */
function sendIn(I,dt,keys,x){const P=G.player,p=[...keys].filter(k=>I[k]).join('');inT-=dt;if(!p&&inT>0)return;inT=.045;
  toHost({t:'in',c:Math.round(performance.now()),x:R1(P.x),y:R1(P.y),f:F2(P.aim??P.face),tp:P.tp,d:[F2(I.d.x),F2(I.d.y)],e:I.e?1:0,h:I.f?1:0,s:I.s|0,p,...(I.P?{g:1}:{}),...x});doneIn(I)}
/* 主機收到朋友的操作：檢查過才寫進去。回傳那個人，不能用就是 null */
const numOf=v=>Number.isFinite(+v)?+v:0;
function hostIn(id,m,keys){const e=ent2(id);if(!e||e.ai)return null;const I=e.in||(e.in=blankIn()),n=numOf;I.d={x:clamp(n(m.d[0]),-1,1),y:clamp(n(m.d[1]),-1,1)};I.e=!!m.e;I.f=!!m.h;I.P=!!m.g;I.s=clamp(n(m.s)|0,0,3);for(const k of String(m.p||''))if(keys.includes(k))I[k]=1;e.aim=n(m.f);if(m.r)e.aimD=clamp(n(m.r),0,999);return e}
const ent2=id=>G.humans.find(q=>q.pid===id)||G.ghosts.find(q=>q.pid===id);
/* 快照裡的位置：自己只有被傳送或 force 時才照主機的，其他人排進補間。是自己就回傳 true */
function putUnit(u,a,at,force){if(u===G.player){if(a[5]!==u.tp||force){u.tp=a[5];u.x=a[0];u.y=a[1]}return true}
  const l=u.buf[u.buf.length-1];if(l&&a[5]!==u.tp)u.buf.length=0;u.tp=a[5];u.buf.push([at,a[0],a[1],a[2]]);if(u.buf.length>12)u.buf.shift();u.dir={x:a[3],y:a[4]};return false}
/* 自己在朋友端馬上走，不等主機。go() 回傳 [往哪 x, y, 速度] */
function walkOwn(P,dt,go){while(dt>1e-4){const s=Math.min(.02,dt);dt-=s;const[x,y,v]=go(s);if(v>0)moveEnt(P,x,y,v,s)}if(P.aim!=null)P.face=P.aim}
/* 朋友離開時記住他的選擇；訊息要讓所有人看到 */
const KEEP={},note=(t,c)=>{const r=REC;REC=!G.solo;addLog(t,c,1);REC=r};
addEventListener('message',e=>{if(e.source!==parent)return;const m=e.data;
  if(m.t==='init'){setShots(m.shots);HOST=m.host;ME=m.me;CODE=m.code;drawTabs(m.games||[],m.k);$('newsBtn').classList.toggle('fresh',!!m.news);const q=m.keep;if(HOST&&q){CONF=okConf(q.c);SPEC=q.s==='team'?'team':'all';KEPT=q.pl;if(GAME.load)GAME.load(q)}if(HOST)useMap(m.map)}
  else if(m.t==='add'){const q=PHASE==='play'&&G&&!G.remote&&m.key?[...G.humans,...G.ghosts].find(q=>q.ai&&q.back===m.key):null,was=q?{side:GAME.keepSide?q.side||q.kind:'h',cls:q.cls}:KEEP[m.key]||KEPT[m.id]||{side:'h',cls:CLS_KEYS[PL.length%CLS_KEYS.length]};
    const full=was.side==='g'&&PL.filter(p=>p.side==='g').length>=N_GHOST;PL.push({id:m.id,key:m.key,name:m.name,side:full?'h':was.side,cls:full?CLS_KEYS[0]:was.cls,ready:false,want:!!was.want,ping:-1});
    if(q){Object.assign(q,{pid:m.id,ai:false,rem:true,name:m.name,in:blankIn(),path:[],...GAME.seize(),dir:{x:0,y:0},rb:null,off:null,back:null});q.tp++;note(`${m.name} 重新連上了`,'#5dff9a')}
    /* 比賽中才進來的人先觀戰。房主原本單人玩時不會送畫面出去，有人來看就開始送 */
    const live=PHASE==='play'&&G&&!G.remote&&G.running;if(live&&!q&&m.id!=='host'){G.solo=false;G.ff=false;G.paused=false;note(`${m.name} 進來觀戰`,'#7fe0ff')}
    pushLobby();if(q||live&&m.id!=='host')netTo(m.id,goMsg())}
  else if(m.t==='left'){const w=PL.find(p=>p.id===m.id);if(w&&w.key)KEEP[w.key]={side:w.side,cls:w.cls};PL=PL.filter(p=>p.id!==m.id);if(GAME.onLeft)GAME.onLeft(m.id);if(G&&!G.remote)for(const q of[...G.humans,...G.ghosts])if(q.pid===m.id){if(G.running)note(`${q.name} 斷線，先由 AI 接手`,'#ffb347');q.back=w&&w.key;q.ai=true;q.rem=false;q.dir={x:0,y:0};q.pid=null;q.think=0;q.path=[];q.lx=q.x;q.ly=q.y;if(GAME.release)GAME.release(q)}pushLobby()}
  else if(m.t==='newsSeen')$('newsBtn').classList.remove('fresh');
  else if(m.t==='ping'){const p=PL.find(q=>q.id===m.id);if(p)p.ping=m.n}
  else if(m.t==='net'){NETINFO=m.s;pushLobby();if(!HOST)renderMenu()}
  else if(m.t==='tick'){const n=performance.now();if(HOST&&G&&G.running&&!G.paused&&!G.solo&&n-lastSim>120){runHost(Math.min(.3,(n-lastSim)/1000));lastSim=n}}      // 房主切到別的分頁時也要繼續跑
  else if(m.t==='from'){if(m.m&&m.m.t==='pk')parkIn(m.id,m.m.k);else fromGuest(m.id,m.m)}
  else if(m.t==='host'){const q=m.m;
    if(q.t==='lb'){PL=q.ps;CONF=okConf(q.c);SPEC=q.sp==='team'?'team':'all';if(GAME.load)GAME.load(q);PHASE=q.ph;if(PHASE==='lobby'&&G)closeGame();if(!G)renderMenu()}
    else if(q.t==='load'){if(!G||q.r)loadOn()}
    else if(q.t==='go'){$('rulesM').style.display='none';buildReplica(q);loadDone();if(G&&G.watch){ban('比賽進行中','你先觀戰，等這場結束就能一起玩','#ffd98a')}}
    else if(q.t==='s'){applySnap(q);pkSnapIn(q)}
    else if(q.t==='end'&&G){G.running=false;playFin(q.f)}}});
/* 觀戰的人不在場上，用一個替身當「自己」：什麼都不能做，只負責記位置（聲音遠近） */
const watcher=(u,state)=>({...u,buf:[],path:[],dir:{x:0,y:0},i:-1,pid:ME,ai:false,king:false,item:null,name:'觀戰',state});
const specHint=t=>G.watch?'比賽進行中，先觀戰。等這場結束就能一起玩':t;
/* ---------- 每款共用的收送 ---------- */
/* 事件裡用編號代表人：-1 沒有、字串是陣營、100 以上是 G.ghosts */
const eid=e=>e==null?-1:typeof e==='string'?e:e.gi!=null?100+e.gi:e.i??(e.x!=null?[Math.round(e.x),Math.round(e.y)]:-1),ent=c=>typeof c==='string'?c:Array.isArray(c)?{x:c[0],y:c[1],kind:'o'}:c>=100?G.ghosts[c-100]:G.humans[c];
const forMe=w=>w==null||w===G.player||typeof w==='string'&&w===sideOf(G.player);
/* 房主收到朋友的位置：順便留一份帶時間的紀錄，畫面才平滑 */
function moveIn(e,m){const n=v=>Number.isFinite(+v)?+v:0;e.x=clamp(n(m.x),T,W*T-T);e.y=clamp(n(m.y),T,H*T-T);if(e.rbTp!==e.tp||!e.rb){e.rb=[];e.rbTp=e.tp}const at=performance.now(),st=m.c?srcTime(e,n(m.c),at):at,l=e.rb[e.rb.length-1];if(!l||st>l[0]){e.rb.push([st,e.x,e.y,n(m.f)]);if(e.rb.length>12)e.rb.shift()}}
function readMap(m){PKIN=m.pk||null;MAPK=m.mk||0;setSize(...MAPS[MAPK].size||[]);FL=m.fl&&m.fl.map(r=>[...r]);OB=m.ob&&m.ob.map(r=>[...r]);grid=m.grid.map(r=>Uint8Array.from(r,Number));rooms=m.rooms.map(([x0,y0])=>({x0,y0,cx:x0+(RW>>1),cy:y0+(RH>>1)}));gridVer++}
/* 朋友端重播房主那邊發生的特效、聲音、訊息；onExit 收到出口打開 */
function playEvents(ev,onExit){const un=v=>v===null?undefined:v;for(const e of ev){const k=e[0];if(k==='p')fxP(e[1],e[2],e[3].tg!=null?{...e[3],tg:ent(e[3].tg)}:e[3]);else if(k==='r')fxRing(...e.slice(1).map(un));else if(k==='f')ft(e[1],e[2],e[3],e[4]);else if(k==='l')addLog(e[1],e[2],1,e[3]===-1?null:ent(e[3]));
    else if(k==='t')sfx(e[1]===-1?null:ent(e[1]),e[2],...e.slice(3).map(un));else if(k==='s')snd(e[1],e[2]===-1?null:ent(e[2]),e[3],e[4]);else if(k==='c')hitFx(ent(e[1]),ent(e[2]));else if(k==='k')shakeFor(e[1],...e[2].map(ent));else if(k==='b')tracer(e[1],e[2],e[3],e[4],e[5]);else if(k==='x'&&onExit)onExit(e)}}
/* 朋友端移動其他人：延遲 110ms 補間。near(e) 為真的（會抓人的）改成預測到「現在」，才不會看起來還有距離就被抓 */
function followAll(dt,near){if(!G.watch)rideTrain(dt,[G.player]);const P=G.player,now=performance.now();for(const e of G.ghosts.length?[...G.humans,...G.ghosts]:G.humans){if(e===P||!e.buf.length)continue;const pre=!!(near&&near(e)),p=sampleAt(e.buf,now+(pre?20:-110));
    if(pre&&e.sm===e.tp&&Math.hypot(p[0]-e.x,p[1]-e.y)<60&&!opaque(tile(p[0]),tile(p[1]))){const k=1-Math.exp(-dt*22);e.x+=(p[0]-e.x)*k+(e.vx||0)*dt*(1-k);e.y+=(p[1]-e.y)*k+(e.vy||0)*dt*(1-k)}else if(!pre||!opaque(tile(p[0]),tile(p[1]))){e.x=p[0];e.y=p[1]}
    if(pre){const B=e.buf,b=B[B.length-1],a=B[B.length-2],d=a?(b[0]-a[0])/1000:0;e.vx=d>.01?(b[1]-a[1])/d:0;e.vy=d>.01?(b[2]-a[2])/d:0}e.sm=pre?e.tp:-1;e.face=p[2]}}
