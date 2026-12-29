/* ───────── 地圖：同一個 seed 在每台電腦都會產生一樣的地圖 ───────── */
const CELL = 200, GN = SIZE / CELL;
/* 凸多角形：點在不在裡面、離邊最近的點 */
const inPoly = (P, x, y) => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) return false; } return true; };
const onPoly = (P, x, y) => { let best = null, bd = 1e12; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), px = a[0] + dx * t, py = a[1] + dy * t, d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; best = [px, py, dx, dy]; } } return best; };
/* 區域形狀：16 個隨機位移的中心點，誰近就歸誰，再把座標扭曲讓邊界彎彎曲曲。
   結果存成 20px 的格子，畫面、縮圈、AI 都查同一份，所以看到的邊界就是真正的邊界。 */
const TC = 20, TN = SIZE / TC, RINGS = 6;
class World {
  constructor(seed) {
    const f = rng(seed);
    this.biome = shuffle([...Array(16).keys()], f); this.shape(f); this.terrain(f);
    this.grid = Array.from({ length: GN * GN }, () => []); this.bushGrid = Array.from({ length: GN * GN }, () => []);
    this.put = [];
    for (const z of [...Array(16).keys()].sort((a, b) => (BIOMES[this.biome[b]].h || 0) - (BIOMES[this.biome[a]].h || 0))) this.fill(z, BIOMES[this.biome[z]], f);
  }
  shape(f) {
    this.site = Array.from({ length: 16 }, (_, z) => { const c = z % 4, w = Math.floor(z / 4), q = (c % 3 ? 0 : 1) && (w % 3 ? 0 : 1) ? 0.86 : 0.94, at = i => SIZE / 2 + ((i - 1.5) * q + (f() - 0.5) * 0.4) * CFG.Z; return [at(c), at(w)]; });      // 靠海的往內縮，面積才不會差太多
    this.ph = Array.from({ length: 8 }, () => f() * 6.283);
    const N = TN, T = this.tile = new Uint8Array(N * N), D = this.depth = new Uint8Array(N * N).fill(255);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x + 0.5) * TC, Y = (y + 0.5) * TC; T[y * N + x] = this.land(X, Y) > 0 ? this.near2(X, Y)[0] : 16; }      // 16 = 海
    /* 每區只留最大的一塊，零星碎塊併給隔壁 */
    const comp = new Int32Array(N * N).fill(-1), list = [], nb = i => [i % N ? i - 1 : -1, i % N < N - 1 ? i + 1 : -1, i - N, i + N].filter(k => k >= 0 && k < N * N);
    for (let i = 0; i < N * N; i++) if (comp[i] < 0) { const c = [i]; comp[i] = list.length; for (let h = 0; h < c.length; h++) for (const k of nb(c[h])) if (comp[k] < 0 && T[k] === T[i]) { comp[k] = list.length; c.push(k); } list.push(c); }
    const big = Array(17).fill(-1); list.forEach((c, n) => { const z = T[c[0]]; if (big[z] < 0 || c.length > list[big[z]].length) big[z] = n; });
    for (let left = list.filter((c, n) => !big.includes(n) && T[c[0]] < 16), g = 0; left.length && g < 20; g++) left = left.filter(c => { for (const i of c) for (const k of nb(i)) if (big.includes(comp[k])) { for (const j of c) { T[j] = T[k]; comp[j] = comp[k]; } return false; } return true; });
    /* 每格離邊界幾格 */
    let q = []; const share = Array.from({ length: 17 }, () => Array(17).fill(0));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, z = T[i]; let e = x === 0 || y === 0 || x === N - 1 || y === N - 1;
      for (const k of [x && i - 1, x < N - 1 && i + 1, y && i - N, y < N - 1 && i + N]) if (k !== false && T[k] !== z) { e = true; share[z][T[k]]++; }
      if (e) { D[i] = 0; q.push(i); }
    }
    for (let d = 1; q.length; d++) { const n = []; for (const i of q) { const x = i % N; for (const k of [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) if (k >= 0 && k < N * N && D[k] === 255) { D[k] = d; n.push(k); } } q = n; }
    this.adj = share.slice(0, 16).map(a => a.slice(0, 16).flatMap((n, k) => n >= 14 ? [k] : []));                                  // 有夠寬的交界才算相鄰
    this.cells = Array.from({ length: 16 }, () => []); this.ring = Array.from({ length: 16 }, () => []); this.center = Array(16); const deep = Array(16).fill(-1);
    for (let i = 0; i < N * N; i++) { const z = T[i]; if (z > 15) continue; this.cells[z].push(i); if (D[i] === RINGS && (i % N + Math.floor(i / N)) % 2 === 0) this.ring[z].push(this.mid(i)); if (D[i] > deep[z]) { deep[z] = D[i]; this.center[z] = this.mid(i); } }
  }
  /* 河：從一岸流到對岸；回傳 [中線位置, 斜率, 半寬] */
  course(t) { const q = this.rv, S = Math.sin, C = Math.cos; return [SIZE / 2 + q[0] + 620 * S(t * 0.0011 + q[1]) + 170 * S(t * 0.0037 + q[2]), 0.682 * C(t * 0.0011 + q[1]) + 0.629 * C(t * 0.0037 + q[2]), 66 + 16 * S(t * 0.006 + q[3])]; }
  river(x, y) { const [c, s, w] = this.flip ? this.course(y) : this.course(x); return Math.abs((this.flip ? x : y) - c) / Math.hypot(1, s) - w; }      // 負的 = 在河裡
  terrain(f) {
    const N = TN, G = this.gnd = new Uint8Array(N * N); this.flip = f() < 0.5; this.rv = [(f() - 0.5) * 1500, f() * 6.283, f() * 6.283, f() * 6.283];
    for (let i = 0; i < N * N; i++) { const m = this.mid(i); if (this.tile[i] < 16 && this.river(m.x, m.y) < 0) G[i] = 2; }
    /* 道路：先把 16 區全部連起來，再多加幾條 */
    const E = [], up = [...Array(16).keys()], find = z => up[z] === z ? z : find(up[z]); for (let a = 0; a < 16; a++) for (const b of this.adj[a]) if (b > a) E.push([a, b]); shuffle(E, f);
    this.roads = []; this.bridges = [];
    for (const [a, b] of E) {
      const x = find(a), y = find(b), extra = f() < 0.22; if (x === y && !extra) continue; up[x] = y;
      const A = this.center[a], B = this.center[b], L = dist(A, B), nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, bend = (f() - 0.5) * 340, wig = 24 + f() * 30, ph = f() * 6, n = Math.round(L / 24), P = [];
      for (let i = 0; i <= n; i++) { const t = i / n, o = Math.sin(t * Math.PI) * (bend + wig * Math.sin(t * 13 + ph)); P.push({ x: A.x + (B.x - A.x) * t + nx * o, y: A.y + (B.y - A.y) * t + ny * o }); }
      this.roads.push(P); for (const p of P) this.paint(p.x, p.y, 30, 1, G);
      for (let i = 1; i < n; i++) if (this.river(P[i].x, P[i].y) < 14) { let j = i; while (j < n - 1 && this.river(P[j + 1].x, P[j + 1].y) < 14) j++; const p = P[Math.max(0, i - 1)], q = P[Math.min(n, j + 1)], len = dist(p, q); this.bridges.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, a: Math.atan2(q.y - p.y, q.x - p.x), L: len + 16 }); for (let t = 0; t <= len; t += 10) this.paint(p.x + (q.x - p.x) * t / len, p.y + (q.y - p.y) * t / len, 38, 3, G); i = j + 1; }
    }
    /* 離路或河幾格：用來避免東西擋在路上 */
    const D = this.gap = new Uint8Array(N * N).fill(12); let q = []; for (let i = 0; i < N * N; i++) if (G[i]) { D[i] = 0; q.push(i); }
    for (let d = 1; d < 12; d++) { const m = []; for (const i of q) { const x = i % N; for (const k of [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) if (k >= 0 && k < N * N && D[k] > d) { D[k] = d; m.push(k); } } q = m; }
  }
  paint(x, y, r, v, G) { for (let gy = Math.floor((y - r) / TC); gy <= (y + r) / TC; gy++) for (let gx = Math.floor((x - r) / TC); gx <= (x + r) / TC; gx++) { if (gx < 0 || gy < 0 || gx >= TN || gy >= TN || Math.hypot((gx + 0.5) * TC - x, (gy + 0.5) * TC - y) > r) continue; const i = gy * TN + gx; if (this.tile[i] < 16 && (v === 3 || G[i] !== 2 && G[i] !== 3)) G[i] = v; } }
  cellAt(x, y) { return clamp(Math.floor(y / TC), 0, TN - 1) * TN + clamp(Math.floor(x / TC), 0, TN - 1); }
  ter(x, y) { return this.gnd[this.cellAt(x, y)]; }                                                 // 0 一般、1 路、2 河、3 橋
  gapAt(x, y) { return this.gap[this.cellAt(x, y)]; }
  /* 地形對走路速度的影響：路上快一點，涉水很慢 */
  pace(o) { const b = this.at(o).sp || 1, t = this.ter(o.x, o.y); return t === 2 ? Math.min(b, 1) * 0.6 : t ? Math.max(b, 1) * 1.1 : b; }
  mid(i) { return { x: (i % TN + 0.5) * TC, y: (Math.floor(i / TN) + 0.5) * TC }; }
  /* 離海岸多遠（負的是海裡）：圓角方形再加上彎曲 */
  land(x, y) {
    const p = this.ph, S = Math.sin, H = SIZE / 2, a = (x / H - 1) ** 2, b = (y / H - 1) ** 2;
    return H * (1 - (a * a * a + b * b * b) ** (1 / 6)) - 105 - 58 * S((x - y) * 0.0036 + p[1]) - 30 * S((x + y) * 0.0091 + p[4]) - 12 * S((x - y) * 0.026 + p[2]);
  }
  /* 最近的兩個區，以及離交界多遠（用來做漸層） */
  near2(x, y) {
    const p = this.ph, S = Math.sin, u = x + 150 * S(y * 0.0029 + p[0]) + 55 * S(y * 0.0083 + p[1]) + 40 * S(x * 0.0061 + p[2]) + 16 * S(y * 0.023 + p[6]), v = y + 150 * S(x * 0.0029 + p[3]) + 55 * S(x * 0.0083 + p[4]) + 40 * S(y * 0.0061 + p[5]) + 16 * S(x * 0.023 + p[7]);
    let a = 0, b = 0, da = 1e12, db = 1e12;
    for (let z = 0; z < 16; z++) { const X = u - this.site[z][0], Y = v - this.site[z][1], d = X * X + Y * Y; if (d < da) { b = a; db = da; a = z; da = d; } else if (d < db) { b = z; db = d; } }
    return [a, b, (db - da) / (2 * Math.hypot(this.site[a][0] - this.site[b][0], this.site[a][1] - this.site[b][1]))];
  }
  zone(o) { const z = this.tile[clamp(Math.floor(o.y / TC), 0, TN - 1) * TN + clamp(Math.floor(o.x / TC), 0, TN - 1)]; return z < 16 ? z : this.near2(o.x, o.y)[0]; }
  /* 區域內隨機一點，deep = 至少離邊界幾格 */
  spot(z, deep, f = Math.random) { const c = this.cells[z]; let i = c[0]; for (let n = 0; n < 60; n++) { i = c[Math.floor(f() * c.length)]; if (this.depth[i] >= deep) break; } return { x: (i % TN + f()) * TC, y: (Math.floor(i / TN) + f()) * TC }; }
  /* 走到指定幾區裡最近的安全點 */
  nearest(p, zones) { let best = p, bd = 1e9; for (const z of zones) for (const o of this.ring[z]) { const d = dist(p, o); if (d < bd) { bd = d; best = o; } } return { o: best, d: bd }; }
  at(o) { return BIOMES[this.biome[this.zone(o)]]; }
  /* 有稜有角的塊狀：n 個角、長軸 L 短軸 S、隨機轉向；rect 則是長方形 */
  chunk(k, x, y, L, S, f, rect) {
    const t = f() * Math.PI, n = rect ? 4 : 5 + Math.floor(f() * 3), c = Math.cos(rect ? (t - 1.57) * 0.16 : t), s = Math.sin(rect ? (t - 1.57) * 0.16 : t), a0 = f() * 6.283;
    const pts = Array.from({ length: n }, (_, i) => { const a = a0 + (i + (f() - 0.5) * 0.7) / n * 6.283, u = rect ? (i === 0 || i === 3 ? -L : L) : Math.cos(a) * L, v = rect ? (i < 2 ? -S : S) : Math.sin(a) * S; return [x + u * c - v * s, y + u * s + v * c]; });
    const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), o = { k, bi: this.now, x, y, r: L, pts, x0: Math.min(...X), y0: Math.min(...Y), x1: Math.max(...X), y1: Math.max(...Y) };
    this.add(k === 'b' ? this.bushGrid : this.grid, o); return o;
  }
  add(g, o) { const m = 16; for (let y = Math.max(0, Math.floor((o.y0 - m) / CELL)); y <= Math.min(GN - 1, Math.floor((o.y1 + m) / CELL)); y++) for (let x = Math.max(0, Math.floor((o.x0 - m) / CELL)); x <= Math.min(GN - 1, Math.floor((o.x1 + m) / CELL)); x++) g[y * GN + x].push(o); }
  circle(k, x, y, r) { const o = { k, bi: this.now, x, y, r, x0: x - r, y0: y - r, x1: x + r, y1: y + r }; this.add(k === 'b' ? this.bushGrid : this.grid, o); return o; }
  rect(k, x, y, w, h) { const o = { k, box: 1, x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 }; this.add(this.grid, o); return o; }
  fill(z, b, f) {
    this.now = BIOMES.indexOf(b);
    const put = this.put, area = this.cells[z].length * TC * TC / (CFG.Z * CFG.Z), n = v => Math.round((v || 0) * area), c = this.center[z];
    const ok = (x, y, r, gap) => this.land(x, y) > r + 42 && this.gapAt(x, y) * TC * 0.8 > Math.min(r, 150) + 12 && put.every(p => Math.abs(p[0] - x) > p[2] + r + gap || Math.hypot(p[0] - x, p[1] - y) > p[2] + r + gap);
    /* mix：可以稍微長到隔壁區去，交界才不會一刀切 */
    const spot = (r, gap, mix) => { for (let i = 0; i < 25; i++) { const o = this.spot(z, mix ? 0 : 3, f), x = o.x + (mix ? (f() - 0.5) * mix : 0), y = o.y + (mix ? (f() - 0.5) * mix : 0); if (ok(x, y, r, gap)) { put.push([x, y, r]); return [x, y]; } } return null; };
    if (b.h) for (let gy = -4; gy <= 4; gy++) for (let gx = -4; gx <= 4; gx++) {
      const x = c.x + gx * 400 + (gy & 1) * 130 + (f() - 0.5) * 80, y = c.y + gy * 390 + (f() - 0.5) * 80, w = 150 + f() * 110, h = 130 + f() * 90;
      if (this.land(x, y) < 210 || this.zone({ x, y }) !== z || this.depth[Math.floor(y / TC) * TN + Math.floor(x / TC)] < 5 || this.gapAt(x, y) < 9) continue;
      this.rect('h', x, y, w, h); put.push([x, y, Math.hypot(w, h) / 2]);
    }
    /* 地標和道具 */
    for (const [s, m] of DECK[this.now]) for (let i = 0; i < Math.max(1, n(m)); i++) {
      if (s === 'pool') { const L = 62 + f() * 48, q = spot(L, 30); if (q) this.chunk('u', q[0], q[1], L, L * (0.58 + f() * 0.25), f).low = 1; if (q && this.now === 2) for (let j = 0; j < 4; j++) { const a = f() * 6.28, x = q[0] + Math.cos(a) * (L + 34), y = q[1] + Math.sin(a) * (L + 34); if (ok(x, y, 22, -10) || this.land(x, y) > 90 && this.gapAt(x, y) > 2) { this.now = 10; this.circle('t', x, y, 20); this.now = 2; put.push([x, y, 20]); } } continue; }
      let [w, h, low, turn] = PROP[s]; if (turn && f() < 0.5) [w, h] = [h, w]; const q = spot(Math.max(w, h) / 2, 30); if (q) { const o = this.rect('x', q[0], q[1], w, h); o.s = s; o.bi = this.now; if (low) o.low = 1; }
    }
    if (b.crystal) { const q = spot(92, 30); if (q) this.chunk('c', q[0], q[1], 92, 62, f); }
    for (let i = 0; i < n(b.w); i++) { const q = spot(100, 20); if (q) { const v = f() < 0.5, L = 110 + f() * 110; this.rect('w', q[0], q[1], v ? 20 : L, v ? L : 20); } }
    for (let i = 0; i < n(b.p); i++) { const q = spot(this.now === 8 ? 20 : 40, 34); if (q) { if (z >= 0 && this.now === 8) this.circle('p', q[0], q[1], 17); else { const v = f(); v < 0.6 ? this.rect('p', q[0], q[1], 32, 32) : v < 0.8 ? this.rect('p', q[0], q[1], 92, 26) : this.rect('p', q[0], q[1], 26, 92); } } }
    for (let i = 0; i < n(b.r); i++) { const r = 26 + f() * 38, q = spot(r, 32, 160); if (q) b.crystal ? this.chunk('c', q[0], q[1], r, r * 0.72, f) : this.chunk('r', q[0], q[1], r, r * (0.5 + f() * 0.35), f); }
    for (let i = 0; i < n(b.t); i++) { const r = b.thin ? 11 : 17 + f() * 10, q = spot(r, b.thin ? 30 : 40, 260); if (q) this.circle('t', q[0], q[1], r); }
    for (let i = 0; i < n(b.b); i++) { const r = 42 + f() * 26, o = this.spot(z, 0, f), x = o.x + (f() - 0.5) * 200, y = o.y + (f() - 0.5) * 200; if (this.land(x, y) > r + 10 && this.gapAt(x, y) > 2 && [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30]].every(q => !this.solid(x + q[0], y + q[1]))) this.chunk('b', x, y, r * (this.now === 12 ? 1.35 : 1.2), r * (this.now === 12 ? 0.85 : 0.6 + f() * 0.3), f, this.now === 12); }
  }
  cell(g, x, y) { return g[clamp(Math.floor(y / CELL), 0, GN - 1) * GN + clamp(Math.floor(x / CELL), 0, GN - 1)]; }
  push(o, r) {
    o.x = clamp(o.x, r, SIZE - r); o.y = clamp(o.y, r, SIZE - r);
    for (const q of this.cell(this.grid, o.x, o.y)) {
      if (q.pts) {
        const [px, py, ex, ey] = onPoly(q.pts, o.x, o.y), dx = o.x - px, dy = o.y - py, d = Math.hypot(dx, dy), inside = inPoly(q.pts, o.x, o.y);
        if (!inside && d >= r) continue;
        if (d > 0.01) { const m = (inside ? -r : r) / d; o.x = px + dx * m; o.y = py + dy * m; } else { const l = Math.hypot(ex, ey); o.x = px + ey / l * r; o.y = py - ex / l * r; }
        continue;
      }
      const cx = q.box ? clamp(o.x, q.x0, q.x1) : q.x, cy = q.box ? clamp(o.y, q.y0, q.y1) : q.y, R = q.box ? r : r + q.r, dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy);
      if (d >= R) continue;
      if (d > 0.01) { o.x = cx + dx / d * R; o.y = cy + dy / d * R; }
      else { const e = [o.x - q.x0, q.x1 - o.x, o.y - q.y0, q.y1 - o.y], i = e.indexOf(Math.min(...e)); if (i === 0) o.x = q.x0 - r; else if (i === 1) o.x = q.x1 + r; else if (i === 2) o.y = q.y0 - r; else o.y = q.y1 + r; }
    }
    this.shore(o, r);
  }
  shore(o, r) {                                                                                     // 不能走進海裡：沿著海岸把人推回來
    if (Math.min(o.x, o.y, SIZE - o.x, SIZE - o.y) > 640) return;
    for (let i = 0; i < 4; i++) { const d = this.land(o.x, o.y); if (d >= r - 0.1) return; const gx = this.land(o.x + 4, o.y) - this.land(o.x - 4, o.y), gy = this.land(o.x, o.y + 4) - this.land(o.x, o.y - 4), l = Math.hypot(gx, gy) || 1; const k = Math.min(3, 8 / l) * (r - d) / l; o.x += gx * k; o.y += gy * k; }
  }
  move(o, dx, dy, r) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8)); for (let i = 0; i < n; i++) { o.x += dx / n; o.y += dy / n; this.push(o, r); } }
  solid(x, y) { for (const q of this.cell(this.grid, x, y)) if (q.low) continue; else if (q.pts ? inPoly(q.pts, x, y) : q.box ? x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1 : Math.hypot(x - q.x, y - q.y) < q.r) return true; return false; }
  los(a, b) { const d = dist(a, b), n = Math.ceil(d / 14); for (let i = 1; i < n; i++) if (this.solid(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; }
  bush(o) { for (const q of this.cell(this.bushGrid, o.x, o.y)) if (inPoly(q.pts, o.x, o.y)) return true; return false; }
  free(x, y, r) { const o = { x, y }; this.push(o, r); return o; }
}
/* 縮圈計畫：從最後一區往外長回去，保證每次剩下的區域都相連 */
function shrinkPlan(adj) {
  const keep = [], s = new Set([rnd(16)]);
  for (const n of [1, 2, 4, 7, 11]) {
    while (s.size < n) { const o = shuffle([...new Set([...s].flatMap(z => adj[z]))].filter(z => !s.has(z))); s.add(o[0]); }
    keep.unshift([...s]);
  }
  return keep;
}
function ticker(ms, fn) {                     // 用 Worker 計時：主機切分頁時不會停住；回傳停止用的函式
  let id = 0, w = null;
  try { w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))); w.onmessage = fn; w.onerror = () => { w = null; id = id || setInterval(fn, ms); }; } catch { id = setInterval(fn, ms); }
  return () => { if (w) w.terminate(); clearInterval(id); };
}
const NAMES = '阿強 小美 老王 阿呆 小雪 大熊 阿飛 小黑 阿土 阿花 胖虎 小智 阿伯 小虎 美玲 志明 春嬌 阿龍 小白 阿寶 大頭 阿吉 豆豆 小刀 石頭 阿水 木木 火哥 金毛 小丸 阿福 老張 小李 阿德 毛毛 球球 皮皮 糖糖 阿海 山貓 黑狗 白兔 飛鼠 刺蝟 烏鴉 老鷹 灰狼 狐狸'.split(' ');
