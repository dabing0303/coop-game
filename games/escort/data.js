/* ---------- 武器：數值在 engine/rules.js，每款遊戲都一樣；這裡只決定機率和打穿幾隻 ---------- */
const WPN=gunSet({pistol:{inf:1},rifle:{w:3,pierce:1},shotgun:{w:2.4,pierce:1},mg:{w:1.5,pierce:1},sniper:{w:1,pierce:6},armor:{w:1.4},med:{w:2},ammo:{w:3,name:'大彈匣',mul:2}});
/* ---------- 開場自選一件裝備：無限用，用完要等冷卻。fly 是用丟的、t 持續幾秒、R 範圍幾格 ---------- */
const GEAR={
  grenade:{name:'手榴彈',cd:13,fly:1,far:8,R:2.6,dmg:7,c:'#ffb347',desc:'往游標丟出去，落地後爆炸，炸傷 2.6 格內的殭屍並炸退。不會傷到隊友',tip:'等殭屍擠在門口再丟'},
  molotov:{name:'燃燒瓶',cd:17,fly:1,far:7.5,R:2,t:7,dmg:1,c:'#ff7a3a',desc:'往游標丟出去，燒出一片 2 格的火海 7 秒，走進去的殭屍一直扣血又變慢',tip:'丟在殭屍一定會經過的路上'},
  bandage:{name:'緊急繃帶',cd:18,R:2.5,heal:4,c:'#5dff9a',desc:'自己和身邊 2.5 格的隊友、研究員都回 4 滴血，倒地的人直接站起來',tip:'隊友倒地時衝過去用，比慢慢救快'},
  turret:{name:'自動砲塔',cd:32,t:15,R:6.5,c:'#7fe0ff',desc:'在腳下架一座砲塔，15 秒內自動打 6.5 格內的殭屍',tip:'守點之前先架好'},
  decoy:{name:'誘餌鬧鐘',cd:22,fly:1,far:9,t:6,R:9,dmg:4,c:'#ffe45a',desc:'往游標丟出去，把 9 格內的殭屍引過去 6 秒，最後爆炸',tip:'被包圍時丟遠一點，趁機離開'},
  wire:{name:'鐵絲網',cd:15,t:16,R:1.5,c:'#c8d0dc',desc:'在前方鋪一片鐵絲網 16 秒，踩到的殭屍很慢，還會一直扣血',tip:'鋪在門口，可以爭取很多時間'}};
const GEARS=Object.keys(GEAR);
/* ---------- 殭屍：hp 血量、sp 速度、dmg 咬一下幾滴、r 身體大小、k 畫多大 ---------- */
const ZT={
  w:{hp:2,sp:[55,80],dmg:1,r:9,k:1},
  r:{hp:2,sp:[116,129],dmg:1,r:8,k:.92},
  f:{hp:9,sp:[46,55],dmg:3,r:13,k:1.35},
  nest:{hp:1,sp:[0,0],dmg:0,r:18,k:1}};      // 巢穴：不會動，一直冒殭屍。血量看人數（NEST）
const ZKS=['w','r','f','brute','hook','toxic','hunter','nest'];      // 傳給朋友時用編號，順序不能改
/* 殭屍王：打得死，hp 是每位隊員分到的血量 */
const KT={
  brute:{name:'巨屍王',hp:75,sp:74,dmg:3,r:17,scale:1.9,cd:7,wind:.7,skin:'#7f8a62',eye:'#ffb02e',glow:'220,150,60',q:'震地',ic:'quake',act:'震身邊 3 格的人，扣 2 滴血並暈一下',trait:'血最多、咬最痛，但走得慢',warn:'他會震地，看到他舉手就退開 3 格'},
  hook:{name:'鉤王',hp:62,sp:82,dmg:2,r:15,scale:1.65,cd:5.5,wind:.5,skin:'#8d7466',eye:'#ff9a4a',glow:'255,140,80',q:'鎖鏈鉤',ic:'hook',act:'往游標甩出鉤子（7 格），把人拉到身邊並扣 1 滴血',trait:'把落單的人拉進殭屍堆',warn:'他會甩鉤子把人拉過去，別站在一直線上'},
  toxic:{name:'毒王',hp:56,sp:87,dmg:2,r:14,scale:1.55,cd:6.5,wind:.4,skin:'#8fbf3a',eye:'#f4ff5a',glow:'170,240,40',q:'毒菇',ic:'mush',act:'往游標種 4 朵毒菇，踩到會中毒，每秒扣 1 滴血',trait:'封住門口和任務點',warn:'小心地上的毒菇，急救包可以解毒'},
  hunter:{name:'獵王',hp:52,sp:99,dmg:2,r:14,scale:1.5,cd:4.5,wind:.55,skin:'#6f8f4a',eye:'#ff4632',glow:'150,220,70',q:'衝撞',ic:'dash',act:'往游標衝過去，撞到的人扣 3 滴血並彈開',trait:'最快，適合直接衝研究員',warn:'他停下來就是要往前衝，往旁邊閃'}};
const kOf=o=>KT[o.kt]||KT.hunter,KTS=Object.keys(KT);
/* 難度：n 殭屍數量、sp 速度、king 王的血量 */
const HX=[{n:.65,sp:.92,king:.7},{n:.94,sp:1,king:1},{n:1.24,sp:1.08,king:1.3}];
const ZMAX=110;      // 同時在場最多幾隻（再多朋友的網路和舊電腦會吃力）；總數沒有上限
/* ---------- 每一段的任務。obj 是要用的物件外型（engine/tasks.js 的 TOBJ）、sec 要做幾秒、n 幾個、hide 不畫物件 ---------- */
const MIS={
  hack:{name:'破解門鎖',obj:'破解密碼鎖',sec:42},
  parts:{name:'修好發電機',obj:'啟動發電機',sec:24,n:3},
  king:{name:'採集樣本',obj:'解讀石碑',sec:16},
  sw:{name:'打開兩個開關',obj:'重啟電箱',sec:28},
  cart:{name:'推電源車',obj:'重啟電箱'},
  nests:{name:'清除巢穴',obj:'解讀石碑',n:3,hide:1},
  fuel:{name:'搬燃料桶',obj:'啟動發電機',n:4},
  save:{name:'救倖存者',obj:'解讀石碑',n:2,hide:1},
  evac:{name:'撤離',obj:'調整收音機',sec:12}};
/* 重啟電箱：小型的開關箱 */
TOBJ.重啟電箱=m=>{box(m,5,2,22,28,'#6d737c','#4f555e',22);rc(m,'#23262a',8,8,16,16);rc(m,'#c23a3a',14,6,4,12);poly(m,[10,20,22,20,22,23,10,23],'#d8b05c');rc(m,'#ff5a3c',10,11,2.5,2.5);rc(m,'#7dffb4',20,11,2.5,2.5)};

const MTS=Object.keys(MIS),NEST={hp:18,every:1.15,see:15},CART={near:2.2,sp:[4,3.4],most:4,stop:4},CARRY=.6;
/* 每場從 8 種抽 4 種：找東西的最多 2 種，免得整場都在跑來跑去 */
const FIND=['parts','fuel','save'];
function rollMis(){const L=shuffle(MTS.filter(t=>t!=='evac')),o=[];let f=0;for(const t of L){if(o.length===4)break;if(FIND.includes(t)&&f++>=2)continue;o.push(t)}if(o[0]==='king'||o[0]==='nests'||o[0]==='save'){const i=o.findIndex(t=>!['king','nests','save'].includes(t));[o[0],o[i]]=[o[i],o[0]]}return o}
