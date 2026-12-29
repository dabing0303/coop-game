/* ───────── 玩家端 ───────── */
let world = null, info = null, snap = null, playing = false, items = new Map(), arrows = [], fxs = [], feed = [], lavas = [], shake = 0, ouchA = null, ouchT = 0, bigMap = false, toast = null;
const buf = [], cam = { x: 0, y: 0 };
const me = { x: 0, y: 0, a: 0, w: 0, vx: 0, vy: 0, act: null, rec: 0, atk: 0, dx: 1, dy: 0, has: 0, med: 0, arm: 0, sl: [0, 0, 0, 0], cur: 0, heal: 0 };
const myBag = () => [me.has, me.med, me.arm, me.sl];
const alive = () => playing && snap && snap.me && snap.me[1] === 0 && !isLost;
const focused = () => playing && snap && info && snap.f === info.me;
const tell = (s, c = '#ffd35c', t = 3) => { toast = { s, c, until: performance.now() + t * 1000 }; };

function onServer(m) {
  if (m.t === 'game') { if (GAMES[m.k] && GAMES[m.k].src && !(frameEl && frameKind === m.k)) { onFrame = d => { if (d.send) send({ t: 'g', k: m.k, m: d.send }); }; openFrame(m.k, { host: false, me: myId, code: m.code }); toFrame({ t: 'net', s: '已加入房間' }); } return; }
  if (m.t === 'g') { if (m.k === frameKind) toFrame({ t: 'host', m: m.m }); return; }
  if (m.t === 'l') { if (playing) { playing = false; snap = null; world = null; $('result').hidden = true; } drawLobby(m); return; }
  if (m.t === 'go') {
    info = m; world = new World(m.seed); makeMap(); items = new Map(m.items.map(o => [o[0], { k: o[1], x: o[2], y: o[3] }])); arrows = []; fxs = []; feed = []; lavas = []; buf.length = 0; snap = null; playing = true;
    if (m.pos) Object.assign(me, { x: m.pos[0], y: m.pos[1], w: 0, vx: 0, vy: 0, act: null, rec: 0, atk: 0, has: 0, med: 0, arm: 0, sl: [0, 0, 0, 0], cur: 0, heal: 0 });
    cam.x = me.x; cam.y = me.y; $('lobby').hidden = true; $('result').hidden = true; $('room').hidden = false;
    const z = world.zone(me); tell(`你在 ${BIOMES[world.biome[z]].name}：${BIOMES[world.biome[z]].tip}`, '#fff', 5); return;
  }
  if (!playing) return;
  if (m.t === 's') { m.at = performance.now(); m.mm = new Map(m.es.map(e => [e[0], { i: e[0], x: e[1], y: e[2], a: e[3], hp: e[4], st: e[5], w: e[6], act: e[7], k: e[8], rev: e[9], arm: e[10] }])); snap = m; buf.push(m); while (buf.length > 20) buf.shift(); if (m.me) { me.has = m.me[2]; me.med = m.me[4]; me.arm = m.me[5]; syncSlots(m.me[6]); } }
  else if (m.t === 'it') { if (m.a) items.set(m.a[0], { k: m.a[1], x: m.a[2], y: m.a[3] }); else items.delete(m.d); }
  else if (m.t === 'got') { tell(`撿到${ITEM[m.k].name}` + (m.k < 4 ? '' : `，受到的傷害 -${ITEM[m.k].cut * 100}%`)); }
  else if (m.t === 'fx' && m.i !== info.me) { if (m.k === 2) arrows.push({ x: m.x, y: m.y, a: m.a, left: WEAPON[2].range, i: m.i }); else swing(m.x, m.y, m.a, m.k); }
  else if (m.t === 'hit') { fxs.push({ k: 'num', x: m.x + rnd(20) - 10, y: m.y - 20, s: m.dn ? '擊倒！' : String(m.d), big: m.dn, life: 0.7, max: 0.7 }); }
  else if (m.t === 'ouch') { ouchA = m.a; ouchT = 0.8; shake = 0.25; }
  else if (m.t === 'lava') lavas.push({ ...m, max: m.s, left: m.s });
  else if (m.t === 'kill') { feed.push({ v: m.v, k: m.k, n: m.n, at: performance.now() }); if (feed.length > 6) feed.shift(); }
  else if (m.t === 'out') showResult(`第 ${m.rank} 名`, m.kills.map(k => `${k[0]}　擊殺 ${k[1]}`).join('\n'));
  else if (m.t === 'end') { const win = info.me >= 0 && info.teams[info.me] === m.team; showResult(win ? '大吉大利，拿下第一！' : '比賽結束', (win ? '' : '獲勝隊伍\n') + m.who.map(k => `${k[0]}　擊殺 ${k[1]}`).join('\n')); }
}
function showResult(t, s) { $('resTitle').textContent = t; $('resText').textContent = s; $('result').hidden = false; $('btnBack').hidden = !isHost; $('btnWatch').hidden = false; $('btnWatch').textContent = t === '暫停選單' ? '繼續遊戲' : '繼續觀戰'; }
const swing = (x, y, a, w) => fxs.push({ k: 'stab', fist: !w, x, y, a, r: WEAPON[w].reach + 8, life: 0.16, max: 0.16 });
function view() {
  const t = performance.now() - CFG.delay; let a = buf[0], b = buf[buf.length - 1];
  for (let i = buf.length - 1; i > 0; i--) if (buf[i - 1].at <= t) { a = buf[i - 1]; b = buf[i]; break; }
  const k = b.at > a.at ? clamp((t - a.at) / (b.at - a.at), 0, 1) : 1;
  return [...b.mm.values()].map(n => { const o = a.mm.get(n.i); return o && dist(o, n) < 200 ? { ...n, x: o.x + (n.x - o.x) * k, y: o.y + (n.y - o.y) * k } : n; });
}

