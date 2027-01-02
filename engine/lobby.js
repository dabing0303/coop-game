/* 強度：每個陣營幾項，各有 0～5 級，跟其他設定一起存、一起傳給朋友 */
for(const s in GAME.power)for(const[k,t]of GAME.power[s].items)CF[s+'_'+k]=[t,'',0,5,1,0];
/* 友軍碰撞：每款都有，1 開 0 關，放在規則分頁比較短的那一欄。遊戲的 bodyHit 用 passMate() 判斷 */
CF.col=['友軍碰撞','',0,1,1,1];GAME.confCols.reduce((a,b)=>b[1].length<a[1].length?b:a)[1].push('col');
/* 地圖：每款都有，待機室左上角選。不算在「有沒有改過設定」裡 */
CF.map=['地圖','',-1,MAPS.length-1,1,0];
const pwKeys=s=>GAME.power[s].items.map(i=>s+'_'+i[0]),isPw=k=>/^[hg]_/.test(k);
const pwLevel=(c,s)=>{const v=pwKeys(s).map(k=>c[k]);return v.every(x=>x===v[0])?v[0]:'自訂'};
const pwText=c=>Object.keys(c).some(k=>isPw(k)&&c[k])?Object.keys(GAME.power).map(s=>GAME.power[s].name+' '+pwLevel(c,s)).join('、'):'';
const ROOM_MAX=30;      // 地圖最多放得下幾個任務
const defConf=()=>Object.fromEntries(Object.keys(CF).map(k=>[k,CF[k][5]]));
/* 檢查並修正：每個房間最多放一個任務；開門需求不會超過做得到的數量，不會有開不了門的房間 */
function okConf(c){const o={};for(const k in CF){const[,,lo,hi,st,df]=CF[k],v=c&&Number.isFinite(+c[k])?+c[k]:df;o[k]=clamp(Math.round(v/st)*st,lo,hi)}
  if('need'in CF){o.norm=Math.min(o.norm,ROOM_MAX-o.big);if(o.norm+o.big*2<1)o.norm=1;o.need=Math.min(o.need,o.norm+o.big*2);}if(GAME.fixConf)GAME.fixConf(o);return o}
