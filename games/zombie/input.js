/* ---------- 玩家操作 ---------- */
const blankIn=()=>({d:{x:0,y:0},e:false,f:false,A:0,L:0,Q:0,F:0,G:0,R:0,s:0});
const doneIn=I=>{I.A=I.L=I.Q=I.F=I.G=I.R=0};
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hit=a=>pressed[BIND[a]];
  aimNow(P);
  if(isH(P)){I.e=!!keys[BIND.task];readSlots(P,I,hit,true)}
  else{I.f=mouse.on;if(pressed.atk)I.A=1;I.e=false;if(hit('lunge')||pressed.alt)I.L=1;if(hit('sense'))I.Q=1}
  I.s=P.sel=isH(P)?SEL:0;for(const k in pressed)pressed[k]=0;return I}
function playerU(u){const I=u.in||(u.in=blankIn());u.dir=I.d;u.face=u.aim;u.sel=I.s|0;
  if(isH(u)){const t=nearTask(u);u.working=!!(t&&I.e&&!I.f);if(I.R)reload(u);if(I.G)dropSlot(u,u.sel);if(I.F)grab(u,(it,f)=>takeItem(u,it,f),!!t);trig(u,I)}
  else{if(I.L)lunge(u);if(I.Q)kingSkill(u);if(I.f||I.A)clawStart(u)}
  doneIn(I)}


/* 手機按鈕 */
GAME.sight=P=>uVis(P);GAME.foes=P=>G.humans.filter(u=>u!==P&&u.state==='alive'&&isH(u)!==isH(P)&&(!isH(P)||clearness(u,P)>.3));
GAME.tb=P=>P.state!=='alive'?[]:isH(P)?[gunBtn(P),{a:'task',p:1,t:'任務',off:!nearTask(P)},nextBtn(P),pickBtn(P),reloadBtn(P,5)]:
  [{a:'atk',p:0,t:'撕咬',cd:P.cdT,max:CLAW.cd},(!P.king||kOf(P).lunge)&&{a:'lunge',p:1,t:'飛撲',cd:P.lungeCd,max:P.king?kOf(P).lunge:LUNGE.cd},P.king&&{a:'sense',p:2,t:'技能',s:kOf(P).q,cd:P.senseCd,max:kOf(P).cd}];
