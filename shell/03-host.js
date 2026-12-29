/* ───────── 主機：遊戲邏輯 ───────── */
class Game {
  constructor(to, all) { this.to = to; this.all = all; this.humans = {}; this.size = 2; this.phase = 'lobby'; this.P = []; }
  /* 待機室 */
  addHuman(id, name) {
    const used = Object.values(this.humans).map(h => h.team); let team = 0; while (used.includes(team)) team++;
    this.humans[id] = { id, name: String(name || '玩家').slice(0, 8), team, ready: false, idx: -1 };
    if (this.phase !== 'lobby') this.to(id, this.goMsg(-1));
  }
  removeHuman(id) {
    const h = this.humans[id]; delete this.humans[id];
    if (h && this.P[h.idx]) { const p = this.P[h.idx]; p.human = null; p.b = newBrain(); }        // 離開的人由 AI 接手
  }
  setSize(n) {
    this.size = clamp(n | 0, 1, 4); const cnt = {};
    for (const h of Object.values(this.humans)) { h.ready = false; if ((cnt[h.team] = (cnt[h.team] || 0) + 1) > this.size) { cnt[h.team]--; let t = 0; while (Object.values(this.humans).some(o => o !== h && o.team === t)) t++; h.team = t; cnt[t] = 1; } }
  }
  setTeam(h, t) { t = clamp(t | 0, 0, CFG.maxHumans - 1); if (Object.values(this.humans).filter(o => o !== h && o.team === t).length < this.size) { h.team = t; h.ready = false; } }
  waiting() { return Object.values(this.humans).filter(h => h.id !== 'host' && !h.ready).length; }

