/* ========== 武器和格子（game.json 寫 "use":["weapons"] 才會載入） ==========
   遊戲自己定義 WPN：{name,dmg,cd,range|reach,ammo,max,box,spread,w 出現機率,c 顏色…}，ammo 寫 mul 就是大彈匣，一次補 mul 匣，人身上有 sl（4 格）和 sel（手上第幾格） */
const PICK_R=20;
/* 格子上的說明：照這款遊戲的數值寫，改數值不用另外改字 */
function wpnTip(k){const q=WPN[k];if(!q)return'';if(q.tool)return q.r?`按攻擊鍵使用：${q.r} 格內的敵人，全隊的小地圖上看得到 ${q.t} 秒。冷卻 ${q.cd} 秒。`:`按攻擊鍵使用：在腳邊放一把好槍、彈藥和急救包給隊友。冷卻 ${q.cd} 秒。`;if(q.heal)return`按攻擊鍵使用，${q.use} 秒後回 ${q.heal} 滴血。`;const L=[`傷害 ${q.dmg}`];if(q.pel)L.push(`一次 ${q.pel} 顆`);if(q.range)L.push(`射程 ${q.range} 格`);if(q.auto)L.push('按住可以連射');if(q.melee)L.push('要貼近才打得到，不用子彈');if(q.stun)L.push('會把殭屍打退並打暈');if(q.pierce)L.push(`一發最多打穿 ${q.pierce+1} 隻`);if(q.scope)L.push('拿著時看得比較遠');if(q.slow)L.push('拿著走得比較慢');if(q.inf)L.push(`子彈無限，換彈 ${q.rl} 秒`);else if(q.rl)L.push(`一匣 ${q.ammo} 發，換彈 ${q.rl} 秒`);return L.join('。')+'。'}
const BAG='靠近地上的東西，按互動鍵撿起來。';
const WK=Object.keys(WPN);
const LOOT=WK.filter(k=>WPN[k].w);
const isGun=k=>!!(k&&WPN[k].range);
const held=u=>u.sl[u.sel];
function rollLoot(){let s=Math.random()*LOOT.reduce((a,k)=>a+WPN[k].w,0);for(const k of LOOT){s-=WPN[k].w;if(s<=0)return k}return'ammo'}
function dropSlot(u,i,far){const s=u.sl[i];if(!s)return;if(u.rlT>0&&i===u.rlS)u.rlT=u.rl0=0;u.sl[i]=null;const a=far?Math.random()*6.28:u.face,d=far?14:20;let x=u.x+Math.cos(a)*d,y=u.y+Math.sin(a)*d;if(collideW(x,y,6)){x=u.x;y=u.y}G.items.push({k:s.k,a:s.a,x,y,by:u.i,bt:G.time+1.5})}
function takeItem(u,it,force){      // 放進空格子；force 是格子滿了拿手上的換
  const W0=WPN[it.k];
  if(it.k==='ammo'){const g=u.sl.filter(s=>s&&isGun(s.k)&&!WPN[s.k].inf&&s.a<WPN[s.k].max);if(!g.length)return false;for(const s of g)s.a=Math.min(WPN[s.k].max,s.a+WPN[s.k].box*(W0.mul||1));ft(u.x,u.y-30,W0.mul?'+大彈匣':'+彈藥',W0.c)}
  else{const same=isGun(it.k)&&u.sl.find(s=>s&&s.k===it.k);
    if(same){if(!it.a||same.a>=W0.max)return false;same.a=Math.min(W0.max,same.a+it.a);ft(u.x,u.y-30,'+彈藥',W0.c)}
    else{if(it.k!=='med'&&u.sl.some(s=>s&&s.k===it.k)&&!force)return false;let i=u.sl.findIndex(s=>!s);if(i<0){if(!force)return false;i=u.sel;dropSlot(u,i)}u.sl[i]={k:it.k,a:it.a};ft(u.x,u.y-30,W0.name,W0.c)}}
  G.items=G.items.filter(x=>x!==it);sfx(u,0,620,880,.09,.05);return true}
/* 玩家按互動鍵撿槍和急救包。pickWay 算出現在會撿到哪一個、怎麼撿：t 是 撿起／補子彈／交換，交換時 i 是要換掉第幾格（-1 代表要先切過去）。
   遊戲可以給 GAME.fixed(u,i) 第幾格不能換、GAME.noPick(u,it) 這個人不能拿的東西 */
