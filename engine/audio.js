/* ---------- 聲音（全部即時合成，沒有音檔） ----------
   路徑：每個聲音 → 左右聲道和距離 → 效果音 SM.fx ┐
         風聲、低鳴、偶發聲響 → 環境音 SM.am ────┴→ 總音量 → 喇叭；兩邊都有一點殘響
   公平原則：隔著牆聽得到腳步的，只有「心跳聲本來就會提醒」的對手（GAME.near），其他人要在旁邊而且沒被牆擋住 */
const volGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:+v}catch(e){return d}};
let VOL=volGet('gh_vol',1),VOL_PREV=VOL||1,AMB=volGet('gh_amb',1);
/* 細項音量：每個聲音屬於一種，倍率 0～1，存在這台電腦。加新音效時，不是「道具與機關」就要在 KINDOF 登記
   try 是拉完滑桿放的試聽 */
const MIXS={foot:['腳步聲',()=>playSnd('wood',HERE,1)],voice:['鬼叫與尖叫',()=>playSnd('growl',HERE)],hit:['武器與打擊',()=>playSnd('slash',HERE)],heart:['心跳聲',()=>thump(.2)],tool:['道具與機關',()=>playSnd('locker',HERE)],tip:['提示音',()=>tone(520,780,.16,.06)]};
const KINDOF={};for(const[k,l]of[['voice','scream growl snarl groan screech howl bite pant wisp'],['hit','swish slash thud smash bang chain board reload gun_pistol gun_rifle gun_shotgun gun_sniper']])for(const n of l.split(' '))KINDOF[n]=k;
const MIX=Object.fromEntries(Object.keys(MIXS).map(k=>[k,clamp(volGet('gh_mix_'+k,1)||0,0,1)]));
const mixOf=n=>MIX[FEET[n]?'foot':KINDOF[n]||'tool'];
/* 音效風格：full 擬真、lite 簡潔（給覺得聲音太雜的人）。
   簡潔只留「會影響判斷」的聲音：被打、鬼的招式、敵人的腳步、心跳、槍聲、任務和出口；
   環境音、自己和隊友的腳步、揮空、修理、換彈、喘氣這些都不出聲。每個聲音是一小段柔和的單音，左右遠近照舊。
   數字：[起頻,終頻,長度,音量,波形]，0 是不出聲；加新音效要在這裡也寫一個 */
let STYLE=(()=>{try{return localStorage.getItem('gh_snd')==='lite'?'lite':'full'}catch(e){return'full'}})();
const LITE={scream:[520,280,.34,.3,'triangle'],slash:[640,240,.15,.34,'triangle'],bite:[230,105,.14,.42,'triangle'],thud:[150,60,.16,.45],howl:[330,190,.5,.3,'triangle'],growl:[125,72,.45,.4,'triangle'],snarl:[170,235,.14,.32,'triangle'],screech:[250,370,.2,.26,'triangle'],chain:[400,250,.18,.26,'triangle'],wisp:[600,390,.3,.22],shutter:[1100,700,.07,.2],poof:[660,320,.18,.22],spray:[720,420,.18,.2],board:[260,185,.12,.32,'triangle'],bang:[130,72,.16,.42],smash:[470,220,.14,.3,'triangle'],locker:[240,170,.08,.24,'triangle'],gate:[330,640,.5,.32,'triangle'],whistle:[640,690,.5,.2,'triangle'],laugh:[420,250,.4,.3,'triangle'],carousel:[523,494,.3,.14,'triangle'],
  gun_pistol:[290,90,.08,.42,'triangle'],gun_rifle:[340,110,.06,.36,'triangle'],gun_shotgun:[200,60,.14,.5,'triangle'],gun_sniper:[180,45,.22,.52,'triangle'],swish:0,whoosh:0,groan:0,reload:0,click:0,tinker:0,pant:0,chug:0};
