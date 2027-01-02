let STEP_DT=.02;
function update(dt){readLocal();REC=!G.solo;let rem=dt;while(rem>1e-4&&G.running){const s=Math.min(.02,rem);step(s);rem-=s}REC=false}
let last=0,lastSim=0;
function runHost(dt){update(dt*(G.ff&&G.solo?3:1));if(G.solo){EV=[];return}G.snapT-=dt;if(G.snapT<=0||!G.running){G.snapT=.05;G.snapN=(G.snapN||0)+1;netAll(pkSnap(snapMsg(G.snapN%4===0||!G.running)))}}
/* 電腦跑不動時自動降低畫面解析度（1 → 0.8 → 0.65），操作和規則不受影響。降了沒有比較快就還原，之後不再試 */
const QL=[1,.8,.65],qa={n:0,t:0,lv:0,was:0,off:false};
function autoQuality(gap){if(qa.off||!G||!G.running||G.paused||document.hidden||gap>1000){qa.n=qa.t=0;return}
  qa.n++;qa.t+=gap;if(qa.t<3000)return;const avg=qa.t/qa.n;qa.n=qa.t=0;const set=l=>{qa.lv=l;QS=QL[l];resize()};
  if(qa.was){const ok=avg<qa.was*.92;qa.was=0;if(!ok){set(qa.lv-1);qa.off=true;return}}
  if(avg>24&&qa.lv<QL.length-1){qa.was=avg;set(qa.lv+1)}}
function frame(ts){const gap=ts-last,dt=Math.min(.25,gap/1000||0);last=ts;autoQuality(gap);requestAnimationFrame(frame);
  tipTick();const paused=isTouch&&VH>VW&&(!G||G.solo);if(!G){if(XH_C)document.body.classList.toggle('aim',XH_C=false);soundTick(dt);return render(ts/1000)}
  if(G.running&&!paused&&!G.paused){if(G.remote){clientTick(dt);if(G.watch){const c=camTarget();if(c){G.player.x=c.x;G.player.y=c.y}}}else{runHost(dt);lastSim=performance.now()}if(G){viewTick(dt);hudT-=dt;if(hudT<=0){hudT=.1;hud();touchTick()}}}
  soundTick(dt);XH_ON=false;draw(ts/1000);if(XH_ON!==XH_C)document.body.classList.toggle('aim',XH_C=XH_ON);if(isTouch&&G)touchMark()}
requestAnimationFrame(frame);
post({ready:1});
/* 待機室（或比賽）真的畫好、圖片也載完，才通知外殼把這個畫面換上去 */
(async()=>{while(!G&&!$('lobList').childElementCount)await new Promise(r=>setTimeout(r,15));await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));requestAnimationFrame(()=>requestAnimationFrame(()=>post({shown:1})))})();
window.__G=()=>G;
window.__step=dt=>update(dt);
