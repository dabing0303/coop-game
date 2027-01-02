let CUR=null;
const lvOf=h=>{const x=h.xp||0;let l=1;while(l<LV_MAX&&x>=XP_T[l])l++;return l};
const xpPct=h=>{const l=lvOf(h);if(l>=LV_MAX)return 100;const a=XP_T[l-1],b=XP_T[l];return Math.floor(((h.xp||0)-a)/(b-a)*100)};
const hLv=()=>CUR?1+(lvOf(CUR)-1)*2:1;      // 每級效果加倍
const boostMul=()=>1.55+0.06*(hLv()-1);
const boostDur=()=>1.4+0.22*(hLv()-1);
const boostCd=()=>Math.max(6,12-1*(hLv()-1));
const blinkCd=()=>Math.max(10,23-0.9*(hLv()-1));
const stealthDur=()=>3.2+0.3*(hLv()-1);
const stealthCd=()=>Math.max(7,17-1*(hLv()-1));
const LEAP_T=.28,WARD_R=2.2;
const leapDist=()=>3+0.25*(hLv()-1);
const leapCd=()=>Math.max(6,12-0.9*(hLv()-1));
const chargeDur=()=>0.9+0.1*(hLv()-1);
const chargeMul=()=>1.9+0.05*(hLv()-1);
const chargeCd=()=>Math.max(7,13-0.9*(hLv()-1));
const wardDur=()=>3+0.3*(hLv()-1);
const wardCd=()=>Math.max(10,18-1*(hLv()-1));
const snareDur=()=>1.2+0.1*(hLv()-1);
const snareCd=()=>Math.max(3,5-0.4*(hLv()-1));
const BAR_R=.95;
const barrierDur=()=>4+0.3*(hLv()-1);
const barrierCd=()=>Math.max(6,12-0.8*(hLv()-1));
const flareDur=()=>4+0.3*(hLv()-1);
const flareCd=()=>Math.max(8,14-0.8*(hLv()-1));
const LV_HP=1,LV_VIS=.3,LV_SPD=.02;
const hVis=h=>HVIS+(h.cls==='scout'?2:0)+(lvOf(h)-1)*LV_VIS;
const repelCd=()=>Math.max(5,8.5-0.8*(hLv()-1));
const repelDist=()=>3.5+0.2*(hLv()-1);
/* 替身：騙得到人但不能當成免死金牌，所以冷卻是最長的一級、撲空只停頓一下 */
const DBL={t:3,stun:.8,fool:.55,down:10,crawl:.24};
const doubleCd=()=>Math.max(12,22-0.9*(hLv()-1));
/* 監視器：max 最多幾台、R 拍得到幾格、see 鬼走多近才看得到它、gap 兩台至少隔幾格 */
const CAM={max:3,R:5,see:4,gap:3,linger:.5};
const camCd=()=>Math.max(5,10-.8*(hLv()-1));
const camsOf=h=>G.cams.filter(c=>c.owner===h);
function placeCam(h){if(G.cams.some(c=>dist(c,h)<CAM.gap*T)){if(!h.ai)ft(h.x,h.y-34,'離另一台太近','#aaa');return false}
  const mine=camsOf(h);if(mine.length>=CAM.max)G.cams.splice(G.cams.indexOf(mine[0]),1);const used=camsOf(h).map(c=>c.n);let n=1;while(used.includes(n))n++;
  G.cams.push({x:h.x,y:h.y+4,n,owner:h,age:0,on:false,quiet:0});G.camN=(G.camN||0)+1;snd('reload',h,4);sfx(h,4,900,1300,.12,.04);if(!h.ai)addLog(`${n} 號監視器裝好了，畫面在右邊`,'#7fe0ff',1,h);return true}
const camSpots=(c,g)=>g.lurkT<=0&&g.down<=0&&dist(c,g)<CAM.R*T&&los(c.x,c.y,g.x,g.y);
function camStep(dt){for(const g of G.ghosts)g.camT=Math.max(0,(g.camT||0)-dt);
  for(const c of G.cams){c.age+=dt;c.quiet=Math.max(0,c.quiet-dt);if(c.age<.5||G.time<GRACE)continue;const L=G.ghosts.filter(g=>camSpots(c,g)),was=c.on;c.on=L.length>0;for(const g of L)g.camT=Math.max(g.camT,CAM.linger);
    if(c.on&&!was&&c.quiet<=0){c.quiet=6;G.camHit=(G.camHit||0)+1;if(!c.owner.ai){addLog(`${c.n} 號監視器拍到「${gC(L[0]).name}」`,'#ffb347',1,c.owner);sfx(c.owner,0,1200,1200,.09,.06,'square')}}}}
