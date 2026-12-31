const T=32,RW=9,RH=7;
/* 地圖大小：以 9×7 的區塊為單位，每張地圖可以不一樣（MAPS 的 size），產生地圖或收到地圖時設定 */
let RX=6,RY=6,OF=0,W=61,H=49;      // OF：區塊外面再留幾格（遊樂園的環園軌道）
function setSize(rx=6,ry=6,of=0){RX=rx;RY=ry;OF=of;W=RX*(RW+1)+1+OF*2;H=RY*(RH+1)+1+OF*2}
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const fog=document.createElement('canvas'),fx=fog.getContext('2d');
let FOGK=.5;
const mini=document.getElementById('mini'),mx=mini.getContext('2d');
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const tile=v=>Math.floor(v/T);
const tIdx=(x,y)=>tile(y)*W+tile(x);
const isTouch=matchMedia('(pointer:coarse)').matches;
let QS=1;      // 畫質倍率，由 main.js 的 autoQuality 調整
let DPR=1,VW=0,VH=0,G=null,grid,rooms,mapCv,miniBase;
/* 主機運算中產生的特效、聲音、訊息會排進 EV，跟快照一起送給朋友 */
let REC=false,EV=[];
const R1=v=>Math.round(v*10)/10;
const angDiff=(a,b)=>{let d=Math.abs(a-b)%(Math.PI*2);return d>Math.PI?Math.PI*2-d:d};
function setHTML(el,h){if(el._h===h)return false;el._h=h;el.innerHTML=h;return true}
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
/* 照表格取值，表格中間的用比例算 */
const along=(t,x,i)=>{let a=t[0],b=t[t.length-1];for(const r of t){if(r[0]<=x)a=r;if(r[0]>=x){b=r;break}}return Math.round(a===b?a[i]:a[i]+(b[i]-a[i])*(x-a[0])/(b[0]-a[0]))};
/* 這場的強度等級：pw('h','sp') 是人類的速度等級。項目在各遊戲 config.js 的 GAME.power */
const pw=(side,k)=>G&&G.conf&&G.conf[side+'_'+k]||0;
