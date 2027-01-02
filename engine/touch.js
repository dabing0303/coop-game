/* ========== 手機操作（每款共用） ==========
   左半邊拖曳走路；右下角的按鈕由各遊戲的 GAME.tb(P) 決定，回傳 [{a,t,p,...}]：
     a 動作：ACT 裡的名稱、atk（攻擊）或 wheel（換格子）　t 按鈕文字　s 小字　p 位置 0～6（0 最大，在右下角）　off 變暗　on 亮起　cd,max 冷卻
   瞄準：手機沒有游標，GAME.foes(P) 回傳可以瞄的敵人，自動轉向「看得到」的最近一個；沒有就朝走路的方向。
   跟滑鼠一樣有轉身時間，看不到、隔著牆的都不會瞄 */
const TSPIN=11,TAIM={u:null,t:0};
function touchAim(P,dt=1/60){const n=performance.now(),d=P.in.d,mv=Math.hypot(d.x,d.y)>.1;
  if(n-TAIM.t>80||TAIM.g!==G){TAIM.t=n;TAIM.g=G;const R=GAME.sight(P)*T;let b=null,bs=1e9;for(const u of GAME.foes(P)){const q=dist(P,u);if(q>R+(u.r||0)||!los(P.x,P.y,u.x,u.y))continue;const s=u===TAIM.u?q*.7:q;if(s<bs){bs=s;b=u}}TAIM.u=b}      // 正在瞄的那個優先，不會兩隻之間一直跳
  const u=TAIM.u;if(!u&&!mv)return;const a=u?Math.atan2(u.y-P.y,u.x-P.x):Math.atan2(d.y,d.x);let k=((a-P.aim)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;if(!Number.isFinite(k))k=0,P.aim=a;const m=TSPIN*dt*1.5;
  P.aim=u?P.aim+clamp(k,-m,m):a;P.aimD=u?dist(P,u):4*T}
/* 更新準心方向和距離：電腦看滑鼠，手機自動瞄 */
function aimNow(P){if(isTouch)return touchAim(P);const v=mouseVec();if(v&&v.d>3){P.aim=Math.atan2(v.y,v.x);P.aimD=v.d*DPR/G.cam.s}}
/* 正在瞄誰：四個角框住 */
function touchMark(){const u=TAIM.u;if(!u||TAIM.g!==G||!G.cam||!G.running||G.spectate||G.fin)return;const c=G.cam,x=c.ox+u.x*c.s,y=c.oy+u.y*c.s,r=((u.r||11)+9)*c.s;ctx.setTransform(1,0,0,1,x,y);ctx.strokeStyle='#ffd24a';ctx.globalAlpha=.9;ctx.lineWidth=2*DPR;ctx.beginPath();for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){ctx.moveTo(i*r,j*r*.5);ctx.lineTo(i*r,j*r);ctx.lineTo(i*r*.5,j*r)}ctx.stroke();ctx.globalAlpha=1;ctx.setTransform(1,0,0,1,0,0)}
const TBS=[],TNUB=el('i');
if(isTouch){
  const J=el('div');J.id='joy';J.append(TNUB);document.body.append(J);
  const put=()=>{J.style.display=joy.on?'block':'none';J.style.left=joy.ox+'px';J.style.top=joy.oy+'px';TNUB.style.transform=`translate(${joy.dx*44}px,${joy.dy*44}px)`};
  const end=e=>{for(const t of e.changedTouches)if(t.identifier===joy.id){joy.on=false;joy.dx=joy.dy=0;put()}};
  cv.addEventListener('touchstart',e=>{audio();if(G&&G.fin){if(finAge()>FIN.skip)finEnd();return}for(const t of e.changedTouches)if(t.clientX<VW*.55&&!joy.on&&G&&G.running&&!G.spectate){joy.on=true;joy.id=t.identifier;joy.ox=t.clientX;joy.oy=t.clientY;joy.dx=joy.dy=0;put()}e.preventDefault()},{passive:false});
  cv.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===joy.id){let dx=t.clientX-joy.ox,dy=t.clientY-joy.oy;const l=Math.hypot(dx,dy);if(l>50){dx*=50/l;dy*=50/l}joy.dx=dx/50;joy.dy=dy/50;put()}e.preventDefault()},{passive:false});
  cv.addEventListener('touchend',end);cv.addEventListener('touchcancel',end);
  /* 手指一定要放開才算，按鈕中途換了用途也不會卡住 */
  for(let p=0;p<7;p++){const b=el('div','tb p'+p),l=el('span'),s=el('small'),i=el('i');b.append(l,s,i);b.style.display='none';$('touch').append(b);TBS.push({b,l,s,i});
    let up=null;const off=()=>{if(up)up();up=null;b.classList.remove('dn')};
    b.addEventListener('touchstart',e=>{e.preventDefault();audio();off();const a=b.dataset.a;if(!a||!G||!G.running)return;b.classList.add('dn');
      if(a==='atk'){mouse.on=pressed.atk=true;up=()=>{mouse.on=false}}else if(a==='wheel')pressed.wheel=1;else{const k=BIND[a];keys[k]=pressed[k]=true;up=()=>{keys[k]=false}}},{passive:false});
    for(const k of['touchend','touchcancel'])b.addEventListener(k,e=>{e.preventDefault();off()})}
  mini.addEventListener('click',()=>{if(G&&G.running)setNearby(!NEARBY)});
  /* 切出去再回來：放開所有按鍵 */
  document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k in keys)keys[k]=false;mouse.on=false;joy.on=false;joy.dx=joy.dy=0;put()}})}
function touchTick(){if(!isTouch)return;const on=G&&G.running&&!G.spectate&&!G.watch;$('touch').style.display=on?'block':'none';if(!on)return;const L=GAME.tb(G.player);
  TBS.forEach((q,p)=>{const o=L.find(x=>x&&x.p===p);q.b.style.display=o?'':'none';if(!o)return;q.b.dataset.a=o.a;if(q.l.dataset.t!==o.t){q.l.dataset.t=o.t;q.l.textContent=o.t}const s=o.s||'';if(q.s.dataset.t!==s){q.s.dataset.t=s;q.s.textContent=s}q.b.classList.toggle('off',!!o.off);q.b.classList.toggle('on',!!o.on);q.i.style.height=(o.cd>0?Math.min(1,o.cd/o.max)*100:0)+'%'})}
