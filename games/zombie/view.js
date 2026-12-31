/* ========== 畫面 ========== */
const skin=o=>o.king?kOf(o).skin:'#93ad68';
/* 殭屍外型：同一個人，膚色發綠、衣服破爛、雙手往前伸 */
function zHands(m,o){const{fx,fy}=o,a=Math.atan2(fy,fx),r=9+(o.reach||0)*7;m.save();m.translate(0,0);for(const s of[-1,1]){const px=Math.cos(a+s*.55),py=Math.sin(a+s*.55),x=px*5,y=py*3+1,X=Math.cos(a+s*.32)*r,Y=Math.sin(a+s*.32)*r*.8+1;m.strokeStyle='#130c14';m.lineWidth=4.6;m.lineCap='butt';m.beginPath();m.moveTo(x,y);m.lineTo(X,Y);m.stroke();m.strokeStyle=skin(o);m.lineWidth=2.8;m.beginPath();m.moveTo(x,y);m.lineTo(X,Y);m.stroke();for(const k of[-.4,0,.4])rc(m,'#e8e0c4',X+Math.cos(a+k)*2.4-.6,Y+Math.sin(a+k)*2-.6,1.3,1.3)}m.restore()}
function zRags(m,o){if(o.king&&o.kt==='brute'){for(const s of[-1,1])poly(m,[s*4,-6,s*11,-5,s*12.5,1,s*8,3,s*5,-1],'#5b616c','#130c14',1.1);poly(m,[-7,1,7,1,7,4,-7,4],'#3b2a20')}else if(o.king&&o.kt==='mother')poly(m,[-7,1,7,1,10,11,5,9.5,1,12,-3,9.5,-10,11],'#d8cfd0','#130c14',1);else if(o.king&&o.kt==='shade')poly(m,[-8,-5,8,-5,11,11,6,8.5,2,12,-2,8.5,-6,12,-11,10],'#1a1426','#0a0710',1.1);
  poly(m,[-8,4,-5,8,-3,4,0,9,3,5,5,9,8,4,8,10,-8,10],'rgba(18,12,16,.55)');poly(m,[-6,-3,-1,0,-4,4,-7,2],'rgba(110,18,28,.8)');poly(m,[3,1,6,0,6,5,4,6],skin(o))}
function zHead(m,o,x,y){const{fx,fy}=o;if(fy>=-.55){poly(m,[x-4+fx*2,y+3,x+4+fx*2,y+3,x+3+fx*2,y+5.6,x-3+fx*2,y+5.6],'#2a0c12');for(const k of[-2.4,0,2])rc(m,'#e8e0c4',x+fx*2+k,y+3,1.2,1.4);rc(m,'#8a1422',x+fx*2-1,y+5,1.4,3)}
  poly(m,[x+1,y-6,x+5,y-5,x+4,y-2,x+2,y-3],'#7a1c2a');
  if(o.king)(KHEAD[o.kt]||KHEAD.hunter)(m,x,y,fx,fy,o)}
