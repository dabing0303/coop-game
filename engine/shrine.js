/* ========== 神社地圖 ==========
   grid 跟洋館一樣給規則用（0 地板、1 牆、3 出口、4 擋路但人看得過去），多一種 5：擋路但誰都看得過去（水池、柵欄）。
   外觀另外放兩張表：FL 每格的地面、OB 擋路的東西是什麼，跟 grid 一起傳給朋友。
   格局：鳥居 → 參道 → 廣場 → 主殿（大神像）連成主線，方向和轉彎每場不同；其餘地方切成大小不一的區塊，再抽要放什麼。
   rooms 還是 6×6 個區，每一區的中心一定走得到，出生點、AI 巡邏、基地都靠它 */
const FLOORS={c:'紅毯',g:'草地',p:'碎石',s:'石板',w:'木地板',t:'榻榻米',b:'橋',d:'竹林的土',k:'墓地的土',r:'枯山水',h:'鳥居通道（橫）',v:'鳥居通道（直）'};
/* 神像前祈福的位置 */
let PRAY=null;
function shrineBody(start){
  FL=Array.from({length:H},()=>Array(W).fill('g'));OB=Array.from({length:H},()=>Array(W).fill(' '));
  const inn=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1,keep=new Uint8Array(W*H),chance=p=>Math.random()<p;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(inn(x,y))grid[y][x]=0;else{grid[y][x]=1;OB[y][x]='F'}}
  for(const r of rooms)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)keep[(r.cy+j)*W+r.cx+i]=1;
  const put=(x,y,k,v=1,force)=>{if(!inn(x,y)||keep[y*W+x]&&!force)return;grid[y][x]=v;OB[y][x]=k},clr=(x,y,f)=>{if(!inn(x,y))return;grid[y][x]=0;OB[y][x]=' ';if(f)FL[y][x]=f};
  const each=(z,f)=>{for(let y=z.y0;y<=z.y1;y++)for(let x=z.x0;x<=z.x1;x++)f(x,y)},floor=(z,k)=>each(z,(x,y)=>{FL[y][x]=k});
  /* 主線的座標：u 是左右、v 是從主殿往外數，再依方向轉成真正的位置。主殿在上、左、右（dir 0、2、3）；不放下面，不然人會走在神像背後 */
  const dir=pick([0,2,3]),C=(u,v)=>dir===0?[u,v]:dir===2?[v,u]:[5-v,u],P=(u,v)=>(dir===0?[u*10,v*8]:dir===2?[v*10,u*8]:[W-1-v*10,u*8]).map(Math.round);
  const own=Array(36).fill(null),zones=[],zone=(kind,a,b,c,d)=>{const z={kind,a:Math.min(a,c),b:Math.min(b,d),c:Math.max(a,c),d:Math.max(b,d)};z.n=(z.c-z.a+1)*(z.d-z.b+1);z.x0=z.a*10+1;z.x1=z.c*10+9;z.y0=z.b*8+1;z.y1=z.d*8+7;for(let j=z.b;j<=z.d;j++)for(let i=z.a;i<=z.c;i++)own[j*6+i]=z;zones.push(z);return z},main=(k,u0,v0,u1,v1)=>zone(k,...C(u0,v0),...C(u1,v1));
  /* 主殿避開人類的出生區（左上角） */
  const c=dir===3?rnd(1,3):rnd(2,3),bend=chance(.55)?pick([-1,1]):0,bv=bend?rnd(4,5):6;
  main('hall',c,0,c+1,1);main('plaza',Math.max(0,c-rnd(0,1)),2,Math.min(5,c+1+rnd(0,1)),2);main('sando',c,3,c+1,bv-1);if(bend)main('sando',c+bend,bv,c+1+bend,5);
  /* 其餘切成 1～4 區大的區塊 */
  for(const i of shuffle([...Array(36).keys()])){if(own[i])continue;const x=i%6,y=(i/6)|0;for(const[w,h]of shuffle([[2,2],[2,1],[1,2],[2,1],[1,2]]).concat([[1,1]])){const sx=pick([1,-1]),sy=pick([1,-1]),x2=x+sx*(w-1),y2=y+sy*(h-1);if(x2<0||y2<0||x2>5||y2>5)continue;let ok=true;for(let j=Math.min(y,y2);j<=Math.max(y,y2);j++)for(let k=Math.min(x,x2);k<=Math.max(x,x2);k++)if(own[j*6+k])ok=false;if(ok){zone('',x,y,x2,y2);break}}}
  const FIT={bamboo:[1,4],grave:[1,4],forest:[1,4],pond:[1,2],house:[1,2],senbon:[2,4],kagura:[1,2],ema:[1,2],garden:[1,2],well:[1,1],bell:[1,2],sacred:[1,4],inari:[1,2]};
  const deck=['house',...shuffle(['bamboo','grave','pond','senbon','sacred','well']).slice(0,5),...shuffle(['bamboo','grave','pond','forest','kagura','ema','garden','house','senbon','bell','inari','well','sacred']),...shuffle(['forest','bamboo','grave','forest'])];
  for(const z of zones.filter(z=>!z.kind).sort((a,b)=>b.n-a.n)){let i=deck.findIndex(k=>z.n>=FIT[k][0]&&z.n<=FIT[k][1]);z.kind=i<0?'forest':deck.splice(i,1)[0]}
  /* 建築：四面有牆，門開 2～3 格寬。sides 是一定要有門的方向，其他方向隨機 */
  const build=(z,o)=>{const x0=z.x0+1,y0=z.y0+1,x1=z.x1-1,y1=z.y1-1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){FL[y][x]=o.f;if(x===x0||x===x1||y===y0||y===y1)put(x,y,'W')}
    const D=shuffle(['n','s','w','e']);for(const s of['n','s','w','e'])if(o.doors>=4||D.indexOf(s)<o.doors||chance(.25)){const hz=s==='n'||s==='s',L=hz?x1-x0:y1-y0,w=L>6?rnd(2,3):2,times=L>13?2:1;for(let t=0;t<times;t++){const lo=1+Math.floor(L/times*t),hi=Math.floor(L/times*(t+1))-w,p=o.mid&&times===1?Math.round((L-w+1)/2):rnd(lo,Math.max(lo,hi));for(let k=0;k<w;k++)hz?clr(x0+p+k,s==='n'?y0:y1,o.f):clr(s==='w'?x0:x1,y0+p+k,o.f)}}
    return{x0,y0,x1,y1}};
  const split=(b,n)=>{const wide=b.x1-b.x0>=b.y1-b.y0,L=wide?b.x1-b.x0:b.y1-b.y0;for(let i=1;i<=n;i++){const p=Math.round(L*i/(n+1))+rnd(-1,1),S=wide?b.y1-b.y0:b.x1-b.x0,gap=rnd(1,Math.max(1,S-2));for(let k=1;k<S;k++)if(k!==gap&&k!==gap+1)wide?put(b.x0+p,b.y0+k,'W'):put(b.x0+k,b.y0+p,'W')}};
  const block=(x,y,w,h,k,v)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,k,v,1)};
  const lamps=(z,n)=>{for(let i=0;i<n;i++)put(rnd(z.x0+1,z.x1-1),rnd(z.y0+1,z.y1-1),'L',4)};
  const PAINT={
    /* 主殿：最裡面是碎裂的大神像（3×2 格，後面留 2 格可以繞），前面是賽錢箱和祈福的位置，兩側是柱子 */
    hall(z){floor(z,'p');const b=build(z,{f:'w',doors:4}),mx=(b.x0+b.x1)>>1,my=(b.y0+b.y1)>>1,sx=mx-1,sy=b.y0+3;
      for(let k=-2;k<=2;k++)dir?clr(dir===2?b.x1:b.x0,my+k,'w'):clr(mx+k,b.y1,'w');
      for(const x of[mx-6,mx-3,mx+3,mx+6])for(const y of dir?[sy+1,sy+7]:[sy+1,sy+4,sy+7])put(x,y,'P');
      for(let y=0;y<2;y++)for(let x=0;x<3;x++)put(sx+x,sy+y,'N',1,1);
      for(let k=-1;k<=1;k++)put(mx+k,sy+2,k?'a':'$',4,1);
      /* 紅毯從大門鋪到神像前 */
      const X=dir===0?[mx-1,mx+1]:dir===2?[mx-1,b.x1]:[b.x0,mx+1],Y=dir?my+2:b.y1;for(let y=sy+3;y<=Y;y++)for(let x=X[0];x<=X[1];x++)clr(x,y,'c');
      PRAY={tx:mx-1,ty:sy+3,x:mx*T+16,y:(sy+4)*T}},
    plaza(z){floor(z,'p');for(let y=z.y0+1;y<=z.y1;y+=4)for(let x=z.x0+rnd(1,2);x<=z.x1;x+=5)put(x,y,chance(.25)?'T':'L',4);each(z,(x,y)=>{if(grid[y][x]===4&&OB[y][x]==='T')grid[y][x]=1});const x=rnd(z.x0+1,z.x1-2),y=rnd(z.y0+1,z.y1-1);put(x,y,'Z',4);put(x+1,y,'Z',4)},
    sando(z){each(z,(x,y)=>{const e=dir===0?Math.min(x-z.x0,z.x1-x):Math.min(y-z.y0,z.y1-y);FL[y][x]=e<3?'g':'p';if(chance(e<2?.34:e<4?.1:0))put(x,y,'T')})},
    bamboo(z){floor(z,'d');const s={};each(z,(x,y)=>{const k=(x>>1)+','+(y>>1);s[k]=s[k]??Math.random();if(s[k]*.55+Math.random()*.45<.37)put(x,y,'B')})},
    grave(z){floor(z,'k');const off=rnd(1,2),st=rnd(4,6);for(let y=z.y0+off;y<=z.y1;y+=chance(.4)?2:3)for(let x=z.x0;x<=z.x1;x++)if((x-z.x0)%st&&chance(.8))put(x,y,chance(.1)?'Y':'G',OB[y][x]==='Y'?1:4);each(z,(x,y)=>{if(OB[y][x]==='Y')grid[y][x]=1;else if(OB[y][x]===' '&&chance(.025))put(x,y,'T')});lamps(z,z.n)},
    pond(z){const cx=(z.x0+z.x1)/2,cy=(z.y0+z.y1)/2,a=(z.x1-z.x0)/2+.2,b=(z.y1-z.y0)/2+.1,w=Math.random()*6;each(z,(x,y)=>{const t=Math.atan2(y-cy,x-cx);if(((x-cx)/a)**2+((y-cy)/b)**2<.86+Math.sin(t*3+w)*.13)put(x,y,'O',5,1);else if(chance(.07))put(x,y,chance(.5)?'R':'T',1)});each(z,(x,y)=>{if(OB[y][x]==='R')grid[y][x]=4});
      const hz=z.n>1?z.c>z.a:chance(.5);if(hz||z.n>1&&chance(.5))for(let x=z.x0;x<=z.x1;x++)for(let k=0;k<2;k++)clr(x,rooms[z.b*6+z.a].cy+k,OB[rooms[z.b*6+z.a].cy+k][x]==='O'?'b':'');for(let i=z.a;i<=z.c;i++)if(!hz||chance(.4))for(let y=z.y0;y<=z.y1;y++)for(let k=0;k<2;k++)clr(rooms[z.b*6+i].cx+k,y,OB[y][rooms[z.b*6+i].cx+k]==='O'?'b':'')},
    senbon(z){each(z,(x,y)=>put(x,y,'T',1,1));const pts=[];for(let j=z.b;j<=z.d;j++)for(let i=z.a;i<=z.c;i++)pts.push([rooms[j*6+i].cx,rooms[j*6+i].cy]);const o=pts.slice().sort((p,q)=>p[1]-q[1]||(p[1]/8&1?q[0]-p[0]:p[0]-q[0])),ends=shuffle([[z.x0,rnd(z.y0+1,z.y1-2)],[z.x1-1,rnd(z.y0+1,z.y1-2)],[rnd(z.x0+1,z.x1-2),z.y0],[rnd(z.x0+1,z.x1-2),z.y1-1]]);
      const go=(p,q)=>{let[x,y]=p,n=0;const m=chance(.5),mid=m?Math.round((p[0]+q[0])/2):Math.round((p[1]+q[1])/2),legs=m?[[mid,p[1]],[mid,q[1]],q]:[[p[0],mid],[q[0],mid],q];for(const[a,b]of legs)while(x!==a||y!==b){const h=x!==a;for(let j=0;j<2;j++)for(let i=0;i<2;i++)clr(x+i,y+j,'hv'.includes(FL[y+j][x+i])?'':'s');if(n++%2===0&&FL[y][x]==='s')FL[y][x]=h?'h':'v';h?x+=Math.sign(a-x):y+=Math.sign(b-y)}for(let j=0;j<2;j++)for(let i=0;i<2;i++)clr(x+i,y+j,'hv'.includes(FL[y+j][x+i])?'':'s')};
      const near=e=>o.slice().sort((p,q)=>Math.abs(p[0]-e[0])+Math.abs(p[1]-e[1])-Math.abs(q[0]-e[0])-Math.abs(q[1]-e[1]))[0];for(let i=1;i<o.length;i++)go(o[i-1],o[i]);for(const e of ends.slice(0,rnd(3,4)))go(near(e),e)},
    house(z){const b=build(z,{f:chance(.5)?'w':'t',doors:rnd(2,3)});split(b,z.n>1?rnd(1,2):chance(.6)?1:0);each(z,(x,y)=>{if(OB[y][x]===' '&&FL[y][x]==='g'&&chance(.06))put(x,y,'u',4)})},
    kagura(z){floor(z,'p');const x0=z.x0+2,x1=z.x1-2,y0=z.y0+1,y1=z.y1-2;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)FL[y][x]='w';for(const x of[x0,x1])for(const y of[y0,y1])put(x,y,'P');put(((x0+x1)>>1)+rnd(-2,2),y0,'D',4);lamps(z,2)},
    ema(z){floor(z,'p');for(let y=z.y0+1;y<z.y1;y+=3)for(let x=z.x0+rnd(0,1);x<=z.x1-2;x+=rnd(4,5))for(let k=0;k<3;k++)put(x+k,y,'E',4);lamps(z,1)},
    garden(z){floor(z,'r');each(z,(x,y)=>{if(chance(.1))put(x,y,'R',4)});for(let x=z.x0;x<=z.x1;x++)for(const y of[z.y0,z.y1])if(chance(.4))put(x,y,'u',4)},
    /* 一格以上的大東西（block）左上角在 x,y */
    well(z){floor(z,'k');const x=z.x0+pick([1,6]),y=z.y0+rnd(1,4);block(x,y,2,2,'I',4);for(let i=0;i<5;i++)put(rnd(z.x0,z.x1),rnd(z.y0,z.y1),pick(['T','j','u']),4);each(z,(a,b)=>{if(OB[b][a]==='T')grid[b][a]=1})},
    bell(z){floor(z,'p');const r=rooms[z.b*6+z.a],x0=z.x0+1,x1=z.x0+7,y0=z.y0,y1=z.y1-1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)FL[y][x]='w';for(const x of[x0,x1])for(const y of[y0,y1])put(x,y,'P');block(r.cx+pick([-3,2]),r.cy+rnd(-2,1),2,2,'H',1);lamps(z,1)},
    sacred(z){each(z,(x,y)=>{const q=Math.random();if(q<.07)put(x,y,'T');else if(q<.11)put(x,y,'u',4)});const cs=[];for(let j=z.b;j<=z.d;j++)for(let i=z.a;i<=z.c;i++)cs.push(rooms[j*6+i]);const r=pick(cs),x=r.cx+pick([-4,2]),y=r.cy-1;for(let b=-1;b<4;b++)for(let a=-1;a<4;a++)if(x+a>=z.x0&&x+a<=z.x1&&y+b>=z.y0&&y+b<=z.y1)clr(x+a,y+b,'k');block(x,y,3,3,'A',1);lamps(z,1)},
    inari(z){floor(z,'s');for(let x=z.x0+1;x<=z.x1-1;x+=4){put(x,z.y0+1,'i',4);for(const a of[-1,1])if(chance(.8))put(x+a,z.y0+2,'x',4)}for(let x=z.x0+rnd(0,2);x<=z.x1;x+=rnd(3,5))put(x,z.y1-1,pick(['x','L','u']),4)},
    forest(z){each(z,(x,y)=>{const q=Math.random();if(q<.17)put(x,y,'T');else if(q<.21)put(x,y,'u',4)});lamps(z,1)}};
  for(const z of zones)PAINT[z.kind](z);
  /* 區塊之間：開放（零星的樹）、土牆、矮樹叢；主殿外圍是紅柵欄。每一段都有缺口 */
  const styles=new Map(),styleOf=(a,b)=>{const id=[zones.indexOf(a),zones.indexOf(b)].sort().join();if(!styles.has(id)){const k=[a.kind,b.kind],holy=k.includes('hall');styles.set(id,holy?'f':k.includes('sando')||k.includes('plaza')?pick(['','','T','u']):pick(['','T','T','F','F','u']))}return styles.get(id)};
  const edge=(a,b,cells)=>{if(!a||!b||a===b)return;const s=styleOf(a,b),gap=rnd(1,cells.length-4);cells.forEach(([x,y],i)=>{if(!s){if(chance(.08))put(x,y,'T');return}if(s==='T'){if(chance(.4))put(x,y,'T');return}if(i>=gap&&i<gap+3)return;put(x,y,s,s==='F'?1:s==='u'?4:5)})};
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){if(i<5)edge(own[j*6+i],own[j*6+i+1],Array.from({length:7},(_,k)=>[i*10+10,j*8+1+k]));if(j<5)edge(own[j*6+i],own[j*6+i+6],Array.from({length:9},(_,k)=>[i*10+1+k,j*8+8]));
    if(i<5&&j<5){const x=i*10+10,y=j*8+8,q=new Set([own[j*6+i],own[j*6+i+1],own[j*6+i+6],own[j*6+i+7]]);if(q.size>1){const n=D4.map(([a,b])=>OB[y+b][x+a]).filter(k=>'Ffu'.includes(k));if(n.length>1)put(x,y,n[0],n[0]==='F'?1:n[0]==='u'?4:5);else if(chance(.3))put(x,y,'T')}}}
  /* 主線的石板路：3 格寬，把擋在上面的東西清掉。兩側放石燈籠，頭尾各一座大鳥居 */
  const pave=(p,q)=>{const[ax,ay]=p,[bx,by]=q,n=Math.max(Math.abs(ax-bx),Math.abs(ay-by));for(let k=0;k<=n;k++){const x=Math.round(ax+(bx-ax)*k/(n||1)),y=Math.round(ay+(by-ay)*k/(n||1));for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(inn(x+i,y+j)&&!'WP'.includes(OB[y+j][x+i]))clr(x+i,y+j,'s')}};
  const u1=c+1,u2=c+1+bend,vb=bend?bv+.1:0,end=5.8;if(bend){pave(P(u1,2),P(u1,vb));pave(P(u1,vb),P(u2,vb));pave(P(u2,vb),P(u2,end))}else pave(P(u1,2),P(u1,end));
  const side=dir===0?[1,0]:[0,1],pair=(u,v,k,w)=>{const[x,y]=P(u,v);for(const s of[-w,w])put(x+side[0]*s,y+side[1]*s,k,4,1)};
  for(let v=3.2;v<5.6;v+=.55)if(!bend||Math.abs(v-vb)>.45)pair(bend&&v>vb?u2:u1,v,'L',3);
  const gate=(u,v)=>{const[x,y]=P(u,v);for(let k=-2;k<=2;k++)clr(x+side[0]*k,y+side[1]*k,'s');pair(u,v,'X',3)};gate(u2,5.62);if(chance(.5))gate(u1,2.92);else{/* 殘破的山門：中間 5 格寬 */const[x,y]=P(u1,3);for(const t of[-5,-4,-3,3,4,5])put(x+side[0]*t,y+side[1]*t,'W')}pair(u1,2.18,'K',3);
  /* 地裂：彎彎曲曲的一條，看得到對面但過不去，每隔幾格有缺口；避開建築和石板路。倒木橫在戶外 */
  const wild=(x,y)=>inn(x,y)&&!keep[y*W+x]&&'gpkdr'.includes(FL[y][x])&&' Tu'.includes(OB[y][x]);
  for(let n=pick([1,1,2]),t=0;n>0&&t<40;t++){let x=rnd(8,W-9),y=rnd(6,H-7),a=Math.random()*6.28,gap=rnd(4,7);const L=[];for(let i=0;i<24;i++){a+=(Math.random()-.5)*.7;x+=Math.cos(a);y+=Math.sin(a);if(gap--<=0){if(gap<-2)gap=rnd(5,8);continue}const X=Math.round(x),Y=Math.round(y);for(const[b,c]of[[0,0],[1,0],[0,1],[1,1]])if(wild(X+b,Y+c))L.push([X+b,Y+c])}
    if(new Set(L.map(p=>p.join())).size<30)continue;for(const[b,c]of L)put(b,c,'V',5);n--}
  for(let n=rnd(3,6),t=0;n>0&&t<200;t++){const x=rnd(2,W-6),y=rnd(2,H-3),L=[0,1,2].map(i=>[x+i,y]);if(L.every(([a,b])=>wild(a,b)&&OB[b][a]===' ')){for(const[a,b]of L)put(a,b,'l',4);n--}}
  /* 荒廢：牆倒出缺口或剩半截（看得過去）、柱子斷掉、地上有瓦礫 */
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=OB[y][x],q=Math.random();if(k==='W'||k==='F'){const n=D4.filter(([a,b])=>OB[y+b][x+a]===k);if(n.length===2&&(n[0][0]&&n[1][0]||n[0][1]&&n[1][1])){if(q<.05)clr(x,y);else if(q<.15)put(x,y,'m',4)}}
    else if(k==='P'){if(q<.3)put(x,y,'S',4)}else if(k===' '&&grid[y][x]===0&&q<('wtp'.includes(FL[y][x])?.012:.004))put(x,y,'j',4)}
  /* 走不到的地方打通：從走得到的地方往那裡挖最短的一條 */
  const isF=(x,y)=>grid[y][x]===0;
  for(let n=0;n<200;n++){gridVer++;const d=bfsRaw(start);let t=-1;for(let i=0;i<W*H;i++)if(isF(i%W,(i/W)|0)&&d[i]<0){t=i;break}if(t<0)break;
    const D=new Int32Array(W*H).fill(1e9),B=new Int32Array(W*H).fill(-1),q=[t];D[t]=0;let hit=-1;while(q.length){let bi=0;for(let i=1;i<q.length;i++)if(D[q[i]]<D[q[bi]])bi=i;const i=q.splice(bi,1)[0];if(d[i]>=0){hit=i;break}for(const[a,b]of D4){const x=i%W+a,y=((i/W)|0)+b;if(!inn(x,y))continue;const j=y*W+x,w=D[i]+(isF(x,y)?0:1);if(w<D[j]){D[j]=w;B[j]=i;q.push(j)}}}
    for(let i=hit;i>=0;i=B[i]){const x=i%W,y=(i/W)|0;if(!isF(x,y))clr(x,y,OB[y][x]==='O'?'b':'')}}
  /* 死路填起來 */
  const openN=(x,y)=>D4.filter(([a,b])=>isF(x+a,y+b)).length;
  for(let again=true;again;){again=false;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(isF(x,y)&&!keep[y*W+x]&&openN(x,y)<=1){again=true;const f=FL[y][x],n=D4.map(([a,b])=>OB[y+b][x+a]);if('wtc'.includes(f)){grid[y][x]=4;OB[y][x]='q'}else if(f==='b'){grid[y][x]=5;OB[y][x]='O'}else{const k=n.includes('B')?'B':'T';grid[y][x]=1;OB[y][x]=k}}}
  gridVer++}