/* 同一種聲音 0.18 秒內只響一次，同時最多三個，打群架也不會糊成一團 */
const liteAt={};let liteQ=[];
function playLite(n,pl,k){const d=FEET[n]?[98,58,.07,.3*k]:LITE[n];if(!d)return;const t=ac.currentTime;if(t-(liteAt[n]??-9)<.18)return;liteQ=liteQ.filter(x=>t-x<.22);if(liteQ.length>2)return;liteAt[n]=t;liteQ.push(t);const q=SP;SP={...pl,g:1.7*mixOf(n),wet:Math.min(pl.wet,.1)};try{osc(placed(),{a:.012,d:d[2],v:d[3],type:d[4]||'sine',f:d[0],f2:d[1],lp:1500})}finally{SP=q}}
const LOUD=.45;
let ac=null,SM=null;
const HERE={pan:0,v:1,lp:20000,wet:.12};
let SP=HERE;      // 正在發出的聲音該放在哪
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume();sndInit()}catch(e){}}
for(const k of['pointerdown','touchend','click'])addEventListener(k,audio,{capture:true});addEventListener('keydown',audio,{capture:true});
function sndInit(){if(SM&&SM.ac===ac)return;const sr=ac.sampleRate,g=v=>{const n=ac.createGain();n.gain.value=v;return n},buf=(s,f)=>{const b=ac.createBuffer(1,Math.ceil(sr*s),sr),d=b.getChannelData(0);f(d);return b};
  const m=SM={ac,out:g(VOL),fx:g(1),am:g(0),wet:g(.5)},cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.2;/* LOUD：總音量 100% 時實際多大聲。放在壓縮器後面，全部聲音一起變小，彼此的大小關係不變 */
  m.end=g(LOUD);m.out.connect(cp).connect(m.end).connect(ac.destination);
  m.white=buf(2,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});m.brown=buf(4,d=>{let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}for(let i=0;i<sr*.1;i++){const k=i/(sr*.1);d[i]=d[i]*k+d[d.length-Math.floor(sr*.1)+i]*(1-k)}});
  const rv=ac.createConvolver(),L=Math.ceil(sr*1.9),ir=ac.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let p=0;for(let i=0;i<L;i++){p+=((Math.random()*2-1)-p)*.35;d[i]=p*(1-i/L)**3.2}}rv.buffer=ir;m.wet.connect(rv).connect(m.out);m.fx.connect(m.out);m.am.connect(m.out)}
/* 依目前位置 SP 接到效果音 */
function placed(){const p=SP,o=ac.createGain(),q=ac.createStereoPanner();o.gain.value=p.v*(p.g??1);q.pan.value=p.pan;let n=o;if(p.lp<16000){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=p.lp;n=o.connect(f)}n.connect(q);q.connect(p.am?SM.am:SM.fx);if(p.wet>0){const w=ac.createGain();w.gain.value=p.wet;q.connect(w).connect(p.am?SM.awet||SM.wet:SM.wet)}return o}
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(Math.max(.0001,v*.015),t+a+d);g.gain.linearRampToValueAtTime(0,t+a+d+.03)};
/* 振盪器：f → f2，w 抖動 [每秒幾次, 幅度] */
function osc(o,{t=0,a=.006,d=.2,v=.1,type='sine',f=200,f2=f,lp=0,w=0}){const s=ac.currentTime+t,n=ac.createOscillator(),g=ac.createGain();n.type=type;n.frequency.setValueAtTime(f,s);n.frequency.exponentialRampToValueAtTime(Math.max(12,f2),s+a+d);
  if(w){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=w[0];lg.gain.value=w[1];l.connect(lg).connect(n.frequency);l.start(s);l.stop(s+a+d+.05)}
  env(g,s,a,d,v);let q=n;if(lp){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=lp;q=n.connect(b)}q.connect(g).connect(o);n.start(s);n.stop(s+a+d+.05)}
