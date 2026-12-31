const BIGN=['重啟中央電箱','修復地下室鍋爐','解開大鐘封印','重組破碎神龕'];
const TASKN=['修理保險絲','尋找鑰匙碎片','破解密碼鎖','啟動發電機','點燃蠟燭陣','拼湊日記','調整收音機','解開符咒','修好電話','找回人偶','修復鏡子','打開保險箱','點亮油燈','調準時鐘','封印棺木','畫出結界','收集供品','解讀石碑','修好鋼琴','找回懷錶'];
/* ---------- 地圖 ---------- */
/* 地圖清單：加新地圖就加一行（CONF.map 是第幾張，-1 是隨機）。at 是選單預覽圖要拍哪裡（格子座標），要在產生之後呼叫。
   MAPK 是這一場用的那張。FL、OB 是神社每一格的外觀，洋館用不到 */
const MAPS=[{name:'洋館',desc:'房間多、轉角多，走廊和門口容易堵人',at:()=>[rooms[14].cx,rooms[14].cy]},
  {name:'荒廢神社',desc:'戶外開闊，有竹林、墓地和地裂，主殿供著碎裂的神像',at:()=>[PRAY.tx+1,PRAY.ty-2]},
  {name:'廢棄遊樂園',size:[8,7,2],desc:'地圖最大，分成四區，每場位置不同。最外圈有小火車，偶爾來電會開動，走上車廂就能搭',at:()=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(OB[y][x]==='O')return[x+1,y];return[30,24]}}];