/* 室內的家具靠牆放；要在任務放好之後才放，不能擋路 */
function shrineFurnish(tasks,start){const openN=(x,y)=>D4.filter(([a,b])=>grid[y+b][x+a]===0).length,cells=[];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(grid[y][x]===0&&'wt'.includes(FL[y][x])&&OB[y-1][x]==='W'&&Math.random()<.3)cells.push([x,y]);
  const cen=new Set(rooms.map(r=>r.cy*W+r.cx)),all=()=>{gridVer++;const d=bfsRaw(start);for(let i=0;i<W*H;i++)if(grid[(i/W)|0][i%W]===0&&d[i]<0)return false;return true};
  for(const[x,y]of cells){if(cen.has(y*W+x)||tasks.some(t=>x>=t.tx-1&&x<=t.tx+(t.big?2:1)&&y>=t.ty-1&&y<=t.ty+(t.big?2:1)))continue;grid[y][x]=4;if(D4.some(([a,b])=>grid[y+b][x+a]===0&&openN(x+a,y+b)<=1)||!all()){grid[y][x]=0;continue}OB[y][x]=pick(['q','q','c','c','a','D'])}gridVer++}
const TASKS=['點亮石燈籠','掛上繪馬','解開符咒','擺正狛犬','收集供品','清洗手水舍','畫出結界','繫上注連繩','修復鏡子','抽出御籤','點燃蠟燭陣','敲響神樂鈴','解讀石碑','找回人偶','修補鳥居','封印棺木','尋找鑰匙碎片','點亮油燈','拼湊日記','修好太鼓'];
const BIGS=['解開大鐘封印','重組破碎神龕','點燃大篝火','修復神轎'];
/* ---------- 神社的畫面 ----------
   SF 地面、SO 擋路的東西（都畫在一格裡，m 的原點是那一格的左上角）。鳥居的橫樑另外畫在 topCv，蓋在人上面 */