/* 雜訊：過一個濾波器，中心頻率 f → f2 */
function hiss(o,{t=0,a=.004,d=.1,v=.1,ft='bandpass',f=1000,f2=f,q=1}){const s=ac.currentTime+t,n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=SM.white;n.loop=true;b.type=ft;b.Q.value=q;b.frequency.setValueAtTime(f,s);b.frequency.exponentialRampToValueAtTime(Math.max(20,f2),s+a+d);env(g,s,a,d,v);n.connect(b).connect(g).connect(o);n.start(s,Math.random()*1.5);n.stop(s+a+d+.05)}
function tone(f1,f2,dur,vol,type){vol*=MIX.tip;if(!ac||VOL<=0||vol<=0)return;if(STYLE==='lite'){vol*=.65;type=type==='sawtooth'||type==='square'?'triangle':type}osc(placed(),{a:.01,d:dur,v:vol*5,type:type||'sine',f:f1,f2,lp:type==='sawtooth'||type==='square'?2600:0})}
function thump(v){v*=MIX.heart*rideMask();if(!ac||VOL<=0||v<=0)return;const o=placed();osc(o,{d:.16,v:v*1.3,f:82,f2:38});hiss(o,{d:.05,v:v*.25,ft:'lowpass',f:200});osc(o,{t:.17,d:.14,v:v*.8,f:74,f2:36})}
/* ---------- 有名字的音效 ---------- */
const ra=(a,b)=>a+Math.random()*(b-a);
const SND={
  /* 走音的旋轉木馬音樂、小丑大笑 */
  carousel(o){[0,7,4,7,5,9,7,2].forEach((s,i)=>{osc(o,{t:i*.25,d:.34,v:i%2?.07:.11,type:'triangle',f:392*2**((s+ra(-.2,.12))/12)});if(i%2===0)osc(o,{t:i*.25,d:.2,v:.08,f:196*2**(s/12)})})},
  laugh(o){for(let i=0;i<8;i++)osc(o,{t:i*.15+(i>4?.08:0),a:.02,d:.11,v:.16-i*.008,type:'sawtooth',f:430-i*18+ra(-14,14),f2:300-i*12,lp:1700,w:[26,18]})},
  whistle(o){for(const f of[620,784,932])osc(o,{a:.06,d:1,v:.08,type:'triangle',f:f*.97,f2:f,w:[6,7]});hiss(o,{a:.05,d:.9,v:.06,f:2400,q:2})},
  chug(o){hiss(o,{a:.01,d:.13,v:.16,ft:'lowpass',f:900,f2:300});osc(o,{a:.005,d:.09,v:.12,f:95,f2:55})},
  swish:o=>hiss(o,{a:.05,d:.11,v:.16,f:700,f2:2600,q:1.4}),
  slash(o){hiss(o,{a:.012,d:.13,v:.4,f:3800,f2:700,q:.9});for(let i=0;i<3;i++)hiss(o,{t:i*.028,d:.05,v:.3,f:ra(1800,3200),q:3});osc(o,{t:.02,d:.2,v:.35,f:150,f2:46})},
  thud(o){osc(o,{d:.17,v:.4,f:130,f2:44});hiss(o,{d:.07,v:.25,ft:'lowpass',f:700,f2:200})},
  scream(o){const f=ra(520,720);osc(o,{a:.05,d:.75,v:.13,type:'sawtooth',f:f*1.35,f2:f*.55,lp:2300,w:[11,38]});osc(o,{a:.05,d:.7,v:.07,type:'sawtooth',f:f*1.37,f2:f*.5,lp:3200,w:[13,50]});hiss(o,{a:.06,d:.6,v:.1,f:2200,f2:900,q:1.2})},
  growl(o){osc(o,{a:.18,d:1.3,v:.3,type:'sawtooth',f:72,f2:38,lp:420,w:[23,14]});osc(o,{a:.18,d:1.2,v:.2,type:'sawtooth',f:107,f2:52,lp:600,w:[31,22]});hiss(o,{a:.2,d:1,v:.14,f:420,f2:160,q:1.5})},
  snarl(o){osc(o,{a:.03,d:.35,v:.24,type:'sawtooth',f:120,f2:210,lp:900,w:[36,40]});hiss(o,{a:.03,d:.3,v:.16,f:900,f2:1500,q:1.4})},
  groan(o){const f=ra(80,110);osc(o,{a:.16,d:.75,v:.2,type:'sawtooth',f,f2:f*.7,lp:620,w:[6,7]});hiss(o,{a:.15,d:.6,v:.08,f:600,f2:350,q:2})},
  screech(o){osc(o,{a:.04,d:.6,v:.1,type:'sawtooth',f:900,f2:1500,lp:3500,w:[17,160]});osc(o,{a:.04,d:.6,v:.08,type:'square',f:640,f2:980,lp:2500,w:[23,120]})},
  howl(o){osc(o,{a:.35,d:1.5,v:.2,type:'sawtooth',f:210,f2:330,lp:900,w:[5,12]});osc(o,{a:.4,d:1.6,v:.16,type:'sawtooth',f:158,f2:120,lp:700,w:[7,9]});hiss(o,{a:.3,d:1.5,v:.2,f:500,f2:900,q:1.5})},
  bite(o){for(let i=0;i<3;i++)hiss(o,{t:i*.05,d:.045,v:.4,f:ra(500,1400),q:1.5});osc(o,{d:.14,v:.3,f:170,f2:60})},
  chain(o){for(let i=0;i<9;i++){const f=ra(1700,3900);osc(o,{t:i*.035+ra(0,.012),d:.05,v:.05,type:'square',f,lp:6000});hiss(o,{t:i*.035,d:.03,v:.06,f,q:6})}},
  wisp(o){osc(o,{a:.12,d:.8,v:.09,f:620,f2:980,w:[6,40]});osc(o,{a:.16,d:.9,v:.06,f:934,f2:1240,w:[7,50]});hiss(o,{a:.2,d:.7,v:.05,f:2600,q:5})},
  whoosh(o){hiss(o,{a:.07,d:.26,v:.3,f:300,f2:1500,q:1});osc(o,{a:.04,d:.24,v:.12,f:90,f2:150})},
  smash(o){hiss(o,{d:.12,v:.4,ft:'highpass',f:1600});for(let i=0;i<8;i++)osc(o,{t:ra(.01,.22),d:.07,v:.05,f:ra(2200,5600)});osc(o,{d:.1,v:.25,f:210,f2:70});osc(o,{t:.05,d:.25,v:.07,type:'square',f:1300,f2:90,lp:3000})},
  shutter(o){hiss(o,{d:.02,v:.35,ft:'highpass',f:2500});hiss(o,{t:.06,d:.025,v:.25,ft:'highpass',f:1800});osc(o,{t:.02,a:.01,d:.45,v:.035,f:5200,f2:9000})},
  spray:o=>hiss(o,{a:.03,d:.4,v:.22,ft:'highpass',f:2800,f2:1700}),
  board(o){for(const t of[0,.09,.17]){osc(o,{t,d:.07,v:.28,type:'triangle',f:ra(170,240),f2:90});hiss(o,{t,d:.04,v:.2,f:ra(600,1100),q:2})}},
  poof(o){hiss(o,{a:.02,d:.35,v:.2,f:1800,f2:350,q:.7});for(let i=0;i<5;i++)osc(o,{t:i*.05,d:.2,v:.035,f:900*1.19**i})},
  gate(o){osc(o,{a:.15,d:1.5,v:.09,type:'sawtooth',f:92,f2:61,lp:1500,w:[9,12]});hiss(o,{a:.2,d:1.3,v:.12,f:380,f2:220,q:3});osc(o,{t:1.35,d:.5,v:.5,f:90,f2:32});hiss(o,{t:1.35,d:.25,v:.35,ft:'lowpass',f:900,f2:150})},
  locker(o){osc(o,{a:.02,d:.16,v:.06,type:'sawtooth',f:310,f2:420,lp:1800,w:[19,40]});hiss(o,{t:.17,d:.05,v:.22,ft:'lowpass',f:900});osc(o,{t:.17,d:.09,v:.22,f:150,f2:70})},
  bang(o){osc(o,{d:.22,v:.45,f:120,f2:42});hiss(o,{d:.12,v:.4,f:900,f2:300,q:.8});osc(o,{d:.3,v:.06,type:'square',f:233,lp:1400})},
  pant(o){for(const t of[0,.42])hiss(o,{t,a:.13,d:.2,v:.12,f:t?900:1500,f2:t?600:1700,q:1.3})},
  reload(o){hiss(o,{d:.03,v:.25,f:2600,q:3});osc(o,{t:.01,d:.03,v:.06,type:'square',f:900,lp:3000});hiss(o,{t:.14,d:.04,v:.3,f:1700,q:2.5})},
  click:o=>hiss(o,{d:.018,v:.25,f:3000,q:4}),
  tinker(o){for(let i=0,n=2+Math.random()*2;i<n;i++){const t=i*ra(.1,.17);osc(o,{t,d:.06,v:.05,type:'triangle',f:ra(1300,2100)});hiss(o,{t,d:.02,v:.09,f:3200,q:3})}},
  gun_pistol(o){hiss(o,{a:.001,d:.12,v:.7,ft:'lowpass',f:6000,f2:500});osc(o,{a:.001,d:.1,v:.5,f:210,f2:55})},
  gun_rifle(o){hiss(o,{a:.001,d:.08,v:.55,ft:'lowpass',f:8000,f2:900});osc(o,{a:.001,d:.07,v:.38,f:260,f2:75})},
  gun_shotgun(o){hiss(o,{a:.001,d:.3,v:.9,ft:'lowpass',f:4500,f2:250});osc(o,{a:.001,d:.22,v:.7,f:140,f2:38})},
  gun_sniper(o){hiss(o,{a:.001,d:.45,v:.9,ft:'lowpass',f:7500,f2:200});osc(o,{a:.001,d:.26,v:.6,f:180,f2:34});hiss(o,{t:.05,a:.02,d:.5,v:.1,f:1400,f2:400,q:.7})}};
