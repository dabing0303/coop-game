/* ========== 碰撞與戰鬥的基本功能（每款共用） ==========
   GAME.solid 可以改規則，全部可省略：
     who(b)     這個人現在擋不擋路（預設活著才擋）
     skip(e,b)  e 可以穿過 b
     extra(e,x,y) 其他會擋路的東西 */
const sideOf=u=>u.side||u.kind;
const passMate=()=>!!(G&&G.conf&&G.conf.col===0);      // 房主把友軍碰撞關掉了
const MATE_Y=.87;      // 人物比較高，上下站要隔遠一點才不會看起來疊在一起
function bodyHit(e,x,y){const S=GAME.solid||{},pm=passMate(),me=sideOf(e);
  for(const b of G.ghosts.length?[...G.humans,...G.ghosts]:G.humans){if(b===e||!(S.who?S.who(b):b.state==='alive'))continue;const mate=sideOf(b)===me,ky=mate?MATE_Y:1;if(pm&&mate||S.skip&&S.skip(e,b))continue;
    const R=e.r+b.r,dn=Math.hypot(x-b.x,(y-b.y)*ky);if(dn<R&&dn<Math.hypot(e.x-b.x,(e.y-b.y)*ky)-1e-6)return true}
  return!!(S.extra&&S.extra(e,x,y))}
/* AI 跟隊友保持距離：太近就往旁邊讓，走在後面的會慢下來排隊。R 是開始在意的距離 */
function apart(u,R=44){if(passMate())return;const S=GAME.solid||{},me=sideOf(u);let x=0,y=0,near=1e9;for(const o of G.humans){if(o===u||sideOf(o)!==me||!(S.who?S.who(o):o.state==='alive')||S.skip&&S.skip(u,o))continue;const dx=u.x-o.x,dy=(u.y-o.y)*MATE_Y,d=Math.hypot(dx,dy);if(d>=R)continue;near=Math.min(near,d);const a=d>.5?Math.atan2(dy,dx):u.i*2.4,k=1-d/R;x+=Math.cos(a)*k;y+=Math.sin(a)*k}
  if(near>=R)return;const l=Math.hypot(u.dir.x,u.dir.y);if(l>.1)u.dir={x:u.dir.x/l+x*1.1,y:u.dir.y/l+y*1.1};else if(near<27){const n=Math.hypot(x,y)||1;u.dir={x:x/n*.45,y:y/n*.45}}}
/* AI 看到前面地上有陷阱（蛛網、毒菇）就繞一下；老手比較會注意到，沒注意到就照踩 */
function dodge(h,list,sees){if(!list.length)return;const K=h.webs||(h.webs=new Map());for(const w of list){if(!K.has(w)){if(!sees(h,w))continue;K.set(w,Math.random()<.35+handOf(h).skill*.5)}
    const dx=w.x-h.x,dy=w.y-h.y,d=Math.hypot(dx,dy),l=Math.hypot(h.dir.x,h.dir.y);if(!K.get(w)||l<.01||d>1.5*T||(dx*h.dir.x+dy*h.dir.y)/(d*l||1)<.3)continue;const s=h.dir.x*dy-h.dir.y*dx>0?1:-1,ux=h.dir.x/l,uy=h.dir.y/l;h.dir={x:ux*.6+uy*s,y:uy*.6-ux*s};return}}
/* 被傳送、救出來時剛好疊在別人身上：慢慢推開 */
function unstack(dt){if(passMate())return;const S=GAME.solid||{},A=G.humans.filter(u=>S.who?S.who(u):u.state==='alive');for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(sideOf(a)!==sideOf(b)||S.skip&&S.skip(a,b))continue;const dx=a.x-b.x,dy=a.y-b.y;if(Math.hypot(dx,dy*MATE_Y)>a.r+b.r-2)continue;
    const g=Math.hypot(dx,dy)>.5?Math.atan2(dy,dx):a.i*2.4;for(const[u,q]of[[a,g],[b,g+Math.PI]]){if(u.rem)continue;const X=u.x+Math.cos(q)*60*dt,Y=u.y+Math.sin(q)*60*dt;if(!collideW(X,u.y,u.r))u.x=X;if(!collideW(u.x,Y,u.r))u.y=Y}}}