const keys = {}, mouse = { x: 720, y: 405, l: false, tap: 0 };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (myId && (e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault();
  if (e.repeat) return;
  keys[e.code] = true;
  if (e.code === 'KeyM') bigMap = !bigMap;
  if (e.code === 'Tab') e.preventDefault();
  if (e.code === 'KeyE') grab();
  const slot = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code); if (slot >= 0) pickSlot(slot);
  if (e.code === 'KeyG' && !e.repeat) throwHeld();
});
/* 1～4 或滾輪選一格，左鍵使用手上那個，G 丟掉手上那個 */
const hold = () => { const w = me.sl[me.cur]; if (me.w !== w) { me.w = w; me.act = null; me.heal = 0; me.atk = Math.max(me.atk, 0.15); } };
function pickSlot(i) { if (alive() && i !== me.cur) { me.cur = i; hold(); sendPos(); } }
const rollSlot = d => pickSlot((me.cur + d + 4) % 4);
function throwHeld() { const k = me.sl[me.cur]; if (!alive()) return; if (!k) return tell('手上沒有東西可以丟'); sendPos(); send({ t: 'drop', k }); }
/* 主機傳來最新的 4 格；不會自動換手上的東西 */
function syncSlots(sl) { me.sl = sl; hold(); }
/* 腳邊最近、撿得起來的東西 */
function reachItem() { let b = null, bd = 58; for (const [id, o] of items) { const d = dist(me, o) + (fits(myBag(), o.k) ? 0 : 30); if (dist(me, o) < 58 && d < bd + 30) { bd = d - 30; b = { id, ...o }; } } return b; }
function grab() { if (!alive()) return; const o = reachItem(); if (!o) return; if (fits(myBag(), o.k)) { sendPos(); send({ t: 'pick', id: o.id, s: me.cur }); } else tell(full(myBag(), o.k) ? '4 格都滿了，先選一樣按 G 丟掉' : o.k === 3 ? `醫療包最多帶 ${CFG.stack} 個` : `已經有${ITEM[o.k].name}了`, '#ff8a80'); }
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.l = false; });
addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * CFG.W; mouse.y = (e.clientY - r.top) / r.height * CFG.H; });
cv.addEventListener('mousedown', e => { if (e.button === 0) { mouse.l = true; mouse.tap = performance.now() + 150; } });
addEventListener('mouseup', e => { if (e.button === 0) mouse.l = false; });
let rollAt = 0;
addEventListener('wheel', e => { const n = performance.now(); if (!playing || !e.deltaY || n - rollAt < 70) return; rollAt = n; rollSlot(e.deltaY > 0 ? 1 : -1); }, { passive: true });      // 觸控板一次會送很多下，間隔太近的略過
addEventListener('contextmenu', e => { if (e.target === cv) e.preventDefault(); });

