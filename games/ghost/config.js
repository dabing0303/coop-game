/* ===== 平衡規範 =====
   固定不動：地圖生成、任務時間（一般 30 秒／大型 60 秒）與門檻 16、人類基礎血量與速度、鬼的傷害與吸血成長公式、等級成長、道具、難度加成。
   可調旋鈕（只動這些）：① GSPD 鬼基礎速度 → 全域勝率；② 各職業「技能冷卻」→ 個別職業強弱；③ 各鬼種「技能冷卻」→ 個別鬼種強弱。
   2026-12 全域平衡（150 場 AI 對打）：人類勝 49%，職業 35～50%，鬼種 47～60%。
   2026-12 強弱微調（180 場）：人類勝 52%，職業 37～54%，鬼種 43～52%。魔術師冷卻已拉到 33 秒，再拉效果有限。
   2026-12 破例調整：魔術師瞬移限 9～18 格（冷卻回 23 秒）、醫師噴霧射程 2.8／推退 3.5／暈 0.8（180 場：人類 52%，職業 35～46%，鬼種 44～51%）。 */
/* ---------- 任務設定：房主在待機室調整，預設值就是原本的規則 ---------- */
let NEED=13,NTASK=20,N_BIG=4,TASK_TIME=30,BIG_TIME=60,N_CARGO=2,N_EXIT=3,WIN_ESC=6,TIME_LIMIT=480,CARGO_AT=7;
/* 房主可調的設定：[說明, 單位, 最小, 最大, 每次加減, 預設] */
const CF={total:['總人數（含 2 隻鬼）','人',8,24,1,16],need:['開門需要完成','個',1,42,1,13],norm:['一般任務','個',0,30,1,20],big:['大型任務（完成算 2 個）','個',0,8,1,4],
  nt:['一般任務要做','秒',5,60,5,30],bt:['大型任務要做','秒',10,120,10,60],cargo:['搬運特殊任務','個',0,4,1,2],exits:['出口','個',1,5,1,3],win:['人類獲勝要逃出','人',1,22,1,6],time:['時限','分鐘',3,20,1,8]};
function applyConf(c){N_HUMAN=c.total-N_GHOST;NEED=c.need;NTASK=c.norm;N_BIG=c.big;TASK_TIME=c.nt;BIG_TIME=c.bt;N_CARGO=c.cargo;N_EXIT=c.exits;WIN_ESC=c.win;TIME_LIMIT=c.time*60;CARGO_AT=Math.ceil(c.need/2)}
let N_HUMAN=14;const N_GHOST=2,WAKE=3,GRACE=WAKE+3;
/* ---------- 操作按鍵：每個人各自設定，存在自己的瀏覽器 ---------- */
const ACT={up:['往上','m','up'],down:['往下','m','down'],left:['往左','m','left'],right:['往右','m','right'],map:['切換地圖範圍','m','map'],
  task:['做任務／救人／搬運','h','act'],skill:['職業技能','h','main'],item:['使用道具','h','item'],auto:['技能自動施放','h','auto'],
  gskill:['招牌技能','g','main'],sense:['感知','g','sense'],howl:['鬼嚎','g','howl']};