/* 被打退：沿著 a 方向推 d 像素，不會穿牆 */
function shove(u,a,d){const f=u.face;moveEnt(u,Math.cos(a),Math.sin(a),d,1);u.face=f}
/* 目標在當下，或在遠端玩家當時看到的位置，只要有一個算打中就算 */
function spots(u,o){const L=[[o.x,o.y]];if(u.rem&&o.trail){const t0=G.time-lagOf(u);for(const p of o.trail)if(p[0]>=t0)L.push([p[1],p[2]])}return L}
/* ---------- 鬼的攻擊：每款一樣 ----------
   攻擊鍵揮爪（有前搖、打得到前方一小段）；身體碰到人也算打中。兩種共用同一個冷卻，不會同時打兩下。
   GAME.claw：prey() 可能被打的人、can(z,h) 這個人現在打不打得到、reach(z) 手多長、hit(z,h,bump) 打中之後（bump 是身體撞到的）、no(z) 現在不能出手 */
const CLAW={wind:.15,windAI:.22,arc:1.15,cd:.75,touch:2};
const clawNo=z=>z.stun>0||!!(GAME.claw.no&&GAME.claw.no(z));
function clawStart(z){if(z.cdT>0||z.biW>0||clawNo(z))return;z.biW=z.ai?CLAW.windAI:CLAW.wind}
/* 真人操作時，朝游標或朝自己跑的方向都算，不用瞄得很準 */
const clawAng=(z,a)=>Math.min(angDiff(a,z.aim??z.face),!z.ai&&Math.hypot(z.dir.x,z.dir.y)>.1?angDiff(a,Math.atan2(z.dir.y,z.dir.x)):9);
function clawFind(z,reach,arc){let b=null,bd=1e9;for(const h of GAME.claw.prey()){if(!GAME.claw.can(z,h))continue;spots(z,h).forEach(([x,y],i)=>{const d=Math.hypot(x-z.x,y-z.y);if(d<z.r+h.r+reach+(i&&arc>3?3:0)&&d<bd&&(arc>3||clawAng(z,Math.atan2(y-z.y,x-z.x))<arc)&&los(z.x,z.y,h.x,h.y)){bd=d;b=h}})}return b}
function clawStep(z,dt){const C=GAME.claw;if(clawNo(z)){z.biW=0;return}
  if(z.biW>0){z.biW-=dt;if(z.biW<=0){z.biW=0;z.cdT=CLAW.cd;z.sw=.2;const h=clawFind(z,C.reach(z),CLAW.arc);if(h)C.hit(z,h);else{z.rec=Math.max(z.rec||0,z.ai?.25:.12);sfx(z,8,240,120,.08,.04,'triangle')}return}}
  if(!(z.cdT>0)){const h=clawFind(z,CLAW.touch,9);if(h){z.biW=0;z.cdT=CLAW.cd;z.sw=.2;C.hit(z,h,true)}}}
/* AI：看起來夠近就揮，距離用看的，會有撲空的時候 */
function clawAI(z,h){if(!(z.cdT>0)&&!(z.biW>0)&&!(h.inv>.3)&&dist(z,h)<z.r+h.r+GAME.claw.reach(z)+6&&clickNow(z)){z.aim=aimAtMan(z,h);clawStart(z)}}
/* 子彈軌跡 */
function tracer(x,y,x2,y2,c){if(REC)EV.push(['b',Math.round(x),Math.round(y),Math.round(x2),Math.round(y2),c]);G.tr.push({x,y,x2,y2,c,age:0})}
/* ---------- AI 走路 ---------- */
const tileOf=o=>tIdx(o.x,o.y);
const cellXY=c=>({x:(c%W)*T+T/2,y:((c/W)|0)*T+T/2});
function goTo(u,x,y){const sd=bfs(tIdx(u.x,u.y));u.path=buildPath(sd,tIdx(x,y))}
function walkAI(u,dt){if(u.nudgeT>0){u.nudgeT-=dt;return u.nudgeDir}stuckCheck(u,dt);return followPath(u)}
const seen=(u,o,R)=>dist(u,o)<R*T&&los(u.x,u.y,o.x,o.y);
function turnTo(u,a,rate,dt){let d=((a-u.aim+Math.PI*3)%(Math.PI*2))-Math.PI;const m=rate*dt;u.aim+=clamp(d,-m,m);return Math.abs(d)}
