const SAB_MAX=.5;      // 任務進度最多能被扣多少（drawTask 用來畫紅條）
/* ---------- 人類技能 ---------- */
const taskR=t=>t.big?40:26;
function nearTask(h){let b=null,bd=1e9;for(const t of G.tasks){if(t.done)continue;const d=dist(h,t);if(d<taskR(t)&&d<bd){bd=d;b=t}}return b}
function showExits(){for(const e of G.exits){const q=REC;REC=false;fxRing(e.x,e.y,80,'#5dff9a',1.2,5);fxP(e.x,e.y,{n:30,c:'#b8ffcf',sp:160,up:80,life:1.4,sz:3});REC=q}
  const n=miniBase.getContext('2d');
  gridVer++;for(const e of G.exits){grid[e.ty][e.tx]=3;paintTile(mapCv.getContext('2d'),e.tx,e.ty);n.fillStyle='#4a4058';n.fillRect(e.tx,e.ty,1,1)}
  G.exitOpen=true}
const nearExit=e=>G.exits.reduce((a,x)=>dist(e,x)<dist(e,a)?x:a,G.exits[0]);
/* ---------- 任務物件：看外型就知道要做什麼；上面飄著琥珀色標記 ---------- */
const nc=(m,x,y)=>{rc(m,'#e8dcc0',x-1,y-5,3,6);poly(m,[x+.5,y-11,x+2.500,y-7,x+.5,y-5,x-1.500,y-7],'#ffc860')};
const TOBJ={
  修理保險絲(m){box(m,6,3,20,26,'#6b7076','#565b61',22);rc(m,'#23262a',9,9,14,16);for(const y of[11,16,21]){rc(m,'#d8b05c',11,y,3,2.500);rc(m,y===16?'#ff5a3c':'#7dffb4',17,y,4,2.500)}poly(m,[23,3,27,0,29,8,26,9],'#c8a040')},
  尋找鑰匙碎片(m){poly(m,[4,18,14,14,28,18,26,27,10,29],'#3a2c30');poly(m,[6,8,13,6,16,11,13,16,7,15],'#e0b850','#4a3410');poly(m,[9,9.500,12,9,13,11.500,10,13],'#3a2c30');poly(m,[15,14,18,13,22,19,19,21],'#e0b850','#4a3410');poly(m,[20,23,26,20,28,24,25,24,25,27,22,27],'#e0b850','#4a3410')},
  破解密碼鎖(m){box(m,6,3,20,26,'#7c818c','#5a5f6a',20);rc(m,'#101c18',9,10,14,5);rc(m,'#59ff9c',11,11.500,2,2);rc(m,'#59ff9c',15,11.500,2,2);rc(m,'#ff5a5a',19,11.500,2,2);for(let j=0;j<3;j++)for(let i=0;i<3;i++)rc(m,'#d5d9e0',10+i*4.500,17+j*3.500,3,2.300)},
  啟動發電機(m){box(m,2,8,28,20,'#a8452e','#7d3020',11);poly(m,[6,10,14,10,14,15,6,15],'#2a2424');rc(m,'#d8b05c',18,10,8,2);rc(m,'#2a2424',5,20,9,6);for(const x of[6,9,12])rc(m,'#8a8488',x,20,1.200,6);poly(m,[21,18,25,18,27,21,25,25,21,25,19,21],'#c9ccd2','#1d1717');rc(m,'#55585f',23,1,3,8)},
  點燃蠟燭陣(m){poly(m,[16,3,29,12,24,28,8,28,3,12],null,'#c23a4c',1.500);poly(m,[16,5,23,27,4,13,28,13,9,27],null,'#c23a4c',1);for(const[a,b]of[[16,9],[27,17],[22,30],[8,30],[4,17]])nc(m,a,b)},
  拼湊日記(m){poly(m,[3,9,15,7,16,24,4,27],'#ded0ac','#3a2818');poly(m,[16,7,29,9,28,27,16,24],'#cfc09a','#3a2818');for(const y of[11,14,17,20]){rc(m,'#7d6a4c',6,y,7,1);rc(m,'#7d6a4c',19,y,7,1)}poly(m,[22,2,29,4,27,9,21,7],'#ece0c0','#3a2818')},
  調整收音機(m){box(m,2,8,28,20,'#8a5a36','#65401f',15);rc(m,'#2a1a10',5,16,10,9);for(const y of[17.500,20,22.500])rc(m,'#a8804c',5,y,10,1);rc(m,'#ffd98a',18,15,9,4);rc(m,'#c22',22,15,1,4);poly(m,[19,22,22,22,22,25,19,25],'#e0c890');poly(m,[24,22,27,22,27,25,24,25],'#e0c890');m.strokeStyle='#b8bcc4';m.lineWidth=1.200;m.beginPath();m.moveTo(24,8);m.lineTo(29,0);m.stroke()},
  解開符咒(m){for(const[a,b,r]of[[9,6,-.15],[17,3,.1]]){m.save();m.translate(a,b);m.rotate(r);poly(m,[0,0,9,0,9,24,0,24],'#e8c860','#5a3a10');rc(m,'#b8222e',4,3,1.500,18);rc(m,'#b8222e',2,6,6,1.500);rc(m,'#b8222e',2,12,6,1.500);poly(m,[2,16,7,16,4.500,21],'#b8222e');m.restore()}},
  修好電話(m){box(m,5,14,22,14,'#2c2a34','#1d1b24',5);poly(m,[2,8,8,6,24,6,30,8,30,13,25,13,23,10,9,10,7,13,2,13],'#3c3946','#0c0a10');poly(m,[13,14,19,14,22,17,19,21,13,21,10,17],'#d8c89a','#0c0a10');poly(m,[15,16,17,16,18,17.500,17,19,15,19,14,17.500],'#2c2a34')},
  找回人偶(m){poly(m,[11,14,21,14,25,28,7,28],'#a83a56','#1c0c12');poly(m,[11,3,21,3,23,7,21,13,11,13,9,7],'#ecd8c0','#1c0c12');poly(m,[9,8,9,3,13,1,20,1,23,4,23,9,20,5,12,5],'#4a2c1c');rc(m,'#17101a',12.500,7,2.500,2.500);m.strokeStyle='#17101a';m.lineWidth=1;m.beginPath();m.moveTo(17.500,7);m.lineTo(20,9.500);m.moveTo(20,7);m.lineTo(17.500,9.500);m.stroke();rc(m,'#ecd8c0',5,16,4,3);rc(m,'#ecd8c0',23,16,4,3)},
  修復鏡子(m){poly(m,[10,0,22,0,27,6,27,22,22,28,10,28,5,22,5,6],'#b8924c','#2a1c08');poly(m,[11,3,21,3,24,7,24,21,21,25,11,25,8,21,8,7],'#8fb0c0');poly(m,[11,3,17,3,8,16,8,7],'rgba(255,255,255,.4)');m.strokeStyle='#14202a';m.lineWidth=1;m.beginPath();m.moveTo(19,3);m.lineTo(15,12);m.lineTo(23,16);m.moveTo(15,12);m.lineTo(9,19);m.moveTo(15,12);m.lineTo(17,25);m.stroke()},
  打開保險箱(m){box(m,3,3,26,26,'#5c6470','#454c57',22);rc(m,'#353b45',6,10,20,16);poly(m,[13,13,19,13,22,17.500,19,22,13,22,10,17.500],'#b9bfc8','#14171c');rc(m,'#353b45',15.300,13,1.400,9);rc(m,'#353b45',11,17,10,1.400);rc(m,'#d8b05c',23,15,2,6)},
  點亮油燈(m){poly(m,[10,26,22,26,24,30,8,30],'#a07a34','#2a1c08');poly(m,[11,9,21,9,24,16,21,26,11,26,8,16],'rgba(255,214,130,.55)','#5a4420');poly(m,[16,12,19,18,17,23,15,23,13,18],'#ffcf60');poly(m,[11,5,21,5,22,9,10,9],'#a07a34','#2a1c08');m.strokeStyle='#a07a34';m.lineWidth=1.500;m.strokeRect(12,0,8,5)},
  調準時鐘(m){poly(m,[10,2,22,2,30,10,30,22,22,30,10,30,2,22,2,10],'#7d5230','#1c1008',1.500);poly(m,[11,5,21,5,27,11,27,21,21,27,11,27,5,21,5,11],'#eadfbe');for(const[a,b]of[[15,6],[24,15],[15,24],[6,15]])rc(m,'#2a1a10',a,b,2,2);m.strokeStyle='#2a1a10';m.lineWidth=2;m.beginPath();m.moveTo(16,9);m.lineTo(16,16);m.lineTo(22,19);m.stroke()},
  封印棺木(m){FUR.coffin(m);m.strokeStyle='#a8adb8';m.lineWidth=2;m.beginPath();m.moveTo(4,8);m.lineTo(27,24);m.moveTo(28,8);m.lineTo(6,24);m.stroke();rc(m,'#e8c860',12,13,8,9);rc(m,'#b8222e',15.300,14,1.500,7)},
  畫出結界(m){m.globalAlpha=.9;poly(m,[10,3,22,3,30,11,30,21,22,29,10,29,2,21,2,11],null,'#a8e0ff',1.500);poly(m,[16,4,27,24,5,24],null,'#a8e0ff',1.200);poly(m,[16,28,5,9,27,9],null,'#a8e0ff',1.200);poly(m,[16,13,19,16,16,19,13,16],'#a8e0ff');m.globalAlpha=1;poly(m,[25,25,29,28,28,30,24,27],'#f4f0ea')},
  收集供品(m){box(m,2,12,28,17,'#8a2c30','#64191f',10);poly(m,[6,8,14,8,16,12,13,16,7,16,4,12],'#d8dde2','#22262a');poly(m,[7,5,13,5,14,10,6,10],'#d8573c');rc(m,'#7d3b1e',9.500,3,1.500,3);poly(m,[19,9,26,9,25,16,20,16],'#d0a850','#3a2408');for(const x of[20,22.500,25])rc(m,'#c23a3a',x,1,1,8)},
  解讀石碑(m){poly(m,[8,2,23,1,27,6,28,29,4,29,5,6],'#7f8494','#22242c',1.300);poly(m,[4,25,28,25,28,29,4,29],'#5c606e');for(const[a,b,w]of[[10,7,5],[17,7,6],[9,12,8],[19,12,4],[10,17,4],[16,17,7]])rc(m,'#a8f0d8',a,b,w,1.800);poly(m,[23,1,19,8,24,10],'#5c606e')},
  修好鋼琴(m){FUR.piano(m);poly(m,[17,1,30,-3,31,2,18,5],'#2c2534','#0c0a10')},
  找回懷錶(m){m.strokeStyle='#e0b850';m.lineWidth=1.500;m.beginPath();m.moveTo(16,7);m.lineTo(22,2);m.lineTo(28,5);m.lineTo(27,12);m.stroke();poly(m,[12,9,20,9,26,15,26,22,20,28,12,28,6,22,6,15],'#e0b850','#4a3410',1.300);poly(m,[13,12,19,12,23,16,23,21,19,25,13,25,9,21,9,16],'#f4ecd4');m.strokeStyle='#2a1a10';m.beginPath();m.moveTo(16,14);m.lineTo(16,19);m.lineTo(20,20);m.stroke()},
  重啟中央電箱(m){box(m,4,2,56,58,'#6d737c','#4f555e',50);rc(m,'#2a2e34',9,15,22,38);rc(m,'#2a2e34',35,15,20,18);for(let j=0;j<4;j++){rc(m,'#15181c',12,19+j*8,16,5);rc(m,j%2?'#ff5a3c':'#7dffb4',j%2?13:21,20+j*8,6,3)}poly(m,[47,17,40,26,45,26,42,32,51,23,46,23],'#ffd24a');rc(m,'#c23a3a',42,38,6,12);rc(m,'#8a8f98',38,48,14,5)},
  修復地下室鍋爐(m){poly(m,[14,3,50,3,60,13,60,51,50,61,14,61,4,51,4,13],'#7a4a34','#170d08',1.500);poly(m,[14,3,50,3,60,13,56,18,8,18,4,13],'#99614a');for(const y of[22,50])rc(m,'#4a2a1c',4,y,56,3);poly(m,[20,30,44,30,47,34,47,46,17,46,17,34],'#1a0f0c','#c9a35a',1.500);poly(m,[21,45,26,35,30,41,34,33,38,40,42,36,44,45],'#ff8a30');poly(m,[28,45,32,38,37,45],'#ffd870');poly(m,[28,6,36,6,39,10,36,14,28,14,25,10],'#e8e0d0','#170d08');rc(m,'#c22',31.500,7,1.200,4);rc(m,'#5c606a',50,0,7,14)},
  解開大鐘封印(m){rc(m,'#4a3020',4,4,6,56);rc(m,'#4a3020',54,4,6,56);rc(m,'#64422c',2,2,60,8);poly(m,[25,11,39,11,45,22,47,41,54,49,10,49,17,41,19,22],'#b88c3c','#2a1a06',1.500);poly(m,[25,11,31,11,26,49,10,49,17,41,19,22],'#d8b05c');rc(m,'#7d5a1c',14,41,36,2);poly(m,[28,49,36,49,37,55,32,59,27,55],'#6b4c18','#2a1a06');rc(m,'#f0dc90',28,20,9,18);rc(m,'#b8222e',31.500,22,2,14);rc(m,'#b8222e',29.500,27,6,2)},
  重組破碎神龕(m){box(m,6,46,52,15,'#7d2c30','#571a20',9);poly(m,[32,0,62,17,56,20,8,20,2,17],'#8a3434','#1c0a0a',1.500);rc(m,'#64242a',10,20,6,27);rc(m,'#64242a',48,20,6,27);rc(m,'#1c1218',16,20,32,27);poly(m,[27,26,32,22,37,26,41,45,23,45],'#c9a35a','#2a1a06');rc(m,'#2a1a06',29,29,2,2);rc(m,'#2a1a06',33,29,2,2);nc(m,20,44);nc(m,43,44);poly(m,[50,50,60,54,54,62],'#8a3434','#1c0a0a')}};
