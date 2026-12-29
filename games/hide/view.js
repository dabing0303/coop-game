/* ========== 畫面 ========== */
/* 鬼：白衣長髮、沒有腳，飄在半空 */
function foeArt(m,o){const{fx,fy,t,run}=o,O='#120c14',up=fy<-.55,s=Math.sin(t*3)*1.2,w=Math.sin(t*5)*1.6;m.save();m.translate(0,-4+s);
  poly(m,[-7,-5,7,-5,10,6,12+w,17,6,13,2-w,20,-3,14,-8+w,19,-11,14,-10,5],'#d9d4de',O,1.5);poly(m,[1,-5,7,-5,10,6,12+w,17,6,13,3,6],'#aaa3b6');
  const r=run?13:7;for(const k of[-1,1]){const a=Math.atan2(fy,fx)+k*(run?.45:.9),X=Math.cos(a)*r,Y=Math.sin(a)*r*.8;m.strokeStyle=O;m.lineWidth=5;m.beginPath();m.moveTo(k*6,-1);m.lineTo(X,Y);m.stroke();m.strokeStyle='#cfc8d8';m.lineWidth=3;m.beginPath();m.moveTo(k*6,-1);m.lineTo(X,Y);m.stroke();for(const q of[-.4,0,.4])rc(m,'#6a1420',X+Math.cos(a+q)*2.5-.6,Y+Math.sin(a+q)*2.5-.6,1.4,1.4)}
  const x=fx*1.5,y=-12;poly(m,[x-5,y-6,x+5,y-6,x+7,y-1,x+5,y+6,x-5,y+6,x-7,y-1],up?'#17101c':'#e9e3ee',O,1.3);
  if(!up){const e=x+fx*2.6;rc(m,'#1a1016',e-4,y-1.5,3,4);rc(m,'#1a1016',e+1,y-1.5,3,4);rc(m,run?'#ff3b55':'#b03a50',e-3.2,y-.6,1.4,2);rc(m,run?'#ff3b55':'#b03a50',e+1.8,y-.6,1.4,2);if(run)poly(m,[e-2.5,y+3,e+2.5,y+3,e+1.5,y+6.5,e-1.5,y+6.5],'#3a0a14')}
  poly(m,[x-7.5,y+1,x-7,y-6,x-3,y-9,x+3,y-9,x+7,y-6,x+7.5,y+1,x+4.5,y-3.5,x+1,y-5,x-3.5,y-3.5],'#17101c',O,1);for(const k of[-1,1])poly(m,[x+k*5,y-5,x+k*8,y-3,x+k*9.5,y+9,x+k*7.5,y+15+w*k,x+k*5.5,y+8],'#17101c',O,.8);if(up)poly(m,[x-7,y-5,x+7,y-5,x+8,y+11,x+2,y+15,x-3,y+12,x-8,y+14],'#17101c',O,1);m.restore()}
