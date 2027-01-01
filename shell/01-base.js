/* ───────── 小工具 ───────── */
const $ = id => document.getElementById(id);
const rnd = n => Math.floor(Math.random() * n);
const isTouch = matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('tch', isTouch);
function ticker(ms, fn) {                     // 用 Worker 計時：主機切分頁時不會停住；回傳停止用的函式
  let id = 0, w = null;
  try { w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))); w.onmessage = fn; w.onerror = () => { w = null; id = id || setInterval(fn, ms); }; } catch { id = setInterval(fn, ms); }
  return () => { if (w) w.terminate(); clearInterval(id); };
}