  start() {
    if (this.waiting()) return;
    this.seed = rnd(1e9); this.world = new World(this.seed); this.keep = shrinkPlan(this.world.adj);
    this.time = 0; this.stage = 0; this.shrinkT = CFG.shrink[0]; this.dead = new Set(); this.arrows = []; this.lava = []; this.lavaT = 0; this.nextId = 1; this.finalT = 0; this.gridT = 0;
    const names = shuffle([...NAMES, ...NAMES.map(n => n + '二')]), groups = {}, teams = [];
    for (const h of Object.values(this.humans)) (groups[h.team] = groups[h.team] || []).push(h);
    for (const g of Object.values(groups)) teams.push([...g]);
    while (teams.length < CFG.total / this.size) teams.push([]);
    shuffle(teams);
    this.P = [];
    const zones = shuffle([...Array(16).keys()]), placed = Array.from({ length: 16 }, () => []);   // 平均分配：隊伍輪流放進 16 區
    teams.forEach((t, ti) => {
      const z = zones[ti % 16]; let best = null, bd = -1;
      for (let i = 0; i < 40; i++) { const o = this.world.spot(z, 8), d = Math.min(9999, ...placed[z].map(q => dist(q, o))); if (d > bd) { bd = d; best = o; } }
      placed[z].push(best);
      for (let k = 0; k < this.size; k++) {
        const h = t[k], s = this.world.free(best.x + (k % 2) * 46, best.y + (k >> 1) * 46, CFG.r), i = this.P.length;
        this.P.push({ i, team: ti, human: h ? h.id : null, name: h ? h.name : names[i % names.length], x: s.x, y: s.y, a: Math.random() * 6.28, hp: CFG.hp, st: 0, has: 0, med: 0, arm: 0, sl: [0, 0, 0, 0], w: 0, kills: 0, hurtAt: -99, act: 0, rev: 0, by: -1, spec: -1, b: h ? null : newBrain() });
        if (h) h.idx = i;
      }
    });
    this.items = new Map();
    for (let z = 0; z < 16; z++) {
      const list = CFG.loot.flatMap(([k, n]) => Array(n).fill(k)); for (let i = 0; i < (BIOMES[this.world.biome[z]].more || 0); i++) list.push(1 + rnd(5));
      for (const k of list) { const o = this.world.spot(z, 3); this.drop(k, o.x, o.y, true); }
    }
    this.phase = 'play'; this.teamsLeft = teams.length; this.winner = -1;
    for (const h of Object.values(this.humans)) this.to(h.id, this.goMsg(h.idx));
  }
  drop(k, x, y, quiet) { const s = this.world.free(x, y, 16), o = { id: this.nextId++, k, x: Math.round(s.x), y: Math.round(s.y) }; this.items.set(o.id, o); if (!quiet) this.all({ t: 'it', a: [o.id, o.k, o.x, o.y] }); }
  pick(p, o, held = -1) {
    if (!o || p.st || dist(p, o) > 60 || !fits(bagOf(p), o.k)) return;
    this.items.delete(o.id); this.all({ t: 'it', d: o.id });
    if (o.k < 4 && !p.sl.includes(o.k)) { const i = p.sl.findIndex((k, n) => !k && n !== held); p.sl[i < 0 ? held : i] = o.k; }      // 先放進沒選到的空格，才不會一撿就拿在手上
    if (o.k < 3) { p.has |= o.k; if (!p.w || p.b) p.w = o.k; } else if (o.k === 3) p.med++; else { if (p.arm) this.drop(p.arm, p.x + 30, p.y); p.arm = o.k; }
    if (p.human) this.to(p.human, { t: 'got', k: o.k });
  }
  throwOut(p, k) {
    if (p.st) return;
    if (k < 3) { if (!(p.has & k)) return; p.has &= ~k; if (p.w === k) p.w = p.has; } else if (k === 3) { if (!p.med) return; p.med--; } else { if (p.arm !== k) return; p.arm = 0; }
    this.tidy(p); this.drop(k, p.x + Math.cos(p.a) * 46, p.y + Math.sin(p.a) * 46);
  }
  tidy(p) { p.sl = p.sl.map(k => k && (k === 3 ? p.med : p.has & k) ? k : 0); if (p.w === 3 && !p.med) p.w = 0; }                        // 用完或丟掉就空出格子
  heal(p) { if (p.st || !p.med || this.time - (p.healAt || -9) < CFG.healTime * 0.8) return; p.healAt = this.time; p.med--; this.tidy(p); p.hp = Math.min(CFG.hp, p.hp + CFG.heal); }
  goMsg(me) { return { t: 'go', seed: this.seed, keep: this.keep, me, names: this.P.map(p => p.name), teams: this.P.map(p => p.team), hum: this.P.map(p => p.human ? 1 : 0), items: [...this.items.values()].map(o => [o.id, o.k, o.x, o.y]), pos: me >= 0 ? [this.P[me].x, this.P[me].y] : null }; }
  toLobby() { this.phase = 'lobby'; this.P = []; for (const h of Object.values(this.humans)) { h.ready = false; h.idx = -1; } }

