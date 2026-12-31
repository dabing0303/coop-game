function drawCrate(x,y,c,sc){ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.shadowColor=c.col;ctx.shadowBlur=10;ctx.fillStyle='#6b4a2a';ctx.strokeStyle=c.col;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-10,-9,20,18,3);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  ctx.strokeStyle='rgba(30,18,8,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-10,-3);ctx.lineTo(10,-3);ctx.moveTo(-10,3);ctx.lineTo(10,3);ctx.stroke();ctx.fillStyle=c.col;ctx.fillRect(-2.5,-9,5,18);ctx.restore()}
/* 進場畫面：房主和朋友共用 */
function beginView(){const role=G.role,cls=G.player.cls,g1=G.ghosts[0].cls,g2=G.ghosts[1].cls;G.snapT=0;
  viewStart();
  buildTouch();if(G.time>GRACE){addLog(G.watch?'中途進來，先觀戰':'重新連上了，繼續','#5dff9a',1);return}
  if(!ruleSame(G.conf))addLog(`這場用自訂任務設定：完成 ${NEED} 個開門，${WIN_ESC} 人逃出就贏`,'#ffd36b',1);
  if(G.diff)addLog(`這場的強度：${G.diff}`,'#ff8ca0',1);
  if(role==='h'&&!AUTO.on)addLog(isTouch?'按右下「自動」鍵可讓技能自動施放':'按 {auto} 鍵可讓技能自動施放','#7fe0ff',1);
  if(role==='h'){addLog(`你是${CLS[cls].name}。找到任務點，按住 {task} 修復…`,'#ffb347',1);addLog(`這場的兩隻鬼是「${GCLS[g1].name}」和「${GCLS[g2].name}」`,'#ff8c5a',1)}
  else{const o=G.ghosts.find(q=>q!==G.player);addLog(`你是${GCLS[cls].name}，隊友是${o.ai?' AI 的':o.name+' 的'}「${GCLS[o.cls].name}」。${GRACE} 秒後甦醒…`,'#ffb347',1);addLog(`${atkKey()}揮爪，直接撞到人也算攻擊`,'#ffb347',1)}
}
/* 只跟自己畫面有關的：心跳、紅光、觀戰 */
function viewTick(dt){const P=G.player;
  G.spectate=P.kind==='h'&&(P.state==='dead'||P.state==='escaped');$('ff').style.display=G.spectate&&G.solo&&HOST&&G.running?'block':'none';
  for(const f of G.fts)f.age+=dt;G.fts=G.fts.filter(f=>f.age<1.2);
  G.pulse=Math.max(0,G.pulse-dt*2);G.catchFx=Math.max(0,G.catchFx-dt*1.5);
  if(G.role==='h'&&P.state==='alive'){const g=nearestGhost(P),d=dist(P,g),sr=gSenseR(g)*T;if(d<sr){G.hb-=dt;if(G.hb<=0){G.hb=.3+(d/sr)*.9;G.pulse=1;thump(.25*(1-d/sr)+.05)}}}}
