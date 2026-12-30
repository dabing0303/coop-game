/* ---------- 特效粒子 ---------- */
let FX_MAX=900;
function sfx(who,R,...a){if(REC)EV.push(['t',eid(who),R,...a]);if(!G)return;const p=R||forMe(who)?hearAt(who,R||1):null;if(p){const q=SP;SP=p;tone(...a);SP=q}}
function hitFx(h,g){if(REC)EV.push(['c',eid(h),eid(g)]);if(h===G.player||g===G.player){G.catchFx=1;fxShake(1)}}
function shakeFor(v,...es){if(REC)EV.push(['k',v,es.map(eid)]);if(es.includes(G.player))fxShake(v)}
function fxP(x,y,o){if(REC)EV.push(['p',Math.round(x),Math.round(y),o.tg?{...o,tg:eid(o.tg)}:o]);if(!G||!G.rendering||G.parts.length>FX_MAX)return;const n=o.n||1;for(let i=0;i<n;i++){const a=o.a!=null?o.a+(Math.random()-.5)*(o.spread!=null?o.spread:6.28):Math.random()*6.28,sp=(o.sp||0)*(.35+Math.random()*.65),life=(o.life||.6)*(.6+Math.random()*.4),j=o.jit||0;
  G.parts.push({x:x+(Math.random()-.5)*j,y:y+(Math.random()-.5)*j,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up||0),age:0,life,sz:(o.sz||2.5)*(.6+Math.random()*.7),c:o.c||'#fff',g:o.g||0,drag:o.drag!=null?o.drag:2.5,add:o.add!==false,sh:o.sh||'dot',grow:o.grow||0,tg:o.tg||null})}}
function fxRing(x,y,R,c,life,w){if(REC)EV.push(['r',Math.round(x),Math.round(y),R,c,life,w]);if(!G||!G.rendering)return;G.parts.push({x,y,vx:0,vy:0,age:0,life:life||.6,sz:R,c,sh:'ring',w:w||3,add:true,drag:0,g:0,grow:0})}
function fxShake(v){if(G)G.shake=Math.max(G.shake||0,v)}
function fxUpdate(dt){for(const p of G.parts){p.age+=dt;if(p.tg){const dx=p.tg.x-p.x,dy=p.tg.y-p.y,d=Math.hypot(dx,dy)||1;p.vx+=dx/d*900*dt;p.vy+=dy/d*900*dt;if(d<10)p.age=p.life}
  const k=Math.exp(-p.drag*dt);p.vx*=k;p.vy=p.vy*k+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.sz=Math.max(.2,p.sz+p.grow*dt)}G.parts=G.parts.filter(p=>p.age<p.life)}
function fxDraw(onScr){for(const p of G.parts){if(!onScr(p.x,p.y,p.sh==='ring'?p.sz+10:30))continue;const k=p.age/p.life,a=1-k;ctx.globalCompositeOperation=p.add?'lighter':'source-over';
  if(p.sh==='ring'){ctx.globalAlpha=a*.9;ctx.strokeStyle=p.c;ctx.lineWidth=p.w*(1-k*.6);ctx.beginPath();ctx.arc(p.x,p.y,p.sz*Math.sqrt(k)+2,0,7);ctx.stroke();continue}
  ctx.fillStyle=p.c;ctx.strokeStyle=p.c;
  if(p.sh==='line'){ctx.globalAlpha=a;ctx.lineWidth=p.sz;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.06,p.y-p.vy*.06);ctx.stroke()}
  else if(p.sh==='smoke'){ctx.globalAlpha=a*.35;ctx.beginPath();ctx.arc(p.x,p.y,p.sz,0,7);ctx.fill()}
  else if(p.sh==='plus'){ctx.globalAlpha=a;const z=p.sz;ctx.fillRect(p.x-z,p.y-z*.3,z*2,z*.6);ctx.fillRect(p.x-z*.3,p.y-z,z*.6,z*2)}
  else if(p.sh==='star'){ctx.globalAlpha=a;const z=p.sz;ctx.beginPath();ctx.moveTo(p.x,p.y-z*1.6);ctx.lineTo(p.x+z*.4,p.y);ctx.lineTo(p.x,p.y+z*1.6);ctx.lineTo(p.x-z*.4,p.y);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(p.x-z*1.6,p.y);ctx.lineTo(p.x,p.y+z*.4);ctx.lineTo(p.x+z*1.6,p.y);ctx.lineTo(p.x,p.y-z*.4);ctx.closePath();ctx.fill()}
  else{ctx.globalAlpha=a*.25;ctx.beginPath();ctx.arc(p.x,p.y,p.sz*2.4,0,7);ctx.fill();ctx.globalAlpha=a;ctx.beginPath();ctx.arc(p.x,p.y,p.sz,0,7);ctx.fill()}}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
function addLog(t,c,key,who){if(!key)return;if(REC)EV.push(['l',t,c,eid(who)]);if(!forMe(who))return;const d=document.createElement('div');d.textContent=keyText(t);d.style.color=c||'#ece6f5';const l=$('log');l.prepend(d);while(l.children.length>3)l.lastChild.remove();setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),700)},3000)}
function ft(x,y,txt,c){if(REC)EV.push(['f',Math.round(x),Math.round(y),txt,c]);G.fts.push({x,y,txt,c,age:0})}
