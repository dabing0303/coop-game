/* ---------- 玩家操作 ---------- */
const blankIn=()=>({d:{x:0,y:0},e:false,f:false,A:0,F:0,G:0,R:0,S:0,Q:0,s:0});
const doneIn=I=>{I.A=I.F=I.G=I.R=I.S=I.Q=0};
let SEL=0;
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hit=a=>pressed[BIND[a]];
  if(!isTouch){const v=mouseVec();if(v&&v.d>3){P.aim=Math.atan2(v.y,v.x);P.aimD=v.d*DPR/G.cam.s}}else touchAim(P);
  if(P.state==='gone'&&!G.watch&&!P.ai)KTS.forEach((k,i)=>{if(hit('s'+(i+1)))chooseKing(k)});
  I.f=mouse.on;I.e=!!keys[BIND.task];if(pressed.atk)I.A=1;for(let i=0;i<4;i++)if(hit('s'+(i+1))&&P.sl[i])SEL=i;if(pressed.wheel)for(let n=0;n<4;n++){SEL=(SEL+pressed.wheel+4)%4;if(P.sl[SEL])break}if(!P.sl[SEL])SEL=0;if(hit('reload')){I.R=1;SEL=0}if(hit('drop'))I.G=1;if(hit('swap'))I.F=1;if(hit('gear')||pressed.alt)I.S=1;if(hit('sci'))I.Q=1;
  I.s=P.sel=SEL;for(const k in pressed)pressed[k]=0;return I}
const chooseKing=k=>{G.player.kw=k;toHost({t:'king',k})};
/* E 按住：先救倒地的人，沒有就幫忙旁邊的任務 */
const canWork=u=>downNear(u)||MIS[misNow().t].sec&&G.tasks.find((t,i)=>!t.done&&G.mis[G.sec].obj.includes(i)&&dist(u,t)<40);
function playerU(u){const I=u.in||(u.in=blankIn());if(I.e&&!u.eW){const p=fuelNear(u);if(u.carry)putDown(u);else if(p&&!downNear(u))lift(u,p)}u.eW=I.e;u.working=!u.carry&&!!(I.e&&canWork(u));u.dir=u.working?{x:0,y:0}:I.d;u.face=u.aim;u.sel=u.sl[I.s|0]?I.s|0:0;if(I.R)reload(u);
  if(I.Q){G.stay=!G.stay;const S=sciOf();S.think=0;addLog(G.stay?`${u.name} 叫研究員先停下`:`${u.name} 叫研究員繼續走`,'#ffe9a8',1);sfx(null,0,G.stay?520:680,G.stay?400:900,.12,.05)}
  if(I.S)useGear(u);if(I.G&&u.carry)putDown(u);else if(I.G&&u.sel>0)dropSlot(u,u.sel);if(I.F&&u.sel>0){const it=nearItem(u);if(it&&it.k!=='armor')takeItem(u,it,true)}if((I.f||I.A)&&!u.working)fire(u,!!I.A);doneIn(I)}
addEventListener('wheel',e=>{if(G&&G.running&&!G.spectate&&$('setM').style.display==='none')pressed.wheel=e.deltaY>0?1:-1},{passive:true});

/* 手機按鈕 */
GAME.sight=P=>uVis(P);GAME.foes=P=>P.state==='king'?G.humans.filter(u=>alive(u)):G.zs;
GAME.tb=P=>{if(P.state==='king'){const K=KT[KTS[P.ki]];return[{a:'atk',p:0,t:'撕咬'},{a:'gear',p:1,t:'技能',s:K.q,cd:P.sk,max:K.cd}]}if(!alive(P))return[];
  return[{...gunBtn(P),...(P.carry?{off:true}:{})},{a:'gear',p:1,t:'裝備',s:(GEAR[P.gear]||GEAR.grenade).name,cd:P.gcd,max:(GEAR[P.gear]||GEAR.grenade).cd},nextBtn(P),(P.carry||canWork(P)||fuelNear(P))&&{a:'task',p:3,t:P.carry?'放下':'任務',on:true},swapBtn(P),reloadBtn(P,5),{a:'sci',p:6,t:'研究員',s:G.stay?'繼續走':'停下'}]};