/* 道具、任務物件：朝上畫，原點在中間 */
const ART={
  shoe(m,O){poly(m,[-9,-7,-2,-7,0,-1,8,1,10,6,-9,6],'#4aa8d8',O,1.3);rc(m,'#f0ece4',-9,5,19,3);for(const x of[-1,2,5])rc(m,'#f0ece4',x,-1.5,1.4,3);poly(m,[-9,-4,-14,-6,-13,-3,-15,-1,-9,0],'#dff4ff',O,.8)},
  smoke(m,O){poly(m,[-5,-6,5,-6,7,-3,7,8,-7,8,-7,-3],'#5a6470',O,1.3);rc(m,'#c9c1d6',-7,0,14,3);rc(m,'#8a92a0',-3,-10,6,4);poly(m,[3,-10,9,-9,8,-3,6,-3],'#b8bec8',O,.8)},
  charm(m,O){poly(m,[-6,-11,6,-11,6,11,-6,11],'#f0d060',O,1.3);rc(m,'#b8222e',-1,-9,2,17);rc(m,'#b8222e',-4,-7,8,2);rc(m,'#b8222e',-4,-2,8,2);poly(m,[-4,3,4,3,0,9],'#b8222e')},
  lever(m,O,o){poly(m,[-11,4,11,4,13,13,-13,13],'#4b515c',O,1.5);rc(m,'#6d7582',-10,5,20,2);m.save();m.translate(0,5);m.rotate(o.st?.75:-.75);rc(m,O,-2.5,-19,5,20);rc(m,'#b9bfc8',-1.5,-18,3,18);poly(m,[-4,-24,4,-24,5,-17,-5,-17],o.st?'#5dff9a':'#e0403a',O,1.2);m.restore();rc(m,o.st?'#5dff9a':'#5a2020',-3,9,6,3)},
  crate(m,O){poly(m,[-12,-9,12,-9,12,11,-12,11],'#8a2c30',O,1.5);rc(m,'#a83c40',-11,-8,22,4);rc(m,'#64191f',-11,5,22,5);for(const[x,c]of[[-6,'#e8c860'],[0,'#d8573c'],[6,'#e8c860']])poly(m,[x-4,-9,x-2,-14,x+2,-14,x+4,-9],c,O,1);rc(m,'#e8c860',-2,-2,4,6)},
  piece(m,O){poly(m,[-8,-5,-2,-10,5,-7,4,-1,10,4,5,9,0,3,-6,4],'#e8c050',O,1.4);poly(m,[-4,-4,0,-6,2,-3,-1,-1],'#3a2a10');poly(m,[-8,-5,-2,-10,1,-9,-5,-3],'#fff0b0')},
  coffin(m,O,o){m.save();m.translate(-16,-16);FUR.coffin(m);if(o.st===2){m.strokeStyle='#ffe08c';m.lineWidth=3;m.beginPath();m.moveTo(4,8);m.lineTo(27,24);m.moveTo(28,8);m.lineTo(6,24);m.stroke();poly(m,[11,9,21,9,21,24,11,24],'#f0d060',O,1);rc(m,'#b8222e',15,11,2,11)}else{const a=Math.sin((o.t||0)*20)*1.2;poly(m,[9+a,3,22+a,3,20+a,6,11+a,6],'rgba(197,139,255,.8)')}m.restore()},
  altar(m,O){poly(m,[-22,-4,22,-4,24,12,-24,12],'#5c5f6d',O,1.6);rc(m,'#7f8494',-23,-6,46,5);rc(m,'#8a2c30',-9,-6,18,18);rc(m,'#e8c860',-9,8,18,2);for(const x of[-17,17]){rc(m,'#e8dcc0',x-1.5,-13,3,8);poly(m,[x,-20,x+2.5,-15,x,-12,x-2.5,-15],'#ffc860')}},
  gate(m,O){poly(m,[-20,-22,20,-22,22,12,-22,12],'#3f3a4a',O,1.8);rc(m,'#2a2230',-16,-17,32,29);for(const x of[-11,-4,3,10])rc(m,'#8a92a0',x,-17,3,29);rc(m,'#6a7180',-16,-8,32,3);poly(m,[-6,-4,6,-4,6,6,-6,6],'#c9a35a',O,1.2);rc(m,'#1a1016',-1.2,-1,2.4,4)}};
const SPR={};
/* 有外框的物件圖：跟一般家具分得開。st 不同就另外存一張 */
function spr(k,c,o){const id=k+c+(o?o.st:'');if(SPR[id]&&!(k==='coffin'&&o.st!==2))return SPR[id];const n=64,a=document.createElement('canvas');a.width=a.height=n*3;const m=a.getContext('2d');m.scale(3,3);m.translate(n/2,n/2);ART[k](m,'#120c14',o||{});if(SPR[id]&&k!=='coffin')return SPR[id];
  const b=document.createElement('canvas');b.width=b.height=a.width;const q=b.getContext('2d');for(let i=0;i<12;i++)q.drawImage(a,Math.cos(i*.5236)*5,Math.sin(i*.5236)*5);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,b.width,b.height);return SPR[id]={a,b,n}}
