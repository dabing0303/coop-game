/* ========== 遊樂園的環園小火車 ==========
   軌道是地圖最外圈。平常沒電、停著不動；來電或有人在車頭充飽電（rides.js）就開一段，沒電了又停在半路。
   位置由「這一趟的起點、長度、開車時間」算出來，不用一直傳座標。
   車廂是平的：走上去就會被載著走，走下來就離開。車頭是實心的：擋路，開過來會把人推到旁邊，不扣血。
   每個人只移動自己負責的角色：房主管電腦和自己，朋友管自己。 */
const TRN={v:205,cars:[0,45,88,131]},WARN=2.2;
const railPts=()=>[[1,1],[W-2,1],[W-2,H-2],[1,H-2]],railLen=()=>2*(W-3+H-3)*T;
function railCells(){const L=[],R=railPts();R.forEach(([x,y],i)=>{const[a,b]=R[(i+1)%4],dx=Math.sign(a-x),dy=Math.sign(b-y);for(;x!==a||y!==b;x+=dx,y+=dy)L.push([x,y])});return L}
function railAt(s){const R=railPts(),l0=railLen();s=((s%l0)+l0)%l0;for(let i=0;;i=(i+1)%4){const p=R[i],q=R[(i+1)%4],l=(Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]))*T;if(s<=l){const k=s/l;return[(p[0]+(q[0]-p[0])*k)*T+T/2,(p[1]+(q[1]-p[1])*k)*T+T/2]}s-=l}}
/* 起步、停車有加減速 */
const trnEase=u=>{const k=.12,v=1/(1-k);return u<=0?0:u>=1?1:u<k?v*u*u/(2*k):u>1-k?1-v*(1-u)*(1-u)/(2*k):v*(u-k/2)};
/* 目前這一趟（或上一趟）：go 開車、end 停車、s 起點、len 多遠 */
function trainS(t){const q=pk().f.train;return q.s+q.len*trnEase((t-q.go)/Math.max(.1,q.end-q.go))}
/* 0 沒電、1 正常；來電前後燈會閃 */
const powAt=(q,t)=>{const d=q.go-t;return d>WARN||t>=q.end?0:d>0?(Math.sin(t*31)+Math.sin(t*17)>0?1:.15):q.end-t<.8?(Math.sin(t*40)>0?.8:.2):1},trainPow=t=>powAt(pk().f.train,t);
function trainPose(t){const s=trainS(t);return TRN.cars.map(o=>{const a=railAt(s-o+13),b=railAt(s-o-13);return{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,a:Math.atan2(a[1]-b[1],a[0]-b[0])}})}
const loc=(p,x,y)=>{const c=Math.cos(p.a),s=Math.sin(p.a),dx=x-p.x,dy=y-p.y;return[dx*c+dy*s,dy*c-dx*s]},wld=(p,u,v)=>{const c=Math.cos(p.a),s=Math.sin(p.a);return[p.x+u*c-v*s,p.y+u*s+v*c]};
let trT=0;
const trainOn=()=>MAPK===PARK&&!!G;
/* 朋友端的時間是一格一格收到的，這裡把它走順 */
function trainClock(dt){const d=G.time-trT;if(Math.abs(d)>1)trT=G.time;else trT+=dt+d*Math.min(1,dt*3)}
function rideOne(e,p,q,dt){
  for(let i=1;i<p.length;i++){const[u,v]=loc(p[i],e.x,e.y);if(Math.abs(u)>22||Math.abs(v)>14)continue;const[x,y]=wld(q[i],u,v);if(!collideW(x,y,e.r)){e.x=x;e.y=y}return}
  /* 車頭開過來：先往前帶，再往旁邊推開 */
  const[u,v]=loc(q[0],e.x,e.y),R=e.r;if(Math.abs(u)>23+R||Math.abs(v)>14+R)return;
  if(u>0){const x=e.x+q[0].x-p[0].x,y=e.y+q[0].y-p[0].y;if(!collideW(x,y,e.r)){e.x=x;e.y=y}}
  const k=Math.min(14+R-Math.abs(v)+.5,280*dt),g=v>=0?1:-1;for(const s of[g,-g]){const x=e.x-Math.sin(q[0].a)*s*k,y=e.y+Math.cos(q[0].a)*s*k;if(!collideW(x,y,e.r)){e.x=x;e.y=y;return}}}
