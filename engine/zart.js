/* ========== 殭屍和殭屍王的外型（game.json 的 use 寫 "zart"） ==========
   遊戲要有 kOf(o)：回傳那種王的 {skin,eye,…}。o.kt 是哪一種王，沒寫的用獵王 */
const skin=o=>o.king?kOf(o).skin:'#93ad68';
/* 殭屍外型：同一個人，膚色發綠、衣服破爛、雙手往前伸 */
function zHands(m,o){const{fx,fy}=o,a=Math.atan2(fy,fx),r=9+(o.reach||0)*7;m.save();m.translate(0,0);for(const s of[-1,1]){const px=Math.cos(a+s*.55),py=Math.sin(a+s*.55),x=px*5,y=py*3+1,X=Math.cos(a+s*.32)*r,Y=Math.sin(a+s*.32)*r*.8+1;m.strokeStyle='#130c14';m.lineWidth=4.6;m.lineCap='butt';m.beginPath();m.moveTo(x,y);m.lineTo(X,Y);m.stroke();m.strokeStyle=skin(o);m.lineWidth=2.8;m.beginPath();m.moveTo(x,y);m.lineTo(X,Y);m.stroke();for(const k of[-.4,0,.4])rc(m,'#e8e0c4',X+Math.cos(a+k)*2.4-.6,Y+Math.sin(a+k)*2-.6,1.3,1.3)}m.restore()}
function zRags(m,o){if(o.king&&o.kt==='brute'){for(const s of[-1,1])poly(m,[s*4,-6,s*11,-5,s*12.5,1,s*8,3,s*5,-1],'#5b616c','#130c14',1.1);poly(m,[-7,1,7,1,7,4,-7,4],'#3b2a20')}else if(o.king&&o.kt==='mother')poly(m,[-7,1,7,1,10,11,5,9.5,1,12,-3,9.5,-10,11],'#d8cfd0','#130c14',1);else if(o.king&&o.kt==='shade')poly(m,[-8,-5,8,-5,11,11,6,8.5,2,12,-2,8.5,-6,12,-11,10],'#1a1426','#0a0710',1.1);
  if(o.king&&o.kt==='hook'){poly(m,[-8,-6,-5,-7,9,5,7,8],'#6f6a68','#130c14',1);for(let i=0;i<4;i++)rc(m,'#b8b0a8',-5.4+i*3.4,-5+i*3.2,2,2);poly(m,[-8,2,8,2,9,11,3,10,0,12,-4,10,-9,11],'#5a3a30','#130c14',1)}
  else if(o.king&&o.kt==='web'){for(const q of[-1,1])for(let i=0;i<3;i++){const w=Math.sin((o.t||0)*5+i*1.3+(q>0?2:0))*1.6,X=q*(14+i*2),Y=-13+i*8+w;for(const[c,l]of[['#130c14',3.8],['#3a2c46',2]]){m.strokeStyle=c;m.lineWidth=l;m.lineJoin='bevel';m.beginPath();m.moveTo(q*5,-2+i*2);m.lineTo(q*(11+i),Y);m.lineTo(X+q*3,Y+9);m.stroke()}}poly(m,[-7,0,7,0,6,8,0,11,-6,8],'#2e2338','#130c14',1);poly(m,[-2,3,2,3,0,5.5,2,8,-2,8,0,5.5],'#ff4a6a')}
  poly(m,[-8,4,-5,8,-3,4,0,9,3,5,5,9,8,4,8,10,-8,10],'rgba(18,12,16,.55)');poly(m,[-6,-3,-1,0,-4,4,-7,2],'rgba(110,18,28,.8)');poly(m,[3,1,6,0,6,5,4,6],skin(o))}
function zHead(m,o,x,y){const{fx,fy}=o;if(fy>=-.55){poly(m,[x-4+fx*2,y+3,x+4+fx*2,y+3,x+3+fx*2,y+5.6,x-3+fx*2,y+5.6],'#2a0c12');for(const k of[-2.4,0,2])rc(m,'#e8e0c4',x+fx*2+k,y+3,1.2,1.4);rc(m,'#8a1422',x+fx*2-1,y+5,1.4,3)}
  poly(m,[x+1,y-6,x+5,y-5,x+4,y-2,x+2,y-3],'#7a1c2a');
  if(o.king)(KHEAD[o.kt]||KHEAD.hunter)(m,x,y,fx,fy,o)}
