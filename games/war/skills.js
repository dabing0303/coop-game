/* ========== 強化亂鬥：三選一強化（遊戲設定的「強化亂鬥」打開才有） ==========
   每個人各選各的，拿到的留到整場結束，同一種最多拿兩次。兩種玩法都是每回合開打前選一次，打到一半不會跳出來。
   u.pk 已有的強化 {代號:次數}、u.of 現在可以選的、u.ofT 還剩幾秒。數值都在 PKS 的 v：[拿一次, 拿兩次]。
   槍本身的傷害和發數是訂死的，不在這裡改；強化只是加在人身上 */
const PICK_T=10,PICK_SEE=3,PK_MAX=2;
const PKS={
  hp:{n:'強壯',c:'#ff8a7a',v:[2,4],d:['血量上限 +2','血量上限再 +2，總共 +4']},
  fast:{n:'快手',c:'#ffe08c',v:[.35,.6],sp:[.1,.2],d:['走路快 10%，換彈和包紮快 35%','走路總共快 20%，換彈和包紮總共快 60%']},
  mag:{n:'大彈匣',c:'#d6b45a',v:[.5,1],d:['每匣子彈多 50%','每匣子彈變兩倍']},
  leech:{n:'吸血',c:'#e8506a',v:[3,6],d:['打倒一個人回 3 滴血','打倒一個人總共回 6 滴血']},
  shd:{n:'盾牌',c:'#8fb4d8',v:[4,7],cd:[12,8],d:['自動擋住正面的攻擊，擋 4 滴會破，12 秒後恢復。只能用手槍，射速慢 30%、走路慢 10%','盾牌擋 7 滴才會破，8 秒就恢復']},
  gpi:{n:'手槍手',c:'#9fc4e8',v:[.3,.3],d:['手槍射速快 30%','手槍每發傷害再 +1']},
  gsn:{n:'狙擊手',c:'#c9a0ff',g:'sniper',m:2,v:[0,.3],d:['每次上場都有狙擊槍，不能丟掉','狙擊槍 30% 機率爆頭，直接打倒（守護對象改成雙倍傷害）']},
  gsg:{n:'霰彈手',c:'#ffb36b',g:'shotgun',v:[0,.35],d:['每次上場都有霰彈槍，不能丟掉','霰彈槍 35% 機率把人轟飛，暈 1 秒']},
  grf:{n:'步槍手',c:'#b6e08a',g:'rifle',v:[0,.2],d:['每次上場都有步槍，不能丟掉','步槍射速快 20%']},
  ice:{n:'冰凍彈',c:'#7fe0ff',el:1,v:[.2,.35],d:['打中可能凍住敵人，走路和開槍慢 20%，持續 2 秒','凍住的敵人慢 35%']},
  fire:{n:'火焰彈',c:'#ff8a3a',el:1,v:[2,3],d:['打中可能點燃敵人，每秒扣 1 滴，燒 2 秒','點燃的敵人會燒 3 秒']},
  zap:{n:'雷電彈',c:'#ffe14a',el:1,v:[1,2],d:['打中可能放電，電到 3 格內另一個敵人，扣 1 滴','放電會電到 2 個敵人']},
  crit:{n:'暴擊',c:'#ffd24a',v:[.15,.3],d:['每一槍 15% 機率雙倍傷害','每一槍 30% 機率雙倍傷害']},
  bounce:{n:'彈跳',c:'#9ff0c8',v:[.5,1],d:['每一槍 50% 機率打到牆會反彈','子彈打到牆一定會反彈']},
  pierce:{n:'穿透',c:'#c9a0ff',v:[.5,1],d:['每一槍 50% 機率打穿一個人','子彈一定會打穿一個人']},
  boom:{n:'爆裂',c:'#ff7a3a',v:[.65,1],d:['打倒人時 65% 機率爆炸，炸傷旁邊的敵人','打倒人時一定會爆炸，炸傷旁邊的敵人']},
  undy:{n:'不死',c:'#f2ead8',v:[.25,.4],d:['該倒下時 25% 機率留 1 滴血','該倒下時 40% 機率留 1 滴血']},
  rage:{n:'狂暴',c:'#ff5a4a',v:[.25,.45],d:['血剩一半以下時，射速和走路快 25%','血剩一半以下時，射速和走路快 45%']},
  aid:{n:'醫護',c:'#5dff9a',v:[2,1],d:['自己和附近的隊友 1 秒沒受傷，就每 2 秒回 1 滴血','變成每 1 秒回 1 滴血']},
  dodge:{n:'閃避',c:'#c8f0ff',v:[.15,.25],d:['15% 機率完全躲掉一槍','25% 機率完全躲掉一槍']}};