  onMsg(id, m) {
    const h = this.humans[id];
    if (!h || !m) return;
    if (m.t === 'pong') { const ms = performance.now() - num(m.n); if (ms >= 0 && ms < 10000) h.ping = h.ping === undefined ? ms : h.ping * 0.6 + ms * 0.4; return; }
    if (this.phase === 'lobby') { if (m.t === 'team') this.setTeam(h, num(m.n)); else if (m.t === 'ready') h.ready = !!m.on; return; }
    const p = this.P[h.idx];
    if (!p || p.human !== id) return;
    if (m.t === 'pos' && p.st < 2) { p.x = clamp(num(m.x), 0, SIZE); p.y = clamp(num(m.y), 0, SIZE); p.a = num(m.a); p.act = clamp(num(m.c), 0, 3); const w = m.w | 0; if (w === 0 || (w === 3 ? p.med : w < 3 && p.has & w)) p.w = w; }
    else if (m.t === 'pick') this.pick(p, this.items.get(m.id), Number.isInteger(m.s) && m.s >= 0 && m.s < 4 && !p.sl[m.s] ? m.s : -1);
    else if (m.t === 'drop' && has5(m.k)) this.throwOut(p, m.k);
    else if (m.t === 'heal') this.heal(p);
    else if (m.t === 'atk' && !p.st && this.time >= (p.atkT || 0)) { const w = m.w | 0; if (w < 0 || w > 2 || w && !(p.has & w)) return; p.atkT = this.time + WEAPON[w].rate * 0.8; p.w = w; p.a = num(m.a); this.attack(p, w, p.a, 12); }
  }
  near(x, y, m, r = 1050) { for (const h of Object.values(this.humans)) { const f = this.focus(h); if (f && Math.abs(f.x - x) < r && Math.abs(f.y - y) < r) this.to(h.id, m); } }
  /* 觀戰：自己出局後看隊友，再來看擊敗自己的人 */
  focus(h) {
    let p = this.P[h.idx];
    if (p && p.st < 2) return p;
    let q = p && this.P.find(o => o.team === p.team && o.st < 2);
    if (q) return q;
    q = this.P[h.spec]; let guard = 0;
    if (!q && p) q = this.P[p.by];
    while (q && q.st === 2 && guard++ < 96) q = this.P[q.by];
    if (!q || q.st === 2) q = this.P.find(o => o.st < 2 && o.human) || this.P.find(o => o.st < 2);
    h.spec = q ? q.i : -1; return q;
  }

  /* 戰鬥 */
  foe(a, b) { return a.team !== b.team && b.st < 2; }
  attack(p, w, a, pad = 0) {
    const s = WEAPON[w];
    p.shownAt = this.time;
    this.near(p.x, p.y, { t: 'fx', k: w, i: p.i, x: Math.round(p.x), y: Math.round(p.y), a: +a.toFixed(3) });
    if (s.spd) { this.arrows.push({ x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 14, a, left: s.range, p, pad }); return; }
    let best = null, bd = 1e9;
    for (const q of this.P) if (this.foe(p, q)) { const d = dist(p, q); if (d < s.reach + CFG.r + pad && d < bd && inFront(p, q, a, s.stab + pad * 0.4)) { bd = d; best = q; } }
    if (best) this.damage(best, s.dmg, p);
  }
  damage(v, d, by) {
    if (v.st === 2 || this.phase !== 'play') return;
    if (by && v.arm) d *= 1 - ITEM[v.arm].cut;                                                       // 防具只擋玩家的攻擊
    v.hp -= d; if (by) { v.hurtAt = this.time; v.lastBy = by.i; }
    if (v.b && by) { v.b.alert = by; v.b.alertAt = this.time; }
    if (by && by.human) this.to(by.human, { t: 'hit', x: Math.round(v.x), y: Math.round(v.y), d: +d.toFixed(1), dn: v.hp <= 0 ? 1 : 0 });
    if (v.human && by) this.to(v.human, { t: 'ouch', a: +ang(v, by).toFixed(2) });
    if (v.hp > 0) return;
    if (v.st === 0) {
      v.downBy = by ? by.i : v.lastBy !== undefined && this.time - v.hurtAt < 12 ? v.lastBy : -1;
      if (this.P.some(o => o.team === v.team && o !== v && o.st === 0)) { v.st = 1; v.hp = CFG.hp; v.rev = 0; v.act = 0; if (v.b) v.b.act = null; return; }
      this.out(v);
      for (const o of this.P) if (o.team === v.team && o.st === 1) this.out(o);                     // 全隊倒地就出局
    } else this.out(v);
  }
  out(v) {
    if (v.st === 2) return;
    v.st = 2; v.hp = 0; v.by = v.downBy;
    const k = this.P[v.downBy];
    if (k && k !== v && k.team !== v.team) k.kills++;
    for (const k of [...[1, 2].filter(w => v.has & w), ...Array(v.med).fill(3), ...(v.arm ? [v.arm] : [])]) this.drop(k, v.x + rnd(90) - 45, v.y + rnd(90) - 45);
    v.has = v.med = v.arm = 0; v.sl = [0, 0, 0, 0];
    this.all({ t: 'kill', v: v.i, k: k && k.team !== v.team ? k.i : -1, n: k ? k.kills : 0 });
    const left = new Set(this.P.filter(o => o.st < 2).map(o => o.team));
    if (!left.has(v.team)) for (const o of this.P) if (o.team === v.team && o.human) this.to(o.human, { t: 'out', rank: left.size + 1, kills: this.P.filter(q => q.team === v.team).map(q => [q.name, q.kills]) });
    this.teamsLeft = left.size;
    if (left.size <= 1 && this.phase === 'play') {
      this.phase = 'end'; this.winner = [...left][0]; const w = this.P.filter(o => o.team === this.winner);
      this.all({ t: 'end', team: this.winner, who: w.map(o => [o.name, o.kills]) });
    }
  }