/* ---------- 腳步聲：看地板材質，或看是什麼東西在走 ---------- */
/* 每個聲音量測後校正的倍率（test/soundcal.py 產生），改了音效內容要重跑 */
const GAIN=/*GAIN*/{"carousel":1.15,"laugh":2.57,"whistle":1.76,"chug":7.83,"swish":5.51,"slash":3.56,"thud":5.34,"scream":3.17,"growl":1.41,"snarl":3.19,"groan":1.51,"screech":3.93,"howl":2.16,"bite":5.6,"chain":4.62,"wisp":2.21,"whoosh":3.49,"smash":3.75,"shutter":2.0,"spray":2.25,"board":1.53,"poof":4.44,"gate":1.21,"locker":1.58,"bang":4.54,"pant":3.81,"reload":3.18,"click":11.08,"tinker":2.96,"gun_pistol":3.92,"gun_rifle":3.93,"gun_shotgun":2.87,"gun_sniper":2.53,"wood":5.99,"stone":8.19,"soft":29.7,"grass":8.17,"gravel":7.52,"butcher":4.48,"spider":5.83,"wraith":7.7,"hexer":6.87,"shade":10.3,"zombie":4.26,"giant":3.96,"*creak":0.8,"*door":1.19,"*clock":8.87,"*sigh":5.51,"*rat":5.5,"*piano":1.73,"*drip":1.73,"*bell":0.5,"*owl":1.0,"*bamboo":1.02,"*suzu":3.31,"*jingle":1.54,"*metal":1.37,"*giggle":0.77,"*crow":1.31};
const FEET={
  wood(o,k){osc(o,{d:.05,v:.16*k,type:'triangle',f:ra(105,140),f2:62});hiss(o,{d:.028,v:.1*k,f:ra(420,760),q:1.6});if(Math.random()<.05)osc(o,{a:.03,d:.16,v:.012*k,type:'sawtooth',f:ra(240,330),f2:ra(300,420),lp:1500,w:[17,30]})},
  stone(o,k){hiss(o,{d:.03,v:.15*k,f:ra(1300,1900),q:1.5});osc(o,{d:.035,v:.1*k,f:170,f2:90})},
  soft:(o,k)=>hiss(o,{a:.012,d:.06,v:.1*k,ft:'lowpass',f:ra(280,420)}),
  grass(o,k){hiss(o,{a:.02,d:.09,v:.07*k,f:ra(2600,4200),q:.8});hiss(o,{a:.01,d:.05,v:.07*k,ft:'lowpass',f:300})},
  gravel(o,k){for(let i=0;i<4;i++)hiss(o,{t:i*.016+ra(0,.01),d:.02,v:.1*k,f:ra(1900,4600),q:2.2})},
  butcher(o,k){osc(o,{d:.2,v:.5*k,f:92,f2:36});hiss(o,{d:.07,v:.16*k,ft:'lowpass',f:380});if(Math.random()<.3)for(let i=0;i<3;i++)osc(o,{t:.05+i*.04,d:.04,v:.03*k,type:'square',f:ra(1800,3400),lp:5000})},
  spider(o,k){for(let i=0;i<5;i++)hiss(o,{t:i*.034+ra(0,.012),d:.014,v:.2*k,f:ra(2300,3900),q:5})},
  wraith:(o,k)=>hiss(o,{a:.2,d:.32,v:.13*k,f:ra(480,760),f2:ra(300,480),q:3.5}),
  hexer(o,k){hiss(o,{a:.06,d:.18,v:.09*k,f:1200,f2:700,q:1});osc(o,{d:.07,v:.12*k,f:115,f2:60});if(Math.random()<.25)osc(o,{d:.5,v:.018*k,f:ra(1500,1900)})},
  shade:(o,k)=>hiss(o,{a:.1,d:.2,v:.06*k,f:900,f2:500,q:2}),
  zombie(o,k){hiss(o,{a:.05,d:.2,v:.13*k,f:ra(420,700),f2:300,q:1});osc(o,{t:.02,d:.07,v:.16*k,f:98,f2:52});if(Math.random()<.05)SND.groan(o)},
  giant(o,k){osc(o,{d:.26,v:.6*k,f:80,f2:28});hiss(o,{d:.12,v:.2*k,ft:'lowpass',f:320})}};
