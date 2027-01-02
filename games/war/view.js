/* ========== 畫面 ========== */
const fig=(m,o)=>body(m,{...o,look:o.w?{hand:wHand}:null});
function unitPic(cls,color){const id=cls+color;return figPic(id,m=>fig(m,{cls,color,fx:.45,fy:.6,ph:0,w:'none'}))}
const uImg=u=>`<img src="${unitPic(u.cls,u.color)}" alt="">`;
const crown=(m,x,y,k)=>poly(m,[x-9*k,y-5*k,x-4.5*k,y-1*k,x,y-8*k,x+4.5*k,y-1*k,x+9*k,y-5*k,x+7*k,y+5*k,x-7*k,y+5*k],'#ffd24a','#3a2408',1.4*k);
/* 盾牌：拿在面對的方向；越破裂痕越多，破掉時只剩虛線框 */
function drawShield(u){const a=u.face,f=u.shH/pkV(u,'shd'),c=PKS.shd.c,k=.55+.45*Math.abs(Math.sin(a)),P0=[-8,-10,0,-12,8,-10,8,2,4,8,0,11,-4,8,-8,2],P=P0.map((q,i)=>i%2?q:q*k);ctx.save();ctx.translate(Math.cos(a)*12,Math.sin(a)*7-2);
  if(f>0){poly(ctx,P,c,'#101722',1.8);poly(ctx,[0,-12,8*k,-10,8*k,2,4*k,8,0,11],'rgba(16,23,34,.25)');rc(ctx,'#e4eef8',-1.2,-8,2.4,14);rc(ctx,'#e4eef8',-5*k,-4,10*k,2.4);if(f<.7)poly(ctx,[6*k,-9,1,-3,5*k,0],null,'#101722',1.3);if(f<.4)poly(ctx,[-6*k,-6,-2,2,-4*k,6],null,'#101722',1.3)}else{ctx.globalAlpha*=.45;poly(ctx,P,null,c,1.3)}ctx.restore()}
