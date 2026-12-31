Object.assign(IC,{call:IC.rise,cam:'M3 6h11v3l6-3v9l-6-3v2H3zM8 14h2l4 8h-2.5L9 17.5 6.5 22H4zM5 8v2h2V8z',double:'M4 3h6v6H4zM3 10h8v6H9v6H5v-6H3zM15 3h5v2h-3v2h-2zM18 7h2v2h-2zM14 10h3v2h-1v3h-2zM19 11h2v5h-2zM14 17h2v5h-2zM18 18h2v4h-2z',crawl:'M17 7h5v5h-5zM9 11h7v4h-4l-3 5H2v-3h5z'});
/* 格子的說明：[特性, 技能]，跟待機室用同一份文字 */
const hTip=P=>CLS[P.cls].desc.split('。'+SKN[P.skill]+'：');
const gTip=(g,id)=>id==='dash'?SKG_DESC[gC(g).skill]:id==='sense'?'看穿所有人的位置，隱身和站著不動的人除外。':'嚇到身邊 5 格內的人，變慢 2.5 秒。';
function specBar(){const on=G.spectate&&G.running;$('spec').style.display=on?'flex':'none';$('hudL').style.display=on?'none':'flex';if(!on)return;
  const e=camTarget(),l=specList(),hu=e.kind==='h',st=hu?(e.state==='downed'?`<em class="bad">倒地 ${Math.ceil(e.downT)} 秒</em>`:`<em>${e.hp} / ${e.maxHp} 血</em>`):`<em class="bad">已吸 ${e.drain} 血</em>`;
  setHTML($('specWho'),`<span class="sp">${hu?manImg(e.cls,e.color):ghoImg(e.cls)}</span><span class="st"><b${e.ai?'':' class="p"'}>${esc(e.name&&hu||!e.ai?e.name:'鬼')}</b>${hu?CLS[e.cls].name:gC(e).name}${st}</span><small>${G.specI+1} / ${l.length}</small>`)}
function moments(P){const f=G.mo||(G.mo={ex:G.exitOpen,wa:false,dn:{}}),hu=G.role==='h';
  if(G.exitOpen&&!f.ex){f.ex=true;ban('出口開啟！',hu?'跟著綠色箭頭逃出去。鬼現在看得到所有人':'攔住他們！你看得到所有人的位置','#5dff9a')}
  if(!f.wa&&G.time>TIME_LIMIT-60){f.wa=true;ban('剩下 1 分鐘','時間快到了，鬼變得更兇猛','#ff3b55')}
  if(hu)for(const h of G.humans){const d=h.state==='downed';if(d&&!f.dn[h.i]&&(h===P||!h.ai))ban(h===P?'你倒地了':h.name+' 倒地了',h===P?'撐住，等隊友來救':`${downMax(h)} 秒內救起他`,'#ff3b55');f.dn[h.i]=d}}
