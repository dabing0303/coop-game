/* ========== 每款共用的畫面流程 ========== */
/* 開場：關掉待機室，打開遊戲介面 */
function viewStart(){resize();for(const id of['menu','end','menuGear','setM','ff','spec','touch'])$(id).style.display='none';
  document.querySelectorAll('.hud').forEach(e=>e.style.display='block');$('hudR').style.display='flex';document.body.classList.toggle('bigmap',miniK()>1.05);$('hudL').style.display='flex';closeKeys();closeConf();setNearby(NEARBY);for(const k in pressed)pressed[k]=0;$('ban').classList.remove('on');finOff();$('log').innerHTML='';if(!isTouch)document.body.classList.add('aim')}
/* ---------- 終結鏡頭：比賽結束先拉近最後倒下（或逃出去）的人，約 2 秒後才進結算 ----------
   房主呼叫 finale(GAME.finale())，內容跟著 end 傳給朋友。f：title 大字、sub 小字、c 顏色、win 好結局（光芒）、mid 差一點（大門關上）、都沒有就是擊敗（斬擊）、x,y 鏡頭位置。
   G.fall 是最後一個倒下或逃出去的人，各遊戲在事情發生的當下用 fell(人) 記住 */
const FIN={len:2.3,skip:.9};
/* 自己的結果跟隊伍不一樣時多說一句（每個人看到的不同） */
const escMe=need=>{const P=G.player,win=G.escaped>=need;return P.kind!=='h'||G.watch?'':P.state==='escaped'?win?'':'你逃出去了，但同伴不夠':win?'你沒能出去，但隊伍贏了':''};
const fell=u=>{G.fall={x:u.x,y:u.y,n:u.name}};
function finale(){const f={x:G.player.x,y:G.player.y,...G.fall,...GAME.finale()};f.x=R1(f.x);f.y=R1(f.y);if(!G.solo){G.snapT=0;netAll(snapMsg(true));netAll({t:'end',f})}playFin(f)}
function playFin(f){const g0=G,q=REC;G.running=false;G.fin={...f,me:GAME.finMe&&GAME.finMe()||'',t0:performance.now(),sx:G.player.x,sy:G.player.y,hit:false};document.body.classList.add('fin');document.body.classList.remove('aim');REC=false;
  if(f.win){sfx(null,0,440,880,.5,.09,'triangle');setTimeout(()=>{if(G===g0)sfx(null,0,660,1320,.7,.08,'triangle')},260)}else if(f.mid){sfx(null,0,150,45,.5,.16,'square');setTimeout(()=>{if(G===g0)sfx(null,0,90,28,.7,.2,'square')},330)}else{sfx(null,0,900,60,.35,.16,'sawtooth');sfx(null,0,120,30,.9,.16,'square')}REC=q;
  G.finT=setTimeout(()=>finEnd(g0),FIN.len*1000)}