let MAPK=0,FL=null,OB=null;
function walk(x,y){if(x<0||y<0||x>=W||y>=H)return false;const v=grid[y][x];return v===0||v===3}
function opaque(x,y){if(x<0||y<0||x>=W||y>=H)return true;const v=grid[y][x];return v===1||v===2}
/* 洋館：6×6 個房間，用門連起來 */
function mansionBody(spawnRooms,reachAll,openN){
  const R=(x,y)=>rooms[y*RX+x];let guard=0;
  // 門：有寬有窄
  const door=(a,b)=>{const wide=Math.random()<.65;if(b.rx!==a.rx){const L=a.rx<b.rx?a:b,x=L.x0+RW,y=L.y0+rnd(1,RH-3);grid[y][x]=0;if(wide)grid[y+1][x]=0}else{const U=a.ry<b.ry?a:b,y=U.y0+RH,x=U.x0+rnd(1,RW-3);grid[y][x]=0;if(wide)grid[y][x+1]=0}};
  const key=(a,b)=>{const i=a.ry*RX+a.rx,j=b.ry*RX+b.rx;return i<j?i+'-'+j:j+'-'+i};
  const vis=new Set([0]),edges=new Set(),st=[rooms[0]];
  while(st.length){const c=st[st.length-1];const nb=D4.map(([dx,dy])=>[c.rx+dx,c.ry+dy]).filter(([x,y])=>x>=0&&y>=0&&x<RX&&y<RY&&!vis.has(y*RX+x));if(!nb.length){st.pop();continue}const [nx,ny]=pick(nb),n=R(nx,ny);door(c,n);vis.add(ny*RX+nx);edges.add(key(c,n));st.push(n)}
  let extra=0;while(extra<14&&guard++<500){const a=pick(rooms),[dx,dy]=pick([[1,0],[0,1]]),bx=a.rx+dx,by=a.ry+dy;if(bx>=RX||by>=RY)continue;const b=R(bx,by),k=key(a,b);if(edges.has(k))continue;edges.add(k);door(a,b);extra++}
  const reserved=new Set();const res=(x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)reserved.add((y+dy)*W+x+dx)};
  // 大廳：打通相鄰房間
  let merges=0;guard=0;while(merges<6&&guard++<200){const a=pick(rooms),hz=Math.random()<.5,bx=a.rx+(hz?1:0),by=a.ry+(hz?0:1);if(bx>=RX||by>=RY)continue;const b=R(bx,by);
    if(a.merged||b.merged)continue;
    if(hz){const x=a.x0+RW;for(let y=a.y0;y<a.y0+RH;y++)grid[y][x]=0}else{const y=a.y0+RH;for(let x=a.x0;x<a.x0+RW;x++)grid[y][x]=0}
    a.merged=b.merged=true;merges++}
  // 房內結構：柱子群、隔間牆、L 形牆、雜物間
  for(const r of rooms){r.kind='plain';const sp=spawnRooms.includes(r);for(let att=0;att<1;att++){const kind=pick(['pillars','pillars','partition','partition','lwall','clutter','plain']);
    const {x0,y0}=r,cells=[];
    if(kind==='pillars'){const n=rnd(2,3);for(let i=0;i<n;i++){const x=x0+rnd(1,RW-3),y=y0+rnd(1,RH-3);cells.push([x,y],[x+1,y],[x,y+1],[x+1,y+1])}}
    else if(kind==='partition'){if(Math.random()<.5){const x=x0+rnd(3,RW-4),gap=rnd(1,RH-3);for(let y=y0;y<y0+RH;y++)if(y!==y0+gap&&y!==y0+gap+1)cells.push([x,y])}
      else{const y=y0+rnd(2,RH-3),gap=rnd(1,RW-3);for(let x=x0;x<x0+RW;x++)if(x!==x0+gap&&x!==x0+gap+1)cells.push([x,y])}}
    else if(kind==='lwall'){const x=x0+rnd(2,RW-5),y=y0+rnd(1,RH-4),len=rnd(3,4);for(let i=0;i<len;i++)cells.push([x+i,y]);for(let j=1;j<3;j++)cells.push([x,y+j])}
    else if(kind==='pillar1'){const x=x0+rnd(1,RW-3),y=y0+rnd(1,RH-3);cells.push([x,y],[x+1,y],[x,y+1],[x+1,y+1])}
    else if(kind==='lsmall'){const x=x0+rnd(1,RW-3),y=y0+rnd(1,RH-3);cells.push([x,y],[x+1,y],[x,y+1])}
    if(cells.some(([x,y])=>reserved.has(y*W+x))){r.kind='plain';continue}
    r.kind=kind;if(!cells.length)break;
    const old=cells.map(([x,y])=>grid[y][x]);cells.forEach(([x,y])=>grid[y][x]=1);
    if(!reachAll()){cells.forEach(([x,y],i)=>grid[y][x]=old[i]);r.kind='plain';continue}break}}
  // 填死路：只有一個方向走得出去的格子填成牆，填完可能又露出新的，所以重複到沒有為止；門洞有一側被牆堵住也填（會切斷路線的不填）
  for(let again=true;again;){again=false;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(grid[y][x]!==0)continue;
    const V=x%(RW+1)===0,Z=y%(RH+1)===0,half=V!==Z&&(V?grid[y][x-1]===1||grid[y][x+1]===1:grid[y-1][x]===1||grid[y+1][x]===1);
    if(openN(x,y)<=1||half){grid[y][x]=1;if(reachAll())again=true;else grid[y][x]=0}}}
}
/* 大地圖要多一點任務、物資：各遊戲 config.js 的 rec 用這個判斷。加新地圖時不用改遊戲 */
const bigMap=c=>!!(MAPS[c.map]||{}).size;
function genMap(m=CONF.map){
  MAPK=m<0?rnd(0,MAPS.length-1):m||0;FL=OB=null;setSize(...MAPS[MAPK].size||[]);
  grid=[];for(let y=0;y<H;y++)grid.push(new Uint8Array(W).fill(1));
  rooms=[];
  for(let ry=0;ry<RY;ry++)for(let rx=0;rx<RX;rx++){const x0=rx*(RW+1)+1+OF,y0=ry*(RH+1)+1+OF;for(let y=y0;y<y0+RH;y++)for(let x=x0;x<x0+RW;x++)grid[y][x]=0;rooms.push({rx,ry,x0,y0,cx:x0+(RW>>1),cy:y0+(RH>>1)})}
  const humanRooms=[rooms[0],rooms[1],rooms[RX],rooms[RX+1]],ghostRoom=rooms[rooms.length-1],spawnRooms=[...humanRooms,ghostRoom],start=rooms[0].cy*W+rooms[0].cx;
  const reachAll=()=>{gridVer++;const d=bfsRaw(start);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(grid[y][x]===0&&d[y*W+x]<0)return false;return true};
  const openN=(x,y)=>D4.filter(([dx,dy])=>grid[y+dy]&&grid[y+dy][x+dx]===0).length;
  if(MAPK===PARK)parkBody(start);else if(MAPK)shrineBody(start);else mansionBody(spawnRooms,reachAll,openN);
  // 任務：放在非出生房、走得到的地板
  const tasks=[];const cand=shuffle(rooms.filter(r=>!spawnRooms.includes(r)));gridVer++;const reach=bfsRaw(start);
  // 大型任務比較難放，先挑房間；某一間放不下就換下一間，數量才會跟設定一樣
  const put=(big,n)=>{const out=[];for(let c=cand.length-1;c>=0&&out.length<n;c--){const r=cand[c];let tx=0,ty=0,ok=false;
    for(let k=0;k<(big?120:60)&&!ok;k++){if(big){tx=r.x0+rnd(1,RW-3);ty=r.y0+rnd(1,RH-3);ok=[[0,0],[1,0],[0,1],[1,1]].every(([dx,dy])=>grid[ty+dy][tx+dx]===0&&(MAPK!==PARK||parkTaskOk(tx+dx,ty+dy))&&reach[(ty+dy)*W+tx+dx]>=0)}else{tx=r.x0+rnd(1,RW-2);ty=r.y0+rnd(1,RH-2);ok=grid[ty][tx]===0&&(MAPK!==PARK||parkTaskOk(tx,ty))&&reach[ty*W+tx]>=0&&D4.filter(([dx,dy])=>grid[ty+dy][tx+dx]===0).length>=3}}
    if(!ok)continue;cand.splice(c,1);const L=MAPK===PARK?(big?PBIGS:PTASKS):MAPK?(big?BIGS:TASKS):big?BIGN:TASKN;out.push({tx,ty,x:big?(tx+1)*T:tx*T+T/2,y:big?(ty+1)*T:ty*T+T/2,prog:0,done:false,big,name:L[out.length%L.length]})}return out};
  {const pray=MAPK===1&&N_BIG>0,B=put(true,N_BIG-(pray?1:0));if(pray)B.push({...PRAY,prog:0,done:false,big:true,name:'向神像祈福'});      // 神社一定有一個大型任務在主殿的神像前
  tasks.push(...put(false,NTASK),...B)}
  // 家具（雜物間特別多）
  if(MAPK===PARK);else if(MAPK)shrineFurnish(tasks,start);
  else for(const r of rooms){const n=r.kind==='clutter'?rnd(6,9):rnd(1,3),placed=[];let tries=0;
    while(placed.length<n&&tries++<80){const x=r.x0+rnd(1,RW-2),y=r.y0+rnd(1,RH-2);
      if(grid[y][x]!==0)continue;
      if(placed.some(p=>Math.abs(p[0]-x)<=1&&Math.abs(p[1]-y)<=1)&&r.kind!=='clutter')continue;
      if(tasks.some(t=>x>=t.tx-1&&x<=t.tx+(t.big?2:1)&&y>=t.ty-1&&y<=t.ty+(t.big?2:1)))continue;
      grid[y][x]=4;if(D4.some(([dx,dy])=>grid[y+dy][x+dx]===0&&openN(x+dx,y+dy)<=1)||!reachAll()){grid[y][x]=0;continue}placed.push([x,y])}}
  // 出口候選：外牆且內側是地板
  const cands=[];
  for(const r of rooms){if(humanRooms.includes(r))continue;
    for(let x=r.x0+1;x<r.x0+RW-1;x++){if(r.ry===0&&grid[1][x]===0)cands.push({tx:x,ty:0,dx:0,dy:-1});if(r.ry===RY-1&&grid[H-2][x]===0)cands.push({tx:x,ty:H-1,dx:0,dy:1})}
    for(let y=r.y0+1;y<r.y0+RH-1;y++){if(r.rx===0&&grid[y][1]===0)cands.push({tx:0,ty:y,dx:-1,dy:0});if(r.rx===RX-1&&grid[y][W-2]===0)cands.push({tx:W-1,ty:y,dx:1,dy:0})}}
  // 出生點：地形生成完，再從房內空地挑分散的位置
  {gridVer++;const rd=bfsRaw(start),free=(x,y)=>grid[y]&&grid[y][x]===0&&rd[y*W+x]>=0;
    const pickSp=(r,n)=>{const c=[];for(let y=r.y0+1;y<r.y0+RH-1;y++)for(let x=r.x0+1;x<r.x0+RW-1;x++){if(!free(x,y))continue;const open=D4.filter(([dx,dy])=>free(x+dx,y+dy)).length;c.push({x,y,open})}
      let pool=c.filter(p=>p.open===4);if(pool.length<n)pool=c.filter(p=>p.open>=2);if(pool.length<n)pool=c;
      const out=[pool.slice().sort((a,b)=>Math.hypot(a.x-r.cx,a.y-r.cy)-Math.hypot(b.x-r.cx,b.y-r.cy))[0]];
      while(out.length<n){let best=null,bd=-1;for(const p of pool){if(out.includes(p))continue;const d=Math.min(...out.map(o=>Math.hypot(o.x-p.x,o.y-p.y)));if(d>bd){bd=d;best=p}}if(!best)break;out.push(best)}
      while(out.length<n)out.push(out[out.length-1]);return out.map(p=>({x:p.x*T+T/2,y:p.y*T+T/2}))};
    for(const r of humanRooms)r.spawns=pickSp(r,6);ghostRoom.spawns=pickSp(ghostRoom,2)}
  gridVer++;
  return {tasks,exitCands:cands,spawnRooms};
}
/* ---------- 繪製 ---------- */
const opaqueB=(x,y)=>opaque(x,y)||grid[y][x]===4;
/* 地圖傳給朋友的內容 */
const mapMsg=()=>({mk:MAPK,grid:grid.map(r=>r.join('')),rooms:rooms.map(r=>[r.x0,r.y0]),fl:FL&&FL.map(r=>r.join('')),ob:OB&&OB.map(r=>r.join('')),pk:trainOn()?pkMsg():0});
