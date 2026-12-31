"""選遊戲的封面圖：用遊戲裡的角色和地圖拼出來，存成 games/<遊戲>/cover.webp（打包時放進去）。
改了角色造型或想換構圖時才要重跑：node build.mjs --test && python3 test/covers.py [遊戲]"""
import asyncio,base64,sys
from playwright.async_api import async_playwright
COMMON="""const CW=1020,CH=390,c=document.createElement('canvas');c.width=CW;c.height=CH;const m=c.getContext('2d');let seed=7;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
const bg=(cx,cy,z,dark)=>{const w=CW/z,h=CH/z,x=clamp(cx-w/2,0,W*T-w),y=clamp(cy-h/2,0,H*T-h);m.imageSmoothingQuality='high';m.drawImage(mapCv,x*MS,y*MS,w*MS,h*MS,0,0,CW,CH);if(topCv&&MAPK)m.drawImage(topCv,x,y,w,h,0,0,CW,CH);m.fillStyle=dark;m.fillRect(0,0,CW,CH)};
const glow=(x,y,r,col,a)=>{const g=m.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);m.save();m.globalCompositeOperation='lighter';m.fillStyle=g;m.fillRect(x-r,y-r,r*2,r*2);m.restore()};
const at=(x,y,s,f,rot=0)=>{m.save();m.translate(x,y);m.rotate(rot);m.scale(s,s);poly(m,[-12,11,-7,7,8,7,13,11,8,15,-7,15],'rgba(0,0,0,.5)');f();m.restore()};
const shade0=(x,y,s,f,a,rot=0)=>{const q=document.createElement('canvas');q.width=CW;q.height=CH;const o=q.getContext('2d');o.translate(x,y);o.rotate(rot);o.scale(s,s);f(o);o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-atop';o.fillStyle=a;o.fillRect(0,0,CW,CH);m.drawImage(q,0,0)};
const vig=()=>{const g=m.createRadialGradient(CW/2,CH*.52,CH*.35,CW/2,CH*.52,CW*.62);g.addColorStop(0,'rgba(4,2,8,0)');g.addColorStop(1,'rgba(4,2,8,.88)');m.fillStyle=g;m.fillRect(0,0,CW,CH)};
const ash=(col,n)=>{for(let i=0;i<n;i++){m.fillStyle=col;m.globalAlpha=.25+rn()*.5;const s=2+rn()*4;m.save();m.translate(rn()*CW,rn()*CH);m.rotate(rn()*3);m.fillRect(0,0,s,s);m.restore()}m.globalAlpha=1};
const near=k=>{let b=null;for(let y=6;y<H-6;y++)for(let x=9;x<W-9;x++){let n=0;for(let j=-4;j<=4;j++)for(let i=-7;i<=7;i++)if(OB[y+j][x+i]===k)n++;if(!b||n>b[0])b=[n,x,y]}return[b[1]*T+16,b[2]*T+16]};
/* 開槍：從真的槍口射到 (tx,ty)。人的位置、大小、朝向要跟畫的時候一樣 */
const shot=(x,y,s,fx,fy,w,q,to,lw=4)=>{const[a,b]=muzzle({x:0,y:0},w,Math.atan2(fy,fx)),X=x+a*s,Y=y+b*s;m.save();m.globalCompositeOperation='lighter';for(const[tx,ty]of to){const g=m.createLinearGradient(X,Y,tx,ty);g.addColorStop(0,`rgba(${q},1)`);g.addColorStop(.75,`rgba(${q},.7)`);g.addColorStop(1,`rgba(${q},0)`);m.strokeStyle=g;m.lineWidth=lw;m.beginPath();m.moveTo(X,Y);m.lineTo(tx,ty);m.stroke()}m.restore();glow(X,Y,s*10,'255,215,130',.95)};
CONF=okConf({...defConf(),map:MAPNO});genMap();renderMap();"""
SC={
'ghost':(1,"""bg((PRAY.tx+1)*T+16,(PRAY.ty-2.2)*T,3,'rgba(6,3,14,.45)');glow(510,120,330,'255,60,40',.3);
shade0(205,232,8.8,o=>ghoArt(o,{k:'wraith',fx:.5,fy:.6,t:1.2,atk:0}),'rgba(10,6,30,.12)');shade0(830,228,8.6,o=>ghoArt(o,{k:'spider',fx:-.6,fy:.6,t:2,atk:1}),'rgba(20,4,10,.1)');glow(205,180,170,'140,190,255',.16);glow(830,190,170,'255,70,80',.18);
const h=(x,y,s,cls,col,fx,ph)=>at(x,y,s,()=>body(m,{cls,color:col,fx,fy:.75,ph}));h(420,285,6.2,'thief','#8e7cc3',-.3,1.2);h(620,280,6.2,'priest','#f2f2f2',.3,2.6);h(515,310,7,'archer','#4fc3f7',.05,.8);glow(515,300,230,'255,190,110',.24);ash('#c9c1d6',26);vig()"""),
'zombie':(1,"""const g=near('G');bg(g[0],g[1],2.9,'rgba(6,12,6,.42)');glow(520,120,330,'120,200,70',.24);
shade0(520,190,8.4,o=>fig(o,{cls:'sword',color:'#4a4458',fx:.1,fy:.9,ph:.6,z:1,king:true,kt:'brute',t:1,reach:.6}),'rgba(8,14,4,.05)');
const z=(x,y,s,cls,col,fx,ph,r=0)=>at(x,y,s,()=>fig(m,{cls,color:shade2(col,.6),fx,fy:.7,ph,z:1,t:1,reach:.8}),r);z(85,235,6.4,'mage','#c0504d',.6,1,.06);z(270,165,5.2,'engineer','#e0a040',.4,2.4,-.05);z(775,165,5.2,'scout','#6aa84f',-.4,1.8,.05);z(945,235,6.4,'priest','#dddddd',-.6,.6,-.07);
const h=(x,y,s,cls,col,fx,w)=>at(x,y,s,()=>fig(m,{cls,color:col,fx,fy:-.15,ph:1,w,sw:0}));h(405,312,7,'archer','#4fc3f7',-.95,'shotgun');h(640,312,7,'stunt','#f6b26b',.95,'rifle');
shot(405,312,7,-.95,-.15,'shotgun','255,220,140',[[70,200],[60,228],[52,256],[60,284],[78,308]]);shot(640,312,7,.95,-.15,'rifle','255,220,140',[[950,232],[958,262]]);ash('#9ab86a',22);vig()"""),
'hide':(0,"""const r=rooms[14];bg(r.cx*T,r.cy*T,2.6,'rgba(8,4,18,.5)');
m.save();m.globalCompositeOperation='lighter';const g=m.createLinearGradient(300,200,820,260);g.addColorStop(0,'rgba(255,70,90,.5)');g.addColorStop(1,'rgba(255,70,90,0)');m.fillStyle=g;m.beginPath();m.moveTo(300,175);m.lineTo(860,60);m.lineTo(860,400);m.closePath();m.fill();m.restore();
shade0(215,245,8.6,o=>foeArt(o,{fx:.8,fy:.35,t:1.3,run:0}),'rgba(20,4,16,.05)');glow(235,175,190,'255,70,90',.22);
const cl=(x,y,s,op,f)=>{m.save();m.translate(x,y);m.scale(s,s);closetArt(m,op);m.restore();if(f){m.save();m.beginPath();m.rect(x+4*s,y,24*s,28*s);m.clip();m.translate(x+16*s,y+15*s);m.scale(s*.92,s*.92);f();m.restore()}};
cl(520,95,7,0);cl(752,95,7,1,()=>body(m,{cls:'priest',color:'#f2f2f2',fx:-.5,fy:.7,ph:0}));glow(864,190,130,'255,200,130',.2);
at(425,318,6.2,()=>body(m,{cls:'thief',color:'#8e7cc3',fx:.85,fy:.3,ph:1.1}));ash('#c9a0ff',20);vig()"""),
'war':(1,"""const g=near('X');bg(g[0],g[1]+40,2.7,'rgba(8,6,16,.4)');const L=m.createLinearGradient(0,0,CW,0);L.addColorStop(0,'rgba(30,90,220,.42)');L.addColorStop(.46,'rgba(30,90,220,0)');L.addColorStop(.54,'rgba(220,40,40,0)');L.addColorStop(1,'rgba(220,40,40,.42)');m.fillStyle=L;m.fillRect(0,0,CW,CH);
const h=(x,y,s,cls,col,fx,w,ph,fy=.1)=>at(x,y,s,()=>fig(m,{cls,color:col,fx,fy,ph,w,sw:0}));
h(270,150,5.4,'sword','#3f86e0',.95,'sniper',1);h(755,150,5.4,'engineer','#d8443e',-.95,'shotgun',2);h(195,278,7.6,'archer','#3f86e0',.97,'rifle',.8);h(825,278,7.6,'thief','#d8443e',-.97,'rifle',2.2);
shot(195,278,7.6,.97,.1,'rifle','150,200,255',[[800,292]],5);shot(825,278,7.6,-.97,.1,'rifle','255,150,120',[[225,262]],5);shot(270,150,5.4,.95,.1,'sniper','150,200,255',[[735,150]]);shot(755,150,5.4,-.95,.1,'shotgun','255,150,120',[[300,128],[295,150],[300,172]],3);ash('#d8c8a8',24);vig()"""),
'escort':(1,"""const g=near('X');bg(g[0],g[1]+40,2.7,'rgba(6,10,18,.46)');glow(510,110,340,'127,236,255',.2);
const z=(x,y,s,cls,col,fx,ph,r=0,k)=>at(x,y,s,()=>fig(m,{cls,color:shade(col,.62),fx,fy:.7,ph,z:1,t:1,reach:.8,king:!!k,kt:k}),r);z(70,170,4.6,'mage','#7a4a4a',.7,1);z(160,120,4.2,'sword','#5b6480',.6,2.4);z(950,160,4.6,'engineer','#8a6a34',-.7,1.8);z(730,92,4,'mage','#7a4a4a',-.6,.6);z(62,280,6,'sword','#5b6480',.8,.6,.05);z(962,285,6,'engineer','#8a6a34',-.8,2,-.05);z(845,130,5.6,'sword','#4a4458',-.4,1,0,'hunter');
const h=(x,y,s,cls,col,fx,w,ph)=>at(x,y,s,()=>fig(m,{cls,color:col,fx,fy:.15,ph,w,sw:0}));h(415,150,5,'stunt','#f6b26b',-.9,'shotgun',1);h(612,150,5,'priest','#f06292',.9,'rifle',1.6);
shot(415,150,5,-.9,.15,'shotgun','255,220,140',[[165,95],[150,128],[160,158]],3);shot(612,150,5,.9,.15,'rifle','255,220,140',[[850,128]],3);h(355,290,6.4,'archer','#4fc3f7',-.96,'mg',.8);h(668,290,6.4,'sword','#81c784',.96,'rifle',2);glow(512,285,150,'127,236,255',.45);at(512,300,7.8,()=>{poly(m,[-3,-5,-13,-4,-13,7,-3,7],'#c23a3a','#130c14',1.2);rc(m,'#f4f0ea',-11,-.5,5,1.7);rc(m,'#f4f0ea',-9.4,-2.1,1.8,5);fig(m,{cls:'monitor0',color:'#e8ecf2',fx:.15,fy:.95,ph:.6,w:'none'});rc(m,'#130c14',-5.6,-13,12,4.6);rc(m,'#7fecff',-4.6,-12.2,4.4,3);rc(m,'#7fecff',1.2,-12.2,4.4,3)});
shot(355,290,6.4,-.96,.15,'mg','255,220,140',[[45,282],[38,304]]);shot(668,290,6.4,.96,.15,'rifle','255,220,140',[[985,300]]);ash('#7fecff',18);vig()""")}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for k in sys.argv[1:] or SC:
      g=await b.new_page();g.on('pageerror',lambda e:print('ERR',k,str(e)[:300]));await g.goto(f'file:///home/claude/mini-games/test/{k}.html');await g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
      no,js=SC[k];d=await g.evaluate("c=>window.__E(c)","(()=>{"+COMMON.replace('MAPNO',str(no))+js+";return c.toDataURL('image/webp',.86)})()");raw=base64.b64decode(d.split(',')[1]);open(f'../games/{k}/cover.webp','wb').write(raw);print(k,len(raw)//1024,'KB');await g.close()
    await b.close()
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)));asyncio.run(main())
