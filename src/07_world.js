/* =====================================================================
   7. WORLD: runs, rooms, projectiles, zones and the simulation step
   ===================================================================== */
const toasts = [];
function toast(txt, col = '#f2ead8', t = 2) { toasts.push({ txt, col, t, m: t }); if (toasts.length > 3) toasts.shift(); }

function rollBoons() { return shuffle(Object.keys(BOONS).filter(k => bn(k) < BOONS[k].max && !(k === 'vault' && run.mode === 'map'))).slice(0, 3); }
function takeBoon(k) {
  run.boons[k] = bn(k) + 1; const b = P.st.maxHp; computeStats(); if (P.st.maxHp > b) P.hp += P.st.maxHp - b;
  Snd.play('mythic'); Save.write(); if (run.mode === 'map') { run.state = 'play'; UI.hide(); toast(BOONS[k].n, '#ff9ab0', 3); } else chapterCard(camp().a);
}
function playerDies(src) {
  P.dead = true; P.hp = 0; run.state = 'dying'; if (run.mode === 'story') { const s = camp().st; s.fell = Math.min(5, (s.fell || 0) + 1); } run.killer = src ? (src.boss ? src.boss.n : src.type ? FOES[src.type].n : 'something with no name') : 'the Deep itself';
  Snd.play('die'); shake(22); slowmo = 1.6; burst(P.x, P.y, CLASSES[P.cls].col, 90, 420, 4, 1.2); burst(P.x, P.y, '#e0304a', 60, 300, 4, 1, 300); flash(P.x, P.y, 420, '#fff', 0.4);
  Save.write(); run.dieT = 1.9;
}
function bossDown(e) {
  run.boss = null; for (const o of foes.slice()) if (o !== e && !o.dead) { o.minion = true; o.hp = 0; killFoe(o); }
  shots = shots.filter(s => s.mine); teles = []; beams = beams.filter(b => b.fx); rings = rings.filter(r => r.fx); zones = zones.filter(z => z.type !== 'hot'); sched = sched.filter(s => !s.owner);
  dropShards(e.x, e.y, 26 + run.floor * 9); dropItem(e.x - 30, e.y, 2); dropItem(e.x + 30, e.y, 1); if (chance(0.5)) dropItem(e.x, e.y + 20);
  heal(P.st.maxHp * 0.35); toast(run.mode === 'story' ? 'It is quiet now' : 'The keeper is gone', '#ffd66b', 3); if (run.mode === 'map') mapBossDown(e);
  Save.write();
}