function finEnd(g0=G){if(!G||G!==g0||!G.fin)return;clearTimeout(G.finT);G.fin=null;finOff();showEnd();if(G.watch)$('endS').textContent='你這場是觀戰，下一場就能一起玩。'}
const finOff=()=>document.body.classList.remove('fin'),finAge=()=>(performance.now()-G.fin.t0)/1000,ease=k=>1-(1-clamp(k,0,1))**3;
/* 看夠了可以點一下跳過（剛結束的那一瞬間不算，免得還在開槍就跳掉） */
for(const e of['mousedown','keydown'])addEventListener(e,()=>{if(G&&G.fin&&finAge()>FIN.skip)finEnd()},true);
function finCam(){const f=G.fin,k=ease(finAge()/.45);return{...G.player,hide:-1,pid:null,x:f.sx+(f.x-f.sx)*k,y:f.sy+(f.y-f.sy)*k}}
/* 蓋在畫好的畫面上：放大、震動、閃光、斬擊或光芒、大字 */
function drawFin(){const f=G.fin,t=finAge(),w=cv.width,h=cv.height,D=DPR,col=f.c,z=1+.55*ease(t/.6)+t*.03,sh=f.win?0:f.mid?Math.max(0,1-Math.abs(t-.42)/.22)*10*D:Math.max(0,1-t/.55)**2*16*D,jx=(Math.random()-.5)*sh,jy=(Math.random()-.5)*sh;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.drawImage(cv,(w-w/z)/2,(h-h/z)/2,w/z,h/z,jx,jy,w,h);
  if(!f.hit){f.hit=true;const q=REC,r=G.rendering;REC=false;G.rendering=true;if(f.win){fxRing(f.x,f.y,150,col,1.4,5);fxP(f.x,f.y,{n:70,c:col,sp:150,up:120,life:2,sz:3.2,drag:1});fxP(f.x,f.y,{n:30,c:'#fff',sp:90,up:160,life:1.8,sz:2,drag:1})}else if(f.mid){fxRing(f.x,f.y,120,col,1.1,4);fxP(f.x,f.y,{n:36,c:col,sp:90,life:1.6,sz:2.6})}else{fxRing(f.x,f.y,110,'#fff',.45,6);fxRing(f.x,f.y,180,col,.9,4);fxP(f.x,f.y,{n:60,c:col,sp:340,life:1.1,sz:3.4,g:160});fxP(f.x,f.y,{n:26,c:'#fff',sh:'line',sp:520,life:.5,sz:2.4});fxP(f.x,f.y,{n:24,c:'#1a1016',sh:'smoke',add:false,sp:90,life:1.8,sz:8,grow:14})}REC=q;G.rendering=r}
  const cx=w/2,cy=h/2,R=Math.hypot(w,h)/2;
  /* 暗下來，只留中間 */
  const v=ctx.createRadialGradient(cx,cy,h*.16,cx,cy,R);v.addColorStop(0,'rgba(5,2,8,0)');v.addColorStop(1,`rgba(5,2,8,${.92*ease(t/.4)})`);ctx.fillStyle=v;ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';ctx.translate(cx,cy);
  if(f.win){ctx.rotate(t*.25);ctx.fillStyle=col;for(let i=0;i<14;i++){ctx.rotate(Math.PI/7);ctx.globalAlpha=(i&1?.05:.1)*ease(t/.5)*clamp((FIN.len-t)/.4,0,1);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(R,-R*.1);ctx.lineTo(R,R*.1);ctx.fill()}}
  else if(!f.mid){/* 往中心收的速度線 */
    const a=Math.max(0,1-t/.7);if(a>0)for(let i=0;i<46;i++){const q=i*2.399,r0=R*(.42+(i*37%19)/60+t*.5),L=R*.5;ctx.globalAlpha=a*.5;ctx.strokeStyle=i%3?'#fff':col;ctx.lineWidth=(1+i%3)*D;ctx.beginPath();ctx.moveTo(Math.cos(q)*r0,Math.sin(q)*r0);ctx.lineTo(Math.cos(q)*(r0+L),Math.sin(q)*(r0+L));ctx.stroke()}
    /* 兩道斬擊 */
    for(const[q,at]of[[-.62,.04],[.5,.2]]){const k=(t-at)/.16,o=1-(t-at-.16)/.45;if(k<=0||o<=0)continue;const p=ease(k),l=R*1.25,wd=26*D*Math.min(1,o);ctx.save();ctx.rotate(q);ctx.globalAlpha=Math.min(1,o);for(const[c,m]of[[col,1],['#fff',.42]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-l,0);ctx.lineTo(-l+l*p,-wd*m);ctx.lineTo(-l+2*l*p,0);ctx.lineTo(-l+l*p,wd*m);ctx.closePath();ctx.fill()}ctx.restore()}}
  ctx.setTransform(1,0,0,1,0,0);
  /* 差一點：兩扇門從左右關上，留一道縫 */
  if(f.mid){const k=clamp((t-.12)/.3,0,1)**2,p=(w*.5-h*.27)*k,E=9*D;ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;for(const s of[0,1]){ctx.save();if(s){ctx.translate(w,0);ctx.scale(-1,1)}ctx.fillStyle='#1b151f';ctx.fillRect(0,0,p,h);ctx.fillStyle='#2a2230';for(let i=p-70*D;i>-70*D;i-=70*D)ctx.fillRect(i,0,58*D,h);ctx.fillStyle='rgba(0,0,0,.35)';for(const q of[.2,.5,.8])ctx.fillRect(0,h*q-14*D,p,28*D);ctx.fillStyle='#4a3f52';ctx.fillRect(p-E,0,E,h);ctx.fillStyle=col;ctx.globalAlpha=.8;ctx.fillRect(p-2*D,0,2*D,h);ctx.restore()}}
  const fl=f.mid?0:f.win?.35*Math.max(0,1-t/.5):.75*Math.max(0,1-t/.16);if(fl>0){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=fl;ctx.fillStyle=f.win?col:'#fff';ctx.fillRect(0,0,w,h)}
  /* 上下黑邊和大字 */
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;const bar=h*.13*ease(t/.35);ctx.fillStyle='#050308';ctx.fillRect(0,0,w,bar);ctx.fillRect(0,h-bar,w,bar);
  const tk=(t-.32)/.2;if(tk>0){const S=1+2.2*(1-ease(tk)),y=h*.77;ctx.globalAlpha=Math.min(1,tk*1.6);ctx.textAlign='center';ctx.textBaseline='middle';ctx.save();ctx.translate(cx,y);ctx.scale(S,S);const fs=Math.min(92*D,w*.13);ctx.font=`900 ${fs}px "Noto Sans TC",sans-serif`;ctx.lineJoin='round';ctx.lineWidth=fs*.16;ctx.strokeStyle='#0a0509';ctx.strokeText(f.title,0,0);ctx.fillStyle=col;ctx.fillText(f.title,0,0);ctx.restore();
    const sb=[f.sub,f.me].filter(Boolean).join('　・　');if(sb&&t>.62){ctx.globalAlpha=ease((t-.62)/.3);ctx.font=`700 ${22*D}px "Noto Sans TC",sans-serif`;ctx.fillStyle='#f2ecf8';ctx.fillText(sb,cx,h-bar*.5)}}
  ctx.restore()}
