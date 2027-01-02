/* ========== 畫面 ========== */
/* 指定了殭屍王時，揭曉前看不到別人的名字，也看不出誰是真人 */
const noName=()=>G.hide&&G.time<GRACE;
/* 把殭屍、拿武器的樣子套到引擎的人物上：z 是殭屍、w 是手上的東西 */
const fig=(m,o)=>body(m,{...o,look:o.z?{hand:zHands,skin:skin(o),eye:o.king?kOf(o).eye:'#ff4632',rags:zRags,head:zHead}:o.w?{hand:wHand}:null});
function drawUnit(u,me,t){
  const z=!isH(u),K=u.king?kOf(u).scale:u.min?.86:1,cl=z?clearness(u,eyes()):1;ctx.save();ctx.translate(u.x,u.y);let al=1;if(u.inv>0&&Math.floor(t*10)%2)al=.45;if(u.min&&u.t<2.5)al*=.6+.35*Math.sin(t*14);al*=cl;ctx.globalAlpha=al;
  const ly=z?0:lying();
  if(u.king){const p=.16+Math.sin(t*3)*.05,g=ctx.createRadialGradient(0,2,4,0,2,34);g.addColorStop(0,`rgba(${kOf(u).glow},${p+.12})`);g.addColorStop(1,`rgba(${kOf(u).glow},0)`);ctx.fillStyle=g;ctx.fillRect(-34,-32,68,68)}
  poly(ctx,[-10*K,9*K,-6*K,5*K,6*K,5*K,10*K,9*K,6*K,13*K,-6*K,13*K],'rgba(0,0,0,.45)');
  const anon=!me&&noName();if(me||!u.ai&&!anon)poly(ctx,[-14*K,9*K,-8*K,3*K,8*K,3*K,14*K,9*K,8*K,15*K,-8*K,15*K],null,me?'#fff':z?'#b6f06a':MATE,me?2.2:1.8);
  const ph=walkPh(u),fx=Math.cos(u.face),fy=Math.sin(u.face),s=held(u);ctx.save();ctx.scale(K,K);
  if(ly>0){ctx.translate(5*ly,3*ly);ctx.rotate(1.45*ly);fig(ctx,{cls:u.cls,color:u.color,fx:.2,fy:.9,ph:0,w:'none'})}
  else{if(z){ctx.rotate(Math.sin(ph*.5)*.07);if(u.lungeT>0)ctx.translate(fx*3,fy*3)}ctx.translate(0,-Math.abs(Math.sin(ph))*1.5);
    fig(ctx,z?{cls:u.cls,color:shade(u.color,.62),fx,fy,ph,z:1,king:u.king,kt:u.kt,t,reach:u.qW>0?-1:u.lungeT>0||u.sw>0?1:u.biW>0||u.lungeW>0?-.5:Math.sin(t*3+u.i)*.12}:{cls:u.cls,color:u.color,fx,fy,ph,w:s?s.k:'fist',sw:u.sw})}
  if(u.hurtFx>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=u.hurtFx*3;poly(ctx,[-7,-17,7,-17,9,0,7,9,-7,9,-9,0],'rgba(255,255,255,.55)')}
  ctx.restore();ctx.globalAlpha=al;
  const top=-32*K,r=u.hp/u.maxHp;
  if(u.king){if(u.stag>1&&u.stun<=0){rc(ctx,'rgba(10,6,12,.85)',-17,top-9,34,5);rc(ctx,'#ffe08c',-16,top-8,32*Math.min(1,u.stag/kStag(u)),3)}}
  else if(me||r<1){rc(ctx,'rgba(10,6,12,.85)',-14,top,28,5);rc(ctx,z?'#a4d65e':hpCol(r),-13,top+1,26*r,3)}
  if(!z)gunBars(u,top);
  if(z)drawClaw(u,me,al,u.king?'#ffd9c0':'#d6f0a0',u.king?3.2:2.2);
  if(cl<.3){ctx.restore();return}
  if(z&&u.ai&&(u.lungeW>0||u.biW>0&&u.king)){const Y=top-14;ctx.save();ctx.translate(0,Y);poly(ctx,[-5,-9,5,-9,3,4,-3,4],'#ff3b55','#1a0508',2);poly(ctx,[-3,7,3,7,3,11,-3,11],'#ff3b55','#1a0508',2);ctx.restore()}
  if(u.stun>0)for(let i=0;i<3;i++){const a=t*5+i*2.09;poly(ctx,[Math.cos(a)*13-2.4,top+4+Math.sin(a)*4,Math.cos(a)*13,top+1.6+Math.sin(a)*4,Math.cos(a)*13+2.4,top+4+Math.sin(a)*4,Math.cos(a)*13,top+6.4+Math.sin(a)*4],'#ffe08c')}
  if(u.min){ctx.restore();return}
  const nm=u.king?kOf(u).name+(u.ai?'':' '+u.name):u.name,ny=(u.ai&&!u.king?24:28)*(u.king?1.2:1);ctx.font=`bold ${u.ai&&!u.king?10:12}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.strokeStyle='rgba(10,6,12,.8)';if(!anon){ctx.strokeText(nm,0,ny);ctx.fillStyle=me?'#fff':u.king?'#ffb0a0':z?'#c6e89a':u.ai?'rgba(255,255,255,.8)':'#7fe0ff';ctx.fillText(nm,0,ny)}ctx.restore()}
function drawLying(u,t){ctx.save();ctx.translate(u.x,u.y);poly(ctx,[-13,6,-8,1,10,1,15,6,10,11,-9,11],'rgba(0,0,0,.45)');
  if(u.state==='turning'){const k=1-u.t/TURN_T;ctx.save();ctx.translate(4+Math.sin(t*38)*k*1.6,2);ctx.rotate(1.45*(u.t<.5?u.t/.5:1));fig(ctx,{cls:u.cls,color:shade(u.color,1-k*.38),fx:.2,fy:.9,ph:0,w:'none',z:k>.45,king:false,reach:0});ctx.restore();
    rc(ctx,'rgba(10,6,12,.9)',-17,-27,34,6);rc(ctx,'#a4d65e',-16,-26,32*k,4);ctx.font='900 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillStyle='#d6f0a0';ctx.fillText('正在變殭屍',0,-32)}
  else{const wake=u.t<3?1-u.t/3:0;if(wake)ctx.translate(Math.sin(t*40)*wake*2,0);const K=u.king?1.35:1;ctx.save();ctx.scale(K,K);poly(ctx,[-14,8,-9,3,-2,6,6,2,14,7,9,13,-2,11,-10,14],'rgba(70,96,30,.6)');ctx.translate(4,2);ctx.rotate(1.45);fig(ctx,{cls:u.cls,color:shade(u.color,.45),fx:.2,fy:.9,ph:0,z:1,reach:-.8});ctx.restore();
    if(u.rv>0){rc(ctx,'rgba(10,6,12,.9)',-17,-24,34,6);rc(ctx,'#b6f06a',-16,-23,32*u.rv,4)}
    if(!isH(G.player)||!u.ai){ctx.font='bold 10px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillStyle='#c6e89a';ctx.fillText(`${u.name} ${Math.ceil(u.t)}`,0,26)}}
  ctx.restore()}

/* ---------- 觀戰 ---------- */
function specList(){const a=G.humans.filter(u=>u.state==='alive'),s=(k)=>[...a.filter(u=>u.kind===k&&!u.ai),...a.filter(u=>u.kind===k&&u.ai&&!u.min)],mine=G.watch||G.player.state==='escaped'?'h':'z',o=mine==='h'?'z':'h',L=s(mine);return SPEC==='team'&&L.length&&!G.watch?L:[...L,...s(o)]}
const picOf=u=>unitPic(u.cls,isH(u)?u.color:shade2(u.color,.62),!isH(u),u.king,u.kt);
const shade2=(c,k)=>'#'+[1,3,5].map(i=>clamp(Math.round(parseInt(c.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('');
function unitPic(cls,color,z,king,kt){const id=cls+color+(z?'z':'')+(king?'k'+kt:'');return figPic(id,m=>fig(m,{cls,color,fx:.45,fy:.6,ph:0,z,king,kt,reach:0,w:'none'}),king?3:3.5,king?18.5:16,king?26:22)}
const uImg=u=>`<img src="${picOf(u)}" alt="">`;
const specBar=()=>specPut(G.spectate,e=>`${isH(e)?'人類':e.king?kOf(e).name:'殭屍'}<em${isH(e)?'':' class="bad"'}>${e.king?'打不死':e.hp+' / '+e.maxHp+' 血'}</em>`);
function viewTick(dt){const P=G.player;G.role=P.kind;G.spectate=P.state==='gone'||P.state==='escaped';ffShow();
  fxAge(dt);
  if(isH(P)&&P.state==='alive'){let d=1e9;for(const z of G.humans)if(z.kind==='z'&&z.state==='alive')d=Math.min(d,dist(P,z));beat(d,BEAT*T,dt)}}

function render(time){
  const F=frameStart(time,c=>!isH(c));if(!F)return;const{cam,viewer,vR,s,ox,oy,rdt,onScr,inView,see}=F,ally=u=>viewer&&!isH(viewer)&&!isH(u);
  if(G.exitOpen)for(const ex of G.exits){if(!onScr(ex.x,ex.y,40))continue;ctx.save();ctx.shadowColor='#5dff9a';ctx.shadowBlur=20+Math.sin(time*5)*8;ctx.strokeStyle='#5dff9a';ctx.lineWidth=3;ctx.strokeRect(ex.x-14,ex.y-14,28,28);ctx.restore()}
  for(const t of G.tasks)if(onScr(t.x,t.y,60))drawTask(t,time,false);
  taskFx(F,viewer&&!isH(viewer)?'#a8d870':'#ffd7a0');
  drawLoot(F,time,viewer&&!isH(viewer));
  for(const g of G.mush)if(onScr(g.x,g.y,30)&&(!viewer||!isH(viewer)||inView(g.x,g.y,6)))drawMush(g,time);
  drawWebs(viewer,!!viewer&&isH(viewer),onScr);
  /* 鉤王蓄力：地上畫出要甩的方向 */
  for(const u of G.humans)if(u.qW>0&&u.kt==='hook'&&onScr(u.x,u.y,HOOK_R*T)&&see(u)){const k=1-u.qW/HKING.wind,a=u===G.player&&!G.spectate?u.aim:u.face;ctx.save();ctx.translate(u.x,u.y);ctx.rotate(a);ctx.globalAlpha=.25+.3*k;poly(ctx,[14,-9,HOOK_R*T-14,-9,HOOK_R*T,0,HOOK_R*T-14,9,14,9],'#ff9a4a');ctx.globalAlpha=.9;poly(ctx,[14,-9,14+(HOOK_R*T-14)*k,-9,14+(HOOK_R*T-14)*k,9,14,9],null,'#ffb87a',2);ctx.restore()}
  for(const u of G.humans)if(u.qW>0&&u.kt!=='hook'&&onScr(u.x,u.y,120)){const k=1-u.qW/QUAKE.wind;ctx.save();ctx.globalAlpha=.16+.2*k;ctx.fillStyle='#ff9a3a';ctx.beginPath();ctx.arc(u.x,u.y,QUAKE.r*T*k,0,7);ctx.fill();ctx.globalAlpha=.8;ctx.strokeStyle='#ffb02e';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(u.x,u.y,QUAKE.r*T,0,7);ctx.stroke();ctx.restore()}
  const vis=G.humans.filter(u=>onScr(u.x,u.y,60)&&see(u));
  for(const u of vis)if(u.state==='corpse'||u.state==='turning')drawLying(u,time);
  for(const u of vis)if(u.state==='rise')drawRise(u,time,MIN.rise);
  for(const u of vis.filter(u=>u.state==='alive').sort((a,b)=>a.y-b.y))drawUnit(u,u===cam,time);
  if(G.running&&rdt>0)for(const u of vis){if(u.state!=='alive')continue;const mv=Math.hypot(u.dir.x,u.dir.y)>.1;if(mv&&Math.random()<rdt*3)fxP(u.x,u.y+8,{c:'#6a5a70',sh:'smoke',add:false,sp:10,life:.7,sz:2.5,grow:5});if(u.lungeT>0&&Math.random()<rdt*50)fxP(u.x,u.y,{c:'#b6f06a',sh:'line',a:Math.atan2(-spdDir(u).y,-spdDir(u).x),spread:.5,sp:160,life:.25,sz:1.6,jit:14});if(!isH(u)&&Math.random()<rdt*2)fxP(u.x,u.y+4,{c:'#5f7a34',sp:5,g:50,life:.7,sz:1.6,jit:14,add:false})}
  drawHooks((k,g)=>inView(k.x,k.y,20)||see(g));
  drawTracers(inView)
  fxUpdate(rdt);fxDraw(onScr);
  ctx.setTransform(1,0,0,1,0,0);if(viewer)drawFog(viewer,vR,ox,oy,s,time);
  ctx.setTransform(s,0,0,s,ox,oy);
  farMarks(F,time);
  if(viewer&&!isH(viewer)){
    for(const u of G.humans)if(ally(u)&&u.state==='corpse'&&!see(u)&&viewer.king){const p=.6+Math.sin(time*4)*.2;ctx.save();ctx.translate(u.x,u.y);ctx.globalAlpha=p;poly(ctx,[-9,0,0,-9,9,0,0,9],null,'#b6f06a',2);ctx.fillStyle='#d6f0a0';ctx.font='bold 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('屍體 '+Math.ceil(u.t),0,-14);ctx.restore()}
    /* 感應和聲響的位置只有殭屍王知道 */
    if(viewer.king&&G.senseT>0)for(const u of G.humans)if(isH(u)&&u.state==='alive'&&!see(u)){ctx.save();ctx.translate(u.x,u.y);ctx.globalAlpha=Math.min(1,G.senseT)*(.65+Math.sin(time*8)*.25);poly(ctx,[-6,-16,6,-16,9,0,7,10,-7,10,-9,0],'rgba(255,59,85,.45)','#ff3b55',2);ctx.restore()}
    if(viewer.king)for(const p of G.pings){const a=1-p.age/1.6,r=8+p.age*(p.big?60:30);ctx.strokeStyle=`rgba(255,${p.big?90:150},110,${a})`;ctx.lineWidth=p.big?3:2;poly(ctx,[p.x-r,p.y,p.x-r*.5,p.y-r*.8,p.x+r*.5,p.y-r*.8,p.x+r,p.y,p.x+r*.5,p.y+r*.8,p.x-r*.5,p.y+r*.8],null,ctx.strokeStyle,ctx.lineWidth)}}
  drawFts(inView)
  ctx.globalAlpha=1;guide(viewer,ox,oy,s,time);
  ctx.setTransform(1,0,0,1,0,0);const P=G.player,cw=cv.width,ch=cv.height;
  if(viewer&&isH(viewer)&&G.time<WAKE){ctx.fillStyle=`rgba(4,2,8,${(.85*(1-G.time/WAKE)).toFixed(3)})`;ctx.fillRect(0,0,cw,ch)}
  if(!G.spectate){if(P.state==='turning')vig('90,130,30',.75-.4*P.t/TURN_T);else if(!isH(P)&&P.state==='alive')vig('60,90,20',.28);else if(isH(P))lowHp(P,time)}
  const fA=Math.max(G.pulse*.3,G.catchFx*.5);if(fA>0)vig('180,0,30',fA);
  if(!isTouch&&G.running&&!G.spectate&&P.state==='alive'){const w=held(P);crosshair(isH(P)?'#fff':'#b6f06a',isH(P)&&w&&isGun(w.k)?6+WPN[w.k].spread*70+(P.cdT>0?4:0):6,7,isH(P)?rofRing(P):null,isH(P)?aimPt(P):null)}
  if(!G.miniT||time-G.miniT>(NEARBY?.03:.066)||time<G.miniT){G.miniT=time;drawMini()}}

function drawMini(){
  const{sc,f,OL,Q:P,X,Y,di,tri,dot,edge,v,time}=miniStart(),hv=!v||isH(v),zv=!v||!isH(v),kv=!v||v.king;
  for(const t of G.tasks){let x=X(t),y=Y(t);if(t.done){P(x,y,di(4),'#3f7a58');continue}if(t===G.near&&!G.exitOpen&&hv){[x,y]=edge(x,y);P(x,y,di(13+Math.sin(time*5)*2.5),null,'#fff',2.5)}if(t.big)P(x,y,[-11,0,-5.5,-10,5.5,-10,11,0,5.5,10,-5.5,10],'#ffb347',OL,2);else P(x,y,di(7.5),'#ffb347',OL,2)}
  if(G.exitOpen)for(const ex of G.exits){const[x,y]=edge(ex.tx*sc+4,ex.ty*sc+4),k=1+Math.sin(time*6)*.15;P(x,y,[-10*k,-10*k,10*k,-10*k,10*k,10*k,-10*k,10*k],'#5dff9a',OL,2)}
  if(hv)for(const it of G.items)if(!v||eyeSee(v,it.x,it.y,uVis(v)))P(X(it),Y(it),[-5,-5,5,-5,5,5,-5,5],OL,WPN[it.k].c,3);
  /* 遠處的提示（聲響、感應到的人、同伴、屍體）只有殭屍王看得到，小殭屍只看得到自己視野內的 */
  if(kv)for(const p of G.pings){const r=6+p.age*(p.big?14:8);P(X(p),Y(p),di(r),null,`rgba(255,90,90,${1-p.age/1.6})`,2.5)}
  if(zv)for(const w of G.traps)P(X(w),Y(w),di(6),null,'#f0ebfa',2);
  for(const u of G.humans){if(u===v||u.state==='gone'||u.state==='escaped')continue;const s=v&&eyeSee(v,u.x,u.y,uVis(v));
    if(isH(u)){if(!v||s||v.king&&G.senseT>0)dot(u,zv&&v?'#ff3b55':u.color,6.5)}
    else if(u.state==='corpse'){if(kv||s)P(X(u),Y(u),[-6,-2,-2,-2,-2,-6,2,-6,2,-2,6,-2,6,2,2,2,2,6,-2,6,-2,2,-6,2],'#b6f06a',OL,2)}
    else if(kv||s&&spotted(v,u))P(X(u),Y(u),tri(u.king?12:8.5),u.king?'#ff6a4a':'#8fd05a',OL,2)}
  if(v)miniMe(mx,v,sc,f,time)}

function beginView(){const P=G.player;G.snapT=0;SEL=0;viewStart();
  if(rejoined(GRACE))return;
  if(!ruleSame(G.conf))addLog(`這場用自訂設定：完成 ${NEED} 個任務開門，${WIN_ESC} 人逃出就贏`,'#ffd36b',1);diffNote();
  addLog(isTouch?'靠近槍按「撿起」，按住「開槍」會自動瞄準看得到的敵人':`找武器、解任務、活著出去。${atkKey()}攻擊，滾輪或數字鍵換武器`,'#ffb347',1);addLog(`這裡面有 ${N_KING} 個殭屍王，${GRACE} 秒後變身`,'#ff8c5a',1)}
