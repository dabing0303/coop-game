/* ---------- 玩家操作 ---------- */
const blankIn=()=>({d:{x:0,y:0},e:false,f:false,E:0,U:0,G:0});
const doneIn=I=>{I.E=I.U=I.G=0};
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hit=a=>pressed[BIND[a]];
  if(!isTouch){const v=mouseVec();if(v&&v.d>3)P.aim=Math.atan2(v.y,v.x)}else touchAim(P);
  I.e=!!keys[BIND.act];if(hit('act'))I.E=1;if(hit('use')||pressed[alt('use','Space')]||pressed.atk)I.U=1;if(hit('drop'))I.G=1;for(const k in pressed)pressed[k]=0;return I}
function playerU(u){const I=u.in||(u.in=blankIn());u.dir=I.d;u.face=u.aim;if(u.state==='alive'){act(u,!!I.E,I.e);if(I.U)useItem(u);if(I.G)dropCarry(u)}else u.working=false;doneIn(I)}

/* 手機按鈕 */
GAME.sight=P=>uVis(P);GAME.foes=P=>P.item==='charm'?foes().filter(g=>!smoky(P.x,P.y,g.x,g.y)):[];
GAME.tb=P=>P.state!=='alive'?[]:[{a:'act',p:0,t:P.hide>=0?'出來':'互動',off:P.hide<0&&!nearAct(P)},{a:'use',p:1,t:'道具',s:P.item?ITM[P.item].name:'',off:!P.item},P.carry&&{a:'drop',p:2,t:'放下'}];