/* 建議值，用 AI 對打調到約五五波：[總人數, 開門任務, 逃出人數]，中間的人數取比例 */
const REC_T=[[8,4,2],[12,8,4],[16,13,6],[20,18,10],[24,23,13]];
/* 引擎會來問的事（每一項的意思寫在 README.md） */
const GAME={
  /* 比賽結束的終結鏡頭：大字、小字、顏色、是不是好結局 */
  finale:()=>{const T0=G.time>=TIME_LIMIT,n=G.escaped;return n>=WIN_ESC?{win:1,title:'逃脫成功',sub:`${n} 人活著逃出去了`,c:'#5dff9a'}:n?{mid:1,title:'人數不足',sub:`${T0?'時間到，':''}逃出 ${n} 人，還差 ${WIN_ESC-n} 人`,c:'#ffb347'}:{title:T0?'時間到':'無人生還',sub:T0?'黑暗吞噬了剩下的人':G.fall?`最後倒下的是 ${G.fall.n}`:'',c:'#ff3b55'}},
  /* 聲音：near 是隔牆也聽得到腳步的對手和距離（跟心跳聲同一個範圍），walk 是走路的聲音種類，hush 走路沒聲音 */
  near:P=>P.kind==='h'&&P.state==='alive'?G.ghosts.map(g=>[g,gSenseR(g)*T]):[],walk:u=>u.kind==='g'?{shroom:'hexer',mother:'wraith'}[u.cls]||u.cls:0,hush:u=>u.stealthT>0||u.fake,
  finMe:()=>escMe(WIN_ESC),
  alt:'放技能',
  get foeCls(){return GCLS},      // 選角色時，另一邊用的角色表
  claw:{prey:()=>bodies(),can:(g,h)=>h.state==='alive'&&h.inv<=0&&!phase(h)&&!inWard(h),reach:()=>12,hit:(g,h)=>gHit(g,h),miss:g=>smashCam(g),no:()=>G.time<GRACE},
  /* 強度項目：[代號, 名稱, 第 n 級的效果文字]；效果寫在規則裡用 pw(陣營,代號) 的地方 */
  power:{h:{name:'人類',items:[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','走路速度',n=>`+${(n*1.5).toFixed(1)}%`],['hp','生命',n=>`+${n}`],['task','做任務速度',n=>`+${n*3}%`],['cd','技能冷卻',n=>`快 ${n*4}%`]]},
    g:{name:'鬼',items:[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','移動速度',n=>`+${(n*1.5).toFixed(1)}%`],['vis','視野',n=>`+${(n*.2).toFixed(1)} 格`],['cd','技能冷卻',n=>`快 ${n*4}%`],['res','抗性',n=>`+${n*2}%`],['blood','開場已吸血',n=>`${n} 滴`]]}},
  keepSide:true,      // 斷線回來時照原本的陣營
  groups:()=>[['h','人類',CONF.total-N_GHOST],['g','鬼',N_GHOST]].map(([side,title,max])=>{const ps=PL.filter(p=>p.side===side);return{side,title,ps,note:`AI ${max-ps.length} 位`,empty:'目前全部由 AI 扮演',tag:clsName}}),
  spec:[['all','看全場','出局或逃脫後看得到整張地圖，也能看鬼'],['team','只看隊友','只能看還在場上的隊友，而且只看得到他的視野']],
  keyCols:[['m','移動與地圖'],['h','當人類'],['g','當鬼']],
  solid:{who:b=>b.kind==='g'||b.state==='alive',skip:(e,b)=>e.kind!==b.kind&&phase(e.kind==='h'?e:b),
    extra:(e,x,y)=>e.kind==='g'&&[[G.barriers,BAR_R],[G.wards,WARD_R]].some(([L,r])=>L.some(w=>{const dn=Math.hypot(x-w.x,y-w.y);return dn<r*T+e.r&&dn<Math.hypot(e.x-w.x,e.y-w.y)}))},
  confCols:[['任務',['need','norm','big','nt','bt']],['人數和勝負',['total','win','time','exits','cargo']]],
  minTotal:()=>PL.filter(p=>p.side==='h').length+N_GHOST,
  fixConf:o=>{o.win=Math.min(o.win,o.total-N_GHOST)},confMax:k=>k==='win'?CONF.total-N_GHOST:0,
  recKeys:['total'],rec:c=>({need:Math.round(along(REC_T,c.total,1)*(bigMap(c)?1.3:1)),norm:bigMap(c)?24:20,win:along(REC_T,c.total,2)}),
  drawPick:M=>drawPick(M),
  seize:()=>({working:false,reviving:null,rescueTg:null,resting:false,flee:0,chase:null,wk:null,wind:0})      // 斷線的人回來接手時要清掉的 AI 狀態
};
