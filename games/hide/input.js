/* ---------- 玩家操作 ---------- */
const blankIn=()=>({d:{x:0,y:0},e:false,f:false,E:0,U:0,G:0});
const doneIn=I=>{I.E=I.U=I.G=0};
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hit=a=>pressed[BIND[a]];
  if(!isTouch){const v=mouseVec();if(v&&v.d>3)P.aim=Math.atan2(v.y,v.x)}else if(I.d.x||I.d.y)P.aim=Math.atan2(I.d.y,I.d.x);
  I.e=!!keys[BIND.act];if(hit('act'))I.E=1;if(hit('use')||pressed.mouse0)I.U=1;if(hit('drop'))I.G=1;for(const k in pressed)pressed[k]=0;return I}
function playerU(u){const I=u.in||(u.in=blankIn());u.dir=I.d;u.face=u.aim;if(u.state==='alive'){act(u,!!I.E,I.e);if(I.U)useItem(u);if(I.G)dropCarry(u)}else u.working=false;doneIn(I)}
cv.addEventListener('mousedown',e=>{if(!G||!G.running||G.paused)return;mouse.x=e.clientX;mouse.y=e.clientY;audio();if(e.button===0){mouse.on=true;pressed.mouse0=true}e.preventDefault()});
