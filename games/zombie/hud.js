/* ---------- 介面 ---------- */
Object.assign(IC,{fist:'M5 8h3V5h3v3h1V4h3v4h1V5h3v4l2 1v6l-4 5H9l-5-5V9z',knife:'M3 21l5-5 2 2-5 5zM9 14L20 2l2 1-2 9-8 5z',bat:'M2 20l9-10 7-8 4 1 1 4-8 7-10 9z',pistol:'M2 6h20v6H11l-2 9H3l2-9H2z',shotgun:'M1 9l6-2h16v4H13v3H8v-2l-6 5zM14 12h6v3h-6z',rifle:'M1 9h5V7h9V5h3v2h5v3h-7v2h-3l2 7h-4l-2-7H6l-4 3H1z',med:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',ammo:'M4 8l2-4 2 4v12H4zM10 8l2-4 2 4v12h-4zM16 8l2-4 2 4v12h-4z',claw:'M5 2l3 1-1 19-3-3zM11 2l3 1-1 19-3-3zM17 2l3 1-1 19-3-3z'});
function moments(P){const f=G.mo||(G.mo={ex:G.exitOpen,wa:false,k:P.kind,st:P.state,dn:{},kg:G.humans.some(u=>u.king)}),hu=isH(P);
  if(P.state==='turning'&&f.st!=='turning')ban('你被咬死了','3 秒後變成殭屍，換你去咬人','#a4d65e');
  const KS=f.kg?[]:G.humans.filter(u=>u.king);if(KS.length){f.kg=true;f.k=P.kind;if(P.king)ban('你是殭屍王！','打不死，把所有人類咬死','#a4d65e');else ban('殭屍王是'+KS.map(u=>'「'+u.name+'」').join(''),N_ZX?`還有 ${N_ZX} 個人一起變成殭屍，快跑！`:'已經變身了，快跑！','#ff6a4a')}
  if(P.kind!==f.k)ban('你變成殭屍了！','左鍵撕咬，去把剩下的人類咬死','#a4d65e');
  if(P.state==='corpse'&&f.st!=='corpse')ban('你被打倒了','等殭屍王過來復活你','#ffb347');
  if(P.state==='alive'&&f.st==='corpse')ban('你復活了！','','#b6f06a');f.k=P.kind;f.st=P.state;
  if(G.exitOpen&&!f.ex){f.ex=true;ban('出口開啟！',hu?'跟著綠色箭頭逃出去':'守住出口，別讓他們跑掉','#5dff9a')}
  if(!f.wa&&G.time>TIME_LIMIT-60){f.wa=true;ban('剩下 1 分鐘','時間到還沒逃出去就算輸','#ff3b55')}
  for(const h of G.humans)if(!h.ai&&h!==P){const d=h.state==='turning';if(d&&!f.dn[h.i])ban(h.name+' 被咬死了','他馬上會變成殭屍','#ff8ca0');f.dn[h.i]=d}}
function hud(){const P=G.player,hu=isH(P);let L='';
  const stt=P.state==='turning'?['正在變殭屍','#a4d65e']:P.state==='corpse'?[`屍體剩 ${Math.ceil(P.t)} 秒`,'#ffb347']:P.state!=='alive'?[P.state==='escaped'?'已逃脫':'已出局','#ff8ca0']:P.stun>0?[`暈眩 ${P.stun.toFixed(1)}`,'#ffe08c']:G.time<(hu?WAKE:GRACE)?['昏迷中','#ffb3c0']:P.useT>0?['包紮中','#5dff9a']:P.adr>0?['腎上腺素','#7fe0ff']:P.slowT>0?['緩速中','#c9a0ff']:null,r=P.hp/P.maxHp;
  L=`<div class="who${hu?'':' gh'}">${uImg(P)}</div><div class="vit"><div class="nm">${hu?'人類':P.king?'殭屍王':'殭屍'}${stt?`<span style="color:${stt[1]}">${stt[0]}</span>`:''}<strong>${P.king?'打不死':`${Math.max(0,P.hp)}<small> / ${P.maxHp}</small>`}</strong></div>`+
    (P.king?`<div class="hpb gr"><i style="width:${Math.min(1,P.stag/kStag())*100}%;background:#ffe08c"></i></div><div class="nx">被打滿會暈 2 秒<span>咬死 ${P.kills}</span></div>`:`<div class="hpb${hu&&r<=.4?' low':''}" style="--n:${P.maxHp}"><i style="width:${r*100}%${hu?'':';background:#a4d65e'}"></i></div><div class="nx"><span>${hu?'打倒':'咬死'} ${P.kills}</span></div>`)+'</div><div class="slots">';
  if(hu)L+=P.sl.map((s,i)=>{const W0=s&&WPN[s.k],sel=i===P.sel;return s?slot({key:kn('s'+(i+1)),ic:s.k,name:W0.name,col:W0.c,cls:(sel?'cur':'')+(isGun(s.k)&&!s.a?' dry':''),tag:isGun(s.k)?s.a+' 發':''}):slot({key:kn('s'+(i+1)),empty:!sel,ic:'fist',name:sel?'空手':'',cls:sel?'cur':''})}).join('');
  else L+=slot({key:'左鍵',ic:'claw',name:'撕咬',cd:P.cdT,max:BITE.cd,col:'#b6f06a'})+slot({key:kn('lunge'),ic:'dash',name:'飛撲',cd:P.lungeCd,max:P.king?LUNGE.king:LUNGE.cd,col:'#b6f06a'})+(P.king?slot({key:kn('sense'),ic:'sense',name:'感應人類',cd:P.senseCd,max:SENSE.cd,col:'#ff8ca0'})+slot({sm:1,ic:'evo',name:'復活手下',cls:'pas',tag:'靠近'}):'');
  L+='</div>';specBar();if(setHTML($('hudL'),L)||G.spectate!==G.spW){G.spW=G.spectate;const hb=($('hudL').offsetHeight||64)+(G.spectate?26:46);$('hint').style.bottom=hb+'px';$('ff').style.bottom=hb+'px'}
  const rem=Math.max(0,TIME_LIMIT-G.time),mm=Math.floor(rem/60),ss=String(Math.floor(rem%60)).padStart(2,'0'),dn=Math.min(G.done,NEED),nh=G.humans.filter(u=>u.kind==='h'&&(u.state==='alive'||u.state==='turning')).length,nz=living('z').length,low=rem<60?' low':'';
  setHTML($('hudC'),(G.exitOpen?`<div class="ht ex"><b>出口已開啟</b><span class="tm${low}">${mm}:${ss}</span></div>`:`<div class="ht"><b>任務 ${dn}<small> / ${NEED}</small></b><span class="tm${low}">${mm}:${ss}</span></div><div class="pips" style="--n:${NEED}">${Array.from({length:NEED},(_,i)=>`<i${i<dn?' class="on"':''}></i>`).join('')}</div>`)+
    `<div class="vs"><span class="a">人類 <b>${nh}</b></span><span>逃脫 ${G.escaped} / ${WIN_ESC}</span><span class="z">殭屍 <b>${nz}</b></span></div>`+(G.time<GRACE?`<div class="gr3">${Math.ceil(GRACE-G.time)} 秒後揭曉殭屍王</div>`:''));
  $('log').style.top=$('hudC').offsetTop+$('hudC').offsetHeight+10+'px';
  setHTML($('leg'),hu?'<i class="a"></i>任務<i class="b"></i>大型 ×2<i class="c"></i>物品':'<i class="a"></i>任務<i class="d z"></i>同伴<i class="x"></i>屍體');moments(P);
  let ht='';if(hu&&G.time<WAKE)ht=`你昏倒了，${Math.ceil(WAKE-G.time)} 秒後爬起來`;
  else if(P.state==='turning')ht=`${Math.ceil(P.t)} 秒後變成殭屍`;else if(P.state==='corpse')ht=P.rv>0?`殭屍王正在復活你… ${Math.floor(P.rv*100)}%`:`${Math.ceil(P.t)} 秒內沒被殭屍王復活就出局`;
  else if(hu&&P.state==='alive'){const it=nearItem(P),full=P.sl.every(s=>s),t=nearTask(P);if(it&&it.k!=='ammo'&&full&&!P.working)ht=`按 ${kh('swap')} 用手上的換「${WPN[it.k].name}」`;else if(t)ht=P.working?`${t.name}${t.big?'（大型）':''}… ${Math.floor(t.prog*100)}%`:`按住 ${kh('task')} ${t.name}${t.big?'（大型任務，完成算 2 個）':''}`}
  else if(P.king&&P.state==='alive'){const c=G.humans.find(c=>c.state==='corpse'&&dist(c,P)<REVIVE_R);if(c)ht=`復活 ${c.name}… ${Math.floor(c.rv*100)}%`}
  if(!ht&&hu&&G.time<GRACE&&pool().includes(ME))ht=pool().length>N_KING?`你是殭屍王候選人，${Math.ceil(GRACE-G.time)} 秒後揭曉有沒有抽中`:`${Math.ceil(GRACE-G.time)} 秒後你會變成殭屍王`;
  if(G.spectate)ht=(P.state==='escaped'?'你逃出去了':'你已出局')+'，觀戰中';setHint(ht)}
function showEnd(){const hw=G.escaped>=WIN_ESC,P=G.player,me=isH(P)?hw&&P.state==='escaped':!hw;
  $('endT').textContent=hw?'人類勝利':'殭屍勝利';$('endT').style.color=hw?'#5dff9a':'#a4d65e';
  $('endS').textContent=(isH(P)?(P.state==='escaped'?'你活著逃出去了！':'你沒能逃出去。')+` 打倒 ${P.kills} 隻殭屍。`:`你是${P.king?'殭屍王':'殭屍'}，咬死 ${P.kills} 人。${me?'殭屍贏了！':'太多人類跑掉了。'}`)+(G.diff?`（強度：${G.diff}）`:'');
  const nz=G.humans.filter(u=>u.kind==='z').length;$('endStats').innerHTML=`<div><b style="color:#5dff9a">${G.escaped}</b>逃脫（要 ${WIN_ESC} 人）</div><div><b style="color:#a4d65e">${nz}</b>殭屍</div><div><b>${Math.floor(G.time/60)}:${String(Math.floor(G.time%60)).padStart(2,'0')}</b>用時</div>`;
  $('endTeam').innerHTML=G.humans.map(u=>{const o=u.state==='escaped';return`<div class="${o?'o':'x z'}${u.ai?'':' p'}">${uImg(u)}<b>${esc(u.name)}</b><br><small>${o?'逃脫':isH(u)?'沒逃掉':u.king?'殭屍王':'殭屍'}</small></div>`}).join('');$('ban').classList.remove('on');
  $('log').innerHTML='';$('end').style.display='grid';for(const id of['ff','hint','spec','touch'])$(id).style.display='none';document.body.classList.remove('aim');
  $('again').style.display=HOST&&PL.length<2?'':'none';$('toMenu').style.display=HOST?'':'none';$('toMenu').textContent=PL.length>1?'回待機室，準備下一場':'回待機室';$('toMenu').classList.toggle('go',PL.length>1);$('endWait').style.display=$('endLeave').style.display=HOST?'none':''}
