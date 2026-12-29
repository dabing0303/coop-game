const diffDesc=(k,d)=>!d?'標準':k==='g'?`速度 +${(d*1.5).toFixed(1)}%、視野 +${(d*.2).toFixed(1)} 格、冷卻快 ${d*4}%、抗性 +${d*2}%、開場已吸 ${d} 血`:`速度 +${(d*1.5).toFixed(1)}%、生命 +${d}、任務快 ${d*3}%、技能冷卻快 ${d*4}%`;
const diffShort=(k,d)=>!d?'標準':k==='g'?`速度、視野、冷卻、抗性提升，先吸 ${d} 血`:`速度、任務、冷卻提升，生命 +${d}`;
function fromGuest(id,m){const p=PL.find(q=>q.id===id);if(!p)return;
  if(m.t==='pick'){const D=m.side==='g'?GCLS:CLS;if(!D[m.cls]||m.side==='g'&&PL.filter(q=>q!==p&&q.side==='g').length>=N_GHOST)return pushLobby();p.side=m.side==='g'?'g':'h';p.cls=m.cls;p.ready=false;pushLobby()}
  else if(m.t==='ready'){p.ready=!!m.on;pushLobby()}
  else if(m.t==='in'&&G&&PHASE==='play')applyIn(id,m)}
const memo={h:'archer',g:'wraith'};
function choose(side,cls){memo[side]=cls;toHost({t:'pick',side,cls})}
/* 待機室右邊：選陣營、選角色、說明 */
function drawPick(M){const isH=M.side==='h',D=isH?CLS:GCLS,k=M.cls,c=D[k],gFull=PL.filter(p=>p!==M&&p.side==='g').length>=N_GHOST;
  const [trait,act]=isH?c.desc.split('。'+SKN[c.skill]+'：'):[c.desc,SKG_DESC[c.skill]],spd=c.spd>1?'快':c.spd<1?'稍慢':'普通';
  drawPicker({tabs:[['h','當人類'],['g',gFull?'當鬼（已滿）':'當鬼',gFull&&'鬼已經滿了']],tab:M.side,onTab:s=>choose(s,memo[s]),
    cards:Object.keys(D).map(q=>[q,D[q].name,isH?manImg(q,q===k?'#4fc3f7':'#7d7690'):gIconSvg(q,'currentColor','78%')]),card:k,onCard:q=>choose(M.side,q),
    name:c.name,sub:isH?`血量 ${c.hp}　速度${spd}`:`攻擊 ${6+c.dmg}　速度${spd}　視野 ${(GVIS+c.vis).toFixed(1)} 格`,
    rows:[['特性',trait],['技能',(isH?SKN:SKG)[c.skill],act],...(isH?[]:[['進化','吸 45 血後',GEVO[k]]])]})}