const TSPR={};
function taskSpr(t){const id=t.name;if(TSPR[id])return TSPR[id];const n=t.big?64:32,c=document.createElement('canvas');c.width=c.height=(n+12)*3;const m=c.getContext('2d');m.scale(3,3);m.translate(6,6);m.shadowColor='#ffb347';m.shadowBlur=0;(TOBJ[id]||FUR.chest)(m);
  // 琥珀色外框：跟一般家具分開
  const o=document.createElement('canvas');o.width=o.height=c.width;const q=o.getContext('2d');for(let a=0;a<12;a++)q.drawImage(c,Math.cos(a/12*6.283)*4.500,Math.sin(a/12*6.283)*4.500);q.globalCompositeOperation='source-in';q.fillStyle='#ffb347';q.fillRect(0,0,o.width,o.height);return TSPR[id]={c,o,n:n+12}}
function drawTask(t,time,faint){if(faint&&t.done)return;
  ctx.save();ctx.translate(t.x,t.y);const S=taskSpr(t),n=S.n,top=t.big?-46:-27;
  if(!faint){if(!t.done){ctx.globalAlpha=.55+Math.sin(time*3)*.25;ctx.drawImage(S.o,-n/2,-n/2,n,n)}ctx.globalAlpha=t.done?.55:1;ctx.drawImage(S.c,-n/2,-n/2,n,n);ctx.globalAlpha=1}
  if(t.done){poly(ctx,[-6,0,-2,4,7,-6,9,-3,-2,9,-9,2],'#5dff9a','#0c2a1a',1.200);ctx.restore();return}
  const b=t.big?9:7,y=top+Math.sin(time*2.500+t.x)*1.500;if(faint)ctx.globalAlpha=.6;
  if(t.prog>0||t.lost>0||t.sabFx>0){const w=t.big?46:30;rc(ctx,'rgba(10,6,12,.9)',-w/2-1.500,y-3.500,w+3,7);rc(ctx,t.sabFx>0?'#ff3b55':'#ffb347',-w/2,y-2,w*t.prog,4);if(t.lost>0)rc(ctx,'#ff3b55',-w/2,y+2.500,w*Math.min(1,t.lost/SAB_MAX),1.500)}
  else{poly(ctx,t.big?[-b,0+y,-b/2,y-b,b/2,y-b,b,y,b/2,y+b,-b/2,y+b]:[0,y-b,b,y,0,y+b,-b,y],'#ffb347','#2a1808',1.500);rc(ctx,'#2a1808',-1.200,y-b*.55,2.400,b*.65);rc(ctx,'#2a1808',-1.200,y+b*.25,2.400,2.200)}
  ctx.restore()}
