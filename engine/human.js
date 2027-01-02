/* ========== 仿真人 AI ==========
   原則：AI 只能知道真人玩家看得到、聽得到的事，而且會慢半拍、瞄不準、看漏背後。每款遊戲的 AI 都要用這裡的函式。
   每個 AI 的手感不同：skill 0 新手、1 熟手 */
const newHand=()=>{const s=clamp((Math.random()+Math.random())/2*1.2-.1,0,1),m=(a,b)=>a+(b-a)*s;return{skill:s,react:m(.46,.24),err:m(.44,.17),turn:m(5.5,10),click:m(.3,.16),plan:m(.75,.4),slip:m(.2,.06)}};
/* 遊戲設定裡的「AI 反應」會讓 AI 更靈敏：每級反應、思考、連點快 10%，瞄準誤差少 8%。只影響 AI，真人不受影響 */
const QUICK=.1,aiQuick=d=>Math.round(d*QUICK*100);
function handOf(u){const b=u.hand||(u.hand=newHand()),sd=u.side||(u.kind==='h'?'h':'g'),lv=pw(sd,'ai');if(!lv)return b;const key=sd+lv;if(u.handK!==key){const k=1-QUICK*lv,e=1-.08*lv;u.handK=key;u.handS={...b,react:b.react*k,plan:b.plan*k,click:b.click*k,err:b.err*e,slip:b.slip*k,turn:b.turn*(1+.08*lv)}}return u.handS}
/* 從「看得到」到「注意到」：要一段反應時間，在背後或正在忙會更久；離開視線 1.5 秒後要重新注意。
   alert＝已經有預警（例如心跳聲、箭頭指著方向），就不會因為在背後或正在忙而更慢 */
const idOf=o=>o.i??'g'+o.gi;
function noticed(u,list,busy,alert){const hd=handOf(u),A=u.aware||(u.aware={}),out=[];
  for(const o of list){const id=idOf(o);let a=A[id];if(!a||G.time-a.last>1.5){const back=angDiff(Math.atan2(o.y-u.y,o.x-u.x),u.face)>1.9&&dist(u,o)>2*T;a=A[id]={at:G.time+hd.react*(.8+Math.random()*.5)+(back&&!alert?.35:0)+(busy&&!alert?.2:0),last:0};u.noteT=Math.max(u.noteT||0,a.at)}
    a.last=G.time;if(G.time>=a.at)out.push(o)}
  return out}
/* 逃跑的人注意追他的人：跟真人一樣，進到 ear(對手) 格內會先聽到心跳、有了警覺，等真的看見 eye(對手) 再慢一小拍就反應；在忙或在背後也不會更慢。
   ear 要跟畫面上心跳聲的距離一樣 */
function wary(u,list,eye,ear,busy){const k=handOf(u).react,E=u.eyeT||(u.eyeT={}),out=[];for(const o of noticed(u,list.filter(o=>eye(o)||dist(u,o)<ear(o)*T),busy,true)){const id=idOf(o);if(!eye(o)){delete E[id];continue}E[id]??=G.time+k*(.35+Math.random()*.35);if(G.time>=E[id])out.push(o)}return out}
/* 眼睛看到的位置比實際慢一點 */
function sawAt(u,o){const L=o.trail,t=G.time-handOf(u).react*.45;if(!L||!L.length)return o;for(let i=L.length-1;i>=0;i--)if(L[i][0]<=t)return{x:L[i][1],y:L[i][2]};return{x:L[0][1],y:L[0][2]}}
/* 瞄準誤差：每隔一下手會飄；自己或對方在跑就更不準，盯久了會比較準 */
function aimAtMan(u,o){const hd=handOf(u);if(u.aimTg!==o){u.aimTg=o;u.aimT=G.time}if(!(G.time<u.errT)){u.errT=G.time+.25+Math.random()*.25;const mv=(Math.hypot(u.dir.x,u.dir.y)>.1?.5:0)+(o.dir&&Math.hypot(o.dir.x,o.dir.y)>.1?.4:0);u.err=(Math.random()+Math.random()-1)*hd.err*(1+mv)*(G.time-u.aimT>1.2?.7:1.15)}
  const p=sawAt(u,o);return Math.atan2(p.y-u.y,p.x-u.x)+u.err}
/* 滑鼠連點有節奏，不會每一格都剛好按下去 */
function clickNow(u){if(G.time<(u.clickT||0))return false;u.clickT=G.time+handOf(u).click*(.8+Math.random()*.5);return true}
/* 記得看過的東西；沒看到它被拿走，就會白跑一趟 */
function remembers(u,items,see){const K=u.know||(u.know=[]);for(const it of items)if(!K.includes(it)&&see(it))K.push(it);return u.know=K.filter(it=>items.includes(it)||!see(it))}
/* 記得隊友最後出現在哪裡：只有親眼看到才會更新 */
function watchMates(u,list,see){const M=u.mates||(u.mates={});for(const o of list)if(o!==u&&see(o))M[o.i]={x:o.x,y:o.y,t:G.time};return M}
const lastSaw=(u,o,sec)=>{const m=u.mates&&u.mates[o.i];return m&&G.time-m.t<sec?m:null};