  update(dt) {
    if (this.phase !== 'play') return;
    this.time += dt;
    if (this.stage < 5 && (this.shrinkT -= dt) <= 0) {
      const k = this.keep[this.stage]; for (let z = 0; z < 16; z++) if (!k.includes(z)) this.dead.add(z);
      this.stage++; this.shrinkT = CFG.shrink[this.stage] || 0;
    }
    if (this.stage === 5) this.finalT += dt;
    const late = this.finalT > CFG.finalAfter;                          // 決戰太久：全場一起扣血，避免躲著不打
    for (const p of this.P) {
      if (p.st === 2) continue;
      const z = this.world.zone(p), bio = BIOMES[this.world.biome[z]];
      if (this.dead.has(z)) this.damage(p, CFG.deadDps * (1 + this.stage * 0.25) * dt); else if (late) this.damage(p, 0.6 * dt); else if (bio.toxic && p.st === 0 && p.hp > 6) p.hp -= bio.toxic * dt;
      if (p.st === 0) {
        if (p.b) for (const o of this.items.values()) if (Math.abs(o.x - p.x) < 28 && Math.abs(o.y - p.y) < 28 && this.wants(p, o.k)) { this.pick(p, o); break; }
      } else if (p.st === 1) {
        this.damage(p, CFG.hp / CFG.downTime * dt);
        if (p.st === 1) { const h = this.P.some(o => o.team === p.team && o.st === 0 && dist(o, p) < CFG.reviveR); p.rev = h ? p.rev + dt : 0; if (p.rev >= CFG.reviveTime) { p.st = 0; p.hp = 8; p.rev = 0; } }
      }
    }
    this.updateArrows(dt); this.updateLava(dt);
    for (const p of this.P) if (p.b && p.st === 0) this.bot(p, dt);
  }
  updateArrows(dt) {
    for (const o of this.arrows) {
      let s = Math.min(o.left, WEAPON[2].spd * dt); o.left -= s;
      while (s > 0 && !o.dead) {
        const k = Math.min(9, s); s -= k; o.x += Math.cos(o.a) * k; o.y += Math.sin(o.a) * k;
        if (this.world.solid(o.x, o.y)) { o.dead = 1; break; }
        for (const q of this.P) if (this.foe(o.p, q) && Math.abs(q.x - o.x) < 30 && Math.abs(q.y - o.y) < 30 && dist(q, o) < CFG.r + 4 + o.pad * 0.6) { this.damage(q, WEAPON[2].dmg, o.p); o.dead = 1; break; }
      }
      if (o.left <= 0) o.dead = 1;
    }
    this.arrows = this.arrows.filter(o => !o.dead);
  }
  updateLava(dt) {
    if ((this.lavaT -= dt) <= 0) {
      this.lavaT = 1.1;
      const z = this.world.biome.findIndex(b => BIOMES[b].lava), here = this.P.filter(p => p.st < 2 && this.world.zone(p) === z);
      if (here.length && !this.dead.has(z)) for (let i = 0; i < 2; i++) { const q = here[rnd(here.length)], o = { x: q.x + rnd(260) - 130, y: q.y + rnd(260) - 130, r: 78, t: 1.3 }; this.lava.push(o); this.near(o.x, o.y, { t: 'lava', x: Math.round(o.x), y: Math.round(o.y), r: o.r, s: o.t }); }
    }
    for (const o of this.lava) if ((o.t -= dt) <= 0) for (const p of this.P) if (p.st < 2 && dist(p, o) < o.r) this.damage(p, 5);
    this.lava = this.lava.filter(o => o.t > 0);
  }

