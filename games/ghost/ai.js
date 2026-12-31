function humanThink(h){
  const g=nearestGhost(h),d=dist(h,g);
  const ghostActive=true,hand=handOf(h),eye=o=>dist(h,o)<hVis(h)*T&&los(h.x,h.y,o.x,o.y);watchMates(h,G.humans,o=>(o.state==='alive'||o.state==='downed')&&eye(o));
  if(h.item){const it=h.item;if((it==='heal'&&(h.hp<=h.maxHp*.5||h.pois>2&&h.hp<=h.maxHp*.7))||(it==='speed'&&d<4*T&&(h.flee>0||h.slow>0))||(it==='smoke'&&d<2.2*T&&g.blindT<=0&&g.stun<=0&&h.inv<=0))useItem(h)}
  {const w=G.wisps.find(w=>w.tg===h&&Math.hypot(w.x-h.x,w.y-h.y)<2.2*T);if(w&&h.skillCd<=0&&['charge','blink','stealth'].includes(h.skill))useSkill(h)}
  /* 看得到的範圍不超過玩家的視野；膽小的早點警覺，大膽的靠近了才理會。
     跟玩家一樣，鬼靠近時聽得到心跳、看得到紅色箭頭，所以先有警覺；等真的看見鬼，只要再慢一小拍就會跑 */
  const inEye=q=>{const dq=dist(h,q);return dq<Math.min(hVis(h),(gDetect(q)+(h.cls==='scout'?2:0)+(lvOf(h)-1)*LV_VIS)*h.pers.det)*T&&los(h.x,h.y,q.x,q.y)||dq<(q.lurkT>0?1:1.8)*T||lit(q)&&dq<9*T||q.camT>0&&dq<(h.skill==='cam'?9:6.5)*T};      // 監視器拍到的鬼，小地圖上看得到
  for(const q of noticed(h,G.ghosts.filter(q=>inEye(q)||dist(h,q)<gSenseR(q)*T),h.working,true)){const dq=dist(h,q),e=h.eyeT||(h.eyeT={});if(!inEye(q)){delete e[q.gi];continue}e[q.gi]??=G.time+hand.react*(.35+Math.random()*.35);if(G.time<e[q.gi])continue;h.sawT=G.time;
    if(h.stealthT>0&&dq>1.6*T){/* 隱身中：照常行動 */}
    else if(h.flee<=0||!h.mem||dq<Math.hypot(h.x-h.mem.x,h.y-h.mem.y)){h.flee=(2+Math.random()*1.2)*h.pers.flee;h.mem={x:q.x,y:q.y,t:G.time}}}
  /* 看到小鬼靠近：慢一拍才反應，先跑開；有箭、閃光、噴霧的會打散牠 */
  if(G.imps.length&&!(h.stealthT>0)){const m=G.imps.filter(i=>!i.gone&&dist(i,h)<4*T&&eye(i)).sort((a,b)=>dist(a,h)-dist(b,h))[0];if(m){const K=h.impS||(h.impS=new Map());if(!K.has(m))K.set(m,G.time+hand.react*(.6+Math.random()*.5));
    if(G.time>=K.get(m)){if(h.skillCd<=0&&m.t<=0&&!(h.silenceT>0)&&(h.skill==='snare'||h.skill==='repel')&&dist(m,h)<2.6*T&&d>6*T&&clickNow(h)&&useSkill(h))return;if(!(h.flee>.3)&&!(d<5*T)){h.flee=1+Math.random()*.5;h.mem={x:m.x,y:m.y,t:G.time}}}}}
  if(!ghostActive)h.flee=0;
  h.working=false;
  const sd=bfs(tIdx(h.x,h.y));
  if(h.flee>0){h.reviving=null;h.rescueTg=null;
    if(h.inv<=0){
      if(h.skill==='charge'){const fp=h.path&&h.path[0];if(fp!=null)h.dir={x:(fp%W)*T+T/2-h.x,y:((fp/W)|0)*T+T/2-h.y}}
      if(!(G.time<h.noteT+.1)&&clickNow(h))tryCast(h,g,d);
      if(h.state!=='alive'||h.flee<=0)return}
    if(!h.mem)h.mem={x:g.x,y:g.y,t:G.time};
    if(h.path.length&&G.time<(h.planT||0))return;h.planT=G.time+hand.plan*(.7+Math.random()*.4);const slip=Math.random()<hand.slip?9:1+2*(1-hand.skill);      // 不會一直重算，偶爾選錯路
    const gd=bfs(tIdx(h.mem.x,h.mem.y)),ed=G.exitOpen?G.exitD:null;let best=-1,bs=-1e9;
    const mates=G.humans.filter(o=>o!==h&&o.state==='alive'&&eye(o)).map(o=>[tile(o.x),tile(o.y)]);
    const memG=G.ghosts.reduce((a,q)=>Math.hypot(q.x-h.mem.x,q.y-h.mem.y)<Math.hypot(a.x-h.mem.x,a.y-h.mem.y)?q:a,G.ghosts[0]);
    const otherG=G.ghosts.filter(q=>q!==memG&&inEye(q)).map(q=>[tile(q.x),tile(q.y)]);
    const crowdW=h.pers===HPERS.loner?2.5:1.2;
    for(let i=0;i<W*H;i++){const s=sd[i];if(s<1||s>10||gd[i]<0)continue;let sc=gd[i]-s*.35;if(gd[i]<=s)sc-=6;if(ed&&ed[i]>=0)sc-=ed[i]*.5;
      const tx=i%W,ty=(i/W)|0;if(AIF.flee)for(const m of mates)if(Math.abs(m[0]-tx)+Math.abs(m[1]-ty)<=2)sc-=crowdW;
      if(AIF.flee)for(const q of otherG){const md=Math.abs(q[0]-tx)+Math.abs(q[1]-ty);if(md<5)sc-=(5-md)*2}
      sc+=Math.random()*slip;if(sc>bs){bs=sc;best=i}}
    if(best>=0)h.path=buildPath(sd,best);
    return}
  // 救援倒地隊友
  h.reviving=null;
  {const willing={bold:14,diligent:11,explorer:10,timid:5,loner:4}[Object.keys(HPERS).find(k=>HPERS[k]===h.pers)]||9;const range=(G.exitOpen?.5:1)*willing*T;
    const dn=h.carry?null:G.humans.filter(o=>o.state==='downed'&&lastSaw(h,o,14)&&dist(o,h)<range&&G.humans.filter(r=>r!==h&&r.rescueTg===o).length<1).sort((a,b)=>dist(a,h)-dist(b,h))[0];
    if(dn){h.rescueTg=dn;if(dist(h,dn)<26){h.reviving=dn;h.path=[]}else{const m=lastSaw(h,dn,14);if(Math.hypot(m.x-h.x,m.y-h.y)<30&&!eye(dn))delete h.mates[dn.i];h.path=buildPath(sd,tIdx(m.x,m.y))}return}else h.rescueTg=null}
  if(!h.item){let bi=null,bv=7;for(const it of G.items){const v=sd[it.ty*W+it.tx];if(v>=0&&v<bv&&dist(h,it)<hVis(h)*T&&los(h.x,h.y,it.x,it.y)){bv=v;bi=it}}if(bi){h.path=buildPath(sd,bi.ty*W+bi.tx);return}}
  if(h.carry){if(G.exitOpen){dropCargo(h)}else{h.resting=false;h.path=buildPath(sd,h.carry.bty*W+h.carry.btx);return}}
  {const c=G.cargos.find(c=>c.state==='idle'&&c.courier===h);if(c){h.resting=false;if(Math.hypot(c.x-h.x,c.y-h.y)<20){pickCargo(h,c);h.path=buildPath(sd,c.bty*W+c.btx)}else h.path=buildPath(sd,tIdx(c.x,c.y));return}}
  if(G.exitOpen){let ex=G.exits[0],bd=1e9,bc=1e9;G.exits.forEach((e,i)=>{const v=sd[e.ty*W+e.tx];if(v<0)return;const c=v+(h.pers===HPERS.bold||i===h.exitPref?0:6)+G.humans.filter(o=>o!==h&&o.state==='alive'&&dist(o,e)<4*T).length*1.5;if(c<bc){bc=c;bd=v;ex=e}});h.path=buildPath(sd,ex.ty*W+ex.tx);if(h.skill==='boost'&&bd>6&&Math.random()<.04)useSkill(h);return}
  // 受傷找醫師
  const queue=p=>G.humans.filter(o=>o!==h&&o.resting&&o.state==='alive'&&dist(o,p)<HEAL_R*T).length;
  const priest=G.humans.filter(p=>p!==h&&p.cls==='priest'&&p.state==='alive'&&lastSaw(h,p,40)&&queue(p)<3).sort((a,b)=>dist(a,h)+queue(a)*3*T-dist(b,h)-queue(b)*3*T)[0];
  if(priest&&(h.hp<=h.maxHp*h.pers.rest||(h.resting&&h.hp<h.maxHp*.8))){
    h.resting=true;
    if(dist(h,priest)>HEAL_R*T*.7){const m=lastSaw(h,priest,40);if(Math.hypot(m.x-h.x,m.y-h.y)<40&&!eye(priest))delete h.mates[priest.i];h.path=buildPath(sd,tIdx(m.x,m.y))}else h.path=[];
    return}
  h.resting=false;
  /* 工程師：在任務旁邊或窄門口裝監視器；三台都裝了就偶爾換地方 */
  if(h.skill==='cam'&&h.skillCd<=0&&!(h.silenceT>0)&&Math.random()<.35&&!G.cams.some(c=>dist(c,h)<6*T)&&(camsOf(h).length<CAM.max||Math.random()<.12)){const x=tile(h.x),y=tile(h.y);if(G.tasks.some(t=>!t.done&&dist(t,h)<2.5*T)||opaque(x-1,y)&&opaque(x+1,y)||opaque(x,y-1)&&opaque(x,y+1))useSkill(h)}
  let t=G.tasks[h.taskIdx];
  if(!t||t.done||(AIF.task&&dist(h,t)>14&&G.time-h.taskT>8)){const P=h.pers,mem=h.mem&&G.time-(h.mem.t||0)<12?h.mem:null;let bc=1e9,bi=-1;
    G.tasks.forEach((tk,i)=>{if(tk.done)return;const dd=sd[tk.ty*W+tk.tx];if(dd<0)return;
      const crowd=G.humans.filter(o=>o!==h&&o.state==='alive'&&o.taskIdx===i&&lastSaw(h,o,12)).length,near=G.humans.filter(o=>o!==h&&o.state==='alive'&&lastSaw(h,o,12)&&dist(o,tk)<4*T).length;
      const c=AIF.task?dd+crowd*P.crowd+near*P.crowd*.5+P.zone*dist(tk,h.zone)/T+(mem&&dist(tk,mem)<5*T?P.avoid:0)+(G.ghosts.some(q=>q.camT>0&&dist(q,tk)<6*T)?6+P.avoid*.5:0)+Math.random()*3:dd+crowd*7+Math.random()*3;if(c<bc){bc=c;bi=i}});
    h.taskIdx=bi;h.taskT=G.time;t=G.tasks[bi]}
  if(!t){h.path=[];return}
  if(dist(h,t)<(t.big?28:14)){h.working=true;h.path=[]}else h.path=buildPath(sd,t.ty*W+t.tx);
}
function aiHuman(h,dt){h.think-=dt;if(h.think<=0){h.think=.18+Math.random()*.08;humanThink(h)}h.dir=h.working||h.reviving?{x:0,y:0}:followPath(h);
  if(!h.working&&!h.reviving&&AIF.sep){let sx=0,sy=0;for(const o of G.humans){if(o===h||o.state!=='alive')continue;const dx=h.x-o.x,dy=h.y-o.y,d2=dx*dx+dy*dy;if(d2<1600&&d2>.01){const d=Math.sqrt(d2),w=(40-d)/40;sx+=dx/d*w;sy+=dy/d*w}}
    if(sx||sy){const l=Math.hypot(h.dir.x,h.dir.y);h.dir=l>.01?{x:h.dir.x/l+sx*.7,y:h.dir.y/l+sy*.7}:{x:sx*.5,y:sy*.5}}}
  if(!h.working&&(G.traps.length||G.mush.length))dodge(h,G.mush.length?[...G.mush,...G.traps]:G.traps,(h,m)=>m.owner?seesWeb(h,m):dist(h,m)<hVis(h)*T&&los(h.x,h.y,m.x,m.y));
  stuckCheck(h,dt)}