const SCOL={c:['#7a1f28','#761d26','#7e212b'],g:['#28392d','#2a3c2f','#27372c'],p:['#6b6a66','#6d6b67','#696863'],s:['#7c7f88','#74777f','#848790'],w:['#6a452e','#613f2a','#724b32'],t:['#7c7a4c','#747246','#838152'],b:['#8c3a2c','#803427','#964032'],d:['#3b3726','#403b29','#363222'],k:['#46423f','#484441','#44403d'],r:['#8d8a80','#8d8a80','#8d8a80']};
const SMINI={c:'#8e2a34',N:'#f0c050',g:'#2f4635',p:'#5e5d5a',s:'#8a8d96',w:'#7a5236',t:'#8a8755',b:'#a8483a',d:'#4a4630',k:'#55504c',r:'#8d8a80',h:'#a8483a',v:'#a8483a',O:'#2c5a80',T:'#17261b',B:'#4f7038',F:'#20242e',W:'#d8cdb8',P:'#c23a2a',f:'#c23a2a',m:'#8a8070',V:'#050406',l:'#5a4636',A:'#8a6a4a',H:'#a08a4a',I:'#7c8088',i:'#c23a2a',x:'#d8d4cc',S:'#7d2a22',j:'#6a5c50',X:'#ff5a40',L:'#e8c070',G:'#8a8a90',Y:'#8a8a90'};
const RED='#983028',REDD='#671d18',REDL='#b94c3c',INK='#140c10';
const ob=(x,y)=>x<0||y<0||x>=W||y>=H?'F':OB[y][x],flOf=(x,y)=>{const f=FL[y][x];return f==='h'||f==='v'?'s':f};
function shFloor(m,x,y){const f=flOf(x,y),px=x*T,py=y*T,c=SCOL[f],h=h2(x,y),C=c[(h*c.length)|0];rc(m,C,px,py,T,T);
  const z=h2(x*13+5,y*17+3);
  if(f==='g'){for(let i=0;i<7;i++){const a=h2(x*9+i,y*5)*30,b=h2(x*3,y*11+i)*28+2;poly(m,[px+a,py+b,px+a+1,py+b-4,px+a+2,py+b],i%3?'rgba(120,160,110,.22)':'rgba(6,14,8,.35)')}if(h>.94)for(const[a,b]of[[8,10],[13,14],[7,17]])rc(m,'#d8c8d8',px+a,py+b,2,2)}
  else if(f==='p'){for(let i=0;i<9;i++)rc(m,i%2?'rgba(255,255,255,.09)':'rgba(0,0,0,.16)',px+h2(x*7+i,y)*30,py+h2(x,y*7+i)*30,2,1.6)}
  else if(f==='s'){const o=(y&1)*T/2;rc(m,'rgba(0,0,0,.42)',px,py,T,1.5);rc(m,'rgba(0,0,0,.42)',px+o,py,1.5,T);rc(m,'rgba(255,255,255,.1)',px,py+1.5,T,1);if(h<.3)poly(m,[px+4,py+26,px+10,py+22,px+15,py+28,px+7,py+31],'rgba(50,84,50,.5)')}
  else if(f==='w'){for(let i=0;i<4;i++){rc(m,c[(h2(x>>1,y*4+i)*3)|0],px,py+i*8,T,8);rc(m,'rgba(0,0,0,.3)',px,py+i*8,T,1);if((x+i)%3===0)rc(m,'rgba(0,0,0,.3)',px+(i*9)%28,py+i*8,1,8)}}
  else if(f==='t'){const V=((x>>1)+y)&1;rc(m,'rgba(0,0,0,.05)',px,py,T,T);for(let i=0;i<10;i++)V?rc(m,'rgba(40,38,10,.13)',px+i*3.2,py,1,T):rc(m,'rgba(40,38,10,.13)',px,py+i*3.2,T,1);rc(m,'#2f3a2c',px,py,T,2);if(!(x&1))rc(m,'#2f3a2c',px,py,2,T)}
  else if(f==='b'){const hz='b'===FL[y][x-1]&&'b'===FL[y][x+1]||ob(x,y-1)==='O'||ob(x,y+1)==='O';for(let i=0;i<4;i++){const q=c[(h2(x*4+i,y*4)*3)|0];hz?(rc(m,q,px+i*8,py,8,T),rc(m,'rgba(0,0,0,.35)',px+i*8,py,1,T)):(rc(m,q,px,py+i*8,T,8),rc(m,'rgba(0,0,0,.35)',px,py+i*8,T,1))}}
  else if(f==='c'){rc(m,'rgba(0,0,0,.12)',px,py+15,T,1);rc(m,'rgba(0,0,0,.12)',px+15,py,1,T);const e=(a,b,X,Y,w,q)=>{if(FL[y+b]&&FL[y+b][x+a]!=='c')rc(m,'#d8a84c',X,Y,w,q)};e(-1,0,px+2,py,2.5,T);e(1,0,px+T-4.5,py,2.5,T);e(0,-1,px,py+2,T,2.5);e(0,1,px,py+T-4.5,T,2.5)}
  else if(f==='d'){for(let i=0;i<6;i++){const a=px+h2(x*5+i,y*3)*28,b=py+h2(x*3,y*5+i)*28;poly(m,[a,b,a+5,b+1.5,a+1,b+2.5],i%2?'rgba(190,180,90,.3)':'rgba(110,130,60,.35)')}}
  else if(f==='k'){for(let i=0;i<4;i++)rc(m,'rgba(0,0,0,.2)',px+h2(x*7+i,y)*28,py+h2(x,y*7+i)*28,3,2);if(h>.8)poly(m,[px+6,py+22,px+8,py+15,px+10,py+22,px+13,py+17,px+14,py+23],'rgba(110,140,90,.5)')}
  else if(f==='r'){if(z>.3)for(let i=0;i<5;i++){rc(m,'rgba(0,0,0,.2)',px,py+i*6.4+2,T,1.4);rc(m,'rgba(255,255,255,.16)',px,py+i*6.4+3.4,T,1)}else for(let i=0;i<6;i++)rc(m,'rgba(0,0,0,.18)',px+h2(x*7+i,y)*28,py+h2(x,y*7+i)*28,4,1.5)}
  if(f==='w'){if(z<.09)hole(m,px+5,py+8*(1+(z*100|0)%2)+1,20,z<.04?14:6,z*9);else if(z<.24)crackS(m,px+8,py+6,4,z*4);if(z>.86)rc(m,'rgba(0,0,0,.24)',px,py,T,T)}
  else if(f==='t'){if(z<.1)poly(m,[px+4,py+6,px+20,py+3,px+27,py+14,px+18,py+17,px+22,py+27,px+7,py+24,px+11,py+15],'#3a3020','rgba(30,24,10,.8)',1);else if(z<.3)rc(m,'rgba(30,24,14,.3)',px,py,T,T)}
  else if(f==='s'){if(z<.24)crackS(m,px+6+z*40,py+5,5,z*4,'rgba(12,12,18,.75)',1.4);else if(z<.3)hole(m,px+6,py+8,18,14,z)}
  else if(f==='b'){if(z<.16)hole(m,px+4,py+9,22,8,z*6)}
  else if(f==='c'){if(z<.2)poly(m,[px+6,py+4,px+17,py+7,px+14,py+16,px+22,py+24,px+9,py+21],'#3a2418','rgba(20,6,8,.8)',1);else if(z<.5)rc(m,'rgba(0,0,0,.2)',px,py,T,T)}
  if(z>.55&&z<.6&&'wtscp'.includes(f))for(let i=0;i<5;i++){const a=px+h2(x*5+i,y)*26,b=py+h2(x,y*5+i)*26;poly(m,[a,b,a+4,b+1,a+3,b+4,a-1,b+3],i&1?'#6d655c':'#4c463f')}}
