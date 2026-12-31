/* ========== 畫面 ========== */
const fig=(m,o)=>body(m,{...o,look:o.w?{hand:wHand}:null});
function unitPic(cls,color){const id=cls+color;if(PIC[id])return PIC[id];const c=document.createElement('canvas');c.width=c.height=112;const m=c.getContext('2d');m.scale(3.5,3.5);m.translate(16,22);fig(m,{cls,color,fx:.45,fy:.6,ph:0,w:'none'});return PIC[id]=c.toDataURL()}
const uImg=u=>`<img src="${unitPic(u.cls,u.color)}" alt="">`;
const crown=(m,x,y,k)=>poly(m,[x-9*k,y-5*k,x-4.5*k,y-1*k,x,y-8*k,x+4.5*k,y-1*k,x+9*k,y-5*k,x+7*k,y+5*k,x-7*k,y+5*k],'#ffd24a','#3a2408',1.4*k);
function drawUnit(u,me,t){const tm=TEAM[u.side];ctx.save();ctx.translate(u.x,u.y);let al=u.inv>0&&Math.floor(t*10)%2?.45:1;ctx.globalAlpha=al;const ly=lying(),K=u.vip?1.18:1;
  if(u.vip){const g=ctx.createRadialGradient(0,2,4,0,2,34);g.addColorStop(0,'rgba(255,210,74,.32)');g.addColorStop(1,'rgba(255,210,74,0)');ctx.fillStyle=g;ctx.fillRect(-34,-32,68,68)}
  poly(ctx,[-10,9,-6,5,6,5,10,9,6,13,-6,13],'rgba(0,0,0,.45)');poly(ctx,[-14,9,-8,3,8,3,14,9,8,15,-8,15],null,me?'#fff':tm.c,me?2.2:1.8);
  const ph=walkPh(u),fx=Math.cos(u.face),fy=Math.sin(u.face),s=held(u);ctx.save();ctx.scale(K,K);
  if(ly>0){ctx.translate(5*ly,3*ly);ctx.rotate(1.45*ly);fig(ctx,{cls:u.cls,color:u.color,fx:.2,fy:.9,ph:0,w:'none'})}else{ctx.translate(0,-Math.abs(Math.sin(ph))*1.5);fig(ctx,{cls:u.cls,color:u.color,fx,fy,ph,w:s?s.k:'pistol',sw:u.sw})}
  if(u.hurtFx>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=u.hurtFx*3;poly(ctx,[-7,-17,7,-17,9,0,7,9,-7,9,-9,0],'rgba(255,255,255,.55)')}ctx.restore();ctx.globalAlpha=al;
  const top=-32*K,r=u.hp/u.maxHp;if(u.vip)crown(ctx,0,top-9,.9);
  if(me||r<1||u.vip){rc(ctx,'rgba(10,6,12,.85)',-14,top,28,5);rc(ctx,u.side==='h'?'#5aa9ff':'#ff6a5e',-13,top+1,26*Math.max(0,r),3)}
  if(u.arm>0){rc(ctx,'rgba(10,6,12,.85)',-14,top+5,28,4);for(let i=0;i<u.arm;i++)rc(ctx,'#9fd0ff',-13+i*5.3,top+6,4.6,2)}
  if(u.rlT>0){rc(ctx,'rgba(10,6,12,.85)',-14,top-7,28,5);rc(ctx,'#ffe08c',-13,top-6,26*(1-u.rlT/WPN.pistol.rl),3)}
  if(u.useT>0){rc(ctx,'rgba(10,6,12,.85)',-14,top-7,28,5);rc(ctx,'#5dff9a',-13,top-6,26*(1-u.useT/WPN.med.use),3)}
  if(u.stun>0)for(let i=0;i<3;i++){const a=t*5+i*2.09,X=Math.cos(a)*13,Y=top+4+Math.sin(a)*4;poly(ctx,[X-2.4,Y,X,Y-2.4,X+2.4,Y,X,Y+2.4],'#ffe08c')}
  const ny=(u.ai?24:28)*(u.vip?1.12:1);ctx.font=`bold ${u.ai?10:12}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.strokeStyle='rgba(10,6,12,.85)';ctx.strokeText(u.name,0,ny);ctx.fillStyle=me?'#fff':tm.l;ctx.fillText(u.name,0,ny);ctx.restore()}
function drawDown(u){ctx.save();ctx.translate(u.x,u.y);ctx.globalAlpha=u.state==='dead'?.9:.7;poly(ctx,[-14,8,-9,3,-2,6,6,2,14,7,9,13,-2,11,-10,14],'rgba(110,18,28,.6)');ctx.translate(4,2);ctx.rotate(1.45);fig(ctx,{cls:u.cls,color:'#5b5666',fx:.2,fy:.9,ph:0,w:'none'});ctx.restore()}
function drawBase(b,t){const c=TEAM[b.side].c;ctx.save();ctx.translate(b.x,b.y);ctx.globalAlpha=.22;poly(ctx,[-46,-18,-20,-44,20,-44,46,-18,46,18,20,44,-20,44,-46,18],c);ctx.globalAlpha=.8;poly(ctx,[-46,-18,-20,-44,20,-44,46,-18,46,18,20,44,-20,44,-46,18],null,c,2.5);ctx.globalAlpha=1;
  rc(ctx,'#120c14',-2.5,-40,5,42);rc(ctx,'#c9a35a',-1.5,-39,3,40);const w=Math.sin(t*3)*2;poly(ctx,[2,-38,24,-36+w,22,-29-w,24,-22+w,2,-24],c,'#120c14',1.4);ctx.restore()}

/* ---------- 觀戰 ---------- */
function specList(){const L=s=>{const a=living(s);return[...a.filter(u=>!u.ai),...a.filter(u=>u.ai)]},me=G.player.side,m=L(me);return SPEC==='team'&&m.length&&!G.watch?m:[...m,...L(other(me))]}
function specBar(){const on=G.spectate&&G.running;$('spec').style.display=on?'flex':'none';$('hudL').style.display=on?'none':'flex';if(!on)return;const e=camTarget(),l=specList();
  setHTML($('specWho'),`<span class="sp">${uImg(e)}</span><span class="st"><b${e.ai?'':' class="p"'}>${esc(e.name)}</b><span style="color:${TEAM[e.side].l}">${TEAM[e.side].name}${e.vip?'守護對象':''}</span><em>${e.hp} / ${e.maxHp} 血</em></span><small>${G.specI+1} / ${l.length}</small>`)}
function viewTick(dt){const P=G.player;G.spectate=P.state==='gone';$('ff').style.display=G.spectate&&G.solo&&HOST&&G.running?'block':'none';
  for(const f of G.fts)f.age+=dt;G.fts=G.fts.filter(f=>f.age<1.2);for(const b of G.tr)b.age+=dt;G.tr=G.tr.filter(b=>b.age<.12);G.catchFx=Math.max(0,G.catchFx-dt*1.5)}
function render(time){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050308';ctx.fillRect(0,0,cv.width,cv.height);if(!G)return;
  const cam=camTarget(),viewer=eyes(),vR=viewer?uVis(viewer)*T:0,mob=document.body.classList.contains('mob'),s=clamp(Math.min(VW/(T*22),VH/(T*(mob?12:14))),.5,1.6)*DPR;
  G.rendering=true;const rdt=Math.min(.05,Math.max(0,time-(G.lastRT||time)));G.lastRT=time;G.shake=Math.max(0,(G.shake||0)-rdt*2.5);const shk=G.shake*G.shake*9*DPR,ox=cv.width/2-cam.x*s+(Math.random()-.5)*shk,oy=cv.height/2-cam.y*s+(Math.random()-.5)*shk;G.cam={ox,oy,s};ctx.setTransform(s,0,0,s,ox,oy);
  drawMap(ox,oy,s)
  const onScr=(x,y,m)=>{const X=ox+x*s,Y=oy+y*s,M=(m||40)*s;return X>-M&&Y>-M&&X<cv.width+M&&Y<cv.height+M},inView=(x,y,r)=>!viewer||(Math.hypot(viewer.x-x,viewer.y-y)<vR+(r||0)&&los(viewer.x,viewer.y,x,y)),see=u=>!viewer||u===viewer||inView(u.x,u.y,u.r);
  for(const k of['h','g'])if(onScr(G.base[k].x,G.base[k].y,70))drawBase(G.base[k],time);
  for(const it of G.items){if(!onScr(it.x,it.y,30)||!inView(it.x,it.y,8))continue;const S=groundSpr(it.k),b=Math.sin(time*3+it.x)*1.2;ctx.save();ctx.translate(it.x,it.y);poly(ctx,[-10,6,-6,3,7,3,11,6,7,9,-6,9],'rgba(0,0,0,.4)');ctx.globalAlpha=.55+Math.sin(time*4+it.y)*.25;ctx.drawImage(S.o,-S.n/2,-S.n/2+b,S.n,S.n);ctx.globalAlpha=1;ctx.drawImage(S.c,-S.n/2,-S.n/2+b,S.n,S.n);ctx.restore()}
  const vis=G.humans.filter(u=>onScr(u.x,u.y,60)&&see(u));for(const u of vis)if(!alive(u))drawDown(u);for(const u of vis.filter(alive).sort((a,b)=>a.y-b.y))drawUnit(u,u===cam,time);
  if(G.running&&rdt>0)for(const u of vis)if(alive(u)&&Math.hypot(u.dir.x,u.dir.y)>.1&&Math.random()<rdt*3)fxP(u.x,u.y+8,{c:'#6a5a70',sh:'smoke',add:false,sp:10,life:.7,sz:2.5,grow:5});
  drawTracers(inView)
  fxUpdate(rdt);fxDraw(onScr);ctx.setTransform(1,0,0,1,0,0);if(viewer)drawFog(viewer,vR,ox,oy,s,time);ctx.setTransform(s,0,0,s,ox,oy);
  /* 看不到的隊友也顯示輪廓和名字，才知道大家在哪 */
  if(viewer)for(const u of G.humans)if(u!==viewer&&!foe(u,viewer)&&alive(u)&&!see(u)&&onScr(u.x,u.y,30)){ctx.globalAlpha=.55;poly(ctx,[u.x-6,u.y-14,u.x+6,u.y-14,u.x+9,u.y,u.x+7,u.y+9,u.x-7,u.y+9,u.x-9,u.y],null,TEAM[u.side].l,2);ctx.globalAlpha=1;if(u.vip)crown(ctx,u.x,u.y-24,.8)}
  for(const p of G.show)if((!viewer||p.side!==viewer.side)&&onScr(p.x,p.y,60)){const r=16+Math.sin(time*8)*3;ctx.globalAlpha=Math.min(1,p.t);poly(ctx,[p.x,p.y-r,p.x+r,p.y,p.x,p.y+r,p.x-r,p.y],null,TEAM[p.side].l,3);if(p.v)crown(ctx,p.x,p.y,1);ctx.globalAlpha=1}
  drawFts(inView);ctx.globalAlpha=1;
  /* 箭頭：曝光的敵人、自己的守護對象 */
  if(viewer){const V=MODE&&G.humans.find(u=>u.vip&&u.side===viewer.side),E=MODE&&!VSHOW&&G.humans.find(u=>u.vip&&foe(u,viewer)),L=G.show.filter(p=>p.side!==viewer.side).map(p=>[p,TEAM[p.side].l,p.v?'打倒 ':'敵人 ']);if(E&&alive(E))L.push([E,TEAM[E.side].l,'打倒 ']);if(V&&V!==viewer&&alive(V))L.push([V,'#ffd24a','保護 ']);
    for(const[p,c,tx]of L){const X=ox+p.x*s,Y=oy+p.y*s,q=60*DPR;if(X>q&&Y>q&&X<cv.width-q&&Y<cv.height-q*1.8)continue;const a=Math.atan2(p.y-viewer.y,p.x-viewer.x),R=Math.min(cv.width,cv.height)*.3,k=DPR;ctx.save();ctx.setTransform(1,0,0,1,cv.width/2+Math.cos(a)*R,cv.height/2+Math.sin(a)*R);ctx.globalAlpha=.9;ctx.font=`bold ${12*DPR}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(tx+Math.round(dist(p,viewer)/T)+' 格',-Math.cos(a)*42*DPR,-Math.sin(a)*24*DPR);ctx.rotate(a);poly(ctx,[13*k,0,-6*k,-9*k,-2*k,0,-6*k,9*k],c,'rgba(10,6,12,.8)',1.5*DPR);ctx.restore()}}
  ctx.setTransform(1,0,0,1,0,0);const P=G.player,cw=cv.width,ch=cv.height;
  if(viewer&&G.time<WAKE){ctx.fillStyle=`rgba(4,2,8,${(.85*(1-G.time/WAKE)).toFixed(3)})`;ctx.fillRect(0,0,cw,ch)}
  if(P.state==='dead'){ctx.fillStyle='rgba(8,4,12,.55)';ctx.fillRect(0,0,cw,ch)}else if(!G.spectate&&P.hp/P.maxHp<=.35)vig('150,0,25',.22+Math.sin(time*4)*.07);if(G.catchFx>0&&P.hurtFx>0)vig('180,0,30',G.catchFx*.4);
  if(!isTouch&&G.running&&!G.spectate&&alive(P)){const w=held(P);crosshair('#fff',w&&isGun(w.k)?6+WPN[w.k].spread*70+(P.cdT>0?4:0):6,7)}
  if(!G.miniT||time-G.miniT>(NEARBY?.03:.066)||time<G.miniT){G.miniT=time;drawMini()}}