function control(dt) {
  for (const k of ['rec', 'atk']) me[k] = Math.max(0, me[k] - dt);
  if (!alive()) { me.act = null; me.heal = 0; if (snap && snap.me && snap.me[1] === 1) { me.vx = me.vy = 0; } return; }
  me.a = Math.atan2(mouse.y - (me.y - cam.y + CFG.H / 2), mouse.x - (me.x - cam.x + CFG.W / 2));
  const now = performance.now(), dx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), dy = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0), len = Math.hypot(dx, dy);
  if (len) { me.dx = dx / len; me.dy = dy / len; }
  const bio = world.at(me), sp = len ? CFG.speed * world.pace(me) * (me.heal > 0 ? 0.3 : me.act ? WEAPON[me.act.w].slow : me.rec > 0 ? 0.5 : 1) : 0;
  const tx = me.dx * sp, ty = me.dy * sp, k = bio.ice && !world.ter(me.x, me.y) ? 1 - Math.exp(-dt * 2.6) : 1;     // 雪原：慢慢加速、慢慢停
  me.vx += (tx - me.vx) * k; me.vy += (ty - me.vy) * k;
  world.move(me, me.vx * dt, me.vy * dt, CFG.r);
  if (me.heal > 0) { if ((me.heal -= dt) <= 0) { me.heal = 0; me.atk = 0.3; send({ t: 'heal' }); } return; }      // 換別格可取消補血
  if (me.act) {
    if ((me.act.t -= dt) <= 0) {
      const w = me.act.w; me.act = null; me.rec = WEAPON[w].rec; sendPos(); send({ t: 'atk', w, a: +me.a.toFixed(3) });
      if (w === 2) arrows.push({ x: me.x, y: me.y, a: me.a, left: WEAPON[2].range, i: info.me }); else swing(me.x, me.y, me.a, w);
    }
  } else if ((mouse.l || mouse.tap > now) && me.atk <= 0 && me.rec <= 0) {
    if (me.w === 3) { mouse.tap = 0; me.atk = 0.3; if (snap.me[0] >= CFG.hp) tell('血量已滿'); else me.heal = CFG.healTime; return; }
    const w = WEAPON[me.w]; me.act = { w: me.w, t: w.wind, w0: w.wind }; me.atk = w.rate; mouse.tap = 0; }
}
const sendPos = () => send({ t: 'pos', x: Math.round(me.x), y: Math.round(me.y), a: +me.a.toFixed(2), w: me.w, c: me.heal > 0 ? +(3 - me.heal / CFG.healTime).toFixed(2) : me.act ? +(1 - me.act.t / me.act.w0).toFixed(2) : 0 });
function moveArrows(dt, es) {
  for (const o of arrows) {
    let s = Math.min(o.left, WEAPON[2].spd * dt); o.left -= s;
    while (s > 0 && o.left > 0) { const k = Math.min(10, s); s -= k; o.x += Math.cos(o.a) * k; o.y += Math.sin(o.a) * k; if (world.solid(o.x, o.y) || es.some(q => q.st < 2 && info.teams[q.i] !== info.teams[o.i] && dist(q, o) < CFG.r + 4)) o.left = 0; }
  }
  arrows = arrows.filter(o => o.left > 0);
}