/* 屬性子彈：每把槍的觸發率，射得越慢越容易觸發（大約都是連續打中 1 秒左右觸發一次） */
const ELP={sniper:1,shotgun:.8,pistol:.4,rifle:.15},ZAP={r:3,dmg:1},AID={r:5,wait:1};
const PKK=Object.keys(PKS),BOOM={r:2.5,dmg:4},BURN=1,SHD_SLOW=.9,SHD_RATE=.7,ICE_T=2;
const pkOn=()=>!!(G&&G.conf&&G.conf.pk),pkLv=(u,k)=>u&&u.pk&&u.pk[k]|0,pkV=(u,k)=>{const n=pkLv(u,k);return n?PKS[k].v[n-1]:0};
const rageOf=u=>u.hp<=u.maxHp/2?pkV(u,'rage'):0;
/* 開槍間隔要除以這個 */
const pkRate=(u,k)=>(1+(k==='rifle'?gunUp(u,k):k==='pistol'?pkV(u,'gpi'):0))*(1+rageOf(u))*(pkLv(u,'shd')?SHD_RATE:1)*(u.icT>0?1-u.icV:1);
const pkSp=u=>{const n=pkLv(u,'fast');return(1+(n?PKS.fast.sp[n-1]:0))*(1+rageOf(u))*(pkLv(u,'shd')?SHD_SLOW:1)*(u.icT>0?1-u.icV:1)};      // 走路速度：快手、狂暴變快，拿盾牌、中了冰凍彈變慢
const magOf=(u,k)=>Math.round(WPN[k].ammo*(1+pkV(u,'mag'))),hasteOf=u=>1-pkV(u,'fast');
/* 拿了盾牌就不會抽到綁定槍的卡，反過來也一樣 */
const clash=(u,k)=>k==='shd'?!!(pkLv(u,'gsn')||pkLv(u,'gsg')||pkLv(u,'grf')):!!(PKS[k].g&&pkLv(u,'shd'));
/* 發牌：拿滿的不會再出現。輸的隊伍下一回合多一張 */
function pkDeal(u,n){const L=shuffle(PKK.filter(k=>pkLv(u,k)<PK_MAX&&!clash(u,k))).slice(0,n);if(!L.length)return;u.of=L;u.ofT=PICK_T;u.ofW=1+Math.random()*2.5;u.ofS=null;G.pkD=true}
function pkTake(u,k){if(!u.of||!u.of.includes(k))return false;u.of=null;u.ofT=0;u.pk={...u.pk,[k]:pkLv(u,k)+1};G.pkD=true;
  /* 馬上生效的部分 */
  if(k==='hp'){u.maxHp+=2;if(alive(u))u.hp+=2}
  if(alive(u)){if(k==='mag'&&u.sl[0])u.sl[0].a=magOf(u,'pistol');if(k==='shd')pkShd(u);if(PKS[k].g)pkGun(u);
  }
  if(!u.ai)addLog(`${u.name} 拿到「${PKS[k].n}」`,PKS[k].c,1);return true}
