/* ---------- 待機室 ---------- */
let KINGS=[];      // 房主指定的人；自願的記在各玩家的 want
/* 我當殭屍王時要用哪一種，記在自己的瀏覽器；空的代表隨機。只有房主知道大家選什麼 */
let MYKT=(()=>{try{const k=localStorage.getItem('zm_king');return KT[k]?k:''}catch(e){return''}})(),KTSENT=null;
function fromGuest(id,m){const p=PL.find(q=>q.id===id);if(!p)return;
  if(m.t==='pick'){if(CLS[m.cls]){p.cls=m.cls;p.ready=false}pushLobby()}else if(m.t==='want'){p.want=!!m.on;p.ready=false;pushLobby()}else if(m.t==='kt'){p.kt=KT[m.k]?m.k:''}else if(m.t==='ready'){p.ready=!!m.on;pushLobby()}else if(m.t==='in'&&G&&PHASE==='play')applyIn(id,m)}
/* 左邊名單：想當殭屍王的人放在下面那一組。房主可以指定別人、改隻數、讓 AI 當 */
function kingGroups(){const po=pool(),nk=CONF.kings,A=PL.filter(p=>!po.includes(p.id)),B=PL.filter(p=>po.includes(p.id)),mk=(t,on,f)=>{const b=el('button',on?'on':'',t);b.onclick=f;return b};
  const set=(id,on)=>{KINGS=KINGS.filter(k=>k!==id);const p=PL.find(q=>q.id===id);if(on)KINGS=[...KINGS,id];else if(p)p.want=false;pushLobby()};
  const note=el('span');for(let n=1;n<=CF.kings[3];n++){const b=mk(n,nk===n,()=>setConf({...CONF,kings:n},'kings'));b.dataset.n=n;b.disabled=!HOST;b.setAttribute('aria-label',n+' 隻殭屍王');note.append(b)}note.append(el('small','','隻'));
  const n=po.length,tip=n>nk?`${n} 人搶 ${nk} 個名額，開場用抽的`:n<nk?po.includes('ai')?'不夠的由 AI 補':n?`還差 ${nk-n} 隻，開場從所有人抽（含 AI）`:'還沒有人選，開場從所有人抽（含 AI）':'';
  if(HOST&&!po.includes('ai')){const b=mk('加 AI',false,()=>set('ai',true));b.dataset.ai=1;note.prepend(b)}
  return[{side:'h',title:'人類',ps:A,note:`AI ${CONF.total-PL.length} 位`,empty:'大家都想當殭屍王',tag:p=>CLS[p.cls].name,btn:p=>!HOST||p.id===ME?null:mk('設為王',false,()=>set(p.id,true))},
    {side:'g',title:'殭屍王',ps:B,note,empty:tip,extra:po.includes('ai')?[{id:'ai',name:'AI',ping:-1}]:[],tag:p=>p.id==='ai'?'':KINGS.includes(p.id)?'房主指定':'自願',btn:p=>!HOST||p.id===ME?null:mk('取消',false,()=>set(p.id,false)),foot:tip}]}
/* 待機室右邊：選陣營、選角色、說明 */
function drawPick(M){if(KTSENT!==MYKT){KTSENT=MYKT;toHost({t:'kt',k:MYKT})}
  const z=pool().includes(ME),asg=!HOST&&KINGS.includes(ME),c=KT[MYKT],start=['開場',`所有人都是人類，散在地圖各處，${GRACE} 秒後殭屍王變身`+(CONF.zx?`，另外 ${CONF.zx} 個 AI 一起變成殭屍`:'')];
  const tabs=[['h','當人類',asg&&'房主指定你當殭屍王'],['g','想當殭屍王']],onTab=s=>{if(s==='h')KINGS=HOST?KINGS.filter(k=>k!==ME):KINGS;toHost({t:'want',on:s==='g'})};
  if(!z)return drawPicker({tabs,tab:'h',onTab,cards:CLS_KEYS.map(q=>[q,CLS[q].name,`<img src="${unitPic(q,q===M.cls?'#4fc3f7':'#7d7690',false,false)}" alt="">`]),card:M.cls,onCard:q=>toHost({t:'pick',side:'h',cls:q}),
    name:CLS[M.cls].name,sub:`血量 ${H_HP}　速度慢　視野 ${HV} 格`,rows:[['特性','沒有職業技能，外型只是造型，靠撿到的武器活下去'],['目標',`完成 ${CONF.need} 個任務開門，${CONF.win} 人逃出去就贏`],start,['被咬死',`3 秒後變成殭屍，換邊繼續玩。殭屍倒下 ${CONF.corpse} 秒後會自己爬起來`]]});
  drawPicker({tabs,tab:'g',onTab,cards:[['','隨機','<b>?</b>'],...KTS.map(k=>[k,KT[k].name,`<img src="${unitPic('sword','#4a4458',true,true,k)}" alt="">`])],card:MYKT,onCard:k=>{MYKT=k;try{localStorage.setItem('zm_king',k)}catch(e){}renderMenu()},
    name:c?c.name:'隨機',sub:c?`咬 ${c.bite} 滴血　速度${c.sp<130?'稍慢':c.sp>141?'很快':'快'}　打不死`:'打不死',
    rows:c?[['特性',c.trait],['技能',c.q,c.act],['弱點',c.weak]]:[['特性','變身的時候才知道是哪一種，每一種都有自己的技能和弱點'],['共通','打不死，被打會變慢，被打太多下會暈。走到屍體旁邊能馬上復活手下'],start]})}
