/* ---------- 玩家操作 ---------- */
const blankIn=()=>({d:{x:0,y:0},e:false,f:false,A:0,F:0,G:0,R:0,s:0});
const doneIn=I=>{I.A=I.F=I.G=I.R=0};
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hit=a=>pressed[BIND[a]];
  aimNow(P);
  /* 有強化可以選的時候，1～4 先拿來選強化 */if(P.of&&!P.ofS)for(let i=0;i<P.of.length;i++)if(hit('s'+(i+1))&&pkMine(i)){pressed[BIND['s'+(i+1)]]=0;break}
  if(isTouch&&hit('info'))BRD_T=!BRD_T;readSlots(P,I,hit);if(brdHeld()){I.f=false;I.A=0}/* 看戰況時不能開槍 */
  I.s=P.sel=SEL;for(const k in pressed)pressed[k]=0;return I}
function playerU(u){const I=u.in||(u.in=blankIn());u.dir=I.d;u.face=u.aim;u.sel=slotOk(u.sl[I.s|0])?I.s|0:0;if(I.R)reload(u);
  /* 手槍固定在第 1 格，不能丟也不能換掉 */if(I.F)grab(u,(it,f)=>pkPick(u,it,f));
  const bd=bound(u,held(u));if(bd&&I.G&&!(u.noteT>G.time)){u.noteT=G.time+1;ft(u.x,u.y-30,'這個不能丟','#ffd98a')}
  if(I.G&&u.sel>0&&!bd)dropSlot(u,u.sel);trig(u,I);doneIn(I)}

GAME.fixed=(u,i)=>!i||u.sl[i].k==='shield'||bound(u,u.sl[i]);GAME.noPick=(u,it)=>pkLv(u,'shd')&&isGun(it.k);
/* 手機按鈕 */
GAME.sight=P=>uVis(P);GAME.foes=P=>G.humans.filter(u=>u.side!==P.side&&alive(u));
GAME.tb=P=>alive(P)?[gunBtn(P),nextBtn(P),reloadBtn(P,1),pickBtn(P),{a:'info',p:6,t:'戰況',on:BRD_T}]:[{a:'info',p:6,t:'戰況',on:BRD_T}];
