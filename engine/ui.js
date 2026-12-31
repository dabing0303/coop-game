/* ---------- HUD ---------- */
let hudT=0;
/* ---------- 圖示 ---------- */
const IC={claw:'M5 2l3 1-1 19-3-3zM11 2l3 1-1 19-3-3zM17 2l3 1-1 19-3-3z',snare:'M3 7h4l2-3h6l2 3h4v13H3zM12 9l-4 4.500 4 4.500 4-4.500z',charge:'M2 4h9v8l-4.500 7L2 12zM14 5l8 7-8 7v-4h-2V9h2z',repel:'M4 10h7v11H4zM5 5h5v4H5zM13 6l8-3v2.500l-8 3zM13 10h8v2h-8zM13 13.500l8 3V19l-8-3z',blink:'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z',barrier:'M2 5h20v4H2zM2 13h20v4H2zM5 2h3v3H5zM16 2h3v3h-3zM5 9h3v4H5zM16 9h3v4h-3zM5 17h3v5H5zM16 17h3v5h-3z',flare:'M11 9h3v13h-3zM12.500 0l2.500 5-2.500 3L10 5zM4 2l4 5-1.500 1.500-5-4zM21 2l-4 5 1.500 1.500 5-4zM1 11h7v2H1zM17 11h6v2h-6z',stealth:'M1 7l7-1 4 2 4-2 7 1-2 8-6 3-3-4-3 4-6-3zM5 10l1.500 3.500L11 12zM19 10l-1.500 3.500L13 12z',bolt:'M14 1L4 13h6l-2 10L19 10h-6z',
  heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',speed:'M2 4h5l6 8-6 8H2l6-8zM11 4h5l6 8-6 8h-5l6-8z',smoke:'M9 8h6l3 4v8l-2 2H8l-2-2v-8zM10 3h4v4h-4zM15 3h5v2h-5z',
  dash:'M12 3l10 9-10 9v-6H9V9h3zM1 7h6v2H1zM1 15h6v2H1zM3 11h4v2H3z',lurk:'M12 1l8 6v15l-3-3-2.500 4-2.500-4L9.500 23 7 19l-3 3V7zM8 9v4h3V9zM13 9v4h3V9z',hook:'M13 1h4v13l3-2v5l-6 6H9l-6-5v-7l4 3 1 4 3 1 2-2z',wisp:'M13 1l6 9v7l-5 6H9l-5-6v-6l4-5 1 4zM8 14v4h2v-4zM13 14v4h2v-4z',trap:'M12 2l3 7 7 .5-5.500 5 2 7.500-6.500-4-6.500 4 2-7.500-5.500-5L9 9z',
  sense:'M1 12l6-6h10l6 6-6 6H7zM12 8l-4 4 4 4 4-4z',howl:'M2 8h5l6-5v18l-6-5H2zM15 8l2-1 1.500 5L17 17l-2-1 1-4zM19 5l2-1 2.500 8L21 20l-2-1 1.500-7z',sab:'M5 2l3 1-1 19-3-3zM11 2l3 1-1 19-3-3zM17 2l3 1-1 19-3-3z',radar:'M12 1l11 11-11 11L1 12zM12 6l-6 6 6 6 6-6zM11 10h2v4h-2z',evo:'M12 2l9 9h-5v5H8v-5H3zM8 18h8v3H8z',lock:'M5 10V5l3-3h8l3 3v5h1v12H4V10zM8 10h8V6l-1-1H9L8 6z',bag:'M8 7V3h8v4h4v14H4V7zM10 7h4V5h-4z'};
const icon=k=>`<svg viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="${IC[k]||IC.trap}"/></svg>`;
/* 技能格：可用時亮；冷卻時變暗、由上往下退掉，中間大字倒數；未解鎖縮小只寫需要的血量 */
function slot(o){const cd=o.on!==false&&o.cd>0,cls=['slot',o.sm&&'sm',o.on===false&&'lock',cd&&'cding',o.empty&&'empty',o.cls].filter(Boolean).join(' ');
  return `<div class="${cls}"${o.col?` style="--c:${o.col}"`:''}${o.act?` data-act="${o.act}"`:''}><div class="sq">${icon(o.ic)}${cd?`<i style="height:${Math.min(100,o.cd/o.max*100).toFixed(0)}%"></i><u>${o.cd<10?o.cd.toFixed(1):Math.ceil(o.cd)}</u>`:''}${o.key?`<b>${esc(o.key)}</b>`:''}${o.tag?`<s>${o.tag}</s>`:''}</div><em>${o.name}</em></div>`}