/* 綁定的槍：每次上場都有（m 是帶幾匣）；不能丟、不能換掉，死了也不會掉在地上 */
const GPK=Object.fromEntries(PKK.filter(k=>PKS[k].g).map(k=>[PKS[k].g,k])),bound=(u,s)=>!!(s&&(WPN[s.k].tool||GPK[s.k]&&pkLv(u,GPK[s.k])));      // 不能丟也不能換的：強化給的槍、守護對象的工具
const gunUp=(u,k)=>GPK[k]&&pkLv(u,GPK[k])>1?PKS[GPK[k]].v[1]:0;      // 第二次拿：這把槍自己的強化
function pkGun(u){if(pkLv(u,'shd'))return;for(const k in GPK)if(pkLv(u,GPK[k])&&!u.sl.some(s=>s&&s.k===k)){const i=u.sl.findIndex(s=>!s);if(i>0)u.sl[i]={k,a:magOf(u,k)*(PKS[GPK[k]].m||1)}}}
/* 盾牌固定在第 2 格 */
function pkShd(u){u.sl[1]={k:'shield',a:0};u.shH=pkV(u,'shd');u.shC=0}
/* 每次上場（新回合、復活）要帶的東西 */
function pkKit(u){if(!u.pk)return;u.und=false;u.sl[0].a=magOf(u,'pistol');if(pkLv(u,'shd'))pkShd(u);pkGun(u)}
/* 電腦選強化：跟手上已有的搭配、看自己的角色，加一點隨機，不會永遠選最強的 */
function pkAI(u){const Wt={hp:1.1,fast:1,mag:.95,leech:1.05,shd:1,gpi:pkLv(u,'shd')?1.35:.9,gsn:1,gsg:1,grf:1,ice:1,fire:1,zap:1,rage:1,aid:1,dodge:1.05,crit:1.1,bounce:.95,pierce:.95,boom:1,undy:1},v=k=>Wt[k]*(pkLv(u,k)?1.35:1)*(u.vip?({hp:2,dodge:1.8,shd:1.7,aid:1.6,undy:2,leech:.6,boom:.6})[k]||1:1)*(k==='fast'&&pkLv(u,'mag')?.7:1)*(k==='boom'&&pkLv(u,'leech')||k==='leech'&&pkLv(u,'boom')?1.3:1)*(.6+Math.random()*.8);
  return u.of.reduce((a,k)=>{const q=v(k);return q>a[1]?[k,q]:a},[u.of[0],-1])[0]}
/* 回傳 true 代表還在開場選強化，比賽先不動 */
function pkTick(dt){if(!pkOn())return false;
  for(const u of G.humans)if(u.of){u.ofT-=dt;if(u.ai&&(u.ofW-=dt)<=0)pkTake(u,pkAI(u));else if(u.ofT<=0)pkTake(u,pick(u.of))}
  if(G.pick>0){if(G.pick>PICK_SEE&&!G.humans.some(u=>u.of))G.pick=PICK_SEE;/* 都選完了，留幾秒看大家選了什麼 */G.pick=Math.max(0,G.pick-dt);return true}
  return false}
/* 盾牌：擋正面 a 方向打過來的傷害。傳回擋掉幾滴，超過的會穿過去；cd 秒沒再擋到就恢復全滿（破掉也是） */
const SHD_ARC=1.1;
function pkBlock(u,d,a){if(!(u.shH>0)||u.stun>0)return 0;const q=Math.atan2(Math.sin(a+Math.PI-u.aim),Math.cos(a+Math.PI-u.aim));if(Math.abs(q)>SHD_ARC)return 0;d=Math.min(d,u.shH);
  u.shH-=d;u.shC=PKS.shd.cd[pkLv(u,'shd')-1];u.hitT=G.time;u.hitA=a+Math.PI;const x=u.x+Math.cos(u.aim)*13,y=u.y+Math.sin(u.aim)*13-3,c=PKS.shd.c;fxP(x,y,{n:5,c:'#fff',sp:110,life:.2,sz:2});
  if(u.shH<=0){ft(u.x,u.y-44,'盾牌破了',c);fxP(x,y,{n:16,c,sp:150,life:.6,sz:4,add:false,g:200});sfx(u,8,300,120,.25,.08,'sawtooth')}else{ft(u.x+12,u.y-32,'-'+d,c);sfx(u,6,760,520,.07,.05)}return d}
