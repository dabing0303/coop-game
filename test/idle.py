"""紅藍對戰：AI 站著不動超過 3 秒的情況和當下狀態。python3 test/idle.py 場數 '{conf}' [真人站著不動擋路 1]"""
import asyncio,sys,json,collections
from playwright.async_api import async_playwright
JS="""([c,afk])=>window.__E(`(()=>{window.__fast=1;CONF=okConf({...defConf(),rd:1,...${c}});newGame();if(!${afk}){G.player.ai=true;G.player={...G.player,i:-1}}const S=new Map(),out=[];let t=0,tot=0,idle=0;while(G.running&&t<600){update(.04);t+=.04;if(G.time<3)continue;for(const u of G.humans){if(!u.ai||!alive(u)){S.delete(u);continue}tot++;let s=S.get(u);if(!s||Math.hypot(s.x-u.x,s.y-u.y)>14){S.set(u,s={x:u.x,y:u.y,t:G.time,d:0})}
 if(G.time-s.t>3&&!(u.tgt&&alive(u.tgt)&&los(u.x,u.y,u.tgt.x,u.tgt.y))&&!(u.useT>0)){idle++;if(!s.d){s.d=1;const m=G.humans.filter(o=>o!==u&&alive(o)).sort((a,b)=>dist(a,u)-dist(b,u))[0],it=G.items.slice().sort((a,b)=>dist(a,u)-dist(b,u))[0];out.push({role:u.role,vip:u.vip,path:u.path.length,want:!!(u.know&&0),flee:!!u.flee,strafe:!!u.strafe,melee:!!u.melee,tgt:!!u.tgt,seeT:u.tgt?los(u.x,u.y,u.tgt.x,u.tgt.y):0,mate:m?Math.round(dist(m,u)):0,mh:m?!m.ai:0,item:it?it.k+Math.round(dist(it,u)):'',sl:u.sl.map(s=>s?s.k[0]+(s.a||''):'-').join(''),dir:Math.hypot(u.dir.x,u.dir.y).toFixed(1),time:G.time|0,heard:!!u.heard,last:!!u.last})}}}}return{out,p:idle/tot}})()`)"""
async def main():
  N=int(sys.argv[1]);c=sys.argv[2] if len(sys.argv)>2 else '{}';afk=int(sys.argv[3]) if len(sys.argv)>3 else 0
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def run(n):
      g=await b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:200]));await g.goto('file:///home/claude/mini-games/test/war.html');await g.evaluate("()=>{window.requestAnimationFrame=()=>0}");return[await g.evaluate(JS,[c,afk]) for _ in range(n)]
    R=sum(await asyncio.gather(*[run(N//4) for _ in range(4)]),[]);O=sum((r['out'] for r in R),[]);print(f"{c} 真人擋路={afk} {len(R)} 場：發呆占 {sum(r['p'] for r in R)/len(R)*100:.1f}% 的時間，每場 {len(O)/len(R):.1f} 次")
    C=collections.Counter((o['role'],'有路' if o['path'] else '沒路','想走' if float(o['dir'])>.1 else '不想走','有目標' if o['tgt'] else '','逃' if o['flee'] else '','隊友<30' if o['mate']<30 else '','貼著物品' if o['item'] and int(''.join(ch for ch in o['item'] if ch.isdigit()) or 99)<24 else '') for o in O)
    for k,v in C.most_common(9):print(' ',v,*[x for x in k if x])
    for o in O[:6]:print('   例',json.dumps(o,ensure_ascii=False))
    await b.close()
asyncio.run(main())