/* 畫面中央的大提示：只留給真正重要的時刻 */
function ban(t,sub,c){const b=$('ban');b.innerHTML=`<b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:''}`;b.style.setProperty('--c',c);b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
const PIC={};
const KM='\u0001',kh=a=>KM+kn(a)+KM;
function setHint(t){const e=$('hint');t=t&&UI18.lang()==='en'?UI18.tr(t):t;if(e._t===t)return;e._t=t;e.style.display=t?'flex':'none';if(!t)return;
  const p=/(\d+)%$/.exec(t);e.textContent='';e.style.setProperty('--p',p?p[1]+'%':'0%');e.classList.toggle('pg',!!p);
  t.split(KM).forEach((x,i)=>{if(i%2){const b=document.createElement('b');b.textContent=x;e.append(b)}else if(x.trim())e.append(x.trim())})}
function resize(){DPR=Math.min(2,devicePixelRatio||1)*QS;VW=innerWidth;VH=innerHeight;document.body.classList.toggle('mob',isTouch||VH<540);document.body.classList.toggle('tch',isTouch);$('rot').style.display=(isTouch&&VH>VW)?'grid':'none';const rl=$('rules');if(rl&&!isTouch&&VH>=540&&!rl.dataset.set){rl.open=true;rl.dataset.set=1}cv.width=VW*DPR;cv.height=VH*DPR;cv.style.width=VW+'px';cv.style.height=VH+'px';FOGK=DPR>1.4?.35:.5;FX_MAX=document.body.classList.contains('mob')?400:900;fog.width=Math.ceil(cv.width*FOGK);fog.height=Math.ceil(cv.height*FOGK)}
addEventListener('resize',resize);
addEventListener('orientationchange',()=>setTimeout(resize,200));
resize();
$('fsBtn').addEventListener('click',async()=>{audio();try{await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}setTimeout(resize,300)});
function syncVol(){$('volR').value=Math.round(VOL*100);$('volV').textContent=Math.round(VOL*100)+'%';$('muteBtn').textContent=VOL>0?'🔊':'🔇';$('ambR').value=Math.round(AMB*100);$('ambV').textContent=Math.round(AMB*100)+'%';try{localStorage.setItem('gh_vol',VOL);localStorage.setItem('gh_amb',AMB)}catch(e){}if(SM)SM.out.gain.value=VOL}
function inGame(){return G&&G.running&&$('menu').style.display==='none'}
function openSet(){audio();syncVol();mouse.on=mouse.mv=false;const ig=inGame();$('homeBtn').style.display=ig&&HOST?'':'none';$('homeBtn').textContent='結束這場，回待機室';$('homeBtn').dataset.c='';$('quitBtn').style.display=ig?'':'none';$('setClose').textContent=ig?'繼續遊戲':'完成';$('setT').textContent=ig?(G.solo&&HOST?'設定・遊戲已暫停':'設定（連線中不會暫停）'):'設定';if(ig){G.paused=G.solo&&HOST;for(const k in keys)keys[k]=false;joy.on=false;joy.dx=joy.dy=0}$('setM').style.display='grid'}
function closeSet(){$('setM').style.display='none';if(G)G.paused=false}
UI18.rows($('uiRows'));
/* 音效風格：簡潔沒有環境音，那條滑桿跟著停用 */
function drawStyle(){const lite=STYLE==='lite';$('styN').textContent=lite?'只留重要的聲音：被攻擊、鬼的招式、敵人腳步和心跳':'';$('styN').hidden=!lite;for(const b of document.querySelectorAll('#styR button')){b.classList.toggle('on',b.dataset.s===STYLE);b.setAttribute('aria-pressed',b.dataset.s===STYLE)}$('ambR').disabled=lite;$('ambR').closest('.srow').classList.toggle('off',lite)}
for(const b of document.querySelectorAll('#styR button'))b.addEventListener('click',()=>{audio();STYLE=b.dataset.s;try{localStorage.setItem('gh_snd',STYLE)}catch(e){}drawStyle();playSnd('growl',HERE)});
/* 細項音量：平常收起來；有調低過的會寫在按鈕上，免得忘記為什麼沒聲音 */
function drawMix(){const open=!$('mixRows').hidden,low=Object.keys(MIXS).filter(k=>MIX[k]<1).length;$('mixB').textContent=open?'收起細項音量':low?`細項音量（已調整 ${low} 項）`:'細項音量';$('mixB').setAttribute('aria-expanded',open);
  for(const k in MIXS){const r=$('mix_'+k);r.value=Math.round(MIX[k]*100);r.nextElementSibling.textContent=r.value+'%'}$('mixR').style.display=low?'':'none'}
for(const k in MIXS){const r=el('div','srow'),s=el('span','',MIXS[k][0]),i=el('input'),v=el('span','sv');Object.assign(i,{type:'range',id:'mix_'+k,min:0,max:100,step:5});i.setAttribute('aria-label',MIXS[k][0]);
  i.addEventListener('input',()=>{MIX[k]=+i.value/100;try{localStorage.setItem('gh_mix_'+k,MIX[k])}catch(e){}drawMix()});i.addEventListener('change',()=>{audio();MIXS[k][1]()});r.append(s,i,v);$('mixRows').append(r)}
{const b=el('button','mixB','全部恢復 100%');b.id='mixR';b.addEventListener('click',()=>{for(const k in MIX){MIX[k]=1;try{localStorage.removeItem('gh_mix_'+k)}catch(e){}}drawMix()});$('mixRows').append(b)}
$('mixB').addEventListener('click',()=>{$('mixRows').hidden=!$('mixRows').hidden;drawMix()});drawMix();drawStyle();
$('gearBtn').addEventListener('click',openSet);
$('menuGear').addEventListener('click',openSet);
$('setClose').addEventListener('click',closeSet);
$('volR').addEventListener('input',e=>{VOL=+e.target.value/100;if(VOL>0)VOL_PREV=VOL;syncVol()});
$('ambR').addEventListener('input',e=>{AMB=+e.target.value/100;syncVol()});
$('volR').addEventListener('change',()=>tone(660,880,.12,.06));
$('muteBtn').addEventListener('click',()=>{VOL=VOL>0?0:VOL_PREV;syncVol();tone(660,880,.12,.06)});
$('homeBtn').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.c){b.dataset.c=1;b.textContent='確定結束這場？';return}goHome()});
addEventListener('keydown',e=>{if(e.code==='Escape'){if($('setM').style.display!=='none')closeSet();else if(inGame())openSet()}});
$('specL').addEventListener('click',e=>{e.currentTarget.blur();if(G&&G.spectate)specMove(-1)});
$('specR').addEventListener('click',e=>{e.currentTarget.blur();if(G&&G.spectate)specMove(1)});
$('ff').addEventListener('click',()=>{G.ff=!G.ff;$('ff').textContent=G.ff?'▶ 正常速度':'⏩ 快轉 ×3'});