/* 頂面加朝下的一面：建築的牆和外圍的土牆 */
function shWall(m,x,y,k){const px=x*T,py=y*T,W0=k==='W',same=(a,b)=>ob(a,b)===k||W0&&ob(a,b)==='P',d=!same(x,y+1),u=!same(x,y-1),l=!same(x-1,y),r=!same(x+1,y),FH=W0?18:12,hh=d?T-FH:T,top=W0?'#33272a':'#2c3440',lip=W0?'#8c4a38':'#7c8898';
  rc(m,top,px,py,T,hh);if(!W0){for(let i=0;i<4;i++){rc(m,'rgba(0,0,0,.35)',px+i*8,py,1.5,hh);rc(m,'rgba(255,255,255,.07)',px+i*8+3,py,2,hh)}if(l&&r)rc(m,'#4a5564',px+12,py,8,hh);else rc(m,'#4a5564',px,py+(d?6:12),T,5)}else for(let i=0;i<4;i++)rc(m,'rgba(255,255,255,.035)',px,py+i*8,T,1);
  if(u)rc(m,lip,px,py,T,2.5);if(l)rc(m,lip,px,py,2.5,hh);if(r)rc(m,lip,px+T-2.5,py,2.5,hh);
  if(d){const fy=py+T-FH;rc(m,lip,px,fy-2.5,T,2.5);rc(m,W0?'#b3a78e':'#988a70',px,fy,T,FH);if(W0){rc(m,RED,px,fy+7,T,3);if(x%3===0||l||r){const a=l?px:r?px+T-6:px+13;rc(m,RED,a,fy,6,FH);rc(m,REDL,a,fy,1.5,FH)}}else{rc(m,'rgba(255,255,255,.4)',px,fy+3,T,1);rc(m,'rgba(255,255,255,.4)',px,fy+6,T,1)}
    const z=h2(x*11+2,y*19+7);if(z<.3)poly(m,[px+3,fy+2,px+14+z*20,fy,px+20,fy+7,px+15,fy+FH-3,px+7,fy+FH-6],W0?'#6e5238':'#6f6350','rgba(20,10,8,.55)',1);if(z>.25&&z<.6)crackS(m,px+10+z*18,fy+1,3,z*5);if(W0&&z>.8){for(let i=0;i<(z>.92?3:1);i++){m.save();m.translate(px+6+i*8,fy+3);m.rotate((h2(x+i,y)-.5)*.5);rc(m,'#cdbd86',0,0,5,12);rc(m,'#8e1f1f',2,2,1,8);rc(m,'#8e1f1f',.8,4,3.4,1);m.restore()}}else if(z>.72)poly(m,[px+6,fy+2,px+13,fy,px+17,fy+3,px+26,fy+1,px+24,fy+4,px+21,fy+13,px+19,fy+5,px+13,fy+6,px+11,fy+15,px+9,fy+5],'rgba(96,12,20,.8)')
    const g=m.createLinearGradient(0,fy,0,py+T);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.4,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.35)');m.fillStyle=g;m.fillRect(px,fy,T,FH);rc(m,'rgba(0,0,0,.6)',px,py+T-1.5,T,1.5)}}
/* 地裂：深不見底，邊緣是崩落的土石 */
function shCleft(m,x,y){const px=x*T,py=y*T,n=(a,b)=>ob(x+a,y+b)==='V',h=h2(x,y),q=5,L=n(-1,0)?0:q+h*4,R=n(1,0)?T:T-q-h*3,U=n(0,-1)?0:q+h*3,D=n(0,1)?T:T-q-h*4;poly(m,[px+L,py+U+2,px+(L+R)/2,py+U,px+R,py+U+3,px+R,py+(U+D)/2,px+R-(R<T?2:0),py+D,px+(L+R)/2,py+D-(D<T?3:0),px+L,py+D,px+L+(L?2:0),py+(U+D)/2],'#050306');for(const[t,a,b,c,d]of[[L,L,U,L,D],[R<T,R,U,R,D],[U,L,U,R,U],[D<T,L,D,R,D]])if(t){m.strokeStyle='#5a4c3e';m.lineWidth=2;m.beginPath();m.moveTo(px+a,py+b);m.lineTo(px+(a+c)/2,py+(b+d)/2+(b===d?-2:0));m.lineTo(px+c,py+d);m.stroke()}if(!n(0,-1))poly(m,[px+L,py+U+2,px+(L+R)/2,py+U,px+R,py+U+3,px+R,py+U+9,px+(L+R)/2,py+U+7,px+L,py+U+10],'#3a2e26');if(h>.8)rc(m,'rgba(200,50,30,.35)',px+12,py+16,7,2)}
function shWater(m,x,y){const px=x*T,py=y*T,h=h2(x,y);rc(m,h>.5?'#17364f':'#193a54',px,py,T,T);m.strokeStyle='rgba(150,200,235,.2)';m.lineWidth=1;for(let i=0;i<2;i++){const a=px+4+h2(x,y*3+i)*14,b=py+6+i*14+h2(x*3+i,y)*6;m.beginPath();m.moveTo(a,b);m.lineTo(a+4,b-1.5);m.lineTo(a+10,b);m.stroke()}
  if(h>.87){const a=px+15,b=py+16;poly(m,[a-8,b,a-4,b-6,a+4,b-6,a+8,b,a+4,b+5,a+1,b+1,a-3,b+5],'#3f7048','#17301e',1);if(h>.94)poly(m,[a-3,b-3,a,b-8,a+3,b-3,a,b-1],'#f0b8cc')}
  else if(h<.06){poly(m,[px+8,py+14,px+15,py+11,px+22,py+14,px+27,py+11,px+26,py+18,px+22,py+16,px+15,py+18],'#d8643a');rc(m,'#f4e8dc',px+13,py+12,4,4)}
  const E=(a,b)=>ob(a,b)!=='O'&&FL[b]&&FL[b][a]!=='b',st=(a,b,w,q)=>{rc(m,'#5c626c',a,b,w,q);rc(m,'#8a919c',a,b,w,1.5)};
  for(let i=0;i<3;i++){const o=i*11;if(E(x,y-1))st(px+o,py,10,6+(h*9+i)%3);if(E(x,y+1))st(px+o,py+T-5,10,5);if(E(x-1,y))st(px,py+o,5,10);if(E(x+1,y))st(px+T-5,py+o,5,10)}}
/* 裂縫、破洞、血淚：荒廢的筆觸 */
function crackS(m,x,y,n,h,c='rgba(8,5,8,.8)',w=1.1){m.strokeStyle=c;m.lineWidth=w;m.beginPath();m.moveTo(x,y);let a=h*6.283;for(let i=0;i<n;i++){a+=((h*(i+3)*37)%1-.5)*1.7;x+=Math.cos(a)*5;y+=Math.sin(a)*5;m.lineTo(x,y);if(i===1){m.lineTo(x+Math.cos(a+1.1)*5,y+Math.sin(a+1.1)*5);m.moveTo(x,y)}}m.stroke()}
function hole(m,x,y,w,q,h){poly(m,[x,y+q*.3,x+w*.2,y+q*h*.2,x+w*.55,y+q*.12,x+w*.9,y,x+w,y+q*.5,x+w*.85,y+q*.95,x+w*.5,y+q*.8,x+w*.15,y+q],'#0a0709','rgba(0,0,0,.6)',1);rc(m,'rgba(255,220,180,.12)',x+w*.2,y+q*.85,w*.5,1)}
const shShadow=(m,w=14)=>poly(m,[16-w,27,16-w*.5,23,16+w*.6,23,16+w+4,28,16+w*.5,33,16-w*.6,33],'rgba(0,0,0,.42)');
const SO={
  T(m,h){shShadow(m,16);if(h>.86){const b=(x,y,x2,y2,w)=>{m.strokeStyle=INK;m.lineWidth=w+2;m.beginPath();m.moveTo(x,y);m.lineTo(x2,y2);m.stroke();m.strokeStyle='#57473c';m.lineWidth=w;m.beginPath();m.moveTo(x,y);m.lineTo(x2,y2);m.stroke()};b(16,30,15,8,6);b(15,16,3,2,3);b(15,12,27,-3,3);b(22,3,31,4,2);b(8,8,1,10,2);b(15,8,13,-8,2.5);return}rc(m,'#3a271c',13,17,7,13);const n=11,ring=(R,cy,c,s)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*6.283+h*6,q=R*(i&1?.78:1);p.push(16+Math.cos(a)*q,cy+Math.sin(a)*q*.92)}poly(m,p,c,s,1.3)};ring(19,12,'#16281c','#0a120c');ring(15,9,'#1f3a28');ring(10,6,'#2b4f35');ring(4.5,3,'#3a6644')},
  $(m){shShadow(m,16);box(m,0,8,32,22,'#6a4128','#4a2c1b',12);for(let i=0;i<6;i++)rc(m,'#20120c',3+i*4.6,10,2.4,8);rc(m,'#c9a35a',0,18,32,1.5);rc(m,'#c9a35a',0,28,32,1.5);poly(m,[11,20,21,20,21,27,11,27],'#e8dcc0',INK,.8);rc(m,'#b8342a',15,21,2.5,5)},
  B(m,h){shShadow(m,14);rc(m,'rgba(14,26,14,.75)',0,0,32,30);for(let i=0;i<5;i++){const a=2+i*6+(h*7*(i+1))%3,c=['#6f9446','#5a7d3a','#83a854'][(i+(h*9|0))%3],t=(h*31*(i+2))%7-6;rc(m,'#1a2a14',a-1,t,5,35-t);rc(m,c,a,t,3,34-t);rc(m,'rgba(255,255,255,.25)',a,t,1,34-t);for(let k=t+6;k<32;k+=9)rc(m,'#2c4020',a,k,3,1.3)}for(let i=0;i<5;i++){const a=(h*97*(i+1))%28,b=(h*53*(i+2))%24-4;poly(m,[a,b,a+8,b+2.5,a+2,b+4],i&1?'#8fb85c':'#4f7034')}},
  P(m){shShadow(m,9);rc(m,INK,8,-6,16,36);rc(m,RED,9,-5,14,34);rc(m,REDL,9,-5,3.5,34);rc(m,REDD,19,-5,4,34);rc(m,'#2a2226',8,25,16,5);rc(m,'#d8b060',9,1,14,2.5)},
  L(m,h){if(h>.74){poly(m,[1,26,8,20,28,22,31,28,24,32,5,32],'rgba(0,0,0,.4)');rc(m,INK,1,20,14,9);rc(m,'#747984',2,21,12,7);poly(m,[15,30,13,20,21,17,28,20,29,29,22,32],'#8d929c',INK,1);rc(m,'#17141c',18,21,6,6);poly(m,[25,14,31,17,30,23,26,20],'#5f646e',INK,1);poly(m,[6,14,12,12,14,17,8,18],'#5f646e',INK,1);return}
    const lit=!(h>=.42);shShadow(m,10);const s='#8d929c',d='#5f646e';poly(m,[8,30,10,26,22,26,24,30],d,INK,1);rc(m,INK,12,15,8,12);rc(m,s,13,15,6,12);poly(m,[9,15,23,15,22,12,10,12],d,INK,1);rc(m,INK,10,4,12,9);rc(m,s,11,4,10,8);rc(m,lit?'#ffcf78':'#15121a',13,5,6,6);if(!lit)crackS(m,14,14,3,h);poly(m,[6,5,16,-4,26,5,23,6,9,6],s,INK,1);poly(m,[16,-4,26,5,23,6,16,3],d);rc(m,s,14.5,-7,3,4);if(lit)GLOW.push([16,8,'255,160,80',58,.32])},
  G(m,h){shShadow(m,10);const t=h*6-3,c=h>.5?'#8b8d97':'#7d7f88';m.save();m.translate(16,28);m.rotate(h>.72?.2:h<.25?-.17:0);m.translate(-16,-28);poly(m,[6,30,6,26,26,26,26,30],'#5b5d66',INK,1);poly(m,[10,26,10,4+t,13,1+t,19,1+t,22,4+t,22,26],c,INK,1.2);poly(m,[18,1+t,19,1+t,22,4+t,22,26,18,26],'rgba(0,0,0,.25)');for(let i=0;i<4;i++)rc(m,'rgba(20,18,26,.6)',14.5,7+t+i*4,3,2);if(h>.4&&h<.62)poly(m,[9,0+t,23,0+t,23,9+t,17,12+t,14,8+t,9,11+t],'#46423f');if(h<.5)crackS(m,12,6+t,4,h*3);m.restore();if(h>.65){rc(m,'#b04a3a',7,22,3,4);poly(m,[6,22,8,16,11,22],'#d8788a')}},
  Y(m){shShadow(m,12);poly(m,[4,30,4,21,28,21,28,30],'#6d707a',INK,1.2);poly(m,[8,21,6,15,10,10,22,10,26,15,24,21],'#8d909b',INK,1.2);poly(m,[4,10,16,1,28,10],'#747781',INK,1.2);poly(m,[11,2,11,-3,16,-8,21,-3,21,2],'#9699a4',INK,1.2);rc(m,'rgba(20,18,26,.6)',14.5,13,3,5);rc(m,'rgba(20,18,26,.6)',14.5,23,3,5)},
  X(m){shShadow(m,11);rc(m,INK,7,-10,18,41);rc(m,RED,8,-10,16,40);rc(m,REDL,8,-10,4,40);rc(m,REDD,19,-10,5,40);rc(m,'#1d181e',7,23,18,8);rc(m,'#3a343c',7,23,18,2)},
  m(m,h){poly(m,[0,20,8,15,24,17,32,21,30,31,2,31],'rgba(0,0,0,.4)');rc(m,INK,0,13,32,17);poly(m,[0,30,0,15+h*6,6,12,11,17,17,13+h*5,22,18,28,14,32,19-h*4,32,30],'#8f8470');poly(m,[0,18+h*6,6,15,11,20,17,16+h*5,22,21,28,17,32,22-h*4,32,25,0,25],'#6e6351');for(const[a,b]of[[3,27],[13,28],[23,26]])poly(m,[a,b,a+6,b-3,a+8,b+2,a+2,b+4],'#5c5348',INK,.8)},
  S(m,h){shShadow(m,9);rc(m,INK,8,10,16,20);rc(m,'#8e2c24',9,12,14,17);poly(m,[9,14,11,6,14,11,17,4,20,10,23,8,23,16,9,16],'#8e2c24',INK,1);rc(m,'#b8483a',9,14,3,15);rc(m,'#2a2226',8,25,16,5);m.save();m.translate(26,28);m.rotate(-.5+h);rc(m,INK,-2,-3,14,7);rc(m,'#7d211b',-1,-2,12,5);m.restore()},
  j(m,h){poly(m,[1,26,8,18,25,18,32,25,26,32,5,32],'rgba(0,0,0,.42)');for(const[a,b,w,c]of[[4,20,10,'#6d6256'],[15,17,11,'#857a68'],[10,25,12,'#5a5148'],[21,24,9,'#746a5c']])poly(m,[a,b+w*.3,a+w*.4,b-w*.2,a+w,b+w*.1,a+w*.9,b+w*.6,a+w*.2,b+w*.65],c,INK,1);m.save();m.translate(6,14);m.rotate(.5+h);rc(m,INK,0,0,24,4);rc(m,h>.5?'#7d2a22':'#5b3b28',1,.8,22,2.4);m.restore()},
  l(m,h,x,y){const L=ob(x-1,y)!=='l',R=ob(x+1,y)!=='l';rc(m,'rgba(0,0,0,.4)',L?3:0,24,L||R?29:32,7);rc(m,INK,L?2:0,9,L||R?30:32,18);rc(m,'#4f3d30',L?3:0,10,L||R?29:32,16);rc(m,'#6b5442',L?3:0,11,L||R?29:32,4);for(let i=0;i<3;i++)rc(m,'rgba(0,0,0,.35)',i*11+h*6,17+i*2,8,1.2);if(L){poly(m,[2,10,8,9,11,18,8,27,2,26,-1,18],'#8a7058',INK,1.2);poly(m,[4,14,7,14,8,18,7,22,4,22,3,18],null,'#4f3d30',1)}if(R)poly(m,[29,8,37,2,33,12,38,14,32,18,36,26,29,26],'#4f3d30',INK,1);if(h>.5)poly(m,[10,11,18,9,25,12,20,15,12,15],'#4d6b45')},
  i(m,h){shShadow(m,14);box(m,3,14,26,17,'#74777f','#565962',10);rc(m,INK,6,2,20,15);rc(m,'#7a2a22',7,3,18,13);rc(m,'#0c0809',11,6,10,10);if(h>.4)poly(m,[14,15,14,10,16,8,18,10,18,15],'#8a8d97');poly(m,[-1,5,16,-8,33,5,29,7,3,7],h>.7?'#2a2430':'#3a3440',INK,1.3);if(h>.6)poly(m,[20,-5,33,5,25,6],'#0c0a0e');rc(m,'#cdbd86',22,9,4,9);rc(m,'#8e1f1f',23.5,10,1,7)},
  x(m,h){shShadow(m,9);box(m,7,20,18,11,'#747781','#565962',7);const f=h>.5?-1:1;m.save();m.translate(16,0);m.scale(f,1);poly(m,[-7,22,-7,12,-3,6,3,6,6,14,6,22],'#b9b6b0',INK,1.2);if(h>.3){poly(m,[-6,7,-8,-1,-6,-7,-3,-3,1,-3,4,-7,5,0,3,5,-2,8],'#cdcac4',INK,1.2);poly(m,[-5,1,-2,0,-3,2.5],'#a82a20');poly(m,[1,0,3,0,2,2],'#a82a20')}else poly(m,[-3,6,0,3,3,6],'#77736c',INK,1);poly(m,[6,20,12,12,11,3,15,8,15,18,9,23],'#cdcac4',INK,1);rc(m,'#8e2a22',-6,8,10,2.5);m.restore()},
  E(m,h){shShadow(m,15);rc(m,'#4a2f20',0,4,3,26);rc(m,'#4a2f20',29,4,3,26);poly(m,[-3,4,16,-4,35,4,33,6,-1,6],'#5b3b28',INK,1);rc(m,'#6f4a30',0,11,32,2);rc(m,'#6f4a30',0,20,32,2);for(let j=0;j<2;j++)for(let i=0;i<4;i++){const a=2+i*7.4,b=11+j*9+((h*17*(i+1))%2);poly(m,[a,b+3,a+3,b,a+6,b+3,a+6,b+8,a,b+8],['#dcb87c','#cfa566','#e6c890'][(i+j+(h*9|0))%3],'#5a3a1c',.7);rc(m,i%2?'#a8342a':'#3a4a6a',a+1.5,b+4,3,2)}},
  Z(m){shShadow(m,15);box(m,0,8,32,22,'#878c96','#5d626c',10);rc(m,'#1e4560',4,11,24,8);rc(m,'rgba(170,215,240,.4)',7,13,9,1.2);rc(m,'#caa86a',18,7,11,2);poly(m,[16,5,20,5,20,10,16,10],'#d8bc84',INK,.8)},
  K(m,h){shShadow(m,12);box(m,4,16,24,15,'#7f8290','#5c5f6d',9);poly(m,[8,18,8,10,6,4,10,-3,18,-5,24,-1,25,5,22,9,25,18],'#a2a6b4',INK,1.2);poly(m,[17,-5,24,-1,25,5,22,9,25,18,18,18],'#7d8191');rc(m,'#1c1a24',11,0,2.5,2.5);rc(m,'#1c1a24',17,0,2.5,2.5);poly(m,[10,5,19,5,17,8,12,8],'#7a1a24');rc(m,'#7a2a2a',8,10,15,2.5);if(h>.5){poly(m,[4,-7,28,-7,28,7,21,9,17,5,12,9,6,6],'#3a393b');poly(m,[9,9,12,7,17,5,21,8,24,10,22,12,10,12],'#8b8f9d',INK,1);poly(m,[25,26,31,24,33,30,27,31],'#a2a6b4',INK,1)}else crackS(m,20,-3,5,h*3)},
  u(m,h){shShadow(m,13);poly(m,[2,24,3,14,9,9,16,7,24,9,30,15,30,25,24,30,8,30],'#1f3826','#0b140d',1.2);poly(m,[6,17,11,11,18,10,24,13,20,17,11,20],'#33583a');if(h>.5)for(const[a,b]of[[9,14],[18,12],[23,19],[13,21]])rc(m,h>.75?'#e8a0b8':'#d8dcd0',a,b,3,3)},
  R(m,h){shShadow(m,14);poly(m,[3,26,5,14,12,7+h*4,22,8,29,17,28,27,20,30,8,30],'#646974',INK,1.3);poly(m,[6,15,12,8+h*4,21,9,17,16,9,19],'#8f95a0');poly(m,[6,27,12,24,17,28,9,30],'rgba(60,96,58,.8)')},
  D(m){shShadow(m,14);rc(m,'#4a2f20',3,24,26,6);poly(m,[7,3,25,3,30,10,30,20,25,27,7,27,2,20,2,10],'#8a2f28',INK,1.4);poly(m,[9,5,23,5,27,11,27,19,23,25,9,25,5,19,5,11],'#e4d6b4');poly(m,[16,8,22,15,16,22,10,15],null,'#3a2a24',1.6)},
  q(m){poly(m,[2,6,30,6,36,12,36,30,31,36,4,35],'rgba(0,0,0,.35)');poly(m,[9,1,23,1,28,6,29,24,25,31,7,31,3,24,4,6],'#d4c39a',INK,1);poly(m,[10,2,22,2,26,6,22,11,10,11,6,6],'#e8dab4','#7a6640');rc(m,'#7a6640',4,14,25,2);rc(m,'#7a6640',4,25,25,2);poly(m,[11,16,21,16,23,20,21,24,11,24,9,20],'#f2ead6');rc(m,'#b8342a',14.5,17,3,6)},
  c(m){poly(m,[2,6,30,6,37,12,37,30,31,36,4,35],'rgba(0,0,0,.35)');box(m,1,0,30,31,'#5c3826','#472a1c',24);for(let j=0;j<3;j++){m.strokeStyle='#22120c';m.lineWidth=1;m.strokeRect(3.5,8.5+j*7.5,25,6);rc(m,'#1a1216',14,10.5+j*7.5,4,2);rc(m,'#c9a35a',14,12+j*7.5,4,1)}},
  a(m){poly(m,[2,6,30,6,37,12,37,30,31,36,4,35],'rgba(0,0,0,.35)');box(m,1,4,30,27,'#7d2c30','#571a20',12);poly(m,[11,9,11,1,16,-3,21,1,21,9],'#d8b05c',INK,1);rc(m,'#2a1a06',14.5,2,3,5);candle(m,5,10);candle(m,26,10);rc(m,'#c9a35a',3,21,26,1.5)},
  f(m,h,x,y){const miss=h<.3?1:h>.75?2:9,L=ob(x-1,y)==='f',R=ob(x+1,y)==='f',U=ob(x,y-1)==='f',D=ob(x,y+1)==='f',hz=L||R||!(U||D);if(hz){rc(m,'rgba(0,0,0,.4)',0,26,32,5);for(let i=0;i<4;i++){if(i===miss)continue;rc(m,INK,i*8+1,5,6,24);rc(m,RED,i*8+2,6,4,22);rc(m,REDL,i*8+2,6,1.3,22)}for(const b of[9,19]){if(h<.3&&b===9)continue;rc(m,INK,0,b-1,32,5);rc(m,RED,0,b,32,3)}if(h>.75){m.save();m.translate(4,14);m.rotate(.6);rc(m,INK,0,0,24,5);rc(m,REDD,1,1,22,3);m.restore()}}if(U||D){const a=U?0:8,b=D?32:30;rc(m,'rgba(0,0,0,.35)',20,a,5,b-a);rc(m,INK,11,a,10,b-a);rc(m,RED,12,a,8,b-a);rc(m,REDL,12,a,2,b-a);for(let i=a+2;i<b;i+=8)rc(m,REDD,12,i,8,2)}}};