/* 每種殭屍王的頭：一眼就能分辨 */
const KHEAD={
  /* 鉤王：鏽鐵面罩，額頭插著半截鉤子 */
  hook(m,x,y,fx,fy){const O='#130c14';poly(m,[x-7.5,y-1,x-7,y-7,x-3,y-9.5,x+3,y-9.5,x+7,y-7,x+7.5,y-1],'#6a4a3a',O,1.2);rc(m,'#94664a',x-6,y-7.4,12,1.6);if(fy>=-.55){poly(m,[x-5+fx*2,y+1.6,x+5+fx*2,y+1.6,x+4+fx*2,y+7,x-4+fx*2,y+7],'#7a5a48',O,1);for(let i=0;i<4;i++)rc(m,'#1a1014',x-3.6+i*2+fx*2,y+3,1,3)}
    for(const[c,w]of[[O,4],['#c8c0b4',2.2]]){m.strokeStyle=c;m.lineWidth=w;m.lineJoin='bevel';m.beginPath();m.moveTo(x+1,y-8);m.lineTo(x+3,y-16);m.lineTo(x+9,y-17);m.lineTo(x+11,y-12);m.lineTo(x+7.5,y-11);m.stroke()}},
  /* 蛛王：多顆眼睛，嘴邊兩根螯牙 */
  web(m,x,y,fx,fy){const O='#130c14';poly(m,[x-7.8,y-1,x-7,y-8,x-2,y-11,x+2,y-11,x+7,y-8,x+7.8,y-1,x+4,y-4,x-4,y-4],'#2e2338',O,1.1);for(const s of[-1,1])poly(m,[x+s*3,y-9,x+s*6.5,y-15,x+s*5.4,y-8],'#4a3858',O,.9);
    if(fy>=-.55){for(const[a,b,c]of[[-5,-3.4,1.6],[-2,-5.4,1.5],[2,-5.4,1.5],[5,-3.4,1.6]])rc(m,'#ff4a6a',x+a-c/2+fx*1.6,y+b,c,c);for(const s of[-1,1])poly(m,[x+s*1.6+fx*2,y+3,x+s*4.6+fx*2,y+3.4,x+s*3+fx*2,y+9.4],'#e8dcc8',O,.9)}},
  hunter(m,x,y){const O='#130c14';for(const[a,h]of[[-6,5],[-3,8],[0,10],[3,8],[6,5]])poly(m,[x+a-1.8,y-5.5,x+a,y-6-h,x+a+1.8,y-5.5],'#d9cfae',O,.9);poly(m,[x-7.5,y-7,x+7.5,y-7,x+7,y-4,x-7,y-4],'#8a7a50',O,1);rc(m,'#c22a3a',x-1.2,y-6.6,2.4,2)},
  brute(m,x,y,fx,fy){const O='#130c14';poly(m,[x-7.5,y-3,x-6,y-8,x+6,y-8,x+7.5,y-3],'#5b616c',O,1.2);rc(m,'#8b93a2',x-6,y-7,12,1.4);for(const a of[-5,0,5])rc(m,'#c8ccd4',x+a-.8,y-5.2,1.6,1.6);for(const s of[-1,1])poly(m,[x+s*6.5,y-4,x+s*12,y-6,x+s*13,y-11,x+s*9.5,y-8.5,x+s*6,y-7],'#d9cfae',O,1);
    if(fy>=-.55){poly(m,[x-5+fx*2,y+3,x+5+fx*2,y+3,x+4+fx*2,y+7,x-4+fx*2,y+7],'#6a5a48',O,.9);for(const a of[-3.4,2])poly(m,[x+a+fx*2,y+4.5,x+a+1.6+fx*2,y+4.5,x+a+.8+fx*2,y+.6],'#e8e0c4')}},
  mother(m,x,y,fx,fy){const O='#130c14',hair='#1c1420';for(const s of[-1,1])poly(m,[x+s*3,y-7,x+s*7.8,y-5,x+s*9,y+6,x+s*7.4,y+15,x+s*4.6,y+9,x+s*5.4,y],hair,O,.9);poly(m,[x-7.5,y-2,x-6.5,y-8,x,y-10,x+6.5,y-8,x+7.5,y-2,x+2,y-5.5,x-2,y-5.5],hair,O,1);if(fy<-.55)poly(m,[x-7,y-6,x+7,y-6,x+7.5,y+13,x,y+16,x-7.5,y+13],hair,O,1);
    for(const a of[-4,0,4])poly(m,[x+a-1.2,y-8,x+a,y-13+Math.abs(a)*.4,x+a+1.2,y-8],'#e9b8cc',O,.7);rc(m,'#ff5a8a',x-1,y-8.6,2,2)},
  toxic(m,x,y,fx,fy,o){const O='#130c14',t=o.t||0;for(const[a,b,r]of[[-6,-6,3.6],[1,-9,4.4],[6.5,-4,3],[-3,-9,2.6]]){const q=r+Math.sin(t*4+a)*.4;poly(m,[x+a-q,y+b,x+a-q*.5,y+b-q,x+a+q*.5,y+b-q,x+a+q,y+b,x+a+q*.5,y+b+q,x+a-q*.5,y+b+q],'#c6f04a',O,.9);rc(m,'#f6ffc0',x+a-q*.4,y+b-q*.5,1.6,1.4)}
    if(fy>=-.55){poly(m,[x-3+fx*2.5,y+3,x+3+fx*2.5,y+3,x+2+fx*2.5,y+9,x+.4+fx*2.5,y+12,x-1.6+fx*2.5,y+8],'#b6ff3a')}},
  shade(m,x,y,fx,fy,o){const O='#0a0710',hair='#1a1426';poly(m,[x-9,y+7,x-8.5,y-4,x-4,y-11,x+1,y-14,x+5,y-10,x+8.5,y-4,x+9,y+7,x+5.5,y+4,x+5.5,y-3,x,y-6.5,x-5.5,y-3,x-5.5,y+4],hair,O,1.2);if(fy<-.55)poly(m,[x-8,y-5,x+8,y-5,x+8.5,y+8,x-8.5,y+8],hair,O,1);
    else{m.save();m.shadowColor='#c58bff';m.shadowBlur=8;for(const s of[-1,1])poly(m,[x+fx*3+s*3.4,y-.8,x+fx*3+s*.8,y+.8,x+fx*3+s*3,y+2],'#e2c4ff');m.restore()}}};
