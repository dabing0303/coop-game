/* ---------- 殭屍逃脫的設定 ---------- */
let NEED=14,NTASK=20,N_BIG=4,TASK_TIME=30,BIG_TIME=60,N_EXIT=3,WIN_ESC=5,TIME_LIMIT=480,N_KING=1,N_ZX=0,N_LOOT=22,CORPSE_T=20;
/* 房主可調的設定：[說明, 單位, 最小, 最大, 每次加減, 預設] */
const CF={total:['總人數','人',6,24,1,14],need:['開門需要完成','個',1,42,1,14],norm:['一般任務','個',0,30,1,20],big:['大型任務（完成算 2 個）','個',0,8,1,4],nt:['一般任務要做','秒',5,60,5,30],bt:['大型任務要做','秒',10,120,10,60],
  kings:['殭屍王','隻',1,3,1,1],zx:['一起變的一般殭屍','隻',0,6,1,0],loot:['地上的武器和物資','個',6,50,2,22],corpse:['殭屍倒下後幾秒復活','秒',5,60,5,20],exits:['出口','個',1,5,1,3],win:['人類獲勝要逃出','人',1,23,1,5],time:['時限','分鐘',3,20,1,8]};
function applyConf(c){N_HUMAN=c.total;NEED=c.need;NTASK=c.norm;N_BIG=c.big;TASK_TIME=c.nt;BIG_TIME=c.bt;N_KING=c.kings;N_ZX=c.zx;N_LOOT=c.loot;CORPSE_T=c.corpse;N_EXIT=c.exits;WIN_ESC=c.win;TIME_LIMIT=c.time*60}
let N_HUMAN=14;const N_GHOST=0,WAKE=3,GRACE=10;      // WAKE 幾秒後爬起來、GRACE 幾秒後揭曉殭屍王
/* 按鍵：[說明, 哪一組, 預設鍵] */
const ACT={up:['往上','m','up'],down:['往下','m','down'],left:['往左','m','left'],right:['往右','m','right'],map:['切換地圖範圍','m','map'],
  task:['做任務','h','act'],swap:['跟地上的交換','h','item'],drop:['丟掉手上的','h','drop'],s1:['第 1 格','h','s1'],s2:['第 2 格','h','s2'],s3:['第 3 格','h','s3'],s4:['第 4 格','h','s4'],
  lunge:['飛撲','g','main'],sense:['殭屍王技能','g','sense']};
/* 建議值，用 AI 對打調到約五五波：{幾隻王:[[總人數, 開門任務, 逃出人數, 物資]…]}，中間的人數取比例 */
const REC_T={1:[[6,5,2,14],[10,9,4,18],[14,14,5,22],[19,22,10,26],[24,27,13,28]],2:[[6,3,1,14],[10,7,2,18],[14,11,4,22],[19,17,7,26],[24,23,11,28]],3:[[6,2,1,14],[8,3,1,16],[14,7,3,22],[19,12,5,26],[24,18,8,28]]};
/* 引擎會來問的事（每一項的意思寫在 README.md） */
const GAME={
  /* 比賽結束的終結鏡頭：大字、小字、顏色、是不是好結局 */
  finale:()=>{const T0=G.time>=TIME_LIMIT,n=G.escaped;return n>=WIN_ESC?{win:1,title:'逃脫成功',sub:`${n} 人活著逃出去了`,c:'#5dff9a'}:n?{mid:1,title:'人數不足',sub:`${T0?'時間到，':''}逃出 ${n} 人，還差 ${WIN_ESC-n} 人`,c:'#ffb347'}:{title:T0?'時間到':'全員淪陷',sub:T0?'沒逃出去的人都出局了':G.fall?`最後倒下的是 ${G.fall.n}`:'',c:'#a4d65e'}},
  near:P=>P.kind==='h'&&P.state==='alive'?G.humans.filter(z=>z.kind==='z'&&z.state==='alive').map(z=>[z,7*T]):[],walk:u=>u.kind==='z'?u.king&&{brute:'giant',hook:'butcher',web:'spider'}[u.kt]||'zombie':0,hush:u=>u.stealthT>0,
  finMe:()=>escMe(WIN_ESC),
  alt:'飛撲（當殭屍時）',
  claw:{prey:()=>G.humans,can:(z,h)=>h.kind==='h'&&h.state==='alive'&&h.inv<=0,reach:z=>zReach(z),hit:(z,h,bump)=>hurtH(h,z,bump?Math.max(1,zDmg(z)-1):zDmg(z)),no:z=>z.qW>0||z.lungeT>0},
  /* 強度項目：[代號, 名稱, 第 n 級的效果文字]；效果寫在規則裡用 pw(陣營,代號) 的地方 */
  power:{h:{name:'人類',items:[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','走路速度',n=>`+${(n*1.5).toFixed(1)}%`],['hp','生命',n=>`+${n}`],['task','做任務速度',n=>`+${n*3}%`]]},
    g:{name:'殭屍',items:[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','移動速度',n=>`+${(n*1.5).toFixed(1)}%`],['hp','小殭屍生命',n=>`+${n}`],['vis','視野',n=>`+${(n*.2).toFixed(1)} 格`]]}},
  groups:()=>kingGroups(),
  spec:[['all','看全場','出局或逃脫後看得到整張地圖'],['team','只看隊友','只能看還在場上的隊友，而且只看得到他的視野']],
  keyCols:[['m','移動與地圖'],['h','當人類'],['g','當殭屍']],
  confCols:[['任務和勝負',['need','norm','big','nt','bt','win','time']],['人數、殭屍和物資',['total','kings','zx','corpse','loot','exits']]],
  fixConf:o=>{o.zx=Math.min(o.zx,o.total-o.kings-2);o.win=Math.min(o.win,o.total-o.kings-o.zx)},
  confMax:k=>k==='win'?CONF.total-CONF.kings-CONF.zx:0,
  minTotal:()=>PL.length,
  recKeys:['total','kings'],rec:c=>({need:Math.round(along(REC_T[c.kings],c.total,1)*(bigMap(c)?1.2:1)),norm:bigMap(c)?24:20,win:along(REC_T[c.kings],c.total,2),loot:along(REC_T[c.kings],c.total,3)+(bigMap(c)?8:0)}),
  drawPick:M=>drawPick(M),
  save:()=>({kg:KINGS}),load:q=>{KINGS=q.kg||[]},onLeft:id=>{KINGS=KINGS.filter(k=>k!==id)},
  seize:()=>({working:false,tgt:null,flee:false,lungeW:0}),release:u=>{u.tgt=null}
};