/* 鬼揮爪沒打到人，但前面有監視器：打壞它 */
const camNear=(g,r)=>G.cams.filter(c=>dist(c,g)<r&&gSeesP(g,c)).sort((a,b)=>dist(a,g)-dist(b,g))[0];
function smashCam(g){const c=G.cams.filter(c=>dist(c,g)<g.r+30&&los(g.x,g.y,c.x,c.y)).sort((a,b)=>dist(a,g)-dist(b,g))[0];if(!c||dist(c,g)>g.r+8&&clawAng(g,Math.atan2(c.y-g.y,c.x-g.x))>CLAW.arc)return false;G.cams.splice(G.cams.indexOf(c),1);G.camOut=(G.camOut||0)+1;
  fxP(c.x,c.y-8,{n:20,c:'#7fe0ff',sh:'line',sp:220,life:.4,sz:2});fxP(c.x,c.y-6,{n:12,c:'#3a3f4c',sp:120,life:.7,sz:3,add:false,g:260});fxRing(c.x,c.y-6,26,'#7fe0ff',.35,3);snd('smash',c,9);ft(c.x,c.y-26,'打壞了','#7fe0ff');
  if(!c.owner.ai)addLog(`${c.n} 號監視器被「${gC(g).name}」打壞了`,'#ff8c5a',1,c.owner);return true}