function thing(k,x,y,c,time,o,big){const S=spr(k,c,o),n=S.n*(big||1),bob=o||big?0:Math.sin(time*3+x)*1.5;ctx.save();ctx.translate(x,y);if(!o&&!big)poly(ctx,[-9,8,-5,5,6,5,10,8,6,11,-5,11],'rgba(0,0,0,.4)');ctx.globalAlpha=.6+Math.sin(time*4+y)*.3;ctx.drawImage(S.b,-n/2,-n/2+bob,n,n);ctx.globalAlpha=1;ctx.drawImage(S.a,-n/2,-n/2+bob,n,n);ctx.restore()}
const bar=(x,y,w,k,c)=>{rc(ctx,'rgba(10,6,12,.9)',x-w/2-1,y-1,w+2,6);rc(ctx,c,x-w/2,y,w*clamp(k,0,1),4)};
const label=(t,x,y,c,s=11)=>{ctx.font=`bold ${s}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle='rgba(10,6,12,.85)';ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y)};
const noHand={hand(){}},fig=(m,o)=>body(m,{...o,look:o.empty?noHand:null});
function unitPic(cls,color){const id=cls+color;if(PIC[id])return PIC[id];const c=document.createElement('canvas');c.width=c.height=112;const m=c.getContext('2d');m.scale(3.5,3.5);m.translate(16,22);fig(m,{cls,color,fx:.45,fy:.6,ph:0,empty:true});return PIC[id]=c.toDataURL()}
const uImg=u=>`<img src="${unitPic(u.cls,u.color)}" alt="">`;
function drawUnit(u,me,t){ctx.save();ctx.translate(u.x,u.y);const fx=Math.cos(u.face),fy=Math.sin(u.face);
  if(u.kind==='g'){const g=ctx.createRadialGradient(0,0,4,0,0,36);g.addColorStop(0,u.run?'rgba(255,50,70,.4)':'rgba(190,170,230,.25)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(-36,-36,72,72);poly(ctx,[-10,13,-5,10,5,10,10,13,5,16,-5,16],'rgba(0,0,0,.4)');if(u.stun>0)ctx.translate(Math.sin(t*40),0);ctx.scale(1.25,1.25);foeArt(ctx,{fx,fy,t,run:u.run});ctx.scale(.8,.8);
    if(u.run&&u.stun<=0){if(u.tire>0)label('喘氣中',0,-36,'#9fd8f0');else{poly(ctx,[-4,-50,4,-50,2.5,-39,-2.5,-39],'#ff3b55','#1a0508',2);poly(ctx,[-2.5,-36,2.5,-36,2.5,-32,-2.5,-32],'#ff3b55','#1a0508',2)}}
    if(u.stun>0)label('定住了',0,-36,'#ffe08c');ctx.restore();return}
  if(u.inv>0&&Math.floor(t*10)%2)ctx.globalAlpha=.5;poly(ctx,[-10,9,-6,5,6,5,10,9,6,13,-6,13],'rgba(0,0,0,.45)');if(me||!u.ai)poly(ctx,[-14,9,-8,3,8,3,14,9,8,15,-8,15],null,me?'#fff':'#7fe0ff',1.8);
  const ph=walkPh(u),ly=lying();ctx.save();if(u.state==='caught'){ctx.translate(4+Math.sin(t*36)*1.5,2);ctx.rotate(1.45);fig(ctx,{cls:u.cls,color:u.color,fx:.2,fy:.9,ph:0,empty:true})}else if(ly>0){ctx.translate(5*ly,3*ly);ctx.rotate(1.45*ly);fig(ctx,{cls:u.cls,color:u.color,fx:.2,fy:.9,ph:0,empty:true})}
  else{ctx.translate(0,-Math.abs(Math.sin(ph))*1.5);fig(ctx,{cls:u.cls,color:u.color,fx,fy,ph,empty:!!u.carry})}ctx.restore();ctx.globalAlpha=1;
  if(u.carry){const S=spr('crate','#ffb347');ctx.drawImage(S.a,-24,-58,48,48)}if(u.pc)for(let i=0;i<u.pc;i++)poly(ctx,[-4+i*9-u.pc*4,-26,0+i*9-u.pc*4,-31,4+i*9-u.pc*4,-26,0+i*9-u.pc*4,-22],'#e8c050','#120c14',1);
  label(u.name,0,u.ai?24:28,me?'#fff':u.ai?'rgba(255,255,255,.8)':'#7fe0ff',u.ai?10:12);ctx.restore()}
/* 鬼看得到的範圍：前方扇形，被牆擋住的地方不算 */
function drawCone(g){const R=uVis(g)*T,p=[g.x,g.y],h=new Set();for(let i=0;i<=22;i++){const a=g.face-CONE+CONE*2*i/22,d=cast(g.x,g.y,a,R,opaque,h);p.push(g.x+Math.cos(a)*d,g.y+Math.sin(a)*d)}const q=ctx.createRadialGradient(g.x,g.y,8,g.x,g.y,R),c=g.run?'255,50,70':'230,200,120';q.addColorStop(0,`rgba(${c},.3)`);q.addColorStop(1,`rgba(${c},.03)`);poly(ctx,p,q)}
function drawSmoke(s,t){const R=SMOKE.r*T,a=Math.min(1,s.t/1.5,(SMOKE.t-s.t)*3+.2);ctx.save();ctx.translate(s.x,s.y);for(let i=0;i<11;i++){const q=i*2.3+t*(i%2?.3:-.25),d=i?R*.55:0,x=Math.cos(q)*d,y=Math.sin(q)*d*.9,r=R*(.5+.06*Math.sin(t*2+i)),c=ctx.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,`rgba(205,200,215,${.4*a})`);c.addColorStop(1,'rgba(180,175,195,0)');ctx.fillStyle=c;ctx.fillRect(x-r,y-r,r*2,r*2)}ctx.restore()}

/* ---------- 視角：不會出局，永遠看自己。中途進來觀戰的人跟著一個隊友看 ---------- */
const specList=()=>{const R=runners();return[...R.filter(u=>!u.ai),...R.filter(u=>u.ai)]};
function camTarget(){if(!G.watch)return G.player;const l=specList();let i=l.indexOf(G.spec);if(i<0){i=0;G.spec=l[0]}G.specI=i;return G.spec}
function specBar(){const on=G.watch&&G.running;$('spec').style.display=on?'flex':'none';if(!on)return;const e=camTarget();$('hudL').style.display='none';
  setHTML($('specWho'),`<span class="sp">${uImg(e)}</span><span class="st"><b${e.ai?'':' class="p"'}>${esc(e.name)}</b>${e.state==='jail'?'在牢房裡':e.state==='caught'?'被抓住了':e.hide>=0?'躲藏中':'自由'}</span><small>${G.specI+1} / ${specList().length}</small>`)}
/* 目前要去的地方（地圖和箭頭共用）：[x, y, 顏色, 圖示, 完成了嗎] */
function goals(){const m=G.mis,P=camTarget(),L=[];if(jailed()&&P.state==='alive')L.push([JAIL.lx,JAIL.ly,'#ffd98a','jail']);if(!m)return L;const C=MIS[m.k].c;
  if(m.k==='charm'){if(P.item!=='charm')for(const i of G.items)if(i.k==='charm')L.push([i.x,i.y,C,'charm'])}
  else for(const o of m.obj)if(o.st===0||m.k==='lever')L.push([o.x,o.y,o.st?'#5dff9a':C,m.k,!!o.st]);
  if(m.goal&&(P.carry||P.pc||m.obj.every(o=>o.st)))L.push([m.goal.x,m.goal.y,'#5dff9a','goal']);return L}
function viewTick(dt){const P=G.player;$('ff').style.display='none';for(const f of G.fts)f.age+=dt;G.fts=G.fts.filter(f=>f.age<1.2);for(const b of G.tr)b.age+=dt;G.tr=G.tr.filter(b=>b.age<.25);G.pulse=Math.max(0,G.pulse-dt*2);G.catchFx=Math.max(0,G.catchFx-dt*1.5);
  if(free(P)){let d=1e9;for(const g of foes())if(g.stun<=0)d=Math.min(d,dist(P,g));const R=8*T;if(d<R){G.hb-=dt;if(G.hb<=0){G.hb=.3+d/R*.9;G.pulse=1;thump(.22*(1-d/R)+.04)}}}}
function render(time){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050308';ctx.fillRect(0,0,cv.width,cv.height);if(!G)return;
  const P=camTarget(),vR=uVis(P)*T,mob=document.body.classList.contains('mob'),s=clamp(Math.min(VW/(T*20),VH/(T*(mob?11:13))),.5,1.6)*DPR;
  G.rendering=true;const rdt=Math.min(.05,Math.max(0,time-(G.lastRT||time)));G.lastRT=time;G.shake=Math.max(0,(G.shake||0)-rdt*2.5);const shk=G.shake*G.shake*9*DPR,ox=cv.width/2-P.x*s+(Math.random()-.5)*shk,oy=cv.height/2-P.y*s+(Math.random()-.5)*shk;G.cam={ox,oy,s};ctx.setTransform(s,0,0,s,ox,oy);
  {const x0=Math.max(0,Math.floor(-ox/s)-2),y0=Math.max(0,Math.floor(-oy/s)-2),x1=Math.min(W*T,Math.ceil((cv.width-ox)/s)+2),y1=Math.min(H*T,Math.ceil((cv.height-oy)/s)+2);if(x1>x0&&y1>y0)ctx.drawImage(mapCv,x0*MS,y0*MS,(x1-x0)*MS,(y1-y0)*MS,x0,y0,x1-x0,y1-y0)}
  const onScr=(x,y,m)=>{const X=ox+x*s,Y=oy+y*s,M=(m||40)*s;return X>-M&&Y>-M&&X<cv.width+M&&Y<cv.height+M},inView=(x,y,r)=>Math.hypot(P.x-x,P.y-y)<vR+(r||0)&&los(P.x,P.y,x,y),see=u=>u===P||inView(u.x,u.y,u.r)&&(isH(u)||!smoky(P.x,P.y,u.x,u.y)),m=G.mis;
  for(const o of CLO)if(o.fx>0&&onScr(o.x,o.y,60)){ctx.save();ctx.translate(o.tx*T,o.ty*T);closetArt(ctx,1);ctx.restore()}
  if(m&&m.goal&&onScr(m.goal.x,m.goal.y,60))thing(m.k==='crate'?'altar':'gate',m.goal.x,m.goal.y,'#5dff9a',time,{st:0},1);
  if(m)for(const o of m.obj){if(!onScr(o.x,o.y,60))continue;if(m.k==='lever'||m.k==='coffin'){thing(m.k,o.x,o.y,o.st?'#5dff9a':MIS[m.k].c,time,{st:o.st,t:time});if(m.k==='lever'&&o.st)bar(o.x,o.y-30,30,o.p/LEVER_ON,'#5dff9a');if(m.k==='coffin'&&o.st!==2&&o.p>0)bar(o.x,o.y-28,34,o.p,'#c58bff')}else if(o.st===0&&(m.k==='crate'||m.k==='piece'))thing(m.k,o.x,o.y,MIS[m.k].c,time)}
  /* 牢房拉桿 */
  if(onScr(JAIL.lx,JAIL.ly,60)){thing('lever',JAIL.lx,JAIL.ly-14,jailed()?'#ffd98a':'#4b4458',time,{st:0});if(G.jailP>0)bar(JAIL.lx,JAIL.ly-46,46,G.jailP,'#5dff9a')}
  for(const it of G.items)if(onScr(it.x,it.y,30)&&inView(it.x,it.y,8))thing(it.k,it.x,it.y,ITM[it.k].c,time,null,.8);
  const vis=G.humans.filter(u=>u.hide<0&&onScr(u.x,u.y,60)&&see(u));for(const u of vis)if(u.kind==='g'&&u.stun<=0&&u.pauseT<=0)drawCone(u);
  for(const u of vis.sort((a,b)=>a.y-b.y))drawUnit(u,u===P,time);for(const q of G.smk)if(onScr(q.x,q.y,90))drawSmoke(q,time);
  if(P.hide>=0){const c=CLO[P.hide],b=P.hideT/BREATH;ctx.save();ctx.translate(c.tx*T+16,c.ty*T-14);poly(ctx,[-9,-4,0,5,9,-4],'#fff','#120c14',1.5);ctx.restore();bar(c.tx*T+16,c.ty*T-30,34,1-b,b>.7?'#ff5a70':'#7fe0ff')}
  if(G.running&&rdt>0){for(const u of vis){if(isH(u)&&u.state==='alive'&&Math.hypot(u.dir.x,u.dir.y)>.1&&Math.random()<rdt*(u.fast>0?26:3))fxP(u.x,u.y+8,{c:u.fast>0?'#7fe0ff':'#6a5a70',sh:'smoke',add:false,sp:10,life:.7,sz:2.5,grow:5});if(u.working&&Math.random()<rdt*10)fxP(u.x,u.y-6,{c:'#ffd28a',sh:'line',a:-1.57,spread:2.4,sp:150,g:420,life:.4,sz:1.4})}}
  for(const b of G.tr){const k=b.age/.25;ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle=b.c;ctx.lineWidth=4*(1-k)+.6;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x2,b.y2);ctx.stroke();ctx.restore()}
  fxUpdate(rdt);fxDraw(onScr);ctx.setTransform(1,0,0,1,0,0);drawFog(P,vR,ox,oy,s,time);ctx.setTransform(s,0,0,s,ox,oy);
  if(m&&m.zone){const z=m.zone;ctx.fillStyle=`rgba(255,30,60,${.16+Math.sin(time*4)*.05})`;ctx.fillRect(z.x0*T,z.y0*T,(z.x1-z.x0+1)*T,(z.y1-z.y0+1)*T);ctx.strokeStyle='#ff3b55';ctx.lineWidth=4;ctx.setLineDash([14,10]);ctx.strokeRect(z.x0*T,z.y0*T,(z.x1-z.x0+1)*T,(z.y1-z.y0+1)*T);ctx.setLineDash([])}
  for(const p of G.pings){const a=1-p.age/1.6,r=8+p.age*40;if(dist(p,P)<9*T)poly(ctx,[p.x-r,p.y,p.x-r*.5,p.y-r*.8,p.x+r*.5,p.y-r*.8,p.x+r,p.y,p.x+r*.5,p.y+r*.8,p.x-r*.5,p.y+r*.8],null,`rgba(255,170,110,${a})`,2)}
  ctx.textAlign='center';for(const f of G.fts)if(inView(f.x,f.y,20)){ctx.globalAlpha=1-f.age/1.2;label(f.txt,f.x,f.y-f.age*24,f.c,14)}ctx.globalAlpha=1;
  /* 指路箭頭：目標不在畫面上才出現，最多 4 個 */
  if(P.state==='alive'&&P.hide<0){let L=goals();if(m&&m.zone&&inZone(P,m.zone)){const z=m.zone,cx=z.x0?z.x0*T:(z.x1+1)*T,cy=z.y0?z.y0*T:(z.y1+1)*T,dx=Math.abs(P.x-cx)<Math.abs(P.y-cy);L=[[dx?cx+(z.x0?-2:2)*T:P.x,dx?P.y:cy+(z.y0?-2:2)*T,'#ff5a70','out']]}
    L.map(g=>[Math.hypot(g[0]-P.x,g[1]-P.y),g]).sort((a,b)=>a[0]-b[0]).slice(0,4).forEach(([d,g],i)=>{const X=ox+g[0]*s,Y=oy+g[1]*s,q=60*DPR;if(X>q&&Y>q&&X<cv.width-q&&Y<cv.height-q*1.8)return;const a=Math.atan2(g[1]-P.y,g[0]-P.x),R=Math.min(cv.width,cv.height)*.3,k=DPR*(i?.8:1.15);ctx.save();ctx.setTransform(1,0,0,1,cv.width/2+Math.cos(a)*R,cv.height/2+Math.sin(a)*R);ctx.globalAlpha=(i?.85:.95)+Math.sin(time*4)*.05;ctx.font=`bold ${12*DPR}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=g[2];ctx.fillText((g[3]==='jail'?'救人 ':g[3]==='out'?'快離開 ':g[3]==='goal'?'送到 ':'')+Math.round(d/T)+' 格',-Math.cos(a)*42*DPR,-Math.sin(a)*24*DPR);ctx.rotate(a);poly(ctx,[13*k,0,-6*k,-9*k,-2*k,0,-6*k,9*k],g[2],'rgba(10,6,12,.8)',1.5*DPR);ctx.restore()})}
  ctx.setTransform(1,0,0,1,0,0);const cw=cv.width,ch=cv.height,vig=(c,a)=>{const v=ctx.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.32,cw/2,ch/2,Math.max(cw,ch)*.7);v.addColorStop(0,`rgba(${c},0)`);v.addColorStop(1,`rgba(${c},${a})`);ctx.fillStyle=v;ctx.fillRect(0,0,cw,ch)};
  if(G.time<WAKE){ctx.fillStyle=`rgba(4,2,8,${(.85*(1-G.time/WAKE)).toFixed(3)})`;ctx.fillRect(0,0,cw,ch)}if(P.hide>=0)vig('10,6,14',.75);else if(m&&m.zone&&inZone(P,m.zone))vig('180,0,30',.3+Math.sin(time*6)*.1);const fA=Math.max(G.pulse*.3,G.catchFx*.6);if(fA>0)vig('180,0,30',fA);
  if(!isTouch&&G.running&&!G.watch){const X=mouse.x*DPR,Y=mouse.y*DPR,k=DPR;ctx.strokeStyle=P.item?ITM[P.item].c:'#fff';ctx.lineWidth=2*k;ctx.globalAlpha=.85;ctx.beginPath();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(X+a*5*k,Y+b*5*k);ctx.lineTo(X+a*11*k,Y+b*11*k)}ctx.stroke();ctx.globalAlpha=1}
  if(!G.miniT||time-G.miniT>(NEARBY?.03:.066)||time<G.miniT){G.miniT=time;drawMini()}}
