"""訂死的數值有沒有被動到。python3 test/locked.py 檢查；python3 test/locked.py save 重新記錄（只有大冰同意才用）"""
import asyncio,sys,json,os
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));F=HERE+'/locked.json'
W="Object.fromEntries(Object.entries(WPN).map(([k,w])=>[k,[w.dmg,w.pel,w.cd,w.range,w.ammo,w.heal,w.arm].map(x=>x??null)]))"
Q={'ghost':"{職業:Object.fromEntries(Object.entries(CLS).map(([k,c])=>[k,[c.hp,c.spd||1]])),鬼種:Object.fromEntries(Object.entries(GCLS).map(([k,c])=>[k,[c.spd,c.vis,c.dmg]])),鬼速度:GSPD,視野:[HVIS,GVIS],任務秒數:[CF.nt[5],CF.bt[5]],倒地和救人:[DOWN_T,REV_T]}",
 'zombie':"{武器:"+W+",殭屍:[Z_SP,Z_HP,BITE.dmg??null],視野:[HV,ZV],任務秒數:[CF.nt[5],CF.bt[5]],殭屍王:Object.fromEntries(Object.entries(KT).map(([k,c])=>[k,[c.sp,c.bite,c.reach]]))}",
 'hide':"{鬼速度:[G_WALK,G_RUN],視野:[HV,GV],救人:CF.resc[5]}",
 'war':"{武器:"+W+",視野:HV,復活秒數:CF.resp[5],守護對象倍數:CF.vhp[5]}",
 'escort':"{武器:"+W+",裝備:Object.fromEntries(Object.entries(GEAR).map(([k,g])=>[k,[g.cd,g.R??null,g.dmg??null,g.heal??null]])),殭屍:Object.fromEntries(Object.entries(ZT).map(([k,z])=>[k,[z.hp,z.sp,z.dmg]])),殭屍王:Object.fromEntries(Object.entries(KT).map(([k,c])=>[k,[c.sp,c.dmg]])),研究員血量:CF.shp[5],視野:HV,倒地和救人:[DOWN.t,DOWN.sci,DOWN.need]}"}
async def main():
  R={}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for g,q in Q.items():
      if not os.path.exists(f'{HERE}/{g}.html'):continue
      t=await b.new_page();await t.goto(f'file://{HERE}/{g}.html');R[g]=json.loads(await t.evaluate('c=>window.__E(c)',f"JSON.stringify({{人類:HUM,...(typeof GUNS==='undefined'?{{}}:{{槍:GUNS}}),...{q}}})"))
      # 真的開一場，量走路速度
      R[g]['開場血量']=await t.evaluate('c=>window.__E(c)',"(()=>{CONF=okConf(defConf());if(typeof KINGS!=='undefined')KINGS=['ai'];newGame('h');G.running=false;const u=G.humans.find(u=>!u.sci&&!u.vip&&!u.res&&u.kind!=='g');return typeof GSPD!=='undefined'?'看職業':u.maxHp??null})()");await t.close()
    await b.close()
  if len(sys.argv)>1 and sys.argv[1]=='save':json.dump(R,open(F,'w'),ensure_ascii=False,indent=1);print('記錄好了');return
  L=json.load(open(F));n=0
  for g,q in R.items():
    for k,v in q.items():
      if L.get(g,{}).get(k)!=v:n+=1;print('ERR 動到訂死的數值：',g,k,L.get(g,{}).get(k),'→',v)
  same=len({json.dumps(q['人類']) for q in R.values()})==1 and all(q['開場血量'] in(10,'看職業',None) for q in R.values())
  print('OK ' if same else 'ERR','每款遊戲的人類血量和速度一樣',{g:q['開場血量'] for g,q in R.items()})
  if not n:print('OK  訂死的數值都沒有動')
asyncio.run(main())