function floorKind(x,y){const a=tile(x),b=tile(y);if(MAPK===PARK){const f=pFl(a,b);return f==='g'?'grass':'ps=n'.includes(f)?'gravel':'mx'.includes(f)?'stone':'wood'}if(MAPK){const f=FL&&FL[b]&&FL[b][a];return'gdk'.includes(f)?'grass':'pr'.includes(f)?'gravel':f==='s'?'stone':'tc'.includes(f)?'soft':'wood'}
  const t=THEMES[theme[roomOf(a,b)]];return!t||t.f==='wood'||t.f==='plank'?'wood':'stone'}
/* 這個位置的聲音，在我這裡聽起來如何；聽不到回傳 null。all＝太遠也聽得到一點悶悶的回音，但分不出方向 */
function hearAt(who,R,all){if(forMe(who))return HERE;const L=camTarget();if(!L)return null;const p=typeof who==='string'?null:who,d=p?Math.hypot(p.x-L.x,p.y-L.y):1e9,r=R*T;
  if(d<r){const k=d/r,op=los(L.x,L.y,p.x,p.y);return{pan:clamp((p.x-L.x)/(6*T),-.9,.9)*Math.min(1,d/T),v:(1-.8*k)*(op?1:.65),lp:op?18000-9000*k:1300-500*k,wet:.12+.4*k}}
  return all?{pan:0,v:.28,lp:620,wet:.9}:null}