/* 每種殭屍王的頭：一眼就能分辨 */
const KHEAD={
  hunter(m,x,y){const O='#130c14';for(const[a,h]of[[-6,5],[-3,8],[0,10],[3,8],[6,5]])poly(m,[x+a-1.8,y-5.5,x+a,y-6-h,x+a+1.8,y-5.5],'#d9cfae',O,.9);poly(m,[x-7.5,y-7,x+7.5,y-7,x+7,y-4,x-7,y-4],'#8a7a50',O,1);rc(m,'#c22a3a',x-1.2,y-6.6,2.4,2)},
  brute(m,x,y,fx,fy){const O='#130c14';poly(m,[x-7.5,y-3,x-6,y-8,x+6,y-8,x+7.5,y-3],'#5b616c',O,1.2);rc(m,'#8b93a2',x-6,y-7,12,1.4);for(const a of[-5,0,5])rc(m,'#c8ccd4',x+a-.8,y-5.2,1.6,1.6);for(const s of[-1,1])poly(m,[x+s*6.5,y-4,x+s*12,y-6,x+s*13,y-11,x+s*9.5,y-8.5,x+s*6,y-7],'#d9cfae',O,1);
    if(fy>=-.55){poly(m,[x-5+fx*2,y+3,x+5+fx*2,y+3,x+4+fx*2,y+7,x-4+fx*2,y+7],'#6a5a48',O,.9);for(const a of[-3.4,2])poly(m,[x+a+fx*2,y+4.5,x+a+1.6+fx*2,y+4.5,x+a+.8+fx*2,y+.6],'#e8e0c4')}},
  mother(m,x,y,fx,fy){const O='#130c14',hair='#1c1420';for(const s of[-1,1])poly(m,[x+s*3,y-7,x+s*7.8,y-5,x+s*9,y+6,x+s*7.4,y+15,x+s*4.6,y+9,x+s*5.4,y],hair,O,.9);poly(m,[x-7.5,y-2,x-6.5,y-8,x,y-10,x+6.5,y-8,x+7.5,y-2,x+2,y-5.5,x-2,y-5.5],hair,O,1);if(fy<-.55)poly(m,[x-7,y-6,x+7,y-6,x+7.5,y+13,x,y+16,x-7.5,y+13],hair,O,1);
    for(const a of[-4,0,4])poly(m,[x+a-1.2,y-8,x+a,y-13+Math.abs(a)*.4,x+a+1.2,y-8],'#e9b8cc',O,.7);rc(m,'#ff5a8a',x-1,y-8.6,2,2)},
  toxic(m,x,y,fx,fy,o){const O='#130c14',t=o.t||0;for(const[a,b,r]of[[-6,-6,3.6],[1,-9,4.4],[6.5,-4,3],[-3,-9,2.6]]){const q=r+Math.sin(t*4+a)*.4;poly(m,[x+a-q,y+b,x+a-q*.5,y+b-q,x+a+q*.5,y+b-q,x+a+q,y+b,x+a+q*.5,y+b+q,x+a-q*.5,y+b+q],'#c6f04a',O,.9);rc(m,'#f6ffc0',x+a-q*.4,y+b-q*.5,1.6,1.4)}
    if(fy>=-.55){poly(m,[x-3+fx*2.5,y+3,x+3+fx*2.5,y+3,x+2+fx*2.5,y+9,x+.4+fx*2.5,y+12,x-1.6+fx*2.5,y+8],'#b6ff3a')}},
  shade(m,x,y,fx,fy,o){const O='#0a0710',hair='#1a1426';poly(m,[x-9,y+7,x-8.5,y-4,x-4,y-11,x+1,y-14,x+5,y-10,x+8.5,y-4,x+9,y+7,x+5.5,y+4,x+5.5,y-3,x,y-6.5,x-5.5,y-3,x-5.5,y+4],hair,O,1.2);if(fy<-.55)poly(m,[x-8,y-5,x+8,y-5,x+8.5,y+8,x-8.5,y+8],hair,O,1);
    else{m.save();m.shadowColor='#c58bff';m.shadowBlur=8;for(const s of[-1,1])poly(m,[x+fx*3+s*3.4,y-.8,x+fx*3+s*.8,y+.8,x+fx*3+s*3,y+2],'#e2c4ff');m.restore()}}};