/* 倒地還能爬的人：AI 爬向最近看過的隊友 */
function crawl(h,dt){if(h.ai){h.crT=(h.crT||0)-dt;if(h.crT<=0){h.crT=1.2;const m=G.humans.filter(o=>o!==h&&o.state==='alive'&&dist(o,h)<9*T).sort((a,b)=>dist(a,h)-dist(b,h))[0];h.path=m?buildPath(bfs(tIdx(h.x,h.y)),tIdx(m.x,m.y)):[]}h.dir=followPath(h)}else h.dir=h.in?h.in.d:{x:0,y:0};
  if(!G.humans.some(o=>o.reviving===h))moveEnt(h,h.dir.x,h.dir.y,HSPD*DBL.crawl,dt)}
/* ---------- 鬼 ---------- */
const hidden=h=>h.stealthT>0;
const STILL_T=1;
const still=h=>(h.stillT||0)>=STILL_T;
function nearestGhost(h,range,needLos){let b=null,bd=range||1e9;for(const q of G.ghosts){const d=dist(h,q);if(d<bd&&(!needLos||los(h.x,h.y,q.x,q.y))){bd=d;b=q}}return b}
function blindGhost(g,sec,mul,txt,who){sec*=ccM(g);if(g.blindT<=0||mul<=g.blindMul){g.blindMul=mul}g.blindT=Math.max(g.blindT,sec);g.lastSeen=null;g.chase=null;g.think=0;
  ft(g.x,g.y-62,txt,'#b9a6ff');if(!g.ai)addLog('你被致盲了！視野大幅縮小','#b9a6ff');else if(who&&!who.ai)addLog('鬼被致盲了！快跑！','#b9a6ff')}