const confSame=(a,b,ok=()=>true)=>Object.keys(CF).every(k=>k==='map'||!ok(k)||a[k]===b[k]),ruleSame=c=>confSame(c,baseConf(c.map),k=>!isPw(k));
/* 每張地圖的預設：一般預設再套上遊戲對這張地圖的建議（隨機先用第一張的） */
const baseConf=m=>{const d=okConf({...defConf(),map:m});return okConf({...d,...GAME.rec(d)})};
/* 開場用的設定：選隨機時先抽好地圖，沒手動改過的項目換成那張的預設 */
function matchConf(){if(CONF.map>=0)return okConf(CONF);const c={...CONF,map:rnd(0,MAPS.length-1)},q=presetConf(c,'map');return okConf(q?q.c:c)}
/* ---------- 待機室：名單由房主保管，其他人送出自己的選擇 ---------- */
/* 建議值會隨版本更新：沒手動改過的，載入時換成最新的建議。auto 記著存的時候有沒有改過；更早的存檔沒有 auto，用 GAME.was 列的舊建議值比對 */
const recAuto=c=>{const r=GAME.rec(c);return Object.keys(r).every(k=>okConf({...c,...r})[k]===c[k])};
const recNew=(q,c)=>{if(!q)return c;const w=GAME.was&&GAME.was(c),y=q.auto==null?w&&Object.keys(w).every(k=>c[k]===w[k]):q.auto;return y?okConf({...c,...GAME.rec(c)}):c};
let OLDMAP=null,CONF=(()=>{try{const q=JSON.parse(localStorage.getItem(META.store+'_conf')||'null'),c=okConf(q);if(q&&!q.mv&&c.map>0){OLDMAP=c.map;c.map=0}return recNew(q,c)}catch(e){return defConf()}})(),SPEC='all',HOST=true,ME='host',PHASE='lobby',PL=[],CODE='',NETINFO='';
const post=m=>parent.postMessage({ghost:1,...m},'*'),netAll=m=>{if(HOST)post({all:m})},netTo=(id,m)=>post({to:id,m}),toHost=m=>HOST?fromGuest(ME,JSON.parse(JSON.stringify(m))):post({send:m});
const mePl=()=>PL.find(p=>p.id===ME);
const lobbyMsg=()=>({t:'lb',ps:PL.map(p=>({id:p.id,name:p.name,side:p.side,cls:p.cls,want:!!p.want,ready:p.ready,ping:p.ping})),...(GAME.save?GAME.save():{}),c:CONF,sp:SPEC,ph:PHASE});
let KEPT={};
/* 選的地圖每款共用，換遊戲不會變；其他設定還是每款分開 */
const useMap=v=>{if(v==null)try{v=localStorage.getItem('gh_place')}catch(e){}if(v==null)v=OLDMAP;if(v==null||v===''||!Number.isFinite(+v))return;const c=okConf({...CONF,map:+v}),q=presetConf(c,'map');CONF=q?okConf(q.c):c};
const keepNow=()=>({...(GAME.save?GAME.save():{}),c:CONF,s:SPEC,pl:Object.fromEntries(PL.map(p=>[p.id,{side:p.side,cls:p.cls,want:p.want}]))});
/* 選遊戲、選地圖共用的卡片：上面一塊圖，下面名稱和一句說明 */
function pickCard(on,pic,name,desc,f){const b=el('button','mapc'+(on?' on':'')),t=el('span','mapi');t.append(pic);b.setAttribute('aria-pressed',on);b.disabled=!HOST&&!on;b.append(t,el('strong','',name),el('small','',desc));b.onclick=()=>{if(HOST)f()};return b}
function drawTabs(L,k){$('gameBtn').textContent=(L.find(g=>g.k===k)||META).name;$('gameNote').textContent=HOST?'換遊戲時，房間裡的人會一起過去':'只有房主可以換遊戲';
  $('gameTabs').replaceChildren(...L.map(g=>{let p=el('b','','?');if(g.cover){p=el('img');p.src=g.cover;p.alt=''}const b=pickCard(g.k===k,p,g.name,g.desc,()=>{for(const q of $('gameTabs').children)q.classList.toggle('on',q===b);closeGames();post({game:g.k})});b.dataset.k=g.k;return b}))}
const closeGames=()=>{$('gameM').style.display='none'};$('gameClose').addEventListener('click',closeGames);$('gameBtn').addEventListener('click',()=>{$('gameM').style.display='grid'});
addEventListener('keydown',e=>{if(e.code==='Escape'&&$('gameM').style.display!=='none'){e.stopImmediatePropagation();closeGames()}},true);
function pushLobby(){if(!HOST)return;if(PHASE==='lobby'&&CONF.total<GAME.minTotal())return setConf({...CONF,total:GAME.minTotal()},'total');      // 進來的人比設定的多，就自動加名額
  post({keep:keepNow()});netAll(lobbyMsg());if(PHASE==='lobby')renderMenu()}