function drawMini(){const sc=8,MW=W*sc,MH=H*sc;if(mini.width!==MW){mini.width=MW;mini.height=MH}
  const c0=camTarget(),z=NEARBY&&c0?2.6:1,vw=MW/z,vh=MH/z,vx=z>1?clamp(c0.x/T*sc-vw/2,0,MW-vw):0,vy=z>1?clamp(c0.y/T*sc-vh/2,0,MH-vh):0,f=z>1?1.5/z:1,edge=(x,y)=>[clamp(x,vx+13*f,vx+vw-13*f),clamp(y,vy+13*f,vy+vh-13*f)],v=eyes(),time=G.lastRT||0;
  mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#0c090f';mx.fillRect(0,0,MW,MH);mx.setTransform(z,0,0,z,-vx*z,-vy*z);mx.imageSmoothingEnabled=false;mx.drawImage(miniBase,0,0,MW,MH);miniTrain(mx,sc);
  const Q=(x,y,p,c,o,w)=>poly(mx,p.map((q,i)=>q*f+(i%2?y:x)),c,o,w*f),OL='#0d0814',X=e=>e.x/T*sc,Y=e=>e.y/T*sc,oct=r=>[-r*.5,-r,r*.5,-r,r,-r*.5,r,r*.5,r*.5,r,-r*.5,r,-r,r*.5,-r,-r*.5],cr=[-11,-7,-5,-1,0,-10,5,-1,11,-7,8,7,-8,7];
  for(const k of['h','g'])Q(X(G.base[k]),Y(G.base[k]),[-16,-16,16,-16,16,16,-16,16],null,TEAM[k].c,4);
  for(const it of G.items)if(!v||dist(v,it)<uVis(v)*T&&los(v.x,v.y,it.x,it.y))Q(X(it),Y(it),[-5,-5,5,-5,5,5,-5,5],OL,WPN[it.k].c,3);
  for(const u of G.humans){if(u===v||!alive(u))continue;if(v&&foe(u,v)&&!(u.vip&&!VSHOW)&&!(dist(v,u)<uVis(v)*T&&los(v.x,v.y,u.x,u.y)))continue;if(u.vip){const[x,y]=edge(X(u),Y(u)),k=1.35+Math.sin(time*4)*.12;Q(x,y,cr.map(q=>q*k),TEAM[u.side].l,OL,2);continue}else Q(X(u),Y(u),oct(u.ai?6.5:8.5),u.ai?TEAM[u.side].c:TEAM[u.side].l,OL,2)}
  for(const p of G.show)if(!v||p.side!==v.side){const[x,y]=edge(X(p),Y(p)),r=13+Math.sin(time*8)*3;Q(x,y,[0,-r,r,0,0,r,-r,0],null,TEAM[p.side].l,3);if(p.v)Q(x,y,cr,TEAM[p.side].l,OL,2)}
  if(v){const a=v.face||0,c=Math.cos(a),s=Math.sin(a),q=(u,w)=>[u*c-w*s,u*s+w*c];Q(X(v),Y(v),[...q(13,0),...q(-8,-9),...q(-4,0),...q(-8,9)],'#fff',OL,2.5)}}
function beginView(){G.snapT=0;SEL=0;viewStart();
  if(G.time>WAKE+1){addLog(G.watch?'中途進來，先觀戰':'重新連上了，繼續','#5dff9a',1);return}
  if(G.diff)addLog(`這場的強度：${G.diff}`,'#ff8ca0',1);addLog(`手槍子彈無限，走過去撿更好的槍。${atkKey()}攻擊，滾輪或數字鍵換格子`,'#ffb347',1)}