function drawUnit(u,me,t){const tm=TEAM[u.side];ctx.save();ctx.translate(u.x,u.y);let al=u.inv>0&&Math.floor(t*10)%2?.45:1;ctx.globalAlpha=al;const ly=lying(),K=u.vip?1.18:1;
  if(u.vip){const g=ctx.createRadialGradient(0,2,4,0,2,34);g.addColorStop(0,'rgba(255,210,74,.32)');g.addColorStop(1,'rgba(255,210,74,0)');ctx.fillStyle=g;ctx.fillRect(-34,-32,68,68)}
  poly(ctx,[-10,9,-6,5,6,5,10,9,6,13,-6,13],'rgba(0,0,0,.45)');poly(ctx,[-14,9,-8,3,8,3,14,9,8,15,-8,15],null,me?'#fff':tm.c,me?2.2:1.8);
  const ph=walkPh(u),fx=Math.cos(u.face),fy=Math.sin(u.face),s=held(u);ctx.save();ctx.scale(K,K);
  if(ly>0){ctx.translate(5*ly,3*ly);ctx.rotate(1.45*ly);fig(ctx,{cls:u.cls,color:u.color,fx:.2,fy:.9,ph:0,w:'none'})}else{ctx.translate(0,-Math.abs(Math.sin(ph))*1.5);fig(ctx,{cls:u.cls,color:u.color,fx,fy,ph,w:s?s.k:'pistol',sw:u.sw})}
  if(pkLv(u,'shd')&&ly<=0)drawShield(u);
  if(u.hurtFx>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=u.hurtFx*3;poly(ctx,[-7,-17,7,-17,9,0,7,9,-7,9,-9,0],'rgba(255,255,255,.55)')}ctx.restore();ctx.globalAlpha=al;
  const top=-32*K,r=u.hp/u.maxHp;if(u.vip)crown(ctx,0,top-9,.9);
  if(me||r<1||u.vip){rc(ctx,'rgba(10,6,12,.85)',-14,top,28,5);rc(ctx,u.side==='h'?'#5aa9ff':'#ff6a5e',-13,top+1,26*Math.max(0,r),3)}
  if(u.arm>0){rc(ctx,'rgba(10,6,12,.85)',-14,top+5,28,4);const w=26/Math.max(5,u.arm);for(let i=0;i<u.arm;i++)rc(ctx,'#9fd0ff',-13+i*w,top+6,w-.7,2)}
  gunBars(u,top);
  if(u.stun>0)for(let i=0;i<3;i++){const a=t*5+i*2.09,X=Math.cos(a)*13,Y=top+4+Math.sin(a)*4;poly(ctx,[X-2.4,Y,X,Y-2.4,X+2.4,Y,X,Y+2.4],'#ffe08c')}
  const ny=(u.ai?24:28)*(u.vip?1.12:1);ctx.font=`bold ${u.ai?10:12}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.strokeStyle='rgba(10,6,12,.85)';ctx.strokeText(u.name,0,ny);ctx.fillStyle=me?'#fff':tm.l;ctx.fillText(u.name,0,ny);ctx.restore()}
function drawDown(u){ctx.save();ctx.translate(u.x,u.y);ctx.globalAlpha=u.state==='dead'?.9:.7;poly(ctx,[-14,8,-9,3,-2,6,6,2,14,7,9,13,-2,11,-10,14],'rgba(110,18,28,.6)');ctx.translate(4,2);ctx.rotate(1.45);fig(ctx,{cls:u.cls,color:'#5b5666',fx:.2,fy:.9,ph:0,w:'none'});ctx.restore()}
function drawBase(b,t){const c=TEAM[b.side].c;ctx.save();ctx.translate(b.x,b.y);ctx.globalAlpha=.22;poly(ctx,[-46,-18,-20,-44,20,-44,46,-18,46,18,20,44,-20,44,-46,18],c);ctx.globalAlpha=.8;poly(ctx,[-46,-18,-20,-44,20,-44,46,-18,46,18,20,44,-20,44,-46,18],null,c,2.5);ctx.globalAlpha=1;
  rc(ctx,'#120c14',-2.5,-40,5,42);rc(ctx,'#c9a35a',-1.5,-39,3,40);const w=Math.sin(t*3)*2;poly(ctx,[2,-38,24,-36+w,22,-29-w,24,-22+w,2,-24],c,'#120c14',1.4);ctx.restore()}
/* 補給架：平貼在地上，可以走過去。空的時候寫還要幾秒 */
function drawRack(b){ctx.save();ctx.textAlign='center';b.rack.forEach((r,i)=>{const w=13,c=TEAM[b.side].c;rc(ctx,'rgba(58,46,30,.85)',r.x-w,r.y-w,w*2,w*2);for(let k=0;k<3;k++)rc(ctx,'rgba(120,94,56,.55)',r.x-w+2,r.y-w+3+k*8,w*2-4,5);for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){rc(ctx,c,r.x+(x<0?-w:w-7),r.y+(y<0?-w:w-2),7,2);rc(ctx,c,r.x+(x<0?-w:w-2),r.y+(y<0?-w:w-7),2,7)}
  if(!r.it&&r.t>0){ctx.font='900 12px "Noto Sans TC",sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(10,6,12,.85)';ctx.strokeText(Math.ceil(r.t),r.x,r.y+4);ctx.fillStyle='#ffe08c';ctx.fillText(Math.ceil(r.t),r.x,r.y+4)}});
  const[p,q]=b.rack;ctx.font='bold 10px "Noto Sans TC",sans-serif';ctx.lineWidth=2.5;ctx.strokeStyle='rgba(10,6,12,.85)';const t=en18()?UI18.tr('補給架'):'補給架';ctx.strokeText(t,(p.x+q.x)/2,p.y+24);ctx.fillStyle='#ffe08c';ctx.fillText(t,(p.x+q.x)/2,p.y+24);ctx.restore()}

/* ---------- 觀戰 ---------- */
function specList(){const L=s=>{const a=living(s);return[...a.filter(u=>!u.ai),...a.filter(u=>u.ai)]},me=G.player.side,m=L(me);return SPEC==='team'&&m.length&&!G.watch?m:[...m,...L(other(me))]}
const specBar=()=>specPut(G.spectate,e=>`<span style="color:${TEAM[e.side].l}">${TEAM[e.side].name}${e.vip?'守護對象':''}</span><em>${e.hp} / ${e.maxHp} 血</em>`,e=>pkStrip(e));
function viewTick(dt){const P=G.player;G.spectate=P.state==='gone';ffShow();
  fxAge(dt);}
function render(time){
  const F=frameStart(time,()=>true);if(!F)return;const{cam,viewer,vR,s,ox,oy,rdt,onScr,inView,see}=F;
  for(const k of['h','g'])if(onScr(G.base[k].x,G.base[k].y,70)){drawBase(G.base[k],time)}for(const k of['h','g'])if(inView(G.base[k].rack[0].x,G.base[k].rack[0].y,16))drawRack(G.base[k]);
  drawLoot(F,time);
  const vis=G.humans.filter(u=>onScr(u.x,u.y,60)&&see(u));for(const u of vis)if(!alive(u))drawDown(u);for(const u of vis.filter(alive).sort((a,b)=>a.y-b.y))drawUnit(u,u===cam,time);
  if(G.running&&rdt>0)for(const u of vis)if(alive(u)){if(u.brT>0&&Math.random()<rdt*34)fxP(u.x,u.y-2,{c:Math.random()<.5?'#ff8a3a':'#ffd24a',sp:12,up:46,life:.5,sz:4,jit:16});if(rageOf(u)&&Math.random()<rdt*14)fxP(u.x,u.y+2,{c:PKS.rage.c,sp:10,up:34,life:.5,sz:2.4,jit:18})}
  for(const u of vis)if(alive(u)&&u.icT>0){ctx.globalAlpha=Math.min(1,u.icT*2)*.9;for(let i=0;i<5;i++){const a=i*1.257+.3,x=u.x+Math.cos(a)*12,y=u.y+9+Math.sin(a)*5,h=i%2?6:9;poly(ctx,[x-3,y+2,x-.5,y-h,x+3,y+2],PKS.ice.c,'#dff8ff',1)}ctx.globalAlpha=1}
  if(G.running&&rdt>0)for(const u of vis)if(alive(u)&&Math.hypot(u.dir.x,u.dir.y)>.1&&Math.random()<rdt*3)fxP(u.x,u.y+8,{c:'#6a5a70',sh:'smoke',add:false,sp:10,life:.7,sz:2.5,grow:5});
  drawTracers(inView)
  fxUpdate(rdt);fxDraw(onScr);ctx.setTransform(1,0,0,1,0,0);if(viewer)drawFog(viewer,vR,ox,oy,s,time);ctx.setTransform(s,0,0,s,ox,oy);
  /* 看不到的隊友也顯示輪廓和名字，才知道大家在哪 */
  if(viewer)for(const u of G.humans)if(u!==viewer&&!foe(u,viewer)&&alive(u)&&!see(u)&&onScr(u.x,u.y,30)){ctx.globalAlpha=.55;poly(ctx,[u.x-6,u.y-14,u.x+6,u.y-14,u.x+9,u.y,u.x+7,u.y+9,u.x-7,u.y+9,u.x-9,u.y],null,TEAM[u.side].l,2);ctx.globalAlpha=1;if(u.vip)crown(ctx,u.x,u.y-24,.8)}
  for(const p of G.show)if((!viewer||p.side!==viewer.side)&&onScr(p.x,p.y,60)){const r=16+Math.sin(time*8)*3;ctx.globalAlpha=Math.min(1,p.t);poly(ctx,[p.x,p.y-r,p.x+r,p.y,p.x,p.y+r,p.x-r,p.y],null,TEAM[p.side].l,3);if(p.v)crown(ctx,p.x,p.y,1);ctx.globalAlpha=1}
  drawFts(inView);ctx.globalAlpha=1;
  /* 箭頭：曝光的敵人、自己的守護對象 */
  if(viewer){const V=MODE&&G.humans.find(u=>u.vip&&u.side===viewer.side),E=MODE&&!VSHOW&&G.humans.find(u=>u.vip&&foe(u,viewer)),L=G.show.filter(p=>p.side!==viewer.side).sort((a,b)=>dist(a,viewer)-dist(b,viewer)).slice(0,!MODE&&finalOn()?1:2).map(p=>[p,TEAM[p.side].l,p.v?'打倒 ':'敵人 ']);if(E&&alive(E))L.push([E,TEAM[E.side].l,'打倒 ']);if(V&&V!==viewer&&alive(V))L.push([V,'#ffd24a','保護 ']);
    for(const[p,c,tx]of L)arrowTo(p,c,tx,viewer,ox,oy,s)}
  ctx.setTransform(1,0,0,1,0,0);const P=G.player,cw=cv.width,ch=cv.height;
  if(viewer&&G.time<WAKE){ctx.fillStyle=`rgba(4,2,8,${(.85*(1-G.time/WAKE)).toFixed(3)})`;ctx.fillRect(0,0,cw,ch)}
  if(P.state==='dead'){ctx.fillStyle='rgba(8,4,12,.55)';ctx.fillRect(0,0,cw,ch)}else if(!G.spectate)lowHp(P,time);if(G.catchFx>0&&P.hurtFx>0)vig('180,0,30',G.catchFx*.4);
  if(!isTouch&&G.running&&!G.spectate&&alive(P)){const w=held(P);crosshair('#fff',w&&isGun(w.k)?6+WPN[w.k].spread*70+(P.cdT>0?4:0):6,7,rofRing(P),aimPt(P))}
  if(!G.miniT||time-G.miniT>(NEARBY?.03:.066)||time<G.miniT){G.miniT=time;drawMini()}}
function drawMini(){const{sc,f,OL,Q,X,Y,oct,edge,v,time}=miniStart(),cr=[-11,-7,-5,-1,0,-10,5,-1,11,-7,8,7,-8,7];
  for(const k of['h','g'])Q(X(G.base[k]),Y(G.base[k]),[-16,-16,16,-16,16,16,-16,16],null,TEAM[k].c,4);
  for(const k of['h','g']){const[p,q]=G.base[k].rack,r={x:(p.x+q.x)/2,y:p.y};Q(X(r),Y(r),[-9,-6,9,-6,9,6,-9,6],'#ffe08c',TEAM[k].c,3)}
  /* 看過的物品會留在小地圖上（淡一點），走近看到被拿走才消失。跟電腦記得的規則一樣 */
  const at=i=>Math.round(i.x)+','+Math.round(i.y)+i.k,sees=i=>eyeSee(v,i.x,i.y,uVis(v)),sq=i=>Q(X(i),Y(i),[-5,-5,5,-5,5,5,-5,5],OL,WPN[i.k].c,3);
  if(!v)G.items.forEach(sq);else{if(!G.memo||G.memoV!==v){G.memo=new Map();G.memoV=v}const M=G.memo,now=new Set();for(const i of G.items)if(!i.rk&&sees(i)){now.add(at(i));M.set(at(i),{x:i.x,y:i.y,k:i.k})}for(const[k,i]of M){const on=now.has(k);if(!on&&sees(i)){M.delete(k);continue}mx.globalAlpha=on?1:.55;sq(i)}mx.globalAlpha=1}
  for(const u of G.humans){if(u===v||!alive(u))continue;if(v&&foe(u,v)&&!(u.vip&&!VSHOW)&&!(u.scT>0)&&!eyeSee(v,u.x,u.y,uVis(v)))continue;if(u.scT>0&&v&&foe(u,v)){const r=13+Math.sin(time*7)*3;Q(X(u),Y(u),[0,-r,r,0,0,r,-r,0],null,WPN.scan.c,2.5)}if(u.vip){const[x,y]=edge(X(u),Y(u)),k=1.35+Math.sin(time*4)*.12;Q(x,y,cr.map(q=>q*k),TEAM[u.side].l,OL,2);continue}else Q(X(u),Y(u),oct(u.ai?6.5:8.5),u.ai?TEAM[u.side].c:TEAM[u.side].l,OL,2)}
  for(const p of G.show)if(!v||p.side!==v.side){const[x,y]=edge(X(p),Y(p)),r=13+Math.sin(time*8)*3;Q(x,y,[0,-r,r,0,0,r,-r,0],null,TEAM[p.side].l,3);if(p.v)Q(x,y,cr,TEAM[p.side].l,OL,2)}
  if(v)miniMe(mx,v,sc,f,time)}
function beginView(){G.snapT=0;SEL=0;BRD_T=false;viewStart();
  if(rejoined(WAKE+1))return;
  diffNote();addLog(isTouch?'靠近槍按「撿起」，按住「開槍」會自動瞄準看得到的敵人':`手槍子彈無限，靠近更好的槍按 ${kn('pick')} 撿起來。${atkKey()}攻擊，滾輪或數字鍵換格子`,'#ffb347',1);if(!isTouch)addLog(`按住 ${kn('info')} 看雙方戰況`,'#7fe0ff',1)}
