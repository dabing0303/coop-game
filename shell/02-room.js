/* ───────── 連線 ───────── */
let myId = null, isHost = false, game = null, netInfo = '', roomCode = '';
let send = () => {};
const say = t => { $('msg').textContent = t; };
const lockMenu = on => { $('btnHost').disabled = $('btnJoin').disabled = on; };
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const myName = () => { const n = $('name').value.trim() || '玩家' + (rnd(90) + 10); store('coop-name', n); return n; };
const inPreview = window.self !== window.top;
/* ───────── 遊戲清單：games/ 底下的每個資料夾，打包時自動填進來 ───────── */
const GAMES = /*GAMES*/{}, MAPSHOTS = /*SHOTS*/[];
let kind = GAMES[store('mini-game')] ? store('mini-game') : Object.keys(GAMES)[0];      // 上次玩的遊戲；要換在待機室換
/* ───────── 更新公告：內容在 news.json。首頁和待機室的按鈕開的是同一個視窗；有沒看過的就亮紅點 ───────── */
const VER = /*VER*/0;      // 打包時填入
const verText = v => String(v).replace(/^(..)(..)(..)(..)(..)$/, '20$1/$2/$3 $4:$5');
/* 一次上版一個項目。v 空白的是還沒上版的：在本地測試檔顯示「未上版」，放到網站上就自動顯示這一版的版號 */
const NEWS = /*NEWS*/[], newsId = JSON.stringify(NEWS[0] ? NEWS[0].items : ''), online = location.hostname.endsWith('github.io');
let newsSeen = store('mini-news') === newsId;
const newsNew = () => !newsSeen;
/* 今天上版的一版一個項目；之前的同一天合併成一個，由舊到新排。超過 7 天的不顯示，但最新的一天一定留著。日期都用台灣時間 */
function newsList() {
  const day = v => Date.UTC(2000 + +v.slice(0, 2), v.slice(2, 4) - 1, v.slice(4, 6)) / 864e5, today = Math.floor((Date.now() + 288e5) / 864e5), out = [];
  for (const n of NEWS) {
    if (!n.v && !online) { out.push({ t: '未上版（測試中）', wip: true, L: [n.items] }); continue; }
    const v = String(n.v || VER), d = day(v), old = out.find(o => o.d === d);
    if (d >= today) out.push({ t: '版本 ' + verText(v), L: [n.items] });
    else if (old) old.L.unshift(n.items);
    else if (!out.length || today - d <= 7) out.push({ d, t: verText(v).slice(0, 10), L: [n.items] });
  }
  return out;
}
function drawNews() {
  const box = $('newsList'), add = (tag, text, to = box) => { const e = document.createElement(tag); e.textContent = text; to.append(e); return e; };
  box.replaceChildren();
  for (const o of newsList()) {
    add('h2', o.t).classList.toggle('wip', !!o.wip);
    const names = [...new Set(o.L.flatMap(Object.keys))].sort((a, b) => (a === '全部遊戲') - (b === '全部遊戲'));
    for (const g of names) { add('h3', g); const ul = add('ul', ''); for (const s of o.L.flatMap(q => q[g] || [])) add('li', s, ul); }
  }
}
$('newsBtn').classList.toggle('fresh', newsNew());
function openNews() {
  drawNews();
  $('news').hidden = false; $('newsList').scrollTop = 0; $('newsClose').focus();
  newsSeen = true; store('mini-news', newsId); $('newsBtn').classList.remove('fresh'); if (frameEl) toFrame({ t: 'newsSeen' });
}
function closeNews() { if ($('news').hidden) return; $('news').hidden = true; if (frameEl) frameEl.contentWindow.focus(); }
$('newsBtn').onclick = openNews; $('newsClose').onclick = closeNews;
$('news').onclick = e => { if (e.target === $('news')) closeNews(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeNews(); });
UI18.rows($('uiRows'));
const closeSet = () => { $('set').hidden = true; };
$('setBtn').onclick = () => { $('set').hidden = false; $('setClose').focus(); }; $('setClose').onclick = closeSet;
$('set').onclick = e => { if (e.target === $('set')) closeSet(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeSet(); });
/* 每款遊戲放在獨立框架裡跑。連線都由這裡代收代送，遊戲本身只管自己的規則 */
let lastMap;      // 地圖是每款共用的：換遊戲時沿用目前選的那張
let frameEl = null, frameKind = '', frameReady = false, frameQ = [], onFrame = () => {}, switchGame = () => {}, keeps = {};
const closeFrames = but => { for (const f of document.querySelectorAll('.gameFrame')) if (f !== but) f.remove(); if (!but) { frameEl = null; frameReady = false; frameQ = []; } };
const toFrame = m => { if (frameReady) frameEl.contentWindow.postMessage(m, '*'); else frameQ.push(m); };
function openFrame(k, init) {
  /* 舊的先留在畫面上。新的在背後（透明）把待機室畫好，說 shown 了才淡入換上，不會閃一下空白 */
  if (frameEl) { frameEl.removeAttribute('id'); if (!frameEl.classList.contains('show')) frameEl.remove(); }
  frameReady = false; frameQ = []; frameKind = k;
  frameEl = document.createElement('iframe'); frameEl.id = 'gameFrame'; frameEl.className = 'gameFrame'; frameEl.title = GAMES[k].name; frameEl.allow = 'fullscreen; autoplay';
  frameEl.srcdoc = $(GAMES[k].src).textContent.replaceAll('<\\/script', '</' + 'script'); document.body.append(frameEl);
  toFrame({ t: 'init', k, news: newsNew(), games: Object.entries(GAMES).map(([k, g]) => ({ k, name: g.name, desc: g.desc, cover: g.cover })), keep: keeps[k], map: lastMap, shots: MAPSHOTS, ...init }); frameEl.onload = () => frameEl.contentWindow.focus();
}
function showFrame(f) {
  if (f !== frameEl || f.classList.contains('show')) return;
  f.classList.add('show'); f.contentWindow.focus(); setTimeout(() => { if (f === frameEl) closeFrames(f); }, 180);
}
addEventListener('message', e => {
  if (e.data && e.data.ghost && e.data.game && [...document.querySelectorAll('.gameFrame')].some(f => f.contentWindow === e.source)) return switchGame(e.data.game);      // 還沒換好時又點了別款，舊畫面上的點擊也要算
  if (!frameEl || e.source !== frameEl.contentWindow || !e.data || !e.data.ghost) return;
  if (e.data.leave) return leaveRoom();
  if ('news' in e.data) return e.data.news ? openNews() : closeNews();
  if (e.data.keep) { keeps[frameKind] = e.data.keep; const c = e.data.keep.c; if (c && Number.isFinite(c.map)) lastMap = c.map; return; }
  if (e.data.shown) return showFrame(frameEl);
  if (e.data.copy) return copyText(e.data.copy === 'link' ? roomLink() : codeNow());
  if (e.data.ready) { frameReady = true; for (const m of frameQ) toFrame(m); frameQ = []; const f = frameEl; setTimeout(() => showFrame(f), 1500); } else onFrame(e.data);
});
class FrameGame {
  constructor(k, code, to) {
    this.humans = {}; this.k = k; openFrame(k, { host: true, me: 'host', code });
    onFrame = d => { const m = { t: 'g', k, m: d.m || d.all }; if (d.to) to(d.to, m); else if (d.all) for (const id in this.humans) if (id !== 'host') to(id, m); };
  }
  addHuman(id, name, key) { this.humans[id] = { id, key, name }; toFrame({ t: 'add', id, key, name: String(name || '玩家').slice(0, 8) }); }
  removeHuman(id) { delete this.humans[id]; toFrame({ t: 'left', id }); }
  onMsg(id, m) { if (m.t === 'pong') toFrame({ t: 'ping', id, n: Math.round(performance.now() - m.n) }); else if (m.t === 'g' && m.k === this.k) toFrame({ t: 'from', id, m: m.m }); }
}
/* 離開房間、回到選單。房主離開等於關房，朋友會一起回到選單 */
let cleanup = [], farewell = () => {};
function leaveRoom(msg = '') {
  lastRoom.set(''); sess++; recon(''); farewell(); farewell = () => {}; for (const f of cleanup) f(); cleanup = [];
  myId = null; isHost = false; game = null; roomCode = ''; send = () => {}; onFrame = () => {};
  closeFrames(); switchGame = () => {}; keeps = {}; lastMap = undefined;
  $('result').hidden = true; $('menu').hidden = false; lockMenu(false); say(msg);
}
addEventListener('pagehide', () => farewell());
/* 手機切到別的 App 太久，瀏覽器會把分頁整個收掉：記住房號，重新載入時自動接回去。按離開或房間關了就忘記 */
const lastRoom = { get: () => { try { return sessionStorage.getItem('coop-room') || ''; } catch { return ''; } }, set: v => { try { v ? sessionStorage.setItem('coop-room', v) : sessionStorage.removeItem('coop-room'); } catch { /* 無痕模式可能不能存 */ } } };
function enterGame(code) { closeNews(); $('menu').hidden = true; roomCode = code; document.activeElement?.blur(); }
// 首頁顯示的版號：打包時間（台灣時間），例如 2026/12/29 14:33
document.getElementById('ver').textContent = '版本 ' + verText(VER);
let memTok = '', sess = 0, warn = { s: '', until: 0 };
const newId = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('');
const myTok = () => { memTok = store('coop-tok') || memTok || newId(); store('coop-tok', memTok); return memTok; };      // 讓房主認得「同一個人回來了」
const recon = s => { $('recon').hidden = !s; if (s) $('reconT').textContent = s; };
$('btnGiveUp').onclick = () => leaveRoom();
const oldGuest = '⚠️ 有朋友開的是舊版，請他按 Ctrl+F5 重新整理', oldHost = '⚠️ 你開的是舊版，請按 Ctrl+F5 重新整理，再重新開房';
function hostRoom() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', code = Array.from({ length: 5 }, () => abc[rnd(abc.length)]).join('');
  isHost = true; myId = 'host';
  const toks = {}; warn = { s: '', until: 0 };
  let net = { broadcast() {}, prune() {}, to() {}, leave() {}, age: () => Infinity, drop() {} };
  let k = kind; const to = (id, m) => { if (id === 'host') onServer(JSON.parse(JSON.stringify(m))); else net.to(id, m); };
  enterGame(code);
  game = new FrameGame(k, code, to);
  game.addHuman(myId, myName());
  send = m => game.onMsg(myId, m);
  switchGame = nk => {
    if (!isHost || !game || nk === k || !GAMES[nk]) return;
    const old = Object.values(game.humans); k = kind = nk; store('mini-game', nk);
    for (const h of old) if (h.id !== 'host') to(h.id, { t: 'game', k, code });
    game = new FrameGame(k, code, to); for (const h of old) game.addHuman(h.id, h.name, h.key);
  };
  try {
    net = Net.host('S' + code, VER, {
      onJoin: (id, m) => {
        if (m.v !== VER) { warn = m.v > VER ? { s: oldHost, until: Infinity } : { s: oldGuest, until: performance.now() + 20000 }; return { t: 'ver', v: VER }; }
        let key = String(m.tok || '').slice(0, 40); const dup = key && Object.keys(toks).find(i => toks[i] === key && i !== id);
        if (dup) { if (net.age(dup) < 2500) key = ''; else net.drop(dup); }      // 同一個瀏覽器開兩頁算兩個人；舊連線沒反應了才算回來
        if (Object.keys(game.humans).length >= GAMES[k].max) return { t: 'full', n: GAMES[k].max };
        toks[id] = key; setTimeout(() => { if (!game) return; to(id, { t: 'game', k, code }); game.addHuman(id, m.name, key); }, 0); return null;
      },
      onMsg: (id, m) => game && game.humans[id] && game.onMsg(id, m), onLeave: id => { delete toks[id]; if (game) game.removeHuman(id); }
    });
  } catch (e) { console.error(e); }
  farewell = () => { const n = net; n.broadcast({ t: 'closed' }); setTimeout(() => n.leave(), 300); };
  const t0 = performance.now();
  const nt = setInterval(() => {
    netInfo = Net.status().up ? '✅ 配對服務已連上，把房號給朋友' : inPreview ? '⚠️ 你在預覽畫面裡，這裡不能連線' : performance.now() - t0 < 12000 ? '配對服務連線中…' : '⚠️ 這個網路連不上配對服務，可以先單人玩';
    if (warn.until > performance.now()) netInfo = warn.s;
    toFrame({ t: 'net', s: netInfo }); net.broadcast({ t: 'ping', n: performance.now() });
  }, 1000);
  cleanup.push(() => clearInterval(nt));
  let last = performance.now(), sendT = 0;
  cleanup.push(ticker(1000 / 30, () => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    toFrame({ t: 'tick' }); if ((sendT += dt) > 1) { sendT = 0; net.prune(10000); }
  }));
}
/* 加入房間。back 有值代表斷線後自動重連：最多試 60 秒，每 15 秒重新找一次 */
function joinRoom(back) {
  const re = typeof back === 'string', code = re ? back : $('code').value.trim().toUpperCase();
  if (code.length !== 5) return say('請輸入 5 碼房號');
  if (!re) lockMenu(true);
  const t0 = performance.now(), my = ++sess; let done = false, gone = false, seen = 0, net = null, tries = 0, shaky = false;
  const stop = () => { done = true; clearInterval(wait); const n = net; net = null; if (n) n.leave(); };
  const fail = t => {
    if (done) return; stop(); if (my !== sess) return;
    if (!re) { lockMenu(false); return say(t); }
    lastRoom.set(''); recon(''); closeFrames(); $('resTitle').textContent = '與主機斷線'; $('resText').textContent = t; $('result').hidden = false;
  };
  const badVer = v => {
    const mine = v > VER;
    if (mine && !inPreview) try { history.replaceState(null, '', location.pathname + '?room=' + code + location.hash); } catch { /* 直接開檔案時可能不允許 */ }      // 重新整理後會自動再加入
    fail(mine ? '你開的是舊版。請按 Ctrl+F5 重新整理，再加入一次' : '房主開的是舊版。請他按 Ctrl+F5 重新整理，再重新開房'); return false;
  };
  const lost = () => {
    if (gone || !myId || my !== sess) return; gone = true; const n = net; net = null; if (n) n.leave();
    for (const f of cleanup) f(); cleanup = []; farewell = () => {}; send = () => {}; onFrame = () => {};
    recon('連線中斷，正在重新連線…'); setTimeout(() => { if (my === sess) joinRoom(code); }, 800);
  };
  const enter = id => {
    done = true; clearInterval(wait); store('coop-hard', ''); recon(''); closeFrames(); $('result').hidden = true;
    myId = id; enterGame(code); if (isTouch) lastRoom.set(code); seen = performance.now();
    cleanup.push(ticker(1000, () => {
      const q = performance.now() - seen; if (q > 9000) return lost();
      if (q > 3500) { shaky = true; recon('連線不穩，等待恢復…'); }
    }), () => { gone = true; });
    farewell = () => { send({ t: 'bye' }); const n = net; setTimeout(() => n && n.leave(), 300); };
  };
  const connect = () => {
    tries++;
    net = Net.join('S' + code, { name: myName(), v: VER, tok: myTok() }, {
      onHost: v => v === VER || badVer(v),
      onReady: f => { send = f; },
      onMsg: m => {
        if (gone || my !== sess) return; seen = performance.now(); if (shaky) { shaky = false; recon(''); }
        if (m.t === 'closed') return leaveRoom('房主已關閉房間');
        if (m.t === 'ping') return send({ t: 'pong', n: m.n });
        if (m.t === 'ver') return badVer(m.v);
        if (m.t === 'full') return fail('房間已滿（最多 ' + (m.n || 8) + ' 位玩家）');
        if (m.t === 'you') return enter(m.id);
        onServer(m);
      },
      onLost: () => { if (done) lost(); }
    });
  };
  /* 手機回到前景時，舊的配對連線可能已經死了：接不回去就整頁重來一次 */
  const hard = () => { if (!isTouch || inPreview || lastRoom.get() !== code || store('coop-hard') === code) return false; store('coop-hard', code); location.reload(); return true; };
  const wait = setInterval(() => {
    if (my !== sess) return stop();
    const s = Math.round((performance.now() - t0) / 1000), up = Net.status().up;
    if (re) recon('連線中斷，正在重新連線… ' + s + ' 秒'); else say((up ? '尋找房間中… ' : '連線配對服務中… ') + s + ' 秒');
    if (re && s >= 22 && hard()) return;
    if (s >= (re ? 60 : 40)) return fail(re ? '試了一分鐘還是連不回去。可以返回大廳，再用房號加入一次' : up ? '找不到主機。請確認房號、主機還開著，而且兩邊都按過 Ctrl+F5' : '這個網路連不上配對服務，請改用手機熱點試試');
    if (re && s >= tries * 15) { const n = net; net = null; tries++; if (n) n.leave(); setTimeout(() => { tries--; if (!done && my === sess) connect(); }, 800); }
  }, 500);
  connect();
}
/* 收到房主的訊息：換遊戲，或轉給目前的遊戲 */
function onServer(m) {
  if (m.t === 'game') {
    if (!GAMES[m.k] || frameEl && frameKind === m.k) return;
    onFrame = d => { if (d.send) send({ t: 'g', k: m.k, m: d.send }); };
    openFrame(m.k, { host: false, me: myId, code: m.code }); toFrame({ t: 'net', s: '已加入房間' });
  } else if (m.t === 'g' && m.k === frameKind) toFrame({ t: 'host', m: m.m });
}