/* 碎裂的大神像：半邊臉和一隻手崩掉、光背斷了一截、裂縫裡透出暗紅的光。底座和身體畫在地圖上，肩膀以上另外畫在 topCv，
   人走到後面會被擋住。原點是底座左上角那一格 */
function deity(m,top){const O='#120c0a',A='#7f7448',B='#544c33',C='#a39761',V='#5d7a63',RD='#ff4a2c';m.save();if(top){m.beginPath();m.rect(-60,-90,216,96);m.clip()}else poly(m,[-10,58,8,50,96,50,112,60,94,70,4,70],'rgba(0,0,0,.5)');
  /* 光背：右上斷掉 */
  for(let i=0;i<16;i++){if(i===13||i===14||i===15||i===4)continue;const a=i/16*6.283,L=i===9?41:50;poly(m,[48+Math.cos(a-.07)*36,-24+Math.sin(a-.07)*36,48+Math.cos(a)*L,-24+Math.sin(a)*L,48+Math.cos(a+.07)*36,-24+Math.sin(a+.07)*36],A,O,1)}
  const arc=(R,c,s,w)=>{const p=[];for(let i=0;i<=17;i++){const a=.05+i/20*6.283,q=i===0||i===17?R*.8:R;p.push(48+Math.cos(a)*q,-24+Math.sin(a)*q)}poly(m,p,c,s,w)};arc(38,B,O,1.5);arc(32,'#2c1716',A,1.5);
  /* 蓮花座：缺角 */
  poly(m,[2,62,-2,48,10,42,86,42,92,46,86,52,95,57,90,62],'#3c3426',O,1.5);for(let i=0;i<7;i++){if(i===5)continue;poly(m,[i*13.6+1,48,i*13.6+7.5,39,i*13.6+14,48,i*13.6+11,57,i*13.6+4,57],i&1?A:B,O,1)}
  /* 身體：右肩崩了一塊 */
  poly(m,[6,44,2,30,14,20,26,-2,38,-9,58,-9,63,-6,66,3,74,6,72,14,84,22,94,30,90,44,70,48,26,48],A,O,1.6);poly(m,[58,-9,63,-6,66,3,74,6,72,14,84,22,94,30,90,44,70,48,60,48,66,24],B);poly(m,[26,-2,38,-9,44,-9,34,10,24,24,14,20],C);
  poly(m,[63,-6,66,3,74,6,72,14,66,12,60,2],'#1c1214',O,1);poly(m,[38,-9,58,-9,52,10,48,16,44,10],'#4a201c',O,1);for(const[a,b]of[[24,30],[34,36],[62,36],[72,30]])poly(m,[a-10,b,a,b+4,a+10,b,a,b+7],'rgba(20,16,8,.6)');
  /* 合十的手只剩一隻 */
  poly(m,[38,30,42,14,47,7,48,20,46,33],C,O,1.2);poly(m,[48,24,53,21,55,26,58,30,48,35],B,O,1.2);rc(m,'#1c1214',49,20,5,3);
  /* 頭：左半完整，右半碎掉露出空洞，裡面有紅光 */
  poly(m,[34,-30,37,-42,48,-47,59,-42,62,-30,58,-16,48,-9,38,-16],C,O,1.5);poly(m,[34,-32,35,-44,42,-52,48,-60,51,-54,49,-46,54,-41,48,-41,40,-39],'#2c2634',O,1.3);
  poly(m,[50,-47,59,-42,62,-30,58,-16,52,-12,54,-20,48,-25,53,-31,47,-37,52,-41],'#100a0e',O,1.2);poly(m,[54,-32,58,-30,55,-27,52,-29],RD);poly(m,[55,-30.5,56.5,-29.8,55,-28.6,53.8,-29.4],'#ffd8a0');
  rc(m,O,37.5,-28,7,1.8);poly(m,[34,-32,31,-28,32,-14,35,-20],A,O,1);poly(m,[39,-26,41,-26,41.5,-12,40,-6,39,-13],'rgba(120,14,20,.9)');rc(m,'#3a1a16',42,-19,7,1.6);
  /* 裂縫：主要的幾條透紅光 */
  for(const[p,w]of[[[47,-37,44,-30,46,-24,42,-16,45,-10,40,2,44,12],1.6],[[66,12,58,18,62,26,55,34,58,46],1.6],[[14,20,22,26,18,34,26,42],1.3],[[30,6,36,12,33,20],1.2],[[80,24,74,30,78,40],1.2]]){for(const[c,k]of[[O,w+1.6],['#b8301e',w*.7]]){m.strokeStyle=c;m.lineWidth=k;m.beginPath();m.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)m.lineTo(p[i],p[i+1]);m.stroke()}}
  for(const[a,b,q]of[[20,10,8],[10,34,7],[70,40,8],[42,-44,5],[30,44,9]])poly(m,[a,b,a+q,b-2,a+q*1.3,b+3,a+q*.5,b+5],V+'99');
  /* 掉在地上的碎片 */
  if(!top){for(const[a,b,q,c]of[[-16,56,9,A],[104,50,11,C],[112,64,7,B],[-22,40,6,B],[88,66,8,A],[14,68,6,C],[120,36,6,A]])poly(m,[a,b,a+q*.6,b-q*.5,a+q,b+q*.2,a+q*.5,b+q*.6],c,O,1);poly(m,[100,66,106,60,113,63,112,71,104,73],C,O,1);rc(m,O,104,66,5,1.4)}m.restore()}