const autoPick=k=>k==='ammo'||k==='armor';
function pickWay(u){const full=u.sl.every(s=>s),way=it=>{if(autoPick(it.k)||GAME.noPick&&GAME.noPick(u,it))return null;const s=it.k!=='med'&&u.sl.find(s=>s&&s.k===it.k);if(s)return isGun(it.k)&&it.a!==0&&s.a<WPN[it.k].max?{it,t:'補子彈'}:null;
    if(!full)return{it,t:'撿起'};const L=u.sl.map((s,i)=>i).filter(i=>!(GAME.fixed&&GAME.fixed(u,i)));return{it,t:'交換',i:L.includes(u.sel)?u.sel:L.length===1?L[0]:-1}};
  let b=null,bd=28;for(const it of G.items){const d=Math.hypot(it.x-u.x,it.y-u.y);if(d<bd){const w=way(it);if(w){bd=d;b=w}}}return b}
function grab(u,take,busy){const w=pickWay(u);if(!w||busy&&w.t==='交換')return;if(w.t!=='交換')return take(w.it);if(w.i<0)return ft(u.x,u.y-30,'先切到要換掉的那格','#ffd98a');const o=u.sel;u.sel=w.i;take(w.it,true);u.sel=o}
const pickHint=P=>{const w=pickWay(P);if(!w)return'';const n=WPN[w.it.k].name,k=kh('pick');return w.t==='撿起'?`按 ${k} 撿起「${n}」`:w.t==='補子彈'?`按 ${k} 撿「${n}」補子彈`:w.i<0?`想要「${n}」：先切到要換掉的那格，再按 ${k}`:`按 ${k} 用「${WPN[P.sl[w.i].k].name}」換「${n}」`};
/* 扣扳機。工具或急救包用完會自動換回槍，這時要放開再按，才不會順手開一槍 */
function trig(u,I){if(!I.f)u.tlH=false;if((I.f||I.A)&&!u.tlH)fire(u,!!I.A)}
/* ---------- 彈匣 ----------
   GUNS 有寫 rl 的槍要換彈。s.a 是這把槍總共還有幾發（含彈匣裡的），s.m 是彈匣裡剩幾發，沒寫代表滿的；子彈無限的槍 s.a 就是彈匣。
   打完自動換；換到一半切去別格就中斷。遊戲可以給 GAME.magCap(u,k)、GAME.haste(u) 改一匣幾發、換彈多快 */
