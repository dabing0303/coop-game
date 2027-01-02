"""紅藍對戰的物資：地上剩什麼、多少人有槍可用、離最近的槍／彈藥幾格、身上空槍比例。python3 test/warloot.py [每組場數]"""
import asyncio,sys
from playwright.async_api import async_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 12
JS="""C=>{return window.__E(`(()=>{const C=${JSON.stringify(C)};readLocal=()=>{};const q=okConf({...baseConf(C.map),...C});CONF=okConf({...q,...GAME.rec(q),...C});newGame();let t=0,g0=null,ns=40;const S=[];
while(G.running&&t<1500){if(G!==g0){g0=G;G.player.ai=true;G.player={...G.player,i:-1}}update(.04);t+=.04;if(t>ns){ns=t+5;const L=G.humans.filter(alive),gun=s=>s&&isGun(s.k)&&!WPN[s.k].inf,I=G.items,gi=I.filter(i=>isGun(i.k)),near=F=>{const J=I.filter(F);return L.map(u=>{const d=bfsU(u);return Math.min(99,...J.map(i=>{const q=d[tileOf(i)];return q<0?99:q}))})};
S.push({n:I.length,g:gi.filter(i=>i.a>0).length,e:gi.filter(i=>!(i.a>0)).length,am:I.filter(i=>i.k==='ammo').length,o:I.filter(i=>i.k==='med'||i.k==='armor').length,lim:N_LOOT,ok:L.filter(u=>u.sl.some(s=>gun(s)&&s.a>0)).length/L.length,em:L.filter(u=>u.sl.some(gun)&&!u.sl.some(s=>gun(s)&&s.a>0)).length/L.length,dn:near(i=>i.k==='ammo'||isGun(i.k)&&i.a>0)})}}
return{S,w:G.win,t:G.rd.t}})()`)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for md in(0,1):
      for m in range(3):
        g=await b.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); await g.goto('file:///home/claude/mini-games/test/war.html'); await g.evaluate("c=>window.__E(c)","window.bfsU=u=>bfs(tileOf(u));0"); R=[await g.evaluate(JS,{'map':m,'mode':md,'rd':1}) for _ in range(N)]; S=[s for r in R for s in r['S']]
        av=lambda k:sum(s[k] for s in S)/max(1,len(S)); D=sorted(d for s in S for d in s['dn']); q=lambda f:D[int(len(D)*f)] if D else 0
        print(['殲滅','守護'][md],['洋館','神社','遊樂園'][m],f"平均 {sum(r['t'] for r in R)/N:.0f} 秒｜地上 {av('n'):.0f}/{av('lim'):.0f}：有子彈的槍 {av('g'):.1f} 空槍 {av('e'):.1f} 彈藥 {av('am'):.1f} 補血防彈 {av('o'):.1f}｜有好槍可用 {av('ok')*100:.0f}% 只剩空槍 {av('em')*100:.0f}%｜最近的槍彈 中位 {q(.5)} 格、較遠的人 {q(.8)} 格｜藍勝 {sum(r['w']=='h' for r in R)}/{N}",flush=True); await g.close()
    await b.close()
asyncio.run(main())