const downMax=h=>DOWN_T+(h.cls==='stunt'?DBL.down:0);
const bodies=()=>G.doubles.length?[...G.humans,...G.doubles]:G.humans;      // 鬼眼中的「人」：真人加上替身
const skillCdMax=h=>({cam:camCd,double:doubleCd,boost:boostCd,blink:blinkCd,stealth:stealthCd,leap:leapCd,charge:chargeCd,ward:wardCd,repel:repelCd,snare:snareCd,barrier:barrierCd,flare:flareCd})[h.skill]();
const phase=h=>h.boostT>0||h.leapT>0||h.chargeT>0;
const inWard=h=>G.wards.some(w=>Math.hypot(h.x-w.x,h.y-w.y)<WARD_R*T);
const gC=g=>GCLS[g.cls];
const gD=g=>g.drain*(gC(g).drainMul||1);
const gH=g=>Math.min(gD(g),40);
const gVis=g=>(GVIS+gC(g).vis+0.07*gH(g)+.2*pw('g','vis'))*(g.blindT>0?g.blindMul:1)*hitVis(g);
const gSpd=g=>GSPD*gC(g).spd*(1+0.008*gH(g))*(1+.015*pw('g','sp'));
const gDmg=g=>Math.min(9+gC(g).dmg,6+gC(g).dmg+Math.floor(gD(g)/12));
const dashCd=g=>{const d=gD(g);return({dash:Math.max(3,7-0.1*d),lurk:Math.max(11,19-0.15*d),hook:Math.max(7,13-0.12*d),web:Math.max(4,7-0.08*d),mush:Math.max(5,8-0.07*d),call:Math.max(12,17-0.12*d),wisp:Math.max(4.5,7.5-0.08*d)})[gC(g).skill]};
const lurkDur=g=>3+0.04*gD(g);
const senseCd=g=>Math.max(10,20-0.3*(gD(g)-15));
const senseDur=g=>3+0.08*(gD(g)-15);
const howlCd=g=>Math.max(10,18-0.3*(gD(g)-25));
const UNLOCK={dash:5,sense:15,howl:25};
const T_RADAR=30,T_EVO=45,RADAR_R=10;
const hasRadar=g=>gD(g)>=T_RADAR,evo=g=>gD(g)>=T_EVO;
const GEVO={wraith:'衝刺冷卻減半，可連續突進',shade:'潛伏延長 50%，潛伏中的攻擊 +3 傷害',butcher:'鉤子射程 9 格、更快，被鉤到的人定身 0.8 秒',hexer:'追魂靈更快，一次放出兩隻',spider:'蛛網最多 5 張，踩到的人先被定住 1 秒',shroom:'一次種 5 朵，中毒延長到 6 秒',mother:'一次叫出 3 隻小鬼，跑得更快'};
const hookR=g=>evo(g)&&g.cls==='butcher'?9:HOOK_R;
const radarList=g=>bodies().filter(h=>h.state==='alive'&&!hidden(h)&&!still(h)&&dist(h,g)<RADAR_R*T);
const ITEMS={heal:{name:'急救包',ic:'✚',c:'#5dff9a',desc:'立即回復 4 血'},speed:{name:'腎上腺素',ic:'»',c:'#7fe0ff',desc:'4 秒內速度 +40%'},smoke:{name:'煙霧彈',ic:'◎',c:'#d6c8ff',desc:'2.5 格內的鬼致盲 3 秒'}},ITEM_KEYS=Object.keys(ITEMS),ITEM_MAX=6;
const gSeesP=(g,p)=>gSees(g,{x:p.x,y:p.y,r:6});
const gRes=g=>Math.min(.5+.02*pw('g','res'),gD(g)*.012+.02*pw('g','res'));
const ccM=g=>1-gRes(g);
const has=(g,s)=>(s==='dash'&&['hexer','spider','shroom'].includes(g.cls))||gD(g)>=UNLOCK[s];
const gSenseR=g=>g.lurkT>0?1.2:g.cls==='shade'?4.6:SENSE_R;
const gEyeR=g=>g.lurkT>0?0:g.cls==='shade'?3.5:EYE_R;
const gDetect=g=>g.lurkT>0?1.1:g.cls==='shade'?HVIS*.67:HVIS;
const nearCargo=h=>G.cargos.find(c=>c.state==='idle'&&Math.hypot(c.x-h.x,c.y-h.y)<24);
function pickCargo(h,c){c.state='carried';c.carrier=h;c.courier=h;h.carry=c;h.working=false;ft(h.x,h.y-30,'搬起'+c.name,c.col);if(!h.ai){addLog(`搬起「${c.name}」，送到小地圖上的 ◇（送達觸發「${CARGO_FX[c.fx].name}」：${CARGO_FX[c.fx].desc}；按 {task} 放下）`,c.col,1,h);sfx(null,0,500,700,.12,.05)}}
function applyCargoFx(c){const k=c.fx;
  if(k==='exorcise'){for(const g of G.ghosts){g.stun=Math.max(g.stun,4);g.dashT=0;ft(g.x,g.y-30,'驅邪！','#ffd36b');fxRing(g.x,g.y,60,'#ffd36b',.9,4)}G.revealT=4+25}
  else if(k==='bless'){for(const h of G.humans){if(h.state==='downed'){h.state='alive';h.revP=0;h.inv=2}if(h.state==='alive'){h.hp=h.maxHp;fxP(h.x,h.y,{n:12,c:'#5dff9a',sh:'plus',sp:40,up:50,life:1,sz:3,jit:18,drag:1})}}}
  else if(k==='toolbox'){G.taskMul=1.25}
  else if(k==='inspire'){for(const h of G.humans)if(h.state==='alive'){h.skillCd=0;h.xp=(h.xp||0)+10;fxP(h.x,h.y,{n:10,c:'#7fe0ff',sh:'star',sp:40,up:80,life:1,sz:2.5,jit:20})}}}
function dropCargo(h){const c=h.carry;if(!c)return;c.state='idle';c.carrier=null;c.x=h.x;c.y=h.y;h.carry=null;if(!h.ai&&h.state==='alive')ft(h.x,h.y-30,'放下','#ccc')}
const BLINK_R=18;
function blink(h){
  const gds=G.ghosts.map(q=>bfs(tIdx(q.x,q.y))),far=i=>Math.min(...gds.map(d=>d[i]<0?999:d[i]));let pool=[];
  const hd=bfs(tIdx(h.x,h.y));
  for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0;if(grid[y][x]===0&&hd[i]>=9&&hd[i]<=BLINK_R&&far(i)>=8)pool.push(i)}
  if(!pool.length)for(let i=0;i<W*H;i++)if(hd[i]>=2&&hd[i]<=BLINK_R+4&&far(i)>=5&&grid[(i/W)|0][i%W]===0)pool.push(i);
  if(!pool.length)return;
  const c=pick(pool);h.blinkFx={x:h.x,y:h.y,age:0};fxP(h.x,h.y,{n:22,c:'#d6a8ff',sh:'star',sp:120,life:.6,sz:2.5});
  h.x=(c%W)*T+T/2;h.y=((c/W)|0)*T+T/2;h.inv=Math.max(h.inv,.6);h.path=[];h.think=0;h.flee=0;h.taskIdx=-1}
