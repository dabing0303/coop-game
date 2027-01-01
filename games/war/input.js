/* ---------- 玩家操作 ---------- */
const blankIn=()=>({d:{x:0,y:0},e:false,f:false,A:0,F:0,G:0,R:0,s:0});
const doneIn=I=>{I.A=I.F=I.G=I.R=0};
let SEL=0;
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hit=a=>pressed[BIND[a]];
  if(!isTouch){const v=mouseVec();if(v&&v.d>3)P.aim=Math.atan2(v.y,v.x)}else touchAim(P);
  I.f=mouse.on;if(pressed.atk)I.A=1;/* 空的格子跳過，手上一定有槍 */for(let i=0;i<4;i++)if(hit('s'+(i+1))&&P.sl[i])SEL=i;if(pressed.wheel)for(let n=0;n<4;n++){SEL=(SEL+pressed.wheel+4)%4;if(P.sl[SEL])break}if(!P.sl[SEL])SEL=0;if(hit('reload')){I.R=1;SEL=0}if(hit('drop'))I.G=1;if(hit('swap'))I.F=1;
  I.s=P.sel=SEL;for(const k in pressed)pressed[k]=0;return I}
function playerU(u){const I=u.in||(u.in=blankIn());u.dir=I.d;u.face=u.aim;u.sel=u.sl[I.s|0]?I.s|0:0;if(I.R)reload(u);
  /* 手槍固定在第 1 格，不能丟也不能換掉 */
  if(I.G&&u.sel>0)dropSlot(u,u.sel);if(I.F&&u.sel>0){const it=nearItem(u);if(it&&it.k!=='armor')takeItem(u,it,true)}if(I.f||I.A)fire(u,!!I.A);doneIn(I)}
addEventListener('wheel',e=>{if(G&&G.running&&!G.spectate&&$('setM').style.display==='none')pressed.wheel=e.deltaY>0?1:-1},{passive:true});

/* 手機按鈕 */
GAME.sight=P=>uVis(P);GAME.foes=P=>G.humans.filter(u=>u.side!==P.side&&alive(u));
GAME.tb=P=>alive(P)?[gunBtn(P),nextBtn(P),reloadBtn(P,1),swapBtn(P)]:[];