/* 結算畫面下面的按鈕 */
function endButtons(){$('again').style.display=HOST&&PL.length<2?'':'none';$('toMenu').style.display=HOST?'':'none';$('toMenu').textContent=PL.length>1?'回待機室，準備下一場':'回待機室';$('toMenu').classList.toggle('go',PL.length>1);$('endWait').style.display=$('endLeave').style.display=HOST?'none':''}
/* 鏡頭跟著誰：平常是自己，觀戰時從 specList() 裡選 */
function camTarget(){if(G.fin)return finCam();if(!G.spectate)return G.player;const l=specList();if(!l.length)return G.player;let i=l.indexOf(G.spec);if(i<0){i=!G.spec?0:Math.min(G.specI||0,l.length-1);G.spec=l[i]}G.specI=i;return G.spec}
/* 只畫看得到的那一塊地圖 */
function drawMap(ox,oy,s){const x0=Math.max(0,Math.floor(-ox/s)-2),y0=Math.max(0,Math.floor(-oy/s)-2),x1=Math.min(W*T,Math.ceil((cv.width-ox)/s)+2),y1=Math.min(H*T,Math.ceil((cv.height-oy)/s)+2);if(x1>x0&&y1>y0)ctx.drawImage(mapCv,x0*MS,y0*MS,(x1-x0)*MS,(y1-y0)*MS,x0,y0,x1-x0,y1-y0);drawTrain(ctx)}
/* 飄起來的數字 */
function drawFts(inView){ctx.textAlign='center';ctx.font='900 14px "Noto Sans TC",sans-serif';for(const f of G.fts)if(inView(f.x,f.y,20)){ctx.globalAlpha=1-f.age/1.2;ctx.fillStyle='#000';ctx.fillText(f.txt,f.x+1,f.y-f.age*24+1);ctx.fillStyle=f.c;ctx.fillText(f.txt,f.x,f.y-f.age*24)}}
function drawTracers(inView){for(const b of G.tr){if(!inView((b.x+b.x2)/2,(b.y+b.y2)/2,90)&&!inView(b.x2,b.y2,10))continue;const k=b.age/.12;ctx.save();ctx.globalAlpha=1-k;ctx.globalCompositeOperation='lighter';ctx.strokeStyle=b.c;ctx.lineWidth=2.4*(1-k)+.6;ctx.beginPath();ctx.moveTo(b.x+(b.x2-b.x)*k*.7,b.y+(b.y2-b.y)*k*.7);ctx.lineTo(b.x2,b.y2);ctx.stroke();ctx.restore()}}
/* 畫面四周染色（受傷、快死了…）：c 是 'r,g,b' */
function vig(c,a){const cw=cv.width,ch=cv.height,v=ctx.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.32,cw/2,ch/2,Math.max(cw,ch)*.7);v.addColorStop(0,`rgba(${c},0)`);v.addColorStop(1,`rgba(${c},${a})`);ctx.fillStyle=v;ctx.fillRect(0,0,cw,ch)}
/* 準心：gap 中間空多大、len 線多長 */
function crosshair(c,gap,len){const X=mouse.x*DPR,Y=mouse.y*DPR,k=DPR;ctx.strokeStyle=c;ctx.lineWidth=2*k;ctx.globalAlpha=.85;ctx.beginPath();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(X+a*gap*k,Y+b*gap*k);ctx.lineTo(X+a*(gap+len)*k,Y+b*(gap+len)*k)}ctx.stroke();ctx.globalAlpha=1}
/* 揮爪的刀光，和自己看得到的攻擊範圍（畫在角色的座標上） */
function drawClaw(u,me,al,c,w){const a=u.ai||!me?u.face:u.aim??u.face,R=u.r+GAME.claw.reach(u);
  if(me&&!u.ai&&!(u.sw>0)){ctx.save();ctx.globalAlpha=.3;ctx.strokeStyle=c;ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(0,0,R+6,a-.8,a+.8);ctx.stroke();ctx.restore()}
  if(u.sw>0){const k=1-u.sw/.2;ctx.save();ctx.globalAlpha=al*(1-k)*.9;ctx.lineCap='round';ctx.strokeStyle=c;for(const q of[.62,.8,.98]){ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,-2,(R+8)*q,a-.95+k*.5,a-.95+Math.min(1.9,k*2.6+.5));ctx.stroke()}ctx.restore()}}
