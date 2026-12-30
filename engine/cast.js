const CLS={
  archer:{name:'攝影師',s:'攝',hp:12,skill:'snare',desc:'看到鬼時自動朝鬼打閃光燈，前方扇形 5 格內的鬼變慢（冷卻 5 秒）。定格閃光：朝前方打出強光，扇形範圍內的鬼全部定住'},
  sword:{name:'保全',s:'保',hp:13,spd:.96,skill:'charge',desc:'身強體壯、裝備重所以腳步稍慢。衝撞：無敵高速衝刺、可穿過鬼，撞到鬼會把它撞暈'},
  priest:{name:'醫師',s:'醫',hp:12,skill:'repel',desc:'待在醫師身邊 3 秒回 1 血（自己也算）。麻醉噴霧：朝前方噴出麻醉劑，噴到的鬼被噴退並短暫麻痺'},
  mage:{name:'魔術師',s:'魔',hp:7,skill:'blink',desc:'身子單薄、血較少。瞬移魔術：傳送到 9～18 格外、遠離鬼的隨機位置'},
  engineer:{name:'木匠',s:'木',hp:10,skill:'barrier',desc:'手腳俐落，做任務快 50%。路障：在身後立起路障，鬼過不去'},
  scout:{name:'探險家',s:'探',hp:13,spd:1.04,skill:'flare',desc:'眼力好、腳程快，視野 +2 格。照明彈：照亮周圍 10 格的大範圍，讓隊友看到其中的鬼，自己也加速 30%'},
  thief:{name:'小偷',s:'偷',hp:10,spd:1.03,skill:'stealth',desc:'身手靈活，移動比較快；被打時丟煙霧彈讓鬼致盲。隱身：鬼看不見你，做任務也沒有聲響'},
  stunt:{name:'替身演員',s:'替',hp:11,skill:'double',desc:'耐摔，倒地後多撐 10 秒，還能慢慢爬去找隊友。替身：放出一模一樣的假人往前直跑 3 秒，鬼打到會撲空、停頓一下'},
  monitor:{name:'工程師',s:'程',hp:10,skill:'cam',desc:'隨時看得到每台監視器的即時畫面，多遠都行。監視器：裝在腳下，最多 3 台。拍到鬼時，全隊的小地圖都看得到他；鬼可以把它打壞'}
};
const CLS_KEYS=Object.keys(CLS);
const NAMES=['你','阿華','小美','志強','佳佳','阿豪','小雯','大雄','靜香','阿明','小玲','阿傑','曉晴','阿德','小傑','雅婷','建宏','怡君','俊傑','淑芬','阿偉','小琪','文雄','佩佩','阿龍'];
const COLORS=['#4fc3f7','#81c784','#f06292','#ffb74d','#ba68c8','#4db6ac','#fff176','#e57373','#9575cd','#aed581','#ff8a65','#4dd0e1','#f48fb1','#dce775','#7986cb','#26a69a','#ffcc80','#ef9a9a','#b39ddb','#80deea','#c5e1a5','#ffab91','#90caf9','#ce93d8','#fff59d'];
/* ---------- 人物：小小的直立身形，職業看帽子和手上的東西，身體顏色分辨是誰 ---------- */
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>clamp(Math.round(v*k),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
function body(m,o){const{cls,color,fx,fy,ph}=o,OL='#130c14',up=fy<-.55,sd=fx<0?-1:1,side=Math.abs(fx)>.6,hx=fx*1.2,st=Math.sin(ph)*2.6;
  const pack=()=>{if(cls==='scout'){poly(m,[-6-hx*2,-4,6-hx*2,-4,7-hx*2,6,-7-hx*2,6],'#7b5a34',OL,1);rc(m,'#a98048',-4-hx*2,0,8,2)}if(cls==='thief'){poly(m,[-sd*4,-5,-sd*11,-3,-sd*13,3,-sd*10,8,-sd*4,6],'#8d7448',OL,1);poly(m,[-sd*4,-5,-sd*7,-6,-sd*6,-3],'#5a4726')}
    if(cls==='mage')poly(m,[-7,-4,7,-4,10,9,4,8,0,10,-4,8,-10,9],'#2a2036',OL,1)};
  const K=o.look||{},hand=()=>{if(K.hand)return K.hand(m,o);const x=fx*9+sd*1.500,y=2+fy*4;m.save();m.translate(x,y);if(cls==='archer'){poly(m,[-4,-3,4,-3,4,3,-4,3],'#23242c',OL,1);if(!up)poly(m,[-2,-2,2,-2,2,2,-2,2],'#8fd0e8');rc(m,'#e8e0c8',1.500,-4.500,2,1.500)}
    else if(cls==='engineer'){m.rotate(sd*.5);rc(m,OL,-1.6,-5,3.4,10);rc(m,'#9a6a3c',-.8,-4,1.8,8.4);poly(m,[-4,-7,3.5,-7,4.5,-5.5,3.5,-3.6,-4,-3.6],'#9aa0aa',OL,1)}
    else if(cls==='monitor'){poly(m,[-5,-3.8,5,-3.8,5,3.8,-5,3.8],'#20242e',OL,1);if(!up){rc(m,'#4fc3e8',-3.8,-2.6,7.6,5.2);rc(m,'#bff0ff',-3,-1.8,2.6,1.4);rc(m,'#1d6c8a',.4,-1.8,2.6,1.4);rc(m,'#ff5a4a',-3,.6,1.6,1.4)}}
    else{m.rotate(Math.atan2(fy,fx));poly(m,[-3,-1.600,2,-1.600,4,-2.600,4,2.600,2,1.600,-3,1.600],cls==='sword'?'#1d1d24':'#55585f',OL,.8);rc(m,'#ffe9a8',4,-2.200,1.600,4.400)}m.restore()};
  if(!up)pack();else hand();
  rc(m,OL,-6,6+Math.min(0,st),5,5);rc(m,OL,1,6+Math.min(0,-st),5,5);rc(m,'#3a2c30',-5,6+Math.min(0,st),3.500,4);rc(m,'#3a2c30',1.500,6+Math.min(0,-st),3.500,4);
  poly(m,[-6,-4,6,-4,8,1,7,8,-7,8,-8,1],color,OL,1.400);poly(m,[-6,5,7,5,7,8,-7,8],shade(color,.68));
  if(cls==='priest'){poly(m,[-6,-4,-2,-4,-2,8,-7,8,-8,1],'#f0eee8');poly(m,[6,-4,2,-4,2,8,7,8,8,1],'#f0eee8');if(!up){rc(m,'#d8343f',3.500,0,3,1.200);rc(m,'#d8343f',4.400,-.9,1.200,3)}}
  if(cls==='sword'){rc(m,'#1f2636',-7,3,14,2.200);if(!up)poly(m,[2,-2,5,-2,5,0,3.500,1.500,2,0],'#e8c860')}
  if(cls==='engineer'){rc(m,'#f09a30',-5,-4,2,9);rc(m,'#f09a30',3,-4,2,9);rc(m,'#f4ead0',-7,2,14,1.500)}
  if(cls==='monitor'){rc(m,'#2a3350',-7,3,14,2.2);rc(m,'#e8eef4',-5.5,-3.5,1.8,6);rc(m,'#e8eef4',3.7,-3.5,1.8,6);if(!up)rc(m,'#7fe0ff',-1.2,3.2,2.4,1.8)}
  if(cls==='archer'){m.strokeStyle='#2b2026';m.lineWidth=1.400;m.beginPath();m.moveTo(-5,-4);m.lineTo(5,6);m.stroke()}
  if(cls==='mage'&&!up){poly(m,[-3,-4,3,-4,0,3],'#f4f0ea');poly(m,[-2.500,-3.500,0,-2.500,2.500,-3.500,2.500,-.8,0,-1.800,-2.500,-.8],'#c22a3a')}
  if(cls==='thief')for(const y of[-1.500,2])rc(m,'rgba(20,14,22,.6)',-7,y,14,1.500);
  if(cls==='stunt'){if(up){poly(m,[-6,-4,6,-4,8,1,7,8,-7,8,-8,1],'#3a2f3c',OL,1.2);poly(m,[0,-2.5,1.3,.6,4,.8,1.8,2.6,2.6,5.4,0,3.8,-2.6,5.4,-1.8,2.6,-4,.8,-1.3,.6],'#ffd35c')}else for(const q of[-1,1])poly(m,[q*6,-4,q*2.5,-4,q*1.5,8,q*7,8,q*8,1],'#3a2f3c',OL,1)}
  if(K.rags)K.rags(m,o);const x=hx,y=-10;poly(m,[x-4,y-6.500,x+4,y-6.500,x+7,y-2.500,x+7,y+2.500,x+4,y+6,x-4,y+6,x-7,y+2.500,x-7,y-2.500],up?'#4a3328':K.skin||'#f1d0a9',OL,1.300);
  if(!up){const ex=x+fx*3,ey=y+.8+fy*1.500;if(cls==='thief')rc(m,'#1c1720',x-6.500,ey-2.200,13,4.400);const w=side?2.200:2.900;m.fillStyle=K.eye||(cls==='thief'?'#fff':'#1b1218');for(const s of[-1,1])m.fillRect(ex+s*w-1,ey-1.500,2,3)}
  const top=(c,p)=>poly(m,p.map((v,i)=>i%2?v+y:v+x),c,OL,1.200);
  if(cls==='sword'){top('#27324c',[-7,-3,-6,-8,6,-8,7,-3]);if(!up)top('#121722',[-5+fx*4,-3,5+fx*4,-3,4+fx*5,-.8,-4+fx*5,-.8]);rc(m,'#e8c860',x-1+fx*2,y-6.500,2,2)}
  else if(cls==='archer'){top('#5b3b2c',[-7,-1,-7,-5,-4,-8,4,-8,7,-5,7,-1,4,-4,-4,-4])}
  else if(cls==='priest'){top('#33262a',[-7,-1,-7,-5,-3,-8,4,-8,7,-5,7,-1,5,-4,-5,-4]);if(!up){rc(m,'#dfe6ea',x-6.500,y-4.500,13,1.200);poly(m,[x-2+fx*2,y-7,x+2+fx*2,y-7,x+2+fx*2,y-3,x-2+fx*2,y-3],'#dfe6ea',OL,.7)}}
  else if(cls==='mage'){top('#1b1622',[-5,-4,-5.500,-15,5.500,-15,5,-4]);rc(m,'#c22a3a',x-5,y-7,10,2.200);top('#1b1622',[-9,-3,-7,-5,7,-5,9,-3])}
  else if(cls==='engineer'){top('#f4b52e',[-7.500,-3,-6,-8,-2,-10,2,-10,6,-8,7.500,-3]);rc(m,'#c98812',x-1.200,y-10,2.400,7);top('#f4b52e',[-8.500,-3.500,8.500,-3.500,8.500,-1.800,-8.500,-1.800])}
  else if(cls==='monitor'){top('#eef2f6',[-7.5,-3,-6,-8,-2,-10,2,-10,6,-8,7.5,-3]);rc(m,'#3a78c8',x-6.8,y-5.2,13.6,2);top('#eef2f6',[-8.5,-3.5,8.5,-3.5,8.5,-1.8,-8.5,-1.8]);poly(m,[x+sd*7,y-2,x+sd*9.5,y-2,x+sd*9.5,y+3,x+sd*7,y+3],'#2a2f3c',OL,.8);if(!up)rc(m,'#2a2f3c',x+sd*3.5,y+4,sd*4.5,1.3)}
  else if(cls==='scout'){top('#96703c',[-5,-4,-4,-10,-1,-9,2,-10,5,-9,5,-4]);rc(m,'#4a3018',x-5,y-6,10,1.800);top('#a87f48',[-11,-2.500,-8,-5,8,-5,11,-2.500,7,-1.800,-7,-1.800])}
  else if(cls==='thief'){top('#2c2533',[-7,-2,-6,-7,-2,-9,2,-9,6,-7,7,-2]);rc(m,'#4a3f55',x-7,y-3.500,14,2)}
  else if(cls==='stunt'){top('#d9a13c',[-7.5,-1,-8,-5,-6,-8,-5,-11,-2,-9,0,-12,2,-9,5.5,-11,6,-8,8,-5,7.5,-1,5,-3.5,-5,-3.5]);top('#d8343f',[-7.4,-4.4,7.4,-4.4,7.2,-2,-7.2,-2]);top('#d8343f',[-sd*7,-4,-sd*13,-5,-sd*12,-2.6,-sd*14,0,-sd*7,-2]);if(!up){m.save();m.translate(x+sd*4.5,y+3);m.rotate(-.5);rc(m,'#fff6e0',-2.4,-1,4.8,2);rc(m,'#d9c49a',-.7,-1,1.4,2);m.restore()}}
  if(K.head)K.head(m,o,x,y);if(up)pack();else hand()}
function walkPh(h){const d=Math.hypot(h.x-(h.wx??h.x),h.y-(h.wy??h.y));h.wx=h.x;h.wy=h.y;if(d>.05&&d<40){h.wp=(h.wp||0)+d*.28;h.wt=6}else if(h.wt>0)h.wt--;return h.wt>0?h.wp:0}
/* 開場昏迷：1＝躺平，最後 0.8 秒慢慢爬起來 */
const lying=()=>{const k=clamp((WAKE-G.time)/.8,0,1);return k*k*(3-2*k)};