/* ---------- Rooms: seal, spawn waves, reward ---------- */
function setDoors(r, v) { for (const d of r.doors) L.bar[d[1] * MW + d[0]] = v; for (const G of L.gates) if (!G.open) for (const d of G.tiles) L.bar[d[1] * MW + d[0]] = 1; }
function lockRoom(r) {
  r.state = 'fight'; L.locked = r; setDoors(r, 1); Snd.play('seal'); shake(5); r.wave = 0; r.lockT = gameT;
  if (P.mark && !inRoom(r, P.mark.x, P.mark.y)) { P.mark.x = P.x; P.mark.y = P.y; }
  if (r.type === 'boss') {
    const c = run.mode === 'story' && camp(), first = c && !c.f['met' + run.area]; if (c) { c.f['met' + run.area] = 1; Save.write(); }
    if (c && run.area === 6 && c.f.truth) { L.ally = { kind: 'npc_edrin', npc: 'edrin', x: r.px - T, y: r.py, r: 12, hp: 1e9, room: r, seed: 0, cd: 0, face: 0 }; L.props.push(L.ally); r.waves = 4; spawnWave(r); if (first) say(EDRIN_STAND); }
    else { spawnBoss(r); r.wave = r.waves = 1; if (first) say(BOSS_WORDS[AREAS[run.area].boss]); }
  }
  else if (r.script) { r.waves = r.script.length; spawnWave(r); }
  else { r.waves = r.type === 'elite' || run.floor < 2 ? 2 : pick([2, 2, 3]); spawnWave(r); }
}
function spawnWave(r) {
  r.wave++; const mk = (k, elite) => { const p = roomPoint(r, 190); const e = spawnFoe(k, p.x, p.y, { elite }); e.room = r; e.spawn += rand(0.35); };
  if (r.script) { for (const [k, el] of parseWave(r.script[r.wave - 1])) mk(k, el); return; }
  let pts = (5.5 + run.floor * 1.7 + r.wave * 1.2) * (1 + 0.4 * bn('swarm')) * (1 + run.tier * 0.04) * (mm('crowd') ? 1.4 : 1) * (r.waves === 3 ? 0.8 : 1);
  const pool = []; for (const k in L.biome.foes) for (let i = 0; i < L.biome.foes[k]; i++) pool.push(k);
  let eP = 0.09 + run.floor * 0.015; if (mm('proud')) eP *= 2; if (bn('elite')) eP = eP * 1.8 + 0.18;
  if ((r.type === 'elite' && r.wave === r.waves) || chance(eP)) { mk(pick(pool.filter(k => k !== 'mite' && k !== 'pod')), true); pts -= 4; }
  while (pts > 0) {
    let k = pick(pool); if ((k === 'necro' || k === 'pod') && foes.filter(e => e.type === k).length > 1) k = 'ghoul';
    const c = FOES[k].cost; if (k === 'mite') { for (let i = 0; i < 3; i++) mk('mite'); pts -= 3; } else { mk(k); pts -= c; }
  }
}
function updateRooms() {
  const r = L.locked;
  if (!r) {
    for (const q of L.rooms) if (q.state === 'idle' && inRoom(q, P.x, P.y, 26)) {
      if (calm(q)) { q.state = 'clear'; const st = place(); if (st) st.clear.push(q.id); } else if (!P.zip && !P.dash) lockRoom(q);
    }
    return;
  }
  if (!inRoom(r, P.x, P.y, -4)) { const p = roomPoint(r); P.x = p.x; P.y = p.y; P.zip = P.dash = null; } // failsafe: never outside a sealed room
  if (foes.some(e => !e.dead)) return;
  if (r.wave < r.waves) { spawnWave(r); return; }
  r.state = 'clear'; L.locked = null; setDoors(r, 0); shots = shots.filter(s => s.mine); zones = zones.filter(z => z.type !== 'hot'); Snd.play('clear'); gainSk('delving', (r.type === 'boss' ? 50 : 13) * (1 + run.floor * 0.2 + run.tier * 0.3));
  for (const p of L.props) if (p.room === r) p.sealed = false;
  const st = place(); if (st) st.clear.push(r.id);
  if (r.type === 'boss') { if (L.ally) { L.props.splice(L.props.indexOf(L.ally), 1); L.ally = null; dropShards(P.x, P.y, 50); dropItem(r.px, r.py, 2); dropItem(r.px + 30, r.py, 1); say(EDRIN_AFTER); } wayOut(); ringFx(r.px, r.py, 200, '#ffd66b', 0.8, 8); }
  else { run.cleared = (run.cleared || 0) + 1; dropShards(P.x, P.y, 2 + run.floor * 0.5); if (r.type === 'elite') dropItem(r.px, r.py, 1); else if (chance(0.3 + bounty() * 0.3)) dropItem(r.px, r.py); if (run.mode === 'map' && chance(0.05 * (1 + bounty()))) dropMap(r.px, r.py, run.map.t); toast('Room cleared', '#d9d2c2', 1.2); }
  Save.write();
}