/* 御神木：枯死的巨木，纏著注連繩，釘了稻草人。樹枝畫在 topCv */
function sacredTree(m,top){const O='#0e0a0a',limb=(p,w)=>{for(const[c,k]of[[O,w+2.5],['#4b3a2e',w],['rgba(140,112,86,.35)',w*.35]]){m.strokeStyle=c;m.lineWidth=k;m.lineJoin='bevel';m.beginPath();m.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)m.lineTo(p[i],p[i+1]);m.stroke()}};
  if(top){limb([34,14,20,-14,-10,-26,-26,-20],7);limb([20,-14,14,-36,-2,-46],4);limb([60,12,74,-18,102,-28,122,-18],7);limb([74,-18,78,-40,94,-52],4);limb([48,10,48,-24,38,-50],6);limb([48,-24,60,-44],3.5);limb([102,-28,112,-42],3);limb([-10,-26,-20,-38],3);return}
  poly(m,[-14,92,6,80,92,80,112,92,96,106,2,106],'rgba(0,0,0,.5)');poly(m,[-10,96,8,84,14,60,16,30,26,10,40,4,58,4,72,12,80,32,82,60,90,84,108,95,86,92,76,100,62,90,50,102,38,90,22,101,14,92],'#4b3a2e',O,2);poly(m,[58,4,72,12,80,32,82,60,90,84,108,95,86,92,72,80,68,40],'#33261e');for(const[a,b,c,d]of[[28,16,24,78],[40,12,38,84],[52,10,56,86],[64,20,68,74]]){m.strokeStyle='rgba(10,6,6,.55)';m.lineWidth=1.5;m.beginPath();m.moveTo(a,b);m.lineTo((a+c)/2+4,(b+d)/2);m.lineTo(c,d);m.stroke()}
  poly(m,[38,52,48,44,58,52,56,72,48,80,40,72],'#0a0607',O,1);for(const a of[44,51])rc(m,'#b8301e',a,58,2.5,2.5);
  poly(m,[13,34,30,41,50,43,70,40,83,33,83,42,70,49,50,52,30,50,13,43],'#a8976a',O,1.5);for(let i=0;i<9;i++)rc(m,'rgba(50,38,16,.6)',17+i*7.5,38+Math.sin(i/8*3.14)*5,2,8);for(const a of[24,44,64])poly(m,[a,50,a+6,51,a+4,56,a+8,58,a+3,67,a+2,60,a-2,58],'#cfc8b8',O,.8);
  for(const[a,b]of[[30,20],[70,62],[22,66]]){poly(m,[a-2,b-5,a+2,b-5,a+3,b,a+8,b+1,a+8,b+4,a+3,b+4,a+4,b+13,a+1,b+13,a,b+7,a-1,b+13,a-4,b+13,a-3,b+4,a-8,b+4,a-8,b+1,a-3,b],'#b39a5c',O,1);rc(m,'#d8d8e0',a-.8,b,2,5);rc(m,'#8e1f1f',a-2,b+5,4,3)}}
