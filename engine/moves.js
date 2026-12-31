/* ========== 兩款共用的招式：鎖鏈鉤、蛛網、毒菇、召喚 ==========
   在 game.json 的 use 寫 "moves" 就會打包進來。這裡只管「怎麼飛、怎麼碰到、怎麼畫」，碰到之後扣什麼由各遊戲的 hit 決定。
   遊戲要在 G 準備 hooks:[]、traps:[]、mush:[]；owner 是放的人 */
const HOOK_R=6,HOOK={sp:580,r:7},WEB={max:3,evo:5,slow:4,root:1,see:3,gap:1.6,arm:.6,r:15};
Object.assign(IC,{web:'M11 1h2v22h-2zM1 11h22v2H1zM4.200 2.800l17 17-1.400 1.400-17-17zM19.800 2.800l1.400 1.400-17 17-1.400-1.400zM12 6l6 6-6 6-6-6zM12 8.500L8.500 12l3.500 3.500 3.500-3.500z'});
function throwHook(g,a,R=HOOK_R,sp=HOOK.sp,more){G.hooks.push({x:g.x,y:g.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,sp,R,d:0,owner:g,...more});snd('chain',g,10,1)}
/* 鉤子往前飛，撞牆或到底就收回。touch(鉤子,人) 有沒有碰到、hit(鉤子,人) 碰到之後 */
function hookStep(dt,prey,touch,hit){for(const k of G.hooks){const n=Math.max(1,Math.ceil(k.sp*dt/6));for(let i=0;i<n&&!k.done;i++){k.x+=k.vx*dt/n;k.y+=k.vy*dt/n;k.d+=k.sp*dt/n;
      if(k.d>k.R*T||opaque(tile(k.x),tile(k.y))){k.done=true;break}
      for(const h of prey())if(touch(k,h)){k.done=true;hit(k,h);break}}}
  G.hooks=G.hooks.filter(k=>!k.done)}
/* 把人拉到鉤子主人身邊，路上有牆就停 */
function reel(h,g){const a=Math.atan2(g.y-h.y,g.x-h.x);for(let j=0;j<90;j++){if(dist(h,g)<h.r+g.r+3)break;const x=h.x+Math.cos(a)*4,y=h.y+Math.sin(a)*4;if(collideW(x,y,h.r))break;h.x=x;h.y=y}
  h.path=[];h.think=0;ft(h.x,h.y-30,'被鉤住！','#ff8c5a');fxP(h.x,h.y,{n:16,c:'#ff8c5a',sh:'line',sp:240,life:.4,sz:2});shakeFor(.6,h);snd('chain',h,12,1)}
/* 在腳下放一張網，超過 max 張就拆掉自己最舊的 */
const webNear=(g,d=WEB.gap)=>G.traps.some(w=>Math.hypot(w.x-g.x,w.y-g.y)<d*T);
function layWeb(g,max){if(webNear(g)){if(!g.ai)ft(g.x,g.y-34,'離另一張網太近','#aaa');return false}
  const mine=G.traps.filter(w=>w.owner===g);if(mine.length>=max)G.traps.splice(G.traps.indexOf(mine[0]),1);G.traps.push({x:g.x,y:g.y,age:0,owner:g});G.trapN=(G.trapN||0)+1;sfx(g,3,260,140,.2,.05,'triangle');return true}
/* 踩到就用掉那張網。can(人) 踩不踩得到、hit(網,人) 踩到之後 */
function webTouch(dt,prey,can,hit){for(const w of G.traps){w.age+=dt;if(w.age<WEB.arm)continue;for(const h of prey())if(can(h)&&Math.hypot(h.x-w.x,h.y-w.y)<WEB.r){w.hit=true;G.trapHit=(G.trapHit||0)+1;ft(h.x,h.y-30,'踩到蛛網！','#ff9ab0');fxP(h.x,h.y,{n:14,c:'#f0ebfa',sh:'line',sp:120,life:.5,sz:1.6});sfx(h,6,420,160,.2,.06,'square');hit(w,h);break}}
  G.traps=G.traps.filter(w=>!w.hit)}
