/* ---------- 介面 ---------- */
Object.assign(IC,{shoe:'M3 5h6l2 5 8 2 3 6H3zM3 20h19v2H3z',charm:'M6 1h12v22H6zM11 4v16h2V4zM8 7h8v2H8zM8 12h8v2H8z',hand:'M7 11V5h2v5h1V3h2v7h1V4h2v7h1V6h2v10l-3 6H9l-5-7 1.500-1.500z'});
const BAG0='走過去就會撿起地上的東西。';
/* 重要時刻用中央大字：新任務、結果、被抓、被救 */
function moments(P){const m=G.mis,f=G.mo||(G.mo={id:m?m.id:0,won:G.won,lost:G.lost,st:P.state});
  if(G.won>f.won)ban('任務完成！',G.won>=MISN?'':`還有 ${MISN-G.won} 個，${Math.ceil(G.restT)} 秒後下一個`,'#5dff9a');else if(G.lost>f.lost)ban('任務失敗','多了一隻鬼，等一下換新任務','#ff5a70');
  if(m&&m.id!==f.id)ban(MIS[m.k].name,MIS[m.k].how,MIS[m.k].c);
  if(P.state!==f.st&&!G.watch){if(P.state==='caught')ban('你被抓到了','會關進牢房，等隊友來救','#ff5a70');else if(P.state==='alive')ban('你被救出來了！','4 秒內不會再被抓，快跑','#5dff9a')}
  f.id=m?m.id:f.id;f.won=G.won;f.lost=G.lost;f.st=P.state}
function hud(){const P=camTarget(),m=G.mis,R=runners(),nj=R.filter(u=>u.state!=='alive').length,st=P.state==='jail'?['在牢房裡','#ffd98a']:P.state==='caught'?['被抓住了','#ff8ca0']:P.hide>=0?['躲藏中','#7fe0ff']:P.inv>0?['不會被抓','#5dff9a']:P.fast>0?['加速中','#7fe0ff']:P.carry?['搬運中','#ffb347']:null,I=P.item&&ITM[P.item];
  setHTML($('hudL'),`<div class="who">${uImg(P)}</div><div class="vit"><div class="nm">${esc(P.name)}${st?`<span style="color:${st[1]}">${st[0]}</span>`:''}</div><div class="nx"><span>${I?`${I.name}：${I.tip}`:'地上的道具走過去就能撿'}</span></div><div class="nx"><span>救人 ${P.saves}　任務貢獻 ${P.done}</span></div></div><div class="slots">${I?slot({key:kn('use'),ic:P.item,name:I.name,tip:I.tip,col:I.c}):slot({key:kn('use'),empty:true,ic:'hand',name:'道具',tip:BAG0})}</div>`);
  specBar();const hb=($('hudL').offsetHeight||64)+(G.watch?26:46);$('hint').style.bottom=hb+'px';
  const M=m&&MIS[m.k],n=m&&(m.k==='evac'?'':m.k==='charm'?'':`${m.obj.filter(o=>m.k==='lever'?o.st:o.st===2).length} / ${m.n}`),dots=`<span class="dots">${Array.from({length:MISN},(_,i)=>`<i${i<G.won?' class="on"':''}></i>`).join('')}</span>`;
  setHTML($('hudC'),(m?`<div style="--mc:${M.c}"><div class="mt"><b>${M.name}${n?`　${n}`:''}</b><span class="tm${m.left<15?' low':''}">${Math.ceil(m.left)}</span></div><div class="mh">${M.how}</div><div class="mb"><i style="width:${(m.left/m.lim*100).toFixed(1)}%"></i></div></div>`:`<div style="--mc:#c9c1d6"><div class="mt"><b>下一個任務</b><span class="tm">${Math.max(0,Math.ceil(G.restT))}</span></div><div class="mh">趁現在找道具、救隊友</div></div>`)+
    `<div class="vs"><span>任務 ${dots}</span><span class="a">自由 <b>${R.length-nj}</b></span><span class="j">牢房 <b>${nj}</b></span><span class="z">鬼 <b>${foes().length}</b></span></div>`);
  $('log').style.top=$('hudC').offsetTop+$('hudC').offsetHeight+10+'px';setHTML($('leg'),'<i class="a"></i>任務<i class="c1"></i>櫃子<i class="j1"></i>牢房');moments(P);
  let h='';const a=nearAct(P),k=kh('act');if(P.state==='jail'){const q=nextOut(),n=G.humans.filter(u=>u.state==='jail'&&u.t<P.t).length;h=G.jailP>0?`隊友正在救${q===P?'你':q.name}… ${Math.floor(G.jailP*100)}%`:n?`等隊友來救，前面還有 ${n} 個人`:'等隊友來救，下一個就是你'}else if(P.state==='caught')h='';else if(P.hide>=0)h=P.hideT>BREATH?`喘氣聲會引來鬼，按 ${k} 出去`:`按 ${k} 出去`;
  else if(a){if(a.k==='jail')h=P.working?`正在救${nextOut().name}… ${Math.floor(G.jailP*100)}%`:`按住 ${k} 救${nextOut().name}（一次一個人）`;else if(a.k==='lever')h=P.working?'撐住，等其他拉桿':`按住 ${k} 拉下拉桿`;else if(a.k==='coffin')h=P.working?`封棺中… ${Math.floor(a.o.p*100)}%`:`按住 ${k} 封住棺材`;else if(a.k==='crate')h=`按 ${k} 搬起供品`;else h=`按 ${k} 躲進櫃子`}
  else if(P.carry)h=`搬到祭壇，按 ${kh('drop')} 可以放下`;else if(P.pc)h='把碎片送到大門';else if(m&&m.k==='charm'&&P.item==='charm')h=`瞄準鬼，按 ${kh('use')} 丟出符咒`;setHint(specHint(h))}
function showEnd(){const w=G.win,R=runners();$('endT').textContent=w?'任務全部完成！':'全部被抓了';$('endT').style.color=w?'#5dff9a':'#ff5a70';$('endS').textContent=(w?'大家一起撐過去了。':`完成了 ${G.won} 個任務，還差 ${MISN-G.won} 個。`)+(G.diff?`（強度：${G.diff}）`:'');
  $('endStats').innerHTML=`<div><b style="color:#5dff9a">${G.won}</b>完成任務</div><div><b style="color:#ff8ca0">${G.lost}</b>失敗任務</div><div><b>${Math.floor(G.time/60)}:${String(Math.floor(G.time%60)).padStart(2,'0')}</b>用時</div>`;
  $('endTeam').style.gridTemplateColumns=`repeat(${clamp(Math.ceil(R.length/2),4,8)},1fr)`;$('endTeam').innerHTML=R.map(u=>`<div class="${u.state==='alive'?'o':'x'}${u.ai?'':' p'}">${uImg(u)}<b>${esc(u.name)}</b><br><small>救 ${u.saves}　貢獻 ${u.done}</small></div>`).join('');$('ban').classList.remove('on');
  $('log').innerHTML='';$('end').style.display='grid';for(const id of['ff','hint','spec','touch'])$(id).style.display='none';document.body.classList.remove('aim');
  endButtons()}
