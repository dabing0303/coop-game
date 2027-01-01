/* ---------- 尋路、視線、碰撞 ---------- */
/* BFS：地圖只在生成和開出口時改變，所以結果可以快取（回傳值唯讀，不可修改） */
let gridVer=0,bfsCache=new Map(),bfsVer=-1,BFSQ=null,WALK=null;
function bfsRaw(s){if(!BFSQ||BFSQ.length!==W*H)BFSQ=new Int32Array(W*H);if(!WALK||WALK.ver!==gridVer){WALK=new Uint8Array(W*H);WALK.ver=gridVer;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=grid[y][x];WALK[y*W+x]=v===0||v===3?1:0}}
  const d=new Int16Array(W*H).fill(-1),q=BFSQ,w=WALK;let h=0,t=0;if(s<0||s>=W*H)return d;d[s]=0;q[t++]=s;
  while(h<t){const c=q[h++],cx=c%W,nd=d[c]+1;
    if(cx>0){const n=c-1;if(w[n]&&d[n]<0){d[n]=nd;q[t++]=n}}
    if(cx<W-1){const n=c+1;if(w[n]&&d[n]<0){d[n]=nd;q[t++]=n}}
    if(c>=W){const n=c-W;if(w[n]&&d[n]<0){d[n]=nd;q[t++]=n}}
    if(c<W*H-W){const n=c+W;if(w[n]&&d[n]<0){d[n]=nd;q[t++]=n}}}return d}
function bfs(s){if(bfsVer!==gridVer){bfsCache.clear();bfsVer=gridVer}let d=bfsCache.get(s);if(d){bfsCache.delete(s);bfsCache.set(s,d);return d}
  d=bfsRaw(s);bfsCache.set(s,d);if(bfsCache.size>500)bfsCache.delete(bfsCache.keys().next().value);return d}
function buildPath(sd,target){if(sd[target]<0)return[];const p=[];let c=target;
  while(sd[c]>0){p.push(c);const cx=c%W,cy=(c/W)|0;let nx=-1;for(const[dx,dy]of D4){const n=(cy+dy)*W+cx+dx;if(cx+dx>=0&&cx+dx<W&&cy+dy>=0&&cy+dy<H&&sd[n]===sd[c]-1){nx=n;break}}if(nx<0)break;c=nx}
  return p.reverse()}
function collideW(x,y,r){const x0=tile(x-r),x1=tile(x+r),y0=tile(y-r),y1=tile(y+r);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(!walk(tx,ty)){const cx=clamp(x,tx*T,tx*T+T),cy=clamp(y,ty*T,ty*T+T);if((x-cx)**2+(y-cy)**2<r*r)return true}return false}
function clearLine(x1,y1,x2,y2,r){const d=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.ceil(d/6));for(let i=1;i<=n;i++)if(collideW(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,r+1))return false;return true}
function los(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/8);for(let i=1;i<n;i++)if(opaque(tile(x1+(x2-x1)*i/n),tile(y1+(y2-y1)*i/n)))return false;return true}
/* 圓形碰到的牆裡陷最深的那一點：往外的方向 nx,ny、陷多深 pen、是不是牆角 */
function wallTouch(x,y,r){let b=null;const x0=tile(x-r),x1=tile(x+r),y0=tile(y-r),y1=tile(y+r);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(!walk(tx,ty)){const cx=clamp(x,tx*T,tx*T+T),cy=clamp(y,ty*T,ty*T+T),d=Math.hypot(x-cx,y-cy);if(d<r&&d>0&&(!b||r-d>b.pen))b={nx:(x-cx)/d,ny:(y-cy)/d,pen:r-d,corner:Math.abs(x-cx)>.01&&Math.abs(y-cy)>.01}}return b}
function moveEnt(e,dx,dy,sp,dt){const len=Math.hypot(dx,dy);if(len<.05)return;const m=Math.min(1,len);dx/=len;dy/=len;
  const ride=trainOn()&&(e.kind==='h'||e.kind==='g'),hit=(x,y)=>collideW(x,y,e.r)||bodyHit(e,x,y)||ride&&rideHit(e,x,y);
  const total=sp*m*dt*(ride?dizzy(e):1),steps=Math.ceil(total/3),s=total/steps;
  for(let i=0;i<steps;i++){
    /* 碰到牆角：沿著圓邊滑過去，不會卡住。正面撞平的牆不會滑 */
    const c=wallTouch(e.x+dx*s,e.y+dy*s,e.r);
    if(c&&c.corner){const d=-c.ny*dx+c.nx*dy;if(Math.abs(d)>.04){const k=Math.sign(d)*Math.max(Math.abs(d),.55)*s,x=e.x-c.ny*k,y=e.y+c.nx*k;if(!hit(x,y)){e.x=x;e.y=y;continue}if(!hit(x+c.nx*c.pen,y+c.ny*c.pen)){e.x=x+c.nx*c.pen;e.y=y+c.ny*c.pen;continue}}}
    /* 車頭、木馬、碰碰車：沿著邊緣繞過去 */
    const q=ride&&rideTouch(e.x+dx*s,e.y+dy*s,e.r);if(q&&dx*q.nx+dy*q.ny<-.15){const d=-q.ny*dx+q.nx*dy;/* 幾乎正對中心：選定一邊就繞到底，不然會左右來回卡住 */const g=Math.abs(d)<.6&&G.time<(e.rkT||0)?e.rk:d<0?-1:1;e.rk=g;e.rkT=G.time+.5;const k=g*Math.max(Math.abs(d),.6)*s,x=e.x-q.ny*k,y=e.y+q.nx*k;if(!hit(x,y)){e.x=x;e.y=y;continue}}
    const nx=e.x+dx*s;if(!hit(nx,e.y))e.x=nx;else if(Math.abs(dy)<.3){const a=e.y+2,b=e.y-2;if(!hit(nx,a))e.y=a;else if(!hit(nx,b))e.y=b}
    const ny=e.y+dy*s;if(!hit(e.x,ny))e.y=ny;else if(Math.abs(dx)<.3){const a=e.x+2,b=e.x-2;if(!hit(a,ny))e.x=a;else if(!hit(b,ny))e.x=b}}
  e.face=Math.atan2(dy,dx)}
