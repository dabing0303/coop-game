/* ───────── 畫面 ───────── */
const ctx = cv.getContext('2d'); let scale = 1;
function resize() { const s = Math.min(innerWidth / CFG.W, innerHeight / CFG.H), d = devicePixelRatio || 1; cv.style.width = CFG.W * s + 'px'; cv.style.height = CFG.H * s + 'px'; cv.width = CFG.W * s * d; cv.height = CFG.H * s * d; scale = s * d; }
addEventListener('resize', resize); resize();
const circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };
const line = (...p) => { ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); };
function bar(x, y, w, h, k, c) { ctx.fillStyle = '#000a'; ctx.fillRect(x, y, w, h); ctx.fillStyle = c; ctx.fillRect(x, y, w * clamp(k, 0, 1), h); }
function text(s, x, y, size, c = '#eef1f5', align = 'center', edge) { ctx.font = size + 'px "Microsoft JhengHei","PingFang TC",sans-serif'; ctx.textAlign = align; if (edge) { ctx.strokeStyle = '#000b'; ctx.lineWidth = 3; ctx.strokeText(s, x, y); } ctx.fillStyle = c; ctx.fillText(s, x, y); }
const OB = { x: ['#7d5630', '#b98f5e'], t: ['#1f3a24', '#4f8a4c'], r: ['#4a4d52', '#8c9299'], p: ['#5c5f66', '#a7abb3'], c: ['#4b4f8a', '#a9b4ff'], h: ['#6d5a48', '#b59a7c'], w: ['#5e5b54', '#a39d8f'] };
const deadNow = z => snap && snap.sg > 0 && !info.keep[snap.sg - 1].includes(z), dying = z => snap && snap.sg < 5 && !info.keep[snap.sg].includes(z) && !deadNow(z);
function drawWorld() {
  const x0 = cam.x - CFG.W / 2, y0 = cam.y - CFG.H / 2;
  const X = Math.max(0, x0 - 30), Y = Math.max(0, y0 - 30), W = Math.min(SIZE, x0 + CFG.W + 30) - X, H = Math.min(SIZE, y0 + CFG.H + 30) - Y, k = groundCv.width / SIZE, T = performance.now() / 1000;
  const coast = Math.min(x0, y0, SIZE - x0 - CFG.W, SIZE - y0 - CFG.H) < 640;
  if (coast) {                                                                                      // 海：越靠岸越淺，岸邊有浪
    ctx.fillStyle = '#1d4561'; ctx.fillRect(x0 - 30, y0 - 30, CFG.W + 60, CFG.H + 60); ctx.lineJoin = 'round';
    for (const [w, c] of [[330, '#24536f'], [210, '#2d667f'], [110, '#3d8093']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(coastPath); }
    ctx.strokeStyle = '#ffffff1f'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let gy = Math.floor(y0 / 130); gy * 130 < y0 + CFG.H; gy++) for (let gx = Math.floor(x0 / 130); gx * 130 < x0 + CFG.W; gx++) { const h = Math.imul(gx * 73856093 ^ gy * 19349663, 0x5bd1e995) >>> 0, x = gx * 130 + (h >>> 3) % 90 + Math.sin(T * 0.7 + h % 7) * 9, y = gy * 130 + (h >>> 11) % 110; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 7, x + 18, y); ctx.quadraticCurveTo(x + 27, y - 7, x + 36, y); } ctx.stroke();
    ctx.strokeStyle = '#ffffff40'; ctx.lineWidth = 46 + 12 * Math.sin(T * 1.3); ctx.stroke(coastPath); ctx.strokeStyle = '#e9f6f7c0'; ctx.lineWidth = 15 + 5 * Math.sin(T * 1.3 + 1); ctx.stroke(coastPath);
    ctx.save(); ctx.clip(coastPath);
  }
  if (W > 0 && H > 0) ctx.drawImage(groundCv, X * k, Y * k, W * k, H * k, X, Y, W, H);
  drawChunks(x0, y0); if (coast) ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; for (const [d, w, o] of [[[9, 210, 16, 140], 2, 9], [[14, 260, 7, 120], 2, 31], [[11, 170, 19, 300], 2, -27], [[8, 330], 2, -44]]) { ctx.save(); ctx.translate(world.flip ? o : 0, world.flip ? 0 : o); ctx.setLineDash(d); ctx.lineDashOffset = -T * 46; ctx.strokeStyle = '#d9f3f44c'; ctx.lineWidth = w; if (coast) ctx.clip(coastPath); ctx.stroke(flowPath); ctx.restore(); } ctx.restore();
  for (const b of world.bridges) if (Math.abs(b.x - cam.x) < 900 && Math.abs(b.y - cam.y) < 600) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.beginPath(); ctx.rect(-b.L / 2, -42, b.L, 84); ctx.clip(); ctx.rotate(-b.a); ctx.translate(-b.x, -b.y); drawChunks(x0, y0, 1); ctx.restore(); }
  for (let z = 0; z < 16; z++) if (deadNow(z)) { ctx.fillStyle = '#8a1220a8'; ctx.fill(zonePath[z]); }
  for (let z = 0; z < 16; z++) if (dying(z)) { ctx.save(); ctx.clip(zonePath[z]); ctx.strokeStyle = snap.ct < 15 && performance.now() % 600 < 300 ? '#ff4d4d' : '#ff4d4d88'; ctx.lineWidth = 16; ctx.stroke(zonePath[z]); ctx.restore(); }
}
function seenIn(g) {
  const s = new Set(), x0 = Math.max(0, Math.floor((cam.x - CFG.W / 2 - 50) / CELL)), x1 = Math.min(GN - 1, Math.floor((cam.x + CFG.W / 2 + 50) / CELL)), y0 = Math.max(0, Math.floor((cam.y - CFG.H / 2 - 50) / CELL)), y1 = Math.min(GN - 1, Math.floor((cam.y + CFG.H / 2 + 50) / CELL));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (const o of g[y * GN + x]) s.add(o);
  return s;
}
