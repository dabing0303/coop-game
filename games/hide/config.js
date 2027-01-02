/* ---------- 躲鬼任務的設定 ---------- */
let N_HUMAN=12,N_FOE=2,MISN=5,REST=12,LIMK=1,N_CLOSET=28,N_ITEM=9,RESCUE_T=4;
const NTASK=0,N_BIG=0,N_GHOST=0,WAKE=2,FOE_MAX=8;      // NTASK、N_BIG 是地圖產生器要用的，這款沒有一般任務
/* 房主可調的設定：[說明, 單位, 最小, 最大, 每次加減, 預設] */
const CF={total:['總人數','人',4,20,1,12],foes:['一開始的鬼','隻',1,5,1,2],mis:['要完成的任務','個',2,8,1,5],lim:['任務時間','%',50,200,10,80],rest:['任務之間休息','秒',5,30,1,12],
  closet:['櫃子','個',8,40,2,28],items:['地上的道具','個',0,20,1,9],resc:['救一個人要按住','秒',1,20,1,4]};
function applyConf(c){N_HUMAN=c.total;N_FOE=c.foes;MISN=c.mis;LIMK=c.lim/100;REST=c.rest;N_CLOSET=c.closet;N_ITEM=c.items;RESCUE_T=c.resc}
/* 按鍵：[說明, 哪一組, 預設鍵] */
const BEAT=8;      // 鬼幾格內聽得到心跳，真人和電腦一樣
const ACT={...MOVE_ACT,
  act:['互動（躲櫃子、任務、救人）','h','act'],use:['用道具','h','item'],drop:['放下搬的東西','h','drop']};
const GAME={
  /* 聲音：說明在厲鬼逃脫的 config.js */
  near:P=>free(P)?foes().filter(g=>g.stun<=0).map(g=>[g,BEAT*T]):[],walk:u=>u.kind==='g'?'wraith':0,
  /* 比賽結束的終結鏡頭：大字、小字、顏色、是不是好結局 */
  finale:()=>G.win?{win:1,title:'任務完成',sub:`${G.won} 個任務全部做完了`,c:'#5dff9a'}:{title:'全部被抓',sub:`完成 ${G.won} 個任務，還差 ${MISN-G.won} 個`,c:'#ff5a70',x:JAIL.x,y:JAIL.y},
  atk:'用道具',
  claw:{prey:()=>G.humans,can:(z,h)=>free(h)&&h.hide<0&&h.inv<=0,reach:()=>10,hit:(z,h)=>grab(h,z),no:z=>z.pauseT>0||z.openT>0||z.goneT>0},
  power:{h:{name:'人類',items:[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','走路速度',n=>`+${(n*1.5).toFixed(1)}%`],['task','互動速度',n=>`+${n*5}%`]]},
    g:{name:'鬼',items:[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','追人速度',n=>`+${(n*1.5).toFixed(1)}%`],['vis','視野',n=>`+${(n*.3).toFixed(1)} 格`]]}},
  groups:()=>[{side:'h',title:'同一隊',ps:PL,note:`AI ${CONF.total-PL.length} 位`,empty:'',tag:clsName},{side:'g',title:'鬼',ps:[],note:'全部由 AI 當',empty:`一開始 ${CONF.foes} 隻，任務越後面越多`}],
  spec:[],
  keyCols:[['m','移動與地圖'],['h','互動和道具']],
  solid:{who:b=>b.kind==='h'&&b.hide<0,skip:(e,b)=>e.kind==='g'||b.state!==e.state},      // 鬼會穿過人和其他鬼
  confCols:[['人數和任務',['total','foes','mis','lim','rest']],['地圖',['closet','items','resc']]],
  confSum:c=>`完成 ${c.mis} 個任務就贏；任務失敗會多 1 隻鬼，再換一個任務`,
  minTotal:()=>Math.max(4,PL.length),
  /* 2027-01-02 之前的建議值 */
  was:c=>({foes:c.total<8?1:c.total<15?2:3,lim:100}),
  recKeys:['total'],rec:c=>({foes:(c.total<8?1:c.total<15?2:3)+(bigMap(c)&&c.total>=8?1:0),lim:bigMap(c)?120:c.total<8||c.total>=15?100:80}),
  drawPick:M=>drawPick(M),
  seize:()=>({working:false,flee:false,job:null}),release:u=>{u.job=null}
};