/* 指定了殭屍王時，揭曉前看不到別人的名字，也看不出誰是真人 */
const noName=()=>G.hide&&G.time<GRACE;
/* 把殭屍、拿武器的樣子套到引擎的人物上：z 是殭屍、w 是手上的東西 */
const fig=(m,o)=>body(m,{...o,look:o.z?{hand:zHands,skin:skin(o),eye:o.king?kOf(o).eye:'#ff4632',rags:zRags,head:zHead}:o.w?{hand:wHand}:null});
function drawUnit(u,me,t){
  const z=!isH(u),K=u.king?kOf(u).scale:u.min?.86:1,cl=z?clearness(u,eyes()):1;ctx.save();ctx.translate(u.x,u.y);let al=1;if(u.inv>0&&Math.floor(t*10)%2)al=.45;if(u.min&&u.t<2.5)al*=.6+.35*Math.sin(t*14);al*=cl;ctx.globalAlpha=al;
  const ly=z?0:lying();
  if(u.king){const p=.16+Math.sin(t*3)*.05,g=ctx.createRadialGradient(0,2,4,0,2,34);g.addColorStop(0,`rgba(${kOf(u).glow},${p+.12})`);g.addColorStop(1,`rgba(${kOf(u).glow},0)`);ctx.fillStyle=g;ctx.fillRect(-34,-32,68,68)}
  poly(ctx,[-10*K,9*K,-6*K,5*K,6*K,5*K,10*K,9*K,6*K,13*K,-6*K,13*K],'rgba(0,0,0,.45)');
  const anon=!me&&noName();if(me||!u.ai&&!anon)poly(ctx,[-14*K,9*K,-8*K,3*K,8*K,3*K,14*K,9*K,8*K,15*K,-8*K,15*K],null,me?'#fff':z?'#b6f06a':'#7fe0ff',1.8);
  const ph=walkPh(u),fx=Math.cos(u.face),fy=Math.sin(u.face),s=held(u);ctx.save();ctx.scale(K,K);
  if(ly>0){ctx.translate(5*ly,3*ly);ctx.rotate(1.45*ly);fig(ctx,{cls:u.cls,color:u.color,fx:.2,fy:.9,ph:0,w:'none'})}
  else{if(z){ctx.rotate(Math.sin(ph*.5)*.07);if(u.lungeT>0)ctx.translate(fx*3,fy*3)}ctx.translate(0,-Math.abs(Math.sin(ph))*1.5);
    fig(ctx,z?{cls:u.cls,color:shade(u.color,.62),fx,fy,ph,z:1,king:u.king,kt:u.kt,t,reach:u.qW>0?-1:u.lungeT>0||u.sw>0?1:u.biW>0||u.lungeW>0?-.5:Math.sin(t*3+u.i)*.12}:{cls:u.cls,color:u.color,fx,fy,ph,w:s?s.k:'fist',sw:u.sw})}
  if(u.hurtFx>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=u.hurtFx*3;poly(ctx,[-7,-17,7,-17,9,0,7,9,-7,9,-9,0],'rgba(255,255,255,.55)')}
  ctx.restore();ctx.globalAlpha=al;
  const top=-32*K,r=u.hp/u.maxHp;
  if(u.king){if(u.stag>1&&u.stun<=0){rc(ctx,'rgba(10,6,12,.85)',-17,top-9,34,5);rc(ctx,'#ffe08c',-16,top-8,32*Math.min(1,u.stag/kStag(u)),3)}}
  else if(me||r<1){rc(ctx,'rgba(10,6,12,.85)',-14,top,28,5);rc(ctx,z?'#a4d65e':r>.5?'#4fce7f':r>.25?'#ffb347':'#ff3b55',-13,top+1,26*r,3)}
  if(u.useT>0){rc(ctx,'rgba(10,6,12,.85)',-14,top-7,28,5);rc(ctx,'#5dff9a',-13,top-6,26*(1-u.useT/WPN.med.use),3)}
  if(z)drawClaw(u,me,al,u.king?'#ffd9c0':'#d6f0a0',u.king?3.2:2.2);
  if(cl<.3){ctx.restore();return}
  if(z&&u.ai&&(u.lungeW>0||u.biW>0&&u.king)){const Y=top-14;ctx.save();ctx.translate(0,Y);poly(ctx,[-5,-9,5,-9,3,4,-3,4],'#ff3b55','#1a0508',2);poly(ctx,[-3,7,3,7,3,11,-3,11],'#ff3b55','#1a0508',2);ctx.restore()}
  if(u.stun>0)for(let i=0;i<3;i++){const a=t*5+i*2.09;poly(ctx,[Math.cos(a)*13-2.4,top+4+Math.sin(a)*4,Math.cos(a)*13,top+1.6+Math.sin(a)*4,Math.cos(a)*13+2.4,top+4+Math.sin(a)*4,Math.cos(a)*13,top+6.4+Math.sin(a)*4],'#ffe08c')}
  if(u.min){ctx.restore();return}
  const nm=u.king?kOf(u).name+(u.ai?'':' '+u.name):u.name,ny=(u.ai&&!u.king?24:28)*(u.king?1.2:1);ctx.font=`bold ${u.ai&&!u.king?10:12}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.strokeStyle='rgba(10,6,12,.8)';if(!anon){ctx.strokeText(nm,0,ny);ctx.fillStyle=me?'#fff':u.king?'#ffb0a0':z?'#c6e89a':u.ai?'rgba(255,255,255,.8)':'#7fe0ff';ctx.fillText(nm,0,ny)}ctx.restore()}
/* 召喚的殭屍正要爬出來：地上一堆土，手先伸出來 */
function drawRise(u,t){const k=1-u.t/MIN.rise,O='#130c14';ctx.save();ctx.translate(u.x+Math.sin(t*36)*1.2,u.y+6);poly(ctx,[-15,3,-11,-3,-4,-5,4,-6,11,-3,15,3,9,7,-8,7],'#4a3a2e',O,1.4);poly(ctx,[-9,1,-5,-3,3,-3,8,1,2,4,-5,4],'#241a16');
  for(const s of[-1,1]){const h=16*Math.min(1,k*1.4);ctx.strokeStyle=O;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(s*4,1);ctx.lineTo(s*6,1-h);ctx.stroke();ctx.strokeStyle='#93ad68';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s*4,1);ctx.lineTo(s*6,1-h);ctx.stroke();for(const j of[-2,0,2])rc(ctx,'#e8e0c4',s*6+j-.6,-1-h,1.3,2)}
  poly(ctx,[-12,4,-6,0,0,3,6,0,12,4,7,8,-7,8],'#5e4a3a',O,1);ctx.restore()}
/* 毒菇：冒出來之前很小一朵，長好才會有毒 */
function drawMush(g,t){const k=Math.min(1,g.age/MUSH.grow),O='#130c14',s=(.35+.65*k)*(1+Math.sin(t*3+g.x)*.03);ctx.save();ctx.translate(g.x,g.y);poly(ctx,[-9,6,-5,3,5,3,9,6,5,9,-5,9],'rgba(0,0,0,.4)');if(k>=1){const q=ctx.createRadialGradient(0,0,2,0,0,20);q.addColorStop(0,'rgba(190,120,255,.28)');q.addColorStop(1,'rgba(190,120,255,0)');ctx.fillStyle=q;ctx.fillRect(-20,-20,40,40)}ctx.scale(s,s);
  poly(ctx,[-3,-3,3,-3,4,6,-4,6],'#e9e0cc',O,1.2);poly(ctx,[1,-3,3,-3,4,6,1,6],'#bfb298');poly(ctx,[-10,-2,-8,-8,-3,-12,3,-12,8,-8,10,-2,5,0,-5,0],'#8a3fc0',O,1.4);poly(ctx,[3,-12,8,-8,10,-2,5,0,4,-6],'#64298f');for(const[x,y,w]of[[-6,-6,3],[-1,-10,3],[1,-5,3.5],[6,-5,2.4]])rc(ctx,'#c9ff5a',x,y,w,w*.8);ctx.restore();if(k>=1&&Math.random()<.02)fxP(g.x,g.y-8,{c:'#d9b8ff',up:18,sp:8,life:1,sz:1.8})}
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
function unitPic(cls,color,z,king,kt){const id=cls+color+(z?'z':'')+(king?'k'+kt:'');if(PIC[id])return PIC[id];const c=document.createElement('canvas');c.width=c.height=112;const m=c.getContext('2d');m.scale(king?3:3.5,king?3:3.5);m.translate(king?18.5:16,king?26:22);fig(m,{cls,color,fx:.45,fy:.6,ph:0,z,king,kt,reach:0,w:'none'});return PIC[id]=c.toDataURL()}
const uImg=u=>`<img src="${picOf(u)}" alt="">`;
function specBar(){const on=G.spectate&&G.running;$('spec').style.display=on?'flex':'none';$('hudL').style.display=on?'none':'flex';if(!on)return;const e=camTarget(),l=specList();
  setHTML($('specWho'),`<span class="sp">${uImg(e)}</span><span class="st"><b${e.ai?'':' class="p"'}>${esc(e.name)}</b>${isH(e)?'人類':e.king?kOf(e).name:'殭屍'}<em${isH(e)?'':' class="bad"'}>${e.king?'打不死':e.hp+' / '+e.maxHp+' 血'}</em></span><small>${G.specI+1} / ${l.length}</small>`)}
function viewTick(dt){const P=G.player;G.role=P.kind;G.spectate=P.state==='gone'||P.state==='escaped';$('ff').style.display=G.spectate&&G.solo&&HOST&&G.running?'block':'none';
  for(const f of G.fts)f.age+=dt;G.fts=G.fts.filter(f=>f.age<1.2);for(const b of G.tr)b.age+=dt;G.tr=G.tr.filter(b=>b.age<.12);G.pulse=Math.max(0,G.pulse-dt*2);G.catchFx=Math.max(0,G.catchFx-dt*1.5);
  if(isH(P)&&P.state==='alive'){let d=1e9;for(const z of G.humans)if(z.kind==='z'&&z.state==='alive')d=Math.min(d,dist(P,z));const R=7*T;if(d<R){G.hb-=dt;if(G.hb<=0){G.hb=.3+d/R*.9;G.pulse=1;thump(.22*(1-d/R)+.04)}}}}

function render(time){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050308';ctx.fillRect(0,0,cv.width,cv.height);if(!G)return;
  const cam=camTarget(),viewer=eyes(),vR=viewer?uVis(viewer)*T:0,mob=document.body.classList.contains('mob'),zv=!isH(cam);
  const s=clamp(Math.min(VW/(T*(zv?22:19)),VH/(T*(mob?(zv?12:10.5):(zv?14:12.5)))),.5,1.6)*DPR;
  G.rendering=true;const rdt=Math.min(.05,Math.max(0,time-(G.lastRT||time)));G.lastRT=time;G.shake=Math.max(0,(G.shake||0)-rdt*2.5);const shk=G.shake*G.shake*9*DPR;
  const ox=cv.width/2-cam.x*s+(Math.random()-.5)*shk,oy=cv.height/2-cam.y*s+(Math.random()-.5)*shk;G.cam={ox,oy,s};ctx.setTransform(s,0,0,s,ox,oy);
  drawMap(ox,oy,s)
  const onScr=(x,y,m)=>{const X=ox+x*s,Y=oy+y*s,M=(m||40)*s;return X>-M&&Y>-M&&X<cv.width+M&&Y<cv.height+M};
  const inView=(x,y,r)=>!viewer||(Math.hypot(viewer.x-x,viewer.y-y)<vR+(r||0)&&los(viewer.x,viewer.y,x,y)),see=u=>!viewer||u===viewer||inView(u.x,u.y,u.r),ally=u=>viewer&&!isH(viewer)&&!isH(u);
  if(G.exitOpen)for(const ex of G.exits){if(!onScr(ex.x,ex.y,40))continue;ctx.save();ctx.shadowColor='#5dff9a';ctx.shadowBlur=20+Math.sin(time*5)*8;ctx.strokeStyle='#5dff9a';ctx.lineWidth=3;ctx.strokeRect(ex.x-14,ex.y-14,28,28);ctx.restore()}
  for(const t of G.tasks)if(onScr(t.x,t.y,60))drawTask(t,time,false);
  if(G.running&&rdt>0){for(const t of G.tasks)if(!t.done&&Math.random()<rdt*14&&G.humans.some(h=>h.working&&h.state==='alive'&&dist(h,t)<taskR(t)))fxP(t.x,t.y-4,{c:Math.random()<.5?'#ffd28a':'#fff7c0',sh:'line',a:-Math.PI/2,spread:2.4,sp:170,g:420,life:.5,sz:1.5});
    if(viewer&&Math.random()<rdt*6){const a=Math.random()*6.28,r=Math.random()*vR;fxP(viewer.x+Math.cos(a)*r,viewer.y+Math.sin(a)*r,{c:isH(viewer)?'#ffd7a0':'#a8d870',sp:8,up:6,life:4,sz:1.1,drag:.2})}}
  for(const it of G.items){if(!onScr(it.x,it.y,30)||!inView(it.x,it.y,8))continue;const S=groundSpr(it.k),b=Math.sin(time*3+it.x)*1.2,d=viewer&&!isH(viewer);ctx.save();ctx.translate(it.x,it.y);poly(ctx,[-10,6,-6,3,7,3,11,6,7,9,-6,9],'rgba(0,0,0,.4)');ctx.globalAlpha=d?.35:.55+Math.sin(time*4+it.y)*.25;if(!d)ctx.drawImage(S.o,-S.n/2,-S.n/2+b,S.n,S.n);ctx.globalAlpha=d?.5:1;ctx.drawImage(S.c,-S.n/2,-S.n/2+b,S.n,S.n);ctx.restore()}
  for(const g of G.mush)if(onScr(g.x,g.y,30)&&(!viewer||!isH(viewer)||inView(g.x,g.y,6)))drawMush(g,time);
  for(const u of G.humans)if(u.qW>0&&onScr(u.x,u.y,120)){const k=1-u.qW/QUAKE.wind;ctx.save();ctx.globalAlpha=.16+.2*k;ctx.fillStyle='#ff9a3a';ctx.beginPath();ctx.arc(u.x,u.y,QUAKE.r*T*k,0,7);ctx.fill();ctx.globalAlpha=.8;ctx.strokeStyle='#ffb02e';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(u.x,u.y,QUAKE.r*T,0,7);ctx.stroke();ctx.restore()}
  const vis=G.humans.filter(u=>onScr(u.x,u.y,60)&&see(u));
  for(const u of vis)if(u.state==='corpse'||u.state==='turning')drawLying(u,time);
  for(const u of vis)if(u.state==='rise')drawRise(u,time);
  for(const u of vis.filter(u=>u.state==='alive').sort((a,b)=>a.y-b.y))drawUnit(u,u===cam,time);
  if(G.running&&rdt>0)for(const u of vis){if(u.state!=='alive')continue;const mv=Math.hypot(u.dir.x,u.dir.y)>.1;if(mv&&Math.random()<rdt*3)fxP(u.x,u.y+8,{c:'#6a5a70',sh:'smoke',add:false,sp:10,life:.7,sz:2.5,grow:5});if(u.lungeT>0&&Math.random()<rdt*50)fxP(u.x,u.y,{c:'#b6f06a',sh:'line',a:Math.atan2(-spdDir(u).y,-spdDir(u).x),spread:.5,sp:160,life:.25,sz:1.6,jit:14});if(!isH(u)&&Math.random()<rdt*2)fxP(u.x,u.y+4,{c:'#5f7a34',sp:5,g:50,life:.7,sz:1.6,jit:14,add:false})}
  drawTracers(inView)
  fxUpdate(rdt);fxDraw(onScr);
  ctx.setTransform(1,0,0,1,0,0);if(viewer)drawFog(viewer,vR,ox,oy,s,time);
  ctx.setTransform(s,0,0,s,ox,oy);
  if(viewer){for(const t of G.tasks)if(dist(viewer,t)>vR*.8)drawTask(t,time,true);if(G.exitOpen)for(const ex of G.exits)if(dist(viewer,ex)>vR*.8){ctx.fillStyle='#5dff9a';ctx.font='bold 13px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('出口',ex.x-ex.dx*38,ex.y-ex.dy*38+4)}}
  if(viewer&&!isH(viewer)){
    for(const u of G.humans)if(ally(u)&&u.state==='corpse'&&!see(u)&&viewer.king){const p=.6+Math.sin(time*4)*.2;ctx.save();ctx.translate(u.x,u.y);ctx.globalAlpha=p;poly(ctx,[-9,0,0,-9,9,0,0,9],null,'#b6f06a',2);ctx.fillStyle='#d6f0a0';ctx.font='bold 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('屍體 '+Math.ceil(u.t),0,-14);ctx.restore()}
    /* 感應和聲響的位置只有殭屍王知道 */
    if(viewer.king&&G.senseT>0)for(const u of G.humans)if(isH(u)&&u.state==='alive'&&!see(u)){ctx.save();ctx.translate(u.x,u.y);ctx.globalAlpha=Math.min(1,G.senseT)*(.65+Math.sin(time*8)*.25);poly(ctx,[-6,-16,6,-16,9,0,7,10,-7,10,-9,0],'rgba(255,59,85,.45)','#ff3b55',2);ctx.restore()}
    if(viewer.king)for(const p of G.pings){const a=1-p.age/1.6,r=8+p.age*(p.big?60:30);ctx.strokeStyle=`rgba(255,${p.big?90:150},110,${a})`;ctx.lineWidth=p.big?3:2;poly(ctx,[p.x-r,p.y,p.x-r*.5,p.y-r*.8,p.x+r*.5,p.y-r*.8,p.x+r,p.y,p.x+r*.5,p.y+r*.8,p.x-r*.5,p.y+r*.8],null,ctx.strokeStyle,ctx.lineWidth)}}
  drawFts(inView)
  ctx.globalAlpha=1;guide(viewer,ox,oy,s,time);
  ctx.setTransform(1,0,0,1,0,0);const P=G.player,cw=cv.width,ch=cv.height;
  if(viewer&&isH(viewer)&&G.time<WAKE){ctx.fillStyle=`rgba(4,2,8,${(.85*(1-G.time/WAKE)).toFixed(3)})`;ctx.fillRect(0,0,cw,ch)}
  if(!G.spectate){if(P.state==='turning')vig('90,130,30',.75-.4*P.t/TURN_T);else if(!isH(P)&&P.state==='alive')vig('60,90,20',.28);else if(isH(P)&&P.hp/P.maxHp<=.4)vig('150,0,25',.2+Math.sin(time*4)*.07)}
  const fA=Math.max(G.pulse*.3,G.catchFx*.5);if(fA>0)vig('180,0,30',fA);
  if(!isTouch&&G.running&&!G.spectate&&P.state==='alive'){const w=held(P);crosshair(isH(P)?'#fff':'#b6f06a',isH(P)&&w&&isGun(w.k)?6+WPN[w.k].spread*70+(P.cdT>0?4:0):6,7)}
  if(!G.miniT||time-G.miniT>(NEARBY?.03:.066)||time<G.miniT){G.miniT=time;drawMini()}}

function drawMini(){
  const sc=8,MW=W*sc,MH=H*sc;if(mini.width!==MW){mini.width=MW;mini.height=MH}
  const c0=camTarget(),z=NEARBY&&c0?2.6:1,vw=MW/z,vh=MH/z,vx=z>1?clamp(c0.x/T*sc-vw/2,0,MW-vw):0,vy=z>1?clamp(c0.y/T*sc-vh/2,0,MH-vh):0,f=z>1?1.5/z:1,edge=(x,y)=>[clamp(x,vx+13*f,vx+vw-13*f),clamp(y,vy+13*f,vy+vh-13*f)];
  mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#0c090f';mx.fillRect(0,0,MW,MH);mx.setTransform(z,0,0,z,-vx*z,-vy*z);const v=eyes(),time=G.lastRT||0,hv=!v||isH(v),zv=!v||!isH(v),kv=!v||v.king;mx.imageSmoothingEnabled=false;mx.drawImage(miniBase,0,0,W*sc,H*sc);miniTrain(mx,sc);
  const P=(x,y,p,c,o,w)=>poly(mx,p.map((q,i)=>q*f+(i%2?y:x)),c,o,w*f),OL='#0d0814',di=r=>[0,-r,r,0,0,r,-r,0],tri=r=>[0,-r,r,r*.8,-r,r*.8],X=e=>e.x/T*sc,Y=e=>e.y/T*sc;
  for(const t of G.tasks){let x=X(t),y=Y(t);if(t.done){P(x,y,di(4),'#3f7a58');continue}if(t===G.near&&!G.exitOpen&&hv){[x,y]=edge(x,y);P(x,y,di(13+Math.sin(time*5)*2.5),null,'#fff',2.5)}if(t.big)P(x,y,[-11,0,-5.5,-10,5.5,-10,11,0,5.5,10,-5.5,10],'#ffb347',OL,2);else P(x,y,di(7.5),'#ffb347',OL,2)}
  if(G.exitOpen)for(const ex of G.exits){const[x,y]=edge(ex.tx*sc+4,ex.ty*sc+4),k=1+Math.sin(time*6)*.15;P(x,y,[-10*k,-10*k,10*k,-10*k,10*k,10*k,-10*k,10*k],'#5dff9a',OL,2)}
  const dot=(e,c,r)=>P(X(e),Y(e),[-r*.5,-r,r*.5,-r,r,-r*.5,r,r*.5,r*.5,r,-r*.5,r,-r,r*.5,-r,-r*.5],c,OL,2);
  if(hv)for(const it of G.items)if(!v||dist(v,it)<uVis(v)*T&&los(v.x,v.y,it.x,it.y))P(X(it),Y(it),[-5,-5,5,-5,5,5,-5,5],OL,WPN[it.k].c,3);
  /* 遠處的提示（聲響、感應到的人、同伴、屍體）只有殭屍王看得到，小殭屍只看得到自己視野內的 */
  if(kv)for(const p of G.pings){const r=6+p.age*(p.big?14:8);P(X(p),Y(p),di(r),null,`rgba(255,90,90,${1-p.age/1.6})`,2.5)}
  for(const u of G.humans){if(u===v||u.state==='gone'||u.state==='escaped')continue;const s=v&&dist(v,u)<uVis(v)*T&&los(v.x,v.y,u.x,u.y);
    if(isH(u)){if(!v||s||v.king&&G.senseT>0)dot(u,zv&&v?'#ff3b55':u.color,6.5)}
    else if(u.state==='corpse'){if(kv||s)P(X(u),Y(u),[-6,-2,-2,-2,-2,-6,2,-6,2,-2,6,-2,6,2,2,2,2,6,-2,6,-2,2,-6,2],'#b6f06a',OL,2)}
    else if(kv||s&&spotted(v,u))P(X(u),Y(u),tri(u.king?12:8.5),u.king?'#ff6a4a':'#8fd05a',OL,2)}
  if(v){const a=v.face||0,x=X(v),y=Y(v),c=Math.cos(a),s=Math.sin(a),q=(u,w)=>[u*c-w*s,u*s+w*c];P(x,y,[...q(13,0),...q(-8,-9),...q(-4,0),...q(-8,9)],'#fff',OL,2.5)}}

function beginView(){const P=G.player;G.snapT=0;SEL=0;viewStart();
  if(G.time>GRACE){addLog(G.watch?'中途進來，先觀戰':'重新連上了，繼續','#5dff9a',1);return}
  if(!ruleSame(G.conf))addLog(`這場用自訂設定：完成 ${NEED} 個任務開門，${WIN_ESC} 人逃出就贏`,'#ffd36b',1);if(G.diff)addLog(`這場的強度：${G.diff}`,'#ff8ca0',1);
  addLog(`找武器、解任務、活著出去。${atkKey()}攻擊，滾輪或數字鍵換武器`,'#ffb347',1);addLog(`這裡面有 ${N_KING} 個殭屍王，${GRACE} 秒後變身`,'#ff8c5a',1)}
