/* ---------- 場景：房間主題、地板、牆、家具、裝飾（只影響畫面；用地圖內容當亂數種子，所有人看到的一樣） ---------- */
const MS=isTouch?1:2;
let theme=[],memCv=null,memX=null,memT=0;
let sSeed=1;
const sr=()=>{sSeed=sSeed+0x6D2B79F5|0;let t=Math.imul(sSeed^sSeed>>>15,1|sSeed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sp1=a=>a[Math.floor(sr()*a.length)];
const h2=(x,y)=>{let n=Math.imul(x*374761393+y*668265263|0,1274126177);n^=n>>>13;n=Math.imul(n,1274126177);return((n^n>>>16)>>>0)/4294967296};
const isW=(x,y)=>x<0||y<0||x>=W||y>=H||grid[y][x]===1;
const THEMES={
  study:{f:'wood',c:['#4a3426','#432f22','#503929'],w:'#4f5a48',tr:'#7b6a45',rug:'#5a2530',p:['books','books','desk','clock']},
  kitchen:{f:'check',c:['#56564e','#3a3d3c'],w:'#6b6654',tr:'#8b8063',p:['stove','sink','fridge','counter']},
  bedroom:{f:'wood',c:['#4b3a38','#443432','#523f3c'],w:'#5b4660',tr:'#8a6d86',rug:'#3c3560',p:['bed','bed','wardrobe','vanity']},
  bath:{f:'tile',c:['#4a5e62','#435659'],w:'#5c7377',tr:'#93a9a8',p:['tub','basin','toilet','tub']},
  dining:{f:'wood',c:['#50362a','#483025','#573c2e'],w:'#6a4038',tr:'#a5794c',rug:'#4c2a22',p:['table','table','cabinet','candles']},
  parlor:{f:'check',c:['#4d4350','#392f3e'],w:'#643744',tr:'#a07a55',rug:'#6a2432',p:['sofa','piano','fire','sofa']},
  store:{f:'plank',c:['#443b33','#3c342d','#4a4037'],w:'#50483f',tr:'#6e6150',p:['crate','barrel','crate','shelf','chest']},
  chapel:{f:'stone',c:['#474a55','#3f424d','#4e515c'],w:'#50546a',tr:'#8a8ca0',rug:'#4a1c2a',p:['coffin','statue','candles','coffin']}};
const MINI={study:'#4b4040',kitchen:'#4a484b',bedroom:'#463f57',bath:'#404a56',dining:'#513e3f',parlor:'#4e3a49',store:'#453f43',chapel:'#444355'};
function poly(m,p,fill,stroke,lw){m.beginPath();for(let i=0;i<p.length;i+=2)i?m.lineTo(p[i],p[i+1]):m.moveTo(p[i],p[i+1]);m.closePath();if(fill){m.fillStyle=fill;m.fill()}if(stroke){m.strokeStyle=stroke;m.lineWidth=lw||1;m.stroke()}}
const rc=(m,c,x,y,w,h)=>{m.fillStyle=c;m.fillRect(x,y,w,h)};
const roomOf=(x,y)=>{const rx=Math.min(RX-1,Math.floor((x-1)/(RW+1))),ry=Math.min(RY-1,Math.floor((y-1)/(RH+1)));return Math.max(0,ry)*RX+Math.max(0,rx)};
function planThemes(){
  let s=7;for(let y=0;y<H;y++)for(let x=0;x<W;x++)s=Math.imul(s^(grid[y][x]===3?1:grid[y][x]),16777619)+x|0;sSeed=s;
  const N=RX*RY,all=Object.keys(THEMES).filter(k=>k!=='store');theme=Array(N).fill(null);
  const cnt={};
  for(let i=0;i<N;i++){const rx=i%RX,ry=(i/RX)|0,x0=rx*(RW+1)+1,y0=ry*(RH+1)+1;
    let fur=0,l=rx>0,u=ry>0;for(let y=y0;y<y0+RH;y++)for(let x=x0;x<x0+RW;x++)if(grid[y][x]===4)fur++;
    if(l)for(let y=y0;y<y0+RH;y++)if(grid[y][x0-1]===1)l=false;
    if(u)for(let x=x0;x<x0+RW;x++)if(grid[y0-1][x]===1)u=false;
    if(l)theme[i]=theme[i-1];else if(u)theme[i]=theme[i-RX];
    else if(fur>=6)theme[i]='store';
    else{const near=[rx>0&&theme[i-1],ry>0&&theme[i-RX],rx>0&&ry>0&&theme[i-RX-1],ry>0&&rx<RX-1&&theme[i-RX+1]];
      const c=all.filter(k=>!near.includes(k)),mn=Math.min(...c.map(k=>cnt[k]||0));theme[i]=sp1(c.filter(k=>(cnt[k]||0)<=mn+1))}
    cnt[theme[i]]=(cnt[theme[i]]||0)+1}}
/* 地板 */
function paintFloor(m,x,y){if(MAPK===PARK)return pkFloor(m,x,y);if(MAPK)return shFloor(m,x,y);const t=THEMES[theme[roomOf(x,y)]],px=x*T,py=y*T,c=t.c,h=h2(x,y);
  if(t.f==='wood'||t.f==='plank'){const n=t.f==='wood'?4:3,q=T/n;for(let i=0;i<n;i++){const k=y*n+i,sh=Math.floor(h2(k,99)*3)*T/3|0;rc(m,c[Math.floor(h2((x*T+sh)/(T*2)|0,k)*c.length)],px,py+i*q,T,q);rc(m,'rgba(0,0,0,.28)',px,py+i*q,T,1);
      if((x+Math.floor(h2(k,99)*3))%2===0)rc(m,'rgba(0,0,0,.3)',px+(sh%T),py+i*q,1,q);
      rc(m,'rgba(255,225,190,.04)',px,py+i*q+1,T,1)}}
  else if(t.f==='check'){rc(m,c[(x+y)&1],px,py,T,T);rc(m,'rgba(255,255,255,.05)',px+1,py+1,T-2,1);rc(m,'rgba(0,0,0,.25)',px,py+T-1,T,1);rc(m,'rgba(0,0,0,.25)',px+T-1,py,1,T)}
  else if(t.f==='tile'){const q=T/2;for(let j=0;j<2;j++)for(let i=0;i<2;i++){rc(m,c[(h2(x*2+i,y*2+j)*c.length)|0],px+i*q,py+j*q,q,q);rc(m,'rgba(0,0,0,.3)',px+i*q,py+j*q,q,1);rc(m,'rgba(0,0,0,.3)',px+i*q,py+j*q,1,q);rc(m,'rgba(255,255,255,.06)',px+i*q+1,py+j*q+1,q-2,1)}}
  else{rc(m,c[(h*c.length)|0],px,py,T,T);const o=(y&1)*T/2;rc(m,'rgba(0,0,0,.35)',px,py,T,1);rc(m,'rgba(0,0,0,.35)',px+o,py,1,T);rc(m,'rgba(255,255,255,.05)',px,py+1,T,1)}
  if(h>.93){m.strokeStyle='rgba(0,0,0,.4)';m.lineWidth=1;m.beginPath();m.moveTo(px+6,py+4);m.lineTo(px+13,py+12);m.lineTo(px+11,py+18);m.lineTo(px+20,py+27);m.moveTo(px+13,py+12);m.lineTo(px+22,py+10);m.stroke()}}
/* 牆：頂面＋朝下的那一面有高度 */
const FACE=17;
function wallTheme(x,y){return THEMES[theme[roomOf(clamp(x,1,W-2),clamp(y,1,H-2))]]}
function paintWall(m,x,y){const px=x*T,py=y*T;
  rc(m,'#2b2632',px,py,T,T);if(h2(x,y)>.5)rc(m,'rgba(255,255,255,.018)',px,py,T,T);
  const d=!isW(x,y+1),u=!isW(x,y-1),l=!isW(x-1,y),r=!isW(x+1,y),E='#8a7d97';
  if(u){rc(m,E,px,py,T,2);rc(m,'rgba(0,0,0,.3)',px,py+2,T,1)}
  const hh=d?T-FACE:T;if(l){rc(m,E,px,py,2,hh)}if(r){rc(m,E,px+T-2,py,2,hh)}
  if(d){const t=wallTheme(x,y+1),fy=py+T-FACE;rc(m,E,px,fy-2,T,2);rc(m,t.w,px,fy,T,FACE);
    m.fillStyle='rgba(0,0,0,.16)';for(let i=0;i<4;i++)m.fillRect(px+i*8+2,fy,3,FACE-5);
    const g=m.createLinearGradient(0,fy,0,py+T);g.addColorStop(0,'rgba(255,255,255,.1)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.3)');m.fillStyle=g;m.fillRect(px,fy,T,FACE);
    rc(m,t.tr,px,py+T-5,T,4);rc(m,'rgba(0,0,0,.5)',px,py+T-1,T,1);rc(m,'rgba(0,0,0,.25)',px,py+T-5,T,1);
    if(l)rc(m,'rgba(0,0,0,.35)',px,fy,2,FACE);if(r)rc(m,'rgba(0,0,0,.35)',px+T-2,fy,2,FACE)}}
function paintAO(m,x,y){const px=x*T,py=y*T,G2=(x0,y0,x1,y1,a,rx,ry,rw,rh)=>{const g=m.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(rx,ry,rw,rh)};
  if(isW(x,y-1))G2(0,py,0,py+16,.6,px,py,T,16);if(isW(x-1,y))G2(px,0,px+11,0,.5,px,py,11,T);if(isW(x+1,y))G2(px+T,0,px+T-7,0,.35,px+T-7,py,7,T);if(isW(x,y+1))G2(0,py+T,0,py+T-6,.3,px,py+T-6,T,6)}
function paintTile(m,x,y){const v=grid[y][x];if(v===1){paintWall(m,x,y);return}
  const px=x*T,py=y*T;if(v===3){rc(m,'#123a26',px,py,T,T);rc(m,'#1f7a48',px+3,py+3,T-6,T-6);poly(m,[px+9,py+7,px+23,py+7,px+23,py+26,px+9,py+26],'#7dffb4');poly(m,[px+9,py+7,px+18,py+10,px+18,py+29,px+9,py+26],'#2a9a5c');return}
  paintFloor(m,x,y)}
/* 家具：每件剛好一格，上面是頂面、下面是正面，稜角造型 */
function box(m,x,y,w,h,top,front,fh){poly(m,[x,y,x+w,y,x+w,y+h-fh,x,y+h-fh],top);rc(m,front,x,y+h-fh,w,fh);rc(m,'rgba(255,240,220,.22)',x,y,w,1);rc(m,'rgba(0,0,0,.35)',x,y+h-fh,w,1);m.strokeStyle='rgba(8,4,10,.8)';m.lineWidth=1;m.strokeRect(x+.5,y+.5,w-1,h-1)}
const candle=(m,x,y)=>{rc(m,'#e8dcc0',x-1,y-5,3,6);poly(m,[x+.5,y-11,x+2.5,y-7,x+.5,y-5,x-1.5,y-7],'#ffc860');GLOW.push([x,y-6,'255,170,80',46,.3])};
let GLOW=[];
const FUR={
  books(m){box(m,1,0,30,31,'#4a2f20','#39241a',22);for(let j=0;j<2;j++){rc(m,'#170f0c',3,11+j*10,26,8);let x=3;while(x<27){const w=2+(sr()*2|0),h=5+(sr()*3|0);rc(m,sp1(['#8c3b34','#3f6b58','#4a5a8c','#a8843f','#6d4a78','#8a7a62']),x,19+j*10-h,Math.min(w,29-x),h);x+=w+(sr()<.15?2:.5)}}},
  desk(m){box(m,1,4,30,25,'#7a5236','#523622',9);rc(m,'#3b2618',4,22,10,5);rc(m,'#3b2618',18,22,10,5);rc(m,'#c9a35a',8,24,2,1);rc(m,'#c9a35a',22,24,2,1);poly(m,[6,8,16,6,18,14,8,16],'#d8ccb0');rc(m,'#8d8168',9,9,6,1);rc(m,'#8d8168',10,12,6,1);candle(m,25,15)},
  clock(m){box(m,7,0,18,31,'#5a3a24','#472c1b',26);poly(m,[11,7,21,7,23,9,23,15,21,17,11,17,9,15,9,9],'#d9cda8','#2a1a10');m.strokeStyle='#2a1a10';m.lineWidth=1.2;m.beginPath();m.moveTo(16,8.5);m.lineTo(16,12);m.lineTo(19,13.5);m.stroke();rc(m,'#1b110b',12,20,8,9);rc(m,'#c9a35a',15,20,2,5);poly(m,[16,24,19,26,16,28.5,13,26],'#d8b05c')},
  stove(m){box(m,1,2,30,28,'#5b5d63','#3d3f45',13);for(const[a,b]of[[5,4],[18,4]]){poly(m,[a+2,b,a+7,b,a+9,b+2,a+9,b+6,a+7,b+8,a+2,b+8,a,b+6,a,b+2],'#22232a','#8a3a2a')}rc(m,'#191a1f',5,20,22,8);rc(m,'#9a4a24',7,24,18,3);rc(m,'#c8c8cc',5,18,22,1);GLOW.push([16,26,'255,110,50',36,.22])},
  sink(m){box(m,1,3,30,27,'#8b8f8e','#6a5a44',11);rc(m,'#3f4a4c',6,6,20,9);rc(m,'#5d6d70',8,8,16,6);rc(m,'#c6cccc',15,3,2,6);rc(m,'#4d3f2e',4,21,11,7);rc(m,'#4d3f2e',17,21,11,7)},
  fridge(m){box(m,3,0,26,31,'#b9bfb6','#98a098',24);rc(m,'#6f776f',3,15,26,1);rc(m,'#4c524c',25,9,2,5);rc(m,'#4c524c',25,18,2,7);poly(m,[8,19,13,22,11,28,9,24],'#6d1a20')},
  counter(m){box(m,1,3,30,27,'#8f8468','#5f5038',11);rc(m,'#483c2a',4,21,24,7);rc(m,'#b9a57c',5,6,12,8);poly(m,[20,5,26,5,24,13,21,13],'#c8ccd0');rc(m,'#3a2418',21,13,3,4);poly(m,[7,8,12,7,13,11,9,12],'#7a1f24')},
  bed(m){box(m,3,0,26,31,'#5b3a28','#442a1c',4);rc(m,'#c9c2ba',5,3,22,24);rc(m,'#e6dfd6',7,4,18,7);rc(m,'#5a3f73',5,13,22,14);poly(m,[5,13,27,13,27,17,18,16,5,18],'#77589a');poly(m,[14,20,20,19,23,23,18,26,13,24],'#6e1a24')},
  wardrobe(m){box(m,2,0,28,31,'#5c3c2a','#48301f',25);rc(m,'#36220f',15.5,7,1,23);m.strokeStyle='#33200f';m.strokeRect(5.5,9.5,7,18);m.strokeRect(19.5,9.5,7,18);rc(m,'#caa45c',13,18,1.5,3);rc(m,'#caa45c',17.5,18,1.5,3);poly(m,[15,7,17,7,18,30,14,30],'#0a0608')},
  vanity(m){box(m,2,10,28,20,'#7d5a4a','#573c30',9);poly(m,[9,0,23,0,26,3,26,13,6,13,6,3],'#a88c52');poly(m,[10,2,22,2,24,4,24,12,8,12,8,4],'#7d95a5');poly(m,[12,3,16,3,11,11,9,11],'rgba(255,255,255,.35)');m.strokeStyle='#1c2630';m.lineWidth=.8;m.beginPath();m.moveTo(17,2);m.lineTo(15,7);m.lineTo(20,12);m.moveTo(15,7);m.lineTo(9,9);m.stroke();rc(m,'#36241b',7,23,18,4)},
  tub(m){poly(m,[4,1,28,1,31,5,31,27,28,31,4,31,1,27,1,5],'#c5cdca','#20282a');poly(m,[7,5,25,5,27,8,27,24,25,27,7,27,5,24,5,8],'#5f7f84');poly(m,[7,12,25,10,27,14,27,24,25,27,7,27,5,24,5,14],'#6b2630');poly(m,[9,15,20,14,22,17,12,19],'#8a3540');rc(m,'#8a9698',14,1,4,6)},
  basin(m){box(m,4,8,24,22,'#cdd4d1','#8f9b9a',10);poly(m,[9,11,23,11,24,13,22,18,10,18,8,13],'#4c6367');rc(m,'#7d898b',15,7,2,6);poly(m,[8,0,24,0,24,7,8,7],'#7892a0','#2a3436');poly(m,[11,1,15,1,12,6,9,6],'rgba(255,255,255,.35)')},
  toilet(m){box(m,7,0,18,10,'#d2d8d4','#9aa5a3',4);poly(m,[10,10,22,10,25,14,25,23,21,29,11,29,7,23,7,14],'#dfe4df','#2a3232');poly(m,[12,13,20,13,22,16,22,22,19,26,13,26,10,22,10,16],'#3a4a4c')},
  table(m){box(m,1,3,30,27,'#8a5a36','#57361f',7);rc(m,'rgba(120,28,36,.85)',1,10,30,8);poly(m,[6,6,10,6,12,8,12,12,10,14,6,14,4,12,4,8],'#d8d2c4','#5b5348');poly(m,[22,8,26,8,28,10,28,14,26,16,22,16,20,14,20,10],'#d8d2c4','#5b5348');rc(m,'#b8bcc0',14,6,1,8);candle(m,16,18);rc(m,'#3a2416',4,25,4,5);rc(m,'#3a2416',24,25,4,5)},
  cabinet(m){box(m,1,0,30,31,'#6a4128','#50301d',24);for(const a of[4,17]){rc(m,'#24333a',a,10,11,10);rc(m,'#d5cfc2',a+1,16,3,4);rc(m,'#d5cfc2',a+6,15,3,5);poly(m,[a,10,a+4,10,a,16],'rgba(255,255,255,.25)')}rc(m,'#3a2214',4,22,24,7);rc(m,'#caa45c',15,24,2,2)},
  candles(m){box(m,6,12,20,18,'#4b4350','#332d38',8);for(const[a,b]of[[10,18],[16,14],[22,18]])candle(m,a,b)},
  sofa(m){box(m,0,1,32,29,'#6e2836','#4e1b27',8);rc(m,'#85384a',5,10,10.5,12);rc(m,'#85384a',16.5,10,10.5,12);rc(m,'#7a2f40',0,6,5,18);rc(m,'#7a2f40',27,6,5,18);rc(m,'rgba(0,0,0,.3)',5,9,22,2);poly(m,[19,13,24,12,25,18,21,19],'#c7b48c')},
  piano(m){box(m,1,0,30,31,'#1f1a24','#15111a',13);rc(m,'#eae4d6',3,14,26,6);for(let i=0;i<13;i++){rc(m,'#8a8478',3+i*2,14,.5,6);if(i%7!==2&&i%7!==6)rc(m,'#17131a',4.3+i*2,14,1.2,3.5)}poly(m,[9,3,22,3,23,10,8,10],'#d6cba9');rc(m,'#75694c',10,5,11,.8);rc(m,'#75694c',10,7,11,.8);rc(m,'#7d1a22',16,15,1.5,8)},
  fire(m){box(m,0,0,32,31,'#6b5c58','#574a48',25);for(let j=0;j<4;j++)for(let i=0;i<4;i++)rc(m,'rgba(0,0,0,.18)',(i*8+(j&1)*4)%32,8+j*6,7,1);poly(m,[7,31,7,16,11,12,21,12,25,16,25,31],'#120a0a');poly(m,[9,30,12,21,14,25,16,16,19,24,21,20,23,30],'#e0702a');poly(m,[12,30,14,25,16,21,18,26,20,30],'#ffd070');rc(m,'#8d7b72',0,5,32,3);GLOW.push([16,26,'255,130,50',84,.42])},
  crate(m){box(m,2,2,28,28,'#8a6540','#64472b',12);m.strokeStyle='#4a321c';m.lineWidth=2;m.beginPath();m.moveTo(4,4);m.lineTo(28,16);m.moveTo(28,4);m.lineTo(4,16);m.stroke();rc(m,'#7a5836',2,18,28,3);rc(m,'#7a5836',2,27,28,3);rc(m,'#7a5836',2,18,3,12);rc(m,'#7a5836',27,18,3,12)},
  barrel(m){poly(m,[9,1,23,1,28,6,29,24,25,31,7,31,3,24,4,6],'#6b4a2c','#1b100a');poly(m,[10,2,22,2,26,6,22,11,10,11,6,6],'#8e6640','#3a2414');rc(m,'#77787c',3.5,15,25,2.5);rc(m,'#77787c',4,24,24,2.5);for(const a of[10,16,22])rc(m,'rgba(0,0,0,.25)',a,12,1,18)},
  shelf(m){box(m,1,0,30,31,'#5d4c38','#2c2218',25);for(const b of[14,22,29])rc(m,'#6e5a42',1,b,30,2);rc(m,'#7d8c70',5,9,4,5);rc(m,'#a08a58',12,8,5,6);rc(m,'#8a4038',21,10,6,4);rc(m,'#59708a',7,17,7,5);rc(m,'#9c9c98',19,16,4,6);rc(m,'#86643a',10,24,12,5)},
  chest(m){box(m,2,6,28,23,'#6a4524','#52341a',12);rc(m,'#a88a44',7,6,3,23);rc(m,'#a88a44',22,6,3,23);rc(m,'#d8b85c',14,15,4,6);rc(m,'#20140a',15.5,17,1,2.5)},
  coffin(m){poly(m,[10,0,22,0,29,9,24,31,8,31,3,9],'#4a2f22','#120a08',1.5);poly(m,[11,2,21,2,26.5,9.5,22,28,10,28,5.5,9.5],'#6a4632');rc(m,'#b9a468',15,6,2,15);rc(m,'#b9a468',11,10,10,2);poly(m,[8,28,24,28,24,31,8,31],'#311e15')},
  statue(m){box(m,4,17,24,14,'#7f8290','#5c5f6d',8);poly(m,[9,20,8,11,12,7,12,3,15,0,18,0,20,3,20,7,24,11,23,20],'#a4a8b6','#2b2d38');poly(m,[16,0,18,0,20,3,20,7,24,11,23,20,17,20],'#7d8191');rc(m,'#23242e',13.5,3.5,1.6,1.6);rc(m,'#23242e',17,3.5,1.6,1.6);poly(m,[14,5,15,5,15,11,14,9],'#7a1a24')}};
function paintProp(m,x,y,k){m.save();m.translate(x*T,y*T);poly(m,[2,6,30,6,37,12,37,30,31,36,4,35],'rgba(0,0,0,.38)');FUR[k](m);m.restore();for(const g of GLOW)if(!g.w){g[0]+=x*T;g[1]+=y*T;g.w=1}}
/* 地上的裝飾：不會擋路 */
function splat(m,x,y,s,c){const n=11,p=[];for(let i=0;i<n;i++){const a=i/n*6.283,q=s*(.45+sr()*.65);p.push(x+Math.cos(a)*q*1.3,y+Math.sin(a)*q)}poly(m,p,c);for(let i=0;i<5;i++){const a=sr()*6.28,d=s*(1.2+sr()*.9),q=1+sr()*2;poly(m,[x+Math.cos(a)*d*1.3,y+Math.sin(a)*d-q,x+Math.cos(a)*d*1.3+q,y+Math.sin(a)*d,x+Math.cos(a)*d*1.3,y+Math.sin(a)*d+q,x+Math.cos(a)*d*1.3-q,y+Math.sin(a)*d],c)}}
function renderMap(){if(MAPK===PARK)return renderPark();if(MAPK)return renderShrine();
  planThemes();GLOW=[];mapCv=document.createElement('canvas');mapCv.width=W*T*MS;mapCv.height=H*T*MS;const m=mapCv.getContext('2d');m.setTransform(MS,0,0,MS,0,0);
  const fl=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&grid[y][x]!==1,each=f=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)f(x,y,grid[y][x])};
  each((x,y,v)=>{if(v!==1)paintFloor(m,x,y)});
  // 地毯、血跡、紙張：只畫在地板上（牆之後會蓋過去）
  for(let i=0;i<RX*RY;i++){const x0=(i%RX*(RW+1)+1)*T,y0=((i/RX|0)*(RH+1)+1)*T,w=RW*T,h=RH*T,t=THEMES[theme[i]];
    if(t.rug&&sr()<.85){const a=x0+T*1.5,b=y0+T*1.6,c=w-T*3,d=h-T*3.2;m.globalAlpha=.8;rc(m,t.rug,a,b,c,d);m.globalAlpha=1;m.strokeStyle='rgba(214,176,110,.45)';m.lineWidth=2;m.strokeRect(a+5,b+5,c-10,d-10);m.lineWidth=1;m.strokeRect(a+9,b+9,c-18,d-18);
      m.fillStyle='rgba(214,176,110,.35)';for(let q=a+2;q<a+c-2;q+=5){}for(let q=b+2;q<b+d-2;q+=5){m.fillRect(a-3,q,3,2);m.fillRect(a+c,q,3,2)}
      const cx=a+c/2,cy=b+d/2;poly(m,[cx,cy-24,cx+34,cy,cx,cy+24,cx-34,cy],null,'rgba(214,176,110,.4)',2);poly(m,[cx,cy-13,cx+19,cy,cx,cy+13,cx-19,cy],'rgba(214,176,110,.18)');
      poly(m,[a+c-22,b+d+1,a+c+1,b+d-16,a+c+1,b+d+1],t.c[0])}
    const X=()=>x0+T*.7+sr()*(w-T*1.4),Y=()=>y0+T*.7+sr()*(h-T*1.4);
    if(sr()<.5){const x=X(),y=Y();splat(m,x,y,8+sr()*9,'rgba(92,14,22,.72)');if(sr()<.5){const a=sr()*6.28;for(let k=1;k<7;k++)poly(m,[x+Math.cos(a)*k*13-2,y+Math.sin(a)*k*13-3,x+Math.cos(a)*k*13+3,y+Math.sin(a)*k*13-1,x+Math.cos(a)*k*13+1,y+Math.sin(a)*k*13+3],`rgba(92,14,22,${.7-k*.08})`)}}
    for(let k=0;k<3;k++)if(sr()<.5)splat(m,X(),Y(),6+sr()*10,'rgba(8,6,10,.22)');
    if(['study','bedroom','store','parlor'].includes(theme[i]))for(let k=0;k<3;k++){const x=X(),y=Y(),a=sr()*3;m.save();m.translate(x,y);m.rotate(a);rc(m,'rgba(196,184,154,.55)',-4,-5,8,10);rc(m,'rgba(60,50,40,.5)',-3,-3,6,.8);rc(m,'rgba(60,50,40,.5)',-3,-.5,5,.8);m.restore()}
    if(['kitchen','bath','dining','chapel'].includes(theme[i]))for(let k=0;k<5;k++){const x=X(),y=Y(),q=1.5+sr()*3;poly(m,[x,y-q,x+q,y+q*.5,x-q*.8,y+q],'rgba(200,205,205,.4)')}}
  each((x,y,v)=>{if(v!==1)paintAO(m,x,y)});
  // 門檻
  each((x,y,v)=>{if(v!==0)return;const V=x%(RW+1)===0,Z=y%(RH+1)===0;if(V===Z)return;let a=0,b=0;if(V){while(!isW(x,y-a-1))a++;while(!isW(x,y+b+1))b++}else{while(!isW(x-a-1,y))a++;while(!isW(x+b+1,y))b++}const n=a+b<2;if(!n)return;
    if(V){rc(m,'#5d4530',x*T+9,y*T,14,T);rc(m,'#7d6044',x*T+9,y*T,2,T);rc(m,'rgba(0,0,0,.4)',x*T+22,y*T,1,T)}else{rc(m,'#5d4530',x*T,y*T+9,T,14);rc(m,'#7d6044',x*T,y*T+9,T,2);rc(m,'rgba(0,0,0,.4)',x*T,y*T+22,T,1)}});
  each((x,y,v)=>{if(v===1)paintWall(m,x,y);else if(v===3)paintTile(m,x,y)});
  // 牆面：最上排是破窗與月光，其他是畫、燭台、抓痕
  each((x,y,v)=>{if(v!==1||!fl(x,y+1)||isW(x-1,y+1)||isW(x+1,y+1))return;const q=h2(x*3+1,y*7+5),px=x*T,fy=y*T+T-FACE;
    if(y===0){if(x%4!==2)return;rc(m,'#2a2230',px+5,fy-3,22,16);rc(m,'#7f9cc4',px+7,fy-1,18,12);poly(m,[px+12,fy-1,px+18,fy+4,px+15,fy+7,px+20,fy+11,px+25,fy+11,px+25,fy-1],'#1c2740');rc(m,'#2a2230',px+15,fy-1,2,12);rc(m,'#2a2230',px+7,fy+4,18,1.5);
      for(const[a,b,c,d]of[[7,15,0,0],[17,25,1,1]]){const s=14;poly(m,[px+a,py(y),px+b,py(y),px+b+s+18,py(y)+92,px+a+s+6,py(y)+92],'rgba(150,185,240,.13)')}
      GLOW.push([px+16,fy+8,'130,170,240',56,.2]);GLOW[GLOW.length-1].w=1;return}
    if(q<.1){rc(m,'#a07e42',px+7,fy-3,18,14);rc(m,'#1e1a22',px+9,fy-1,14,10);poly(m,[px+12,fy+9,px+13,fy+4,px+14,fy+1,px+18,fy+1,px+19,fy+4,px+20,fy+9],'#8f8577');rc(m,'#c22',px+14,fy+3,1.4,1.4);rc(m,'#c22',px+17,fy+3,1.4,1.4)}
    else if(q<.17){rc(m,'#8a6a34',px+14,fy+3,4,6);candle(m,px+15.5,fy+4);GLOW[GLOW.length-1].w=1}
    else if(q<.22){m.strokeStyle='rgba(20,6,10,.75)';m.lineWidth=1.6;for(let i=0;i<4;i++){m.beginPath();m.moveTo(px+9+i*4,fy+1);m.lineTo(px+6+i*4,fy+11);m.stroke()}}
    else if(q<.27)poly(m,[px+6,fy+2,px+13,fy,px+17,fy+3,px+26,fy+1,px+24,fy+4,px+21,fy+11,px+19,fy+5,px+13,fy+6,px+11,fy+12,px+9,fy+5],'rgba(110,16,26,.85)')});
  // 角落蜘蛛網
  each((x,y,v)=>{if(v!==0||!isW(x,y-1)||h2(x+9,y+3)>.4)return;const L=isW(x-1,y),R=isW(x+1,y);if(L===R)return;m.save();m.translate(L?x*T:x*T+T,y*T);if(R)m.scale(-1,1);m.strokeStyle='rgba(210,210,225,.4)';m.lineWidth=.8;for(const[a,b]of[[25,2],[20,12],[12,20],[2,25]]){m.beginPath();m.moveTo(0,0);m.lineTo(a,b);m.stroke()}for(const k of[.4,.65,.9]){m.beginPath();m.moveTo(25*k,2*k);m.lineTo(18*k,11*k);m.lineTo(11*k,18*k);m.lineTo(2*k,25*k);m.stroke()}m.restore()});
  const last={};each((x,y,v)=>{if(v!==4)return;const i=roomOf(x,y),p=THEMES[theme[i]].p,k=last[i]===undefined?(sr()*p.length|0):(last[i]+1)%p.length;last[i]=k;paintProp(m,x,y,p[k])});
  m.globalCompositeOperation='lighter';for(const[x,y,c,R,a]of GLOW){const g=m.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);m.fillStyle=g;m.fillRect(x-R,y-R,R*2,R*2)}m.globalCompositeOperation='source-over';
  memCv=document.createElement('canvas');memCv.width=W*T/2;memCv.height=H*T/2;memX=memCv.getContext('2d');memX.setTransform(.5,0,0,.5,0,0);memT=0;
  miniBase=document.createElement('canvas');miniBase.width=W;miniBase.height=H;const n=miniBase.getContext('2d');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=grid[y][x];n.fillStyle=v===1?'#120d18':v===4?'#2b2328':MINI[theme[roomOf(x,y)]];n.fillRect(x,y,1,1)}
}
const py=y=>y*T+T;