/* 指路箭頭：最近的任務（琥珀）或出口（綠），只在目標不在畫面上時出現 */
function guide(P,ox,oy,s,time){if(!P||P.kind!=='h'||P.state!=='alive'||P.carry||P.working)return;let b=null,col='#ffb347';
  if(G.exitOpen){b=nearExit(P);col='#5dff9a'}else for(const t of G.tasks)if(!t.done&&(!b||dist(P,t)<dist(P,b)))b=t;
  G.near=b;if(!b)return;const X=ox+b.x*s,Y=oy+b.y*s,m=60*DPR;if(X>m&&Y>m&&X<cv.width-m&&Y<cv.height-m*1.800)return;
  const a=Math.atan2(b.y-P.y,b.x-P.x),R=Math.min(cv.width,cv.height)*.3,k=DPR*(G.exitOpen?1.500:1);ctx.save();ctx.setTransform(1,0,0,1,cv.width/2+Math.cos(a)*R,cv.height/2+Math.sin(a)*R);ctx.globalAlpha=.75+Math.sin(time*4)*.2;
  ctx.font=`bold ${12*DPR}px "Noto Sans TC",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText((G.exitOpen?'出口 ':'')+Math.round(dist(P,b)/T)+' 格',-Math.cos(a)*(G.exitOpen?44:30)*DPR,-Math.sin(a)*24*DPR);ctx.rotate(a);poly(ctx,[13*k,0,-6*k,-9*k,-2*k,0,-6*k,9*k],col,'rgba(10,6,12,.8)',1.500*DPR);ctx.restore()}
/* 修任務的火花，和看得到的範圍裡飄的灰塵（c 灰塵顏色） */
function taskFx({rdt,viewer,vR},c){if(!G.running||!(rdt>0))return;for(const t of G.tasks)if(!t.done&&Math.random()<rdt*14&&G.humans.some(h=>h.working&&h.state==='alive'&&dist(h,t)<taskR(t)))fxP(t.x,t.y-4,{c:Math.random()<.5?'#ffd28a':'#fff7c0',sh:'line',a:-Math.PI/2,spread:2.4,sp:170,g:420,life:.5,sz:1.5});
  if(viewer&&Math.random()<rdt*6){const a=Math.random()*6.28,r=Math.random()*vR;fxP(viewer.x+Math.cos(a)*r,viewer.y+Math.sin(a)*r,{c,sp:8,up:6,life:4,sz:1.1,drag:.2})}}
/* 視野外的任務和出口，淡淡地畫在霧上面 */
function farMarks({viewer,vR},time){if(!viewer)return;for(const t of G.tasks)if(dist(viewer,t)>vR*.8)drawTask(t,time,true);if(G.exitOpen)for(const ex of G.exits)if(dist(viewer,ex)>vR*.8){ctx.fillStyle='#5dff9a';ctx.font='bold 13px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.fillText('出口',ex.x-ex.dx*38,ex.y-ex.dy*38+4)}}
/* 逃出去的人夠不夠（厲鬼逃脫、殭屍逃脫）的終結鏡頭；none 是沒人逃出去時的 [大字,小字,顏色] */
function escFin(need,limit,none){const T0=G.time>=limit,n=G.escaped;return n>=need?{win:1,title:'逃脫成功',sub:`${n} 人活著逃出去了`,c:'#5dff9a'}:n?{mid:1,title:'人數不足',sub:`${T0?'時間到，':''}逃出 ${n} 人，還差 ${need-n} 人`,c:'#ffb347'}:{title:T0?'時間到':none[0],sub:T0?none[1]:G.fall?`最後倒下的是 ${G.fall.n}`:'',c:none[2]}}
