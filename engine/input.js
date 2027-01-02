/* ---------- 輸入 ---------- */
const keys={},pressed={};
addEventListener('keydown',e=>{const c=normK(e.code);if(!keys[c]){pressed[c]=true;if(c===BIND.mv&&G&&G.running&&!e.altKey&&!e.ctrlKey&&$('setM').style.display==='none'){setMove(MOVE?0:MOVE1);addLog('移動方式：'+MOVES[MOVE][0]+'。'+moveText(),'#7fe0ff',1,G.player)}if(c===BIND.map&&G&&G.running&&!e.altKey&&!e.ctrlKey&&$('setM').style.display==='none')setNearby(!NEARBY);if(G&&G.running&&G.spectate&&$('setM').style.display==='none'){if(c===BIND.left||c==='ArrowLeft')specMove(-1);else if(c===BIND.right||c==='ArrowRight')specMove(1)}}keys[c]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c)||G&&G.running&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&ACTS.some(a=>BIND[a]===c))e.preventDefault()});
addEventListener('keyup',e=>{keys[normK(e.code)]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const joy={on:false,id:null,ox:0,oy:0,dx:0,dy:0};
function inDir(){let x=0,y=0;if(keys[BIND.up]||keys.ArrowUp)y--;if(keys[BIND.down]||keys.ArrowDown)y++;if(keys[BIND.left]||keys.ArrowLeft)x--;if(keys[BIND.right]||keys.ArrowRight)x++;if(joy.on&&Math.hypot(joy.dx,joy.dy)>.15){x=joy.dx;y=joy.dy}
  if(mouse.mv&&!x&&!y){const v=mouseVec();if(v&&v.d>10){const k=Math.min(1,v.d/50);x=v.x/v.d*k;y=v.y/v.d*k}}return{x,y}}
const mouse={on:false,mv:false,x:0,y:0};      // on 按著攻擊鍵、mv 按著走路鍵
/* 移動方式：每個人自己選，所有遊戲共用。攻擊固定是「另一顆」滑鼠鍵；鍵盤移動時左鍵攻擊、右鍵放技能 */
const MOVES=[['鍵盤移動','左鍵'],['滑鼠左鍵移動','右鍵'],['滑鼠右鍵移動','左鍵']];
let MOVE=0,MOVE1=1;try{MOVE=+localStorage.getItem('gh_move')||0;MOVE1=+localStorage.getItem('gh_move1')||1;if(!MOVES[MOVE])MOVE=0;if(!MOVES[MOVE1])MOVE1=1}catch(e){}
const atkKey=()=>isTouch?'攻擊鈕':MOVES[MOVE][1];
const moveText=()=>{if(isTouch)return'左半邊螢幕拖曳走路，右下角是按鈕';const A=GAME.atk||'攻擊';return MOVE?`按住${MOVE===1?'左':'右'}鍵往游標走，${atkKey()}${A}${GAME.alt?'，技能用鍵盤放':''}`:`${kn('up')}${kn('left')}${kn('down')}${kn('right')} 走路，左鍵${A}${GAME.alt?'，右鍵'+GAME.alt:''}`};
function setMove(v){MOVE=v;if(v)MOVE1=v;mouse.on=mouse.mv=false;try{localStorage.setItem('gh_move',v);localStorage.setItem('gh_move1',MOVE1)}catch(e){}syncKeys()}
const btnOf=e=>e.button===1||e.button>2?'':MOVE===0?e.button?'alt':'atk':(e.button===0)===(MOVE===1)?'mv':'atk';
/* 滑鼠按下：pressed.atk 攻擊、pressed.alt 技能，各遊戲在 readLocal 裡讀 */
cv.addEventListener('mousedown',e=>{if(isTouch||!G||!G.running||G.paused)return;mouse.x=e.clientX;mouse.y=e.clientY;audio();const b=btnOf(e);if(b==='mv')mouse.mv=true;else if(b==='atk')mouse.on=pressed.atk=true;else if(b)pressed.alt=true;e.preventDefault()});
function mouseVec(){const P=G&&G.player;if(!P||!G.cam)return null;const dx=mouse.x-(G.cam.ox+P.x*G.cam.s)/DPR,dy=mouse.y-(G.cam.oy+P.y*G.cam.s)/DPR;return{x:dx,y:dy,d:Math.hypot(dx,dy)}}
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
addEventListener('mouseup',e=>{const b=btnOf(e);if(b==='mv')mouse.mv=false;else if(b==='atk')mouse.on=false});
addEventListener('blur',()=>{mouse.on=mouse.mv=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
ACT.mv=['切換移動方式','m','mv'];
/* 按鍵：每個人自己改，所有遊戲共用一份。遊戲的 ACT 寫 [說明, 哪一組, 用下面哪個鍵] */
const KEYS={up:['往上','KeyW'],down:['往下','KeyS'],left:['往左','KeyA'],right:['往右','KeyD'],map:['切換地圖範圍','Tab'],mv:['切換移動方式','KeyM'],act:['互動','KeyE'],main:['招牌技能','Space'],sense:['第二招','KeyQ'],howl:['第三招','KeyR'],
  item:['道具','KeyF'],drop:['丟掉','KeyG'],auto:['技能自動施放','KeyT'],s1:['第 1 格','Digit1'],s2:['第 2 格','Digit2'],s3:['第 3 格','Digit3'],s4:['第 4 格','Digit4']};
const KIDS=Object.keys(KEYS),KB={},ACTS=Object.keys(ACT),BIND={},normK=c=>c==='ShiftRight'?'ShiftLeft':c==='NumpadEnter'?'Enter':c;
const KOK=/^(Key[A-Z]|Digit\d|Numpad.+|Space|Tab|ShiftLeft|Enter|Backspace|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash)$/;
const keysOk=b=>KIDS.every(k=>typeof b[k]==='string'&&KOK.test(b[k]))&&new Set(KIDS.map(k=>b[k])).size===KIDS.length;      // 每個鍵只能有一個用途
const defKeys=()=>Object.fromEntries(KIDS.map(k=>[k,KEYS[k][1]]));
function useKeys(b){for(const k of KIDS)KB[k]=b[k];for(const a of ACTS)BIND[a]=KB[ACT[a][2]];BIND.pick=KB.act}      // 撿東西跟互動同一個鍵
useKeys(defKeys());
/* 舊版每款各存一份：沒有共用設定時，把這款改過的鍵搬過來 */
try{let mv=0;const s=localStorage.getItem('gh_keys'),b={...defKeys(),...JSON.parse(s||'{}')};
  if(!s){const o=JSON.parse(localStorage.getItem(META.store+'_keys')||'{}');for(const a of ACTS){const k=ACT[a][2],c=o[a];if(!KOK.test(c||'')||c===KEYS[k][1]||k==='main'&&c==='ShiftLeft'||a==='use'&&c==='Space')continue;const x=KIDS.find(q=>b[q]===c);if(x)b[x]=b[k];b[k]=c;mv=1}}
  if(keysOk(b)){useKeys(b);if(mv)localStorage.setItem('gh_keys',JSON.stringify(KB))}}catch(e){}
/* 沒改過鍵的時候，舊的習慣鍵也能用；那個鍵有別的用途就不算 */
const alt=(a,c)=>BIND[a]===KEYS[ACT[a][2]][1]&&!ACTS.some(o=>BIND[o]===c)?c:'';
const KNAME={Space:'空白',ShiftLeft:'Shift',Enter:'Enter',Backspace:'←刪除',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'};
const codeName=c=>KNAME[c]||(c.startsWith('Numpad')?'數字盤 '+({Add:'+',Subtract:'-',Multiply:'*',Divide:'/',Decimal:'.'}[c.slice(6)]||c.slice(6)):c.replace(/^Key|^Digit/,''));
/* 手機上沒有按鍵，說明裡改寫按鈕的名字 */
const TL={act:'互動',use:'道具',item:'道具',drop:'放下',task:'任務',skill:'技能',gskill:'技能',sense:'技能',howl:'鬼嚎',auto:'自動',pick:'撿起',reload:'換彈',lunge:'飛撲',left:'',right:'',map:'地圖',...GAME.tl};
const en18=()=>UI18.lang()==='en',tl=a=>en18()?UI18.tr(TL[a]??''):TL[a]??'',kn=a=>!isTouch||TL[a]==null?codeName(BIND[a]):en18()?tl(a):'「'+tl(a)+'」';
const keyText=t=>String(t).replace(/\{(\w+)\}/g,(m,a)=>ACT[a]?kn(a):m);
/* 換鍵：撞到別的用途就互換，不會有動作沒鍵可用 */
const useName=k=>{const a=ACTS.find(a=>ACT[a][2]===k);return a?ACT[a][0]:'其他遊戲的'+KEYS[k][0]};
function rebind(a,c){c=normK(c);if(!KOK.test(c))return'這個鍵不能用，請換一個';const k=ACT[a][2],old=KB[k];if(c===old)return'';const x=KIDS.find(q=>KB[q]===c),b={...KB,[k]:c};if(x)b[x]=old;
  useKeys(b);saveKeys();return x?`「${useName(x)}」換成「${codeName(old)}」`:''}
/* 左上地圖：顯示附近或整張，選擇會記住 */
let NEARBY=(()=>{try{return localStorage.getItem('gh_map')==='1'}catch(e){return false}})();
function setNearby(v){NEARBY=v;try{localStorage.setItem('gh_map',v?'1':'0')}catch(e){}$('mapTo').textContent=v?'看全圖':'看附近';if(G)G.miniT=-9}
function saveKeys(){try{localStorage.setItem('gh_keys',JSON.stringify(KB))}catch(e){}syncKeys()}
function syncKeys(){document.querySelectorAll('[data-key]').forEach(e=>{e.textContent=isTouch&&TL[e.dataset.key]!=null?tl(e.dataset.key):kn(e.dataset.key)});document.querySelectorAll('[data-ms]').forEach(e=>{e.textContent=e.dataset.ms==='atk'?atkKey():moveText()})}
/* ---------- 待機室：操作按鍵 ---------- */
let CAP=null;
function drawKeys(msg){const col=(t,k)=>{const s=el('section','kcol'),h=el('h3','',t);s.append(h);for(const a of ACTS.filter(a=>ACT[a][1]===k)){const r=el('div','krow'),b=el('button',CAP&&ACT[CAP][2]===ACT[a][2]?'cap':'',CAP&&ACT[CAP][2]===ACT[a][2]?'按一個鍵':kn(a));b.dataset.a=a;b.setAttribute('aria-label',ACT[a][0]+'，目前是 '+kn(a));b.onclick=()=>{CAP=CAP===a?null:a;drawKeys(CAP?'按下想用的鍵，按 Esc 取消':'')};r.append(el('span','',ACT[a][0]),b);s.append(r)}return s};
  $('moveSeg').replaceChildren(...MOVES.map(([t],n)=>{const b=el('button',MOVE===n?'on':'',t);b.dataset.v=n;b.setAttribute('aria-pressed',MOVE===n);b.onclick=()=>{setMove(n);drawKeys()};return b}));$('moveTip').textContent=moveText()+'。遊戲中按 '+kn('mv')+' 可以切換';
  $('keyCols').replaceChildren(...GAME.keyCols.map(([k,t])=>col(t,k)));$('keyMsg').textContent=msg||'點右邊的按鍵就能更改，所有遊戲一起生效'}
function closeKeys(){CAP=null;$('keysM').style.display='none'}
$('keysBtn').addEventListener('click',()=>{CAP=null;drawKeys();$('keysM').style.display='grid'});
$('keysClose').addEventListener('click',closeKeys);
$('keysReset').addEventListener('click',()=>{CAP=null;useKeys(defKeys());setMove(0);saveKeys();drawKeys('已恢復預設')});
addEventListener('keydown',e=>{if($('keysM').style.display==='none')return;
  if(!CAP){if(e.code==='Escape'){e.stopImmediatePropagation();closeKeys()}return}
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const a=CAP;if(e.code==='Escape'){CAP=null;return drawKeys()}
  const bad=!KOK.test(normK(e.code)),m=rebind(a,e.code);if(!bad)CAP=null;drawKeys(m||`「${ACT[a][0]}」改成「${kn(a)}」`)},true);
addEventListener('keyup',e=>{if($('keysM').style.display!=='none'&&e.code==='Space')e.preventDefault()},true);
syncKeys();
