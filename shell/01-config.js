/* ───────── 數值設定 ───────── */
const CFG = {
  W: 1440, H: 810, Z: 1800, total: 96, maxHumans: 8,                 // Z：每個區域的邊長
  r: 13, speed: 190, hp: 20,
  shrink: [100, 80, 70, 60, 50], deadDps: 1.8, finalAfter: 70,         // 每次縮圈的間隔秒數
  slots: 4, stack: 3,                                                // 最多帶 4 種主動道具；同一種（醫療包）最多疊 3 個
  heal: 10, healTime: 2.5,
  downTime: 20, reviveR: 52, reviveTime: 3,
  loot: [[1, 4], [2, 4], [3, 5], [4, 2], [5, 1]],                    // 每區掉落：[物品, 數量]
  tick: 30, send: 20, delay: 100
};
const WEAPON = [
  { name: '空手', dmg: 2, wind: 0.16, rec: 0.12, rate: 0.55, reach: 40, stab: 6, slow: 0.5 },
  { name: '匕首', dmg: 5, wind: 0.2, rec: 0.16, rate: 0.62, reach: 54, stab: 5, slow: 0.45 },
  { name: '弓', dmg: 6, wind: 0.5, rec: 0.14, rate: 1, spd: 760, range: 640, slow: 0.35 }
];
/* 物品：wt 重量，cut 減傷 */
const ITEM = { 1: { name: '匕首', c: '#ffd35c' }, 2: { name: '弓', c: '#7fe0ff' }, 3: { name: '醫療包', c: '#7ddc7a' }, 4: { name: '皮甲', cut: 0.2, c: '#d99a5b' }, 5: { name: '鐵甲', cut: 0.4, c: '#c9d3e0' } };
const has5 = k => Number.isInteger(k) && k > 0 && k < 6;
const bagOf = p => [p.has, p.med, p.arm, p.sl];                                                                  // [武器, 醫療包數, 防具, 4 格各放什麼]
/* 撿不撿得起來：防具另外穿，不佔格子 */
const full = (v, k) => !v[3].includes(k) && !v[3].includes(0);
const fits = (v, k) => k > 3 ? v[2] !== k : !full(v, k) && (k < 3 ? !(v[0] & k) : v[1] < CFG.stack);
/* 16 種生態。t 樹、r 岩石、b 草叢、h 房屋、w 斷牆、p 柱子 的數量 */
const BIOMES = [
  { name: '草原', c: '#3f5c36', t: 10, r: 4, b: 16, tip: '草叢可以躲藏' },
  { name: '森林', c: '#2c4a30', t: 60, r: 4, b: 18, tip: '樹很多，適合埋伏' },
  { name: '沙漠', c: '#8a744a', t: 0, r: 12, b: 0, sp: 0.92, tip: '開闊，走路稍慢' },
  { name: '雪原', c: '#8fa3b3', t: 14, r: 8, b: 0, ice: 1, tip: '地面會滑' },
  { name: '沼澤', c: '#3d4a35', t: 18, r: 2, b: 14, sp: 0.78, tip: '走路很慢' },
  { name: '火山', c: '#4d2e2a', t: 0, r: 22, b: 0, lava: 1, tip: '會噴發，看到紅圈快躲' },
  { name: '廢墟', c: '#55534d', t: 4, r: 8, b: 4, w: 26, tip: '斷牆多，好找掩護' },
  { name: '城鎮', c: '#5b5650', t: 6, r: 0, b: 2, h: 16, tip: '房屋擋視線，巷戰' },
  { name: '墓園', c: '#33363f', t: 10, r: 0, b: 4, p: 30, fog: 330, tip: '霧很濃，看不遠' },
  { name: '礦坑', c: '#41392f', t: 0, r: 70, b: 0, tip: '到處是岩石' },
  { name: '海灘', c: '#a8925f', t: 12, r: 5, b: 3, sp: 1.08, tip: '開闊，走路較快' },
  { name: '竹林', c: '#3f5a3a', t: 95, r: 0, b: 10, thin: 1, tip: '竹子密集，箭很難射穿' },
  { name: '農田', c: '#6a5f32', t: 3, r: 0, b: 44, tip: '作物很高，到處能躲' },
  { name: '遺跡', c: '#5a5a44', t: 4, r: 4, b: 4, p: 36, more: 3, tip: '武器較多' },
  { name: '毒霧谷', c: '#46503a', t: 12, r: 10, b: 6, toxic: 0.25, more: 4, tip: '會慢慢扣血，武器最多' },
  { name: '水晶洞', c: '#3a3f5e', t: 0, r: 30, b: 0, sp: 1.12, crystal: 1, tip: '走路很快' }
];
const SIZE = CFG.Z * 4;
const $ = id => document.getElementById(id);
const cv = $('cv');
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const num = v => Number.isFinite(v) ? v : 0;
const rnd = n => Math.floor(Math.random() * n);
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function shuffle(a, f = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
