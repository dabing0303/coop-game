/* ---------- 待機室：選裝備、選造型 ---------- */
let GR={},PTAB='h';      // GR：大家選的裝備（房主整理好傳過來），PTAB：右邊看哪一頁
let MYG=(()=>{try{const k=localStorage.getItem('es_gear');return GEAR[k]?k:''}catch(e){return''}})(),GSENT=null;
function fromGuest(id,m){const p=PL.find(q=>q.id===id);if(!p)return;
  if(m.t==='pick'){if(!m.cls||CLS[m.cls])p.cls=m.cls;p.ready=false;pushLobby()}else if(m.t==='gear'){p.gear=GEAR[m.k]?m.k:'';if(!m.init)p.ready=false;pushLobby()}else if(m.t==='ready'){p.ready=!!m.on;pushLobby()}else if(m.t==='king'){if(G&&G.running&&!G.remote)pickKing(G.humans.find(u=>u.pid===id),m.k)}else if(m.t==='in'&&G&&PHASE==='play')applyIn(id,m)}
function drawPick(M){if(GSENT===null){GSENT=MYG;setTimeout(()=>toHost({t:'gear',k:MYG,init:1}),0)}const c=CONF,q=GEAR[MYG],tabs=[['h','選裝備'],['l','選造型']],onTab=k=>{PTAB=k;renderMenu()};
  if(PTAB==='l')return drawPicker({tabs,tab:'l',onTab,cards:[RAND,...CLS_KEYS.map(k=>[k,CLS[k].name,`<img src="${unitPic(k,k===M.cls?'#4fc3f7':'#7d7690')}" alt="">`])],card:M.cls,onCard:k=>toHost({t:'pick',cls:k}),name:clsName(M),sub:'外型沒有能力差別',rows:[['說明','每個人能力都一樣，差別在帶的裝備和路上撿到的武器']]});
  drawPicker({tabs,tab:'h',onTab,cards:[RAND,...GEARS.map(k=>[k,GEAR[k].name,`<img src="${gearPic(k)}" alt="">`])],card:MYG,onCard:k=>{MYG=GSENT=k;try{localStorage.setItem('es_gear',k)}catch(e){}toHost({t:'gear',k});renderMenu()},
    name:q?q.name:'隨機',sub:q?`冷卻 ${q.cd} 秒，不限次數`:'開場才知道帶什麼',
    rows:[...(q?[['效果',q.desc],['用法',q.tip]]:[['效果','從 6 種裝備裡抽一種，盡量跟隊友不一樣']]),['開場',`一把手槍、一件裝備，血量 ${c.hp}。更好的槍在路上撿`],['目標',`一起護送研究員走完 ${SECS} 段路，每段都有任務。研究員死了就失敗`]]})}
