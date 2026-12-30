/* ---------- 待機室 ---------- */
function fromGuest(id,m){const p=PL.find(q=>q.id===id);if(!p)return;
  if(m.t==='pick'){if(!m.cls||CLS[m.cls]){p.cls=m.cls;p.ready=false}pushLobby()}else if(m.t==='ready'){p.ready=!!m.on;pushLobby()}else if(m.t==='in'&&G&&PHASE==='play')applyIn(id,m)}
function drawPick(M){const c=CONF;drawPicker({tabs:[['h','選外型']],tab:'h',onTab:()=>{},cards:[RAND,...CLS_KEYS.map(q=>[q,CLS[q].name,`<img src="${unitPic(q,q===M.cls?'#4fc3f7':'#7d7690')}" alt="">`])],card:M.cls,onCard:q=>toHost({t:'pick',side:'h',cls:q}),
  name:clsName(M),sub:'外型沒有能力差別',rows:[['目標',`大家同一隊，完成 ${c.mis} 個任務就贏。全部被抓就輸`],['躲藏','走到櫃子旁按 '+kn('act')+' 躲進去。鬼沒看到你進去就找不到你'],['被抓',`會關進牢房，隊友在牢房拉桿按住 ${c.resc} 秒救出一個人`],['失敗','任務失敗會多一隻鬼，再換一個任務']]})}
