"""彈道起點在槍口：每把槍、八個方向截圖；貼身時線不會倒著畫"""
import asyncio,base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');g=await b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));await g.goto('file:///home/claude/mini-games/test/war.html');await g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
    u=await g.evaluate("c=>window.__E(c)","""(()=>{const c=document.createElement('canvas');c.width=1440;c.height=900;const m=c.getContext('2d');m.fillStyle='#4a4450';m.fillRect(0,0,1440,900);Object.keys(BARREL).forEach((k,r)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,x=90+i*180,y=90+r*180;m.save();m.translate(x,y);m.scale(2.6,2.6);fig(m,{cls:'sword',color:'#4fc3f7',fx:Math.cos(a),fy:Math.sin(a),ph:0,w:k,sw:0});const[X,Y]=muzzle({x:0,y:0},k,a);m.strokeStyle='#ffe06a';m.lineWidth=1.2;m.beginPath();m.moveTo(X,Y);m.lineTo(X+Math.cos(a)*14,Y+Math.sin(a)*14);m.stroke();m.fillStyle='#ff3b3b';m.fillRect(X-.8,Y-.8,1.6,1.6);m.restore()}});return c.toDataURL()})()""");open('out/muzzle.png','wb').write(base64.b64decode(u.split(',')[1]))
    r=await g.evaluate("c=>window.__E(c)","(()=>{newGame();let bad=0;for(const k in BARREL)for(let i=0;i<16;i++)for(const d of[8,16,24,34,60,200]){const a=i*Math.PI/8,u={x:500,y:500};G.tr=[];gunLine(u,k,a,500+Math.cos(a)*d,500+Math.sin(a)*d,'#fff');const t=G.tr[0];if((t.x2-t.x)*Math.cos(a)+(t.y2-t.y)*Math.sin(a)<-2)bad++}return bad})()");print('OK ' if r==0 else 'ERR','線不會倒著畫',r);await b.close()
asyncio.run(main())
