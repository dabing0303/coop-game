const HSPD=112,GSPD=158.5,HVIS=4.8,GVIS=9,G_HP=20,G_DOWN=5;
const SENSE_R=8,EYE_R=7,FLASH_R=5,FLASH_HALF=Math.PI/3,SPRAY_HALF=Math.PI*35/180,FLARE_R=10;
const ARROW_CD=4,ARROW_DMG=2,ARROW_RANGE=6,COUNTER_DMG=5,HEAL_TIME=3,HEAL_R=2.5;
const GCLS={
  wraith:{name:'怨靈',s:'怨',skill:'dash',spd:1,vis:0,dmg:0,drainMul:1.15,col:'242,238,252',desc:'均衡型。吸血成長快 15%，技能解鎖和變強都比較早'},
  shade:{name:'幽影',s:'影',skill:'lurk',spd:.95,vis:0,dmg:0,col:'160,140,205',desc:'刺客型。人類要很近才察覺得到（心跳、紅色警示範圍縮小）'},
  butcher:{name:'屠夫',s:'屠',skill:'hook',spd:.94,vis:-1,dmg:1,col:'245,205,205',desc:'力量型。攻擊 +1，但比較慢、視野比較小'},
  hexer:{name:'咒術師',s:'咒',skill:'wisp',spd:1,vis:.6,dmg:0,col:'205,245,215',desc:'咒術型。視野比較大，追魂靈開局就能用'},
  spider:{name:'絡新婦',s:'蛛',skill:'web',spd:.98,vis:0,dmg:0,col:'224,64,58',desc:'設陷型。走得稍慢，但開局就能結網，封住門口和任務點'}
};
const GCLS_KEYS=Object.keys(GCLS);
const SKG={dash:'衝刺',lurk:'潛伏',hook:'鎖鏈鉤',wisp:'追魂靈',web:'結網'};
const SKG_DESC={dash:'短距離爆發加速',lurk:'完全隱形並加速 3 秒',hook:'朝前方甩出鉤子，把命中的人拉到身邊',web:'在腳下放蛛網（最多 3 張）。踩到的人變慢 4 秒、位置曝光，那張網就消失',wisp:'放出自動追蹤最近人類的幽靈，命中讓人緩速且不能放技能'};
const HOOK_R=6,WEB={max:3,evo:5,slow:4,root:1,see:3,gap:1.6},WISP_R=10,WISP_SPD=150,WISP_LIFE=7,SILENCE_T=3.5;
const AIF=window.AIF||{sep:1,task:1,flee:1,gpat:1,pers:1};
const HPERS={
  diligent:{name:'勤奮',det:.9,flee:.8,crowd:8,zone:.15,avoid:4,rest:.4},
  timid:{name:'膽小',det:1.3,flee:1.5,crowd:10,zone:.2,avoid:14,rest:.6},
  explorer:{name:'探索',det:1,flee:1,crowd:12,zone:.55,avoid:6,rest:.5},
  bold:{name:'大膽',det:.75,flee:.7,crowd:6,zone:.1,avoid:2,rest:.3},
  loner:{name:'獨行',det:1.05,flee:1.1,crowd:20,zone:.35,avoid:8,rest:.45}
};
const GPERS={hunter:{name:'獵殺',hear:18,mem:7},ambush:{name:'伏擊',hear:16,mem:5},sweep:{name:'巡查',hear:12,mem:4}};
const SKN={boost:'疾跑',blink:'瞬移魔術',stealth:'隱身',leap:'後躍射擊',snare:'定格閃光',barrier:'路障',flare:'照明彈',charge:'衝撞',ward:'庇護結界',repel:'麻醉噴霧',double:'替身',cam:'監視器'};
const CARGO_FX={
  exorcise:{name:'驅邪儀式',desc:'兩隻鬼定身 4 秒，之後 25 秒全隊小地圖看得到鬼'},
  bless:{name:'祝福之光',desc:'全隊回滿血，倒地的人立刻站起來'},
  toolbox:{name:'萬用工具箱',desc:'本局剩下的任務，全隊修理速度 +25%'},
  inspire:{name:'靈感湧現',desc:'全隊技能冷卻立刻重置，每人經驗 +10'}};
const CARGO_N=['古董八音盒','祖傳肖像畫','封印人偶','銀燭台'],CARGO_C=['#ffd36b','#7fe0ff','#ff9ad5','#b6f06a'],CARGO_MIN=40,CARGO_SPD=.85;
/* ---------- 技能數值 ---------- */
const XP_T=[0,10,25,45,70,100],LV_MAX=6,DOWN_T=30,REV_T=5,REV_HP=.3,SAB_RATE=.25,SAB_HIT=.1,SAB_CD=3;