function clsPic(cls,color){const id=cls+color;if(PIC[id])return PIC[id];const c=document.createElement('canvas');c.width=c.height=112;const m=c.getContext('2d');m.scale(3.500,3.500);m.translate(16,22);body(m,{cls,color,fx:.45,fy:.6,ph:0});return PIC[id]=c.toDataURL()}
const manImg=(cls,color)=>`<img src="${clsPic(cls,color)}" alt="">`;
function hud(){
  const P=G.player,g=G.role==='g'?G.player:G.ghosts[0];let L='';
  if(G.role==='h'){CUR=P;
    const r=P.hp/P.maxHp,lv=lvOf(P),st=P.state!=='alive'?[P.state==='dead'?'已出局':P.state==='downed'?'倒地中':'已逃脫','#ff8ca0']:G.time<WAKE?['昏迷中','#ffb3c0']:P.silenceT>0?[`技能被封 ${P.silenceT.toFixed(1)}`,'#c9a0ff']:P.rootT>0?[`被定身 ${P.rootT.toFixed(1)}`,'#c9a0ff']:P.pois>0?[`中毒 ${Math.ceil(P.pois)} 秒`,'#b6ff3a']:P.slow>0?['緩速中','#c9a0ff']:P.adrT>0?[`加速 ${P.adrT.toFixed(1)}`,'#7fe0ff']:still(P)?['靜止中','#9dffb0']:null;
    L=`<div class="who" data-tn="${CLS[P.cls].name}" data-tip="${esc(hTip(P)[0])}">${manImg(P.cls,P.color)}<b>${lv}</b></div><div class="vit"><div class="nm">${CLS[P.cls].name}${st?`<span style="color:${st[1]}">${st[0]}</span>`:''}<strong>${Math.max(0,P.hp)}<small> / ${P.maxHp}</small></strong></div><div class="hpb${r<=.3?' low':''}" style="--n:${P.maxHp}"><i style="width:${r*100}%"></i></div><div class="xpb"><i style="width:${lv<LV_MAX?xpPct(P):100}%"></i></div></div><div class="slots">`+
      slot({key:kn('skill'),ic:P.skill,name:SKN[P.skill],tip:hTip(P)[1],cd:P.skillCd,max:skillCdMax(P)})+
      (P.item?slot({key:kn('item'),ic:P.item,name:ITEMS[P.item].name,tip:ITEMS[P.item].desc,col:ITEMS[P.item].c}):slot({key:kn('item'),empty:1,ic:'bag',name:'沒有道具',tip:'走過去就會撿起地上的道具，一次帶一個。'}))+
      (P.cls==='stunt'?slot({sm:1,ic:'crawl',name:'耐摔',tip:hTip(P)[0].replace(/^耐摔，/,''),cls:'pas',tag:'被動'}):'')+
      (P.cls==='monitor'?slot({sm:1,ic:'cam',name:'監看中',tip:hTip(P)[0],cls:'pas',tag:camsOf(P).length+' / '+CAM.max}):'')+
      (P.cls==='archer'?slot({sm:1,ic:'cam',name:'底片顯影',tip:hTip(P)[0].replace(/^底片顯影，/,''),cls:'pas',tag:'被動'}):'')+
      `<div class="auto${AUTO.on?' on':''}" data-act="auto" data-tn="技能自動施放" data-tip="打開後，鬼靠近時會自動幫你用職業技能。"><b>${esc(kn('auto'))}</b>自動${AUTO.on?'開':'關'}</div></div>`;
  }else{const mul=gC(g).drainMul||1,need=v=>Math.ceil(v/mul),sk=gC(g).skill;
    const all=[[UNLOCK.dash,SKG[sk],has(g,'dash')],[UNLOCK.sense,'感知',has(g,'sense')],[UNLOCK.howl,'鬼嚎',has(g,'howl')],[T_RADAR,'狩獵本能',hasRadar(g)],[T_EVO,'進化',evo(g)]].map(([v,n,ok])=>({v:need(v),n,ok}));
    const i=all.findIndex(a=>!a.ok),nx=all[i],from=i>0?all[i-1].v:0,k=nx?clamp((g.drain-from)/(nx.v-from),0,1):1;
    const st=g.stun>0?`暈眩 ${g.stun.toFixed(1)}`:g.blindT>0?`致盲 ${g.blindT.toFixed(1)}`:g.hitT>0?`遲緩 ${g.hitT.toFixed(1)}`:g.slowT>0?`緩速 ${g.slowT.toFixed(1)}`:'',sab=Math.max(0,(sabTarget(g)||{}).sabCd||0);
    L=`<div class="who gh" data-tn="${gC(g).name}" data-tip="${esc(gC(g).desc)}">${ghoImg(g.cls)}</div><div class="vit"><div class="nm">${gC(g).name}${st?`<span style="color:#ffd28a">${st}</span>`:''}<strong>${g.drain}<small> 血</small></strong></div><div class="hpb gr"><i style="width:${k*100}%"></i></div><div class="nx">${nx?`再吸 ${Math.max(1,nx.v-g.drain)} 血：${nx.n}`:'能力全部覺醒'}<span>攻擊 ${gDmg(g)}　抗性 ${Math.round(gRes(g)*100)}%</span></div></div><div class="slots">`+
      slot({key:atkKey(),ic:'claw',name:'揮爪',tip:`抓中扣 ${gDmg(g)} 滴血，並吸血成長。直接撞到人也算攻擊。`,cd:g.cdT,max:CLAW.cd,col:'#ff8ca0'})+[[kn('gskill'),sk,SKG[sk],'dash',g.dashCd,dashCd(g)],[kn('sense'),'sense','感知','sense',g.senseCd,senseCd(g)],[kn('howl'),'howl','鬼嚎','howl',g.howlCd,howlCd(g)]].map(([key,ic,name,id,cd,max])=>has(g,id)?slot({key,ic,name,cd,max,tip:gTip(g,id)}):slot({sm:1,on:false,ic:'lock',name,tip:`吸血 ${need(UNLOCK[id])} 才會解鎖\n`+gTip(g,id)})).join('')+
      slot({sm:1,ic:'sab',name:'破壞任務',tip:'經過做到一半的任務會自動破壞，扣掉 10% 進度。',cd:sab,max:SAB_CD,tag:'自動'})+(hasRadar(g)?slot({sm:1,ic:'radar',name:'狩獵本能',tip:`小地圖會顯示 ${RADAR_R} 格內的人。`,cls:'pas'}):'')+(evo(g)?slot({sm:1,ic:'evo',name:'已進化',tip:GEVO[g.cls],cls:'pas'}):'')+'</div>';
  }
  specBar();if(setHTML($('hudL'),L)||G.spectate!==G.spW){G.spW=G.spectate;const hb=($('hudL').offsetHeight||64)+(G.spectate?26:46);$('hint').style.bottom=hb+'px';$('ff').style.bottom=hb+'px'}
  const rem=Math.max(0,TIME_LIMIT-G.time),mm=Math.floor(rem/60),ss=String(Math.floor(rem%60)).padStart(2,'0'),dn=Math.min(G.done,NEED),hu=G.role==='h';
  setHTML($('hudC'),(G.exitOpen?`<div class="ht ex"><b>出口已開啟</b><span class="tm${rem<60?' low':''}">${mm}:${ss}</span></div>`:`<div class="ht"><b>任務 ${dn}<small> / ${NEED}</small></b><span class="tm${rem<60?' low':''}">${mm}:${ss}</span></div><div class="pips" style="--n:${NEED}">${Array.from({length:NEED},(_,i)=>`<i${i<dn?' class="on"':''}></i>`).join('')}</div>`)+
    `<div class="team">${G.humans.map(h=>{const s=h.state==='downed'&&!hu?'alive':h.state;return`<i class="${s}${h===P?' me':!h.ai?' pl':''}" style="--c:${h.color}"></i>`}).join('')}<span>逃脫 ${G.escaped} / ${WIN_ESC}</span></div>`+(G.time<GRACE?`<div class="gr3">鬼將在 ${Math.ceil(GRACE-G.time)} 秒後甦醒</div>`:''));
  $('log').style.top=$('hudC').offsetTop+$('hudC').offsetHeight+10+'px';
  setHTML($('leg'),hu?'<i class="a"></i>任務<i class="b"></i>大型 ×2<i class="c"></i>道具':'<i class="a"></i>任務<i class="b"></i>大型<i class="d"></i>隊友');
  moments(P);
  let ht='';if(G.role==='h'&&G.time<WAKE)ht=`你昏倒了，${Math.ceil(WAKE-G.time)} 秒後爬起來`;else
  if(G.role==='h'&&P.state==='downed')ht=P.revP>0?`隊友正在救你… ${Math.floor(P.revP*100)}%`:`你倒地了，${Math.ceil(P.downT)} 秒內需要隊友救援${P.cls==='stunt'?'，你可以慢慢爬過去':''}`;
  else if(G.role==='h'&&P.state==='alive'&&nearDowned(P)){const d=nearDowned(P);ht=P.reviving?`救援 ${d.name}… ${Math.floor(d.revP*100)}%`:`${isTouch?'按住「任務」':'按住 '+kh('task')} 救起 ${d.name}`}
  else if(G.role==='h'&&P.state==='alive'&&P.carry){const c=P.carry,dd=Math.round(Math.hypot(c.bx-P.x,c.by-P.y)/T);ht=`搬運「${c.name}」→ ${CARGO_FX[c.fx].name}（還有約 ${dd} 格）・${isTouch?'按「任務」':'按 '+kh('task')} 放下`}
  else if(G.role==='h'&&P.state==='alive'&&nearCargo(P)&&!nearTask(P)){const c=nearCargo(P);ht=`${isTouch?'按「任務」':'按 '+kh('task')} 搬起「${c.name}」・送達觸發「${CARGO_FX[c.fx].name}」：${CARGO_FX[c.fx].desc}`}
  else if(G.role==='h'&&P.state==='alive'){const t=nearTask(P);if(t)ht=P.working?`${t.name}${t.big?'（大型）':''}… ${Math.floor(t.prog*100)}%`:`${isTouch?'按住「任務」':'按住 '+kh('task')} ${t.name}${t.big?'（大型任務：60 秒，完成算 2 個）':''}`;else if(P.healT>0)ht=`回血中… ${Math.ceil(HEAL_TIME-P.healT)}`}
  if(G.role==='g'&&!G.spectate){const t=sabTarget(P);if(t)ht=t.sabCd>0?`「${t.name}」剛被破壞過，${t.sabCd.toFixed(1)} 秒後才能再破壞（還能扣 ${Math.round((SAB_MAX-(t.lost||0))*100)}%）`:`靠近任務自動破壞「${t.name}」`}
  if(G.role==='g'&&!G.spectate&&!ht&&camNear(P,2.5*T))ht=`有監視器，${atkKey()}揮爪可以打壞`;
  if(G.spectate)ht=specHint((G.player.state==='escaped'?'你已逃脫':'你已出局')+'，觀戰中');
  setHint(ht);
  if(isTouch){document.querySelectorAll('.tb').forEach(b=>{const k=b.dataset.k;let cd=0,max=1,on=true;
    if(G.role==='h'){if(k==='ShiftLeft'){cd=P.skillCd;max=skillCdMax(P)}if(k==='KeyF'){on=!!P.item;const nm=P.item?ITEMS[P.item].ic+'<br>'+ITEMS[P.item].name:'道具';if(b.dataset.nm!==nm){b.dataset.nm=nm;b.innerHTML=nm+'<i></i>'}}}else if(k!=='atk'){const s=k==='Space'?'dash':k==='KeyQ'?'sense':'howl';on=has(g,s);cd=g[s+'Cd'];max=s==='dash'?dashCd(g):s==='sense'?senseCd(g):howlCd(g)}
    b.classList.toggle('off',!on);b.querySelector('i').style.height=(on&&cd>0?cd/max*100:0)+'%'})}
}
function showEnd(){const hw=G.escaped>=WIN_ESC,me=G.role==='h'?hw:!hw;
  $('endT').textContent=(hw?'人類勝利':'鬼獲勝');$('endT').style.color=hw?'#5dff9a':'#ff3b55';
  $('endS').textContent=(me?'你贏了！':'你輸了…')+(G.role==='h'?(G.player.state==='escaped'?` 你的${CLS[G.cls].name}成功逃出去了。`:` 你的${CLS[G.cls].name}沒能逃出去。`):` 你吸取了 ${G.player.drain} 血、擊倒 ${G.player.kills} 人；隊友擊倒 ${G.ghosts.find(q=>q!==G.player).kills} 人。`);
  if(G.diff)$('endS').textContent+=`（強度：${G.diff}）`;
  $('endStats').innerHTML=`<div><b style="color:#5dff9a">${G.escaped}</b>逃脫</div><div><b style="color:#ff3b55">${G.dead}</b>倒下</div><div><b>${Math.floor(G.time/60)}:${String(Math.floor(G.time%60)).padStart(2,'0')}</b>用時</div>`;
  $('endTeam').style.gridTemplateColumns=`repeat(${clamp(Math.ceil(G.humans.length/2),4,G.humans.length>16?8:7)},1fr)`;$('endTeam').innerHTML=G.humans.map(h=>`<div class="${h.state==='escaped'?'o':'x'}${h.ai?'':' p'}">${manImg(h.cls,h.color)}<b>${esc(h.name)}</b><br><small>${h.state==='escaped'?'逃脫':'出局'}</small></div>`).join('');$('ban').classList.remove('on');
  $('end').style.display='grid';$('ff').style.display='none';$('hint').style.display='none';$('spec').style.display='none';$('touch').style.display='none';
  endButtons();
}
$('hudL').addEventListener('click',e=>{if(e.target.closest('[data-act=auto]'))toggleAuto()});