/* ---------- Projectiles ---------- */
function updateShots(dt) {
  for (const s of shots) {
    srcAb = s.mine && s.ab !== undefined ? s.ab : -1; if (s.dead) continue;
    if (s.kind === 'flask') { s.t += dt / s.dur; s.x = lerp(s.sx, s.tx, Math.min(1, s.t)); s.y = lerp(s.sy, s.ty, Math.min(1, s.t)); s.z = Math.sin(Math.min(1, s.t) * Math.PI) * 60; if (s.t >= 1) flaskLand(s); continue; }
    let k = 1;
    if (!s.mine) { for (const z of zones) if (z.type === 'stasis' && hypot(s.x - z.x, s.y - z.y) < z.r) k = 0.18; if (P.over > 0) k *= 0.5; }
    if (s.mine && (s.seek || s.wick)) steer(s, dt);
    if (s.home && k === 1) { const a = Math.atan2(s.vy, s.vx), na = a + clamp(angDiff(a, angTo(s, P)), -s.home * dt, s.home * dt), v = hypot(s.vx, s.vy); s.vx = Math.cos(na) * v; s.vy = Math.sin(na) * v; s.a = na; }
    s.x += s.vx * dt * k; s.y += s.vy * dt * k; s.life -= dt * k;
    const wall = solidAt(s.x, s.y + 6);
    if (wall || s.life <= 0) {
      if (s.kind === 'anchor') { anchorEnd(s, wall); } else { s.dead = true; if (wall) burst(s.x, s.y, s.mine ? s.col : '#ff6b7e', 5, 130, 2.5, 0.3); } continue;
    }
    if (s.mine) {
      for (const p of L.props) if (!p.use && p.kind !== 'openchest' && p.kind !== 'shrine' && hypot(p.x - s.x, p.y - s.y) < p.r + s.r) { hitProp(p, s.dmg || 10); if (s.kind === 'shard') s.dead = true; break; }
      for (const e of foes) {
        if (s.dead || e.dead || e.spawn > 0 || s.hit.has(e) || hypot(e.x - s.x, e.y - 6 - s.y) > e.r + s.r + 2) continue;
        s.hit.add(e); hitFoe(e, s.dmg, { ang: s.a, kb: s.kb || 0, col: s.col, proj: true }); if (s.on) s.on(e);
        if (s.kind === 'anchor') { s.caught.push(e); if ((e.heavy || e.boss) && !e.dead) anchorEnd(s, false, true); }
        else if (s.pierce-- <= 0) s.dead = true;
      }
    } else {
      const d = hypot(P.x - s.x, P.y - 6 - s.y);
      if (P.bulwark > 0 && d < 46) { s.mine = true; s.vx *= -1.5; s.vy *= -1.5; s.a += Math.PI; s.dmg = 14 + s.dmg; s.col = '#ffd9a8'; s.hit = new Set(); s.pierce = 1; s.life = 2; s.home = 0; s.kind = 'shard'; Snd.play('clank', 0.05); burst(s.x, s.y, '#ffd9a8', 6, 180); continue; }
      if (d < s.r + P.st.r - 2) { if (P.dash || P.inv > 0) { if (!s.slip) { s.slip = 1; gainSk('agility', 5 * (1 + run.floor * 0.2 + run.tier * 0.3)); } continue; } hurt(s.dmg, null, { by: s.by }); s.dead = true; burst(s.x, s.y, '#ff6b7e', 8, 160); }
    }
  }
  srcAb = -1; shots = shots.filter(s => !s.dead); if (shots.length > 420) shots.splice(0, shots.length - 420);
}