const seesWeb=(h,w)=>dist(h,w)<WEB.see*T&&los(h.x,h.y,w.x,w.y);
/* 電腦挑放網的位置：門口或任務旁，附近還沒有網 */
const webSpot=g=>{return(doorAt(g)||G.tasks.some(t=>!t.done&&dist(t,g)<3*T))&&!webNear(g,3)};
/* 快照：owner 用 id(人) 變成編號 */
const hookPack=id=>G.hooks.map(k=>[R1(k.x),R1(k.y),id(k.owner)]),webPack=id=>G.traps.map(w=>[R1(w.x),R1(w.y),F2(Math.min(9,w.age)),id(w.owner)]);
const hookRead=(L,who)=>(L||[]).map(([x,y,g])=>({x,y,owner:who(g)})),webRead=(L,who)=>(L||[]).map(([x,y,age,g])=>({x,y,age,owner:who(g)}));
function webArt(m,r){m.save();m.scale(1,.85);m.lineWidth=1.3;for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;m.beginPath();m.moveTo(0,0);m.lineTo(Math.cos(a)*r,Math.sin(a)*r);m.stroke()}for(const q of[.3,.58,.85]){m.beginPath();for(let i=0;i<=8;i++){const a=i*Math.PI/4+.2;m[i?'lineTo':'moveTo'](Math.cos(a)*r*q,Math.sin(a)*r*q)}m.stroke()}m.restore()}
/* foe：看的人是不是會踩到的那一方（比較淡，而且走近才看得到） */
function drawWebs(viewer,foe,onScr){for(const w of G.traps){if(!onScr(w.x,w.y,30)||foe&&!seesWeb(viewer,w))continue;const k=Math.min(1,w.age/WEB.arm);ctx.save();ctx.translate(w.x,w.y);ctx.globalAlpha=(foe?.6:.85)*k;ctx.strokeStyle='#f0ebfa';webArt(ctx,17*k);ctx.restore()}}
function drawHooks(show){for(const k of G.hooks){const g=k.owner;if(!g||!show(k,g))continue;ctx.strokeStyle='#b8b0a8';ctx.lineWidth=2.5;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(k.x,k.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#e8e0d8';ctx.beginPath();ctx.arc(k.x,k.y,5,0,7);ctx.fill()}}
/* ---------- 毒菇：種在瞄準的地方，長好才有毒；中毒每秒扣 1 滴，再中毒只重新計時、不會疊加 ---------- */
const MUSH={far:4.5,n:3,max:9,grow:.7,life:45,r:15,pois:4,bite:3};
Object.assign(IC,{rise:'M4 21h16v2H4zM7 19v-7l-3-3 1.5-1.5L9 11V6l3-4 3 4v5l3.5-3.5L20 9l-3 3v7h-3v-4h-4v4z',mush:'M12 2c6 0 10 4 10 9 0 1.500-1 2-2 2H4c-1 0-2-.500-2-2 0-5 4-9 10-9zM8 6a2 2 0 1 0 .010 0zM15 5.500a2 2 0 1 0 .010 0zM9 14h6l1 8H8z',});
function plantMush(z,by,n=MUSH.n,max=MUSH.max){const a=z.aim??z.face,d=Math.max(20,Math.min(z.aimD||9e9,cast(z.x,z.y,a,MUSH.far*T,opaque,new Set())-14)),x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;
  for(let i=0;i<n;i++){const q=a+Math.PI/2+i*Math.PI*2/n,r=[24,-24,14,-14,0].find(r=>!collideW(x+Math.cos(q)*r,y+Math.sin(q)*r,7)&&!G.mush.some(m=>m.age===0&&Math.hypot(m.x-x-Math.cos(q)*r,m.y-y-Math.sin(q)*r)<16))??null;if(r===null)continue;const mx=x+Math.cos(q)*r,my=y+Math.sin(q)*r;G.mush.push({x:mx,y:my,age:0,by});fxP(mx,my,{n:6,c:'#c58bff',sp:50,up:40,life:.6,sz:2.2})}
  if(G.mush.length>max)G.mush.splice(0,G.mush.length-max);fxP(z.x,z.y-6,{n:10,c:'#d9b8ff',sh:'smoke',add:false,a,spread:.4,sp:260,life:.4,sz:3,grow:6});sfx(z,12,420,160,.3,.06,'triangle')}
/* 重新中毒只延長時間，不打亂每秒扣血的節奏，不然連續中毒會一直不發作 */
const envenom=(h,t)=>{h.pois=Math.max(h.pois||0,h.pois>0?t-Math.ceil(h.pois)+h.pois:t)};
/* can(人) 踩不踩得到、hit(菇,人) 踩到之後（秒數由遊戲給）、hurt(人) 每秒一次 */
function mushStep(dt,prey,can,hit,hurt){for(const m of G.mush)m.age+=dt;
  for(const h of prey()){if(h.state!=='alive')continue;
    if(can(h))for(const m of G.mush)if(m.age>MUSH.grow&&!m.gone&&Math.hypot(m.x-h.x,m.y-h.y)<MUSH.r){m.gone=true;const first=!(h.pois>0);G.mushHit=(G.mushHit||0)+1;hit(m,h);fxP(m.x,m.y-4,{n:16,c:'#c58bff',sh:'smoke',add:false,sp:60,life:.9,sz:4,grow:9});ft(h.x,h.y-40,'中毒！','#b6ff3a');sfx(h,7,300,110,.25,.06,'triangle');if(first)addLog('你踩到毒菇：每秒扣 1 滴血，用急救包可以解毒','#b6ff3a',1,h)}
    if(h.pois>0){const a=Math.ceil(h.pois-1e-6);h.pois=Math.max(0,h.pois-dt);if(Math.ceil(h.pois-1e-6)<a){ft(h.x,h.y-28,'-1','#b6ff3a');fxP(h.x,h.y-6,{n:6,c:'#b6ff3a',sp:50,up:40,life:.6,sz:2.4});if(!h.ai)shakeFor(.2,h);hurt(h)}}}
  G.mush=G.mush.filter(m=>!m.gone&&m.age<MUSH.life)}
/* 電腦種毒菇：瞄準他要跑過去的地方；沒看到人就種在門口或任務旁 */
function mushAhead(z,h){const v=h.dir||{x:0,y:0},l=Math.hypot(v.x,v.y)||1,x=h.x+v.x/l*1.9*T,y=h.y+v.y/l*1.9*T;z.aim=Math.atan2(y-z.y,x-z.x);z.aimD=Math.hypot(x-z.x,y-z.y)}
const doorAt=z=>{const x=tile(z.x),y=tile(z.y);return opaque(x-1,y)&&opaque(x+1,y)||opaque(x,y-1)&&opaque(x,y+1)};
const mushSpot=z=>(doorAt(z)||G.tasks.some(t=>!t.done&&dist(t,z)<2.5*T))&&!G.mush.some(m=>dist(m,z)<4*T);
const mushPack=()=>G.mush.map(g=>[R1(g.x),R1(g.y),F2(Math.min(9,g.age))]),mushRead=L=>(L||[]).map(([x,y,age])=>({x,y,age}));
/* 毒菇：冒出來之前很小一朵，長好才會有毒 */
function drawMush(g,t){const k=Math.min(1,g.age/MUSH.grow),O='#130c14',s=(.35+.65*k)*(1+Math.sin(t*3+g.x)*.03);ctx.save();ctx.translate(g.x,g.y);poly(ctx,[-9,6,-5,3,5,3,9,6,5,9,-5,9],'rgba(0,0,0,.4)');if(k>=1){const q=ctx.createRadialGradient(0,0,2,0,0,20);q.addColorStop(0,'rgba(190,120,255,.28)');q.addColorStop(1,'rgba(190,120,255,0)');ctx.fillStyle=q;ctx.fillRect(-20,-20,40,40)}ctx.scale(s,s);
  poly(ctx,[-3,-3,3,-3,4,6,-4,6],'#e9e0cc',O,1.2);poly(ctx,[1,-3,3,-3,4,6,1,6],'#bfb298');poly(ctx,[-10,-2,-8,-8,-3,-12,3,-12,8,-8,10,-2,5,0,-5,0],'#8a3fc0',O,1.4);poly(ctx,[3,-12,8,-8,10,-2,5,0,4,-6],'#64298f');for(const[x,y,w]of[[-6,-6,3],[-1,-10,3],[1,-5,3.5],[6,-5,2.4]])rc(ctx,'#c9ff5a',x,y,w,w*.8);ctx.restore();if(k>=1&&Math.random()<.02)fxP(g.x,g.y-8,{c:'#d9b8ff',up:18,sp:8,life:1,sz:1.8})}
/* ---------- 召喚：從身邊的地下爬出來。這裡只挑位置和畫土堆，爬出來的是什麼由各遊戲決定 ---------- */
function digSpot(k,used){const f=k.aim??k.face;for(const r of[42,30,20])for(let i=0;i<16;i++){const a=f+(i%2?1:-1)*(.9+(i>>1)*.3),x=k.x+Math.cos(a)*r,y=k.y+Math.sin(a)*r;if(!collideW(x,y,11)&&clearLine(k.x,k.y,x,y,8)&&!used.some(o=>Math.hypot(o.x-x,o.y-y)<24))return[x,y]}return[k.x,k.y]}
const dirtPuff=u=>fxP(u.x,u.y+4,{n:18,c:'#6a5a4a',sh:'smoke',add:false,sp:60,life:.8,sz:4,grow:8});
/* 召喚的東西正要爬出來（t 剩幾秒、rise 總共幾秒、skin 手的顏色）：地上一堆土，手先伸出來 */
function drawRise(u,t,rise,skin='#93ad68'){const k=1-u.t/rise,O='#130c14';ctx.save();ctx.translate(u.x+Math.sin(t*36)*1.2,u.y+6);poly(ctx,[-15,3,-11,-3,-4,-5,4,-6,11,-3,15,3,9,7,-8,7],'#4a3a2e',O,1.4);poly(ctx,[-9,1,-5,-3,3,-3,8,1,2,4,-5,4],'#241a16');
  for(const s of[-1,1]){const h=16*Math.min(1,k*1.4);ctx.strokeStyle=O;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(s*4,1);ctx.lineTo(s*6,1-h);ctx.stroke();ctx.strokeStyle=skin;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s*4,1);ctx.lineTo(s*6,1-h);ctx.stroke();for(const j of[-2,0,2])rc(ctx,'#e8e0c4',s*6+j-.6,-1-h,1.3,2)}
  poly(ctx,[-12,4,-6,0,0,3,6,0,12,4,7,8,-7,8],'#5e4a3a',O,1);ctx.restore()}