function fireArrow(h,snare,g){const a=Math.atan2(g.y-h.y,g.x-h.x),sp=snare?560:460;G.arrows.push({x:h.x,y:h.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:ARROW_RANGE*1.3*T/sp+.2,owner:h,snare});sfx(h,6,1200,500,.12,.05,'triangle')}
const REPEL_R=2.8;
function pushGhost(h,D,stun,g){const a=Math.atan2(g.y-h.y,g.x-h.x);D*=ccM(g);stun*=ccM(g);
  for(let m=0;m<D;m+=4){const nx=g.x+Math.cos(a)*4,ny=g.y+Math.sin(a)*4;if(!collideW(nx,ny,g.r)){g.x=nx;g.y=ny}else if(!collideW(nx,g.y,g.r))g.x=nx;else if(!collideW(g.x,ny,g.r))g.y=ny;else break}
  g.stun=Math.max(g.stun,stun);g.dashT=0;g.path=[];g.think=0;g.repelFx={x:h.x,y:h.y,age:0}}
/* 替身：複製自己，朝 a 方向直直跑。AI 鬼看到分成兩個人時，大約一半會追錯 */
/* 身後：正在走路就是走路的反方向，站著才看面向 */
const backOf=h=>(Math.hypot(h.dir.x,h.dir.y)>.1?Math.atan2(h.dir.y,h.dir.x):h.face)+Math.PI;
function castDouble(h){let a=h.face;if(h.ai||h.auto){const g=nearestGhost(h),my=Math.atan2(h.dir.y,h.dir.x);let bv=-1e9;for(let i=0;i<8;i++){const q=i*Math.PI/4,d=cast(h.x,h.y,q,7*T,opaque,new Set()),v=Math.min(d,5*T)/T+angDiff(q,Math.atan2(g.y-h.y,g.x-h.x))*.8+angDiff(q,my)*.6+Math.random();if(v>bv){bv=v;a=q}}}
  const id=100+h.i,D={...h,i:id,fake:h,hp:h.hp,state:'alive',pid:null,rem:false,in:null,trail:[],aware:null,carry:null,path:[],working:false,reviving:null,inv:0,stealthT:0,boostT:0,leapT:0,chargeT:0,silenceT:0,rootT:0,slow:0,stillT:0,blinkFx:null,face:a,dir:{x:Math.cos(a),y:Math.sin(a)},life:DBL.t+.1*(hLv()-1),wx:h.x,wy:h.y};
  G.doubles=G.doubles.filter(d=>d.fake!==h);G.doubles.push(D);
  for(const g of G.ghosts){const A=g.aware;if(!g.ai||!A)continue;const saw=A[h.i]&&G.time-A[h.i].last<.6;g.dblNo=g.dblNo||{};g.dblNo[id]=false;if(saw){const f=Math.random()<DBL.fool;g.dblNo[id]=!f;A[id]={at:G.time,last:G.time};if(f){A[h.i]={at:G.time+1.1,last:G.time};if(g.chase===h)g.chase=D;g.think=0}}}
  sfx(h,4,500,760,.14,.05,'triangle')}
function popDouble(g,D){if(D.state!=='alive')return;D.state='gone';fxP(D.x,D.y,{n:22,c:'#e8dccb',sh:'smoke',add:false,sp:90,life:.8,sz:5,grow:12});if(!g)return;
  g.stun=Math.max(g.stun,DBL.stun*ccM(g));g.dashT=0;g.lurkT=0;g.think=0;ft(g.x,g.y-40,'是替身！','#ffd35c');sfx(null,0,700,260,.18,.06,'triangle');if(!g.ai)addLog('那是替身！','#ffd35c',1,g);if(!D.fake.ai)addLog(`${gC(g).name}打到你的替身`,'#5dff9a',1,D.fake)}
