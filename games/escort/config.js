/* ---------- 護送研究員的設定。只有人類方，殭屍全部由電腦控制 ---------- */
let N_HUMAN=8,HARD=1,ZN=1,KP=.5,BASE_HP=HUM.hp,SCI_HP=20,LOOT_X=1,EVAC_T=60;
const NTASK=0,N_BIG=0,N_GHOST=0,WAKE=2,SECS=5;      // NTASK、N_BIG 給地圖產生器用，這款的任務自己放；SECS 是路線分幾段
/* 房主可調的設定：[說明, 單位, 最小, 最大, 每次加減, 預設] */
const CF={total:['隊伍人數','人',2,8,1,8],hard:['難度','',0,2,1,1],zn:['殭屍數量','%',50,200,5,75],kp:['每段出現殭屍王的機率','%',0,100,25,50],
  hp:['隊員血量','滴',5,40,1,HUM.hp],shp:['研究員血量','滴',10,100,5,20],loot:['補給數量','%',50,200,25,100],evac:['等直升機要守','秒',30,150,15,60]};
function applyConf(c){N_HUMAN=c.total;HARD=c.hard;ZN=c.zn/100;KP=c.kp/100;BASE_HP=c.hp;SCI_HP=c.shp;LOOT_X=c.loot/100;EVAC_T=c.evac}
const HARDS=['簡單','普通','困難'];
/* 按鍵：[說明, 哪一組, KEYS 的名字] */
const ACT={up:['往上','m','up'],down:['往下','m','down'],left:['往左','m','left'],right:['往右','m','right'],map:['切換地圖範圍','m','map'],
  gear:['使用裝備','h','main'],task:['救人、開開關、幫忙','h','act'],sci:['叫研究員停下或前進','h','sense'],reload:['手槍換彈','h','howl'],swap:['跟地上的交換','h','item'],drop:['丟掉手上的','h','drop'],
  s1:['第 1 格','h','s1'],s2:['第 2 格','h','s2'],s3:['第 3 格','h','s3'],s4:['第 4 格','h','s4']};
const GAME={tl:{gear:'裝備',sci:'研究員'},
  mood:.7,alt:'使用裝備',
  solid:{skip:(e,b)=>!!(e.carry||b.carry)},      // 搬燃料桶的人可以穿過隊友，不會在窄門被擋住
  finale(){return G.win?{win:1,title:'撤離成功',sub:`研究員和 ${G.saved} 名隊員離開了`,c:'#5dff9a'}:{title:'護送失敗',sub:G.why==='sci'?'研究員死了':'隊伍全部倒下了',c:'#ff6a5e'}},
  finMe:()=>G.player.turned?G.win?'他們逃掉了':'你這邊贏了':'',
  near:P=>P.state==='alive'?G.zs.filter(z=>z.kt).map(z=>[z,9*T]):[],
  power:{h:{name:'隊伍',items:[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','走路速度',n=>`+${(n*1.5).toFixed(1)}%`],['hp','生命',n=>`+${n}`]]},
    g:{name:'殭屍',items:[['sp','移動速度',n=>`+${n*3}%`],['hp','生命',n=>`+${n*10}%`]]}},
  groups:()=>[{side:'h',title:'隊伍',ps:PL,note:`AI ${CONF.total-PL.length} 位`,empty:'',tag:p=>(GEAR[p.gear||GR[p.id]]||{name:'隨機裝備'}).name}],
  spec:[],
  keyCols:[['m','移動與地圖'],['h','武器和隊伍']],
  confCols:[['隊伍和難度',['total','hard','hp','shp']],['殭屍和補給',['zn','kp','loot','evac']]],
  confFmt:(k,v)=>k==='hard'?HARDS[v]:'',
  confSum:c=>`${c.total} 人護送研究員，難度${HARDS[c.hard]}。殭屍沒有總數上限，打完遠處還會再來`,
  minTotal:()=>Math.max(2,PL.length),
  recKeys:['total'],rec:c=>({zn:Math.max(50,([75,90,85][c.map]??85)-(c.total<=4?25:0))}),
  drawPick:M=>drawPick(M),
  save:()=>({gr:Object.fromEntries(PL.map(p=>[p.id,p.gear||'']))}),load:q=>{GR=q.gr||{}},
  seize:()=>({tgt:null,working:false}),release:u=>{u.tgt=null;u.working=false}
};