const magCap=(u,k)=>GAME.magCap?GAME.magCap(u,k):WPN[k].ammo,magNow=(u,s)=>WPN[s.k].inf||!WPN[s.k].rl?s.a:Math.min(s.m??1e9,magCap(u,s.k),s.a);
const canLoad=(u,s)=>{const q=s&&WPN[s.k];return!!(q&&q.rl&&magNow(u,s)<(q.inf?magCap(u,s.k):Math.min(magCap(u,s.k),s.a)))};
const rlMax=u=>((WPN[(held(u)||{}).k]||{}).rl||1.5)*(GAME.haste?GAME.haste(u):1);
function reload(u,i){if(i==null)i=canLoad(u,held(u))||WPN[(held(u)||{}).k]?.rl?u.sel:0;const s=u.sl[i];if(u.rlT>0||u.useT>0||!canLoad(u,s))return;u.sel=i;u.rlS=i;u.rlT=rlMax(u);snd('reload',u,4)}
/* 開一槍：扣一發。回傳 false 代表彈匣空了，先換彈 */
function useAmmo(u,s){const q=WPN[s.k];if(q.rl&&!q.inf){const m=magNow(u,s);if(m<=0){reload(u);return false}s.m=m-1}s.a--;return true}
const autoLoad=(u,s)=>{if(WPN[s.k].rl&&magNow(u,s)<=0)reload(u)},loading=u=>u.rlT>0&&u.sel===u.rlS;
/* 每一步在 rlT 倒數之後呼叫 */
function rlTick(u){if(u.rlT>0&&u.sel!==u.rlS)u.rlT=0;else if(!(u.rlT>0)&&u.rl0){const s=u.sl[u.rlS];if(s&&WPN[s.k].rl){if(WPN[s.k].inf)s.a=magCap(u,s.k);else s.m=Math.min(magCap(u,s.k),s.a);snd('click',u,3)}}u.rl0=u.rlT>0}
/* 電腦：沒在打的時候，把剩不到六成的彈匣先換好 */
function aiReload(u){if(u.rlT>0)return true;for(const i of[u.sel,1,2,3,0]){const s=u.sl[i];if(canLoad(u,s)&&magNow(u,s)<magCap(u,s.k)*.6){reload(u,i);return true}}return false}
/* 武器格的操作：左鍵、數字鍵、滾輪、換彈、丟、換。空的格子和盾牌跳過；any 是可以選空手（殭屍逃脫） */
let SEL=0,LASTW=0,USE=[0,'',0];      // LASTW 上次拿的武器是第幾格；USE 上一刻手上的 [第幾格, 是什麼, 冷卻]
const slotOk=s=>!!s&&s.k!=='shield';
function readSlots(P,I,hit,any){I.P=AUTOP;I.f=mouse.on;if(pressed.atk)I.A=1;for(let i=0;i<4;i++)if(hit('s'+(i+1))&&(any||slotOk(P.sl[i])))SEL=i;
  /* 急救包、工具用掉之後，自動換回原本那把。看冷卻有沒有突然變多，不看剩幾秒，連線慢也不會漏 */
  {const s=P.sl[SEL],q=s&&WPN[s.k];if(USE[0]===SEL&&(USE[1]==='med'&&!s||q&&q.tool&&USE[1]===s.k&&s.a>USE[2]+5))SEL=slotOk(P.sl[LASTW])?LASTW:any?SEL:0;else if(q&&!q.tool&&!q.heal)LASTW=SEL;const h=P.sl[SEL];USE=[SEL,h?h.k:'',h?h.a:0]}
  if(pressed.wheel)for(let n=0;n<4;n++){SEL=(SEL+pressed.wheel+4)%4;if(any&&!isTouch||slotOk(P.sl[SEL]))break}if(!any&&!slotOk(P.sl[SEL]))SEL=0;
  if(hit('reload')){I.R=1;if(!any&&!WPN[(held(P)||{}).k]?.rl)SEL=0}if(hit('drop'))I.G=1;if(hit('pick'))I.F=1}
/* 下方的武器格。empty(第幾格,有沒有選到) 是空格子，tip 可以加說明，own 可以自己畫某一格 */
const gunSlots=(P,empty,tip,own)=>P.sl.map((s,i)=>{const q=s&&WPN[s.k],sel=i===P.sel,key=kn('s'+(i+1));if(!s)return slot({key,...empty(i,sel)});const o=own&&own(s);if(o)return slot({key,...o});const gun=isGun(s.k);
  return slot({key,ic:s.k,bar:sel&&gun?shotCd(P):0,name:q.name,tip:wpnTip(s.k)+(tip?tip(s):''),col:q.c,cls:(sel?'cur':'')+(gun&&!s.a&&!q.inf?' dry':''),tag:gun?ammoTag(P,s):'',...(sel&&q.rl&&P.rlT>0?{cd:P.rlT,max:rlMax(P)}:{})})}).join('');
