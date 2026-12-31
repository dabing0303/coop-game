/* ---------- 鬼的外型：跟人物同一種畫法（粗黑框、方塊臉、幾塊色面），腳下是原點 ----------
   o：{k 鬼種, fx, fy 面向, t 時間, atk 正在攻擊} */
function ghoArt(m,o){const{k,fx,fy,t,atk}=o,O='#130c14',up=fy<-.55,w=Math.sin(t*5)*1.4,b=Math.sin(t*3)*1.2,x=fx*1.6,sd=fx<0?-1:1,A=Math.atan2(fy,fx);
 const arm=(c,s,n,r)=>{for(const q of[-1,1]){const a=A+q*(atk?.4:.85),X=Math.cos(a)*r,Y=1+Math.sin(a)*r*.75;m.lineCap='butt';for(const[z,l]of[[O,s+2.2],[c,s]]){m.strokeStyle=z;m.lineWidth=l;m.beginPath();m.moveTo(q*6,-1);m.lineTo(X,Y);m.stroke()}for(const z of[-.45,0,.45])poly(m,[X+Math.cos(a+z)*1-.8,Y+Math.sin(a+z)-.8,X+Math.cos(a+z)*5.5,Y+Math.sin(a+z)*5.5,X+Math.cos(a+z)*1+.8,Y+Math.sin(a+z)+.8],n)}};
 const eyes=(c,y,g=1)=>{const e=x+fx*2.2;for(const q of[-3.6,1.2]){rc(m,O,e+q-.6,y-.8,3.6,4.2);rc(m,c,e+q+.2,y,2,2.4)}};
 m.save();
 if(k==='wraith'){m.translate(0,-4+b);
  poly(m,[-7,-4,7,-4,10,5,9,10,13+w,14,6,13,7+w,20,1,14,-4+w,20,-6,13,-12+w,15,-9,8,-10,4],'#dfe0f2',O,1.5);poly(m,[2,-4,7,-4,10,5,9,10,13+w,14,6,13,3,6],'#a9abd0');rc(m,'#8587b0',-5,4,1.4,6);rc(m,'#8587b0',-1,6,1.4,5);
  poly(m,[x-5,-18,x+4,-19,x+9,-14,x+8,-6,x+3,-2,x-5,-3,x-9,-8,x-8,-15],'#f2f3ff',O,1.5);poly(m,[x+3,-18.5,x+9,-14,x+8,-6,x+3,-2,x+5,-9],'#bfc2e2');poly(m,[x-4,-18,x-1,-25+w,x+3,-19],'#f2f3ff',O,1.2);
  if(!up){eyes('#6ab8ff',-13);const e=x+fx*2.2;poly(m,[e-2.4,-7.5,e+2.6,-7.5,e+1.8,-3.2,e-1.6,-3.2],'#2a2040',O,.8)}arm('#dfe0f2',3,'#6ab8ff',atk?13:8)}
 if(k==='shade'){m.translate(0,-3+b*.6);const S=()=>{m.save();m.translate(sd*10,-3);m.rotate(sd*(atk?.55:.12));rc(m,O,-1.8,-18,3.6,34);rc(m,'#6e5238',-.8,-17,1.6,32);poly(m,[0,-18,-sd*5,-22,-sd*13,-21,-sd*19,-14,-sd*12,-17,-sd*5,-16,0,-14],'#c9d2e0',O,1.3);poly(m,[-sd*5,-22,-sd*13,-21,-sd*19,-14,-sd*12,-19.5],'#f4f8ff');m.restore()};if(up)S();
  poly(m,[-7,-6,7,-6,11,8,12+w*.6,18,7,15,3,18,-2,15,-7,18,-12+w*.6,17,-11,7],'#4b3d6e',O,1.5);poly(m,[2,-6,7,-6,11,8,12+w*.6,18,7,15,4,6],'#332850');rc(m,'#2a2042',-7,3,14,2.4);rc(m,'#c5a4ff',-1.4,2.6,2.8,3.2);
  poly(m,[x-6,-17,x,-23,x+6,-17,x+9,-8,x+6,-3,x-6,-3,x-9,-8],'#5b4a86',O,1.5);poly(m,[x,-23,x+6,-17,x+9,-8,x+6,-3,x+5,-13],'#3d3160');
  if(!up){const e=x+fx*1.6;poly(m,[e-4,-15,e+4,-15,e+6,-9,e+4,-4.5,e-4,-4.5,e-6,-9],'#0d0814',O,.8);poly(m,[e-4.4,-11.5,e-1,-10,e-1.2,-8.4,e-4,-9.4],'#d9b8ff');poly(m,[e+4.4,-11.5,e+1,-10,e+1.2,-8.4,e+4,-9.4],'#d9b8ff')}
  if(!up)S();rc(m,O,sd*10-2.6,-1,5.2,5);rc(m,'#e6e0ee',sd*10-1.7,-.2,3.4,3.4)}
 if(k==='butcher'){m.scale(1.12,1.12);m.translate(0,-3);const st=Math.sin(t*6)*2;for(const q of[-1,1]){rc(m,O,q*5-3.6,9+Math.min(0,q*st),7.2,6.4);rc(m,'#3b2a2c',q*5-2.6,9+Math.min(0,q*st),5.2,5)}
  poly(m,[-10,-6,10,-6,13,2,11,11,-11,11,-13,2],'#c98f86',O,1.6);poly(m,[4,-6,10,-6,13,2,11,11,5,11],'#a56a64');
  if(!up){poly(m,[-6,-5,6,-5,8,11,-8,11],'#d8cdbd',O,1);poly(m,[1,-5,6,-5,8,11,3,11],'#b3a694');for(const[a,c,d,e]of[[-5,2,4,3],[-1,6,5,3],[2,0,3,2.4],[-6,8,3,2]])rc(m,'#9c1f2a',a,c,d,e)}else{rc(m,'#d8cdbd',-10,-1,20,2);rc(m,'#d8cdbd',-1,-5,2,8)}
  poly(m,[x-6,-17,x+1,-24,x+3,-17,x+7,-14,x+8,-6,x+4,-2,x-5,-2,x-8,-6,x-7,-14],'#8e2f38',O,1.6);poly(m,[x+1,-24,x+3,-17,x+7,-14,x+8,-6,x+4,-2,x+3,-10],'#651c26');
  if(!up){const e=x+fx*2;for(const q of[-1,1])poly(m,[e+q*5,-13,e+q*1,-10.5,e+q*1.2,-8,e+q*5,-9],'#ffd35c',O,.9);rc(m,O,e-2.5,-5.6,5,1);for(const z of[-2,0,2])rc(m,O,e+z-.4,-6.6,.8,3)}
  m.save();m.translate(sd*12,3);m.rotate(sd*(atk?1.1:.15));rc(m,O,-2,-4,4,10);rc(m,'#6b4a2e',-1.1,-3,2.2,8);poly(m,[-sd*2,-17,sd*8,-17,sd*9,-4,-sd*2,-4],'#c3cbd6',O,1.4);poly(m,[sd*5,-17,sd*8,-17,sd*9,-4,sd*6,-4],'#f3f7ff');rc(m,'#9c1f2a',sd>0?4:-8,-8,4,4);m.restore();rc(m,O,sd*12-3.4,.4,6.8,6);rc(m,'#c98f86',sd*12-2.3,1.4,4.6,4)}
 if(k==='hexer'){m.translate(0,-3+b*.5);const S=()=>{m.save();m.translate(sd*10,1);rc(m,O,-1.7,-17,3.4,32);rc(m,'#7a5a34',-.7,-16,1.5,30);poly(m,[0,-25+b,4,-20+b,0,-15+b,-4,-20+b],'#7dffa8',O,1.2);poly(m,[0,-25+b,0,-15+b,-4,-20+b],'#d2ffe0');m.restore()};if(up)S();
  poly(m,[-6,-6,6,-6,10,7,11+w*.4,16,4,14,-1,17,-6,14,-11+w*.4,16,-10,7],'#3f6b4c',O,1.5);poly(m,[2,-6,6,-6,10,7,11+w*.4,16,4,14,3,6],'#2b4c38');poly(m,[-7,1,7,1,8,4,-8,4],'#6a3b72',O,.8);rc(m,'#ffd35c',-1.5,1,3,3);
  for(const q of[-1,1])poly(m,[x+q*4,-14,x+q*8,-12,x+q*9.5,-1,x+q*6,2+w*q,x+q*5,-4],'#c9c4b0',O,1);
  if(!up){poly(m,[x-6,-15,x+6,-15,x+7,-8,x+3,-2.5,x-3,-2.5,x-7,-8],'#a9cf8a',O,1.4);poly(m,[x+3,-15,x+6,-15,x+7,-8,x+3,-2.5,x+3,-9],'#7fa565');eyes('#ffe14a',-12.5);const e=x+fx*2.2;poly(m,[e-.8,-9,e+1.8,-9,e+sd*4.5,-5,e-.4,-5.4],'#8fb86f',O,.8)}else poly(m,[x-7,-15,x+7,-15,x+8,-1,x-8,-1],'#c9c4b0',O,1.3);
  poly(m,[x-13,-13.5,x-6,-17,x+6,-17,x+13,-13.5,x+5,-12.5,x-5,-12.5],'#33254a',O,1.5);poly(m,[x-6,-16.5,x-2,-25,x-sd*5,-31,x+4,-26,x+6,-16.5],'#46336a',O,1.5);poly(m,[x-6,-18.5,x+6,-18.5,x+6,-16,x-6,-16],'#7dbb5a',O,.8);
  if(!up)S();rc(m,O,sd*10-2.6,-1,5.2,5);rc(m,'#a9cf8a',sd*10-1.7,-.2,3.4,3.4)}

 if(k==='spider'){m.translate(0,-3);
 for(const q of[-1,1])for(let i=0;i<4;i++){const w=Math.sin(t*7+i*1.7+q)*1.5,kx=q*(12+i*1.6),ky=-8+i*6+w,ex=q*(17+(i%2)*2.5),ey=-1+i*6.5-w;for(const[c,l]of[[O,4.2],['#4a2436',2.2]]){m.strokeStyle=c;m.lineWidth=l;m.lineJoin='miter';m.beginPath();m.moveTo(q*4,3+i*1.6);m.lineTo(kx,ky);m.lineTo(ex,ey+5);m.stroke()}}
 poly(m,[-8,3,8,3,12,9,9,17,0,20,-9,17,-12,9],'#3a1a2c',O,1.6);poly(m,[3,3,8,3,12,9,9,17,2,20],'#28101e');poly(m,[-3.5,8,3.5,8,1,12,3.5,16,-3.5,16,-1,12],'#e0403a',O,.8);
 poly(m,[-6,-6,6,-6,8,1,6,6,-6,6,-8,1],'#6d2e4e',O,1.4);poly(m,[2,-6,6,-6,8,1,6,6,3,6],'#4e1f38');if(!up)poly(m,[-3,-6,3,-6,0,-1],'#e6dbe8');
 for(const q of[-1,1]){const a=A+q*(atk?.4:.9),r=atk?13:9,X=Math.cos(a)*r,Y=Math.sin(a)*r*.75;for(const[c,l]of[[O,4.8],['#e6dbe8',2.7]]){m.strokeStyle=c;m.lineWidth=l;m.beginPath();m.moveTo(q*6,-2);m.lineTo(X,Y);m.stroke()}for(const z of[-.45,0,.45])poly(m,[X-.8,Y-.8,X+Math.cos(a+z)*5,Y+Math.sin(a+z)*5,X+.8,Y+.8],'#e0403a')}
 poly(m,[x-5,-17,x+5,-17,x+7,-11,x+4,-4,x-4,-4,x-7,-11],'#efe6f0',O,1.3);
 if(!up){const e=x+fx*2.2;for(const q of[-3.8,1.2]){rc(m,O,e+q-.4,-12.6,3.4,3.8);rc(m,'#ff5a5a',e+q+.3,-11.8,2,2.2)}for(const[a,b]of[[-3.4,-15.4],[-.8,-16],[1.8,-15.4]])rc(m,'#ff5a5a',e+a,b,1.6,1.4);poly(m,[e-2,-7,e+2.4,-7,e+1.6,-4.6,e+.8,-6,e-.4,-6,e-1.2,-4.6],'#7a1020')}
 poly(m,[x-7.5,-9,x-7.5,-16,x-4,-21,x+4,-21,x+7.5,-16,x+7.5,-9,x+5,-16,x,-17.5,x-5,-16],'#1d1420',O,1.2);if(up)poly(m,[x-7,-17,x+7,-17,x+7.5,-2,x,1,x-7.5,-2],'#1d1420',O,1.2);else for(const q of[-1,1])poly(m,[x+q*5.5,-15,x+q*8,-13,x+q*8.5,-2,x+q*6,1,x+q*6,-6],'#1d1420',O,1);
 poly(m,[x-3.5,-20,x-4.5,-25,x,-27,x+4.5,-25,x+3.5,-20],'#1d1420',O,1.2);poly(m,[x-9,-25,x+8,-20.5,x+8.4,-22,x-8.6,-26.4],'#ffd35c',O,.7);}
 /* 菇婆：駝背老太婆，頭上長滿毒菇，背著破竹簍 */
 if(k==='shroom'){m.translate(0,-3);const bag=()=>{poly(m,[-sd*4,-9,-sd*14,-8,-sd*15,8,-sd*5,11],'#7a5a34',O,1.4);for(const y of[-4,1,6])rc(m,'#4e3820',Math.min(-sd*14,-sd*5),y,9,1.4);poly(m,[-sd*6,-9,-sd*7,-14,-sd*11,-15,-sd*14,-9],'#8a3fc0',O,1);rc(m,'#c9ff5a',-sd*10-1,-13,2.2,2)};if(!up)bag();
  poly(m,[-8,-6,8,-6,11,6,12+w*.4,17,7,14,3,18,-2,14,-7,18,-12+w*.4,16,-11,6],'#6b4a78',O,1.5);poly(m,[2,-6,8,-6,11,6,12+w*.4,17,7,14,4,16],'#4b3256');poly(m,[-6,2,1,1,3,9,-5,10],'#8f7a4a',O,.8);rc(m,'#c9ff5a',-3,4,2,2);
  poly(m,[x-6,-15,x+6,-15,x+8,-8,x+4,-2,x-4,-2,x-8,-8],'#c9b99a',O,1.4);poly(m,[x+3,-15,x+6,-15,x+8,-8,x+4,-2,x+4,-9],'#a08f70');
  if(!up){eyes('#c9ff5a',-12);const e=x+fx*2.2;poly(m,[e-.6,-9,e+1.8,-9,e+sd*4,-5.6,e-.4,-5.6],'#b5a27f',O,.8);poly(m,[e-3,-4.8,e+3,-5.4,e+2,-3.4,e-2,-3.2],'#2a1420');rc(m,'#e9e0cc',e-1.6,-4.9,1.3,1.5)}
  for(const q of[-1,1])poly(m,[x+q*5,-14,x+q*9,-11,x+q*8.5,-1,x+q*6.5,-5],'#b8b2a0',O,1);
  poly(m,[x-13,-14,x-11,-20,x-5,-25,x+4,-26,x+10,-21,x+13,-14,x+6,-12.5,x-6,-12.5],'#8a3fc0',O,1.6);poly(m,[x+4,-26,x+10,-21,x+13,-14,x+6,-12.5,x+5,-19],'#64298f');for(const[a,b,z]of[[-8,-18,3.4],[-2,-23,3.6],[3,-17,4],[8,-18,2.6]])rc(m,'#c9ff5a',x+a,b,z,z*.8);
  poly(m,[x-7,-22,x-8,-27+b*.5,x-12,-26+b*.5,x-10,-31+b*.5,x-5,-32+b*.5,x-2,-27+b*.5,x-5,-26.5+b*.5,x-4,-23],'#a65fd8',O,1.1);if(up)bag();arm('#c9b99a',3,'#c9ff5a',atk?13:9)}
 /* 鬼母：披散長髮、破白袍，懷裡抱著一個小鬼 */
 if(k==='mother'){m.translate(0,-4+b*.6);
  if(!up)poly(m,[x-9,-14,x+9,-14,x+12,4,x+9+w,13,x+5,6,x-5,6,x-9+w,13,x-12,4],'#16222a',O,1.3);
  poly(m,[-7,-5,7,-5,10,6,13+w,18,8,14,5,21,1,15,-4+w,21,-7,14,-13+w,18,-10,6],'#b9d3d4',O,1.5);poly(m,[2,-5,7,-5,10,6,13+w,18,8,14,5,21,3,8],'#7fa3a8');poly(m,[-9,9,-5,8,-6,14,-10,15],'#5a2a34');rc(m,'#5a2a34',4,11,3,4);
  poly(m,[x-5,-17,x+5,-17,x+7,-11,x+4,-3,x-4,-3,x-7,-11],'#dfeeee',O,1.3);
  if(!up){const e=x+fx*2.2;for(const q of[-3.8,1.2]){rc(m,O,e+q-.6,-13,3.8,4.4);rc(m,'#7fe8f0',e+q+.5,-11.6,1.7,1.9);rc(m,'#16323a',e+q+.6,-8.6,1.1,4)}poly(m,[e-1.6,-6.6,e+2,-6.6,e+1.5,-3.4,e-1,-3.4],'#1a1018');
   poly(m,[x-8,-9,x-8,-17,x-4,-22,x+4,-22,x+8,-17,x+8,-9,x+4.6,-15,x+1,-17,x-2,-13,x-5,-15],'#16222a',O,1.2);for(const q of[-1,1])poly(m,[x+q*6,-15,x+q*9.5,-12,x+q*11+w*.4,5,x+q*7.6,9,x+q*7,-4],'#16222a',O,1);
   m.save();m.translate(fx*3,4);poly(m,[-6,-1,6,-1,8,5,3,8,-4,8,-8,4],'#8c6a50',O,1.2);poly(m,[-3.6,-6,3.6,-6,5,-2,3,2,-3,2,-5,-2],'#a9dfe2',O,1.1);rc(m,O,-2.8,-3.4,2,2.2);rc(m,O,1,-3.4,2,2.2);rc(m,'#eaffff',-2.3,-3,.9,.9);rc(m,'#eaffff',1.5,-3,.9,.9);m.restore()}
  else poly(m,[x-8,-17,x-4,-22,x+4,-22,x+8,-17,x+11,6,x+6+w,14,x+2,8,x-3,14,x-6+w,9,x-11,6],'#16222a',O,1.4);
  arm('#dfeeee',2.8,'#7fd8e0',atk?13:7)}
 m.restore()}