for(const[id,k]of[['copyBtn','code'],['linkBtn','link']]){const b=$(id),t=b.textContent;let h=0;b.addEventListener('click',()=>{post({copy:k});b.textContent='已複製';clearTimeout(h);h=setTimeout(()=>{b.textContent=t},1500)})}
/* 開場過場：先讓畫面有反應，等它蓋滿了才去產生地圖，畫好前幾格再淡出。朋友收到 load 會同時出現 */
let loadT=0,LOADING=false;
function loadOn(){post({news:0});closeGames();closeMaps();$('load').classList.add('on');clearTimeout(loadT);loadT=setTimeout(loadOff,6000)}
function loadOff(){clearTimeout(loadT);$('load').classList.remove('on')}
function loadDone(){clearTimeout(loadT);loadT=setTimeout(loadOff,1000);let n=0;const f=()=>++n<4?requestAnimationFrame(f):loadOff();requestAnimationFrame(f)}
function begin(){if(LOADING)return;LOADING=true;PHASE='play';loadOn();netAll({t:'load'});setTimeout(()=>{LOADING=false;try{startMatch(PL.map(p=>({...p})));pushLobby()}finally{loadDone()}},170)}
$('goBtn').addEventListener('click',()=>{audio();if(!HOST)return toHost({t:'ready',on:!mePl().ready});if(PL.some(p=>p.id!=='host'&&!p.ready))return;begin()});
$('newsBtn').addEventListener('click',()=>post({news:1}));      // 視窗由外殼開，四款共用
$('rulesBtn').addEventListener('click',()=>{$('rulesM').style.display='grid'});
$('rulesClose').addEventListener('click',()=>{$('rulesM').style.display='none'});
document.querySelectorAll('#ruleSeg button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#ruleSeg button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.rp').forEach((p,i)=>p.classList.toggle('on',i==b.dataset.p))}));
function goHome(){PHASE='lobby';for(const p of PL)p.ready=false;closeGame();pushLobby()}
function closeGame(){finOff();if(G){clearTimeout(G.finT);G.running=false;G.paused=false}G=null;$('setM').style.display='none';$('end').style.display='none';$('menu').style.display='grid';
  document.querySelectorAll('.hud,.ovl').forEach(e=>e.style.display='none');$('hudR').style.display='none';for(const id of['ff','hint','touch','spec'])$(id).style.display='none';$('log').innerHTML='';$('menuGear').style.display='';renderMenu()}
