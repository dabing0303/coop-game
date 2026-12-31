/* ========== 任務 ==========
   每次從 MK 抽一個，全場一起做。lim 時限（秒）、n 要完成幾個、obj 場上的東西 */
const MIS={
  lever:{name:'同時拉下 3 支拉桿',how:'分頭站到拉桿旁按住，放開後還會撐 5 秒',lim:80,n:3,ic:'lever',c:'#ffb347'},
  crate:{name:'把 3 箱供品搬到祭壇',how:'靠近按一下搬起來，搬的時候走得慢',lim:100,n:3,ic:'crate',c:'#ffb347'},
  piece:{name:'撿 4 塊鑰匙碎片送到大門',how:'走過去就撿起來，送到大門才算',lim:95,n:4,ic:'key',c:'#7fe0ff'},
  evac:{name:'離開詛咒區',how:'倒數結束時還在紅色區域裡的人會被抓走',lim:35,n:1,ic:'evac',c:'#ff5a70'},
  coffin:{name:'封住 2 口棺材',how:'在旁邊按住，多人一起比較快。沒封住就會多一隻鬼',lim:70,n:2,ic:'coffin',c:'#c58bff'},
  charm:{name:'用符咒封住 1 隻鬼',how:'撿符咒，瞄準鬼丟出去',lim:90,n:1,ic:'charm',c:'#ffe08c'}};
const MK=Object.keys(MIS);
const ITM={shoe:{name:'跑鞋',c:'#7fe0ff',tip:'加速 3.5 秒'},smoke:{name:'煙霧彈',c:'#c9c1d6',tip:'鬼看不穿煙霧'},charm:{name:'符咒',c:'#ffe08c',tip:'打中鬼，讓他定住 4 秒'}},IK=Object.keys(ITM);
/* ---------- 在地圖上加牢房和櫃子 ---------- */
let CLO=[],JAIL=null;
function addFixtures(){
  const r=rooms[MAPK===PARK?PROOM:pick([2*RX+2,2*RX+3,3*RX+2,3*RX+3])],{x0,y0}=r;
  for(let y=y0;y<y0+RH;y++)for(let x=x0;x<x0+RW;x++)grid[y][x]=0;
  if(OB)for(let y=y0;y<y0+RH;y++)for(let x=x0;x<x0+RW;x++){OB[y][x]=' ';FL[y][x]='p'}
  const bars=[];for(let y=y0+1;y<=y0+4;y++)for(let x=x0+2;x<=x0+6;x++)if(y===y0+1||y===y0+4||x===x0+2||x===x0+6){grid[y][x]=4;bars.push([x,y])}
  JAIL={x:(x0+4)*T+T/2,y:(y0+3)*T,x0:x0+3,y0:y0+2,w:3,h:2,bars,lx:(x0+4)*T+T/2,ly:(y0+5)*T+T/2,r};
  /* 櫃子：背靠牆、前面走得到，不能擋住路 */
  CLO=[];const start=rooms[0].cy*W+rooms[0].cx,inJail=(x,y)=>x>=x0&&x<x0+RW&&y>=y0&&y<y0+RH,caged=(x,y)=>x>x0+2&&x<x0+6&&y>y0+1&&y<y0+4,c=[];
  const ok=()=>{gridVer++;const d=bfsRaw(start);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(grid[y][x]===0&&d[y*W+x]<0&&!caged(x,y))return false;return true};
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if((x-OF)%(RW+1)&&(y-OF)%(RH+1)&&!inJail(x,y)&&grid[y][x]!==1&&(MAPK!==PARK||OB[y][x]===' '&&!'CUms='.includes(FL[y][x]))&&grid[y-1][x]===1&&grid[y+1][x]===0&&!(x===rooms[0].cx&&y===rooms[0].cy))c.push([x,y]);
  shuffle(c);if(MAPK)c.sort((a,b)=>'WFZ'.includes(OB[b[1]-1][b[0]])-'WFZ'.includes(OB[a[1]-1][a[0]]));      // 神社：先放在建築和土牆邊，不夠才放樹下
  for(const gap of[6,4,2.5])for(const[x,y]of c){if(CLO.length>=N_CLOSET)break;if(CLO.some(o=>Math.hypot(o.tx-x,o.ty-y)<gap))continue;const old=grid[y][x];grid[y][x]=4;
    if(D4.some(([dx,dy])=>grid[y+dy][x+dx]===0&&D4.filter(([a,b])=>grid[y+dy+b][x+dx+a]===0).length<1)||!ok()){grid[y][x]=old;continue}if(OB)OB[y][x]=' ';CLO.push({tx:x,ty:y,x:x*T+T/2,y:(y+1)*T+T/2,by:-1,fx:0})}
  gridVer++}