function hurtGhost(d,msg){const g=G.ghosts[0];if(g.down>0)return;g.hp-=d;g.hurtFx=1;ft(g.x,g.y-26,'-'+d,'#7fe0ff');if(msg)addLog(msg,'#7fe0ff');
  if(g.hp<=0){g.hp=0;g.down=G_DOWN;g.dashT=0;g.chase=null;g.path=[];G.ghostDowns++;addLog(`鬼被打散了！${G_DOWN} 秒後滿血復活`,'#7fe0ff');sfx(null,0,300,1200,.4,.08,'triangle')}}
function ghostSkill(g,s){
  if(!has(g,s)||g.down>0)return false;
  if(s==='dash'&&g.dashCd<=0&&g.stun<=0){const k=gC(g).skill;
    if(k==='dash'){g.dashT=.35;fxRing(g.x,g.y,30,'#ff5577',.35,3);snd('whoosh',g,8)}
    else if(k==='lurk'){g.lurkT=lurkDur(g)*(evo(g)?1.5:1);sfx(g,0,300,120,.4,.06,'triangle')}
    else if(k==='hook'){throwHook(g,g.aim!=null?g.aim:g.face,hookR(g),evo(g)?760:HOOK.sp,{evo:evo(g)});g.aim=null}
    else if(k==='wisp'){const tgs=G.humans.filter(h=>h.state==='alive'&&!hidden(h)&&!still(h)&&dist(h,g)<WISP_R*T).sort((a,b)=>dist(a,g)-dist(b,g)).slice(0,evo(g)?2:1);
      if(!tgs.length){if(!g.ai)ft(g.x,g.y-30,'附近沒有目標','#aaa');return false}
      for(const tg of tgs)G.wisps.push({x:g.x,y:g.y-6,tg,life:WISP_LIFE,owner:g,trail:[],sp:evo(g)?215:WISP_SPD});snd('wisp',g,12,1)}
    else if(k==='web'){if(!layWeb(g,webMax(g)))return false}
    else if(k==='mush'){plantMush(g,g.gi,evo(g)?5:MUSH.n,evo(g)?15:MUSH.max);if(g.ai)g.aim=g.aimD=null}
    else if(k==='call')callImps(g)
    g.dashCd=dashCd(g)*(k==='dash'&&evo(g)?.5:1);return true}
  if(s==='sense'&&g.senseCd<=0){g.senseT=senseDur(g);g.senseCd=senseCd(g);for(const h of bodies())if(h.state==='alive'&&!hidden(h)&&!still(h))G.pings.push({x:h.x,y:h.y,age:0,big:1});if(G.role==='h')addLog('鬼發動了「感知」——位置被看穿了！','#ff3b55');return true}
  if(s==='howl'&&g.howlCd<=0){g.howlCd=howlCd(g);g.howlFx=1;let n=0;for(const h of G.humans)if(h.state==='alive'&&dist(h,g)<5*T){h.slow=2.5;n++;if(h.ai){h.flee=2.5;h.mem={x:g.x,y:g.y}}}
    snd('howl',g,20,1);addLog(n?`鬼嚎！${n} 人被嚇得腿軟`:'鬼嚎響徹四周…','#ff3b55');return true}
  return false}