$('again').addEventListener('click',()=>{audio();if(PL.length>1)return goHome();begin()});
$('toMenu').addEventListener('click',goHome);
/* 離開房間：會影響別人或放棄比賽時要按第二下 */
for(const[id,sure]of[['leaveBtn',()=>HOST&&PL.length>1],['quitBtn',()=>true],['endLeave',()=>false]]){const b=$(id),label=b.textContent;let at=0;b.addEventListener('click',()=>{if(sure()&&performance.now()-at>3000){at=performance.now();b.textContent=HOST&&PL.length>1?'確定？朋友會一起離開':'確定離開？';setTimeout(()=>{b.textContent=label},3000);return}b.textContent=label;at=0;post({leave:1})})}
/* ---------- 待機室：任務設定視窗（朋友只能看） ---------- */
/* 改總人數（或殭屍王數量）時，還是建議值的項目就跟著換成新的建議值；自己改過的不動 */
function presetConf(c,k){if(k!=='map'&&!GAME.recKeys.includes(k))return null;const rec=o=>{o=okConf(o);const r=GAME.rec(o),f=okConf({...o,...r});for(const q in r)r[q]=f[q];return r},a=rec(CONF),b=rec(c),n={...c},t=[];for(const q in a)if(CONF[q]===a[q]&&b[q]!==a[q]){n[q]=b[q];t.push(`${CF[q][0]} ${b[q]} ${CF[q][1]}`)}return t.length?{c:n,note:'跟著調整：'+t.join('、')}:null}
function setConf(c,k){const q=presetConf(c,k);let s='';if(q){c=q.c;s=q.note}const n=okConf(c);if(k&&k!=='need'&&n.need<c.need)s=`任務變少了，開門需求跟著降到 ${n.need} 個`;else if(k&&k!=='win'&&n.win<c.win)s=`人類變少了，獲勝人數降到 ${n.win} 人`;else if(k==='big'&&n.norm<c.norm)s=`地圖放不下，一般任務降到 ${n.norm} 個`;CONF=n;try{localStorage.setItem('gh_place',n.map);localStorage.setItem(META.store+'_conf',JSON.stringify({...({...n,mv:1}),auto:recAuto(CONF)?1:0}))}catch(e){}CONFMSG=s;pushLobby()}
let CONFMSG='';
function drawConf(){const d=baseConf(CONF.map),same=confSame(CONF,d),top='need'in CF?CONF.norm+CONF.big*2:0;
  $('confBtn').textContent=META.confTitle+(same?'':'（已改）');$('confBtn').classList.toggle('mod',!same);
  document.querySelectorAll('[data-c]').forEach(e=>{const k=e.dataset.c;e.textContent=k==='half'?Math.ceil(CONF.need/2):k==='lose'?CONF.total-N_GHOST+1-CONF.win:CONF[k]});
  if($('confM').style.display==='none')return;
  const maxOf=k=>k==='need'?top:k==='norm'?ROOM_MAX-(CONF.big||0):GAME.confMax&&GAME.confMax(k)||CF[k][3];
  const fmt=k=>{const i=GAME.power[k[0]].items.find(i=>k===k[0]+'_'+i[0]);return i[2](CONF[k])};
  const row=k=>{const[t,u,lo,,st]=CF[k],df=d[k],v=CONF[k],r=el('div','crow'+(v!==df?' mod':'')),mk=(s,n,dis,l)=>{const b=el('button','',s);b.dataset.k=k;b.dataset.d=n;b.setAttribute('aria-label',t+l);b.disabled=!HOST||dis;b.onclick=()=>{setConf({...CONF,[k]:v+n},k);const q=document.querySelector(`#confRows button[data-k="${k}"][data-d="${n}"]`);if(q&&!q.disabled)q.focus()};return b},val=el('b','',isPw(k)?v?fmt(k):'標準':k==='col'?v?'開':'關':GAME.confFmt&&GAME.confFmt(k,v)||v);if(u)val.append(el('small','',' '+u));
    r.append(el('span','',t),mk('−',-st,v<=(k==='total'?Math.max(lo,GAME.minTotal()):lo),'減少'),val,mk('+',st,v>=maxOf(k),'增加'));return r};
  const col=(t,ks)=>{const s=el('section','kcol');s.append(el('h3','',t),...ks.map(row));return s};
  /* 強度分頁：上面一排是預設等級，一次改整個陣營；下面可以一項一項調 */
  const power=s=>{const P=GAME.power[s],g=col(P.name+'強度',pwKeys(s)),seg=el('div','pseg'),now=pwLevel(CONF,s);seg.append(el('span','','預設'));for(let n=0;n<=5;n++){const b=el('button',now===n?'on':'',n);b.dataset.side=s;b.disabled=!HOST;b.setAttribute('aria-label',`${P.name}強度預設 ${n}`);b.onclick=()=>setConf({...CONF,...Object.fromEntries(pwKeys(s).map(k=>[k,n]))},'');seg.append(b)}g.classList.add('pw',s);g.children[0].after(seg);return g};
  const P=CONFTAB==='power';document.querySelectorAll('#confSeg button').forEach(b=>b.classList.toggle('on',b.dataset.t===CONFTAB));
  $('confRows').replaceChildren(...P?Object.keys(GAME.power).map(power):GAME.confCols.map(([t,ks])=>col(t,ks)));$('confRows').classList.toggle('pw',P);
  $('confSum').textContent=P?'預設一次改整排，也可以只調其中一項。0 是標準':CONFMSG||(GAME.confSum?GAME.confSum(CONF):`全部做完算 ${top} 個，完成 ${CONF.need} 個就開門`+(top===CONF.need?'（一個都不能少）':`，可以跳過 ${top-CONF.need} 個`));
  $('confReset').style.display=HOST?'':'none';$('confReset').disabled=confSame(CONF,d,k=>isPw(k)===P);$('confNote').textContent=HOST?'預設值會跟著地圖不同。有改過的項目會變成黃色，設定會記在這個瀏覽器裡':'只有房主可以修改'}