function playSnd(n,pl,k){if(!ac||!SM||VOL<=0||!pl||mixOf(n)<=0)return;if(STYLE==='lite')return playLite(n,pl,k??1);const q=SP;SP={...pl,g:(GAIN[n]??1)*mixOf(n)};try{(SND[n]||FEET[n])(placed(),k??1)}finally{SP=q}}
/* 有名字的音效：snd('slash',誰或位置,幾格內聽得到,太遠要不要有回音)。誰＝null 是所有人都聽得到 */
function snd(n,who,R=8,all){if(REC)EV.push(['s',n,eid(who),R,all?1:0]);if(G)playSnd(n,hearAt(who,R,all))}
/* ---------- 環境音 ---------- */
function ambStart(){if(SM.wind)return;const m=SM,loop=(b,ft,f,q)=>{const n=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.loop=true;k.type=ft;k.frequency.value=f;k.Q.value=q;g.gain.value=0;n.connect(k).connect(g).connect(m.am);n.start();return{f:k.frequency,g:g.gain}};
  m.awet=ac.createGain();m.awet.gain.value=.6;m.awet.connect(m.wet);
  m.wind=loop(m.brown,'bandpass',300,.7);m.leaf=loop(m.white,'highpass',3600,.5);
  const grp=(L,type,lp)=>{const f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=lp;g.gain.value=0;for(const x of L){const o=ac.createOscillator();o.type=type;o.frequency.value=x;o.connect(f);o.start()}f.connect(g).connect(m.am);return{f:f.frequency,g:g.gain}};
  m.dron=grp([49,73.6,98,98.7],'triangle',260);m.tens=grp([311,329.2,350.4,157],'sawtooth',500);
  const tr=ac.createOscillator(),tg=ac.createGain();tr.frequency.value=5.5;tg.gain.value=0;tr.connect(tg).connect(m.tens.g);tr.start();m.trem=tg.gain}