addEventListener('wheel',e=>{if(G&&G.running&&!G.spectate&&$('setM').style.display==='none')pressed.wheel=e.deltaY>0?1:-1},{passive:true});
/* 急救包用完 */
function medDone(u){const s=held(u);if(!s||s.k!=='med')return;const a=Math.min(WPN.med.heal,u.maxHp-u.hp);u.hp+=a;u.pois=0;u.sl[u.sel]=null;u.tlH=true;ft(u.x,u.y-30,'+'+a,'#5dff9a');fxP(u.x,u.y,{n:12,c:'#5dff9a',sh:'plus',sp:40,up:50,life:1,sz:3,jit:18,drag:1});sfx(u,5,520,780,.2,.06)}
/* 穿上地上的防彈衣：少 2 滴以上才換 */
function wear(u,it){if(u.arm>WPN.armor.arm-2)return false;u.arm=WPN.armor.arm;ft(u.x,u.y-30,'防彈衣 +'+u.arm,WPN.armor.c);fxRing(u.x,u.y,26,WPN.armor.c,.4,3);G.items=G.items.filter(x=>x!==it);sfx(u,0,420,700,.12,.05);return true}
/* 走過去就撿：got(物品) 撿得起來回傳 true。玩家只有彈藥和防彈衣是這樣（這兩種丟不掉），其他的要按鍵；開了自動拾取就都會撿，但不撿自己丟的 */
const pickUp=(u,got)=>{for(const it of G.items)if((u.ai||autoPick(it.k)||u.in&&u.in.P&&it.by!==u.i)&&Math.hypot(it.x-u.x,it.y-u.y)<PICK_R&&!(it.by===u.i&&G.time<it.bt)&&got(it))break};
/* 地上的物品；dim 是對看的人沒用（殭屍），畫淡一點不發光 */
function drawLoot(F,time,dim){const P=G.player,pw=!dim&&!isTouch&&P.state==='alive'&&P.sl&&pickWay(P);for(const it of G.items){if(!F.onScr(it.x,it.y,30)||!F.inView(it.x,it.y,8))continue;const S=groundSpr(it.k),b=Math.sin(time*3+it.x)*1.2;ctx.save();ctx.translate(it.x,it.y);poly(ctx,[-10,6,-6,3,7,3,11,6,7,9,-6,9],'rgba(0,0,0,.4)');if(!dim){ctx.globalAlpha=.55+Math.sin(time*4+it.y)*.25;ctx.drawImage(S.o,-S.n/2,-S.n/2+b,S.n,S.n)}ctx.globalAlpha=dim?.5:1;ctx.drawImage(S.c,-S.n/2,-S.n/2+b,S.n,S.n);if(pw&&pw.it===it){/* 按鍵會撿到的那一個：上面標按鍵 */const k=kn('pick');ctx.font='900 11px sans-serif';ctx.textAlign='center';const w=Math.max(16,ctx.measureText(k).width+8);rc(ctx,'#120c12',-w/2-1.5,-31.5,w+3,19);rc(ctx,'#ffe08c',-w/2,-30,w,16);ctx.fillStyle='#120c12';ctx.fillText(k,0,-18)}ctx.restore()}}
/* 頭上的換彈條、包紮條 */
function gunBars(u,top){const b=(c,k)=>{rc(ctx,'rgba(10,6,12,.85)',-14,top-7,28,5);rc(ctx,c,-13,top-6,26*(1-k),3)};if(u.rlT>0)b('#ffe08c',u.rlT/rlMax(u));if(u.useT>0)b('#5dff9a',u.useT/(WPN.med.use*(GAME.haste?GAME.haste(u):1)))}
const ammoTag=(u,s)=>{const q=WPN[s.k];return q.inf?s.a+' / ∞':q.rl?magNow(u,s)+' / '+(s.a-magNow(u,s)):s.a+' 發'};
const slPack=s=>s?[WK.indexOf(s.k),Math.round(s.a*10)/10,...(s.m==null?[]:[s.m])]:0,slRead=s=>s?{k:WK[s[0]],a:s[1],...(s.length>2?{m:s[2]}:{})}:null;
/* AI 選槍（彈匣空了：敵人還遠就先換彈，貼近了才改拿別把）：近的用霰彈槍，中間用步槍，遠的用狙擊槍 */
function bestGun(u,d){let b=-1,bs=-1;if(loading(u)&&(d>3*T||u.rlT<.5))return u.sel;u.sl.forEach((s,i)=>{if(!s||!isGun(s.k)||s.a<=0)return;const dry=magNow(u,s)<=0;if(dry&&d<4*T)return;const v=(dry?-.5:0)+(s.k==='shotgun'?(d<4.5*T?5:0):s.k==='sniper'?(d>4.5*T?6:1):s.k==='rifle'||s.k==='mg'?4:GAME.pistolV?GAME.pistolV(u):3);if(v>bs){bs=v;b=i}});return b}
/* 武器造型：朝右畫，原點在手上 */
function wpnArt(m,k){const O='#120c12';
  if(k==='knife'){poly(m,[3,-1.6,12,-1.2,15,.8,3,1.8],'#dfe6ee',O,.8);rc(m,'#8a93a0',4,.6,8,.8);poly(m,[-3,-1.5,3,-1.5,3,1.7,-3,1.7],'#5a3a24',O,.7);rc(m,'#b08a48',2.4,-2.6,1.4,5.2)}
  else if(k==='bat'){poly(m,[-4,-1.2,6,-1.8,16,-2.8,18,-1.4,18,1.4,16,2.8,6,1.8,-4,1.2],'#b9824a',O,.9);rc(m,'#7a5028',-4,-1.2,5,2.4);rc(m,'rgba(120,20,30,.7)',12,-2.4,4,3);rc(m,'#c8ccd4',9,-3.6,1,2);rc(m,'#c8ccd4',13,2,1,2)}
  else if(k==='pistol'){poly(m,[-1,-2.4,10,-2.4,10,.6,3,.6,2,5,-2,5],'#4c525e',O,.8);rc(m,'#8b93a2',0,-2,9,.9);rc(m,'#2a2026',-1.2,1.4,2.8,3)}
  else if(k==='shotgun'){poly(m,[-8,-.6,-1,-2.2,3,-2.4,3,1.2,-1,1.4,-8,3.6],'#6e4526',O,.8);poly(m,[2,-2.6,18,-2.6,18,.2,2,.2],'#5a5f6a',O,.8);poly(m,[7,0,13,0,13,2.4,7,2.4],'#8a5a32',O,.7);rc(m,'#9aa1ae',3,-2.2,14,.8)}
  else if(k==='rifle'){poly(m,[-8,-1.4,-1,-2.4,-1,1.4,-8,2.6],'#4b5a3a',O,.8);poly(m,[-1,-2.8,12,-2.8,12,.8,-1,.8],'#56664a',O,.8);rc(m,O,11.6,-2.5,7.8,2.9);rc(m,'#8b93a2',12,-1.8,7,1.4);poly(m,[3,.8,7,.8,8.4,6,4.6,6],'#33383c',O,.7);rc(m,'#2b2f33',3,-4.2,5,1.4)}
  else if(k==='mg'){poly(m,[-10,-2,-2,-3,-2,2,-10,3.4],'#3a4048',O,.8);poly(m,[-2,-3.4,11,-3.4,11,1.4,-2,1.4],'#59616e',O,.8);rc(m,O,11,-2.4,11,2.8);rc(m,'#8b93a2',11,-1.8,10,1);poly(m,[1,1.2,8,1.2,9,8,0,8],'#6d7a3a',O,.8);rc(m,'#e8c060',2,2.4,5,1.4);rc(m,'#2b2f33',14,.6,1.4,5);rc(m,'#2b2f33',17,.6,1.4,5);rc(m,'#2b2f33',2,-5.2,5,1.6)}
  else if(k==='sniper'){poly(m,[-10,-1.2,-2,-2.4,-2,1.2,-10,3],'#5b3d28',O,.8);poly(m,[-2,-2.6,10,-2.6,10,.6,-2,.6],'#3f4754',O,.8);rc(m,O,10,-2,13,2.2);rc(m,'#7d8796',10,-1.5,12,1);poly(m,[0,-6,8,-6,8,-3.6,0,-3.6],'#23282f',O,.7);rc(m,'#7fe0ff',6.8,-5.6,1.2,1.6);rc(m,'#23282f',4,.6,2.4,3)}
  else if(k==='scan'){poly(m,[-2,-4,8,-4,8,5,-2,5],'#2f4a5c',O,.9);rc(m,'#7fe0ff',-.4,-2.4,6.8,4);rc(m,'#1c3340',2.6,-2.4,.8,4);rc(m,'#1c3340',-.4,-.8,6.8,.8);poly(m,[6,-4,7.4,-11,8.6,-11,8,-4],'#8b93a2',O,.5);rc(m,'#ff5a4a',7.2,-12.6,2,2)}
  else if(k==='crate'){poly(m,[-3,-5,11,-5,11,6,-3,6],'#a8743a',O,1);rc(m,'#7a5028',-3,-1.4,14,1.4);rc(m,'#d9a45c',-2,-4,12,1.2);rc(m,'#e8e4dc',2.4,-3.4,3.2,8);rc(m,'#e8e4dc',0,-1,8,3)}
  else if(k==='armor'){poly(m,[-3,-6,1,-6,2,-3,8,-3,9,-6,13,-6,14,2,12,7,-2,7,-4,2],'#3f78b8',O,1);poly(m,[8,-3,9,-6,13,-6,14,2,12,7,7,7],'#2b568a');rc(m,'#9fd0ff',2,-1,6,1.4);rc(m,'#1d3a5e',0,3,4,3);rc(m,'#1d3a5e',6.5,3,4,3)}
  else if(k==='med'){poly(m,[-1,-4,10,-4,10,5,-1,5],'#e8e4dc',O,.9);rc(m,'#d8343f',3.2,-2.8,2.8,6.6);rc(m,'#d8343f',1.2,-.8,6.8,2.6);rc(m,'#6a5a50',2.6,-5.6,4,1.6)}
  else if(k==='ammo'&&WPN.ammo.mul){/* 大彈匣：兩個綁在一起的彎彈匣，露出一排子彈 */for(const[x,c,d]of[[-3,'#6d7a3a','#475226'],[5,'#7d8b45','#535f2c']]){poly(m,[x,-7,x+7,-7,x+8,0,x+11,8,x+3,9,x+.5,2],c,O,1);poly(m,[x+5,-7,x+7,-7,x+8,0,x+11,8,x+8.4,8.300,x+5.600,1],d);for(let i=0;i<3;i++)rc(m,'#e8c060',x+.6+i*2.200,-9.400,1.500,3)}rc(m,'#2a2026',-3,-3,16,2.6);rc(m,'#ffd24a',3.500,-2.600,3,1.800)}
  else if(k==='ammo'){poly(m,[-2,-4,12,-4,12,5,-2,5],'#5d6a3a',O,.9);rc(m,'#3e4826',-2,-1.4,14,1.2);for(const x of[0,3.4,6.8]){rc(m,'#e8c060',x,0,2,3.8);rc(m,'#c87a3a',x,-.4,2,1.2)}}
}
function wHand(m,o){if(o.w==='none')return;const{fx,fy}=o,sd=fx<0?-1:1,a=Math.atan2(fy,fx),W0=WPN[o.w],th=o.sw>0&&W0.melee?8:o.sw>0?-2:0;m.save();m.translate(fx*8+sd*1.5+Math.cos(a)*th,2+fy*4+Math.sin(a)*th);m.rotate(a);if(fx<0)m.scale(1,-1);if(o.w!=='fist')wpnArt(m,o.w);poly(m,[-2.4,-2.2,2.2,-2.2,2.2,2.2,-2.4,2.2],'#f1d0a9','#130c14',.9);m.restore()}
/* 槍口在哪裡：跟 wHand 畫槍的位置同一套算法，數字是 wpnArt 裡槍管尖端 [多遠, 多高]。新槍要在這裡補一行 */
const BARREL={pistol:[10,-1],shotgun:[18,-1.2],rifle:[19,-1],mg:[21,-1.2],sniper:[23,-1]};
function muzzle(u,k,a){const fx=Math.cos(a),fy=Math.sin(a),[l,h0]=BARREL[k]||BARREL.pistol,h=fx<0?-h0:h0;return[u.x+fx*8+(fx<0?-1.5:1.5)+fx*l-fy*h,u.y+2+fy*4+fy*l+fx*h]}
/* 從槍口畫到打中的地方；目標比槍口還近時縮短，線才不會倒著畫 */
function gunLine(u,k,a,x,y,c){const d=Math.hypot(x-u.x,y-u.y),m=muzzle(u,k,a);if(d<Math.hypot(m[0]-u.x,m[1]-u.y)+6){const q=Math.max(0,d-8)/(d||1);tracer(u.x+(x-u.x)*q,u.y+(y-u.y)*q,x,y,c)}else tracer(m[0],m[1],x,y,c)}
const GART={};
function groundSpr(k){if(GART[k])return GART[k];const n=46,c=document.createElement('canvas');c.width=c.height=n*3;const m=c.getContext('2d');m.scale(3,3);m.translate(n/2,n/2);m.rotate(k==='med'||k==='ammo'||k==='armor'?0:-.5);m.scale(1.35,1.35);m.translate(-5,0);wpnArt(m,k);
  const o=document.createElement('canvas');o.width=o.height=c.width;const q=o.getContext('2d');for(let a=0;a<10;a++)q.drawImage(c,Math.cos(a*.6283)*5,Math.sin(a*.6283)*5);q.globalCompositeOperation='source-in';q.fillStyle=WPN[k].c;q.fillRect(0,0,o.width,o.height);return GART[k]={c,o,n}}
