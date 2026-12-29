/* ---------- 玩家操作 ---------- */
const blankIn=()=>({d:{x:0,y:0},e:false,f:false,A:0,L:0,Q:0,F:0,G:0,s:0});
const doneIn=I=>{I.A=I.L=I.Q=I.F=I.G=0};
let SEL=0;
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hit=a=>pressed[BIND[a]];
  if(!isTouch){const v=mouseVec();if(v&&v.d>3)P.aim=Math.atan2(v.y,v.x)}else if(I.d.x||I.d.y)P.aim=Math.atan2(I.d.y,I.d.x);
  I.f=mouse.on;if(pressed.mouse0)I.A=1;
  if(isH(P)){I.e=!!keys[BIND.task];for(let i=0;i<4;i++)if(hit('s'+(i+1)))SEL=i;if(pressed.wheel)SEL=(SEL+pressed.wheel+4)%4;if(hit('drop'))I.G=1;if(hit('swap'))I.F=1}
  else{I.e=false;if(hit('lunge')||pressed.mouse2)I.L=1;if(hit('sense'))I.Q=1}
  I.s=P.sel=isH(P)?SEL:0;for(const k in pressed)pressed[k]=0;return I}
function playerU(u){const I=u.in||(u.in=blankIn());u.dir=I.d;u.face=u.aim;u.sel=I.s|0;
  if(isH(u)){const t=nearTask(u);u.working=!!(t&&I.e&&!I.f);if(I.G)dropSlot(u,u.sel);if(I.F){const it=nearItem(u);if(it)takeItem(u,it,true)}if(I.f||I.A)fire(u,!!I.A)}
  else{if(I.L)lunge(u);if(I.Q)kingSkill(u);if(I.f||I.A)biteStart(u)}
  doneIn(I)}

cv.addEventListener('mousedown',e=>{if(!G||!G.running||G.paused)return;mouse.x=e.clientX;mouse.y=e.clientY;audio();
  if(e.button===0){mouse.on=true;pressed.mouse0=true}
  else if(e.button===2){const v=mouseVec();if(v&&v.d>4)G.player.aim=Math.atan2(v.y,v.x);pressed.mouse2=true}
  e.preventDefault()});
addEventListener('wheel',e=>{if(G&&G.running&&!G.spectate&&$('setM').style.display==='none')pressed.wheel=e.deltaY>0?1:-1},{passive:true});