/* 偶爾出現的聲響。刻意沒有腳步聲，免得跟真的搞混 */
const ambAt=(v=1)=>({pan:ra(-.85,.85),v,lp:ra(900,2600),wet:.9,am:1});
const ODD={
  creak(o){const f=ra(150,260);osc(o,{a:.12,d:ra(.5,1.1),v:.07,type:'sawtooth',f,f2:f*ra(.75,1.5),lp:1400,w:[ra(13,24),ra(18,45)]})},
  door(o){hiss(o,{a:.1,d:.5,v:.04,f:420,f2:260,q:4});osc(o,{t:.55,d:.4,v:.34,f:78,f2:32});hiss(o,{t:.55,d:.16,v:.16,ft:'lowpass',f:600})},
  clock(o){for(let i=0;i<4;i++)hiss(o,{t:i*.62,d:.016,v:.1,f:i%2?2100:2700,q:6})},
  sigh(o){hiss(o,{a:.6,d:1,v:.07,f:ra(700,1100),f2:500,q:5});hiss(o,{a:.7,d:.9,v:.05,f:ra(1700,2300),f2:1300,q:7})},
  rat(o){for(let i=0;i<7;i++)hiss(o,{t:i*.06+ra(0,.03),d:.012,v:.07,f:ra(3000,5200),q:4})},
  piano(o){for(const[t,s]of[[0,0],[.9,1],[1.9,-5]])osc(o,{t,d:1.4,v:.045,type:'triangle',f:261.6*2**((s+ra(-.2,.2))/12)})},
  drip(o){for(let i=0,n=1+Math.random()*3;i<n;i++)osc(o,{t:i*ra(.5,.9),d:.09,v:.08,f:ra(1100,1500),f2:ra(1900,2500)})},
  bell(o){for(const[k,v]of[[1,.14],[2.02,.08],[2.76,.05],[4.1,.025]])osc(o,{a:.01,d:3.6/Math.sqrt(k),v,f:98*k})},
  owl(o){for(const[t,d]of[[0,.18],[.42,.14],[.66,.5]])osc(o,{t,a:.05,d,v:.08,f:395,f2:350,w:[7,5]})},
  bamboo(o){for(let i=0,n=2+Math.random()*3;i<n;i++)osc(o,{t:i*ra(.14,.3),d:.07,v:.1,type:'triangle',f:ra(560,840),f2:500})},
  suzu(o){for(let i=0;i<10;i++)osc(o,{t:i*.05+ra(0,.03),d:.16,v:.022,f:ra(2700,4400)})},
  /* 遊樂園：走音的音樂盒、金屬擠壓聲、遠處的笑聲 */
  jingle(o){[0,4,7,12,7,4,0].forEach((s,i)=>osc(o,{t:i*.24+ra(0,.05),d:.6,v:.05,type:'triangle',f:523*2**((s+ra(-.35,.15))/12)}))},
  metal(o){osc(o,{a:.3,d:1.2,v:.05,type:'sawtooth',f:ra(170,240),f2:ra(120,330),lp:1700,w:[ra(7,14),ra(20,60)]});hiss(o,{a:.2,d:.9,v:.04,f:900,f2:500,q:6})},
  giggle(o){for(let i=0;i<6;i++)osc(o,{t:i*.13,a:.015,d:.09,v:.06,type:'sawtooth',f:560-i*22+ra(-15,15),f2:430-i*18,lp:1500})},
  crow(o){for(const t of[0,.36])osc(o,{t,a:.03,d:.22,v:.05,type:'sawtooth',f:620,f2:480,lp:1900,w:[42,90]})}};