function followPath(e){if(e.det){const D=e.det;if(G.time<D.t&&D.path.length){const k=e.path;e.path=D.path;e.det=null;const d=followPath(e);D.path=e.path;e.path=k;e.det=D;return d}e.det=null;e.think=0}
  if(!e.path||!e.path.length)return{x:0,y:0};
  while(e.path.length){const c=e.path[0],cx=(c%W)*T+T/2,cy=((c/W)|0)*T+T/2;if(Math.hypot(cx-e.x,cy-e.y)<8)e.path.shift();else break}
  if(!e.path.length)return{x:0,y:0};
  for(let k=Math.min(4,e.path.length-1);k>0;k--){const c=e.path[k],cx=(c%W)*T+T/2,cy=((c/W)|0)*T+T/2;if(clearLine(e.x,e.y,cx,cy,e.r)&&rideLine(e.x,e.y,cx,cy,e.r)){e.path.splice(0,k);break}}
  const c=e.path[0];return{x:(c%W)*T+T/2-e.x,y:((c/W)|0)*T+T/2-e.y}}
/* 想去遠處卻在原地打轉超過 4 秒（例如夾在兩台碰碰車中間）：先繞去旁邊幾格外，再重新找路 */
function detour(e){const n=e.path&&e.path.length&&!e.working&&e.path[e.path.length-1];if(!n&&n!==0||Math.hypot((n%W)*T+16-e.x,((n/W)|0)*T+16-e.y)<2.5*T){e.dtT=G.time;return}
  if(e.dtX==null||Math.hypot(e.x-e.dtX,e.y-e.dtY)>1.4*T){e.dtX=e.x;e.dtY=e.y;e.dtT=G.time;return}if(!(G.time-e.dtT>4))return;
  const sd=bfs(tIdx(e.x,e.y)),L=[];for(let c=0;c<W*H;c++)if(sd[c]>=4&&sd[c]<=8)L.push(c);e.dtT=G.time;e.dtX=null;if(L.length)e.det={t:G.time+2.6,path:buildPath(sd,pick(L))}}
function stuckCheck(e,dt){e.stuckT+=dt;if(e.stuckT>.7){detour(e);if(Math.hypot(e.x-e.lx,e.y-e.ly)<4&&e.path&&e.path.length&&!e.working){e.nudgeT=.25;const a=Math.random()*6.28;e.nudgeDir={x:Math.cos(a),y:Math.sin(a)};e.think=0}e.stuckT=0;e.lx=e.x;e.ly=e.y}}
