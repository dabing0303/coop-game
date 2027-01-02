/* ========== 訂死的數值：所有遊戲共用，不拿來調平衡 ==========
   平衡規範寫在 README「平衡規範」。改到訂死的數值，test/locked.py 會報錯 */
const HUM={hp:10,sp:112,run:5.6,war:7.5};      // 人類的血量和走路速度，每款遊戲都一樣（厲鬼逃脫的職業以這個為中心有高有低）。視野：run 逃跑的三款、war 拿槍主動打的兩款
/* 槍和物品：同一把在每款遊戲都一樣。dmg 一發扣幾滴、pel 一次幾顆、cd 射擊間隔、range 幾格、ammo 一匣幾發、box 彈藥盒補幾發、max 最多帶幾發、rl 換彈秒數（有寫的才要換彈，一匣就是 ammo 發；霰彈槍、狙擊槍每槍之間本來就要等，不用換彈）
   遊戲自己只決定 w（撿到的機率，0 或不寫就不會出現）、inf（子彈無限）、pierce（打穿幾隻，只有殭屍很多的玩法用） */
const GUNS={
  pistol:{name:'手槍',dmg:2,cd:.34,range:9,ammo:12,box:12,max:72,rl:1.5,knock:5,noise:12,spread:.035,c:'#9fc4e8'},
  shotgun:{name:'霰彈槍',dmg:1,pel:6,cd:.95,range:5.5,ammo:6,box:6,max:36,knock:9,noise:15,spread:.2,c:'#ffb36b'},
  rifle:{name:'步槍',dmg:1,cd:.13,range:11,ammo:30,box:30,max:180,rl:1.8,knock:3,noise:14,spread:.055,auto:1,c:'#b6e08a'},
  mg:{name:'機槍',dmg:1,cd:.08,range:10,ammo:60,box:60,max:360,rl:2.6,knock:3,noise:14,spread:.09,auto:1,slow:.8,c:'#ff8a7a'},
  sniper:{name:'狙擊槍',dmg:6,cd:1.5,range:14,ammo:5,box:5,max:30,knock:14,noise:18,spread:.006,scope:3,slow:.85,c:'#c9a0ff'},
  armor:{name:'防彈衣',arm:5,c:'#7fb8ff'},
  med:{name:'急救包',heal:5,use:1.2,c:'#5dff9a'},
  ammo:{name:'彈藥盒',c:'#ffe08c'}};
/* 這款遊戲要用哪些：gunSet({pistol:{inf:1},rifle:{w:3}}) */
const gunSet=o=>Object.fromEntries(Object.entries(o).map(([k,q])=>[k,{...GUNS[k],...q}]));
/* 每款都有的按鍵：移動、切換地圖。放在各遊戲 ACT 的最前面 */
const MOVE_ACT={up:['往上','m','up'],down:['往下','m','down'],left:['往左','m','left'],right:['往右','m','right'],map:['切換地圖範圍','m','map']};
