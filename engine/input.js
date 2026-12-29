/* ---------- 輸入 ---------- */
const keys={},pressed={};
addEventListener('keydown',e=>{const c=normK(e.code);if(!keys[c]){pressed[c]=true;if(c===BIND.map&&G&&G.running&&!e.altKey&&!e.ctrlKey&&$('setM').style.display==='none')setNearby(!NEARBY);if(G&&G.running&&G.spectate&&$('setM').style.display==='none'){if(c===BIND.left||c==='ArrowLeft')specMove(-1);else if(c===BIND.right||c==='ArrowRight')specMove(1)}}keys[c]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c)||G&&G.running&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&ACTS.some(a=>BIND[a]===c))e.preventDefault()});
addEventListener('keyup',e=>{keys[normK(e.code)]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const joy={on:false,id:null,ox:0,oy:0,dx:0,dy:0};
function inDir(){let x=0,y=0;if(keys[BIND.up]||keys.ArrowUp)y--;if(keys[BIND.down]||keys.ArrowDown)y++;if(keys[BIND.left]||keys.ArrowLeft)x--;if(keys[BIND.right]||keys.ArrowRight)x++;if(joy.on&&Math.hypot(joy.dx,joy.dy)>.15){x=joy.dx;y=joy.dy}
  if(GAME.mouseWalk&&!x&&!y&&mouse.on){const v=mouseVec();if(v&&v.d>10){const k=Math.min(1,v.d/50);x=v.x/v.d*k;y=v.y/v.d*k}}return{x,y}}
const mouse={on:false,x:0,y:0};
function mouseVec(){const P=G&&G.player;if(!P||!G.cam)return null;const dx=mouse.x-(G.cam.ox+P.x*G.cam.s)/DPR,dy=mouse.y-(G.cam.oy+P.y*G.cam.s)/DPR;return{x:dx,y:dy,d:Math.hypot(dx,dy)}}
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
addEventListener('mouseup',e=>{if(e.button===0)mouse.on=false});
addEventListener('blur',()=>{mouse.on=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
const ACTS=Object.keys(ACT),BIND={},normK=c=>c==='ShiftRight'?'ShiftLeft':c==='NumpadEnter'?'Enter':c;
const KOK=/^(Key[A-Z]|Digit\d|Numpad.+|Space|Tab|ShiftLeft|Enter|Backspace|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash)$/;
const clash=(a,b)=>a!==b&&(ACT[a][1]===ACT[b][1]||ACT[a][1]==='m'||ACT[b][1]==='m');
const bindOk=b=>ACTS.every(a=>typeof b[a]==='string'&&KOK.test(b[a])&&!ACTS.some(o=>clash(a,o)&&b[o]===b[a]));
const defKeys=()=>Object.fromEntries(ACTS.map(a=>[a,ACT[a][2]]));
Object.assign(BIND,defKeys());
try{const b={...defKeys(),...JSON.parse(localStorage.getItem(META.store+'_keys')||'{}')};if(bindOk(b))for(const a of ACTS)BIND[a]=b[a]}catch(e){}
const KNAME={Space:'空白',ShiftLeft:'Shift',Enter:'Enter',Backspace:'←刪除',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'};
const codeName=c=>KNAME[c]||(c.startsWith('Numpad')?'數字盤 '+({Add:'+',Subtract:'-',Multiply:'*',Divide:'/',Decimal:'.'}[c.slice(6)]||c.slice(6)):c.replace(/^Key|^Digit/,'')),kn=a=>codeName(BIND[a]);
const keyText=t=>String(t).replace(/\{(\w+)\}/g,(m,a)=>ACT[a]?kn(a):m);
/* 換鍵：撞到別的動作就互換，不會有動作沒鍵可用 */
function rebind(a,c){c=normK(c);if(!KOK.test(c))return'這個鍵不能用，請換一個';const old=BIND[a];if(c===old)return'';const b={...BIND,[a]:c},sw=ACTS.filter(o=>clash(a,o)&&BIND[o]===c);for(const o of sw)b[o]=old;
  if(!bindOk(b))return`「${codeName(c)}」已經用在「${sw.map(o=>ACT[o][0]).join('、')}」，請先改掉那一個`;
  Object.assign(BIND,b);saveKeys();return sw.length?`「${sw.map(o=>ACT[o][0]).join('、')}」換成「${codeName(old)}」`:''}
/* 左上地圖：顯示附近或整張，選擇會記住 */
let NEARBY=(()=>{try{return localStorage.getItem('gh_map')==='1'}catch(e){return false}})();
function setNearby(v){NEARBY=v;try{localStorage.setItem('gh_map',v?'1':'0')}catch(e){}$('mapTo').textContent=v?'看全圖':'看附近';if(G)G.miniT=-9}
function saveKeys(){try{localStorage.setItem(META.store+'_keys',JSON.stringify(BIND))}catch(e){}syncKeys()}
function syncKeys(){document.querySelectorAll('[data-key]').forEach(e=>{e.textContent=kn(e.dataset.key)})}
/* ---------- 待機室：操作按鍵 ---------- */
let CAP=null;
function drawKeys(msg){const col=(t,k)=>{const s=el('section','kcol'),h=el('h3','',t);s.append(h);for(const a of ACTS.filter(a=>ACT[a][1]===k)){const r=el('div','krow'),b=el('button',CAP===a?'cap':'',CAP===a?'按一個鍵':kn(a));b.dataset.a=a;b.setAttribute('aria-label',ACT[a][0]+'，目前是 '+kn(a));b.onclick=()=>{CAP=CAP===a?null:a;drawKeys(CAP?'按下想用的鍵，按 Esc 取消':'')};r.append(el('span','',ACT[a][0]),b);s.append(r)}return s};
  $('keyCols').replaceChildren(...GAME.keyCols.map(([k,t])=>col(t,k)));$('keyMsg').textContent=msg||'點右邊的按鍵就能更改'}
function closeKeys(){CAP=null;$('keysM').style.display='none'}
$('keysBtn').addEventListener('click',()=>{CAP=null;drawKeys();$('keysM').style.display='grid'});
$('keysClose').addEventListener('click',closeKeys);
$('keysReset').addEventListener('click',()=>{CAP=null;Object.assign(BIND,defKeys());saveKeys();drawKeys('已恢復預設')});
addEventListener('keydown',e=>{if($('keysM').style.display==='none')return;
  if(!CAP){if(e.code==='Escape'){e.stopImmediatePropagation();closeKeys()}return}
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const a=CAP;if(e.code==='Escape'){CAP=null;return drawKeys()}
  const bad=!KOK.test(normK(e.code)),m=rebind(a,e.code);if(!bad)CAP=null;drawKeys(m||`「${ACT[a][0]}」改成「${kn(a)}」`)},true);
addEventListener('keyup',e=>{if($('keysM').style.display!=='none'&&e.code==='Space')e.preventDefault()},true);
syncKeys();
