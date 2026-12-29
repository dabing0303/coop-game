/* ---------- 殭屍逃脫的設定 ---------- */
let NEED=18,NTASK=20,N_BIG=4,TASK_TIME=30,BIG_TIME=60,N_EXIT=3,WIN_ESC=6,TIME_LIMIT=480,N_KING=1,N_ZX=0,N_LOOT=22,CORPSE_T=20;
/* 房主可調的設定：[說明, 單位, 最小, 最大, 每次加減, 預設] */
const CF={need:['開門需要完成','個',1,42,1,18],norm:['一般任務','個',0,30,1,20],big:['大型任務（完成算 2 個）','個',0,8,1,4],nt:['一般任務要做','秒',5,60,5,30],bt:['大型任務要做','秒',10,120,10,60],
  kings:['殭屍王','隻',1,3,1,1],zx:['一起變的一般殭屍','隻',0,6,1,0],loot:['地上的武器和物資','個',6,50,2,22],corpse:['殭屍倒下後幾秒復活','秒',5,60,5,20],exits:['出口','個',1,5,1,3],win:['人類獲勝要逃出','人',1,13,1,6],time:['時限','分鐘',3,20,1,8]};
function applyConf(c){NEED=c.need;NTASK=c.norm;N_BIG=c.big;TASK_TIME=c.nt;BIG_TIME=c.bt;N_KING=c.kings;N_ZX=c.zx;N_LOOT=c.loot;CORPSE_T=c.corpse;N_EXIT=c.exits;WIN_ESC=c.win;TIME_LIMIT=c.time*60}
const N_HUMAN=14,N_GHOST=0,WAKE=3,GRACE=10;      // WAKE 幾秒後爬起來、GRACE 幾秒後揭曉殭屍王
/* 按鍵：[說明, 哪一組, 預設鍵] */
const ACT={up:['往上','m','KeyW'],down:['往下','m','KeyS'],left:['往左','m','KeyA'],right:['往右','m','KeyD'],map:['切換地圖範圍','m','Tab'],
  task:['做任務','h','KeyE'],swap:['跟地上的交換','h','KeyF'],drop:['丟掉手上的','h','KeyG'],s1:['第 1 格','h','Digit1'],s2:['第 2 格','h','Digit2'],s3:['第 3 格','h','Digit3'],s4:['第 4 格','h','Digit4'],
  lunge:['飛撲','g','Space'],sense:['殭屍王技能','g','KeyQ']};
/* 每種殭屍王數量建議的 [開門任務, 逃出人數]；沒被改過才會跟著換 */
const KSET={1:[18,6],2:[12,4],3:[8,3]};
const zStr=d=>`速度 +${(d*1.5).toFixed(1)}%、生命 +${d}、視野 +${(d*.2).toFixed(1)} 格`,hStr=d=>`速度 +${(d*1.5).toFixed(1)}%、生命 +${d}、任務快 ${d*3}%`;
/* 引擎會來問的事（每一項的意思寫在 README.md） */
const GAME={
  mouseWalk:false,
  sides:[{k:'h',name:'人類',title:'人類強度',short:d=>d?hStr(d):'標準',full:d=>d?hStr(d):'標準'},{k:'g',name:'殭屍',title:'殭屍強度',short:d=>d?zStr(d):'標準',full:d=>d?zStr(d):'標準'}],
  groups:[['h','玩家',N_HUMAN]],
  spec:[['all','看全場','出局或逃脫後看得到整張地圖'],['team','只看同伴','只能看還在場上的同伴，而且只看得到他的視野']],
  keyCols:[['m','移動與地圖'],['h','當人類'],['g','當殭屍']],
  confCols:[['任務',['need','norm','big','nt','bt']],['殭屍、物資和勝負',['kings','zx','loot','corpse','exits','win','time']]],
  fixConf:o=>{o.win=Math.min(o.win,N_HUMAN-o.kings-o.zx)},
  confMax:k=>k==='win'?N_HUMAN-CONF.kings-CONF.zx:0,
  presetConf:(c,k)=>{const o=CONF,q=KSET[o.kings];if(k!=='kings'||!KSET[c.kings]||c.kings===o.kings||o.need!==q[0]||o.win!==q[1])return null;const[a,b]=KSET[c.kings];return{c:{...c,need:a,win:b},note:`配合 ${c.kings} 隻殭屍王，改成完成 ${a} 個開門、逃出 ${b} 人獲勝`}},
  tag:p=>pool().includes(p.id)?['kg',KINGS.includes(p.id)?'指定當王':'自願當王']:null,
  drawPick:M=>drawPick(M),
  save:()=>({kg:KINGS}),load:q=>{KINGS=q.kg||[]},onLeft:id=>{KINGS=KINGS.filter(k=>k!==id)},
  seize:()=>({working:false,tgt:null,flee:false,lungeW:0}),release:u=>{u.tgt=null}
};