function paintFixtures(){const m=mapCv.getContext('2d');
  for(const o of CLO){paintFloor(m,o.tx,o.ty);paintAO(m,o.tx,o.ty);m.save();m.translate(o.tx*T,o.ty*T);closetArt(m,0);m.restore()}
  for(let y=JAIL.y0;y<JAIL.y0+JAIL.h;y++)for(let x=JAIL.x0;x<JAIL.x0+JAIL.w;x++){rc(m,'rgba(20,14,26,.55)',x*T,y*T,T,T)}
  for(const[x,y]of JAIL.bars){paintFloor(m,x,y);rc(m,'rgba(20,14,26,.55)',x*T,y*T,T,T);const v=(x===JAIL.x0-1||x===JAIL.x0+JAIL.w)&&y>=JAIL.y0&&y<JAIL.y0+JAIL.h;
    if(v){rc(m,'#120c14',x*T+11,y*T,10,T);for(let i=0;i<4;i++)rc(m,'#7f8694',x*T+12,y*T+i*8,8,3)}
    else{rc(m,'rgba(0,0,0,.4)',x*T,y*T+25,T,5);for(let i=0;i<4;i++){rc(m,'#120c14',x*T+i*8+1,y*T+2,6,25);rc(m,'#8a92a0',x*T+i*8+2,y*T+2,3,24);rc(m,'#c0c6d2',x*T+i*8+2,y*T+2,1,24)}rc(m,'#120c14',x*T,y*T+3,T,6);rc(m,'#6a7180',x*T,y*T+4,T,4);rc(m,'#120c14',x*T,y*T+20,T,5);rc(m,'#6a7180',x*T,y*T+21,T,3)}}
  const n=miniBase.getContext('2d');for(const[x,y]of JAIL.bars){n.fillStyle='#8a92a0';n.fillRect(x,y,1,1)}for(const o of CLO){n.fillStyle='#8a5a36';n.fillRect(o.tx,o.ty,1,1)}}
/* 櫃子：比一般家具高、有兩扇門；open 0 關著、1 打開 */
function closetArt(m,open){const O='#120a08';poly(m,[2,28,30,28,36,32,34,36,6,36],'rgba(0,0,0,.45)');poly(m,[1,-8,31,-8,31,31,1,31],'#6b4426',O,1.5);rc(m,'#8a5c34',2,-7,28,5);rc(m,'#a87546',2,-7,28,1.5);rc(m,'#3a2212',3,-1,26,30);
  if(open<.5){for(const x of[4,17]){rc(m,'#7d5230',x,0,11,28);rc(m,'#5a3820',x+2,3,7,9);rc(m,'#5a3820',x+2,15,7,10);for(let i=0;i<3;i++)rc(m,'#2a180c',x+2.5,4.5+i*2.6,6,1)}rc(m,'#e0b860',13,13,1.6,4);rc(m,'#e0b860',17.6,13,1.6,4)}
  else{rc(m,'#0d0709',4,0,24,28);poly(m,[4,0,-3,3,-3,31,4,28],'#7d5230',O,1);poly(m,[28,0,35,3,35,31,28,28],'#7d5230',O,1)}rc(m,'#2a180c',2,28.5,28,2.5)}
