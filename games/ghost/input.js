cv.addEventListener('touchstart',e=>{for(const t of e.changedTouches)if(t.clientX<VW*.55&&!joy.on){joy.on=true;joy.id=t.identifier;joy.ox=t.clientX;joy.oy=t.clientY;joy.dx=joy.dy=0}e.preventDefault()},{passive:false});
cv.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===joy.id){let dx=t.clientX-joy.ox,dy=t.clientY-joy.oy;const l=Math.hypot(dx,dy);if(l>50){dx*=50/l;dy*=50/l}joy.dx=dx/50;joy.dy=dy/50}e.preventDefault()},{passive:false});
const jEnd=e=>{for(const t of e.changedTouches)if(t.identifier===joy.id){joy.on=false;joy.dx=joy.dy=0}};
cv.addEventListener('touchend',jEnd);
cv.addEventListener('touchcancel',jEnd);
function buildTouch(){const el=$('touch');if(!isTouch){el.style.display='none';return}el.style.display='block';
  const bs=G.role==='h'?[['ShiftLeft',SKN[G.player.skill],'mainb'],['KeyE','任務','mid'],['KeyT','自動','autob'],['KeyF','道具','itemb']]:[['atk','揮爪','itemb'],['Space',SKG[GCLS[G.player.cls].skill],'mainb'],['KeyQ','感知','s1'],['KeyR','鬼嚎','s2']];
  el.innerHTML=bs.map(([k,l,c])=>`<div class="tb ${c}" data-k="${k}">${l}<i></i></div>`).join('');
  {const ab=el.querySelector('.autob');if(ab)ab.classList.toggle('on',AUTO.on)}
  el.querySelectorAll('.tb').forEach(b=>{const k=b.dataset.k==='atk'?'atk':BIND[{ShiftLeft:'skill',KeyE:'task',KeyT:'auto',KeyF:'item',Space:'gskill',KeyQ:'sense',KeyR:'howl'}[b.dataset.k]];b.addEventListener('touchstart',e=>{audio();keys[k]=true;pressed[k]=true;e.preventDefault()},{passive:false});b.addEventListener('touchend',e=>{keys[k]=false;e.preventDefault()});b.addEventListener('touchcancel',()=>{keys[k]=false})})}
const blankIn=()=>({d:{x:0,y:0},e:false,E:0,S:0,F:0,Q:0,R:0,A:0,a:null});
function readLocal(){const P=G.player,I=P.in||(P.in=blankIn());I.d=inDir();const hu=P.kind==='h',hit=a=>pressed[BIND[a]];
  /* 鬼一直瞄準游標；人類放技能的那一下轉向游標 */
  const v=isTouch?null:mouseVec();if(v&&v.d>4){const A=Math.atan2(v.y,v.x);if(!hu){P.aim=A;P.aimD=v.d*DPR/G.cam.s}else if(pressed.atk||pressed.alt||P.skill==='double'&&hit('skill')){P.face=A;if(Math.hypot(I.d.x,I.d.y)<.1)P.dir=I.d={x:Math.cos(A)*.01,y:Math.sin(A)*.01}}}
  if(!hu&&pressed.atk)I.A=1;
  if(pressed.alt||hu&&pressed.atk||(hu?hit('skill')||pressed[alt('skill','ShiftLeft')]:hit('gskill')||pressed[alt('gskill','ShiftLeft')]))I.S=1;if(hu){I.e=!!keys[BIND.task];if(hit('task'))I.E=1;if(hit('item'))I.F=1;if(hit('auto'))toggleAuto()}else{I.e=false;if(hit('sense'))I.Q=1;if(hit('howl'))I.R=1}P.auto=AUTO.on;if(!hu)I.a=isTouch?P.face:P.aim;for(const k in pressed)pressed[k]=false;return I}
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