/* 替身自己跑：只會直走，撞牆就貼著牆 */
function doubleStep(dt){if(!G.doubles.length)return;for(const D of G.doubles){D.life-=dt;if(D.life<=0){popDouble(null,D);continue}moveEnt(D,D.dir.x,D.dir.y,HSPD*D.spd,dt);D.face=Math.atan2(D.dir.y,D.dir.x)}G.doubles=G.doubles.filter(d=>d.state==='alive')}
/* 蛛網：踩到就變慢並曝光，網子用掉 */
const webMax=g=>evo(g)?WEB.evo:WEB.max;
function webStep(dt){webTouch(dt,bodies,h=>h.state==='alive'&&!phase(h)&&!(h.inv>0),(w,h)=>{h.slow=Math.max(h.slow,WEB.slow);if(evo(w.owner))h.rootT=Math.max(h.rootT,WEB.root);h.stealthT=0;h.webT=WEB.slow;h.webP=0;h.working=false;
    addLog(`${h.name} 踩到蛛網，位置曝光`,'#ff9ab0',1,'g');if(!h.ai&&!h.fake)addLog('你踩到蛛網：變慢，而且鬼知道你在哪裡','#ff9ab0',1,h);for(const g of G.ghosts)if(g.ai&&dist(g,h)<(g===w.owner?30:14)*T)g.heard={x:h.x,y:h.y,t:G.time}});
  for(const h of bodies())if(h.webT>0){h.webT-=dt;h.webP-=dt;if(h.webP<=0&&h.state==='alive'){h.webP=.5;G.pings.push({x:h.x,y:h.y,age:0,big:1})}}}
/* 毒菇和小鬼都不會讓人倒地，最少留 1 滴血 */
const sting=(h,d)=>{h.hp=Math.max(1,h.hp-d)};
const mushPrey=()=>G.humans;
function poisonStep(dt){if(G.mush.length||G.humans.some(h=>h.pois>0))mushStep(dt,mushPrey,h=>!phase(h)&&!(h.inv>0),(m,h)=>{envenom(h,evo(G.ghosts[m.by])?6:MUSH.pois);h.stealthT=0},h=>sting(h,1))}
/* ---------- 鬼母的小鬼：自己找最近的人，抓到就消失。人類跑得比牠快，箭、閃光、噴霧、衝撞也能打散 ---------- */
const IMP={n:2,rise:1,life:12,sp:106,spE:116,r:8,dmg:2,slow:2.5,smell:14};
const impsOf=g=>G.imps.filter(i=>i.owner===g);
function callImps(g){const n=IMP.n+(evo(g)?1:0);for(let i=0;i<n;i++){const[x,y]=digSpot(g,impsOf(g));G.imps.push({kind:'imp',side:'g',owner:g,x,y,lx:x,ly:y,r:IMP.r,t:IMP.rise,life:IMP.life,state:'alive',path:[],dir:{x:0,y:0},face:0,think:0,stuckT:0,nudgeT:0});fxRing(x,y,26,'#7fd8e0',IMP.rise,3)}G.impN=(G.impN||0)+n;sfx(g,14,200,520,.7,.08,'triangle')}
function impGone(i,hit){if(i.gone)return;i.gone=true;dirtPuff(i);fxP(i.x,i.y-6,{n:12,c:'#9fe8ee',sp:90,up:30,life:.7,sz:2.4});if(hit)ft(i.x,i.y-24,'打散！','#7fe0ff')}
/* 扇形招式（閃光、噴霧）打到的小鬼 */
const impCone=(h,R,a,half)=>{let n=0;for(const i of G.imps)if(!i.gone&&i.t<=0&&inCone(h,i,R,a,half)){impGone(i,true);n++}return n};
const impPrey=h=>h.state==='alive'&&!hidden(h)&&!still(h)&&!(h.inv>0);
function impStep(dt){if(!G.imps.length)return;for(const i of G.imps){if(i.gone)continue;if(i.t>0){i.t-=dt;continue}if((i.life-=dt)<=0){impGone(i);continue}
    i.think-=dt;if(i.think<=0){i.think=.3+Math.random()*.1;let b=null,bd=IMP.smell*T;for(const h of G.humans)if(impPrey(h)){const d=dist(h,i)*(h===i.tg?.7:1);if(d<bd){bd=d;b=h}}i.tg=b;i.path=b&&!clearLine(i.x,i.y,b.x,b.y,i.r)?buildPath(bfs(tIdx(i.x,i.y)),tIdx(b.x,b.y)):[]}
    const h=i.tg;if(h&&impPrey(h)){i.dir=i.path.length?followPath(i):{x:h.x-i.x,y:h.y-i.y};if(i.nudgeT>0){i.nudgeT-=dt;i.dir=i.nudgeDir}moveEnt(i,i.dir.x,i.dir.y,evo(i.owner)?IMP.spE:IMP.sp,dt);stuckCheck(i,dt)}else i.dir={x:0,y:0};
    for(const q of G.humans)if(q.state==='alive'&&dist(q,i)<q.r+i.r+4){if(q.chargeT>0){impGone(i,true);break}if(phase(q)||q.inv>0||inWard(q))continue;
      impGone(i);G.impHit=(G.impHit||0)+1;sting(q,IMP.dmg);q.slow=Math.max(q.slow,IMP.slow);q.stealthT=0;q.webT=IMP.slow;q.webP=0;ft(q.x,q.y-28,'-'+IMP.dmg,'#9fe8ee');shakeFor(.4,q);snd('bite',q,10,1);
      addLog(`小鬼抓到 ${q.name}，位置曝光`,'#9fe8ee',1,'g');if(!q.ai)addLog('你被小鬼抓到：變慢，而且鬼知道你在哪裡','#9fe8ee',1,q);for(const g of G.ghosts)if(g.ai&&dist(g,q)<(g===i.owner?30:14)*T)g.heard={x:q.x,y:q.y,t:G.time};break}}
  G.imps=G.imps.filter(i=>!i.gone)}