const ODDS=[['creak','creak','door','clock','sigh','rat','piano','drip'],['bamboo','owl','bell','suzu','drip','creak','sigh','crow','bamboo'],['jingle','metal','giggle','creak','jingle','metal','owl','sigh']];
let ambT=0,gust=0,gustTo=.4;
function soundTick(dt){if(!ac||!SM)return;trainSound(dt);const on=G&&G.running&&!G.fin&&!G.paused&&!document.hidden,t=ac.currentTime,to=(p,v,s=.6)=>p.setTargetAtTime(v,t,s);SM.out.gain.setTargetAtTime(VOL,t,.03);
  if(!on||AMB<=0||VOL<=0||STYLE==='lite'){to(SM.am.gain,0,.35);if(!on)return}else{ambStart();to(SM.am.gain,AMB,.8)}
  const P=camTarget(),near=GAME.near&&!G.spectate?GAME.near(G.player):[];let tn=0;for(const[u,R]of near)tn=Math.max(tn,1-Math.hypot(u.x-P.x,u.y-P.y)/R);
  steps(P,near);
  if(!SM.wind||AMB<=0||STYLE==='lite'||(ambT-=dt)>0)return;ambT=.2;const mood=GAME.mood??1,sh=MAPK,out=!sh||'gpdkrs=voj123'.includes(FL[tile(P.y)]?.[tile(P.x)])?1:.5;
  if(Math.random()<.04)gustTo=Math.random();gust+=(gustTo-gust)*.05;SM.tn=(SM.tn||0)+(tn-(SM.tn||0))*.25;const k=Math.max(SM.tn,G.exitOpen?.22:0)*mood;
  to(SM.wind.g,(sh?.22*out:.2)*(.45+gust)*(1-.45*k));to(SM.wind.f,(sh?380:240)+gust*(sh?420:200));to(SM.leaf.g,sh?.013*out*gust*gust*2:0);
  to(SM.dron.g,.011*(.4+.6*mood)+.03*k);to(SM.dron.f,200+260*k);to(SM.tens.g,.012*k*k);to(SM.trem,.007*k*k);to(SM.tens.f,350+1500*k);
  SM.odd=(SM.odd??6)-.2*(.35+.65*mood);if(SM.odd<=0){SM.odd=ra(6,17);const n=pick(ODDS[sh]);if(!(mood<.6&&/sigh|piano/.test(n))){const q=SP;SP={...ambAt(k>.4?.5:1),g:GAIN['*'+n]??1};ODD[n](placed());SP=q}}}
/* 走路：自己、身邊看得到的人，加上 GAME.near 給的對手 */
function steps(P,near){let n=0;const go=(u,R,mine,foe)=>{const d=Math.hypot(u.x-(u.sx??u.x),u.y-(u.sy??u.y));u.sx=u.x;u.sy=u.y;if(d>50||GAME.hush&&GAME.hush(u)){u.sd=0;return}u.sd=(u.sd||0)+d;const w=GAME.walk&&GAME.walk(u);if(u.sd<(w==='spider'?38:w?58:50))return;u.sd=0;if(n>4)return;
    if(STYLE==='lite'&&!foe)return;      // 簡潔：只留敵人的腳步
    const pl=mine?{pan:(u.st=!u.st)?.12:-.12,v:.55,lp:20000,wet:.1}:hearAt({x:u.x,y:u.y},R);if(!pl||!mine&&!foe&&pl.lp<1400)return;n++;playSnd(w||floorKind(u.x,u.y),pl,(mine||foe?1:.4)*(mine?1:rideMask()))};
  const F=new Map(near);for(const u of[...G.humans,...G.ghosts]){if(u.state&&u.state!=='alive'){u.sx=u.x;u.sy=u.y;continue}const r=F.get(u);go(u,r?r/T:4,u===P,!!r)}}