function losB(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/8);for(let i=1;i<n;i++){const tx=tile(x1+(x2-x1)*i/n),ty=tile(y1+(y2-y1)*i/n);if(opaqueB(tx,ty))return false}return true}
function gSees(g,h){const d=dist(g,h);if(d<GNEAR*T)return true;if(d>gVis(g)*T+h.r)return false;if(angDiff(Math.atan2(h.y-g.y,h.x-g.x),g.face)>GCONE)return false;return losB(g.x,g.y,h.x,h.y)}
function drawHuman(h,me,t,viewerIsGhost,al=1){
  ctx.save();let alpha=al;if(h.inv>0&&Math.floor(t*10)%2)alpha=.4;if(h.stealthT>0)alpha=Math.min(alpha,.35);ctx.globalAlpha=alpha;ctx.translate(h.x,h.y);
  if(priestAura(h)){ctx.save();ctx.globalAlpha=alpha*.1;ctx.fillStyle='#5dff9a';ctx.beginPath();ctx.arc(0,0,HEAL_R*T,0,7);ctx.fill();ctx.globalAlpha=alpha*.35;ctx.strokeStyle='#5dff9a';ctx.setLineDash([6,6]);ctx.lineWidth=1.200;ctx.stroke();ctx.restore()}
  poly(ctx,[-10,9,-6,5,6,5,10,9,6,13,-6,13],'rgba(0,0,0,.45)');
  if(me||!h.ai)poly(ctx,[-14,9,-8,3,8,3,14,9,8,15,-8,15],null,me?'#fff':'#7fe0ff',1.800);
  if(phase(h)){ctx.shadowColor=h.chargeT>0?'#ffb347':'#7fe0ff';ctx.shadowBlur=14;for(let i=3;i>0;i--){ctx.save();ctx.globalAlpha=alpha*(.34-i*.08);ctx.translate(-Math.cos(h.face)*i*8,-Math.sin(h.face)*i*8);poly(ctx,[-6,-16,6,-16,8,1,7,9,-7,9,-8,1],h.color);ctx.restore()}}
  const ph=walkPh(h),ly=lying();ctx.save();if(ly>0){ctx.translate(5*ly,3*ly);ctx.rotate(1.45*ly);body(ctx,{cls:h.cls,color:h.color,fx:.2,fy:.9,ph:0})}else{ctx.translate(0,-Math.abs(Math.sin(ph))*1.500);body(ctx,{cls:h.cls,color:h.color,fx:Math.cos(h.face),fy:Math.sin(h.face),ph})}ctx.restore();ctx.shadowBlur=0;
  if(h.chargeT>0){ctx.strokeStyle='rgba(255,180,90,.85)';ctx.lineWidth=3;ctx.shadowColor='#ffb347';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(0,-2,h.r+9,h.face-1,h.face+1);ctx.stroke();ctx.shadowBlur=0}
  const r=h.hp/h.maxHp;if(me||r<1){const w=26;rc(ctx,'rgba(10,6,12,.85)',-w/2-1,-32,w+2,5);rc(ctx,r>.5?'#4fce7f':r>.25?'#ffb347':'#ff3b55',-w/2,-31,w*r,3)}
  if(h.slow>0){ctx.fillStyle='#c9a0ff';ctx.font='bold 10px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('慢',-19,-26)}
  ctx.font=`bold ${h.ai?10:12}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.lineWidth=2.500;ctx.lineJoin='round';ctx.strokeStyle='rgba(10,6,12,.8)';ctx.strokeText(h.name,0,h.ai?24:28);ctx.fillStyle=me?'#fff':h.ai?'rgba(255,255,255,.8)':'#7fe0ff';ctx.fillText(h.name,0,h.ai?24:28);
  ctx.restore()}
function priestAura(h){return h.cls==='priest'}
function drawGhost(g,t){const mine=g===G.player&&!G.spectate;
  ctx.save();ctx.translate(g.x,g.y+Math.sin(t*4)*2);const r=g.r+2;
  if(g.down>0){ctx.globalAlpha=.22+Math.sin(t*6)*.08}
  {const R=34,c=g.hurtFx>0?'127,224,255':g.dashT>0?'255,51,85':gC(g).col,q=ctx.createRadialGradient(0,2,4,0,2,R);if(g.lurkT>0)ctx.globalAlpha=.4;q.addColorStop(0,`rgba(${c},${g.dashT>0||g.hurtFx>0?.55:.22})`);q.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=q;ctx.fillRect(-R,2-R,R*2,R*2);poly(ctx,[-12,13,-7,9,7,9,12,13,7,17,-7,17],'rgba(0,0,0,.4)');
   const K=g.cls==='spider'?.98:1.12;ctx.save();if(g.stun>0){ctx.translate(Math.sin(t*38)*1.2,0);ctx.globalAlpha*=.75}ctx.scale(K,K);ghoArt(ctx,{k:g.cls,fx:Math.cos(g.face),fy:Math.sin(g.face),t,atk:g.sw>0||g.biW>0||g.dashT>0||g.wind>0});if(g.hurtFx>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=g.hurtFx*.5;poly(ctx,[-8,-18,8,-18,10,2,9,14,-9,14,-10,2],'#7fe0ff')}ctx.restore()}
  ctx.shadowBlur=0;if(g.down<=0&&G.time>=GRACE)drawClaw(g,mine,1,'#ffb3c0',2.6);
  if(g.slowT>0){ctx.strokeStyle='rgba(127,224,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r+5,0,7);ctx.stroke()}
  ctx.globalAlpha=1;
  if(g.blindT>0){ctx.fillStyle='rgba(40,30,60,.85)';poly(ctx,[-11,-17,11,-17,11,-9,-11,-9],'rgba(40,30,60,.9)')}
  const stt=[g.stun>0&&'暈',(g.slowT>0||g.hitT>0)&&'慢',g.blindT>0&&'盲'].filter(Boolean).join(' ');if(stt){ctx.font='bold 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffd28a';ctx.fillText(stt,0,-r-26)}
  ctx.font='bold 10px "Noto Sans TC",sans-serif';ctx.textAlign='center';
  if(g.wind>0&&g.stun<=0&&g.down<=0){const y=-r-30,z=1+Math.sin(t*22)*.08;ctx.save();ctx.translate(0,y);ctx.scale(z,z);poly(ctx,[-5,-13,5,-13,3,2,-3,2],'#ff3b55','#1a0508',2);poly(ctx,[-3,5,3,5,3,10,-3,10],'#ff3b55','#1a0508',2);ctx.restore()}
  if(G.time<GRACE){ctx.fillStyle='#ff8ca0';ctx.fillText(`甦醒中 ${Math.ceil(GRACE-G.time)}`,0,r+20)}
  else if(g.down>0){ctx.fillStyle='#7fe0ff';ctx.fillText(`消散 ${g.down.toFixed(1)}`,0,r+16)}
  else{ctx.fillStyle='#ffb3c0';ctx.fillText((g.ai?'':g.name+'・')+gC(g).name+(g.drain?' ・'+g.drain:''),0,r+20)}
  ctx.restore()}
/* ---------- 觀戰：左右切換看誰（真人朋友排前面，接著其他人類，最後是鬼） ---------- */
function specList(){const h=G.humans.filter(h=>h.state==='alive'||h.state==='downed');return[...h.filter(x=>!x.ai),...h.filter(x=>x.ai),...(SPEC==='team'&&h.length?[]:G.ghosts)]}
/* 工程師的監看畫面：右邊一排小螢幕，照每台監視器實際拍得到的範圍畫 */
function drawFeeds(v,time){const L=camsOf(v).sort((a,b)=>a.n-b.n);if(!L.length)return;const D=DPR,mob=document.body.classList.contains('mob'),w=(mob?118:204)*D,h=(mob?74:126)*D,z=w/(CAM.R*2.1*T),X=cv.width-w-12*D;
  L.forEach((c,i)=>{const Y=(mob?52:66)*D+i*(h+10*D),R=CAM.R*T,see=e=>dist(c,e)<R+e.r&&los(c.x,c.y,e.x,e.y);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(X,Y,w,h);ctx.clip();ctx.fillStyle='#04060a';ctx.fillRect(X,Y,w,h);
    ctx.setTransform(z,0,0,z,X+w/2-c.x*z,Y+h/2-c.y*z);const hw=w/z/2,hh=h/z/2,x0=clamp(c.x-hw,0,W*T),y0=clamp(c.y-hh,0,H*T),x1=clamp(c.x+hw,0,W*T),y1=clamp(c.y+hh,0,H*T);ctx.drawImage(mapCv,x0*MS,y0*MS,(x1-x0)*MS,(y1-y0)*MS,x0,y0,x1-x0,y1-y0);drawTrain(ctx);
    for(const t of G.tasks)if(Math.abs(t.x-c.x)<hw+40&&Math.abs(t.y-c.y)<hh+40)drawTask(t,time,false);for(const p of G.humans)if(p.state==='alive'&&!hidden(p)&&see(p))drawHuman(p,false,time,false);for(const g of G.ghosts)if(g.lurkT<=0&&see(g))drawGhost(g,time);
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='rgba(40,120,110,.2)';ctx.fillRect(X,Y,w,h);ctx.fillStyle='rgba(0,0,0,.2)';for(let y=Y+(time*20*D)%(4*D);y<Y+h;y+=4*D)ctx.fillRect(X,y,w,1.4*D);
    ctx.fillStyle='rgba(4,6,10,.75)';ctx.fillRect(X,Y,w,17*D);ctx.font=`bold ${11*D}px "Noto Sans TC",sans-serif`;ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=c.on?'#ff6a5a':'#bfeaf6';ctx.fillText(`${c.n} 號`+(c.on?'　發現鬼':''),X+7*D,Y+9*D);ctx.textAlign='right';if(time%1<.6){ctx.fillStyle='#ff4a3a';ctx.fillRect(X+w-13*D,Y+5.5*D,7*D,7*D)}ctx.restore();
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=(c.on?3:1.5)*D;ctx.strokeStyle=c.on?`rgba(255,74,58,${.7+Math.sin(time*10)*.3})`:'rgba(127,224,255,.45)';ctx.strokeRect(X,Y,w,h);ctx.restore()})}
function render(time){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050308';ctx.fillRect(0,0,cv.width,cv.height);
  if(!G)return;
  const cam=camTarget(),viewer=eyes(),GH=G.ghosts;const vR0=viewer?(viewer.kind==='g'?gVis(viewer):hVis(viewer))*T:0;
  const mob=document.body.classList.contains('mob');const sc=(G.role==='g'&&!G.spectate?Math.min(VW/(T*22),VH/(T*(mob?12:14))):Math.min(VW/(T*19),VH/(T*(mob?10.5:12.5))));const s=clamp(sc,.5,1.6)*DPR;
  G.rendering=true;const rdt=Math.min(.05,Math.max(0,time-(G.lastRT||time)));G.lastRT=time;
  G.shake=Math.max(0,(G.shake||0)-rdt*2.5);const shk=G.shake*G.shake*9*DPR;
  const ox=cv.width/2-cam.x*s+(Math.random()-.5)*shk,oy=cv.height/2-cam.y*s+(Math.random()-.5)*shk;G.cam={ox,oy,s};
  ctx.setTransform(s,0,0,s,ox,oy);
  {const vx0=Math.max(0,Math.floor(-ox/s)-2),vy0=Math.max(0,Math.floor(-oy/s)-2),vx1=Math.min(W*T,Math.ceil((cv.width-ox)/s)+2),vy1=Math.min(H*T,Math.ceil((cv.height-oy)/s)+2);
   if(vx1>vx0&&vy1>vy0)ctx.drawImage(mapCv,vx0*MS,vy0*MS,(vx1-vx0)*MS,(vy1-vy0)*MS,vx0,vy0,vx1-vx0,vy1-vy0);drawTrain(ctx)}
  const onScr=(x,y,m)=>{const X=ox+x*s,Y=oy+y*s,M=(m||40)*s;return X>-M&&Y>-M&&X<cv.width+M&&Y<cv.height+M};
  if(G.exitOpen)for(const ex of G.exits){if(!onScr(ex.x,ex.y,40))continue;ctx.save();ctx.shadowColor='#5dff9a';ctx.shadowBlur=20+Math.sin(time*5)*8;ctx.strokeStyle='#5dff9a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(ex.x,ex.y,14,0,7);ctx.stroke();ctx.restore()}
  for(const t of G.tasks)if(onScr(t.x,t.y,60))drawTask(t,time,false);
  if(G.running&&rdt>0){
    for(const t of G.tasks)if(!t.done&&Math.random()<rdt*14&&G.humans.some(h=>h.working&&h.state==='alive'&&dist(h,t)<taskR(t)))fxP(t.x,t.y-4,{c:Math.random()<.5?'#ffd28a':'#fff7c0',sh:'line',a:-Math.PI/2,spread:2.4,sp:170,g:420,life:.5,sz:1.5});
    if(viewer&&Math.random()<rdt*6){const a=Math.random()*6.28,r=Math.random()*vR0;fxP(viewer.x+Math.cos(a)*r,viewer.y+Math.sin(a)*r,{c:viewer.kind==='g'?'#ff7088':'#ffd7a0',sp:8,up:6,life:4,sz:1.1,drag:.2})}}
  for(const w of G.wards){const fade=Math.min(1,w.t/.6),pul=Math.sin(time*6)*.05;ctx.save();ctx.globalAlpha=fade;ctx.fillStyle=`rgba(255,225,140,${.13+pul})`;ctx.strokeStyle='rgba(255,225,140,.85)';ctx.lineWidth=3;ctx.shadowColor='#ffe08c';ctx.shadowBlur=16;ctx.beginPath();ctx.arc(w.x,w.y,WARD_R*T,0,7);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.lineWidth=2;ctx.beginPath();ctx.arc(w.x,w.y,WARD_R*T*(w.t/w.max),-Math.PI/2,-Math.PI/2+Math.PI*2*(w.t/w.max));ctx.stroke();ctx.restore()}
  for(const w of G.barriers){const fade=Math.min(1,w.t/.5),R=BAR_R*T;ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='rgba(120,80,40,.55)';ctx.strokeStyle='#d9a066';ctx.lineWidth=3;ctx.beginPath();ctx.arc(w.x,w.y,R,0,7);ctx.fill();ctx.stroke();
    ctx.strokeStyle='rgba(255,220,170,.6)';ctx.lineWidth=2;for(const o of[-.5,0,.5]){ctx.beginPath();ctx.moveTo(w.x-R*.7,w.y+o*R);ctx.lineTo(w.x+R*.7,w.y+o*R*.6);ctx.stroke()}
    ctx.lineWidth=2;ctx.beginPath();ctx.arc(w.x,w.y,R+4,-Math.PI/2,-Math.PI/2+Math.PI*2*(w.t/w.max));ctx.stroke();ctx.restore()}
  /* 蛛網：鬼都看得到；人類要走近 3 格內才看得到 */
  for(const w of G.traps){if(!onScr(w.x,w.y,30)||viewer&&viewer.kind==='h'&&!seesWeb(viewer,w))continue;const k=Math.min(1,w.age/.6);ctx.save();ctx.translate(w.x,w.y);ctx.globalAlpha=(viewer&&viewer.kind==='h'?.6:.85)*k;ctx.strokeStyle='#f0ebfa';webArt(ctx,17*k);ctx.restore()}
  /* 監視器：人類走近、鬼走到 4 格內才看得到 */
  for(const c of G.cams){if(!onScr(c.x,c.y,30)||viewer&&(viewer.kind==='g'?!(dist(viewer,c)<CAM.see*T&&gSeesP(viewer,c)):!(dist(viewer,c)<vR0&&los(viewer.x,viewer.y,c.x,c.y))))continue;ctx.save();ctx.translate(c.x,c.y);camArt(ctx,time,c.on);if(!viewer||viewer.kind==='h'){ctx.font='bold 10px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillStyle='#7fe0ff';ctx.fillText(c.n,0,16)}ctx.restore()}
  for(const gr of G.graves){ctx.fillStyle='#55505e';ctx.beginPath();ctx.roundRect(gr.x-7,gr.y-10,14,18,[7,7,2,2]);ctx.fill();ctx.fillStyle=gr.color;ctx.fillRect(gr.x-3,gr.y-4,6,2)}
  const vR=viewer?(viewer.kind==='g'?gVis(viewer):hVis(viewer))*T:0;
  const inView=(x,y,r)=>!viewer||(Math.hypot(viewer.x-x,viewer.y-y)<vR+(r||0)&&los(viewer.x,viewer.y,x,y));
  const see=e=>{if(!viewer||e===viewer)return true;if(viewer.kind==='g'&&e.kind==='g')return true;if(viewer.kind==='h'&&e.kind==='g'&&e.lurkT>0&&dist(viewer,e)>1.2*T)return false;if(viewer.kind==='g'&&e.kind==='h'){if(hidden(e))return false;if((viewer.senseT>0||G.exitOpen)&&!still(e))return true;return gSees(viewer,e)}return inView(e.x,e.y,e.r)};
  for(const h of G.humans)if(h.state==='downed'&&see(h)){const vis=true;ctx.save();ctx.globalAlpha=vis?1:.55;ctx.translate(h.x,h.y);
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(0,4,13,6,0,0,7);ctx.fill();ctx.save();ctx.translate(4,2);ctx.rotate(1.45);body(ctx,{cls:h.cls,color:shade(h.color,.7),fx:.2,fy:.9,ph:0});ctx.restore();ctx.globalAlpha=vis?1:.55;
    ctx.strokeStyle='#ff3b55';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,17,-Math.PI/2,-Math.PI/2+Math.PI*2*(h.downT/downMax(h)));ctx.stroke();
    if(h.revP>0){ctx.strokeStyle='#5dff9a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,22,-Math.PI/2,-Math.PI/2+Math.PI*2*h.revP);ctx.stroke()}
    ctx.fillStyle='#fff';ctx.font='900 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('倒地 '+Math.ceil(h.downT),0,-22);ctx.fillText(h.name,0,28);ctx.restore()}
  /* 替身：鬼看起來跟本人一樣，人類這邊看得出是假的 */
  for(const h of G.doubles)if(see(h))drawHuman(h,false,time,false,viewer&&viewer.kind==='g'?1:.55);
  for(const h of G.humans)if(h.state==='alive'&&see(h))drawHuman(h,h===cam,time,viewer&&viewer.kind==='g');
  for(const h of G.humans)if(h.blinkFx&&inView(h.blinkFx.x,h.blinkFx.y)){const a=1-h.blinkFx.age/.6;ctx.strokeStyle=`rgba(200,140,255,${a})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(h.blinkFx.x,h.blinkFx.y,8+h.blinkFx.age*40,0,7);ctx.stroke()}
  for(const a of G.arrows)if(inView(a.x,a.y)){const an=Math.atan2(a.vy,a.vx);ctx.save();ctx.translate(a.x,a.y);ctx.rotate(an);const ac=a.snare?'#fff1b8':'#e6fbff';ctx.strokeStyle=ac;ctx.lineWidth=a.snare?3.5:2.5;ctx.shadowColor=a.snare?'#ffb347':'#7fe0ff';ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(4,0);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(4,0,a.snare?4.5:3.5,0,7);ctx.fill();ctx.restore()}
  for(const c of G.cargos){
    if(c.state!=='done'&&c.state!=='hidden'&&onScr(c.bx,c.by,60)&&(!viewer||viewer.kind==='h'||G.spectate)){const pu=Math.sin(time*3)*3;ctx.save();ctx.strokeStyle=c.col;ctx.globalAlpha=.85;ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.lineDashOffset=-time*12;ctx.beginPath();ctx.arc(c.bx,c.by,22+pu,0,7);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(c.bx,c.by,7,0,7);ctx.stroke();
      ctx.globalAlpha=1;ctx.fillStyle=c.col;ctx.font='900 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText(`送達：${c.name}・${CARGO_FX[c.fx].name}`,c.bx,c.by-30-pu);ctx.restore()}
    if(c.state==='idle'&&onScr(c.x,c.y,40)&&(!viewer||(viewer.kind==='g'?gSeesP(viewer,c):inView(c.x,c.y,10))))drawCrate(c.x,c.y+Math.sin(time*2+c.x)*1.5,c,1)}
  for(const it of G.items){if(viewer&&(viewer.kind==='g'?!gSeesP(viewer,it):!inView(it.x,it.y,8)))continue;const I=ITEMS[it.type],bob=Math.sin(time*3+it.x)*2;ctx.save();ctx.translate(it.x,it.y+bob);ctx.shadowColor=I.c;ctx.shadowBlur=12;ctx.fillStyle='rgba(20,12,30,.85)';ctx.strokeStyle=I.c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle=I.c;ctx.font='900 12px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(I.ic,0,1);ctx.restore();ctx.textBaseline='alphabetic'}
  for(const k of G.hooks){const g=k.owner;if(!(inView(k.x,k.y,20)||see(g)))continue;ctx.strokeStyle='#b8b0a8';ctx.lineWidth=2.5;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(k.x,k.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#e8e0d8';ctx.beginPath();ctx.arc(k.x,k.y,5,0,7);ctx.fill()}
  for(const w of G.wisps){if(!inView(w.x,w.y,30)&&viewer&&viewer.kind==='h'&&w.tg!==viewer)continue;ctx.save();
    w.trail.forEach((p,i)=>{ctx.globalAlpha=i/w.trail.length*.4;ctx.fillStyle='#9dffb0';ctx.beginPath();ctx.arc(p[0],p[1],3+i*.4,0,7);ctx.fill()});
    ctx.globalAlpha=.95;ctx.shadowColor='#7dffa0';ctx.shadowBlur=16;ctx.fillStyle='#d9ffe0';ctx.beginPath();ctx.arc(w.x,w.y+Math.sin(time*10)*2,7,0,7);ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='#1a3a22';ctx.beginPath();ctx.arc(w.x-2.5,w.y-1,1.5,0,7);ctx.arc(w.x+2.5,w.y-1,1.5,0,7);ctx.fill();ctx.restore()}
  for(const h of G.humans)if(h.state==='alive'&&h.silenceT>0&&see(h)){ctx.fillStyle='#c9a0ff';ctx.font='900 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('封',h.x+15,h.y-12)}
  for(const h of G.humans)if(h.state==='alive'&&h.rootT>0&&see(h)){ctx.strokeStyle='rgba(201,160,255,.9)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(h.x,h.y,h.r+4+i*3,i,i+4);ctx.stroke()}}
  for(const m of G.smokes)if(inView(m.x,m.y,60)){const a=Math.min(1,(3-m.age)/1)*.55;for(let i=0;i<6;i++){const an=i*1.05+m.age*.6,rr=18+m.age*14;ctx.fillStyle=`rgba(150,140,170,${a})`;ctx.beginPath();ctx.arc(m.x+Math.cos(an)*rr*.6,m.y+Math.sin(an)*rr*.6,rr*.7,0,7);ctx.fill()}}
  if(G.running&&rdt>0){
    for(const h of G.humans){if(h.state!=='alive'||!see(h)||hidden(h))continue;const fast=h.boostT>0||h.adrT>0||h.chargeT>0||h.sprintT>0||h.inv>0&&h.flee>0;const mv=Math.hypot(h.dir.x,h.dir.y)>.1;
      if(fast&&mv&&Math.random()<rdt*30)fxP(h.x,h.y,{c:h.adrT>0?'#7fe0ff':h.chargeT>0?'#ffd28a':'#ffffff',sh:'line',a:Math.atan2(-h.dir.y,-h.dir.x),spread:.5,sp:160,life:.25,sz:1.5,jit:14});
      if(mv&&Math.random()<rdt*3)fxP(h.x,h.y+h.r*.7,{c:'#6a5a70',sh:'smoke',add:false,sp:10,life:.7,sz:2.5,grow:5});
      if(h.silenceT>0&&Math.random()<rdt*10)fxP(h.x,h.y,{c:'#c9a0ff',sp:20,up:30,life:.7,sz:1.6,jit:16});
      if(h.slow>0&&Math.random()<rdt*5)fxP(h.x,h.y+6,{c:'#7a5aa0',sp:5,g:60,life:.6,sz:1.6,jit:14,add:false})}
    for(const g of GH){if(!see(g)||g.lurkT>0)continue;const mv=Math.hypot(g.dir.x,g.dir.y)>.1&&g.stun<=0;
      if(mv&&Math.random()<rdt*(g.dashT>0?60:12))fxP(g.x,g.y+4,{c:g.dashT>0?'#ff5577':evo(g)?'#ff6a80':'#b49ad8',sp:g.dashT>0?60:14,up:10,life:g.dashT>0?.4:.9,sz:g.dashT>0?3:2.6,jit:g.r,drag:3});
      if(g.blindT>0&&Math.random()<rdt*8)fxP(g.x,g.y-8,{c:'#3a3445',sh:'smoke',add:false,sp:12,life:1,sz:5,grow:6,jit:14});
      if(hasRadar(g)&&Math.random()<rdt*4)fxP(g.x,g.y,{c:'#ff3b55',sp:30,life:.6,sz:1.4,jit:g.r*2})}}
  fxUpdate(rdt);fxDraw(onScr);
  for(const c of G.cargos)if(c.state==='carried'&&c.carrier&&see(c.carrier))drawCrate(c.carrier.x,c.carrier.y-c.carrier.r-16,c,.8);
  for(const g of GH){if(see(g)&&g.stun>0){ctx.save();ctx.fillStyle='#ffe08c';for(let i=0;i<3;i++){const a=time*5+i*2.09;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(g.x+Math.cos(a)*13,g.y-g.r-22+Math.sin(a)*4,2.6,0,7);ctx.fill()}ctx.restore()}
    if(see(g)&&evo(g)&&g.lurkT<=0){ctx.save();ctx.globalAlpha=.25+Math.sin(time*4)*.1;ctx.strokeStyle='#ff3b55';ctx.lineWidth=2;ctx.shadowColor='#ff3b55';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(g.x,g.y,g.r+8+Math.sin(time*3)*2,0,7);ctx.stroke();ctx.restore()}}
  for(const g of GH){if(see(g))drawGhost(g,time);
  if(g.repelFx&&inView(g.repelFx.x,g.repelFx.y)){const a=1-g.repelFx.age/.5;ctx.strokeStyle=`rgba(255,225,140,${a})`;ctx.lineWidth=4;ctx.shadowColor='#ffe08c';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(g.repelFx.x,g.repelFx.y,10+g.repelFx.age*160,0,7);ctx.stroke();ctx.shadowBlur=0}
  if(g.howlFx>0&&see(g)){ctx.strokeStyle=`rgba(200,120,255,${g.howlFx})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(g.x,g.y,5*T*(1-g.howlFx*.6),0,7);ctx.stroke()}}
  // 迷霧
  ctx.setTransform(1,0,0,1,0,0);
  if(viewer)drawFog(viewer,vR,ox,oy,s,time);
  // 霧上層
  if(viewer&&viewer.carry){const c=viewer.carry,X=ox+c.bx*s,Y=oy+c.by*s,m=40*DPR;if(X<m||Y<m||X>cv.width-m||Y>cv.height-m){const cx=cv.width/2,cy=cv.height/2,an=Math.atan2(Y-cy,X-cx),k=Math.min((cv.width/2-m)/Math.abs(Math.cos(an)||1e-3),(cv.height/2-m)/Math.abs(Math.sin(an)||1e-3));
    ctx.save();ctx.translate(cx+Math.cos(an)*k,cy+Math.sin(an)*k);ctx.rotate(an);ctx.fillStyle=c.col;ctx.globalAlpha=.85+Math.sin(time*6)*.15;ctx.beginPath();ctx.moveTo(14*DPR,0);ctx.lineTo(-8*DPR,-10*DPR);ctx.lineTo(-3*DPR,0);ctx.lineTo(-8*DPR,10*DPR);ctx.closePath();ctx.fill();ctx.restore()}}
  ctx.setTransform(s,0,0,s,ox,oy);
  if(viewer){for(const t of G.tasks)if(dist(viewer,t)>vR*.8)drawTask(t,time,true);if(G.exitOpen)for(const ex of G.exits)if(dist(viewer,ex)>vR*.8){ctx.fillStyle='#5dff9a';ctx.font='bold 13px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('出口',ex.x-ex.dx*38,ex.y-ex.dy*38+4)}}
  if(G.flareT>0&&G.flareP&&viewer&&viewer.kind==='h'){const fp=G.flareP,al=Math.min(1,G.flareT)*.22;ctx.save();const fg=ctx.createRadialGradient(fp.x,fp.y,0,fp.x,fp.y,FLARE_R*T);fg.addColorStop(0,`rgba(255,240,170,${al})`);fg.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=fg;ctx.beginPath();ctx.arc(fp.x,fp.y,FLARE_R*T,0,7);ctx.fill();ctx.restore()}
  if(G.flareT>0&&viewer&&viewer.kind==='h')for(const g of GH){if(see(g)||!lit(g))continue;const pl=.6+Math.sin(time*8)*.3;ctx.save();ctx.globalAlpha=Math.min(1,G.flareT)*pl;ctx.strokeStyle='#fff3b0';ctx.lineWidth=3;ctx.shadowColor='#ffe066';ctx.shadowBlur=16;ctx.beginPath();ctx.arc(g.x,g.y,18,0,7);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#fff3b0';ctx.font='900 13px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(gC(g).name,g.x,g.y-28);ctx.fillStyle='#ff3355';ctx.beginPath();ctx.arc(g.x-5,g.y-3,3,0,7);ctx.arc(g.x+5,g.y-3,3,0,7);ctx.fill();ctx.restore();ctx.textBaseline='alphabetic'}
  for(const f of G.flashes){if(viewer&&!inView(f.x,f.y,f.R)&&dist(viewer,f)>f.R)continue;const k=f.age/.45,rr=f.R*(.35+k*.65);ctx.save();
    const col=f.spray?'170,255,200':f.strong?'255,245,200':'255,255,255';const gr=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,rr);gr.addColorStop(0,`rgba(${col},${(1-k)*(f.strong||f.spray?.75:.45)})`);gr.addColorStop(1,`rgba(${col},0)`);
    ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.arc(f.x,f.y,rr,f.a-f.half,f.a+f.half);ctx.closePath();ctx.fill();ctx.strokeStyle=`rgba(${col},${(1-k)*.8})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,rr,f.a-f.half,f.a+f.half);ctx.stroke();ctx.restore()}
  const warnList=viewer&&viewer.kind==='h'&&viewer.state==='alive'?GH.filter(g=>!see(g)):[];
  for(const g of warnList){const d=dist(viewer,g),er=gEyeR(g)*T;if(er>0&&d<er&&los(viewer.x,viewer.y,g.x,g.y)){const a=(1-d/er)*.7+.3,fl=.75+Math.sin(time*9)*.25;ctx.save();ctx.globalAlpha=a*fl;ctx.shadowColor='#ff2244';ctx.shadowBlur=14;ctx.fillStyle='#ff3355';
    const ey=g.y-4+Math.sin(time*4)*2;for(const sx of[-5,5]){ctx.beginPath();ctx.ellipse(g.x+sx,ey,2.8,3.6,0,0,7);ctx.fill()}ctx.restore()}}
  if(viewer&&viewer.kind==='g'&&G.exitOpen)for(const h of bodies()){if(h.state!=='alive'||hidden(h)||still(h)||gSees(viewer,h))continue;ctx.save();ctx.globalAlpha=.85;ctx.strokeStyle='#ff3b55';ctx.lineWidth=2.5;ctx.shadowColor='#ff3b55';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(h.x,h.y,h.r+3,0,7);ctx.stroke();ctx.fillStyle=h.color;ctx.beginPath();ctx.arc(h.x,h.y,h.r-3,0,7);ctx.fill();ctx.restore()}
  if(!viewer||viewer.kind==='g'){for(const p of G.pings){const a=1-p.age/1.6;ctx.strokeStyle=p.big?`rgba(255,60,90,${a})`:`rgba(255,120,120,${a*.8})`;ctx.lineWidth=p.big?3:2;ctx.beginPath();ctx.arc(p.x,p.y,8+p.age*(p.big?30:45),0,7);ctx.stroke()}}
  ctx.textAlign='center';ctx.font='900 14px "Noto Sans TC",sans-serif';
  for(const f of G.fts)if(inView(f.x,f.y,20)){ctx.globalAlpha=1-f.age/1.2;ctx.fillStyle='#000';ctx.fillText(f.txt,f.x+1,f.y-f.age*24+1);ctx.fillStyle=f.c;ctx.fillText(f.txt,f.x,f.y-f.age*24)}
  ctx.globalAlpha=1;guide(viewer,ox,oy,s,time);
  // 螢幕效果
  ctx.setTransform(1,0,0,1,0,0);
  if(viewer&&viewer.kind==='h'&&G.time<WAKE){ctx.fillStyle=`rgba(4,2,8,${(.85*(1-G.time/WAKE)).toFixed(3)})`;ctx.fillRect(0,0,cv.width,cv.height)}
  if(G.flareFx>0){ctx.fillStyle=`rgba(255,250,220,${G.flareFx*.25})`;ctx.fillRect(0,0,cv.width,cv.height)}
  if(G.role==='h'&&!G.spectate&&G.player.state==='alive'&&G.player.hp/G.player.maxHp<=.3){const a=.18+Math.sin(time*4)*.07,vg=ctx.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.35,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.7);vg.addColorStop(0,'rgba(120,0,20,0)');vg.addColorStop(1,`rgba(150,0,25,${a})`);ctx.fillStyle=vg;ctx.fillRect(0,0,cv.width,cv.height)}
  if(G.role==='h'&&!G.spectate&&G.player.adrT>0){ctx.fillStyle=`rgba(127,224,255,${Math.min(1,G.player.adrT)*.06})`;ctx.fillRect(0,0,cv.width,cv.height)}
  const fxA=Math.max(G.pulse*.35,G.catchFx*.5);
  if(fxA>0){const w=cv.width,h=cv.height,v=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.7);v.addColorStop(0,'rgba(180,0,30,0)');v.addColorStop(1,`rgba(180,0,30,${fxA})`);ctx.fillStyle=v;ctx.fillRect(0,0,w,h)}
  for(const g of warnList){const d=dist(viewer,g),sr=gSenseR(g)*T;if(d<sr){const an=Math.atan2(g.y-viewer.y,g.x-viewer.x),cx=cv.width/2,cy=cv.height/2;
    const rx=cv.width/2-46*DPR,ry=cv.height/2-46*DPR,k=1/Math.sqrt((Math.cos(an)/rx)**2+(Math.sin(an)/ry)**2),ax=cx+Math.cos(an)*k,ay=cy+Math.sin(an)*k;
    const near=1-d/sr,al=(.35+near*.65)*(.55+G.pulse*.45),sz=(14+near*12)*DPR;
    ctx.save();ctx.translate(ax,ay);ctx.rotate(an);ctx.globalAlpha=al;ctx.shadowColor='#ff2244';ctx.shadowBlur=18*DPR;ctx.fillStyle='#ff3355';
    ctx.beginPath();ctx.moveTo(sz,0);ctx.lineTo(-sz*.7,-sz*.75);ctx.lineTo(-sz*.35,0);ctx.lineTo(-sz*.7,sz*.75);ctx.closePath();ctx.fill();
    ctx.rotate(-an);ctx.shadowBlur=0;ctx.fillStyle='#ffd0d6';ctx.font=`900 ${11*DPR}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(Math.ceil(d/T)+'格',-Math.cos(an)*sz*1.9,-Math.sin(an)*sz*1.9);ctx.restore()}}
  if(G.running&&viewer&&viewer.kind==='h'&&viewer.cls==='monitor')drawFeeds(viewer,time);
  if(joy.on){ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=3*DPR;ctx.beginPath();ctx.arc(joy.ox*DPR,joy.oy*DPR,50*DPR,0,7);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc((joy.ox+joy.dx*50)*DPR,(joy.oy+joy.dy*50)*DPR,22*DPR,0,7);ctx.fill()}
  if(!G.miniT||time-G.miniT>(NEARBY?.03:.066)||time<G.miniT){G.miniT=time;drawMini()}
}
function drawMini(){
  const sc=8,MW=W*sc,MH=H*sc;if(mini.width!==MW){mini.width=MW;mini.height=MH}
  // 附近模式：以自己為中心放大，靠近外牆時停在邊緣；圖示只放大一點，免得擠在一起
  const c0=camTarget(),z=NEARBY&&c0?2.6:1,vw=MW/z,vh=MH/z,vx=z>1?clamp(c0.x/T*sc-vw/2,0,MW-vw):0,vy=z>1?clamp(c0.y/T*sc-vh/2,0,MH-vh):0,f=z>1?1.5/z:1,edge=(x,y)=>[clamp(x,vx+13*f,vx+vw-13*f),clamp(y,vy+13*f,vy+vh-13*f)];
  mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#0c090f';mx.fillRect(0,0,MW,MH);mx.setTransform(z,0,0,z,-vx*z,-vy*z);const v=eyes(),time=G.lastRT||0;
  mx.imageSmoothingEnabled=false;mx.drawImage(miniBase,0,0,W*sc,H*sc);miniTrain(mx,sc);
  const P=(x,y,p,c,o,w)=>poly(mx,p.map((q,i)=>q*f+(i%2?y:x)),c,o,w*f),OL='#0d0814',di=r=>[0,-r,r,0,0,r,-r,0],tri=r=>[0,-r,r,r*.8,-r,r*.8];
  for(const t of G.tasks){let x=t.x/T*sc,y=t.y/T*sc;if(t.done){if(!t.big)P(x,y,di(4),'#3f7a58');else P(x,y,[-8,0,-4,-7,4,-7,8,0,4,7,-4,7],'#3f7a58');continue}
    if(t===G.near&&!G.exitOpen&&(!v||v.kind==='h')){[x,y]=edge(x,y);const r=13+Math.sin(time*5)*2.500;P(x,y,di(r),null,'#fff',2.500)}
    if(t.big)P(x,y,[-11,0,-5.500,-10,5.500,-10,11,0,5.500,10,-5.500,10],'#ffb347',OL,2);else P(x,y,di(7.500),'#ffb347',OL,2)}
  if(G.exitOpen)for(const ex of G.exits){const [x,y]=edge(ex.tx*sc+4,ex.ty*sc+4),k=1+Math.sin(time*6)*.15;P(x,y,[-10*k,-10*k,10*k,-10*k,10*k,10*k,-10*k,10*k],'#5dff9a',OL,2);P(x,y,[-4,-6,4,-6,4,7,-4,7],'#0f3a24')}
  if(!v||v.kind==='g')for(const p of G.pings){mx.strokeStyle=`rgba(255,60,90,${1-p.age/1.6})`;mx.lineWidth=2.500*f;mx.beginPath();mx.arc(p.x/T*sc,p.y/T*sc,6+p.age*8,0,7);mx.stroke()}
  const dot=(e,c,r)=>P(e.x/T*sc,e.y/T*sc,[-r*.5,-r,r*.5,-r,r,-r*.5,r,r*.5,r*.5,r,-r*.5,r,-r,r*.5,-r,-r*.5],c,OL,2);
  const me=e=>{const a=e.face||0,x=e.x/T*sc,y=e.y/T*sc,c=Math.cos(a),s=Math.sin(a),q=(u,w)=>[u*c-w*s,u*s+w*c];P(x,y,[...q(13,0),...q(-8,-9),...q(-4,0),...q(-8,9)],'#fff',OL,2.500)};
  if(!v){for(const h of G.humans)if(h.state==='alive')dot(h,h.color,6);for(const q of G.ghosts)P(q.x/T*sc,q.y/T*sc,tri(9),'#ff3b55',OL,2)}
  if(!v||v.kind==='h')for(const c of G.cargos){if(c.state==='done'||c.state==='hidden')continue;const [bx,by]=edge(c.bx/T*sc,c.by/T*sc);P(bx,by,di(12),null,OL,5);P(bx,by,di(12),null,c.col,2.500);P(c.x/T*sc,c.y/T*sc,[-7,-7,7,-7,7,7,-7,7],c.col,OL,2);P(c.x/T*sc,c.y/T*sc,[-7,-1,7,-1,7,1,-7,1],OL)}
  if(!v||v.kind==='h')for(const it of G.items)P(it.x/T*sc,it.y/T*sc,[-5,-5,5,-5,5,5,-5,5],OL,ITEMS[it.type].c,3);
  if(!v)return;
  if(v.kind==='h'){for(const c of G.cams){const x=c.x/T*sc,y=c.y/T*sc;if(c.owner===v){mx.strokeStyle=c.on?'rgba(255,90,74,.8)':'rgba(127,224,255,.4)';mx.lineWidth=2*f;mx.beginPath();mx.arc(x,y,CAM.R*sc,0,7);mx.stroke()}P(x,y,[-6,-4,3,-4,3,-2,7,-5,7,5,3,2,3,4,-6,4],c.on?'#ff5a4a':'#7fe0ff',OL,2)}const vr=hVis(v)*T;for(const h of G.humans)if(h!==v&&h.state==='alive'&&Math.hypot(h.x-v.x,h.y-v.y)<vr&&los(v.x,v.y,h.x,h.y))dot(h,h.color,6);for(const q of G.ghosts)if(lit(q)||G.revealT>0||q.camT>0)P(q.x/T*sc,q.y/T*sc,tri(10),'#ff3b55',OL,2);me(v)}
  else{for(const w of G.traps)P(w.x/T*sc,w.y/T*sc,di(6),null,'#f0ebfa',2);if(G.exitOpen||G.ghosts.some(q=>q.senseT>0))for(const h of bodies())if(h.state==='alive'&&!hidden(h)&&!still(h))dot(h,'#ff3b55',7);if(hasRadar(v)){mx.strokeStyle='rgba(255,59,85,.45)';mx.lineWidth=2*f;mx.beginPath();mx.arc(v.x/T*sc,v.y/T*sc,RADAR_R*sc,0,7);mx.stroke();for(const h of radarList(v))dot(h,'#ff3b55',7)}for(const q of G.ghosts)if(q!==v)P(q.x/T*sc,q.y/T*sc,tri(9),'#ff9ab0',OL,2);me(v)}
}
