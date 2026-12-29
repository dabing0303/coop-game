/* ---------- 音效 ---------- */
let VOL=(()=>{try{const v=localStorage.getItem('gh_vol');return v==null?1:+v}catch(e){return 1}})(),VOL_PREV=VOL||1;
let ac=null;
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume()}catch(e){}}
function tone(f1,f2,dur,vol,type){if(!ac||VOL<=0)return;vol*=VOL;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.05)}
function thump(v){tone(75,40,.14,v);setTimeout(()=>tone(70,38,.12,v*.6),160)}