/* ---------- 小地圖（每款共用） ----------
   地圖比 6×6 間大多少倍。面板寬度固定，所以圖示要乘上這個倍數，大地圖上看起來才會一樣大 */
const miniK=()=>Math.max(1,W/(6*(RW+1)+1));
const miniF=()=>miniK()*MMI[MM.icon],MDIM='rgba(10,7,14,.42)';
/* 底圖：大地圖顏色多，壓暗一點讓標記跳出來 */
function miniBack(m,sc){m.imageSmoothingEnabled=false;m.drawImage(miniBase,0,0,W*sc,H*sc);if(MM.back==='dim'||MM.back==='auto'&&miniK()>1.05){m.fillStyle=MDIM;m.fillRect(0,0,W*sc,H*sc)}miniTrain(m,sc)}
/* 自己：大箭頭，外面加光圈或十字線（看設定），一眼就找得到。f 是圖示倍數 */
function miniMe(m,e,sc,f,t,w=W*sc,h=H*sc){const x=e.x/T*sc,y=e.y/T*sc,a=e.face||0,c=Math.cos(a),s=Math.sin(a),k=f*1.3,q=t%1.4/1.4;
  if(MM.me==='cross')for(const[c2,lw]of[['rgba(10,6,14,.7)',4.4],['rgba(127,236,255,.85)',2]]){m.beginPath();for(const[a,b,p,r]of[[0,y,x-17*f,y],[x+17*f,y,w,y],[x,0,x,y-17*f],[x,y+17*f,x,h]]){m.moveTo(a,b);m.lineTo(p,r)}m.strokeStyle=c2;m.lineWidth=lw*f;m.stroke()}
  if(MM.me==='ring')for(const[r,al,w]of[[15,.95,2.6],[15+q*17,.8*(1-q),2.6]]){m.beginPath();m.arc(x,y,r*f,0,7);m.strokeStyle=`rgba(10,6,14,${al*.8})`;m.lineWidth=(w+2.4)*f;m.stroke();m.strokeStyle=`rgba(127,236,255,${al})`;m.lineWidth=w*f;m.stroke()}
  poly(m,[[13,0],[-8,-9],[-4,0],[-8,9]].flatMap(([u,w])=>[x+(u*c-w*s)*k,y+(u*s+w*c)*k]),'#fff','#0d0814',2.8*f)}