let CONFTAB='rule';
const openConf=t=>{CONFMSG='';CONFTAB=t;$('confM').style.display='grid';drawConf()};
document.querySelectorAll('#confSeg button').forEach(b=>b.addEventListener('click',()=>openConf(b.dataset.t)));
function closeConf(){$('confM').style.display='none'}
$('confBtn').addEventListener('click',()=>openConf('rule'));$('pwBtn').addEventListener('click',()=>openConf('power'));
$('confClose').addEventListener('click',closeConf);
$('confReset').addEventListener('click',()=>{const d=baseConf(CONF.map),P=CONFTAB==='power';setConf(Object.fromEntries(Object.keys(CF).map(k=>[k,isPw(k)===P&&k!=='map'?d[k]:CONF[k]])))});
addEventListener('keydown',e=>{if(e.code==='Escape'&&$('confM').style.display!=='none'){e.stopImmediatePropagation();closeConf()}},true);
/* ---------- 待機室畫面：共用的部分在這裡，選角色那一塊交給 GAME.drawPick ---------- */
function renderMenu(){
  const M=mePl();if(!M)return;const ok=!NETINFO.startsWith('⚠');
  $('lobCode').textContent=CODE;$('lobNet').textContent=ok?'':NETINFO;$('lobNet').hidden=ok;$('lobWait').textContent=HOST&&NETINFO.startsWith('配對')?'連線中…':'';
  /* 左：玩家名單 */
  $('lobList').replaceChildren(...GAME.groups().map(({side,title,note,ps,empty,extra=[],tag,btn,foot,more})=>{const g=el('section','lgrp '+side),h=el('h3','',title);h.append(typeof note==='string'?el('small','',note):note);g.append(h);
    if(!ps.length&&!extra.length)g.append(el('p','lnone',empty));
    const row=(p,ai)=>{const r=el('div','lrow'+(p.id===ME?' me':'')),n=el('span','ln',p.name),st=ai?'':p.id==='host'?'房主':p.ready?'準備好':'選擇中',tg=tag&&tag(p),b=btn?btn(p):null;if(tg)n.append(el('small','',tg));
      r.append(n,b||el('span'),el('span','lping',p.id===ME?'你':p.ping>=0?p.ping+' ms':''),el('span','lst'+(p.id==='host'||p.ready?' ok':''),st));return r};
    g.append(...extra.map(p=>row(p,true)),...ps.map(p=>row(p)));if(foot&&(ps.length||extra.length))g.append(el('p','lnone',foot));if(more)g.append(more);return g}));
  /* 左下：強度（細項在遊戲設定裡）、觀戰模式。房主設定，所有人看得到 */
  {const t=pwText(CONF);$('pwBtn').textContent=t||'標準';$('pwBtn').classList.toggle('mod',!!t)}
  drawConf();
  $('mapBtn').textContent=CONF.map<0?'隨機地圖':MAPS[CONF.map].name;drawMaps();
  $('specBox').style.display=GAME.spec.length?'':'none';$('specBox').replaceChildren(el('span','','觀戰'),...GAME.spec.map(([v,t,tip])=>{const b=el('button',SPEC===v?'on':'',t);b.dataset.v=v;b.disabled=!HOST;b.title=tip;b.onclick=()=>{SPEC=v;pushLobby()};return b}));
  GAME.drawPick(M);
  const wait=PL.filter(p=>p.id!=='host'&&!p.ready).length,go=$('goBtn');go.classList.toggle('wait',!HOST&&M.ready);
  if(PHASE==='play'){go.textContent='比賽進行中，等下一場';go.disabled=true}
  else if(HOST){go.textContent=wait?`等待 ${wait} 人準備`:'開始遊戲';go.disabled=wait>0}
  else{go.textContent=M.ready?'已準備（按一下取消）':'準備好';go.disabled=false}
}
/* 待機室右邊，每款遊戲長得一樣：上面兩個陣營、中間選角色、下面說明。
   tabs [[代號,文字,不能按的原因]]、cards [[代號,名稱,圖片 html]]、rows [[左邊小字,標題或內容,內容]] */
/* ---------- 選地圖的視窗：預覽圖是真的產生一張、拍下代表的地方，第一次打開時才做 ---------- */
/* 選單的預覽圖：平常用打包好的（engine/maps/，由 test/mapshots.py 產生，外殼在 init 送進來）。
   少了哪張（新地圖還沒拍、單獨開測試頁）才當場畫，會卡一下 */
