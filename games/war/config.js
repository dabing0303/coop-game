/* ---------- 紅藍對戰的設定。side：'h' 藍隊、'g' 紅隊 ---------- */
let N_HUMAN=16,MODE=0,TIME_LIMIT=480,N_LOOT=30,RESP=8,BASE_HP=10,VIP_X=2,VSHOW=0,ROUNDS=2,FINAL=180;
const NTASK=0,N_BIG=0,N_GHOST=12,WAKE=2;      // NTASK、N_BIG 給地圖產生器，這款沒有任務；N_GHOST 是紅隊最多幾個真人
/* 房主可調的設定：[說明, 單位, 最小, 最大, 每次加減, 預設] */
const CF={mode:['玩法','',0,1,1,0],pk:['強化亂鬥','',0,1,1,0],rd:['先贏幾回合','回合',1,5,1,2],total:['總人數（兩隊平分）','人',4,24,2,16],time:['每回合時限','分鐘',3,20,1,8],hp:['血量','滴',4,30,1,HUM.hp],
  loot:['地上的武器和物資','個',10,60,2,30],resp:['死掉後幾秒復活','秒',3,30,1,8],fin:['幾分鐘後決戰','分鐘',0,10,1,3],vhp:['守護對象血量','倍',1,5,1,2],vs:['守護對象位置','',0,60,5,0]};
function applyConf(c){MODE=c.mode;N_HUMAN=c.total;TIME_LIMIT=c.time*60;BASE_HP=c.hp;N_LOOT=c.loot;RESP=c.resp;VIP_X=c.vhp;VSHOW=c.vs;ROUNDS=c.rd;FINAL=c.fin*60}
/* 按鍵：[說明, 哪一組, 預設鍵] */
const ACT={...MOVE_ACT,
  reload:['換彈','h','howl'],info:['看雙方戰況（按住）','h','sense'],pick:['撿東西、交換','h','act'],drop:['丟掉手上的','h','drop'],s1:['第 1 格','h','s1'],s2:['第 2 格','h','s2'],s3:['第 3 格','h','s3'],s4:['第 4 格','h','s4']};
const TEAM={h:{name:'藍隊',c:'#3f86e0',l:'#8fc4ff'},g:{name:'紅隊',c:'#d8443e',l:'#ff9a90'}},MODES=['殲滅','守護'],other=s=>s==='h'?'g':'h';
const PWI=[['ai','AI 反應',n=>`快 ${aiQuick(n)}%`],['sp','走路速度',n=>`+${(n*1.5).toFixed(1)}%`],['hp','生命',n=>`+${n}`],['vis','視野',n=>`+${(n*.2).toFixed(1)} 格`]];
const GAME={
  mood:.35,      // 環境音的恐怖程度：這款是對戰，只留風聲和一點低鳴
  /* 比賽結束的終結鏡頭：大字、小字、顏色、是不是好結局 */
  finale(){const w=G.win,t=TEAM[w];return w==='d'?{title:'平手',sub:ROUNDS>1?'兩隊贏的回合一樣多':'兩隊同時倒下',c:'#ffd98a'}:{title:G.byTime?t.name+'獲勝':MODE?'守護失敗':'全隊殲滅',sub:(ROUNDS>1?`藍 ${G.rd.h}：${G.rd.g} 紅　`:'')+(G.byTime?'時間到':MODE?`${TEAM[other(w)].name}的守護對象倒下了，${t.name}獲勝`:`${t.name}獲勝`),c:t.l}},
  keepSide:true,
  power:{h:{name:'藍隊',items:PWI},g:{name:'紅隊',items:PWI}},
  groups:()=>teamGroups(),
  spec:[['all','看全場','出局後看得到整張地圖'],['team','只看隊友','只能看還活著的隊友，而且只看得到他的視野']],
  keyCols:[['m','移動與地圖'],['h','武器和物品']],
  confCols:[['玩法和時間',['mode','pk','rd','total','time','fin','hp']],['物資和守護玩法',['loot','resp','vhp','vs']]],
  confFmt:(k,v)=>k==='mode'?MODES[v]:k==='pk'?v?'開':'關':k==='fin'?v?'':'關':k==='vs'?v?`每 ${v} 秒`:'一直顯示':'',
  confSum:c=>c.mode?`守護：打倒對方的守護對象就贏，其他人死掉會復活${c.fin?`，${c.fin} 分鐘後就不再復活`:''}`:`殲滅：死掉就出局，打光對方就贏${c.fin?`，${c.fin} 分鐘後所有人位置曝光`:''}`,
  minTotal:()=>Math.max(4,2*Math.max(...['h','g'].map(s=>PL.filter(p=>p.side===s).length))),
  recKeys:['total','mode','pk'],rec:c=>({rd:c.mode?c.pk?2:1:c.pk?3:2,loot:Math.round((c.total*1.5+6)*(bigMap(c)?1.5:1)/2)*2,time:bigMap(c)?10:8}),
  drawPick:M=>drawPick(M),magCap:(u,k)=>magOf(u,k),haste:u=>hasteOf(u),
  save:()=>({vg:VIPS}),load:q=>{VIPS=q.vg||[]},onLeft:id=>{VIPS=VIPS.filter(k=>k!==id)},
  seize:()=>({tgt:null,flee:false}),release:u=>{u.tgt=null;u.role=u.vip?'vip':'atk'}
};
