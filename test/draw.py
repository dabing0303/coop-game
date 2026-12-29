"""殭屍王抽籤公不公平：24 人、2 隻王、2 個真人，跑很多次看真人中籤率"""
import asyncio
from playwright.async_api import async_playwright
JS="""a=>window.__E(`(()=>{const[w,k,n]=${JSON.stringify(a)};CONF=okConf({...defConf(),total:24,kings:2});N_KING=2;PL=[{id:'host',name:'A',want:w[0]},{id:'x',name:'B',want:w[1]}];KINGS=k;let one=0,two=0,bad=0;const c=[0,0];
for(let i=0;i<n;i++){const E=Array.from({length:24},(_,j)=>({i:j,ai:j>1,pid:j===0?'host':j===1?'x':null})),o=pickKings(E);if(new Set(o).size!==2||o.some(q=>!q))bad++;const h=o.filter(q=>q.pid).length;if(h)one++;if(h===2)two++;for(const q of o)if(q.pid)c[q.i]++}
return [one/n*100,two/n*100,c[0]/n*100,c[1]/n*100,bad].map(v=>+v.toFixed(1))})()`)"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=await b.new_page(); await g.goto('file:///home/claude/mini-games/test/zombie.html'); await g.wait_for_timeout(400)
    for n,w,k in(('沒人選',[0,0],[]),('朋友自願',[0,1],[]),('兩人自願',[1,1],[]),('指定 AI',[0,0],['ai']),('自願＋AI',[1,0],['ai'])): print(n,'[至少一個真人、兩個都是、A、B、錯誤]',await g.evaluate(JS,[w,k,40000]))
    await b.close()
asyncio.run(main())