/* ---------- 畫面 ---------- */
function drawTrain(c){if(!trainOn())return;drawRides(c);const L=trainPose(trT),t=trT,INK2='#150f16',pw0=trainPow(t),mv=Math.abs(trainS(t+.05)-trainS(t))/.05;
  for(let i=L.length-1;i>=0;i--){const p=L[i],w=[RAILC.r,RAILC.y,RAILC.t][i%3];c.save();c.translate(p.x+3,p.y+6);c.rotate(p.a);poly(c,[-21,-13,21,-13,21,13,-21,13],'rgba(0,0,0,.4)');c.restore();c.save();c.translate(p.x,p.y);c.rotate(p.a);
    if(i){/* 平板車廂：能走上去 */rc(c,INK2,18,-2,7,4);poly(c,[-20,-14,20,-14,20,14,-20,14],w);poly(c,[-18,-11.5,18,-11.5,18,11.5,-18,11.5],'#8a6446');for(let k=0;k<6;k++)rc(c,'rgba(30,14,10,.35)',-18+k*6,-11.5,1.2,23);rc(c,'rgba(255,230,190,.14)',-18,-11.5,36,2);for(const x of[-20,17.5])for(const y of[-14,11.5])rc(c,pw0>.5?'#ffe08a':'#6a5a48',x,y,2.5,2.5);if(i===2)poly(c,[4,-11,10,-11,8,-4,3,-6],'rgba(20,10,12,.7)')}
    else{poly(c,[-22,-13,12,-13,23,-7,23,7,12,13,-22,13],'#2f7a78',INK2,2.4);poly(c,[-22,5,20,5,12,13,-22,13],'#1f5257');poly(c,[-21,-12,-4,-12,-4,12,-21,12],'#9c2f33',INK2,1.8);poly(c,[-18,-8,-8,-8,-8,8,-18,8],'#6b1f28',INK2,1);poly(c,[4,-5,9,-7,14,-5,14,5,9,7,4,5],'#15111a','#d9a441',2);rc(c,'#d9a441',-3,-12,2.4,24);poly(c,[20,-5,25,-4,25,4,20,5],pw0>.5?'#ffe9a8':'#4a4038',INK2,1.2);if(pw0>.5){rc(c,'#ff4a3a',22,-3,2,2);rc(c,'#ff4a3a',22,1,2,2)}}
    c.restore()}
  /* 煙：平平的幾片，往後飄 */
  const h=L[0];if(pw0<=0)return;c.save();if(mv>2)for(let k=0;k<5;k++){const a=(t*1.3+k/5)%1,b=railAt(trainS(t)-10-a*(18+mv*.28)),r=4+a*9;c.globalAlpha=(1-a)*.34;poly(c,[b[0]-r,b[1]-14-a*16,b[0]-r*.3,b[1]-14-a*16-r,b[0]+r*.8,b[1]-15-a*16-r*.6,b[0]+r,b[1]-12-a*16,b[0]+r*.2,b[1]-14-a*16+r*.8],'#b9aebb')}c.restore();
  c.save();c.globalCompositeOperation='lighter';const[x,y]=wld(h,60,0),g=c.createRadialGradient(x,y,4,x,y,70);g.addColorStop(0,`rgba(255,226,150,${.3*pw0})`);g.addColorStop(1,'rgba(255,226,150,0)');c.fillStyle=g;c.fillRect(x-70,y-70,140,140);c.restore()}
const RAILC={r:'#9c2f33',y:'#c98f38',t:'#2f7a78'};
function miniTrain(c,sc){if(!trainOn())return;miniRides(c,sc);const L=trainPose(trT),on=trainPow(trT)>.5;L.forEach((p,i)=>{const s=(i?1.1:1.5)*sc,x=p.x/T*sc,y=p.y/T*sc;c.fillStyle='#150f16';c.fillRect(x-s/2-1,y-s/2-1,s+2,s+2);c.fillStyle=!on?'#8d8292':i?'#ffd98a':'#fff';c.fillRect(x-s/2,y-s/2,s,s)})}
