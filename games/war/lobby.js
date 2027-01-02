/* ---------- 待機室 ---------- */
let VIPS=[];      // 房主指定的守護對象；自願的記在各玩家的 want
function fromGuest(id,m){const p=PL.find(q=>q.id===id);if(!p)return;
  if(m.t==='pick'){const s=m.side==='g'?'g':'h';if(s!==p.side){VIPS=VIPS.filter(k=>k!==id);p.want=false}p.side=s;if(!m.cls||CLS[m.cls])p.cls=m.cls;p.ready=false;pushLobby()}
  else if(m.t==='want'){p.want=!!m.on;if(!m.on)VIPS=VIPS.filter(k=>k!==id);pushLobby()}
  else if(m.t==='ready'){p.ready=!!m.on;pushLobby()}else if(m.t==='up'&&G&&PHASE==='play'){const u=G.humans.find(q=>q.pid===id&&!q.ai);if(u)pkTake(u,m.k)}else if(m.t==='in'&&G&&PHASE==='play')applyIn(id,m)}
function teamGroups(){const mk=(t,on,f)=>{const b=el('button',on?'on':'',t);b.onclick=f;return b},note=el('span');
  MODES.forEach((t,n)=>{const b=mk(t,CONF.mode===n,()=>setConf({...CONF,mode:n},'mode'));b.dataset.mode=n;b.disabled=!HOST;note.append(b)});
  /* 先贏幾回合：房主直接在這裡加減，跟「遊戲設定」是同一個值 */
  const rds=el('div','lrds'),stp=(s,n,off,l)=>{const b=mk(s,false,()=>{setConf({...CONF,rd:CONF.rd+n},'rd');const q=document.querySelector(`.lrds button[data-d="${n}"]`);if(q&&!q.disabled)q.focus()});b.dataset.d=n;b.disabled=off;b.setAttribute('aria-label',l);return b},rt=el('b','',CONF.rd>1?`先贏 ${CONF.rd} 回合`:'一回合定勝負');
  rds.append(el('span','','回合'),...HOST?[stp('−',-1,CONF.rd<=CF.rd[2],'減少回合'),rt,stp('+',1,CONF.rd>=CF.rd[3],'增加回合')]:[rt]);
  /* 強化亂鬥：開關，兩種玩法都能開 */
  const pks=el('div','lrds pkr'),pb=mk(CONF.pk?'開':'關',!!CONF.pk,()=>setConf({...CONF,pk:CONF.pk?0:1},'pk'));pb.disabled=!HOST;pb.dataset.pk=1;pb.setAttribute('aria-pressed',!!CONF.pk);pks.append(el('span','','強化亂鬥'),pb);const more=el('div');more.append(rds,pks);
  const set=(p,on)=>{if(p.id===ME&&!HOST)return toHost({t:'want',on});VIPS=VIPS.filter(k=>k!==p.id);if(on)VIPS=[...VIPS,p.id];else p.want=false;pushLobby()};
  const T1=s=>{const ps=PL.filter(p=>p.side===s),n=pool(s).length;return{side:s,title:TEAM[s].name,ps,note:`AI ${CONF.total/2-ps.length} 位`,empty:'全部由 AI 上場',tag:p=>CONF.mode&&pool(s).includes(p.id)?n>1?'守護候選':'守護對象':clsName(p),
    btn:p=>{if(!CONF.mode||!HOST&&p.id!==ME)return null;const on=pool(s).includes(p.id);return mk(on?'取消':p.id===ME?'當守護對象':'守護對象',on,()=>set(p,!on))},foot:CONF.mode?n?n>1?`${n} 人搶 1 個名額，開場用抽的`:'':'守護對象沒人選，開場全隊抽（含 AI）':''}};
  return[{side:'m',title:'玩法',ps:[],note,empty:CONF.mode?'打倒對方的守護對象就贏，其他人死掉會復活':'死掉就出局，打光對方就贏',more},T1('h'),T1('g')]}
function drawPick(M){const c=CONF,go=(side,cls)=>toHost({t:'pick',side,cls});drawPicker({tabs:[['h','加入藍隊'],['g','加入紅隊']],tab:M.side,onTab:s=>go(s,M.cls),cards:[RAND,...CLS_KEYS.map(q=>[q,CLS[q].name,`<img src="${unitPic(q,q===M.cls?TEAM[M.side].c:'#7d7690')}" alt="">`])],card:M.cls,onCard:q=>go(M.side,q),
  name:clsName(M),sub:`血量 ${c.hp}　外型沒有能力差別`,rows:[['開場',`兩隊各 ${c.total/2} 人，從地圖兩端出發，每人一把手槍，子彈無限${c.rd>1?'。每回合換新地圖':''}`],
    c.mode?['守護',`每隊有 1 個守護對象，血量 ${c.vhp} 倍，死了就輸。小地圖${c.vs?`每 ${c.vs} 秒顯示一次`:'一直看得到'}對方守護對象的位置`]:['殲滅',`死掉就出局。只剩 2 人的隊伍，位置每 10 秒會曝光一次。${c.fin?`${c.fin} 分鐘後是決戰時刻，所有人的位置會一直曝光`:''}`],
    c.mode?['復活',`其他人死掉 ${c.resp} 秒後在基地復活。${c.fin?`${c.fin} 分鐘後是決戰時刻，死掉就不再復活`:''}`]:['時間到',`${c.time} 分鐘後，活著的人比較多的隊贏`],...c.pk?[['強化',`每回合開打前有 ${PICK_T} 秒三選一，每個人各選各的，同一種最多拿兩次，能力留到整場結束${c.rd>1?'。輸的隊伍下一回合多一個選擇':''}`]]:[],['武器','走過去自動撿：步槍、霰彈槍、狙擊槍、防彈衣、急救包']]})}