/* 醫護：自己和 AID.r 格內的隊友，AID.wait 秒沒受傷就慢慢回血；附近有兩個醫護只算快的那個 */
function pkAid(u,dt){if(u.hp>=u.maxHp||G.time-(u.hitT??-99)<AID.wait){u.aidT=0;return}let g=0;for(const o of G.humans)if(!foe(o,u)&&alive(o)&&pkLv(o,'aid')&&dist(o,u)<AID.r*T){const v=pkV(o,'aid');if(!g||v<g)g=v}
  if(!g){u.aidT=0;return}u.aidT=(u.aidT||0)+dt;if(u.aidT>=g){u.aidT=0;u.hp++;fxP(u.x,u.y-6,{n:3,c:PKS.aid.c,sh:'plus',sp:14,up:34,life:.8,sz:2.6,jit:14,drag:1})}}
/* 每一步：盾牌恢復、燃燒、醫護 */
function pkStep(u,dt){if(u.shC>0){u.shC=Math.max(0,u.shC-dt);if(!u.shC){if(u.shH<=0)fxRing(u.x,u.y,24,PKS.shd.c,.4,3);u.shH=pkV(u,'shd')}}
  pkAid(u,dt);
  if(u.brT>0){u.brT=Math.max(0,u.brT-dt);u.brN-=dt;if(u.brN<=0){u.brN+=BURN;hurt(u,1,(u.hitA||0)-Math.PI,0,0,G.humans[u.brB],'burn')}}}
/* 閃避：只躲得掉槍，整槍算一次（霰彈也是）；爆炸、燃燒、放電躲不掉。躲掉就沒有擊退和屬性效果 */
function pkDodge(u,k,a){if(!WPN[k]||!isGun(k)||!(Math.random()<pkV(u,'dodge')))return false;const c=PKS.dodge.c;ft(u.x,u.y-40,'閃避！',c);for(const s of[-1,1])fxP(u.x,u.y-4,{n:5,c,a:a+s*Math.PI/2,spread:.4,sp:150,life:.25,sz:2.6});u.hitT=G.time;u.hitA=a+Math.PI;return true}
/* 防彈衣隨回合變多（只有強化亂鬥）：第 2 回合起每隊每回合多一件，最多多 4 件 */
const pkVest=()=>G.conf.pk?Math.min(4,G.rd.n-1):0;
/* 走過去撿東西：大彈匣對「新的」槍和彈藥盒有效，自己丟掉再撿不會變多（丟出來的有 by） */
function pkPick(u,it,force){if(pkLv(u,'shd')&&isGun(it.k))return false;const m=pkV(u,'mag');if(!m)return takeItem(u,it,force);
  if(isGun(it.k)&&it.by==null){const a=it.a;it.a=Math.round(a*(1+m));const ok=takeItem(u,it,force);if(!ok)it.a=a;return ok}
  const ok=takeItem(u,it,force);if(ok&&it.k==='ammo')for(const s of u.sl)if(s&&isGun(s.k)&&!WPN[s.k].inf)s.a=Math.min(WPN[s.k].max,s.a+Math.round(WPN[s.k].box*m));return ok}
/* 一段子彈路線：傳回打到誰（由近到遠，最多 n 個）、停在多遠、是不是撞到牆 */
function pkRay(u,x,y,a,R,n,skip,lag){const c=Math.cos(a),s=Math.sin(a),W0=cast(x,y,a,R,opaque,new Set()),L=[];
  for(const o of G.humans){if(!foe(o,u)||!alive(o)||skip.has(o))continue;let b=1e9;for(const[X,Y]of lag?spots(u,o):[[o.x,o.y]]){const al=(X-x)*c+(Y-y)*s;if(al>0&&al<W0&&al<b&&Math.abs((X-x)*s-(Y-y)*c)<o.r+3)b=al}if(b<1e9)L.push([b,o])}
  L.sort((p,q)=>p[0]-q[0]);const hs=L.slice(0,n),stop=hs.length===n;return{hs,D:stop?hs[n-1][0]:W0,wall:!stop&&W0<R-.01}}