const lit=g=>G.flareT>0&&G.flareP&&Math.hypot(g.x-G.flareP.x,g.y-G.flareP.y)<FLARE_R*T;
const inCone=(h,g,R,a,half)=>dist(h,g)<R+g.r&&angDiff(Math.atan2(g.y-h.y,g.x-h.x),a)<=half&&los(h.x,h.y,g.x,g.y);
function aimAt(h,R){const t=[...G.ghosts,...G.imps.filter(i=>i.t<=0)].filter(g=>dist(h,g)<R+g.r&&los(h.x,h.y,g.x,g.y)).sort((a,b)=>dist(a,h)-dist(b,h))[0];return t?Math.atan2(t.y-h.y,t.x-h.x):h.face}
/* 攝影師：定格閃光把扇形裡的鬼定住。被動「底片顯影」：拍到的鬼接下來 FILM_T 秒出現在全隊的小地圖上（跟監視器共用 camT） */
function flashBurst(h){const R=FLASH_R*T,a=aimAt(h,R),L=[],fresh=[];h.face=a;
  for(const g of G.ghosts){if(!inCone(h,g,R,a,FLASH_HALF))continue;L.push(g);if(!(g.camT>0))fresh.push(g);g.hurtFx=1;CUR=h;g.stun=Math.max(g.stun,snareDur()*ccM(g));g.dashT=0;g.camT=Math.max(g.camT||0,FILM_T);ft(g.x,g.y-40,'定身！','#ffd28a')}
  impCone(h,R,a,FLASH_HALF);
  if(fresh.length)addLog(`${h.name}拍到了「${fresh.map(g=>gC(g).name).join('、')}」，位置顯示在小地圖上`,'#ffb347',1,'h');
  G.flashes.push({x:h.x,y:h.y,age:0,strong:true,R,a,half:FLASH_HALF});fxP(h.x,h.y,{n:26,c:'#fff3c0',sh:'line',a,spread:FLASH_HALF*2,sp:R*2.4,life:.35,sz:1.8,drag:3});snd('shutter',h,8);return L.length}
