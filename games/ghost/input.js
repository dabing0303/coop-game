const blankIn=()=>({d:{x:0,y:0},e:false,E:0,S:0,F:0,Q:0,R:0,A:0,a:null});
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hu=P.kind==='h',hit=a=>pressed[BIND[a]];
  /* 跟其他遊戲一樣：人類和鬼都一直面向游標。手機的人類沒有準心，面向走路的方向 */
  if(!isTouch||!hu)aimNow(P);if(!isTouch&&hu&&P.aim!=null&&(pressed.atk||pressed.alt||P.skill==='double'&&hit('skill'))){P.face=P.aim;if(Math.hypot(I.d.x,I.d.y)<.1)P.dir=I.d={x:Math.cos(P.aim)*.01,y:Math.sin(P.aim)*.01}}
  if(!hu&&pressed.atk)I.A=1;
  if(pressed.alt||hu&&pressed.atk||(hu?hit('skill')||pressed[alt('skill','ShiftLeft')]:hit('gskill')||pressed[alt('gskill','ShiftLeft')]))I.S=1;if(hu){I.e=!!keys[BIND.task];if(hit('task'))I.E=1;if(hit('item'))I.F=1;if(hit('auto'))toggleAuto()}else{I.e=false;if(hit('sense'))I.Q=1;if(hit('howl'))I.R=1}P.auto=AUTO.on;if(!hu)I.a=P.aim??P.face;for(const k in pressed)pressed[k]=false;return I}
/* 真人面向準心（走路會先把臉轉向走的方向，走完再轉回來） */
const faceAim=u=>{if(!u.ai&&!u.rem&&u.aim!=null&&(u.kind==='g'||u.state==='alive'))u.face=u.aim};
const doneIn=I=>{I.E=I.S=I.F=I.Q=I.R=I.A=0;I.a=null};
function playerHuman(h){
  const I=h.in||(h.in=blankIn());h.dir=I.d;
  if(I.E&&h.state==='alive'){if(h.carry)dropCargo(h);else{const c=nearCargo(h);if(c&&!nearTask(h)&&!nearDowned(h))pickCargo(h,c)}}
  const dn=nearDowned(h);h.reviving=dn&&I.e&&!h.carry?dn:null;
  const t=nearTask(h);h.working=!h.reviving&&!h.carry&&!!(t&&I.e);
  if(I.S)useSkill(h);
  if(I.F)useItem(h);
  doneIn(I);
  if(h.auto&&h.skillCd<=0&&h.silenceT<=0&&!h.reviving)autoCast(h);
}

/* 手機按鈕 */
GAME.sight=P=>P.kind==='g'?gVis(P):hVis(P);GAME.foes=P=>G.humans.filter(h=>h.state==='alive'&&!hidden(h));
GAME.tb=P=>{if(P.kind==='h')return P.state!=='alive'?[]:[{a:'skill',p:0,t:'技能',s:SKN[P.skill],cd:P.skillCd,max:skillCdMax(P)},{a:'task',p:1,t:P.carry?'放下':'任務',off:!P.carry&&!nearTask(P)&&!nearDowned(P)&&!nearCargo(P)},{a:'auto',p:2,t:'自動',s:AUTO.on?'開':'關',on:AUTO.on},{a:'item',p:4,t:'道具',s:P.item?ITEMS[P.item].name:'',off:!P.item}];
  const k=(a,id,p,t,s,max)=>({a,p,t,s:has(P,id)?s:'未解鎖',off:!has(P,id),cd:has(P,id)?P[id+'Cd']:0,max});
  return[{a:'atk',p:0,t:'揮爪',cd:P.cdT,max:CLAW.cd},k('gskill','dash',1,'技能',SKG[gC(P).skill],dashCd(P)),k('sense','sense',2,'感知','',senseCd(P)),k('howl','howl',4,'鬼嚎','',howlCd(P))]};