/* 頭像：待機室、狀態列、觀戰列 */
function ghoPic(k,off){const id='g'+k+(off?1:0);if(PIC[id])return PIC[id];const c=document.createElement('canvas');c.width=c.height=112;const m=c.getContext('2d');if(off)m.filter='saturate(.6) brightness(.92)';const s=k==='spider'?2.1:2.5;m.scale(s,s);m.translate(56/s,k==='spider'?30:29);ghoArt(m,{k,fx:.45,fy:.6,t:1});return PIC[id]=c.toDataURL()}
const ghoImg=(k,off)=>`<img src="${ghoPic(k,off)}" alt="">`;
/* 小鬼：腳下是原點，拖著一條破尾巴飄著跑 */
function impArt(m,fx,t){const O='#130c14',w=Math.sin(t*12)*1.6,b=Math.sin(t*7)*1.4;poly(m,[-7,8,-4,5,4,5,7,8,4,11,-4,11],'rgba(0,0,0,.4)');m.save();m.translate(0,b-3);poly(m,[-6,-3,6,-3,7,5,4+w,11,1,6,-2+w,12,-4,6,-7,7],'#8fc8cd',O,1.3);poly(m,[1,-3,6,-3,7,5,4+w,11,2,6],'#5f979e');
  for(const q of[-1,1]){m.strokeStyle=O;m.lineWidth=3.6;m.beginPath();m.moveTo(q*4,0);m.lineTo(q*5+fx*7,-2+w*q);m.stroke();m.strokeStyle='#bfeaec';m.lineWidth=1.9;m.stroke()}
  poly(m,[-6,-13,-2,-16,3,-16,7,-12,6,-5,2,-2,-3,-2,-7,-6],'#cdf3f4',O,1.4);poly(m,[3,-16,7,-12,6,-5,2,-2,3,-9],'#93c6ca');for(const q of[-3.6,1.2]){rc(m,O,q+fx*1.8,-11.5,3.2,4);rc(m,'#ff5a5a',q+.9+fx*1.8,-10,1.4,1.4)}poly(m,[-2+fx*1.8,-6.2,3+fx*1.8,-6.2,2+fx*1.8,-3.6,-1+fx*1.8,-3.6],'#3a1020');m.restore()}