function playerGhost(g){const I=g.in||(g.in=blankIn());if(G.time<GRACE){g.dir={x:0,y:0};doneIn(I);return}g.dir=g.down>0?{x:0,y:0}:I.d;
if(I.a!=null)g.aim=I.a;if(I.A)clawStart(g);if(I.S){ghostSkill(g,'dash')}if(I.Q)ghostSkill(g,'sense');if(I.R)ghostSkill(g,'howl');doneIn(I)}
/* 各技能出手前的前搖（秒），讓對手看得到、躲得掉；發現人的反應時間在 engine/human.js */
const REACT={dash:.4,lurk:.2,hook:.5,wisp:.5,howl:.5,web:.35,mush:.4,call:.6};
/* 結網的好地方：窄門口，或還沒做完的任務旁邊 */
/* 想出招時先進前搖，時間到、條件還成立才真的放出去 */
function windup(g,want,fire){if(!want||g.stun>0||g.down>0){g.wk=null;g.wind=0;return}if(g.wk!==want){g.wk=want;g.wind=REACT[want]||.4;return}if(g.wind<=0){g.wk=null;fire()}}
function ghostThink(g){
  const vr=gVis(g)*T;let best=null,bs=1e9;
  const vis=bodies().filter(h=>h.state==='alive'&&!hidden(h)&&!(h.fake&&g.dblNo&&g.dblNo[h.i])&&(gSees(g,h)||(g.senseT>0||G.exitOpen)&&!still(h)));
  for(const h of noticed(g,vis,g.wind>0,g.senseT>0||G.exitOpen)){const d=dist(g,h);{let s=d+(h.inv>0||phase(h)||inWard(h)?500:0)-(h.hp<=gDmg(g)?40:0)+(G.exitOpen&&(g.zone===0)!==(h.x<W*T/2)?3*T:0);for(const o of G.ghosts)if(o!==g&&o.chase===h&&dist(o,h)<d)s+=150;if(s<bs){bs=s;best=h}}}
  const wisp=gC(g).skill==='wisp'&&has(g,'dash')&&g.dashCd<=0&&G.humans.some(h=>h.state==='alive'&&!hidden(h)&&!still(h)&&dist(h,g)<WISP_R*T*.8);
  const sd=bfs(tIdx(g.x,g.y));g.chase=null;
  if(!best&&vis.length&&g.path&&g.path.length){g.wk=null;g.wind=0;return}      // 看到了但還沒反應過來，照原本的路走
  {const web=!best&&gC(g).skill==='web'&&g.dashCd<=0&&(g.wk==='web'||webSpot(g)&&(G.traps.filter(w=>w.owner===g).length<webMax(g)||Math.random()<.2));
   const free=!best&&has(g,'dash')&&g.dashCd<=0,sk=gC(g).skill,mu=free&&sk==='mush'&&(g.wk==='mush'||G.mush.length<MUSH.max-2&&mushSpot(g)),ca=free&&sk==='call'&&(g.wk==='call'||g.heard&&G.time-g.heard.t<4&&dist(g,g.heard)<12*T||Math.random()<.02);
   if(!best)windup(g,wisp?'wisp':web?'web':mu?'mush':ca?'call':null,()=>{if(mu){g.aim=g.face;g.aimD=10}ghostSkill(g,'dash')})}
  if(best){g.lastSeen={x:best.x,y:best.y,t:G.time};g.chase=best;g.path=buildPath(sd,tIdx(best.x,best.y));
    const d=dist(g,best);
    const gk=gC(g).skill,ok=best.inv<=0&&!phase(best)&&!inWard(best);
    let want=wisp?'wisp':null;const rdy=has(g,'dash')&&g.dashCd<=0;
    if(gk==='dash'&&rdy&&d<3.2*T&&(d>.8*T||g.wk==='dash')&&ok&&los(g.x,g.y,best.x,best.y))want='dash';
    else if(gk==='lurk'&&rdy&&d>2.5*T&&d<7*T&&g.lurkT<=0)want='lurk';
    else if(gk==='hook'&&rdy&&d<hookR(g)*T*.9&&(d>1.5*T||g.wk==='hook')&&ok&&clearLine(g.x,g.y,best.x,best.y,4))want='hook';
    else if(gk==='mush'&&rdy&&d>1.4*T&&d<(MUSH.far+1)*T&&los(g.x,g.y,best.x,best.y))want='mush';
    else if(gk==='call'&&rdy&&d>2*T)want='call';
    else if(!want&&has(g,'howl')&&g.howlCd<=0&&d<3.5*T&&best.inv<=0)want='howl';
    // 鉤子瞄準的是前一刻的位置，前搖時換方向就躲得掉
    windup(g,want,()=>{if(want==='hook')g.aim=aimAtMan(g,best);if(want==='mush')mushAhead(g,best);ghostSkill(g,want==='howl'?'howl':'dash')});
    return}
  if(hasRadar(g)){const r=radarList(g).sort((a,b)=>dist(a,g)-dist(b,g))[0];if(r){g.heard={x:r.x,y:r.y,t:G.time}}}
  if(has(g,'sense')&&g.senseCd<=0&&Math.random()<.3){ghostSkill(g,'sense');return}
  if(g.waitT>0){g.path=[];return}
  {let bi=null,bv=11;for(const it of G.items){const v=sd[it.ty*W+it.tx];if(v>=0&&v<bv&&gSeesP(g,it)){bv=v;bi=it}}if(bi){g.path=buildPath(sd,bi.ty*W+bi.tx);return}}
  {const dn=G.humans.find(h=>h.state==='downed'&&dist(h,g)<6*T&&g.aware&&g.aware[h.i]);
    if(dn&&g.persKey!=='sweep'&&dn.downT>4){if(dist(dn,g)>2.2*T)g.path=buildPath(sd,tIdx(dn.x,dn.y));else g.path=[];return}}
  /* 沒在追人時，看到監視器就過去打壞 */
  {const c=camNear(g,CAM.see*T);if(c&&(G.time-(g.camAt||0)>6||g.camGo===c)){if(g.camGo!==c){g.camGo=c;g.camAt=G.time}if(G.time-g.camAt<6){if(dist(c,g)<g.r+26){g.aim=Math.atan2(c.y-g.y,c.x-g.x);g.face=g.aim;g.path=[];if(clickNow(g))clawStart(g)}else g.path=buildPath(sd,tIdx(c.x,c.y));return}}}
  for(const k of['lastSeen','heard']){const m=g[k];if(m&&G.time-m.t<(k==='heard'?g.pers.mem*2:g.pers.mem)){const ti=tIdx(m.x,m.y);if(sd[ti]<=1)g[k]=null;else{g.path=buildPath(sd,ti);return}}}
  if(g.patrol>=0&&sd[g.patrol]>=0&&sd[g.patrol]<=1){
    const ri=rooms.findIndex(r=>Math.abs(r.cx-g.patrol%W)<=RW/2&&Math.abs(r.cy-((g.patrol/W)|0))<=RH/2);if(ri>=0)g.visited[ri]=G.time;
    if(AIF.gpat&&g.persKey==='ambush'&&!g.waited){g.waited=true;g.waitT=3+Math.random()*2;g.path=[];return}}
  if(g.patrol<0||sd[g.patrol]<=1||sd[g.patrol]<0){g.waited=false;
    const inZone=x=>(g.zone===0)===(x<W*T/2),others=G.ghosts.filter(o=>o!==g),farO=(x,y)=>Math.min(9e9,...others.map(o=>Math.hypot(o.x-x,o.y-y)))/T;
    let bestP=-1,bsc=-1e9;
    if(G.exitOpen&&Math.random()<.45){const e=G.exits.slice().sort((a,b)=>(inZone(b.x)-inZone(a.x))||(farO(b.x,b.y)-farO(a.x,a.y)))[0];bestP=Math.random()<.75?e.inner:pick(G.exits).inner}
    else if(!AIF.gpat){}
    else if(g.persKey==='sweep'){rooms.forEach((r,ri)=>{const x=r.cx*T,y=r.cy*T,sc=Math.min(60,G.time-(g.visited[ri]??-60))+(inZone(x)?35:0)+Math.min(farO(x,y),12)-Math.hypot(g.x-x,g.y-y)/T*.4+Math.random()*6;if(sc>bsc){bsc=sc;bestP=r.cy*W+r.cx}})}
    else if(g.persKey==='ambush'){for(const t of G.tasks){if(t.done)continue;const sc=t.prog*25+(inZone(t.x)?15:0)+Math.min(farO(t.x,t.y),10)-Math.hypot(g.x-t.x,g.y-t.y)/T*.4+Math.random()*5;if(sc>bsc){bsc=sc;bestP=t.ty*W+t.tx}}}
    if(bestP<0){const open=G.tasks.filter(t=>!t.done);
      for(let i=0;i<6;i++){const c=(open.length&&Math.random()<.65)?(()=>{const t=pick(open);return t.ty*W+t.tx})():(()=>{const r=pick(rooms);return r.cy*W+r.cx})();
        const cx=(c%W)*T,cy=((c/W)|0)*T,sc=Math.min(farO(cx,cy),15)+(inZone(cx)?12:0)+Math.random()*4;if(sc>bsc){bsc=sc;bestP=c}}}
    g.patrol=bestP}
  g.path=buildPath(sd,g.patrol)}
function aiGhost(g,dt){
  if(G.time<GRACE){g.dir={x:0,y:0};return}
  if(g.down>0){g.dir={x:0,y:0};return}
  g.wind=Math.max(0,(g.wind||0)-dt);g.waitT=Math.max(0,(g.waitT||0)-dt);g.think-=dt;if(g.think<=0){g.think=.15;ghostThink(g)}
  const c=g.chase;
  if(c&&c.state==='alive'&&!hidden(c)&&dist(g,c)<4.5*T&&clearLine(g.x,g.y,c.x,c.y,g.r-3)){const p=sawAt(g,c);g.dir={x:p.x-g.x,y:p.y-g.y}}else g.dir=followPath(g);
  if(c&&c.state==='alive'&&!hidden(c)&&!phase(c)&&!inWard(c))clawAI(g,c);
  if(Math.hypot(g.dir.x,g.dir.y)<.05)g.face+=dt*1.6;
  stuckCheck(g,dt)}