/* 有槍的遊戲共用：攻擊鈕顯示手上的武器和子彈 */
function gunBtn(P){const s=held(P),q=s&&WPN[s.k];return{a:'atk',p:0,t:!q?'揮拳':q.tool?'使用':q.heal?'包紮':isGun(s.k)?'開槍':'攻擊',s:q&&isGun(s.k)?P.rlT>0?'換彈中':ammoTag(P,s):q?q.name:'',off:!!(q&&isGun(s.k)&&s.a<=0&&!q.inf),...(q&&q.tool?{cd:s.a,max:q.cd}:q&&q.rl&&P.rlT>0?{cd:P.rlT,max:rlMax(P)}:{cd:shotCd(P),max:1})}}
const nextBtn=P=>P.sl.filter(s=>s).length>1&&{a:'wheel',p:2,t:'換武器',s:P.sl[P.sel]?WPN[P.sl[P.sel].k].name:'空手'};
/* 手機的撿東西按鈕 */
const pickBtn=P=>{const w=pickWay(P);return w&&{a:'pick',p:4,t:w.t,s:WPN[w.it.k].name,off:w.i<0}};
const reloadBtn=(P,p)=>canLoad(P,held(P))&&{a:'reload',p,t:'換彈',off:P.rlT>0};
/* 開槍後多久才能再開：只有間隔 0.5 秒以上的（狙擊槍、霰彈槍…）才顯示，連射的槍一直閃反而看不清楚。手槍換彈也用同一個圈 */
const ROF={t:0,max:1};
function shotCd(P){const t=P.cdT||0;if(t>ROF.t+.05)ROF.max=t;ROF.t=t;return t>0&&ROF.max>=.5?t/ROF.max:0}
const rofRing=P=>{const s=held(P),q=s&&WPN[s.k];if(!q||q.heal)return null;if(P.rlT>0&&q.rl)return[1-Math.min(1,P.rlT/rlMax(P)),'#ffe08c'];const k=shotCd(P);return k?[1-k,q.c]:null};
/* 準心最遠只到手上武器的射程（設定可以改成一直跟著滑鼠）。傳回畫面上的位置；不用限制就傳回 null */
let XHAIR='in';
function aimPt(P){if(XHAIR!=='in'||!G.cam)return null;const q=WPN[(held(P)||{k:'fist'}).k],R=q&&(q.range||q.reach)*T;if(!R||q.heal)return null;const c=G.cam,x=c.ox+P.x*c.s,y=c.oy+P.y*c.s,dx=mouse.x*DPR-x,dy=mouse.y*DPR-y,d=Math.hypot(dx,dy),m=(R+(q.range?0:P.r))*c.s;return d>m?[x+dx/d*m,y+dy/d*m]:null}
/* 設定「操作」頁的一列：選項第一個是預設。get／put 讀寫目前的值 */
function opRow(name,id,opts,tip,put){let v=opts[0][0];try{const o=localStorage.getItem(id);if(opts.some(q=>q[0]===o))v=o}catch(e){}put(v);
  const r=el('div','urow'),s=el('div','useg');r.id=id;const draw=()=>{for(const b of s.children){const on=b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}};
  for(const[k,t]of opts){const b=el('button','',t);b.dataset.v=k;b.addEventListener('click',()=>{put(v=k);try{localStorage.setItem(id,k)}catch(e){}draw()});s.append(b)}r.append(el('span','',name),s);$('opRows').prepend(r,el('p','styN',tip));draw()}
if(!isTouch)opRow('準心','gh_xh',[['in','停在射程內'],['free','跟著滑鼠']],'滑鼠超過射程時，準心停在邊緣，小點是滑鼠的位置',v=>XHAIR=v);
/* 自動拾取：每個人自己選，跟著操作一起送給主機（I.P） */
let AUTOP=0;
opRow('自動拾取','gh_ap',[['off','關'],['on','開']],'開了之後，走過去就會把槍和急救包撿進空格子。自己丟掉的還是要按鍵撿',v=>AUTOP=v==='on'?1:0);
