/* ========== 武器和格子（game.json 寫 "use":["weapons"] 才會載入） ==========
   遊戲自己定義 WPN：{name,dmg,cd,range|reach,ammo,max,box,spread,w 出現機率,c 顏色…}，ammo 寫 mul 就是大彈匣，一次補 mul 匣，人身上有 sl（4 格）和 sel（手上第幾格） */
const PICK_R=20;
/* 格子上的說明：照這款遊戲的數值寫，改數值不用另外改字 */
function wpnTip(k){const q=WPN[k];if(!q)return'';if(q.heal)return`按攻擊鍵使用，${q.use} 秒後回 ${q.heal} 滴血。`;const L=[`傷害 ${q.dmg}`];if(q.pel)L.push(`一次 ${q.pel} 顆`);if(q.range)L.push(`射程 ${q.range} 格`);if(q.auto)L.push('按住可以連射');if(q.melee)L.push('要貼近才打得到，不用子彈');if(q.stun)L.push('會把殭屍打退並打暈');if(q.pierce)L.push(`一發最多打穿 ${q.pierce+1} 隻`);if(q.scope)L.push('拿著時看得比較遠');if(q.slow)L.push('拿著走得比較慢');if(q.inf)L.push(`子彈無限，換彈 ${q.rl} 秒`);return L.join('。')+'。'}
const BAG='走過去就會撿起地上的東西。';
const WK=Object.keys(WPN);
const LOOT=WK.filter(k=>WPN[k].w);
const isGun=k=>!!(k&&WPN[k].range);
const held=u=>u.sl[u.sel];
function rollLoot(){let s=Math.random()*LOOT.reduce((a,k)=>a+WPN[k].w,0);for(const k of LOOT){s-=WPN[k].w;if(s<=0)return k}return'ammo'}
function dropSlot(u,i,far){const s=u.sl[i];if(!s)return;u.sl[i]=null;const a=far?Math.random()*6.28:u.face,d=far?14:20;let x=u.x+Math.cos(a)*d,y=u.y+Math.sin(a)*d;if(collideW(x,y,6)){x=u.x;y=u.y}G.items.push({k:s.k,a:s.a,x,y,by:u.i,bt:G.time+1.5})}
function takeItem(u,it,force){      // 走過去自動撿；格子滿了要按鍵交換
  const W0=WPN[it.k];
  if(it.k==='ammo'){const g=u.sl.filter(s=>s&&isGun(s.k)&&!WPN[s.k].inf&&s.a<WPN[s.k].max);if(!g.length)return false;for(const s of g)s.a=Math.min(WPN[s.k].max,s.a+WPN[s.k].box*(W0.mul||1));ft(u.x,u.y-30,W0.mul?'+大彈匣':'+彈藥',W0.c)}
  else{const same=isGun(it.k)&&u.sl.find(s=>s&&s.k===it.k);
    if(same){if(!it.a||same.a>=W0.max)return false;same.a=Math.min(W0.max,same.a+it.a);ft(u.x,u.y-30,'+彈藥',W0.c)}
    else{if(it.k!=='med'&&u.sl.some(s=>s&&s.k===it.k)&&!force)return false;let i=u.sl.findIndex(s=>!s);if(i<0){if(!force)return false;i=u.sel;dropSlot(u,i)}u.sl[i]={k:it.k,a:it.a};ft(u.x,u.y-30,W0.name,W0.c)}}
  G.items=G.items.filter(x=>x!==it);sfx(u,0,620,880,.09,.05);return true}
