"""強化亂鬥：開場選卡、逾時隨機、疊加上限、20 種效果、換回合接續、輸隊多一張、關掉時完全不影響。截圖 out/pk_*.png"""
import asyncio,sys
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
  print('  ✓' if v else '  ✗',n,x)
  if not v: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(viewport={'width':1180,'height':664}); g.on('pageerror',lambda e:(print('ERR',str(e)[:400]),bad.append('錯誤'))); await g.goto('file:///home/claude/mini-games/test/war.html'); E=lambda s:g.evaluate('c=>window.__E(c)',s); w=g.wait_for_timeout
    await E("CONF=okConf({...baseConf(0),pk:1,rd:3});newGame();0"); await w(600)
    ok('開場在選、比賽沒動',await E("G.pick>9&&G.time===0&&G.player.of.length===3")); ok('每個人都有選項',await E("G.humans.every(u=>u.of||Object.keys(u.pk).length)")); await g.screenshot(path='out/pk_start.png')
    k=await E('G.player.of[1]'); await g.keyboard.press('2'); await w(200); ok('按 2 選到第二張',await E(f"G.player.pk['{k}']===1")); await w(300); await g.screenshot(path='out/pk_wait.png')
    for _ in range(40):
      if await E('G.pick===0'): break
      await w(150)
    ok('大家選完就提早開始',await E("G.pick===0&&G.humans.every(u=>!u.of&&Object.keys(u.pk).length===1)")); await w(2500); ok('開打了',await E('G.time>1')); await g.screenshot(path='out/pk_play.png')
    # 逾時隨機
    await E("newGame();0"); await E("for(let t=0;t<14;t+=.05)step(.05);0"); ok('沒選就隨機給一個',await E("Object.keys(G.player.pk).length===1&&G.pick===0"))
    # 固定場景：兩人面對面
    await E("""window.S=(pk,o={})=>{newGame();G.pick=0;for(const u of G.humans){u.of=null;u.pk={};u.maxHp=u.hp=10;u.arm=0;u.sl=[pistolNew(),null,null,null];u.x=T*1.5;u.y=T*1.5;u.ai=true;u.state='alive';u.inv=0}G.time=9;const c=G.cells.map(cellXY).find(q=>clearLine(q.x-20,q.y,q.x+150,q.y,14)),A=G.humans[0],L=G.humans.filter(u=>u.side==='g');window.A=A;window.L=L;A.pk=pk;A.x=c.x;A.y=c.y;A.aim=0;L[0].x=c.x+60;L[0].y=c.y;L[1].x=c.x+(o.b||92);L[1].y=c.y;pkKit(A);return 1};window.shot=(u,k)=>{u.cdT=0;u.rlT=0;u.useT=0;u.sel=0;if(k)u.sl[0]={k,a:99};else u.sl[0].a=12;fire(u,true)};0""")
    avg=lambda pk,k,n=400:E(f"(()=>{{S({pk});let d=0;for(let i=0;i<{n};i++){{L[0].hp=99;L[1].hp=99;shot(A,'{k}');d+=99-L[0].hp}}return d/{n}}})()")
    a0=await avg('{}','sniper'); a1=await avg('{crit:1}','sniper'); a2=await avg('{crit:2}','sniper'); ok('暴擊',a0==6 and 6.5<a1<7.4 and 7.1<a2<8.3,f'{a0} {a1:.2f} {a2:.2f}')
    pr=lambda pk:E(f"(()=>{{S({pk});let n=0;for(let i=0;i<300;i++){{L[0].hp=99;L[1].hp=99;L[0].x=A.x+60;L[1].x=A.x+92;L[0].y=L[1].y=A.y;shot(A,'sniper');if(L[1].hp<99)n++}}return n/300}})()")
    ok('穿透',await pr('{}')==0 and .4<await pr('{pierce:1}')<.6 and await pr('{pierce:2}')==1)
    bo=await E("""(()=>{S({bounce:2});const r=[];for(const c of G.cells){const q=cellXY(c);for(const a of[.6,-.6,1.1,-1.1,2.3,-2.3]){const z=pkRay(A,q.x,q.y,a,9*T,1,new Set());if(z.wall&&z.D>1.5*T&&z.D<5*T)r.push([q,a,z.D])}if(r.length>200)break}let hit=0,n=0;for(const[q,a,D]of r){const x=q.x+Math.cos(a)*D,y=q.y+Math.sin(a)*D,k=x/T,v=Math.abs(k-Math.round(k))<1e-3,b=v?Math.PI-a:-a,X=x+Math.cos(b)*50,Y=y+Math.sin(b)*50;if(opaque(tile(X),tile(Y))||!los(x-Math.cos(a)*2,y-Math.sin(a)*2,X,Y)||los(q.x,q.y,X,Y))continue;n++;A.x=q.x;A.y=q.y;A.aim=a;L[0].x=X;L[0].y=Y;L[0].hp=99;L[1].x=L[1].y=T*1.5;const sp=WPN.sniper.spread;WPN.sniper.spread=0;shot(A,'sniper');WPN.sniper.spread=sp;if(L[0].hp<99)hit++}return[hit,n]})()"""); ok('彈跳：繞過轉角打到人',bo[1]>3 and bo[0]/bo[1]>.9,bo)
    ok('吸血',await E("(()=>{S({leech:1});A.hp=4;hurt(L[0],99,0,0,0,A,'pistol');const a=A.hp;S({leech:2});A.hp=9;hurt(L[0],99,0,0,0,A,'pistol');return a+','+A.hp})()")=='7,10')
    ok('爆裂會傷到旁邊、不傷隊友',await E("(()=>{S({boom:2});const m=G.humans.find(u=>u.side==='h'&&u!==A);m.x=L[0].x;m.y=L[0].y+20;hurt(L[0],99,0,0,0,A,'pistol');return L[1].hp+','+m.hp})()")=='6,10')
    ok('爆裂連鎖不會當掉',await E("(()=>{S({boom:2});for(const u of L){u.x=L[0].x;u.y=L[0].y;u.hp=2}hurt(L[0],99,0,0,0,A,'pistol');return A.kills})()")==8)
    un=await E("(()=>{let n=0;S({});for(let i=0;i<400;i++){L[0].state='alive';L[0].hp=5;L[0].inv=0;L[0].und=false;L[0].pk={undy:2};hurt(L[0],9,0,0,0,A,'pistol');if(alive(L[0]))n++}return n/400})()"); ok('不死約 40%',.32<un<.48,un)
    ok('不死每條命一次',await E("(()=>{S({});L[0].pk={undy:2};L[0].und=true;let n=0;for(let i=0;i<50;i++){L[0].state='alive';L[0].hp=1;L[0].inv=0;hurt(L[0],9,0,0,0,A,'pistol');if(alive(L[0]))n++}return n})()")==0)
    el=lambda pk,k,f,n=300:E(f"(()=>{{let c=0;for(let i=0;i<{n};i++){{S({pk});shot(A,'{k}');if({f})c++}}return c/{n}}})()")
    r=[await el('{ice:1}',k,'L[0].icT>0',200) for k in('sniper','pistol','rifle')]; ok('觸發率看槍',r[0]==1 and .28<r[1]<.52 and .07<r[2]<.25,r)
    ok('冰凍彈',await E("(()=>{S({ice:2});const v=uSp(L[0]);shot(A,'sniper');L[0].hp=10;const a=(uSp(L[0])/v).toFixed(2);L[0].icT=0;return a+','+(uSp(L[0])/v).toFixed(2)})()")=='0.65,1.00')
    ok('火焰彈：3 秒扣 3 滴、不疊加',await E("(()=>{S({fire:2});L[0].hp=L[0].maxHp=30;shot(A,'sniper');shot(A,'sniper');const a=L[0].hp;for(let t=0;t<6;t+=.05)pkStep(L[0],.05);return[a,L[0].hp].join()})()")=='18,15')
    ok('燒死算開槍的人打倒',await E("(()=>{S({fire:1});L[0].hp=7;shot(A,'sniper');for(let t=0;t<4;t+=.05)if(alive(L[0]))pkStep(L[0],.05);return L[0].state+A.kills})()") in('gone1','dead1'))
    ok('雷電彈：電到旁邊的敵人、不電隊友',await E("(()=>{S({zap:1});for(const u of L)u.hp=99;const m=G.humans.find(u=>u.side==='h'&&u!==A);m.x=L[0].x;m.y=L[0].y+26;L[1].x=L[0].x+6;L[1].y=L[0].y+20;L[2].x=L[0].x+6;L[2].y=L[0].y+24;shot(A,'sniper');return[99-L[0].hp,99-L[1].hp,99-L[2].hp,10-m.hp].join()})()")=='6,1,0,0')
    sh="S({});L[0].pk={shd:1};L[0].maxHp=10;pkShd(L[0]);L[0].aim=Math.PI;"
    ok('盾牌擋正面、擋 4 滴會破、超過的會穿過去',await E("(()=>{"+sh+"const r=[];for(let i=0;i<3;i++){hurt(L[0],3,0,0,0,A,'pistol');r.push(L[0].hp+'/'+L[0].shH)}return r.join()})()")=='10/1,8/0,5/0')
    ok('盾牌擋不到背後',await E("(()=>{"+sh+"L[0].aim=0;hurt(L[0],2,0,0,0,A,'pistol');return L[0].hp+'/'+L[0].shH})()")=='8/4')
    ok('盾牌 12 秒後恢復',await E("(()=>{"+sh+"hurt(L[0],9,0,0,0,A,'pistol');for(let t=0;t<11.5;t+=.05)pkStep(L[0],.05);const a=L[0].shH;for(let t=0;t<1;t+=.05)pkStep(L[0],.05);return a+','+L[0].shH})()")=='0,4')
    ok('被盾牌擋掉就沒有屬性效果',await E("(()=>{"+sh+"A.pk={ice:1,fire:1};L[0].shH=6;shot(A,'sniper');return!(L[0].icT>0)&&!(L[0].brT>0)&&L[0].hp===10})()"))
    ok('有盾牌不能撿槍、不能切到盾牌、可以撿急救包',await E("(()=>{S({shd:1});pkShd(A);const q={k:'rifle',a:30,x:A.x,y:A.y},m={k:'med',a:0,x:A.x,y:A.y};G.items=[q,m];const a=pkPick(A,q),b=pkPick(A,q,true),c=pkPick(A,m);A.in=blankIn();A.in.s=1;playerU(A);return[a,b,c,A.sel,A.sl[1].k].join()})()")=='false,false,true,0,shield')
    ok('盾牌和綁定的槍不會同時抽到',await E("(()=>{S({});let n=0;for(let i=0;i<300;i++){A.pk={shd:1};pkDeal(A,4);if(A.of.some(k=>PKS[k].g))n++;A.pk={grf:1};pkDeal(A,4);if(A.of.includes('shd'))n++}A.of=null;return n})()")==0)
    ok('手槍手',await E("(()=>{S({gpi:2});L[0].hp=99;shot(A,'pistol');return(.34/A.cdT).toFixed(2)+','+(99-L[0].hp)})()")=='1.30,3')
    ok('狂暴：半血才有',await E("(()=>{S({rage:2});const a=uSp(A),c=pkRate(A,'pistol');A.hp=5;return(uSp(A)/a).toFixed(2)+','+c+','+pkRate(A,'pistol')})()")=='1.45,1,1.45')
    ok('醫護：補隊友、打架中不補',await E("(()=>{S({aid:1});const m=G.humans.find(u=>u.side==='h'&&u!==A);m.x=A.x;m.y=A.y+30;m.hp=5;m.hitT=-99;L[0].hp=5;L[0].hitT=-99;for(let t=0;t<4.1;t+=.05){pkStep(m,.05);pkStep(L[0],.05)}const a=m.hp;m.hitT=G.time;for(let t=0;t<3;t+=.05)pkStep(m,.05);return[a,m.hp,L[0].hp].join()})()")=='7,7,5')
    ok('閃避：機率對、躲掉就沒事',await E("(()=>{S({ice:1,fire:1});let n=0,bad=0;for(let i=0;i<400;i++){const o=L[0];o.pk={dodge:2};o.hp=o.maxHp=99;o.icT=o.brT=0;shot(A,'sniper');if(L[0].hp===99){n++;if(L[0].icT>0||L[0].brT>0)bad++}}return n>65&&n<135&&!bad})()"))
    ok('閃避：爆炸、燃燒躲不掉',await E("(()=>{S({});const o=L[0];o.pk={dodge:2};o.hp=o.maxHp=999;for(const k of['boom','burn','zap'])for(let i=0;i<60;i++)hurt(o,1,0,0,0,A,k);return 999-o.hp})()")==180)
    ok('防彈衣隨回合變多、一般模式不變',await E("(()=>{const o=G.rd.n,c=G.conf.pk,r=[];for(const n of[1,2,3,5,9]){G.rd.n=n;G.conf.pk=1;r.push(pkVest())}G.conf.pk=0;r.push(pkVest());G.rd.n=o;G.conf.pk=c;return r.join()})()")=='0,1,2,4,4,0')
    ok('冰凍彈：開槍也變慢',await E("(()=>{S({});A.sl[0]={k:'pistol',a:12};const f=()=>{A.cdT=0;fire(A,true);return A.cdT};const a=f();A.icT=1;A.icV=.35;return(f()/a).toFixed(2)})()")=='1.54')
    ok('快手、大彈匣',await E("(()=>{S({fast:2,mag:1});A.sl[0]={k:'pistol',a:1};reload(A);return A.rlT.toFixed(2)+','+magOf(A,'pistol')+','+magOf(A,'rifle')})()")=='0.60,18,45')
    ok('大彈匣：丟掉再撿不會變多',await E("(()=>{S({mag:2});const q={k:'rifle',a:30,x:A.x,y:A.y};G.items=[q];pkPick(A,q);const a=A.sl[1].a;dropSlot(A,1);const r=G.items[0];pkPick(A,r);return a+','+A.sl[1].a})()")=='60,60')
    ok('快手走路、強壯',await E("(()=>{S({});const s=uSp(A);for(const k of['fast','fast','hp','hp']){A.of=[k];pkTake(A,k)}return(uSp(A)/s).toFixed(2)+','+A.maxHp})()")=='1.20,14')
    ok('綁定的槍：不能丟、不能換、死了不掉',await E("(()=>{S({gsn:1});G.items=[{k:'rifle',a:30,x:A.x,y:A.y}];A.sel=1;A.in=blankIn();A.in.s=1;A.in.G=1;playerU(A);A.in.F=1;playerU(A);const a=A.sl[1].k+A.sl[1].a;G.items=[];A.inv=0;A.hp=1;hurt(A,99,0,0,0,L[0],'pistol');return a+','+G.items.filter(i=>i.k==='sniper').length})()")=='sniper10,0')
    hd=await E("(()=>{S({gsn:2});let n=0;for(let i=0;i<400;i++){L[0].state='alive';L[0].hp=99;L[0].maxHp=99;L[0].x=A.x+60;L[0].y=A.y;L[1].hp=99;shot(A,'sniper');if(!alive(L[0]))n++}return n/400})()"); ok('狙擊槍爆頭約 30%',.22<hd<.38,hd)
    ok('爆頭對守護對象是雙倍傷害',await E("(()=>{S({gsn:2});L[0].vip=true;let m=99;for(let i=0;i<60;i++){L[0].hp=99;L[0].x=A.x+60;L[0].y=A.y;L[1].hp=99;shot(A,'sniper');m=Math.min(m,L[0].hp)}return m})()")==87)
    ok('霰彈槍轟飛會暈',await E("(()=>{S({gsg:2});let n=0;for(let i=0;i<60;i++){L[0].hp=99;L[0].stun=0;L[0].x=A.x+60;L[0].y=A.y;shot(A,'shotgun');if(L[0].stun>0)n++}return n>8&&n<36})()"))
    ok('步槍射速',await E("(()=>{S({grf:2});shot(A,'rifle');return A.cdT.toFixed(2)})()")=='0.11')
    ok('拿滿兩次就不會再出現',await E("(()=>{S({});A.pk=Object.fromEntries(PKK.map(k=>[k,k==='hp'||k==='ice'?1:2]));pkDeal(A,3);return A.of.sort().join()})()")=='hp,ice')
    ok('全部拿滿不會卡住',await E("(()=>{S({});A.pk=Object.fromEntries(PKK.map(k=>[k,2]));A.of=null;pkDeal(A,3);return A.of===null})()"))
    # 換回合
    await E("window.__fast=1;CONF=okConf({...CONF,rd:3});newGame();for(let t=0;t<13.5;t+=.05)step(.05);window.P0=G.humans.map(u=>JSON.stringify(u.pk));for(const u of team('g')){u.inv=0;u.und=true;hurt(u,99,0,0,0,G.humans[0],'pistol')}for(let t=0;t<5.4;t+=.05)step(.05);0")
    ok('下一回合強化接續、再選一次',await E("G.rd.n===2&&G.pick>0&&G.humans.every((u,i)=>Object.entries(JSON.parse(P0[i])).every(([k,n])=>u.pk[k]>=n))")); ok('輸的隊伍四選一',await E("team('g').every(u=>!u.of||u.of.length===4)&&team('h').every(u=>!u.of||u.of.length===3)&&G.player.of.length===3"))
    # 守護：預設 2 回合，打到一半不會跳出來
    ok('守護預設先贏 2 回合',await E("(()=>{const q=okConf({...baseConf(0),mode:1,pk:1});return GAME.rec(q).rd})()")==2)
    await E("CONF=okConf({...CONF,mode:1,pk:1,rd:2});newGame();readLocal=()=>G.player.in||(G.player.in=blankIn());for(let t=0;t<12;t+=.05)step(.05);for(const u of G.humans)u.inv=999;for(let t=0;t<130;t+=.05)step(.05);0"); ok('守護打到一半不會再選',await E("G.time>120&&!G.pick&&G.humans.every(u=>!u.of&&Object.values(u.pk).reduce((a,b)=>a+b,0)===1)"))
    await E("{const u=G.humans.find(q=>!q.vip&&q!==G.player);u.pk={gsn:1,grf:1,hp:1};u.maxHp=12;u.state='dead';respawn(u);window.R=[u.hp,u.sl.filter(s=>s).length].join()}0"); ok('復活時裝備都在',await E('R')=='12,3')
    # 關掉
    await E("CONF=okConf({...CONF,mode:0,pk:0});newGame();0"); await w(400); ok('關掉時沒有強化',await E("!G.pick&&G.humans.every(u=>!u.of&&!Object.keys(u.pk).length)&&document.getElementById('pkp').style.display==='none'"))
    await b.close()
  print('全部通過' if not bad else '失敗：'+'、'.join(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