const ghostInFlash=h=>[...G.ghosts,...G.imps.filter(i=>i.t<=0)].some(g=>dist(h,g)<FLASH_R*T+g.r&&los(h.x,h.y,g.x,g.y));
function useSkill(h){
  if(h.skillCd>0||h.state!=='alive')return false;
  if(h.silenceT>0){if(!h.ai)ft(h.x,h.y-30,'被封印了！','#c9a0ff');return false}
  CUR=h;
  if(h.skill==='boost'){h.boostT=boostDur();h.skillCd=boostCd();sfx(h,0,300,700,.18,.08,'triangle')}
  else if(h.skill==='blink'){blink(h);h.skillCd=blinkCd();snd('poof',h,6)}
  else if(h.skill==='stealth'){h.stealthT=stealthDur();h.skillCd=stealthCd();sfx(h,0,500,250,.3,.06,'triangle')}
  else if(h.skill==='leap'){const g=nearestGhost(h)||G.ghosts[0];let an;
    if(!h.ai&&Math.hypot(h.dir.x,h.dir.y)>.2)an=Math.atan2(h.dir.y,h.dir.x);
    else if(g.down<=0&&dist(h,g)<9*T)an=Math.atan2(h.y-g.y,h.x-g.x);else an=backOf(h);
    h.leapDir={x:Math.cos(an),y:Math.sin(an)};h.leapT=LEAP_T;h.inv=Math.max(h.inv,LEAP_T+.1);h.skillCd=leapCd();h.path=[];h.think=LEAP_T;
    if(dist(h,g)<ARROW_RANGE*T&&los(h.x,h.y,g.x,g.y))fireArrow(h,false,g);
    sfx(h,0,400,800,.15,.07,'triangle')}
  else if(h.skill==='snare'){
    if(!ghostInFlash(h)){if(!h.ai)ft(h.x,h.y-30,'範圍內沒有鬼','#aaa');return false}
    flashBurst(h);h.skillCd=snareCd()}
  else if(h.skill==='repel'){const R=REPEL_R*T,an=aimAt(h,R);const hit=G.ghosts.filter(g=>inCone(h,g,R,an,SPRAY_HALF));
    if(!impCone(h,R,an,SPRAY_HALF)&&!hit.length){if(!h.ai)ft(h.x,h.y-30,'鬼不在噴霧範圍','#aaa');return false}
    h.face=an;for(const g of hit){pushGhost(h,repelDist()*T,.8,g);ft(g.x,g.y-40,'麻醉！','#ffe08c')}h.skillCd=repelCd();G.flashes.push({x:h.x,y:h.y,age:0,spray:true,R,a:an,half:SPRAY_HALF});fxP(h.x,h.y,{n:22,c:'#c8ffd8',sh:'smoke',add:false,a:an,spread:SPRAY_HALF*2,sp:R*2.2,life:.7,sz:4,grow:12});snd('spray',h,8)}
  else if(h.skill==='barrier'){const g=nearestGhost(h,7*T);let an=g?Math.atan2(g.y-h.y,g.x-h.x):backOf(h);let bx=h.x,by=h.y;
    for(let k=0;k<8;k++){const nx=bx+Math.cos(an)*4,ny=by+Math.sin(an)*4;if(collideW(nx,ny,6))break;bx=nx;by=ny}
    G.barriers.push({x:bx,y:by,t:barrierDur(),max:barrierDur()});h.skillCd=barrierCd();snd('board',h,7)}
  else if(h.skill==='flare'){G.flareT=flareDur();G.flareFx=1;G.flareP={x:h.x,y:h.y};h.skillCd=flareCd();h.sprintT=flareDur();for(const o of G.humans)if(o.ai&&o.state==='alive'&&o!==h)o.think=0;
    addLog(`${h.name} 發射照明彈！鬼的位置全部暴露`,'#fff3b0');sfx(null,0,1400,700,.5,.06,'sine')}
  else if(h.skill==='cam'){if(!placeCam(h))return false;h.skillCd=camCd()}
  else if(h.skill==='double'){castDouble(h);h.skillCd=doubleCd()}
  else if(h.skill==='charge'){h.chargeT=chargeDur();h.chargeHit=false;h.skillCd=chargeCd();snd('whoosh',h,6)}
  else if(h.skill==='ward'){G.wards.push({x:h.x,y:h.y,t:wardDur(),max:wardDur()});h.skillCd=wardCd();sfx(h,7,520,1040,.4,.06,'sine')}
  return true}