/* ---------- Lasting ground effects ---------- */
function updateZones(dt) {
  for (const z of zones) {
    z.t -= dt; z.age += dt; srcAb = z.ab === undefined ? -1 : z.ab;
    if (z.type === 'puddle' && !z.gone && (z.tick -= dt) <= 0) {
      z.tick = 0.4;
      for (const e of foes.slice()) if (!e.dead && !(e.spawn > 0) && hypot(e.x - z.x, e.y - z.y) < z.r + e.r * 0.5) {
        if (z.el === 'acid') poison(e, 1); else if (z.el === 'frost') { e.chill = Math.max(e.chill, 0.8); hitFoe(e, 3, { dot: true, proc: true, col: '#8fe6ff' }); } else { e.burn = Math.max(e.burn, 1.2); hitFoe(e, 6, { dot: true, proc: true, col: '#ffb03a' }); }
      }
    }
    if (z.type === 'steam' && (z.tick -= dt) <= 0) { z.tick = 0.5; for (const e of foes.slice()) if (!e.dead && hypot(e.x - z.x, e.y - z.y) < z.r) { e.chill = Math.max(e.chill, 0.7); hitFoe(e, 7 * z.k, { dot: true, proc: true, col: '#e8eef5' }); } }
    if (z.type === 'well') {
      for (const e of foes) if (!e.dead && !e.boss && !(e.spawn > 0)) { const d = hypot(e.x - z.x, e.y - z.y); if (d < z.r && d > 14) { const f = (e.heavy ? 70 : 330) * dt * (1.2 - d / z.r * 0.5); moveBody(e, (z.x - e.x) / d * Math.min(f, d), (z.y - e.y) / d * Math.min(f, d), Math.min(e.r, 22)); } }
      if (chance(dt * 50)) { const a = rand(TAU); parts.push({ x: z.x + Math.cos(a) * z.r, y: z.y + Math.sin(a) * z.r, vx: -Math.cos(a) * 260 - Math.sin(a) * 160, vy: -Math.sin(a) * 260 + Math.cos(a) * 160, col: '#ff9d4d', size: 3, t: 0.55, m: 0.55, grav: 0 }); }
      if (z.t <= 0) { const n = foes.filter(e => !e.dead && hypot(e.x - z.x, e.y - z.y) < z.r * 0.62).length; Snd.play('boom'); shake(12); stop(n > 2 ? 0.09 : 0.04); flash(z.x, z.y, 280, '#ff9d4d', 0.3); ringFx(z.x, z.y, z.r * 0.7, '#ffd0a0', 0.4, 10); blast(z.x, z.y, z.r * 0.62, (24 + 7 * Math.min(8, n)) * z.k, { kb: 120, col: '#ffb06b' }); if (n >= 3) refund(1); }
    }
    if (ZONE[z.type]) ZONE[z.type](z, dt);
    if (z.type === 'hot' && z.age > 0.25 && hypot(P.x - z.x, P.y - z.y) < z.r + 4 && !P.dash) { if ((P.hotT = (P.hotT || 0) - dt) <= 0) { P.hotT = 0.35; hurt(z.dmg, null, { dot: true }); } }
  }
  srcAb = -1; zones = zones.filter(z => z.t > 0);
}
function updateTraps(dt) {
  for (const t of L.traps) {
    if (Math.abs(t.x - P.x) > 700 || Math.abs(t.y - P.y) > 520) continue;
    if (t.kind === 'spikes') {
      const c = (gameT + t.ph) % 3.4, was = t.st; t.st = c < 2.1 ? 0 : c < 2.75 ? 1 : 2; t.k = c < 2.1 ? clamp(1 - c / 0.25, 0, 1) : c < 2.75 ? 0 : 1;
      if (t.st === 2) { if (was === 1) { Snd.play('spike', 0.25); t.hit = new Set(); } if (Math.abs(P.x - t.x) < 27 && Math.abs(P.y - t.y) < 27 && !P.dash) hurt(11 * dmgScale(), null, { env: true }); for (const e of foes) if (!e.dead && t.hit && !t.hit.has(e) && Math.abs(e.x - t.x) < 28 && Math.abs(e.y - t.y) < 28) { t.hit.add(e); hitFoe(e, 15 * (1 + run.floor * 0.3) / P.st.dmg, { proc: true }); } }
    } else {
      const c = (gameT + t.ph) % 5; t.on = c > 2.6; t.warn = c > 1.9 && !t.on; t.ang += dt * 0.55; t.len = Math.min(150, rayDist(t.x, t.y, t.ang, 150));
      if (t.on) {
        if (chance(dt * 60)) spray(t.x, t.y, t.ang, 0.12, '#ff9b42', 2, t.len * 2.6, 5, 0.45);
        const x2 = t.x + Math.cos(t.ang) * t.len, y2 = t.y + Math.sin(t.ang) * t.len;
        if (segDist(P.x, P.y, t.x, t.y, x2, y2) < 13 + P.st.r && !P.dash) hurt(9 * dmgScale(), null, { env: true });
        for (const e of foes) if (!e.dead && segDist(e.x, e.y, t.x, t.y, x2, y2) < 13 + e.r) e.burn = Math.max(e.burn, 1);
      }
    }
  }
}

