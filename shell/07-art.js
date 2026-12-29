/* ───────── 圖案：開場先畫好存起來，遊戲中只負責貼上。光源固定在左上，陰影落在右下 ───────── */
const SPR = 64, sprites = new Map();
const TREE = { 1: ['#16301c', '#24502c', '#34703b', '#58994f'], 4: ['#1d2a1a', '#33452a', '#4a5f36', '#6d7f47'], 7: ['#1c3a20', '#2f6334', '#45853f', '#74ad57'], 12: ['#2a3a18', '#4d6b26', '#6f8d35', '#a3b851'], 14: ['#26301a', '#46592a', '#66803a', '#9bb34a'], 0: ['#1b3a1d', '#2c5f2f', '#418340', '#76b05a'] };
const ROCK = { 2: ['#6b5232', '#a07d4c', '#c9a468', '#e3c78f'], 3: ['#4c5a69', '#76879a', '#9fb0c2', '#f4f9ff'], 5: ['#1a1413', '#2e2523', '#463a37', '#ff7a2e'], 9: ['#2a2724', '#57524c', '#7a736a', '#9d958a'], 14: ['#2c3325', '#525c44', '#727d5c', '#a6c94f'], 0: ['#33363b', '#5d6269', '#81878f', '#a9b0b8'] };
/* 低多邊形：外圈的角長短不一，每個面依朝向光源的程度給不同亮度 */
const jag = (n, f, a0, lo, hi) => Array.from({ length: n }, (_, i) => { const a = a0 + (i + (f() - 0.5) * 0.5) / n * 6.283, q = lo + f() * (hi - lo); return [Math.cos(a) * q, Math.sin(a) * q]; });
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const poly = (g, pts, c, s, w) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 0.05; g.stroke(); } };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const puffs = (g, x, y, R, n, r, c, a0) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); g.fill(); };
const star = (x, y, R, r, n, a0) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i / n * Math.PI, q = i % 2 ? r : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const seg = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.stroke(); };
/* 以下都以半徑 1 為碰撞範圍來畫 */
const PAINT = {
  t(g, bi, f) {
    const a0 = f() * 6;
    if (BIOMES[bi].thin) {                                                                          // 竹子：幾根竹竿加尖葉
      for (const [dx, dy, sh] of [[0.3, 0.4, 1], [0, 0, 0]]) for (let i = 0; i < 7; i++) { const a = a0 + i * 0.9 + (i % 3) * 0.25, L = 1.6 + (i * 37 % 10) * 0.09, c = Math.cos(a), s = Math.sin(a); poly(g, [[dx, dy], [dx + c * L * 0.45 - s * 0.24, dy + s * L * 0.45 + c * 0.24], [dx + c * L, dy + s * L], [dx + c * L * 0.45 + s * 0.24, dy + s * L * 0.45 - c * 0.24]], sh ? '#0003' : ['#4d8a3a', '#6fae4e', '#8cc763'][i % 3]); }
      for (const [x, y] of [[-0.42, 0.2], [0.38, 0.3], [0.05, -0.4]]) { poly(g, [[x - 0.3, y - 0.3], [x + 0.3, y - 0.3], [x + 0.3, y + 0.3], [x - 0.3, y + 0.3]], '#2f5a26'); poly(g, [[x - 0.2, y - 0.2], [x + 0.2, y - 0.2], [x + 0.2, y + 0.2], [x - 0.2, y + 0.2]], '#b8e283'); } return;
    }
    if (bi === 3 || bi === 1 && f() < 0.65) {                                                       // 針葉樹：尖角一層層，雪原的尖端積雪
      const n = 6 + Math.floor(f() * 2), snow = bi === 3, C = snow ? ['#17352f', '#28544a', '#3d7264', '#5a9484'] : ['#12291b', '#1d4229', '#2d5f38', '#4b8a4d'], ray = Array.from({ length: n }, () => 1.05 + f() * 0.4);
      const tier = (k, x, y, turn) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + turn + i / n * Math.PI, q = (i % 2 ? 0.55 : ray[i >> 1]) * k; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
      poly(g, tier(1, 0.2, 0.28, 0), '#0004'); [[1, 0, 0], [0.76, -0.05, -0.06], [0.5, -0.1, -0.13], [0.26, -0.15, -0.19]].forEach(([k, x, y], i) => { const T = tier(k, x, y, i * 0.28); poly(g, T, C[i]); if (snow) T.forEach((p, j) => { if (j % 2 === 0 && i < 3) { const m = [x, y], q = v => [p[0] + (v[0] - p[0]) * 0.36, p[1] + (v[1] - p[1]) * 0.36]; poly(g, [p, q(T[(j + 1) % T.length]), q(m), q(T[(j + T.length - 1) % T.length])], '#eaf4fc'); } }); }); return;
    }
    if (bi === 10) {                                                                                // 椰子樹
      g.save(); g.translate(0.2, 0.28); for (let i = 0; i < 8; i++) frond(g, a0 + i * 0.785, '#0004', null); g.restore();
      for (let i = 0; i < 8; i++) frond(g, a0 + i * 0.785, i % 2 ? '#3f8a45' : '#56a552', '#2a6433');
      disc(g, 0, 0, 0.36, '#6b4a2a'); for (let i = 0; i < 3; i++) disc(g, Math.cos(a0 + i * 2.1) * 0.24, Math.sin(a0 + i * 2.1) * 0.24, 0.17, '#8d6337'); return;
    }
    if (bi === 8) {                                                                                 // 墓園枯樹
      disc(g, 0, 0, 1, '#22242b'); disc(g, 0, 0, 0.84, '#2a2c34');
      for (const [dx, dy, c, w] of [[0.12, 0.17, '#0005', 0.2], [0, 0, '#5b4c43', 0.2], [-0.03, -0.04, '#83705f', 0.08]]) for (let i = 0; i < 6; i++) { const a = a0 + i * 1.047, b = a + (i % 2 ? 0.45 : -0.4); seg(g, c, w, dx, dy, dx + Math.cos(a) * 0.75, dy + Math.sin(a) * 0.75, dx + Math.cos(b) * 1.25, dy + Math.sin(b) * 1.25); seg(g, c, w * 0.7, dx + Math.cos(a) * 0.6, dy + Math.sin(a) * 0.6, dx + Math.cos(a) * 1.2, dy + Math.sin(a) * 1.2); }
      disc(g, 0, 0, 0.3, '#5b4c43'); disc(g, -0.05, -0.05, 0.17, '#83705f'); return;
    }
    const C = TREE[bi] || TREE[0], N = 5, tuft = (x, y, R, k, dx, dy) => star(x + dx, y + dy, R * k, R * k * 0.68, 7, x * 9 + y * 5), G = Array.from({ length: N }, (_, i) => { const a = a0 + (i + (f() - 0.5) * 0.5) / N * 6.283, q = 0.62 + f() * 0.3; return [Math.cos(a) * q, Math.sin(a) * q, 0.5 + f() * 0.22]; });      // 闊葉樹：幾團尖葉，中間露出樹枝
    for (const [x, y, R] of G) poly(g, tuft(x, y, R, 1.12, 0.2, 0.27), '#0004'); for (const [x, y] of G) { seg(g, '#3a2818', 0.22, 0, 0, x, y); seg(g, '#6b4a2c', 0.11, -0.03, -0.03, x, y); }
    G.sort((a, b) => (b[0] + b[1]) - (a[0] + a[1])); for (const [x, y, R] of G) { poly(g, tuft(x, y, R, 1.12, 0, 0), C[0]); poly(g, tuft(x, y, R, 0.96, -0.02, -0.03), C[1]); poly(g, tuft(x, y, R, 0.68, -0.07, -0.09), C[2]); poly(g, tuft(x, y, R, 0.34, -0.12, -0.15), C[3]); }
    poly(g, tuft(-0.05, -0.05, 0.5, 1, 0, 0), C[1]); poly(g, tuft(-0.05, -0.05, 0.5, 0.72, -0.06, -0.08), C[2]); poly(g, tuft(-0.05, -0.05, 0.5, 0.36, -0.11, -0.14), C[3]);
    if (bi === 12) for (let i = 0; i < 5; i++) { const a = a0 + i * 1.3, q = 0.4 + f() * 0.4, x = Math.cos(a) * q, y = Math.sin(a) * q; poly(g, [[x, y - 0.15], [x + 0.13, y], [x, y + 0.15], [x - 0.13, y]], '#d9573f'); }      // 果樹
  },
  p(g, bi, f) {
    if (bi === 8) {                                                                                 // 墓碑
      g.fillStyle = '#0004'; g.beginPath(); g.ellipse(0.2, 0.7, 1.05, 0.42, 0, 0, 7); g.fill(); g.fillStyle = '#4a4036'; g.beginPath(); g.ellipse(0, 0.62, 0.98, 0.4, 0, 0, 7); g.fill();
      const slab = (x, y, c, s) => { g.beginPath(); g.moveTo(x - 0.62, y + 0.72); g.lineTo(x - 0.62, y - 0.42); g.arc(x, y - 0.42, 0.62, Math.PI, 0); g.lineTo(x + 0.62, y + 0.72); g.closePath(); g.fillStyle = c; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 0.07; g.stroke(); } };
      slab(0.14, 0.04, '#4d5058', '#2b2d33'); slab(0, 0, '#8d929c', '#2b2d33'); g.save(); g.beginPath(); g.rect(-0.55, -1, 0.2, 1.68); g.clip(); slab(0, 0, '#b4bac4'); g.restore();
      if (f() < 0.5) { seg(g, '#4d5058', 0.13, 0, -0.62, 0, 0.12); seg(g, '#4d5058', 0.13, -0.26, -0.36, 0.26, -0.36); } else for (const y of [-0.45, -0.2, 0.05]) seg(g, '#4d5058', 0.09, -0.3, y, 0.3, y);
      seg(g, '#2b2d3399', 0.05, 0.6, -0.1, 0.3, 0.2, 0.42, 0.45); for (let i = -2; i < 3; i++) seg(g, '#5d7a45', 0.08, i * 0.34, 0.78, i * 0.34 - 0.08, 0.56); return;
    }
  },
};
function frond(g, a, c, rib) { const L = 1.42, x = Math.cos(a), y = Math.sin(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * L * 0.55 - y * 0.32, y * L * 0.55 + x * 0.32, x * L, y * L); g.quadraticCurveTo(x * L * 0.55 + y * 0.32, y * L * 0.55 - x * 0.32, 0, 0); g.fill(); if (rib) seg(g, rib, 0.05, 0, 0, x * L * 0.88, y * L * 0.88); }
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
/* 圓形物件：同種類同生態共用 8 種造型 */
function stamp(o) {
  const wide = o.k === 't' && BIOMES[o.bi].thin ? 2.8 : 1.8, v = Math.abs(Math.round(o.x * 7 + o.y * 13)) % 8, key = `${o.k}${o.bi}.${v}`; let c = sprites.get(key);
  if (!c) { const S = wide > 2 ? 26 : SPR; c = canvasOf(wide * 2 * S, wide * 2 * S); const g = c.getContext('2d'); g.scale(S, S); g.translate(wide, wide); g.lineJoin = 'round'; PAINT[o.k](g, o.bi, rng(o.bi * 97 + v * 31 + o.k.charCodeAt(0))); sprites.set(key, c); }
  ctx.drawImage(c, o.x - o.r * wide, o.y - o.r * wide, o.r * 2 * wide, o.r * 2 * wide);
}
/* 石頭、水晶、草叢：每個形狀都不同，各畫一張；o.pts 就是真正的碰撞形狀 */
function chunkArt(o) {
  const S = 1.4, up = o.k === 'c' ? 46 : 16, P = 16, w = o.x1 - o.x0 + P * 2, h = o.y1 - o.y0 + P + up, c = canvasOf(w * S, h * S), g = c.getContext('2d'), f = rng(Math.round(o.x * 31 + o.y * 7)), L = o.pts.map(p => [p[0] - o.x, p[1] - o.y]), bi = o.bi, n = L.length;
  g.scale(S, S); g.translate(o.x - o.x0 + P, o.y - o.y0 + up); g.lineJoin = 'round';
  const inside = (k = 1) => { for (let i = 0; i < 40; i++) { const x = (f() * 2 - 1) * o.r, y = (f() * 2 - 1) * o.r; if (inPoly(L, x / k, y / k)) return [x, y]; } return [0, 0]; }, big = (k, dx = 0, dy = 0) => L.map(p => [p[0] * k + dx, p[1] * k + dy]);
  if (o.k === 'u') {                                                                                 // 水池、岩漿池、毒池
    const C = POOL[bi] || POOL[0], E = L.flatMap((p, i) => { const q = L[(i + 1) % n]; return [0, 0.34, 0.68].map(t => { const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, e = 0.97 + f() * 0.09; return [x * e, y * e]; }); }), K = (k, dx, dy) => E.map(p => [p[0] * k + dx, p[1] * k + dy]);
    poly(g, K(1.07, 0, 0), C[0]); if (bi === 5 || bi === 14 || bi === 15) { g.shadowColor = C[2]; g.shadowBlur = 18; } poly(g, K(0.95, 0, 0), C[1]); g.shadowBlur = 0; poly(g, K(0.72, 2, 3), C[2] + (bi === 5 ? '' : '88')); if (bi === 5) poly(g, K(0.36, -4, 2), C[3]);
    for (let i = 0; i < 6; i++) { const m = inside(0.7); seg(g, C[3] + '99', 2, m[0] - 7, m[1], m[0] + 5, m[1] - 1); } for (let i = 0; i < 9; i++) { const p = E[Math.floor(f() * E.length)], s = 4 + f() * 5; poly(g, jag(5, f, f() * 6, s * 0.8, s * 1.2).map(v => [v[0] + p[0] * 1.03, v[1] + p[1] * 1.03]), bi === 5 ? '#2e2523' : bi === 3 ? '#f4f9ff' : bi === 14 ? '#6b7550' : bi === 15 ? '#6e75cf' : '#8a8f8a', '#0006', 1.2); }
    if (bi === 0 || bi === 1 || bi === 11 || bi === 4) for (let i = 0; i < 4; i++) { const m = inside(0.66); poly(g, [[m[0], m[1]], [m[0] + 10, m[1] - 5], [m[0] + 13, m[1] + 3], [m[0] + 5, m[1] + 8], [m[0] - 5, m[1] + 5]], '#4f8f4a', '#2c5a2e', 1.2); if (i % 2) poly(g, star(m[0] + 6, m[1], 5, 2.2, 6, 0), '#ffc2dc'); }
  } else if (o.k === 'r') {
    const C = ROCK[bi] || ROCK[0], T = L.map(p => [p[0] * (0.42 + f() * 0.22) - o.r * 0.1, p[1] * (0.42 + f() * 0.22) - o.r * 0.13]);
    poly(g, big(1, 6, 9), '#0004'); poly(g, L, C[1], C[0], 4);
    L.forEach((p, i) => { const j = (i + 1) % n, q = L[j], nx = q[1] - p[1], ny = p[0] - q[0], l = Math.hypot(nx, ny) || 1, t = clamp(0.5 - (nx * 0.6 + ny * 0.8) / l * 0.5, 0, 1); poly(g, [p, q, T[j], T[i]], mix(C[0], C[2], t * 0.95), mix(C[0], C[2], t * 0.95), 0.6); });
    poly(g, T, bi === 3 ? C[3] : mix(C[2], C[3].length === 7 && bi !== 5 && bi !== 14 ? C[3] : C[2], 0.5)); const a = L[1], b = T[1], d = T[Math.floor(n / 2) + 1] || T[0];
    if (bi === 5) { g.shadowColor = '#ff5a1e'; g.shadowBlur = 10; for (let i = 0; i < n; i += 2) seg(g, C[3], 2.4, L[i][0] * 0.9, L[i][1] * 0.9, T[i][0], T[i][1], (T[i][0] + T[(i + 1) % n][0]) / 2 * 0.5, (T[i][1] + T[(i + 1) % n][1]) / 2 * 0.5); g.shadowBlur = 0; }
    else if (bi === 3) L.forEach((p, i) => { if (p[1] < 0) poly(g, [T[i], [T[i][0] + (p[0] - T[i][0]) * 0.55, T[i][1] + (p[1] - T[i][1]) * 0.55], T[(i + 1) % n]], C[3]); });
    else { seg(g, C[0], 1.8, a[0] * 0.8, a[1] * 0.8, b[0], b[1], (b[0] + d[0]) / 2 + 3, (b[1] + d[1]) / 2 - 2); if (bi === 14) for (let i = 0; i < 4; i++) { const m = inside(0.7); poly(g, jag(5, f, f() * 6, 3, 7).map(p => [p[0] + m[0], p[1] + m[1]]), '#a6c94fb0'); } if (bi === 9 && f() < 0.4) for (let i = 0; i < 4; i++) { const m = inside(0.65); poly(g, star(m[0], m[1], 5.5, 2, 4, 0), i % 2 ? '#ffd35c' : '#f3a64a'); } }
  } else if (o.k === 'c') {                                                                          // 水晶：一根根往上長
    poly(g, big(1, 6, 9), '#0004'); poly(g, L, '#34376a', '#20224a', 3); poly(g, big(0.8, -2, -3), '#434788');
    const N = 4 + Math.floor(o.r / 14), at = Array.from({ length: N }, () => inside(0.72)).sort((a, b) => a[1] - b[1]);
    for (const [x, y] of at) { const H = 24 + f() * o.r * 0.62, W = 6 + f() * 6, t = (f() - 0.5) * 16 + x * 0.12; poly(g, [[x - W, y], [x - W + t, y - H * 0.72], [x + t * 1.2, y - H], [x + t, y - H * 0.62], [x, y + 4]], '#c3c9ff', '#262a5e', 1.4); poly(g, [[x, y + 4], [x + t, y - H * 0.62], [x + t * 1.2, y - H], [x + W + t, y - H * 0.7], [x + W, y]], '#6e75cf', '#262a5e', 1.4); seg(g, '#ffffff', 1.4, x - W * 0.5, y - 5, x - W * 0.5 + t * 0.7, y - H * 0.6); }
  } else if (bi === 12) {                                                                            // 麥田：一整塊田，一排一排
    poly(g, L, '#4a3b1a', '#5d4a22', 3); const [A, B, , D] = L, at = (u, v) => [A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v, A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v], R = Math.round(Math.hypot(D[0] - A[0], D[1] - A[1]) / 11), K = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 5);
    for (let i = 0; i < R; i++) for (let j = 0; j < K; j++) { const [x, y] = at((j + 0.5 + (f() - 0.5) * 0.7) / K, (i + 0.7) / R), c = ['#b8913a', '#d6b04c', '#efd074'][Math.floor(f() * 3)], t = (f() - 0.5) * 4; seg(g, '#8a6c2a', 1.6, x, y + 3, x + t, y - 6); seg(g, c, 3.4, x + t, y - 5, x + t * 1.4, y - 11); }
  } else if (bi === 4) {                                                                             // 蘆葦
    poly(g, L, '#26331f', '#1f2a1a', 3); const A = Array.from({ length: Math.round(o.r * 3) }, () => inside(0.95)).sort((a, b) => a[1] - b[1]); A.forEach(([x, y], i) => { const t = (f() - 0.5) * 9; seg(g, ['#4c6335', '#6a8144', '#8a9c55'][i % 3], 2.4, x, y + 3, x + t, y - 13); if (i % 9 === 0) seg(g, '#7a4f2c', 4.4, x + t * 0.8, y - 9, x + t, y - 15); });
  } else {                                                                                           // 灌木叢：沿著形狀長出尖葉
    const C = TREE[bi] || TREE[0], edge = (k, a) => { const E = []; L.forEach((p, i) => { const q = L[(i + 1) % n], m = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 13)); for (let j = 0; j < m; j++) for (const z of [0, 1]) { const u = (j + z / 2) / m, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u, l = Math.hypot(x, y) || 1, e = z ? a * (0.7 + f() * 0.6) : -a * 0.6; E.push([(x + x / l * e) * k, (y + y / l * e) * k]); } }); return E; };
    const E = edge(1, 6); poly(g, E.map(p => [p[0] + 4, p[1] + 6]), '#0003'); poly(g, E, C[1], C[0], 2.4); poly(g, edge(0.74, 6).map(p => [p[0] - 2, p[1] - 3]), C[2]);
    for (let i = 0; i < o.r * 0.75; i++) { const [x, y] = inside(0.86), a = f() * 6.283, c = Math.cos(a), s = Math.sin(a), l = 6 + f() * 4; poly(g, [[x - c * l, y - s * l], [x - s * 2.8, y + c * 2.8], [x + c * l, y + s * l], [x + s * 2.8, y - c * 2.8]], [C[1], C[3], C[2]][i % 3]); }
    if (bi === 0 && f() < 0.5) for (let i = 0; i < 4; i++) { const m = inside(0.7); poly(g, star(m[0], m[1], 5, 2.2, 5, 0), '#ffe9a8'); }
  }
  return o.art = { c, x: o.x0 - P, y: o.y0 - up, w, h };
}
/* 房屋、斷牆、石柱：大小各不同，每個畫一張 */
const ROOF = [['#8f4a38', '#b8634a', '#6e3629'], ['#4d6076', '#6b8199', '#394858'], ['#7a5a3a', '#9c7850', '#5b422a'], ['#5d6b46', '#7d8d5f', '#454f34']];
function boxArt(o) {
  const w = o.x1 - o.x0, h = o.y1 - o.y0, P = 18, S = 1.4, c = canvasOf((w + P * 2) * S, (h + P * 2) * S), g = c.getContext('2d'), f = rng(Math.round(o.x0 * 31 + o.y0)); g.scale(S, S); g.translate(P, P); g.lineJoin = 'round';
  if (o.k === 'h') {
    const [dk, lt, ln] = ROOF[Math.floor(f() * 4)], wide = w >= h; g.fillStyle = '#0005'; g.fillRect(8, 11, w, h); g.fillStyle = '#2b211a'; g.fillRect(0, 0, w, h);
    if (!wide) { g.save(); g.translate(0, h); g.rotate(-Math.PI / 2); } const W = wide ? w : h, H = wide ? h : w, m = H / 2;
    g.fillStyle = lt; g.fillRect(3, 3, W - 6, m - 3); g.fillStyle = dk; g.fillRect(3, m, W - 6, m - 3);
    g.strokeStyle = ln; g.lineWidth = 1.6; g.globalAlpha = 0.65; for (let r = 0, y = 3; y < H - 6; y += 12, r++) { g.beginPath(); g.moveTo(3, y); g.lineTo(W - 3, y); for (let x = 3 + (r % 2 ? 9 : 0); x < W - 3; x += 18) { g.moveTo(x, y); g.lineTo(x, Math.min(H - 3, y + 12)); } g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#00000030'; g.fillRect(3, H - 14, W - 6, 11); g.fillStyle = '#ffffff28'; g.fillRect(3, 3, W - 6, 5); g.fillStyle = ln; g.fillRect(1, m - 5, W - 2, 10); g.fillStyle = lt; g.fillRect(1, m - 5, W - 2, 4);
    const cx = W * (0.22 + f() * 0.5), cy = H * 0.2; g.fillStyle = '#0005'; g.fillRect(cx + 5, cy + 6, 24, 24); g.fillStyle = '#5a4c44'; g.fillRect(cx, cy, 24, 24); g.fillStyle = '#8a7a6f'; g.fillRect(cx, cy, 24, 5); g.fillRect(cx, cy, 5, 24); g.fillStyle = '#1b1614'; g.fillRect(cx + 7, cy + 7, 11, 11);
    if (!wide) g.restore(); g.strokeStyle = '#211812'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  } else if (o.k === 'p') {                                                                          // 遺跡：方形石座、倒下的石柱
    g.fillStyle = '#0004'; g.fillRect(6, 9, w, h); g.fillStyle = '#4b4738'; g.fillRect(0, 0, w, h);
    if (w === h) { g.fillStyle = '#8c8570'; g.fillRect(2, 2, w - 4, h - 4); g.fillStyle = '#5f5a4a'; g.fillRect(7, 7, w - 11, h - 11); g.fillStyle = '#c0b89c'; g.fillRect(6, 6, w - 13, h - 13); g.fillStyle = '#dcd5bb'; g.fillRect(6, 6, w - 13, 3); g.fillRect(6, 6, 3, h - 13); const e = f() < 0.5 ? 0 : 1; poly(g, e ? [[w, h], [w - 13, h], [w, h - 11]] : [[0, h], [12, h], [0, h - 13]], '#5a5a44'); seg(g, '#7d765f', 1.6, 10, 9, 15, 16, 13, 21); }
    else { const wide = w > h, l = wide ? w : h, t = wide ? h : w, R = (a, b, c, d, q) => { g.fillStyle = q; wide ? g.fillRect(a, b, c, d) : g.fillRect(b, a, d, c); }; const gap = l * (0.4 + f() * 0.2); R(2, 2, l - 4, t - 4, '#a39b83'); for (let i = 0; i < 4; i++) R(2, 2 + i * (t - 4) / 4, l - 4, 1.6, i ? '#7d765f' : '#dcd5bb'); R(2, t - 7, l - 4, 5, '#6f6853'); R(0, 0, 9, t, '#c0b89c'); R(9, 0, 2, t, '#5f5a4a'); R(l - 9, 0, 9, t, '#c0b89c'); R(l - 11, 0, 2, t, '#5f5a4a'); R(gap, 0, 5, t, '#4b4738'); }
    for (let i = 0; i < 2; i++) { const x = f() * w, y = f() * h; poly(g, jag(5, f, f() * 6, 2, 5).map(p => [p[0] + x, p[1] + y]), '#6d8348d0'); }
  } else {
    g.fillStyle = '#0004'; g.fillRect(6, 8, w, h); g.fillStyle = '#35322d'; g.fillRect(0, 0, w, h); const wide = w > h, L = wide ? w : h;
    for (const row of [0, 1]) for (let q = row ? 0 : -11; q < L; ) { const len = 18 + f() * 10, a = Math.max(1, q + 1), b = Math.min(L - 1, q + len - 1); if (b - a > 3) { const t = f(), col = t < 0.33 ? '#8b857a' : t < 0.66 ? '#79746a' : '#9d978b', y = 1 + row * 9.5; g.fillStyle = col; wide ? g.fillRect(a, y, b - a, 8.5) : g.fillRect(y, a, 8.5, b - a); g.fillStyle = '#ffffff2c'; wide ? g.fillRect(a, y, b - a, 2) : g.fillRect(y, a, 2, b - a); } q += len; }
    for (let i = 0; i < 4; i++) { const a = f() * L, e = f() < 0.5 ? -3 : 23; const x = wide ? a : e, y = wide ? e : a; poly(g, star(x, y, 5, 4, 3, f() * 6), '#7f796e', '#35322d', 1); } for (let i = 0; i < 3; i++) { const a = f() * L; disc(g, wide ? a : 4 + f() * 12, wide ? 4 + f() * 12 : a, 3 + f() * 3, '#6d8348cc'); }
  }
  return o.art = { c, x: o.x0 - P, y: o.y0 - P, w: w + P * 2, h: h + P * 2 };
}