const sabTarget=g=>G.tasks.find(t=>!t.done&&t.prog>0.01&&(t.lost||0)<SAB_MAX-1e-3&&dist(t,g)<taskR(t)+4);
function autoSab(g){if(g.stun>0||G.time<GRACE)return;const t=G.tasks.find(t=>!t.done&&t.prog>0.01&&(t.lost||0)<SAB_MAX-1e-3&&!(t.sabCd>0)&&dist(t,g)<taskR(t)+4);if(!t)return;
  const amt=Math.min(SAB_HIT,t.prog,SAB_MAX-(t.lost||0));if(amt<=0)return;t.prog-=amt;t.lost=(t.lost||0)+amt;t.sabFx=.5;t.sabCd=SAB_CD;
  const pct=Math.round(amt*100);ft(t.x,t.y-24,'-'+pct+'%','#ff3b55');fxP(t.x,t.y,{n:12,c:'#ff3b55',sh:'line',sp:180,life:.4,sz:2});
  if(!g.ai){addLog(`你破壞了「${t.name}」${pct}% 進度（這個任務 ${SAB_CD} 秒後才能再破壞）`,'#c9a0ff',1,g);sfx(g,0,240,110,.18,.06,'square')}}
const nearDowned=h=>G.humans.find(o=>o!==h&&o.state==='downed'&&dist(o,h)<30);
const AUTO={on:(()=>{try{return localStorage.getItem('gh_auto')==='1'}catch(e){return false}})()};
function toggleAuto(){AUTO.on=!AUTO.on;try{localStorage.setItem('gh_auto',AUTO.on?'1':'0')}catch(e){}addLog(`技能自動施放：${AUTO.on?'開啟':'關閉'}`,'#7fe0ff');}
function canCast(h,g,d){
  switch(h.skill){
    case 'snare':return ghostInFlash(h);
    case 'repel':return G.ghosts.some(q=>dist(h,q)<REPEL_R*T+q.r&&los(h.x,h.y,q.x,q.y));
    case 'barrier':return los(h.x,h.y,g.x,g.y);
    case 'charge':{const l=Math.hypot(h.dir.x,h.dir.y);if(l<.1)return false;const ex=h.x+h.dir.x/l*2*T,ey=h.y+h.dir.y/l*2*T;return clearLine(h.x,h.y,ex,ey,h.r)}
    default:return true}}
function tryCast(h,g,d){const lim={double:3.4,blink:2.6,stealth:HVIS,snare:FLASH_R,charge:2.2,barrier:2.8,repel:1.6,boost:2.2,flare:5,ward:2.6}[h.skill];
  if(h.skill==='flare'&&G.flareT>0)return false;if(!lim||d>=lim*T||!canCast(h,g,d))return false;return useSkill(h)}
function autoCast(h){
  const w=G.wisps.find(w=>w.tg===h&&Math.hypot(w.x-h.x,w.y-h.y)<2.2*T);
  if(w&&['charge','blink','stealth'].includes(h.skill)){useSkill(h);return}
  const g=nearestGhost(h);if(!g||h.inv>0)return;const d=dist(h,g);
  const seen=(d<hVis(h)*T&&los(h.x,h.y,g.x,g.y)&&!(g.lurkT>0&&d>1.2*T))||d<1.5*T||(lit(g)&&d<9*T);if(!seen)return;
  tryCast(h,g,d)}
const humSp=h=>{if(G.time<WAKE)return 0;CUR=h;let sp=HSPD*h.spd*(1+(lvOf(h)-1)*LV_SPD)*(1+.015*pw('h','sp'));if(h.boostT>0)sp*=boostMul();if(h.chargeT>0)sp*=chargeMul();if(h.sprintT>0)sp*=1.3;if(h.adrT>0)sp*=1.4;if(h.carry)sp*=CARGO_SPD;if(h.inv>0)sp*=1.25;if(h.slow>0)sp*=.55;if(h.working||h.reviving||h.rootT>0)sp=0;return sp};
const ghoSp=g=>{let sp=gSpd(g);if(G.time>TIME_LIMIT-90)sp*=1.08;if(g.dashT>0)sp*=2.2;if(g.lurkT>0)sp*=1.2;if(g.ai&&G.time<g.noteT)sp*=.6;if(g.wind>0&&g.wk==='hook')sp*=.4;if(g.slowT>0)sp*=.6;if(g.rec>0)sp*=.5;sp*=hitSp(g);if(g.stun>0||G.time<GRACE)sp=0;return sp};