/* 監視器：三腳架上的小攝影機，紅燈會閃；拍到鬼時紅燈一直亮 */
function camArt(m,t,on){const O='#130c14';poly(m,[-9,7,-5,3,6,3,10,7,5,10,-5,10],'rgba(0,0,0,.4)');m.strokeStyle=O;m.lineWidth=4;m.beginPath();m.moveTo(0,-4);m.lineTo(-6,7);m.moveTo(0,-4);m.lineTo(6,7);m.moveTo(0,-4);m.lineTo(0,8);m.stroke();m.strokeStyle='#8b93a2';m.lineWidth=1.8;m.stroke();
  m.save();m.translate(0,-9);m.rotate(Math.sin(t*.8)*.18);poly(m,[-8,-5,5,-5,5,4,-8,4],'#dfe5ec',O,1.4);poly(m,[-8,1,5,1,5,4,-8,4],'#9aa3b0');poly(m,[5,-3.5,10,-5,10,4,5,2.5],'#2a2f3c',O,1.2);rc(m,'#7fe0ff',8,-2.5,1.5,4);m.restore();if(on||t%1<.55){m.save();m.shadowColor='#ff3a2a';m.shadowBlur=10;rc(m,'#ff4a3a',-6,-13,3.5,3.5);m.restore()}}
