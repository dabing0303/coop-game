/* ---------- 待機室 ---------- */
let KINGS=[];      // 房主指定的人；自願的記在各玩家的 want
function fromGuest(id,m){const p=PL.find(q=>q.id===id);if(!p)return;
  if(m.t==='pick'){if(CLS[m.cls]){p.cls=m.cls;p.ready=false}pushLobby()}else if(m.t==='want'){p.want=!!m.on;pushLobby()}else if(m.t==='ready'){p.ready=!!m.on;pushLobby()}else if(m.t==='in'&&G&&PHASE==='play')applyIn(id,m)}
/* 待機室右邊：選殭屍王、選外型、說明 */
function drawPick(M){const PO=pool();
  /* 房主可以指定任何人；朋友只能按自己的名字表示自願 */
  const nk=CONF.kings,kh3=el('h3','','殭屍王'),seg=el('span','kseg');for(let n=1;n<=CF.kings[3];n++){const b=el('button',nk===n?'on':'',n+' 隻');b.disabled=!HOST;b.onclick=()=>setConf({...CONF,kings:n},'kings');seg.append(b)}
  kh3.append(seg,el('small','',!PO.length?'沒人選，開場隨機抽':PO.length>nk?`${PO.length} 個候選人搶 ${nk} 個名額，開場用抽的`:PO.length<nk?PO.includes('ai')?'不夠的由 AI 補':`還差 ${nk-PO.length} 隻，從其他人隨機抽`:'人選已滿'));
  const chip=(id,name)=>{const asg=KINGS.includes(id),on=PO.includes(id),mine=id===ME,b=el('button',on?'on':'',mine&&!HOST&&!on?'我要當殭屍王':name);b.dataset.v=id;b.setAttribute('aria-pressed',on);b.disabled=!HOST&&(!mine||asg);
    b.onclick=()=>{if(!HOST)return toHost({t:'want',on:!M.want});if(on){KINGS=KINGS.filter(k=>k!==id);const p=PL.find(q=>q.id===id);if(p)p.want=false}else KINGS=[...KINGS,id];pushLobby()};return b};
  $('kingBox').replaceChildren(kh3,chip('ai','AI'),...PL.map(p=>chip(p.id,p.name)));
  const pk=$('picks');pk.className='lpicks h';pk.innerHTML=CLS_KEYS.map(q=>`<button class="pk2${M.cls===q?' on':''}" data-k="${q}" aria-pressed="${M.cls===q}"><i><img src="${unitPic(q,q===M.cls?'#4fc3f7':'#7d7690',false,false)}" alt=""></i>${CLS[q].name}</button>`).join('');
  pk.querySelectorAll('.pk2').forEach(b=>b.addEventListener('click',()=>toHost({t:'pick',side:'h',cls:b.dataset.k})));
  const row=(a,b)=>{const r=el('div','drow2');r.append(el('span','dl2',a),el('span','',b));return r},c=`${N_HUMAN} 個人裡面，有 ${CONF.kings} 個會變成殭屍王`;
  $('detail').replaceChildren(el('div','dhead',c),row('開場',`所有人都是人類，隨機散在地圖各處。${GRACE} 秒後殭屍王當場變身${CONF.zx?`，另外 ${CONF.zx} 個 AI 一起變成殭屍`:''}`),row('人類',`速度慢、視野小。搜房間找武器，完成 ${CONF.need} 個任務開門，${CONF.win} 人逃出去就贏`),row('殭屍','速度快、視野大。被咬死的人類 3 秒後變成殭屍，換邊繼續玩'),row('殭屍王',`打不死，被打會變慢。殭屍倒下後 ${CONF.corpse} 秒內，殭屍王靠近就能復活`));}