const nearItem=(u,R)=>{let b=null,bd=R||28;for(const it of G.items){const d=Math.hypot(it.x-u.x,it.y-u.y);if(d<bd){bd=d;b=it}}return b};
/* AI 選槍：近的用霰彈槍，中間用步槍，遠的用狙擊槍 */
function bestGun(u,d){let b=-1,bs=-1;u.sl.forEach((s,i)=>{if(!s||!isGun(s.k)||s.a<=0)return;const v=s.k==='shotgun'?(d<4.5*T?5:0):s.k==='sniper'?(d>4.5*T?6:1):s.k==='rifle'||s.k==='mg'?4:3;if(v>bs){bs=v;b=i}});return b}
/* 武器造型：朝右畫，原點在手上 */
function wpnArt(m,k){const O='#120c12';
  if(k==='knife'){poly(m,[3,-1.6,12,-1.2,15,.8,3,1.8],'#dfe6ee',O,.8);rc(m,'#8a93a0',4,.6,8,.8);poly(m,[-3,-1.5,3,-1.5,3,1.7,-3,1.7],'#5a3a24',O,.7);rc(m,'#b08a48',2.4,-2.6,1.4,5.2)}
  else if(k==='bat'){poly(m,[-4,-1.2,6,-1.8,16,-2.8,18,-1.4,18,1.4,16,2.8,6,1.8,-4,1.2],'#b9824a',O,.9);rc(m,'#7a5028',-4,-1.2,5,2.4);rc(m,'rgba(120,20,30,.7)',12,-2.4,4,3);rc(m,'#c8ccd4',9,-3.6,1,2);rc(m,'#c8ccd4',13,2,1,2)}
  else if(k==='pistol'){poly(m,[-1,-2.4,10,-2.4,10,.6,3,.6,2,5,-2,5],'#4c525e',O,.8);rc(m,'#8b93a2',0,-2,9,.9);rc(m,'#2a2026',-1.2,1.4,2.8,3)}
  else if(k==='shotgun'){poly(m,[-8,-.6,-1,-2.2,3,-2.4,3,1.2,-1,1.4,-8,3.6],'#6e4526',O,.8);poly(m,[2,-2.6,18,-2.6,18,.2,2,.2],'#5a5f6a',O,.8);poly(m,[7,0,13,0,13,2.4,7,2.4],'#8a5a32',O,.7);rc(m,'#9aa1ae',3,-2.2,14,.8)}
  else if(k==='rifle'){poly(m,[-8,-1.4,-1,-2.4,-1,1.4,-8,2.6],'#4b5a3a',O,.8);poly(m,[-1,-2.8,12,-2.8,12,.8,-1,.8],'#56664a',O,.8);rc(m,O,11.6,-2.5,7.8,2.9);rc(m,'#8b93a2',12,-1.8,7,1.4);poly(m,[3,.8,7,.8,8.4,6,4.6,6],'#33383c',O,.7);rc(m,'#2b2f33',3,-4.2,5,1.4)}
  else if(k==='mg'){poly(m,[-10,-2,-2,-3,-2,2,-10,3.4],'#3a4048',O,.8);poly(m,[-2,-3.4,11,-3.4,11,1.4,-2,1.4],'#59616e',O,.8);rc(m,O,11,-2.4,11,2.8);rc(m,'#8b93a2',11,-1.8,10,1);poly(m,[1,1.2,8,1.2,9,8,0,8],'#6d7a3a',O,.8);rc(m,'#e8c060',2,2.4,5,1.4);rc(m,'#2b2f33',14,.6,1.4,5);rc(m,'#2b2f33',17,.6,1.4,5);rc(m,'#2b2f33',2,-5.2,5,1.6)}
  else if(k==='sniper'){poly(m,[-10,-1.2,-2,-2.4,-2,1.2,-10,3],'#5b3d28',O,.8);poly(m,[-2,-2.6,10,-2.6,10,.6,-2,.6],'#3f4754',O,.8);rc(m,O,10,-2,13,2.2);rc(m,'#7d8796',10,-1.5,12,1);poly(m,[0,-6,8,-6,8,-3.6,0,-3.6],'#23282f',O,.7);rc(m,'#7fe0ff',6.8,-5.6,1.2,1.6);rc(m,'#23282f',4,.6,2.4,3)}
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
function gunBtn(P){const s=held(P),q=s&&WPN[s.k];return{a:'atk',p:0,t:!q?'揮拳':q.heal?'包紮':isGun(s.k)?'開槍':'攻擊',s:q&&isGun(s.k)?P.rlT>0?'換彈中':q.inf?s.a+' / ∞':s.a+' 發':q?q.name:'',off:!!(q&&isGun(s.k)&&s.a<=0&&!q.inf),cd:q&&q.inf?P.rlT:0,max:q&&q.rl||1}}
const nextBtn=P=>P.sl.filter(s=>s).length>1&&{a:'wheel',p:2,t:'換武器',s:P.sl[P.sel]?WPN[P.sl[P.sel].k].name:'空手'};
const swapBtn=P=>{const it=nearItem(P);return it&&it.k!=='ammo'&&it.k!=='armor'&&P.sl.every(s=>s)&&{a:'swap',p:4,t:'交換',s:WPN[it.k].name}};
const reloadBtn=(P,p)=>P.sl[0]&&WPN[P.sl[0].k].inf&&P.sl[0].a<WPN[P.sl[0].k].ammo&&{a:'reload',p,t:'換彈',off:P.rlT>0};