function drawMini(){const sc=8,MW=W*sc,MH=H*sc;if(mini.width!==MW){mini.width=MW;mini.height=MH}
  const v=camTarget(),z=NEARBY?2.6:1,vw=MW/z,vh=MH/z,vx=z>1?clamp(v.x/T*sc-vw/2,0,MW-vw):0,vy=z>1?clamp(v.y/T*sc-vh/2,0,MH-vh):0,f=z>1?1.5/z:1,edge=(x,y)=>[clamp(x,vx+13*f,vx+vw-13*f),clamp(y,vy+13*f,vy+vh-13*f)],time=G.lastRT||0,m=G.mis;
  mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#0c090f';mx.fillRect(0,0,MW,MH);mx.setTransform(z,0,0,z,-vx*z,-vy*z);mx.imageSmoothingEnabled=false;mx.drawImage(miniBase,0,0,MW,MH);
  const Q=(x,y,p,c,o,w)=>poly(mx,p.map((q,i)=>q*f+(i%2?y:x)),c,o,w*f),OL='#0d0814',X=e=>e.x/T*sc,Y=e=>e.y/T*sc,dot=(e,c,r)=>Q(X(e),Y(e),[-r*.5,-r,r*.5,-r,r,-r*.5,r,r*.5,r*.5,r,-r*.5,r,-r,r*.5,-r,-r*.5],c,OL,2);
  if(m&&m.zone){mx.fillStyle=`rgba(255,40,70,${.35+Math.sin(time*5)*.12})`;mx.fillRect(m.zone.x0*sc,m.zone.y0*sc,(m.zone.x1-m.zone.x0+1)*sc,(m.zone.y1-m.zone.y0+1)*sc)}
  if(m&&m.goal){const[x,y]=edge(X(m.goal),Y(m.goal));Q(x,y,[-10,-10,10,-10,10,10,-10,10],'#5dff9a',OL,2)}
  for(const g of goals()){if(g[3]==='goal')continue;const[x,y]=edge(g[0]/T*sc,g[1]/T*sc),r=g[3]==='jail'?9+Math.sin(time*6)*2:10;Q(x,y,[0,-r,r,0,0,r,-r,0],g[2],OL,2)}
  for(const p of G.pings)if(dist(p,v)<12*T){const r=6+p.age*10;Q(X(p),Y(p),[0,-r,r,0,0,r,-r,0],null,`rgba(255,170,110,${1-p.age/1.6})`,2.5)}
  for(const u of G.humans){if(u===v)continue;if(isH(u))dot(u,u.state==='alive'?u.color:'#77707f',u.ai?6:8);else if(dist(v,u)<uVis(v)*T&&los(v.x,v.y,u.x,u.y)&&!smoky(v.x,v.y,u.x,u.y))Q(X(u),Y(u),[0,-10,10,8,-10,8],'#ff3b55',OL,2)}
  const a=v.face||0,c=Math.cos(a),s=Math.sin(a),q=(u,w)=>[u*c-w*s,u*s+w*c];Q(X(v),Y(v),[...q(13,0),...q(-8,-9),...q(-4,0),...q(-8,9)],'#fff',OL,2.5)}
function beginView(){G.snapT=0;resize();
  $('menu').style.display='none';$('end').style.display='none';$('menuGear').style.display='none';$('setM').style.display='none';document.querySelectorAll('.hud').forEach(e=>e.style.display='block');$('hudR').style.display='flex';$('hudL').style.display='flex';closeKeys();closeConf();setNearby(NEARBY);for(const k in pressed)pressed[k]=0;$('ban').classList.remove('on');$('ff').style.display='none';$('spec').style.display='none';$('log').innerHTML='';$('touch').style.display='none';document.body.classList.add('aim');
  if(G.time>WAKE+1){addLog(G.watch?'中途進來，先觀戰':'重新連上了，繼續','#5dff9a',1);return}
  if(G.diff)addLog(`這場的強度：${G.diff}`,'#ff8ca0',1);addLog(`按 ${kn('act')} 可以躲進櫃子`,'#ffb347',1);addLog(`一起完成 ${MISN} 個任務就贏`,'#5dff9a',1)}
