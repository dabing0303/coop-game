const GCONE=Math.PI*80/180,GNEAR=2;
/* 光線：射線對準每個牆角，邊緣是直的；被照到的牆和家具整格都看得見 */
const angN=a=>{a%=6.283185307;return a<0?a+6.283185307:a};
function cast(x,y,a,R,op,hit){const dx=Math.cos(a)||1e-9,dy=Math.sin(a)||1e-9;let tx=tile(x),ty=tile(y);const sx=dx>0?1:-1,sy=dy>0?1:-1,ax=Math.abs(T/dx),ay=Math.abs(T/dy);let mxT=((dx>0?tx+1:tx)*T-x)/dx,myT=((dy>0?ty+1:ty)*T-y)/dy,d=0;
  while(d<R){if(mxT<myT){d=mxT;mxT+=ax;tx+=sx}else{d=myT;myT+=ay;ty+=sy}if(d>=R)return R;if(op(tx,ty)){if(tx>=0&&ty>=0&&tx<W&&ty<H)hit.add(ty*W+tx);return d}}return R}
function visPoly(x,y,R,cone){const op=cone?opaqueB:opaque,A=[],hit=new Set(),N=120,near=GNEAR*T;for(let i=0;i<N;i++)A.push(i/N*6.283185307);
  const x0=Math.max(1,tile(x-R)),x1=Math.min(W-1,tile(x+R)+1),y0=Math.max(1,tile(y-R)),y1=Math.min(H-1,tile(y+R)+1);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const n=op(i-1,j-1)+op(i,j-1)+op(i-1,j)+op(i,j);if(n===0||n===4)continue;const X=i*T-x,Y=j*T-y;if(X*X+Y*Y>R*R)continue;const a=angN(Math.atan2(Y,X));A.push(angN(a-1e-4),angN(a+1e-4))}
  if(cone)for(const s of[-1,1])A.push(angN(cone.face+s*(GCONE-1e-3)),angN(cone.face+s*(GCONE+1e-3)));
  A.sort((a,b)=>a-b);const pts=[];for(const a of A){const d=cast(x,y,a,cone&&angDiff(a,cone.face)>GCONE?near:R,op,hit);pts.push(x+Math.cos(a)*d,y+Math.sin(a)*d)}
  pts.hit=hit;return pts}
function visPath(c,pts,ox,oy,s){c.beginPath();for(let i=0;i<pts.length;i+=2){const X=ox+pts[i]*s,Y=oy+pts[i+1]*s;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}
function visTiles(c,pts,ox,oy,s){c.beginPath();for(const t of pts.hit)c.rect(ox+(t%W)*T*s-.5,oy+((t/W)|0)*T*s-.5,T*s+1,T*s+1)}
function remember(pts,time){if(time-memT<.1&&time>=memT)return;memT=time;for(const f of[visPath,visTiles]){memX.save();f(memX,pts,0,0,1);memX.clip();memX.drawImage(mapCv,0,0,W*T,H*T);memX.restore()}}
function drawFog(viewer,vR,ox,oy,s,time){
  drawTop(ox,oy,s,viewer);
  const pts=visPoly(viewer.x,viewer.y,vR,viewer.kind==='g'?{face:viewer.face}:null);remember(pts,time);
  const px=ox+viewer.x*s,py=oy+viewer.y*s,lr=vR*s;
  fx.setTransform(1,0,0,1,0,0);fx.globalCompositeOperation='source-over';fx.clearRect(0,0,fog.width,fog.height);fx.fillStyle='rgba(5,3,10,.97)';fx.fillRect(0,0,fog.width,fog.height);fx.setTransform(FOGK,0,0,FOGK,0,0);
  // 走過的地方：霧裡留下淡淡的輪廓（只有場景，看不到人）
  fx.globalCompositeOperation='source-atop';fx.globalAlpha=.22;{const k=memCv.width/(W*T),x0=Math.max(0,-ox/s),y0=Math.max(0,-oy/s),x1=Math.min(W*T,(cv.width-ox)/s),y1=Math.min(H*T,(cv.height-oy)/s);if(x1>x0&&y1>y0)fx.drawImage(memCv,x0*k,y0*k,(x1-x0)*k,(y1-y0)*k,ox+x0*s,oy+y0*s,(x1-x0)*s,(y1-y0)*s)}fx.globalAlpha=1;
  fx.globalCompositeOperation='destination-out';
  const gr=fx.createRadialGradient(px,py,0,px,py,lr);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.45,'rgba(0,0,0,.97)');gr.addColorStop(.75,'rgba(0,0,0,.68)');gr.addColorStop(.93,'rgba(0,0,0,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=gr;
  visPath(fx,pts,ox,oy,s);fx.fill();visTiles(fx,pts,ox,oy,s);fx.fill();clearBig(fx,pts,ox,oy,s);
  fx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=true;ctx.drawImage(fog,0,0,cv.width,cv.height);
  if(viewer.kind==='h'){ctx.save();visPath(ctx,pts,ox,oy,s);ctx.clip();const k=.15+Math.sin(time*9)*.008+Math.sin(time*23)*.006,l=ctx.createRadialGradient(px,py,0,px,py,lr);l.addColorStop(0,`rgba(255,180,95,${k})`);l.addColorStop(1,'rgba(255,170,90,0)');ctx.fillStyle=l;ctx.fillRect(px-lr,py-lr,lr*2,lr*2);ctx.restore()}
  ctx.save();ctx.setTransform(s,0,0,s,ox,oy);drawCharge(ctx);ctx.restore()}
/* 用誰的眼睛看：自己；觀戰且只能看隊友時是那位隊友；看全場時沒有迷霧 */
const eyes=()=>G.fin?null:!G.spectate?G.player:SPEC==='team'?camTarget():null;
function specMove(d){const l=specList();camTarget();G.spec=l[(G.specI+d+l.length)%l.length];G.miniT=-9;hud()}
