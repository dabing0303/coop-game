/* ========== 每款共用的畫面流程 ========== */
/* 開場：關掉待機室，打開遊戲介面 */
function viewStart(){resize();for(const id of['menu','end','menuGear','setM','ff','spec','touch'])$(id).style.display='none';
  document.querySelectorAll('.hud').forEach(e=>e.style.display='block');$('hudR').style.display='flex';$('hudL').style.display='flex';closeKeys();closeConf();setNearby(NEARBY);for(const k in pressed)pressed[k]=0;$('ban').classList.remove('on');$('log').innerHTML='';if(!isTouch)document.body.classList.add('aim')}
/* 結算畫面下面的按鈕 */
function endButtons(){$('again').style.display=HOST&&PL.length<2?'':'none';$('toMenu').style.display=HOST?'':'none';$('toMenu').textContent=PL.length>1?'回待機室，準備下一場':'回待機室';$('toMenu').classList.toggle('go',PL.length>1);$('endWait').style.display=$('endLeave').style.display=HOST?'none':''}
/* 鏡頭跟著誰：平常是自己，觀戰時從 specList() 裡選 */
function camTarget(){if(!G.spectate)return G.player;const l=specList();if(!l.length)return G.player;let i=l.indexOf(G.spec);if(i<0){i=!G.spec?0:Math.min(G.specI||0,l.length-1);G.spec=l[i]}G.specI=i;return G.spec}
/* 只畫看得到的那一塊地圖 */
function drawMap(ox,oy,s){const x0=Math.max(0,Math.floor(-ox/s)-2),y0=Math.max(0,Math.floor(-oy/s)-2),x1=Math.min(W*T,Math.ceil((cv.width-ox)/s)+2),y1=Math.min(H*T,Math.ceil((cv.height-oy)/s)+2);if(x1>x0&&y1>y0)ctx.drawImage(mapCv,x0*MS,y0*MS,(x1-x0)*MS,(y1-y0)*MS,x0,y0,x1-x0,y1-y0)}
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