  /* ───── AI：等級＝擊殺數，越高越會打 ───── */
  skill(p) { return clamp(p.b.base + p.kills * 0.13, 0, 1); }
  sees(p, q, s) {
    const d = dist(p, q), bio = this.world.at(p), max = Math.min(bio.fog ? 260 : 999, 300 + 310 * s);
    if (d > max) return false;
    if (d > 85 && this.time - (q.shownAt || -9) > 1 && this.world.bush(q)) return false;               // 躲在草叢裡看不到
    return this.world.los(p, q);
  }
  safeSpot(p) {
    return this.world.nearest(p, this.stage < 5 ? this.keep[this.stage] : this.keep[4]);
  }
  think(p) {
    const b = p.b, s = this.skill(p), now = this.time; b.next = now + 0.16 + Math.random() * 0.1;
    /* 縮圈：越聰明越早走 */
    const z = this.world.zone(p), doomed = this.stage < 5 && !this.keep[this.stage].includes(z), safe = doomed || this.dead.has(z) ? this.safeSpot(p) : null;
    const flee = safe && (this.dead.has(z) || this.shrinkT < safe.d / 150 + 4 + s * 14);
    /* 找敵人 */
    let foe = null, bd = 1e9;
    for (const q of this.P) if (this.foe(p, q) && Math.abs(q.x - p.x) < 640 && Math.abs(q.y - p.y) < 640) { const d = dist(p, q) + (q.st ? 260 : 0); if (d < bd && this.sees(p, q, s)) { bd = d; foe = q; } }
    if (!foe && b.alert && now - b.alertAt < 2.5 && b.alert.st < 2 && dist(p, b.alert) < 700) foe = b.alert;
    if (foe !== b.foe) { b.foe = foe; b.seeAt = now + (foe ? 1.35 - 1.12 * s + Math.random() * 0.3 : 0); b.calm = !!foe && foe !== b.alert && s < 0.35 && Math.random() < 0.72 - this.stage * 0.2; }   // 菜鳥有時會裝作沒看到
    if (b.alert && now - b.alertAt < 0.5) b.calm = false;
    const mate = this.P.find(o => o.team === p.team && o.st === 1 && dist(o, p) < 700), lead = this.P.find(o => o.team === p.team && o.st === 0 && o.human) || this.P.find(o => o.team === p.team && o.st === 0);
    const item = this.nearItem(p, p.has ? 520 : 1100);
    b.mode = 'go';
    /* 補血：沒人看到、或離敵人夠遠才停下來用 */
    if (p.med && p.hp <= CFG.hp - 8 && !b.act && (!foe || dist(p, foe) > 380 && s > 0.3)) b.healT = b.healT || CFG.healTime; else if (foe && dist(p, foe) < 300) b.healT = 0;
    if (flee && !(foe && bd < 120 && !this.dead.has(z))) { b.goal = safe.o; return; }
    if (foe && !b.calm) {
      const d = dist(p, foe), hurt = p.hp < 8 && s > 0.35 && now - p.hurtAt < 4 && foe.hp > p.hp;
      if (!p.has && item && d > 90) { b.goal = item; return; }                                          // 沒武器先搶武器
      b.mode = 'fight'; p.w = p.has & 2 && (d > 95 || !(p.has & 1)) ? 2 : p.has & 1 ? 1 : 0;
      if (hurt || (!p.has && foe.has && s > 0.15)) { const a = ang(foe, p); b.goal = { x: p.x + Math.cos(a) * 300, y: p.y + Math.sin(a) * 300 }; return; }
      if (p.w === 2) { const side = s > 0.25 ? b.side : 0, want = 300 + b.taste * 90, a = ang(foe, p) + side * 0.5; if (Math.random() < 0.12) b.side *= -1; b.goal = Math.abs(d - want) < 60 && !side ? null : { x: foe.x + Math.cos(a) * want, y: foe.y + Math.sin(a) * want }; }
      else b.goal = s > 0.5 && this.time < (p.atkT || 0) - 0.15 ? { x: p.x + Math.cos(ang(foe, p) + b.side) * 60, y: p.y + Math.sin(ang(foe, p) + b.side) * 60 } : { x: foe.x, y: foe.y };
      return;
    }
    if (mate) { b.goal = { x: mate.x + 18, y: mate.y }; return; }
    if (item && (!p.has || dist(p, item) < 420)) { b.goal = item; return; }
    if (lead && lead !== p && dist(lead, p) > 130) { b.goal = { x: lead.x + b.taste * 70 - 35, y: lead.y + b.side * 45 }; return; }
    if (lead && lead !== p) { b.goal = null; return; }
    /* 閒晃：菜鳥原地逛，高手主動找人 */
    if (!b.goal || b.wander === undefined || now > b.wander || dist(p, b.goal) < 60) {
      b.wander = now + 5 + Math.random() * 7;
      const okz = this.stage < 5 ? this.keep[this.stage] : this.keep[4];
      let q = null; if (s > 0.3 || this.stage >= 3 || Math.random() < 0.15 + this.stage * 0.2) { let d0 = 1e9; for (const o of this.P) if (this.foe(p, o)) { const d = dist(p, o); if (d < d0 && okz.includes(this.world.zone(o))) { d0 = d; q = o; } } }
      if (q && dist(q, p) < 1200 + 2500 * (s + this.stage * 0.2)) b.goal = { x: q.x + rnd(300) - 150, y: q.y + rnd(300) - 150 };
      else { const zz = okz.includes(z) ? z : okz[rnd(okz.length)]; b.goal = this.world.spot(zz, 6); }
    }
  }
  wants(p, k) { return fits(bagOf(p), k) && (k < 3 || (k === 3 || k > p.arm)); }
  nearItem(p, r) { let best = null, bd = r; for (const o of this.items.values()) if (Math.abs(o.x - p.x) < bd && Math.abs(o.y - p.y) < bd && this.wants(p, o.k) && !this.dead.has(this.world.zone(o))) { const d = dist(p, o) * (!p.has && o.k > 2 ? 2.2 : 1); if (d < bd) { bd = d; best = o; } } return best; }
  bot(p, dt) {
    const b = p.b, now = this.time, s = this.skill(p);
    if (now >= b.next) this.think(p);
    let sp = CFG.speed * this.world.pace(p) * (0.88 + 0.12 * s), a = null;
    if (b.healT > 0) { sp *= 0.3; if ((b.healT -= dt) <= 0) { b.healT = 0; this.heal(p); } }
    if (now < b.unstick) a = b.unA;
    else if (b.goal && dist(p, b.goal) > 14) a = ang(p, b.goal);
    if (b.act) sp *= WEAPON[b.act.w].slow; else if (now < b.recT) sp *= 0.5;
    if (a !== null) {
      const ox = p.x, oy = p.y; this.world.move(p, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt, CFG.r);
      if (Math.hypot(p.x - ox, p.y - oy) < sp * dt * 0.45) { if ((b.stuck += dt) > 0.25) { b.stuck = 0; b.unstick = now + 0.45 + Math.random() * 0.4; b.unA = a + b.side * (1.2 + Math.random() * 0.7); if (Math.random() < 0.3) b.side *= -1; } } else b.stuck = Math.max(0, b.stuck - dt);
      if (b.mode !== 'fight') p.a = a;
    }
    /* 攻擊 */
    p.act = b.healT > 0 ? 2 + 1 - b.healT / CFG.healTime : 0;
    if (b.healT > 0) { b.act = null; return; }
    const f = b.foe;
    if (!f || f.st === 2 || b.mode !== 'fight') { b.act = null; return; }
    const d = dist(p, f), w = WEAPON[p.w]; p.a = ang(p, f);
    if (b.act) {
      b.act.t -= dt; p.act = 1 - b.act.t / b.act.w0;
      if (b.act.t > 0) return;
      const lead = s > 0.35 && f.vx !== undefined ? d / (w.spd || 1e9) * s : 0, aim = Math.atan2(f.y + (f.vy || 0) * lead - p.y, f.x + (f.vx || 0) * lead - p.x);
      this.attack(p, b.act.w, aim + (Math.random() - 0.5) * 2 * (0.3 - 0.26 * s)); b.recT = now + w.rec; p.atkT = now + w.rate * (1.9 - 0.9 * s) - w.wind; b.act = null; p.act = 0; return;
    }
    if (now < b.seeAt || now < (p.atkT || 0)) return;
    if (w.spd ? d < w.range * 0.92 && this.world.los(p, f) : d < w.reach + CFG.r - 4) b.act = { w: p.w, t: w.wind, w0: w.wind };
  }
  /* 記錄移動速度，給 AI 預判用 */
  track(dt) { for (const p of this.P) { if (p.px !== undefined) { p.vx = (p.x - p.px) / dt; p.vy = (p.y - p.py) / dt; } p.px = p.x; p.py = p.y; } }