/* 掉下來的大鐘 */
function fallenBell(m){const O='#120c0a';poly(m,[-6,50,10,42,60,42,70,52,56,64,4,64],'rgba(0,0,0,.5)');m.save();m.translate(32,34);m.rotate(-.35);poly(m,[-14,-30,14,-30,22,-18,25,14,31,22,-31,22,-25,14,-22,-18],'#6b6238',O,2);poly(m,[-14,-30,-2,-30,-12,22,-31,22,-25,14,-22,-18],'#8f8550');rc(m,'#4a4326',-25,10,50,3);rc(m,'#4a4326',-22,-14,44,2.5);poly(m,[-6,-30,-6,-38,6,-38,6,-30],'#544c2c',O,1.5);poly(m,[10,22,14,4,8,-6,16,-16,20,-4,18,8,24,22],'#0c0809',O,1);m.restore();for(const[a,b]of[[4,58],[60,56]])poly(m,[a,b,a+6,b-4,a+9,b+2,a+3,b+5],'#6b6238',O,1)}
/* 古井：井口垂著頭髮，旁邊的棚子塌了 */
function oldWell(m){const O='#0e0a0c';poly(m,[-4,50,8,40,58,40,70,52,58,64,6,64],'rgba(0,0,0,.5)');poly(m,[6,22,20,10,44,10,58,22,58,48,44,60,20,60,6,48],'#5c616c',O,2);poly(m,[6,22,20,10,44,10,58,22,44,34,20,34],'#858b97',O,1.2);poly(m,[14,22,23,15,41,15,50,22,41,29,23,29],'#040305',O,1);for(let i=0;i<4;i++)rc(m,'rgba(0,0,0,.35)',12+i*12,40+(i&1)*6,9,1.5);crackS(m,40,36,5,.3);for(let i=0;i<6;i++){m.strokeStyle='#08060a';m.lineWidth=2;m.beginPath();m.moveTo(26+i*2.4,24);m.lineTo(24+i*2.8,34);m.lineTo(25+i*2.2+(i&1)*2,46+(i%3)*4);m.stroke()}
  for(const[a,b,c,d,w]of[[2,58,14,-8,4],[60,54,54,4,4],[14,-8,62,-2,5]]){m.strokeStyle=O;m.lineWidth=w+2;m.beginPath();m.moveTo(a,b);m.lineTo(c,d);m.stroke();m.strokeStyle='#54402f';m.lineWidth=w;m.beginPath();m.moveTo(a,b);m.lineTo(c,d);m.stroke()}rc(m,'#7d6a48',30,-3,2,14)}
const BIGO={N:deity,A:sacredTree,H:fallenBell,I:oldWell};
let topCv=null;
/* 鳥居的橫樑。直走的路看得到正面，橫走的路看到的是側面 */
function beam(m,ax,ay,bx,by,big){const k=big?1:.62,z=h2(ax*7+1,ay*5+bx);if(!big&&z<.26){m.save();if(ay===by){m.beginPath();m.rect(ax*T-10,ay*T-30,(1.1+z*3)*T,60);m.clip()}else{m.beginPath();m.rect(ax*T-10,ay*T-20,60,(1.2+z*3)*T);m.clip()}beam(m,ax,ay,bx+(ay===by?1e-9:0),by+(ay===by?0:1e-9),2);m.restore();return}if(big===2)big=0;if(ay===by){const y=ay*T-(big?16:8),a=ax*T-(big?14:4),b=bx*T+T+(big?14:4);poly(m,[a-4*k,y-9*k,a+6*k,y-5*k,b-6*k,y-5*k,b+4*k,y-9*k,b,y+4*k,a,y+4*k],'#2a2026',INK,1.2);rc(m,RED,a+4*k,y-1*k,b-a-8*k,6*k);rc(m,REDL,a+4*k,y-1*k,b-a-8*k,1.6*k);rc(m,INK,a+8*k,y+13*k,b-a-16*k,6*k);rc(m,RED,a+9*k,y+14*k,b-a-18*k,4*k);if(big){rc(m,'#2a2026',(a+b)/2-7,y+3,14,13);rc(m,'#d8b060',(a+b)/2-5,y+5,10,9)}}
  else{const x=ax*T+16,a=ay*T-(big?18:6),b=by*T+(big?2:26),w=big?7:6;rc(m,INK,x-w-1,a,w*2+2,b-a);rc(m,'#2a2026',x-w,a+1,w*2,b-a-2);rc(m,RED,x-w+2,a+3,w*2-4,b-a-6);rc(m,REDL,x-w+2,a+3,2,b-a-6)}}