/* ---------- One simulation step ---------- */
function step(dt) {
  gameT += dt; run.time += dt; Input.tick(dt); P.killT = (P.killT || 0) + dt;
  if (run.intro > 0) run.intro -= dt;
  if (run.state === 'dying') { if ((run.dieT -= dt) <= 0) { run.state = 'over'; UI.show('fallen'); } }
  if ((L.flowT -= dt) <= 0) { L.flowT = 0.25; updateFlow(); }
  updatePlayer(dt); updateRooms(); tickAlly(dt); tickDrops(dt);
  for (const e of foes.slice()) if (!e.dead) updateFoe(e, dt);
  foes = foes.filter(e => !e.dead); if (!foes.some(e => e.type === 'necro')) for (const e of foes) e.linked = null; else for (const e of foes) if (e.linked && (e.linked.dead || dist(e, e.linked) > 230)) e.linked = null;
  // scheduled actions follow their owner's personal time
  for (const s of sched.slice()) { if (s.owner && s.owner.dead) { s.gone = true; continue; } s.t -= dt * (s.owner ? s.owner.tm : 1); if (s.t <= 0 && !s.gone) { s.gone = true; if (sched.includes(s)) { acting = s.owner || null; srcAb = s.ab; s.fn(); srcAb = -1; } } } sched = sched.filter(s => !s.gone);
  for (const t of teles.slice()) { if (t.dead || (t.owner && t.owner.dead)) { t.dead = true; continue; } if (t.follow) { t.x = t.owner.x; t.y = t.owner.y; } t.t += dt * (t.owner ? t.owner.tm : 1); if (t.t >= t.dur) { t.dead = true; acting = t.owner || null; if (t.cb) t.cb(t); } } teles = teles.filter(t => !t.dead);
  updateShots(dt); updateZones(dt); updateTraps(dt);
  for (const r of rings) {
    if (r.fx) { r.t -= dt; r.r = r.max * ease(1 - r.t / r.m); if (r.t <= 0) r.dead = true; continue; }
    r.r += r.spd * dt * (r.src.tm || 1); if (r.r > r.reach || r.src.dead) { r.dead = true; continue; }
    const d = hypot(P.x - r.x, P.y - r.y); if (!r.hit && Math.abs(d - r.r) < r.w + 7 && !(r.gap && Math.abs(angDiff(r.ga, Math.atan2(P.y - r.y, P.x - r.x))) < r.gap / 2 + 0.06)) { if (P.dash || P.inv > 0) r.hit = true; else if (hurt(r.dmg, r.src)) r.hit = true; }
  } rings = rings.filter(r => !r.dead);
  for (const b of beams) {
    if (b.fx) { b.t -= dt; continue; } const e = b.owner; if (e.dead) { b.t = 0; continue; }
    const k = dt * e.tm; b.t -= k; if (b.warm > 0) { b.warm -= k; b.a += b.spin * k * 0.3; } else { b.a += b.spin * k; Snd.play('laser', 0.35); }
    b.x = e.x; b.y = e.y - 10; b.len = rayDist(b.x, b.y, b.a, 900); if (!(b.warm > 0) && segDist(P.x, P.y, b.x, b.y, b.x + Math.cos(b.a) * b.len, b.y + Math.sin(b.a) * b.len) < b.w + P.st.r - 5) hurt(b.dmg, null, { by: e });
  } beams = beams.filter(b => b.t > 0);
  for (const e of echoes) { e.t -= dt * (P.over > 0 ? 1.6 : 1); if (e.t <= 0 && !P.dead) { srcAb = e.ab; chronoCast(e.kind, e.x, e.y, e.ang, e.mul, true); srcAb = -1; } } echoes = echoes.filter(e => e.t > 0);
  for (const p of pets) {
    p.t -= dt; p.wob += dt * 12; const n = nearFoe(p.x, p.y, 520); const a = n ? angTo(p, n) : angTo(p, P), d = n ? dist(p, n) : dist(p, P);
    if (n || d > 70) { p.a = a; moveBody(p, Math.cos(a) * 265 * dt, Math.sin(a) * 265 * dt, 11); }
    if ((n && d < n.r + 16) || p.t <= 0) { p.dead = true; srcAb = p.ab === undefined ? -1 : p.ab; Snd.play('boom', 0.07); shake(4); burst(p.x, p.y, '#c4ff5e', 22, 320, 4); ringFx(p.x, p.y, 78 * AR(), '#c4ff5e'); blast(p.x, p.y, 78 * AR(), 18, { col: '#c4ff5e', kb: 150, fn: e => poison(e, 3) }); puddle('acid', p.x, p.y, 52 * AR()); srcAb = -1; }
  } pets = pets.filter(p => !p.dead);
  for (const o of orbs) {
    o.t -= dt; const d = dist(o, P), pull = o.kind === 'hp' ? 130 : L.locked ? 210 : 900;
    if (o.kind === 'hp' && P.hp >= P.st.maxHp) { o.vx *= 0.92; o.vy *= 0.92; }
    else if (d < pull && o.t < (o.kind === 'hp' ? 19.6 : o.kind === 'shard' ? 59.5 : 119.5)) { const a = angTo(o, P), v = 520; o.vx = lerp(o.vx, Math.cos(a) * v, dt * 9); o.vy = lerp(o.vy, Math.sin(a) * v, dt * 9); if (d < 26) { o.t = 0; if (o.kind === 'hp') { heal(P.st.maxHp * o.v); Snd.play('heal', 0.1); } else if (o.kind !== 'shard') takeOrb(o); else { bank(o.v); Snd.play('shard', 0.03); } } }
    else { const f = Math.exp(-dt * 5); o.vx *= f; o.vy *= f; }
    o.x += o.vx * dt; o.y += o.vy * dt;
  } orbs = orbs.filter(o => o.t > 0);
  for (const i of items) { if (i.vz || i.z > 0) { i.z += i.vz * dt; i.vz -= 900 * dt; moveBody(i, i.vx * dt, i.vy * dt, 12); if (i.z <= 0) { i.z = 0; i.vz = 0; i.vx = i.vy = 0; } } }
  for (const c of corpses) c.t -= dt; corpses = corpses.filter(c => c.t > 0);
  Cam.x = lerp(Cam.x, P.x + clamp((P.ax - P.x) * 0.16, -90, 90), 1 - Math.exp(-dt * 7)); Cam.y = lerp(Cam.y, P.y + clamp((P.ay - P.y) * 0.16, -70, 70), 1 - Math.exp(-dt * 7));
}
/** Purely visual updates keep running through hit-stop. */
function stepFx(dt) {
  for (const p of parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = Math.exp(-dt * 3.2); p.vx *= f; p.vy = p.vy * f + p.grav * dt; } parts = parts.filter(p => p.t > 0);
  for (const n of nums) { n.t -= dt; n.x += n.vx * dt; n.y += n.vy * dt; n.vy += 170 * dt; } nums = nums.filter(n => n.t > 0);
  for (const f of flashes) f.t -= dt; flashes = flashes.filter(f => f.t > 0);
  for (const q of ghosts) q.t -= dt; ghosts = ghosts.filter(q => q.t > 0);
  if (run && run.feed) { for (const f of run.feed) f.t -= dt; run.feed = run.feed.filter(f => f.t > 0); }
  for (const t of toasts) t.t -= dt; while (toasts.length && toasts[0].t <= 0) toasts.shift();
  redFlash = Math.max(0, redFlash - dt * 2.2); Cam.shake *= Math.exp(-dt * 9); if (hitstopCd > 0) hitstopCd -= dt;
}
/** Nearest thing the F key would act on. */
function focus() {
  let b = null, bd = 74;
  for (const i of items) { const d = dist(i, P); if (d < bd && i.z <= 0) { bd = d; b = { item: i }; } }
  if (!b) for (const p of L.props) if (p.use && !p.sealed) { const d = dist(p, P); if (d < bd + 4) { bd = d; b = { prop: p }; if (p.gate) p.use = barred(p) ? 'Barred from the other side' : 'Unbar the gate'; } }
  return b;
}
function interact() { const f = focus(); if (!f || P.dead) return; if (f.item) equip(f.item); else if (L.locked) Snd.play('deny', 0.3); else if (f.prop.talk || f.prop.go || f.prop.gate || /^(rest|epi)/.test(f.prop.kind)) useStory(f.prop); else useProp(f.prop); }