  lobbyMsg() { return { t: 'l', size: this.size, hs: Object.values(this.humans).map(h => [h.id, h.name, h.team, h.ready ? 1 : 0, h.ping === undefined ? -1 : Math.round(h.ping)]) }; }
  snapshot(h) {
    const f = this.focus(h), p = this.P[h.idx], es = [], R = Math.round;
    if (!f) return null;
    for (const q of this.P) {
      if (q.st === 2 || Math.abs(q.x - f.x) > 900 || Math.abs(q.y - f.y) > 900) continue;
      if (q.team !== f.team && dist(q, f) > 85 && this.time - (q.shownAt || -9) > 1 && this.world.bush(q)) continue;
      es.push([q.i, R(q.x), R(q.y), +q.a.toFixed(2), Math.ceil(q.hp), q.st, q.w, +q.act.toFixed(2), q.kills, +(q.rev / CFG.reviveTime).toFixed(2), q.arm]);
    }
    return { t: 's', al: this.P.filter(q => q.st < 2).length, tl: this.teamsLeft, sg: this.stage, ct: Math.ceil(this.shrinkT), ft: this.stage === 5 ? R(CFG.finalAfter - this.finalT) : 99, f: f.i,
             me: p ? [Math.ceil(p.hp), p.st, p.has, p.kills, p.med, p.arm, p.sl] : null, es, tm: this.P.filter(q => q.team === f.team).map(q => [q.i, R(q.x), R(q.y), Math.ceil(q.hp), q.st]) };
  }
}
/* 直刺：只打得到正前方一直線上的人（刀身寬度 + 身體半徑） */
const inFront = (p, q, a, half) => { const dx = q.x - p.x, dy = q.y - p.y; return dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < half + CFG.r; };
const newBrain = () => ({ base: Math.random() * 0.1, next: 0, goal: null, mode: 'go', foe: null, seeAt: 0, act: null, recT: 0, side: Math.random() < 0.5 ? 1 : -1, taste: Math.random(), stuck: 0, unstick: 0, unA: 0 });