/* 大東西只要看得到一部分，整座都看得到（只是景物，後面的人還是被擋住）。神像自己有微光，遠一點也看得清楚 */
const BIGAREA={N:[-1,-3,5,5],A:[-1,-1,5,4],H:[0,-1,2,3]};
function bigSeen(pts){const S=new Map();if(MAPK)for(const t of pts.hit){let x=t%W,y=(t/W)|0;const k=OB[y][x];if(!BIGAREA[k])continue;while(ob(x-1,y)===k)x--;while(ob(x,y-1)===k)y--;S.set(y*W+x,[k,x,y])}return[...S.values()]}
function clearBig(c,pts,ox,oy,s){for(const[k,x,y]of bigSeen(pts)){const[a,b,w,h]=BIGAREA[k],X=ox+(x+a+w/2)*T*s,Y=oy+(y+b+h/2)*T*s,R=Math.max(w,h)*T*s*.62,g=c.createRadialGradient(X,Y,R*.35,X,Y,R);g.addColorStop(0,`rgba(0,0,0,${k==='N'?.85:.5})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X-R,Y-R,R*2,R*2)}}
function drawShrineTop(ox,oy,s,viewer){if(!MAPK||!topCv)return;const x0=Math.max(0,-ox/s),y0=Math.max(0,-oy/s),x1=Math.min(W*T,(cv.width-ox)/s),y1=Math.min(H*T,(cv.height-oy)/s);if(x1>x0&&y1>y0){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=.92;ctx.drawImage(topCv,x0,y0,x1-x0,y1-y0,ox+x0*s,oy+y0*s,(x1-x0)*s,(y1-y0)*s);ctx.restore()}
  if(viewer&&G.running&&!G.paused&&Math.random()<.09){const a=Math.random()*6.28,r=Math.random()*6*T,q=REC;REC=false;fxP(viewer.x+Math.cos(a)*r,viewer.y+Math.sin(a)*r-40,{c:pick(['#8a8488','#6a666c','#a83a2c']),a:.9,spread:.5,sp:22,g:9,life:3.8,sz:1.8,add:false,drag:.2});REC=q}}
function renderShrine(){let s=7;for(let y=0;y<H;y++)for(let x=0;x<W;x++)s=Math.imul(s^OB[y][x].charCodeAt(0),16777619)+x|0;sSeed=s;
  GLOW=[];mapCv=document.createElement('canvas');mapCv.width=W*T*MS;mapCv.height=H*T*MS;const m=mapCv.getContext('2d');m.setTransform(MS,0,0,MS,0,0);const each=f=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)f(x,y,OB[y][x])},hi=k=>k==='W'||k==='F';
  each((x,y)=>shFloor(m,x,y));
  const late=[];
  /* 地面交界：石板和木地板的邊 */
  each((x,y)=>{const f=flOf(x,y);if(f!=='s'&&f!=='w'&&f!=='t')return;const px=x*T,py=y*T,c=f==='s'?'rgba(0,0,0,.45)':'#33211a',e=(a,b)=>FL[y+b]&&FL[y+b][x+a]!==undefined&&flOf(x+a,y+b)!==f&&flOf(x+a,y+b)!=='c'&&!hi(ob(x+a,y+b));if(e(0,-1))rc(m,c,px,py,T,2);if(e(0,1))rc(m,c,px,py+T-3,T,3);if(e(-1,0))rc(m,c,px,py,2,T);if(e(1,0))rc(m,c,px+T-2,py,2,T)});
  each((x,y,k)=>{if(k==='O')shWater(m,x,y);else if(k==='V')shCleft(m,x,y)});
  for(let i=0;i<52;i++){const x=(sr()*W|0),y=(sr()*H|0);if(grid[y][x]===0)splat(m,x*T+16,y*T+16,7+sr()*8,sr()<.4?'rgba(92,14,22,.6)':'rgba(8,8,10,.2)')}
  each((x,y,k)=>{if(grid[y][x]===0||k===' ')paintAO(m,x,y)});
  each((x,y)=>{if(FL[y][x]==='b'&&grid[y][x]===0){for(const[a,b]of D4)if(ob(x+a,y+b)==='O'){const px=x*T,py=y*T;a?(rc(m,INK,a>0?px+T-5:px,py,5,T),rc(m,RED,a>0?px+T-4:px+1,py,3,T)):(rc(m,INK,px,b>0?py+T-6:py,T,6),rc(m,RED,px,b>0?py+T-5:py+1,T,4))}}});
  each((x,y,k)=>{if(grid[y][x]===3)return paintTile(m,x,y);if(hi(k))return shWall(m,x,y,k);if(k===' '||k==='O'||k==='V')return;if(BIGO[k]){if(ob(x-1,y)!==k&&ob(x,y-1)!==k)late.push([x,y,k]);return}const f=SO[k];if(!f)return;const n=GLOW.length;m.save();m.translate(x*T,y*T);f(m,h2(x*3+1,y*7+2),x,y);m.restore();for(let i=n;i<GLOW.length;i++){GLOW[i][0]+=x*T;GLOW[i][1]+=y*T}});
  for(const[x,y,k]of late){m.save();m.translate(x*T,y*T);BIGO[k](m);m.restore();if(k==='N')GLOW.push([x*T+48,y*T-10,'255,70,40',120,.24])}
  /* 夜色：戶外偏藍，室內掛紙燈籠 */
  each((x,y,k)=>{const f=flOf(x,y);if(!'wtc'.includes(f)&&!hi(k)&&k!=='N')rc(m,'rgba(14,20,48,.3)',x*T,y*T,T,T);if(k==='W'&&grid[y+1]&&grid[y+1][x]===0&&'wt'.includes(FL[y+1][x])&&h2(x*5,y*3)<.1){const a=x*T+16,b=y*T+T-4;poly(m,[a-5,b-7,a+5,b-7,a+7,b,a+5,b+7,a-5,b+7,a-7,b],'#ffd08a','#3a1a10',1);rc(m,'#7d211b',a-4,b-9,8,2.5);rc(m,'#7d211b',a-4,b+6,8,2.5);GLOW.push([a,b,'255,170,90',70,.34])}});
  topCv=document.createElement('canvas');topCv.width=W*T;topCv.height=H*T;const q=topCv.getContext('2d');for(const[x,y,k]of late)if('NA'.includes(k)){q.save();q.translate(x*T,y*T);BIGO[k](q,true);q.restore()}
  each((x,y,k)=>{if(k==='X')for(const[a,b]of[[6,0],[0,6]])if(ob(x+a,y+b)==='X')beam(q,x,y,x+a,y+b,true);const f=FL[y][x],solid=(a,b)=>a>0&&b>0&&a<W-1&&b<H-1&&grid[b][a]!==0;if(grid[y][x]===0&&(f==='h'&&solid(x,y-1)&&solid(x,y+2)||f==='v'&&solid(x-1,y)&&solid(x+2,y))){for(const[a,b]of f==='h'?[[0,-1],[0,2]]:[[-1,0],[2,0]]){const px=(x+a)*T,py=(y+b)*T;if(grid[y+b]&&grid[y+b][x+a]!==0){m.save();m.translate(px,py);rc(m,INK,10,-4,11,34);rc(m,RED,11,-4,9,33);rc(m,REDL,11,-4,2.5,33);rc(m,'#1d181e',10,24,11,6);m.restore()}}f==='h'?beam(q,x,y-1,x,y+2):beam(q,x-1,y,x+2,y)}});
  m.globalCompositeOperation='lighter';for(const[x,y,c,R,a]of GLOW){const g=m.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);m.fillStyle=g;m.fillRect(x-R,y-R,R*2,R*2)}m.globalCompositeOperation='source-over';
  memCv=document.createElement('canvas');memCv.width=W*T/2;memCv.height=H*T/2;memX=memCv.getContext('2d');memX.setTransform(.5,0,0,.5,0,0);memT=0;
  miniBase=document.createElement('canvas');miniBase.width=W;miniBase.height=H;const n=miniBase.getContext('2d');each((x,y,k)=>{n.fillStyle=SMINI[k]||(k===' '?SMINI[FL[y][x]]:'#3a3430');n.fillRect(x,y,1,1)})}
/* ---------- 神社的任務 ---------- */
Object.assign(TOBJ,{
  向神像祈福(m){poly(m,[6,30,14,24,50,24,58,30,58,48,50,55,14,55,6,48],'#6a2a6a',INK,1.5);poly(m,[12,31,18,28,46,28,52,31,52,44,46,48,18,48,12,44],'#8a4088');for(const[a,b]of[[8,30],[56,30],[8,50],[56,50]])poly(m,[a-3,b-3,a+3,b-3,a+3,b+3,a-3,b+3],'#e8c050',INK,.8);poly(m,[22,42,25,22,31,8,33,8,39,22,42,42,32,46],'#f0d0a8','#5a3018',1.5);rc(m,'#5a3018',31.3,10,1.4,32);poly(m,[18,46,24,38,30,46,28,52,20,52],'#f4f0ea',INK,1);poly(m,[46,46,40,38,34,46,36,52,44,52],'#f4f0ea',INK,1);rc(m,'#ffe6a0',12,10,2,8);rc(m,'#ffe6a0',9,13,8,2);rc(m,'#ffe6a0',50,6,2,8);rc(m,'#ffe6a0',47,9,8,2)},
  點亮石燈籠(m){SO.L(m);GLOW.pop();rc(m,'#2a2430',13,5,6,6);poly(m,[26,30,29,18,31,30],'#c23a3a');poly(m,[27,18,29,11,31,18],'#ffcf60')},
  掛上繪馬(m){poly(m,[3,13,16,3,29,13,29,28,3,28],'#dcb87c','#5a3a1c',1.4);poly(m,[9,24,11,16,16,13,21,14,23,18,20,19,19,24],'#a8342a');rc(m,'#c23a3a',15,0,2,5)},
  擺正狛犬(m){m.save();m.translate(16,18);m.rotate(.3);m.scale(.86,.86);m.translate(-16,-14);SO.K(m);m.restore()},
  清洗手水舍(m){SO.Z(m);poly(m,[8,0,11,6,8,9,5,6],'#8fd0f0');poly(m,[24,-2,26,2,24,5,22,2],'#8fd0f0')},
  繫上注連繩(m){poly(m,[1,8,8,14,16,16,24,14,31,8,31,14,24,20,16,22,8,20,1,14],'#d8c084','#5a4420',1.3);for(let i=0;i<6;i++)rc(m,'rgba(90,68,32,.6)',4+i*5,12+(i<3?i*2:(5-i)*2),1.5,6);for(const a of[8,16,24])poly(m,[a-2,20,a+2,20,a+1,24,a+4,25,a+1,31,a,26,a-3,25],'#f4f0ea')},
  抽出御籤(m){poly(m,[8,10,24,10,27,14,25,30,7,30,5,14],'#8a4a2c','#1c0c08',1.3);rc(m,'#c9a35a',6,20,20,2);poly(m,[14,1,17,1,18,12,15,12],'#e8d8b0','#5a4420',.8);poly(m,[20,14,29,12,30,22,21,24],'#f4f0ea','#5a4420',.8);rc(m,'#a8342a',23,15,4,1.5);rc(m,'#3a3438',23,18,5,1)},
  敲響神樂鈴(m){rc(m,'#7d2c30',14.5,14,3,17);for(const[a,b]of[[16,3],[9,8],[23,8],[12,13],[20,13]])poly(m,[a-3,b-3,a+3,b-3,a+4,b+1,a+2,b+4,a-2,b+4,a-4,b+1],'#e8c050','#4a3410',1);poly(m,[14,30,8,34,11,28],'#c23a3a');poly(m,[18,30,24,34,21,28],'#3a6ab8')},
  修補鳥居(m){rc(m,INK,5,6,7,25);rc(m,RED,6,6,5,24);rc(m,INK,20,14,7,17);rc(m,RED,21,14,5,16);poly(m,[0,2,32,2,30,8,2,8],'#2a2026',INK,1);rc(m,RED,4,6,24,3);poly(m,[20,14,23,10,27,14],'#e8c090');rc(m,'#c9ccd2',14,20,2,10);rc(m,'#6b4a2c',12,18,6,4)},
  修好太鼓(m){SO.D(m);m.strokeStyle='#5a1a14';m.lineWidth=1.5;m.beginPath();m.moveTo(12,8);m.lineTo(16,14);m.lineTo(13,20);m.stroke();rc(m,'#d8b884',24,-2,3,14)},
  點燃大篝火(m){poly(m,[8,58,14,40,50,40,56,58],'#4a4e58',INK,1.5);for(const[a,b,c,d]of[[8,44,54,30],[10,30,56,46]]){m.strokeStyle='#4a2c1a';m.lineWidth=8;m.beginPath();m.moveTo(a,b);m.lineTo(c,d);m.stroke()}poly(m,[14,40,20,20,27,28,33,4,40,24,46,18,50,40],'#e0702a','#5a1a0a',1.5);poly(m,[22,40,28,28,33,16,38,30,42,40],'#ffd070')},
  修復神轎(m){rc(m,'#3a2418',0,44,64,6);rc(m,'#c9a35a',0,44,5,6);rc(m,'#c9a35a',59,44,5,6);box(m,14,24,36,30,'#8a2c30','#64191f',22);rc(m,'#1c1218',22,34,20,16);poly(m,[8,26,14,12,50,12,56,26,50,24,14,24],'#2a2026',INK,1.5);poly(m,[14,12,32,2,50,12],'#c9a35a','#4a3410',1.2);poly(m,[29,3,32,-5,35,3],'#e8c050','#4a3410',1);for(const a of[16,46])rc(m,'#e8c050',a,24,2.5,26);poly(m,[27,36,32,32,37,36,37,48,27,48],'#d8b05c')}});