/* 爆裂：打倒的人身上炸開，隔著牆炸不到 */
function pkBoom(o,by){const R=BOOM.r*T;fxRing(o.x,o.y,R,'#ffb36b',.45,6);fxRing(o.x,o.y,R*.6,'#ff6a2a',.35,8);fxP(o.x,o.y,{n:34,c:'#ff8a3a',sp:230,life:.5,sz:4});fxP(o.x,o.y,{n:16,c:'#4a3a40',sh:'smoke',add:false,sp:60,life:1,sz:5,grow:10});ft(o.x,o.y-50,'爆裂！','#ff9a4a');snd('gun_shotgun',o,14);shakeFor(.6,by);
  for(const q of G.humans)if(q!==o&&foe(q,by)&&alive(q)&&dist(q,o)<R+q.r&&los(o.x,o.y,q.x,q.y))hurt(q,BOOM.dmg,Math.atan2(q.y-o.y,q.x-o.x),10,0,by,'boom')}
/* 屬性子彈：打中一個人判定一次，三種各自判定；被盾牌擋掉就沒有。不會疊加，再觸發只是重新計時 */
function pkEl(u,o,k){const p=ELP[k];if(!p)return;const on=e=>pkLv(u,e)&&Math.random()<p;
  if(on('ice')&&alive(o)){const v=pkV(u,'ice');if(!(o.icT>0))fxP(o.x,o.y,{n:8,c:PKS.ice.c,sp:90,life:.4,sz:2.4});o.icV=o.icT>0?Math.max(o.icV,v):v;o.icT=ICE_T}
  if(on('fire')&&alive(o)){if(!(o.brT>0))o.brN=BURN;o.brT=Math.max(o.brT||0,pkV(u,'fire')+.03);o.brB=u.i;fxP(o.x,o.y,{n:8,c:PKS.fire.c,sp:70,up:30,life:.4,sz:3})}
  if(on('zap')){const L=G.humans.filter(q=>q!==o&&foe(q,u)&&alive(q)&&!(q.inv>0)&&dist(q,o)<ZAP.r*T&&los(o.x,o.y,q.x,q.y)).sort((a,b)=>dist(a,o)-dist(b,o)).slice(0,pkV(u,'zap'));for(const q of L){bolt(o.x,o.y-6,q.x,q.y-6);hurt(q,ZAP.dmg,Math.atan2(q.y-o.y,q.x-o.x),0,0,u,'zap')}if(L.length)sfx(o,9,1400,300,.12,.06,'sawtooth')}}
/* 一道閃電：折四段，連線時跟子彈線一起送 */
function bolt(x,y,X,Y){const n=4,a=Math.atan2(Y-y,X-x)+Math.PI/2;for(const c of[PKS.zap.c,'#fff6c0']){let px=x,py=y;for(let i=1;i<=n;i++){const f=i/n,w=i<n?(Math.random()-.5)*26:0,qx=x+(X-x)*f+Math.cos(a)*w,qy=y+(Y-y)*f+Math.sin(a)*w;tracer(px,py,qx,qy,c);px=qx;py=qy}}fxP(X,Y,{n:6,c:PKS.zap.c,sp:120,life:.25,sz:2.2})}
/* 自己選：按 1～4 或點卡片 */
function pkMine(i){const P=G.player;if(!P.of||P.ofS||!P.of[i])return false;const k=P.of[i];P.ofS=k;sfx(P,0,660,990,.16,.07);if(HOST&&!G.remote)pkTake(P,k);else toHost({t:'up',k});return true}
/* 連線：每個人的強化壓成一串數字，順序照 PKK */
const pkPack=()=>G.humans.map(u=>[PKK.map(k=>pkLv(u,k)).join(''),u.of?u.of.map(k=>PKK.indexOf(k)):0]);
const pkLoad=L=>L.forEach(([s,o],i)=>{const u=G.humans[i];if(!u)return;u.pk={};[...s].forEach((n,j)=>{if(+n)u.pk[PKK[j]]=+n});const of=o?o.map(j=>PKK[j]):null;if(!of||!u.of||of.join()!==u.of.join())u.ofS=null;u.of=of});
