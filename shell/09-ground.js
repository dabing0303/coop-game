/* ───────── 地面：切成小塊先畫好，走到哪貼到哪 ───────── */
const CH = 600, CS = 1.25, chunks = new Map();
const hash = (x, y) => { let h = Math.imul(x * 73856093 ^ y * 19349663, 0x5bd1e995); h ^= h >>> 15; return Math.imul(h, 0x27d4eb2d) >>> 0; };
const tuftG = (g, c, k = 1) => { for (const [x, h] of [[-5, 9], [-1, 14], [4, 10]]) seg(g, c, 2 * k, x * 0.5 * k, 0, x * k, -h * k); };
const pebb = (g, f, c, n = 3) => { for (let i = 0; i < n; i++) { const x = (f() - 0.5) * 34, y = (f() - 0.5) * 24, r = 3 + f() * 4; poly(g, jag(5, f, f() * 6, r * 0.8, r * 1.2).map(p => [p[0] + x + 1.5, p[1] + y + 2.5]), '#0003'); poly(g, jag(5, f, f() * 6, r * 0.8, r * 1.2).map(p => [p[0] + x, p[1] + y]), c); } };
const flowers = (g, f, cs) => { for (let i = 0; i < 4; i++) { const x = (f() - 0.5) * 40, y = (f() - 0.5) * 30, c = cs[Math.floor(f() * cs.length)]; seg(g, '#4f8a43', 1.6, x, y + 7, x, y); poly(g, star(x, y, 5, 2.2, 5, f()), c); g.fillStyle = '#fff3b0'; g.fillRect(x - 1, y - 1, 2.4, 2.4); } };
const crack = (g, f, c, w = 2) => { let a = f() * 6.28, x = 0, y = 0; const P = [0, 0]; for (let i = 0; i < 5; i++) { a += (f() - 0.5) * 1.5; x += Math.cos(a) * 14; y += Math.sin(a) * 14; P.push(x, y); } seg(g, c, w, ...P); seg(g, c, w * 0.7, P[4], P[5], P[4] + (f() - 0.5) * 34, P[5] + (f() - 0.5) * 34); };
const skull = (g) => { poly(g, [[-7, -6], [7, -6], [8, 2], [4, 5], [4, 10], [-4, 10], [-4, 5], [-8, 2]], '#ddd3b6', '#8d8263', 1.5); g.fillStyle = '#3a3426'; g.fillRect(-5, -2, 4, 4); g.fillRect(1.5, -2, 4, 4); };
const puddle = (g, f, c, d) => { const P = jag(7, f, 0, 14, 28).map(p => [p[0], p[1] * 0.6]); poly(g, P, c, d, 2); seg(g, '#ffffff40', 1.6, -9, -3, 3, -4); };
const DECAL = [
  (g, f, v) => v < 4 ? flowers(g, f, ['#ff9db0', '#ffd86b', '#ffffff', '#a9b6ff']) : v < 8 ? tuftG(g, '#6fa453', 1.1) : pebb(g, f, '#8a9185'),
  (g, f, v) => { if (v < 3) for (const [x, y] of [[-8, 2], [3, -3], [9, 6]]) { g.fillStyle = '#e9dfc8'; g.fillRect(x - 1.5, y, 4, 7); poly(g, [[x - 7, y + 2], [x, y - 6], [x + 8, y + 2]], '#c94f43', '#6e241d', 1); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 3, 2, 2); } else if (v < 7) for (let i = 0; i < 7; i++) { const x = (f() - 0.5) * 48, y = (f() - 0.5) * 36, a = f() * 6; poly(g, [[x - 5 * Math.cos(a), y - 5 * Math.sin(a)], [x + 2.4 * Math.sin(a), y - 2.4 * Math.cos(a)], [x + 5 * Math.cos(a), y + 5 * Math.sin(a)], [x - 2.4 * Math.sin(a), y + 2.4 * Math.cos(a)]], ['#a86f35', '#c4923f', '#7f9a45'][i % 3]); } else tuftG(g, '#4d8a4a', 1.3); },
  (g, f, v) => { if (v < 5) for (let i = 0; i < 3; i++) { g.strokeStyle = i % 2 ? '#e2c48a66' : '#5f4a2a55'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-34, i * 11 - 10); g.quadraticCurveTo(-12, i * 11 - 21, 6, i * 11 - 10); g.quadraticCurveTo(22, i * 11 - 1, 38, i * 11 - 10); g.stroke(); } else if (v < 6) skull(g); else if (v < 8) tuftG(g, '#b59a52', 1.1); else pebb(g, f, '#b8925a'); },
  (g, f, v) => { if (v < 5) { const P = jag(7, f, 0, 15, 28); poly(g, P.map(p => [p[0] + 3, p[1] * 0.55 + 4]), '#6d849855'); poly(g, P.map(p => [p[0], p[1] * 0.55]), '#dfeaf3'); poly(g, P.map(p => [p[0] * 0.6 - 3, p[1] * 0.32 - 2]), '#ffffff'); } else if (v < 8) for (let i = 0; i < 5; i++) { g.fillStyle = '#64798c66'; g.beginPath(); g.ellipse(-32 + i * 16, (i % 2 ? 5 : -5), 5, 3, 0.1, 0, 7); g.fill(); } else crack(g, f, '#d9ecf799', 1.8); },
  (g, f, v) => v < 4 ? puddle(g, f, '#2b3a2c', '#54634066') : v < 8 ? tuftG(g, '#74854a', 1.5) : (puddle(g, f, '#2b3a2c', '#54634066'), poly(g, [[-2, 0], [9, -6], [12, 3], [3, 7]], '#5f8f45'), poly(g, star(5, 0, 4, 1.8, 5, 0), '#ffc2dc')),
  (g, f, v) => { if (v < 5) { g.shadowColor = '#ff5a1e'; g.shadowBlur = 9; crack(g, f, '#ff7a2ecc', 2.4); g.shadowBlur = 0; } else if (v < 8) pebb(g, f, '#2a1f1d', 4); else poly(g, jag(8, f, 0, 14, 32).map(p => [p[0], p[1] * 0.7]), '#1b111099'); },
  (g, f, v) => { if (v < 5) for (let i = 0; i < 4; i++) { const x = (i % 2) * 24 - 24 + f() * 4, y = (i >> 1) * 20 - 20 + f() * 4; g.fillStyle = '#00000030'; g.fillRect(x + 1, y + 2, 21, 17); g.fillStyle = f() < 0.5 ? '#6f6b62' : '#7c786e'; g.fillRect(x, y, 21, 17); } else if (v < 7) tuftG(g, '#7d8d52', 1.1); else if (v < 9) crack(g, f, '#2c2a2688'); else pebb(g, f, '#8f897d', 5); },
  (g, f, v) => { if (v < 3) puddle(g, f, '#47565f', '#77858c55'); else if (v < 6) tuftG(g, '#72854e'); else if (v < 8) crack(g, f, '#2f2c2877'); else pebb(g, f, '#837d73', 4); },
  (g, f, v) => { if (v < 2) skull(g); else if (v < 4) { seg(g, '#cfc6aa', 4, -12, -5, 12, 6); seg(g, '#cfc6aa', 4, -11, 7, 11, -7); } else if (v < 7) tuftG(g, '#5a614f', 1.2); else if (v < 8) { for (const x of [-6, 3]) { g.fillStyle = '#e6ddc4'; g.fillRect(x, -2, 5, 9); poly(g, [[x + 0.5, -3], [x + 2.5, -10], [x + 4.5, -3]], '#ffb84a'); } } else crack(g, f, '#15161a88'); },
  (g, f, v) => { if (v < 3) { const n = 6; for (let i = 0; i < n; i++) { g.fillStyle = '#5b3f25'; g.fillRect(-46 + i * 17, -14, 7, 28); } for (const y of [-9, 6]) { g.fillStyle = '#23262b'; g.fillRect(-52, y + 1.5, 106, 4); g.fillStyle = '#9aa2ad'; g.fillRect(-52, y, 106, 2.4); } } else if (v < 5) { pebb(g, f, '#6b6258', 3); for (let i = 0; i < 3; i++) poly(g, star((f() - 0.5) * 26, (f() - 0.5) * 18, 5, 2, 4, 0), '#ffd35c'); } else if (v < 8) pebb(g, f, '#5f574e', 6); else crack(g, f, '#1d191588'); },
  (g, f, v) => { if (v < 3) { poly(g, star(0, 0, 11, 4.6, 5, f()), '#e8734a', '#a8472a', 1.4); g.fillStyle = '#ffc0a0'; g.fillRect(-1.5, -1.5, 3, 3); } else if (v < 6) for (let i = 0; i < 3; i++) { const x = (f() - 0.5) * 36, y = (f() - 0.5) * 24; poly(g, [[x - 6, y - 2], [x - 3, y - 6], [x + 3, y - 6], [x + 6, y - 2], [x, y + 5]], ['#ffe3d3', '#f6c9d6', '#fff6df'][i], '#b08f74', 1); seg(g, '#b08f7488', 1, x, y + 4, x, y - 5); } else if (v < 8) for (let i = 0; i < 5; i++) { g.fillStyle = '#7d683f66'; g.beginPath(); g.ellipse(-32 + i * 16, (i % 2 ? 5 : -5), 5, 3, 0.1, 0, 7); g.fill(); } else pebb(g, f, '#d8c596', 4); },
  (g, f, v) => { if (v < 6) for (let i = 0; i < 6; i++) { const x = (f() - 0.5) * 50, y = (f() - 0.5) * 36, a = f() * 6.28, c = Math.cos(a) * 8, s = Math.sin(a) * 8; poly(g, [[x - c, y - s], [x - s * 0.22, y + c * 0.22], [x + c, y + s], [x + s * 0.22, y - c * 0.22]], ['#86b45a', '#b9c96a', '#5f8f45'][i % 3]); } else if (v < 8) tuftG(g, '#6d9c50', 1.2); else pebb(g, f, '#8b938a', 4); },
  (g, f, v) => { if (v < 5) for (let i = 0; i < 4; i++) { seg(g, '#4a3f1f88', 4, -42, i * 12 - 18, 42, i * 12 - 18); seg(g, '#8f8248aa', 1.8, -42, i * 12 - 21, 42, i * 12 - 21); if (i % 2) for (let x = -34; x < 40; x += 17) poly(g, star(x, i * 12 - 20, 5, 2.4, 5, x), '#6f9a42'); } else if (v < 7) { for (const [x, y] of [[-9, 0], [8, 5]]) { poly(g, ngon(x, y, 9, 7), '#e08432', '#8d4a17', 1.6); seg(g, '#b8621f', 1.4, x, y - 7, x, y + 7); g.fillStyle = '#5f7f38'; g.fillRect(x - 1.5, y - 12, 3, 5); } } else if (v < 9) tuftG(g, '#a99a4c', 1.2); else pebb(g, f, '#8a7d4e'); },
  (g, f, v) => { if (v < 5) { g.fillStyle = '#00000030'; g.fillRect(-20, -18, 44, 44); g.fillStyle = '#75705a'; g.fillRect(-23, -22, 44, 44); g.strokeStyle = '#59553f'; g.lineWidth = 2; g.strokeRect(-17, -16, 32, 32); poly(g, ngon(-1, 0, 11, 4), null, '#59553f', 2); if (f() < 0.5) crack(g, f, '#45422f'); } else if (v < 8) tuftG(g, '#7d8a50', 1.2); else pebb(g, f, '#938c75', 4); },
  (g, f, v) => { if (v < 3) puddle(g, f, '#56702b', '#6f8f3a88'); else if (v < 6) for (const x of [-7, 4]) { g.fillStyle = '#d9d2bb'; g.fillRect(x, 0, 3.4, 7); poly(g, [[x - 5, 1], [x + 1.5, -6], [x + 8, 1]], '#a14fb0', '#5b2a66', 1); } else if (v < 7) skull(g); else if (v < 9) tuftG(g, '#8a9a45', 1.2); else pebb(g, f, '#6d7755'); },
  (g, f, v) => { if (v < 5) for (let i = 0; i < 3; i++) { const x = (f() - 0.5) * 34, y = (f() - 0.5) * 20, h = 9 + f() * 8; poly(g, [[x - 4, y], [x - 1, y - h], [x + 4, y - 1], [x, y + 3]], ['#a9b4ff', '#8fe0ff', '#d3a9ff'][i], '#2c2f66', 1.2); } else if (v < 8) for (let i = 0; i < 5; i++) { const x = (f() - 0.5) * 50, y = (f() - 0.5) * 40; poly(g, star(x, y, 4, 1, 4, 0), '#c9d4ffaa'); } else pebb(g, f, '#6a6fa8', 4); }
];
const zoneTile = (x, y) => x < 0 || y < 0 || x >= SIZE || y >= SIZE ? 16 : world.tile[Math.floor(y / TC) * TN + Math.floor(x / TC)];
function makeChunk(cx, cy) {
  const c = canvasOf((CH + 2) * CS, (CH + 2) * CS), g = c.getContext('2d'), X = cx * CH - 1, Y = cy * CH - 1, W = CH + 2, k = groundCv.width / SIZE; g.scale(CS, CS); g.translate(-X, -Y); g.lineJoin = 'round';
  const sx = Math.max(0, X), sy = Math.max(0, Y), sw = Math.min(SIZE, X + W) - sx, sh = Math.min(SIZE, Y + W) - sy; g.drawImage(groundCv, sx * k, sy * k, sw * k, sh * k, sx, sy, sw, sh);
  const cells = (s, m, fn) => { for (let gy = Math.floor((Y - m) / s); gy * s < Y + W + m; gy++) for (let gx = Math.floor((X - m) / s); gx * s < X + W + m; gx++) { const h = hash(gx, gy * 3 + s), f = rng(h | 0), x = (gx + f()) * s, y = (gy + f()) * s; fn(x, y, f, h, gx, gy); } };
  /* 大片深淺不同的地塊 */
  cells(230, 130, (x, y, f) => { if (zoneTile(x, y) > 15) return; const r = 60 + f() * 80, P = jag(10, f, 0, r * 0.65, r * 1.1).map(p => [p[0] + x, p[1] * 0.75 + y]); poly(g, P, f() < 0.5 ? '#00000012' : '#ffffff0c'); poly(g, P.map(p => [x + (p[0] - x) * 0.72, y + (p[1] - y) * 0.72]), f() < 0.5 ? '#00000010' : '#ffffff0d'); });
  /* 城鎮廣場、遺跡地板 */
  for (const [bi, R, a, b] of [[7, 360, '#6b655d', '#756f66'], [13, 300, '#6c6852', '#77725b']]) { const z = world.biome.indexOf(bi), m = world.center[z]; for (let gy = Math.floor(Math.max(Y, m.y - R) / 42) - 1; gy * 42 < Math.min(Y + W, m.y + R); gy++) for (let gx = Math.floor(Math.max(X, m.x - R) / 42) - 1; gx * 42 < Math.min(X + W, m.x + R); gx++) { const h = hash(gx, gy + 99), x = gx * 42, y = gy * 42, d = Math.hypot(x + 21 - m.x, y + 21 - m.y); if (d > R - (h % 100) || zoneTile(x + 21, y + 21) !== z) continue; g.fillStyle = '#00000038'; g.fillRect(x, y, 42, 42); g.fillStyle = h & 256 ? a : b; g.fillRect(x + 1.5, y + 1.5, 39, 39); g.fillStyle = '#ffffff14'; g.fillRect(x + 1.5, y + 1.5, 39, 3); if (h % 11 === 0) { g.save(); g.translate(x + 21, y + 21); crack(g, rng(h | 0), '#0000003a', 1.6); g.restore(); } } }
  /* 道路 */
  for (const [w, q] of [[76, '#3a2c1a30'], [62, '#8d7550'], [46, '#9d855d']]) { g.strokeStyle = q; g.lineWidth = w; g.lineCap = 'round'; g.globalAlpha = w === 76 ? 1 : 0.72; g.stroke(roadPath); } g.globalAlpha = 1;
  g.setLineDash([34, 26, 12, 40]); for (const o of [-13, 13]) { g.save(); g.translate(o * 0.7, o * 0.7); g.strokeStyle = '#6d583855'; g.lineWidth = 4; g.stroke(roadPath); g.restore(); } g.setLineDash([]);
  /* 小東西 */
  cells(112, 60, (x, y, f, h) => { const z = zoneTile(x, y); if (z > 15 || f() < 0.2 || world.gapAt(x, y) < 2) return; g.save(); g.translate(x, y); DECAL[world.biome[z]](g, f, Math.floor(f() * 10)); g.restore(); });
  /* 河 */
  for (const [w, q] of [[34, '#4a3f2a66'], [18, '#b9a273']]) { g.strokeStyle = q; g.lineWidth = w; g.stroke(riverPath); } g.fillStyle = '#2f7590'; g.fill(riverPath); g.save(); g.clip(riverPath); g.strokeStyle = '#4b95a9'; g.lineWidth = 30; g.stroke(riverPath); g.strokeStyle = '#a9dbe0aa'; g.lineWidth = 7; g.stroke(riverPath);
  cells(90, 30, (x, y, f, h) => { if (world.river(x, y) < -20 && h % 3 === 0) pebb(g, f, '#5b8794', 3); }); g.restore();
  cells(64, 20, (x, y, f, h) => { const d = world.river(x, y); if (d > 4 && d < 26 && zoneTile(x, y) < 16 && world.ter(x, y) !== 1 && h % 2) { g.save(); g.translate(x, y); h % 5 ? tuftG(g, '#7f9a55', 1.3) : pebb(g, f, '#a39a86', 3); g.restore(); } });
  /* 橋 */
  for (const b of world.bridges) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); const L = b.L / 2, H = 42; g.fillStyle = '#0005'; g.fillRect(-L + 4, -H + 12, b.L, H * 2); g.fillStyle = '#4d331d'; g.fillRect(-L, -H, b.L, H * 2); for (let x = -L; x < L - 3; x += 13) { g.fillStyle = Math.abs(Math.round(x)) % 3 ? '#a97a48' : '#94683b'; g.fillRect(x + 1, -H + 3, 11, H * 2 - 6); g.fillStyle = '#ffffff18'; g.fillRect(x + 1, -H + 3, 2.5, H * 2 - 6); } for (const y of [-H - 3, H - 5]) { g.fillStyle = '#5d3f24'; g.fillRect(-L - 4, y, b.L + 8, 9); g.fillStyle = '#c0905a'; g.fillRect(-L - 4, y, b.L + 8, 3.4); for (let x = -L; x <= L; x += b.L / 4) slab(g, x - 6, y - 3, 12, 14, '#8a5f36'); } g.restore(); }
  return c;
}
let roadPath = null, riverPath = null, flowPath = null;
function makePaths() {
  chunks.clear(); roadPath = new Path2D(); for (const r of world.roads) r.forEach((p, i) => roadPath[i ? 'lineTo' : 'moveTo'](p.x, p.y));
  riverPath = new Path2D(); flowPath = new Path2D(); const A = [], B = []; for (let t = -120; t <= SIZE + 120; t += 24) { const [c, s, w] = world.course(t), n = Math.hypot(1, s), nx = -s / n, ny = 1 / n, P = (u, v) => world.flip ? [v, u] : [u, v]; A.push(P(t + nx * w, c + ny * w)); B.unshift(P(t - nx * w, c - ny * w)); const m = P(t, c); flowPath[t === -120 ? 'moveTo' : 'lineTo'](m[0], m[1]); }
  A.concat(B).forEach((p, i) => riverPath[i ? 'lineTo' : 'moveTo'](p[0], p[1])); riverPath.closePath();
}
function drawChunks(x0, y0, again) {
  const cx0 = Math.max(0, Math.floor(x0 / CH)), cy0 = Math.max(0, Math.floor(y0 / CH)), cx1 = Math.min(SIZE / CH - 1, Math.floor((x0 + CFG.W) / CH)), cy1 = Math.min(SIZE / CH - 1, Math.floor((y0 + CFG.H) / CH)); let need = 0; const miss = [];
  for (let y = cy0 - 1; y <= cy1 + 1; y++) for (let x = cx0 - 1; x <= cx1 + 1; x++) { if (x < 0 || y < 0 || x >= SIZE / CH || y >= SIZE / CH) continue; const vis = x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1, key = y * 100 + x, c = chunks.get(key); if (!c) { const ox = Math.max(x * CH - x0 - CFG.W, x0 - (x + 1) * CH, 0), oy = Math.max(y * CH - y0 - CFG.H, y0 - (y + 1) * CH, 0), d = Math.max(ox, oy); if (d < 220) miss.push([d, x, y, key]); if (vis) need++; } else if (vis) { chunks.delete(key); chunks.set(key, c); } }
  miss.sort((a, b) => a[0] - b[0]); for (const [, x, y, key] of again ? [] : miss.slice(0, need > 2 ? need : 1)) chunks.set(key, makeChunk(x, y));
  while (chunks.size > 30) chunks.delete(chunks.keys().next().value);
  for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) { const c = chunks.get(y * 100 + x); if (c) ctx.drawImage(c, x * CH - 1, y * CH - 1, CH + 2, CH + 2); }
}
function drawObstacles() { for (const o of seenIn(world.grid)) { if (o.box || o.pts) { const a = o.art || (o.s ? propArt(o) : o.box ? boxArt(o) : chunkArt(o)); ctx.drawImage(a.c, a.x, a.y, a.w, a.h); if (o.s || o.k === 'u') liveArt(o, performance.now() / 1000); } else stamp(o); } }
function drawBushes(f) { for (const o of seenIn(world.bushGrid)) { const a = o.art || chunkArt(o); ctx.globalAlpha = inPoly(o.pts, f.x, f.y) ? 0.4 : 0.94; ctx.drawImage(a.c, a.x, a.y, a.w, a.h); ctx.globalAlpha = 1; } }
/* 掉落物圖示，也用在下方快捷欄 */
function icon(g, k) {
  g.lineJoin = 'round';
  if (k === 1) { g.save(); g.rotate(-Math.PI / 4); poly(g, [[-3, -3.2], [9, -3.2], [15, 0], [9, 3.2], [-3, 3.2]], '#dfe6ee', '#2b3038', 1.2); poly(g, [[-3, 0], [15, 0], [9, 3.2], [-3, 3.2]], '#a5b0bd'); g.fillStyle = '#c99a3a'; g.fillRect(-5, -6, 3, 12); g.fillStyle = '#6b4526'; g.fillRect(-13, -2.2, 8, 4.4); disc(g, -13.5, 0, 2.6, '#c99a3a'); g.restore(); }
  else if (k === 2) { g.save(); g.rotate(-Math.PI / 4); g.lineCap = 'round'; for (const [c, w] of [['#3a2413', 5], ['#b07a41', 2.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-4, -13); g.quadraticCurveTo(4, -9, 5, 0); g.quadraticCurveTo(4, 9, -4, 13); g.stroke(); } seg(g, '#e9eef4', 1, -4, -13, -4, 13); seg(g, '#d8c39a', 1.8, -11, 0, 11, 0); poly(g, [[15, 0], [9, -3.4], [9, 3.4]], '#dfe6ee'); seg(g, '#ff8a7a', 2.4, -11, 0, -8, 0); g.restore(); }
  else if (k === 3) { g.fillStyle = '#26302a'; g.beginPath(); g.roundRect(-12, -9, 24, 20, 4); g.fill(); g.strokeStyle = '#26302a'; g.lineWidth = 3; g.strokeRect(-4.5, -12.5, 9, 5); g.fillStyle = '#f3f6f1'; g.beginPath(); g.roundRect(-10.5, -7.5, 21, 17, 3); g.fill(); g.fillStyle = '#cfd8cf'; g.fillRect(-10.5, 5.5, 21, 3); g.fillStyle = '#3fae5a'; g.fillRect(-2.3, -5, 4.6, 12); g.fillRect(-6, -1.3, 12, 4.6); }
  else { const I = k === 5, V = [[-5, -11], [-11, -9], [-12, -2], [-8.5, 0], [-8, 11], [8, 11], [8.5, 0], [12, -2], [11, -9], [5, -11], [0, -5.5]]; poly(g, V, I ? '#9aa7b8' : '#a56a35', '#241a14', 1.8); poly(g, [[0, -5.5], [5, -11], [11, -9], [12, -2], [8.5, 0], [8, 11], [0, 11]], I ? '#6f7c8e' : '#824f25'); if (I) { seg(g, '#dbe4ef', 1.6, -8, -6, -5, 6); for (const y of [2, 6]) seg(g, '#4b5666', 1.3, -7, y, 7, y); disc(g, -7, -6, 1.3, '#eef3f9'); disc(g, 7, -6, 1.3, '#eef3f9'); } else { seg(g, '#e0b27c', 1.2, 0, -4, 0, 10); for (const y of [-1, 3, 7]) seg(g, '#e0b27c', 1.2, -2.5, y, 2.5, y); } }
}
const iconCv = {};
function putIcon(k, x, y, s) { let c = iconCv[k]; if (!c) { c = iconCv[k] = canvasOf(108, 108); const g = c.getContext('2d'); g.scale(3, 3); g.translate(18, 18); icon(g, k); } ctx.drawImage(c, x - 18 * s, y - 18 * s, 36 * s, 36 * s); }
function drawItem(o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#0005'; ctx.fillRect(-13, -11, 30, 30); ctx.fillStyle = '#1d232bd8'; ctx.fillRect(-15, -15, 30, 30); ctx.strokeStyle = ITEM[o.k].c; ctx.lineWidth = 2.5; ctx.strokeRect(-15, -15, 30, 30); ctx.restore(); putIcon(o.k, o.x, o.y, 0.9); }
function gear(k) { if (k === 1) line(13, 0, 28, 0, 0, 0) || line(17, -4, 17, 4); else if (k === 2) { ctx.moveTo(12 + 13 * Math.cos(1.2), 13 * Math.sin(1.2)); ctx.arc(12, 0, 13, 1.2, -1.2, true); line(16.7, -12, 16.7, 12); } else if (k === 3) { ctx.rect(13, -7, 11, 14); line(18.5, -3.5, 18.5, 3.5); line(15.5, 0, 21.5, 0); } else { ctx.moveTo(16, -7); ctx.arc(13, -7, 3, 0, 7); ctx.moveTo(16, 7); ctx.arc(13, 7, 3, 0, 7); } }
function drawPerson(p, kind) {
  const c = kind === 'me' ? '#ffffff' : kind === 'mate' ? '#7fd3ff' : info.hum[p.i] ? '#ffb0f0' : '#ff8d7a';
  if (world.ter(p.x, p.y) === 2) { ctx.strokeStyle = '#d9f3f4aa'; ctx.lineWidth = 2; const q = performance.now() / 900 % 1; for (const t of [q, (q + 0.5) % 1]) { ctx.globalAlpha = 1 - t; circle(p.x, p.y, CFG.r + 2 + t * 15); ctx.stroke(); } }      // 涉水
  ctx.globalAlpha = p.st ? 0.55 : 1; ctx.fillStyle = '#0006'; circle(p.x, p.y, CFG.r); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = kind === 'me' ? 4 : 3; circle(p.x, p.y, CFG.r); ctx.stroke();
  if (!p.st) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); if (p.w < 2 && p.act > 0 && p.act < 2) ctx.translate(-9 * p.act, 0); ctx.beginPath(); gear(p.w); ctx.stroke(); ctx.restore(); }
  if (p.arm) { ctx.strokeStyle = ITEM[p.arm].c; ctx.lineWidth = p.arm === 5 ? 4 : 2; circle(p.x, p.y, CFG.r - 5); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (p.act >= 2) { ctx.strokeStyle = '#7ddc7a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, CFG.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (p.act - 2)); ctx.stroke(); }
  else if (p.act > 0) { ctx.strokeStyle = '#ffd35c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, CFG.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.act); ctx.stroke(); }
  text(info.names[p.i] + (info.hum[p.i] ? '' : `　Lv.${Math.min(p.k, 9)}`), p.x, p.y - 27, 12, c, 'center', 1);
  if (p.st) { text('倒地', p.x, p.y + 30, 13, '#ff8a80', 'center', 1); if (p.rev) bar(p.x - 24, p.y + 35, 48, 6, p.rev, '#ffd35c'); }
  bar(p.x - 17, p.y - 23, 34, 4, p.hp / CFG.hp, p.st ? '#ff5a4d' : kind === 'foe' ? '#ff8d7a' : '#7ddc7a');
}
let mapCv = null;
let groundCv = null, zonePath = [], coastPath = null;
/* 沿著格子邊緣描出每一區的輪廓，再磨成平滑曲線 */
function traceZone(z) {                                                                             // z = -1：整塊陸地
  const T = world.tile, N = TN, at = (x, y) => x >= 0 && y >= 0 && x < N && y < N && (z < 0 ? T[y * N + x] < 16 : T[y * N + x] === z), out = new Map(), add = (x0, y0, x1, y1) => { const k = y0 * (N + 1) + x0; (out.get(k) || out.set(k, []).get(k)).push(y1 * (N + 1) + x1); };
  for (const i of z < 0 ? world.cells.flat() : world.cells[z]) { const x = i % N, y = Math.floor(i / N); if (world.depth[i]) continue; if (!at(x, y - 1)) add(x, y, x + 1, y); if (!at(x + 1, y)) add(x + 1, y, x + 1, y + 1); if (!at(x, y + 1)) add(x + 1, y + 1, x, y + 1); if (!at(x - 1, y)) add(x, y + 1, x, y); }
  const path = new Path2D(), edge = v => v === 0 || v === N;
  while (out.size) {
    const start = out.keys().next().value, pts = []; let k = start;
    while (out.has(k)) { const a = out.get(k), n = a.pop(); if (!a.length) out.delete(k); pts.push([k % (N + 1), Math.floor(k / (N + 1))]); k = n; }
    const L = pts.length; if (L < 8) continue;
    pts.forEach((p, i) => { let x = 0, y = 0; for (let d = -4; d <= 4; d++) { const q = pts[(i + d + L) % L]; x += q[0]; y += q[1]; } path[i ? 'lineTo' : 'moveTo']((edge(p[0]) ? p[0] : x / 9) * TC, (edge(p[1]) ? p[1] : y / 9) * TC); }); path.closePath();
  }
  return path;
}
function makeMap() {
  const G = 720, g0 = document.createElement('canvas'); g0.width = g0.height = G; const c0 = g0.getContext('2d'), im = c0.createImageData(G, G), col = BIOMES.map(b => [1, 3, 5].map(i => parseInt(b.c.slice(i, i + 2), 16)));
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    let [a, b, d] = world.near2((x + 0.5) * SIZE / G, (y + 0.5) * SIZE / G); const real = world.tile[(y >> 1) * TN + (x >> 1)]; if (real < 16 && real !== a && d > 14) { b = a; a = real; }
    const n = (Math.imul(x * 374761393 ^ y * 668265263, 1274126177) >>> 24) / 255, e = clamp(d + (n - 0.5) * 34, 0, 60) / 60, t = 0.5 * (1 - e) * (1 - e), A = col[world.biome[a]], B = col[world.biome[b]], l = 1 + (n - 0.5) * 0.05, o = (y * G + x) * 4;      // 交界約 120px 內兩邊顏色互相滲透
    const sea = world.land((x + 0.5) * SIZE / G, (y + 0.5) * SIZE / G), s = 0.8 * clamp(1 - (sea + (n - 0.5) * 26 - 26) / 60, 0, 1), sand = BIOMES[world.biome[a]].ice ? [214, 228, 238] : BIOMES[world.biome[a]].lava ? [58, 48, 46] : [196, 174, 122];      // 岸邊沙灘（雪原是冰、火山是黑沙）
    for (let i = 0; i < 3; i++) im.data[o + i] = ((A[i] * (1 - t) + B[i] * t) * (1 - s) + sand[i] * s) * l; im.data[o + 3] = 255;
  }
  c0.putImageData(im, 0, 0); groundCv = g0; zonePath = Array.from({ length: 16 }, (_, z) => traceZone(z)); makePaths(); coastPath = traceZone(-1); sprites.clear();
  mapCv = document.createElement('canvas'); mapCv.width = mapCv.height = G; const g = mapCv.getContext('2d'), k = G / SIZE; g.fillStyle = '#1d4561'; g.fillRect(0, 0, G, G); g.save(); g.scale(k, k); g.lineJoin = 'round'; for (const [w, c] of [[210, '#2d667f'], [90, '#3d8093'], [36, '#e9f6f7']]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(coastPath); } g.clip(coastPath); g.scale(1 / k, 1 / k); g.drawImage(g0, 0, 0); g.scale(k, k); g.strokeStyle = '#b89a68cc'; g.lineWidth = 46; g.lineCap = 'round'; g.stroke(roadPath); g.fillStyle = '#3f86a3'; g.fill(riverPath); g.strokeStyle = '#a97a48'; g.lineWidth = 60; for (const b of world.bridges) { const c = Math.cos(b.a) * b.L / 2, d = Math.sin(b.a) * b.L / 2; g.beginPath(); g.moveTo(b.x - c, b.y - d); g.lineTo(b.x + c, b.y + d); g.stroke(); } g.restore();
  for (const c of world.grid) for (const o of c) { g.fillStyle = o.k === 'u' ? (POOL[o.bi] || POOL[0])[1] : OB[o.k][1] + '99'; o.box ? g.fillRect(o.x0 * k, o.y0 * k, (o.x1 - o.x0) * k, (o.y1 - o.y0) * k) : o.pts ? poly(g, o.pts.map(p => [p[0] * k, p[1] * k]), g.fillStyle) : (g.beginPath(), g.arc(o.x * k, o.y * k, Math.max(1, o.r * k), 0, 7), g.fill()); }
}
/* 離最近的安全區邊緣多遠、往哪走 */
function nearestSafe(f) {
  const n = world.nearest(f, [...Array(16).keys()].filter(z => !deadNow(z) && !dying(z))); return { p: n.o, d: n.d };
}
/* 左上角小地圖：以自己為中心，只畫看得到的敵人（躲在草叢裡、霧裡的不會出現） */
const RADAR = 900, CUT = [5, 4, 3, 2, 1];
function drawRadar(x, y, s, f, es) {
  const k = s / (RADAR * 2), wx = f.x - RADAR, wy = f.y - RADAR, px = v => x + (v - wx) * k, py = v => y + (v - wy) * k, fog = world.at(f).fog, team = info.teams[snap.f];
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip(); ctx.fillStyle = '#1d4561'; ctx.fillRect(x, y, s, s);
  ctx.drawImage(mapCv, 0, 0, mapCv.width, mapCv.height, px(0), py(0), SIZE * k, SIZE * k);
  ctx.save(); ctx.translate(px(0), py(0)); ctx.scale(k, k); for (let z = 0; z < 16; z++) if (deadNow(z) || dying(z)) { ctx.fillStyle = deadNow(z) ? '#200508d0' : '#ff3b3b44'; ctx.fill(zonePath[z]); } ctx.restore();
  for (const e of es) {
    if (e.i === snap.f) continue; const mate = info.teams[e.i] === team; if (!mate && fog && dist(e, f) > fog) continue;
    ctx.fillStyle = mate ? '#7fd3ff' : '#ff4d42'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; circle(px(e.x), py(e.y), 4.5); ctx.fill(); ctx.stroke();
  }
  ctx.translate(px(f.x), py(f.y)); ctx.rotate(f.a || 0); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = '#8f98a8'; ctx.lineWidth = 2; ctx.strokeRect(x, y, s, s);
}
/* 大地圖（M）：自己在哪一區、哪些區即將封鎖 */
function drawMap(x, y, s, f) {
  const k = s / SIZE, mine = world.zone(f), all = [...Array(16).keys()], outline = (z, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w / k; ctx.stroke(zonePath[z]); };
  ctx.drawImage(mapCv, x, y, s, s); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round';
  for (const z of all) if (deadNow(z)) { ctx.fillStyle = '#120608e0'; ctx.fill(zonePath[z]); } else outline(z, '#ffffff44', 1);
  for (const z of all) if (!deadNow(z) && dying(z)) { ctx.save(); ctx.clip(zonePath[z]); ctx.strokeStyle = '#ff3b3b99'; ctx.lineWidth = 7 / k; ctx.beginPath(); const c = world.center[z]; for (let i = -4400; i < 4400; i += 24 / k) line(c.x + i - 2200, c.y + 2200, c.x + i + 2200, c.y - 2200); ctx.stroke(); outline(z, '#ff5a4d', 8); ctx.restore(); }
  outline(mine, '#ffe14d', 5); ctx.restore();
  for (const z of all) {
    const c = world.center[z], cx = clamp(x + c.x * k, x + 80, x + s - 80), cy = y + c.y * k, d = deadNow(z), b = BIOMES[world.biome[z]];
    if (z === mine) text('你在這區', cx, cy - 28, 16, '#ffe14d', 'center', 1);
    text(b.name, cx, cy - 4, 19, d ? '#8a7072' : '#fff', 'center', 1);
    if (d) text('已封鎖', cx, cy + 18, 14, '#8a7072', 'center', 1); else { text(b.tip, cx, cy + 16, 12, '#d5dbe4', 'center', 1); if (dying(z)) text(`${snap.ct} 秒後封鎖`, cx, cy + 40, 16, '#ffb0a8', 'center', 1); }
  }
  for (const t of snap.tm) if (t[4] < 2 && t[0] !== f.i) { ctx.fillStyle = t[4] ? '#ff5a4d' : '#7fd3ff'; circle(x + t[1] * k, y + t[2] * k, 6); ctx.fill(); }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; circle(x + f.x * k, y + f.y * k, 7); ctx.fill(); ctx.stroke();
  text('黃框：你在的區域　　紅色斜線：下一次封鎖　　黑色：已封鎖　　藍點：隊友', x + s / 2, y + s + 30, 16, '#d5dbe4', 'center', 1);
}
function hud(f, es) {
  const now = performance.now(), z = world.zone(f), CX = CFG.W / 2;
  drawRadar(14, 14, 200, f, es);
  text(`存活 ${snap.al} 人　${snap.tl} 隊`, CFG.W - 14, 34, 18, '#fff', 'right', 1); text(BIOMES[world.biome[z]].name + '　M 大地圖', 114, 234, 14, '#d5dbe4', 'center', 1);
  if (snap.sg < 5) { const w = snap.ct <= 20; text(`第 ${snap.sg + 1} 次縮圈　${snap.ct} 秒（消失 ${CUT[snap.sg]} 區）`, CX, 34, w ? 24 : 19, w ? '#ff8a80' : '#fff', 'center', 1); }
  else text(snap.ft > 0 ? `最終決戰　${snap.ft} 秒後全場開始扣血` : '最終決戰　全場持續扣血！', CX, 34, 22, '#ff8a80', 'center', 1);
  if (deadNow(z) || dying(z)) {
    const s = nearestSafe(f), a = ang(f, s.p); text(deadNow(z) ? '這區已經消失，快離開！' : `這區即將消失，離安全區約 ${Math.ceil(s.d / CFG.speed)} 秒路程`, CX, 64, 18, deadNow(z) ? '#ff5a4d' : '#ffb347', 'center', 1);
    ctx.save(); ctx.translate(CX + Math.cos(a) * 110, CFG.H / 2 + Math.sin(a) * 110); ctx.rotate(a); ctx.fillStyle = '#ffb347'; ctx.beginPath(); line(18, 0, -10, -12, -4, 0, -10, 12); ctx.fill(); ctx.restore();
  }
  if (toast && toast.until > now) text(toast.s, CX, CFG.H - 130, 18, toast.c, 'center', 1);
  feed = feed.filter(q => now - q.at < 6000);
  feed.forEach((q, i) => { const mine = q.k === info.me || q.v === info.me; text(q.k >= 0 ? `${info.names[q.k]}（${q.n} 殺）擊敗 ${info.names[q.v]}` : `${info.names[q.v]} 被淘汰`, CFG.W - 14, 62 + i * 21, 14, mine ? '#ffd35c' : '#d5dbe4', 'right', 1); });
  if (snap.tm.length > 1) snap.tm.forEach((t, i) => { const y = 262 + i * 34; text(info.names[t[0]], 14, y, 14, t[0] === info.me ? '#fff' : '#7fd3ff', 'left', 1); bar(14, y + 6, 130, 8, t[4] === 2 ? 0 : t[3] / CFG.hp, t[4] ? '#ff5a4d' : '#7ddc7a'); if (t[4]) text(t[4] === 2 ? '出局' : '倒地', 152, y + 14, 13, '#ff8a80', 'left', 1); });
  if (!focused()) { text(`觀戰：${info.names[snap.f]}`, CX, CFG.H - 40, 20, '#7fd3ff', 'center', 1); return; }
  const m = snap.me; bar(CX - 150, CFG.H - 40, 300, 18, m[0] / CFG.hp, m[1] ? '#ff5a4d' : m[0] < 7 ? '#ff8a4d' : '#7ddc7a'); text(m[1] ? '倒地中，等隊友靠近救你' : `${m[0]} / ${CFG.hp}`, CX, CFG.H - 26, 14);
  const it = alive() && reachItem();
  if (it) { const ok = fits(myBag(), it.k); text(ok ? `E 撿起 ${ITEM[it.k].name}` : full(myBag(), it.k) ? `${ITEM[it.k].name}　4 格都滿了` : it.k === 3 ? `醫療包　最多帶 ${CFG.stack} 個` : `已經有${ITEM[it.k].name}`, CX, CFG.H / 2 + 62, 17, ok ? ITEM[it.k].c : '#ff8a80', 'center', 1); }
  { const x = CX - 278, y = CFG.H - 92, a = ITEM[me.arm]; ctx.fillStyle = '#0009'; ctx.fillRect(x, y, 108, 70); ctx.strokeStyle = a ? a.c : '#4a5262'; ctx.lineWidth = a ? 2 : 1; ctx.strokeRect(x, y, 108, 70); text('防具', x + 8, y + 16, 12, '#aeb6c2', 'left', 1); if (a) { putIcon(me.arm, x + 26, y + 43, 1.1); text(a.name, x + 48, y + 40, 15, a.c, 'left', 1); text(`減傷 ${a.cut * 100}%`, x + 48, y + 59, 13, '#fff', 'left', 1); } else text('沒有穿', x + 54, y + 46, 15, '#6d7686', 'center', 1); }
  me.sl.forEach((k, i) => { const x = CX - 158 + i * 80, y = CFG.H - 92, on = i === me.cur; ctx.fillStyle = '#0009'; ctx.fillRect(x, y, 76, 40); ctx.strokeStyle = on ? '#ffd35c' : k ? '#8f98a8' : '#4a5262'; ctx.lineWidth = on ? 3 : 1; ctx.strokeRect(x, y, 76, 40); text(String(i + 1), x + 11, y + 17, 13, k ? '#fff' : '#6d7686', 'center', 1); if (!k) return; putIcon(k, x + (k === 3 ? 34 : 40), y + 20, 1); if (k === 3) text('×' + me.med, x + 61, y + 27, 15, '#fff', 'center', 1); });
  text(`擊殺 ${m[3]}`, CX + 236, CFG.H - 26, 17, '#fff', 'center', 1);
}
function draw(es, dt) {
  const f0 = focused() ? me : es.find(e => e.i === snap.f) || me, k = 1 - Math.exp(-dt * 12), f = { x: f0.x, y: f0.y, i: snap.f, a: f0.a };
  if (dist(cam, f) > 700) { cam.x = f.x; cam.y = f.y; } else { cam.x += (f.x - cam.x) * (focused() ? 1 : k); cam.y += (f.y - cam.y) * (focused() ? 1 : k); }
  shake = Math.max(0, shake - dt); const sx = (Math.random() - 0.5) * shake * 26, sy = (Math.random() - 0.5) * shake * 26;
  ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.fillStyle = '#0b0d11'; ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.translate(CFG.W / 2 - cam.x + sx, CFG.H / 2 - cam.y + sy);
  drawWorld();
  for (const o of lavas) { o.left -= dt; const p = clamp(1 - o.left / o.max, 0, 1); ctx.fillStyle = '#ff5a2a44'; circle(o.x, o.y, o.r); ctx.fill(); ctx.fillStyle = '#ff5a2a88'; circle(o.x, o.y, o.r * p); ctx.fill(); if (o.left <= 0) fxs.push({ k: 'boom', x: o.x, y: o.y, r: o.r, life: 0.3, max: 0.3 }); }
  lavas = lavas.filter(o => o.left > 0);
  for (const o of items.values()) if (Math.abs(o.x - cam.x) < CFG.W / 2 + 30 && Math.abs(o.y - cam.y) < CFG.H / 2 + 30) drawItem(o);
  drawObstacles();
  const fog = world.at(f).fog, team = info.teams[snap.f];
  for (const e of es) { if (e.i === info.me && focused()) continue; const mate = info.teams[e.i] === team; if (fog && !mate && dist(e, f) > fog) continue; drawPerson(e, e.i === snap.f ? 'me' : mate ? 'mate' : 'foe'); }
  if (focused() && snap.me) drawPerson({ i: info.me, x: me.x, y: me.y, a: me.a, w: me.w, hp: snap.me[0], st: snap.me[1], k: snap.me[3], arm: me.arm, act: me.heal > 0 ? 3 - me.heal / CFG.healTime : me.act ? 1 - me.act.t / me.act.w0 : 0, rev: (es.find(e => e.i === info.me) || {}).rev || 0 }, 'me');
  drawBushes(f); ctx.globalAlpha = 0.8; for (const o of items.values()) if (Math.abs(o.x - cam.x) < CFG.W / 2 + 30 && Math.abs(o.y - cam.y) < CFG.H / 2 + 30 && world.bush(o)) drawItem(o); ctx.globalAlpha = 1;      // 草叢裡的東西也看得到
  ctx.strokeStyle = '#fff1c4'; ctx.lineWidth = 3; ctx.beginPath(); for (const o of arrows) line(o.x, o.y, o.x - Math.cos(o.a) * 22, o.y - Math.sin(o.a) * 22); ctx.stroke();
  for (const q of fxs) { q.life -= dt; const a = Math.max(0, q.life / q.max); ctx.globalAlpha = a; if (q.k === 'stab') { const c = Math.cos(q.a), n = Math.sin(q.a), P = (u, v) => [q.x + c * u - n * v, q.y + n * u + c * v], e = q.r * (0.75 + 0.25 * Math.min(1, (1 - a) * 3)); if (q.fist) { seg(ctx, '#ffffff', 5, ...P(13, 0), ...P(e - 9, 0)); poly(ctx, [P(e - 11, -6), P(e - 2, -6), P(e + 1, -3), P(e + 1, 3), P(e - 2, 6), P(e - 11, 6)], '#ffffff'); } else poly(ctx, [P(12, -4.5), P(e - 14, -4), P(e, 0), P(e - 14, 4), P(12, 4.5)], '#ffffff'); for (const v of [-9, 9]) seg(ctx, '#ffffff99', 1.6, ...P(16, v), ...P(e - 20, v * 0.8)); } else if (q.k === 'boom') { ctx.fillStyle = '#ffb347'; circle(q.x, q.y, q.r); ctx.fill(); } else text(q.s, q.x, q.y - (1 - a) * 26, q.big ? 22 : 17, q.big ? '#ffd35c' : '#fff', 'center', 1); ctx.globalAlpha = 1; }
  fxs = fxs.filter(q => q.life > 0);
  if (fog) { const g = ctx.createRadialGradient(f.x, f.y, fog * 0.6, f.x, f.y, fog * 1.15); g.addColorStop(0, '#14161c00'); g.addColorStop(1, '#14161cf0'); ctx.fillStyle = g; ctx.fillRect(cam.x - CFG.W, cam.y - CFG.H, CFG.W * 2, CFG.H * 2); }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if ((ouchT -= dt) > 0) { ctx.strokeStyle = `rgba(255,70,60,${ouchT})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(CFG.W / 2, CFG.H / 2, 150, ouchA - 0.4, ouchA + 0.4); ctx.stroke(); }
  hud(f, es);
  if (bigMap) { ctx.fillStyle = '#000c'; ctx.fillRect(0, 0, CFG.W, CFG.H); drawMap(CFG.W / 2 - 350, 45, 700, f); }
}