let MAPIMG=null;const setShots=L=>{if(L&&L.length===MAPS.length)MAPIMG=L};
function mapShots(){const keep=CONF;MAPIMG=MAPS.map((q,i)=>{CONF={...keep,map:i};try{genMap();renderMap();const[x,y]=q.at(),w=17*T,h=9.5*T,c=document.createElement('canvas');c.width=w*.9;c.height=h*.9;const m=c.getContext('2d'),X=clamp((x+.5)*T-w/2,0,W*T-w),Y=clamp((y+.5)*T-h/2,0,H*T-h);m.drawImage(mapCv,X*MS,Y*MS,w*MS,h*MS,0,0,c.width,c.height);if(i===PARK&&SITE_CAR()){m.save();m.setTransform(c.width/w,0,0,c.height/h,-X*c.width/w,-Y*c.height/h);drawHorses(m,SITE_CAR(),0);m.restore()}if(topCv&&i)m.drawImage(topCv,X,Y,w,h,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85)}finally{CONF=keep}})}
function drawMaps(){if($('mapM').style.display==='none')return;if(!MAPIMG)mapShots();
  $('mapList').replaceChildren(...[-1,...MAPS.keys()].map(i=>{const q=MAPS[i];let g=el('b','','?');if(q){g=el('img');g.src=MAPIMG[i];g.alt=''}const b=pickCard(CONF.map===i,g,q?q.name:'隨機',q?q.desc:META.id==='war'?'開場才抽，每回合重抽':'開場才抽',()=>{closeMaps();setConf({...CONF,map:i},'map')});b.dataset.v=i;return b}));
  $('mapNote').textContent=HOST?'每一場都會重新產生，格局不會一樣':'只有房主可以換地圖'}
$('mapBtn').addEventListener('click',()=>{$('mapM').style.display='grid';drawMaps()});
const closeMaps=()=>{$('mapM').style.display='none'};$('mapClose').addEventListener('click',closeMaps);
addEventListener('keydown',e=>{if(e.code==='Escape'&&$('mapM').style.display!=='none'){e.stopImmediatePropagation();closeMaps()}},true);
/* 每款的第一格都是「隨機」：cls 空白，開場時才由 rollCls 抽。keep 是上一回合的人（同一場裡不重抽） */
const RAND=['','隨機','<b>?</b>'],clsName=p=>p.cls?(p.side==='g'&&GAME.foeCls||CLS)[p.cls].name:'隨機';
function rollCls(players,keep){const used=players.map(p=>p.cls);return players.map(p=>{if(p.cls)return p;const o=keep&&keep.find(u=>u.pid===p.id),K=Object.keys(p.side==='g'&&GAME.foeCls||CLS),L=K.filter(k=>!used.includes(k)),cls=o?o.cls:pick(L.length?L:K);used.push(cls);return{...p,cls}})}
function drawPicker({tabs,tab,onTab,cards,card,onCard,name,sub,rows}){
  $('sideSeg').replaceChildren(...tabs.map(([k,t,no])=>{const b=el('button',k===tab?'on':'',t);b.dataset.side=k;b.disabled=!!no&&k!==tab;b.title=no||'';b.setAttribute('aria-pressed',k===tab);b.onclick=()=>{if(k!==tab)onTab(k)};return b}));
  const pk=$('picks');pk.className='lpicks '+tab;pk.replaceChildren(...cards.map(([k,t,img])=>{const b=el('button','pk2'+(k===card?' on':'')),i=el('i');i.innerHTML=img;b.dataset.k=k;b.setAttribute('aria-pressed',k===card);b.append(i,t);b.onclick=()=>onCard(k);return b}));
  const head=el('div','dhead',name);head.append(el('small','',sub));
  $('detail').replaceChildren(head,...rows.map(([a,b,x])=>{const r=el('div','drow2'),v=el('span');if(x)v.append(el('b','',b),el('br'),x);else v.textContent=b;r.append(el('span','dl2',a),v);return r}))}
