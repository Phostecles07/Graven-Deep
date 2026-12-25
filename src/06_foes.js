/* =====================================================================
   6. FOES: spawning, AI, elites and multi-phase bosses
   ===================================================================== */
/** The story is one long climb with rests, so it presses harder than a single map of the same depth. */
const press = (a, b) => run.mode === 'story' ? (a + b * run.area) * (1 - 0.07 * (camp().st.fell || 0)) : 1;   // each death in an area wears its dead down a little
const hpScale = () => 1.45 * press(1.15, 0.07) * (1 + (run.floor - 1) * 0.72 + Math.pow(run.floor - 1, 2) * 0.09) * Math.pow(1.62, run.tier) * (mm('thick') ? 1.3 : 1) * Math.pow(1.12, bn('blades'));
const dmgScale = () => press(1.65, 0.15) * (1.3 + (run.floor - 1) * 0.42);
const foeSpeed = () => (mm('swift') ? 1.15 : 1) * (1 + 0.15 * bn('volatile'));

function baseFoe(x, y, r) {
  return { x, y, r, face: 0, kx: 0, ky: 0, flash: 0, poison: 0, poisonT: 0, burn: 0, chill: 0, freeze: 0, stun: 0, vuln: 0, spawn: 0, inv: 0, st: 'chase', t: rand(0.3, 1), wob: rand(9), tm: 1, dotTick: rand(0.3), seed: rand(99), strafe: chance(0.5) ? 1 : -1 };
}
function spawnFoe(type, x, y, o = {}) {
  const F = FOES[type], e = Object.assign(baseFoe(x, y, F.r), { type, heavy: F.heavy, spd: F.spd * rand(0.92, 1.08), dmg: F.dmg * dmgScale() });
  e.max = e.hp = F.hp * hpScale(); e.spawn = o.quick ? 0.25 : 0.85;
  if (o.elite) {
    const n = mm('twice') || o.elite === 2 || (atl('two') && chance(0.2)) ? 2 : 1; e.elite = shuffle(Object.keys(ELITE)).slice(0, n + (poured('loud') ? 1 : 0)); e.r *= 1.28; e.max = e.hp = e.hp * 3.1; e.dmg *= 1.25;
    givePoise(e, ELITE_POISE); if (e.elite.includes('hasted')) e.spd *= 1.3; if (e.elite.includes('shielding')) e.wardHp = e.wardMax = e.max * 0.35;
  }
  foes.push(e); return e;
}
/* ---------- Packs: everyone in a place is already standing there, unaware until you come close ---------- */
/** Find open floor within reach of a point. */
function besideOf(c, r0, r1) { for (let i = 0; i < 24; i++) { const a = rand(TAU), r = rand(r0, r1), x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r; if (tileAt(x, y) === 1 && !solidAt(x - 20, y) && !solidAt(x + 20, y) && !solidAt(x, y - 20) && !solidAt(x, y + 20) && rayDist(c.x, c.y, a, r) >= r - 2) return { x, y }; } return { x: c.x, y: c.y }; }
/** Set down one pack. kinds is a list of [type, elite]; the first stands in the middle. */
function setPack(kinds, c, room) {
  const pack = {}; kinds.slice().sort((a, b) => (b[1] || 0) - (a[1] || 0) || FOES[b[0]].cost - FOES[a[0]].cost).forEach(([k, elite], i) => { const p = i ? besideOf(c, 34, 60 + kinds.length * 11) : c, e = spawnFoe(k, p.x, p.y, { elite }); Object.assign(e, { room, pack, calm: true, spawn: 0, home: { x: p.x, y: p.y }, face: rand(TAU), idle: rand(4) }); });
}
/** One pack's worth of foes for this depth. led: with an elite of two affixes at its head. */
function rollPack(r, n, last, led) {
  const out = [], add = (k, elite) => out.push([k, elite]); let pts = (5.5 + run.floor * 1.7 + n * 1.2) * (1 + 0.4 * bn('swarm')) * (1 + run.tier * 0.04) * (mm('crowd') ? 1.4 : 1) * (1 + atl('foe') + (poured('tea') ? 0.25 : 0));
  const pool = []; for (const k in L.biome.foes) for (let i = 0; i < L.biome.foes[k]; i++) pool.push(k);
  let eP = 0.09 + run.floor * 0.015; if (mm('proud')) eP *= 2; if (bn('elite')) eP = eP * 1.8 + 0.18; eP *= 1 + atl('elite');
  if (led || (r.type === 'elite' && last) || chance(eP)) { add(pick(pool.filter(k => k !== 'mite' && k !== 'pod')), led ? 2 : true); pts -= 4; }
  while (pts > 0) { let k = pick(pool); if ((k === 'necro' || k === 'pod') && out.filter(q => q[0] === k).length > 1) k = 'ghoul'; if (k === 'mite') { for (let i = 0; i < 3; i++) add('mite'); pts -= 3; } else { add(k); pts -= FOES[k].cost; } }
  return out;
}
/** Fill a place once, as the hero walks in. Rooms already cleared stay empty. */
function populate() {
  for (const r of L.rooms) {
    if (r.state !== 'idle' || calm(r)) continue;
    const c = run.mode === 'story' && camp(), stand = r.type === 'boss' && c && run.area === 6 && c.f.truth;
    if (r.type === 'boss' && !stand) { const own = lordMap() || guardHere() || pitKeeper(), two = run.mode === 'map' && !own && secondKeeper(), a = spawnBoss(r, own); if (two) { const b = spawnBoss(r, two); a.x -= 100; b.x += 100; for (const e of [a, b]) e.max = e.hp *= 0.7; } if (inPit()) a.max = a.hp *= PIT.keeper; continue; }
    if (stand) { L.ally = { kind: 'npc_edrin', npc: 'edrin', x: r.px, y: r.py, r: 12, hp: 1e9, room: r, seed: 0, cd: 0, face: 0 }; L.props.push(L.ally); }
    const n = r.script ? 0 : stand ? 4 : inRift() ? RIFT.packs : inPit() ? PIT.packs : packsIn(r.type === 'elite' ? 3 : pick([2, 2, 3])), packs = r.script ? r.script.map(parseWave) : Array.from({ length: n }, (_, i) => rollPack(r, i % 3 + 1, i === n - 1, atl('rank'))), at = foes.filter(e => e.past && inRoom(r, e.x, e.y));   // the others keep clear of a Remnant
    for (const k of packs) { let best = null, bd = -1; for (let i = 0; i < 14; i++) { const p = roomPoint(r), d = Math.min(...at.map(q => dist(p, q)), stand ? hypot(p.x - r.px, p.y - r.py) : 420); if (d > bd) { bd = d; best = p; } } at.push(best); setPack(k, best, r); }
  }
  // a few stragglers in the passages between
  const light = Object.keys(L.biome.foes).filter(k => FOES[k].cost <= 3 && k !== 'pod');
  for (const h of L.halls) if (!calm(h.a) + !calm(h.b) > 0 && h.a.type !== 'start' && h.b.type !== 'start' && h.a.type !== 'boss' && h.b.type !== 'boss' && h.a.state !== 'clear' && h.b.state !== 'clear' && tileAt(h.x, h.y) === 1 && chance(0.55 * (atl('flood') ? 2 : 1) * (atl('rank') ? 0.5 : 1))) setPack(Array.from({ length: randi(2, 3) }, (_, i) => [pick(light), !i && atl('rank') ? 2 : false]), { x: h.x, y: h.y }, null);
}
/** Rouse a foe and everyone standing with it. */
function rouse(e) {
  if (!e.calm) return; const all = e.pack ? foes.filter(o => o.pack === e.pack && o.calm && !o.dead) : [e];
  for (const o of all) { o.calm = false; o.woke = gameT; o.t = rand(0.25, 0.8); o.lost = 0; o.alert = 0.8; } if (run.state === 'play') { Snd.play('rouse', 0.4); teach('fight'); }
}
/** Unaware foes shuffle about their spot. Returns true while they stay that way. */
function dozing(e, dt) {
  const d = dist(e, P); if (d > 900) return true;
  if (!P.dead && (e.past || !ul('record')) && !(e.past && (L.locked || L.ring || L.duel)) && ((d < (e.type === 'archer' || e.type === 'pod' || e.type === 'cultist' ? 370 : 320) && canSee(e, P)) || d < 90)) { rouse(e); return false; }
  if ((e.idle -= dt) <= 0) { e.idle = rand(1.5, 5); e.go = e.spd && chance(0.6) ? besideOf(e.home, 4, 56) : null; if (!e.go) e.face += rand(-1.2, 1.2); }
  if (e.go) { const a = Math.atan2(e.go.y - e.y, e.go.x - e.x); e.face += angDiff(e.face, a) * Math.min(1, dt * 5); steer(e, a, e.spd * 0.32, dt); if (hypot(e.go.x - e.x, e.go.y - e.y) < 8) e.go = null; } return true;
}
/** A foe that has lost you goes back to where it stood, whole again. */
function forget(e) { Object.assign(e, { x: e.home.x, y: e.home.y, hp: e.max, calm: true, idle: 1, go: null, poison: 0, burn: 0, chill: 0, freeze: 0, stun: 0, vuln: 0, let: 0, kx: 0, ky: 0, pull: null, st: 'chase', lost: 0, stagger: 0 }); if (e.past) { mirrorHush(e); e.arm = e.slide = null; e.sip = 0; e.sips = PAST.sips; } if (e.poiseMax) givePoise(e, e.poiseBase); if (e.wardMax) e.wardHp = e.wardMax; for (const t of teles) if (t.owner === e) t.dead = true; }
/** Is anyone awake and close enough to matter? */
const inFight = () => !!L.locked || (P.fight || 0) > gameT;

/* ---------- Telegraphs: every dangerous attack is drawn before it lands ---------- */
function tele(type, o, dur, cb, owner) { const t = Object.assign({ type, t: 0, dur, cb, owner }, o); t.follow = owner && !owner.boss && owner.x === t.x && owner.y === t.y; teles.push(t); return t; }
function inTele(t, x, y, r) {
  if (t.type === 'circle') return hypot(x - t.x, y - t.y) < t.r + r * 0.6;
  if (t.type === 'cone') { const d = hypot(x - t.x, y - t.y); return d < t.r + r * 0.6 && (d < 24 || Math.abs(angDiff(t.a, Math.atan2(y - t.y, x - t.x))) < t.half + 0.08); }
  return segDist(x, y, t.x, t.y, t.x + Math.cos(t.a) * t.len, t.y + Math.sin(t.a) * t.len) < t.w + r * 0.6;
}
const strike = (t, dmg, src) => { woundPilgrims(q => inTele(t, q.x, q.y, 10), dmg, src); dodgedAt(q => inTele(t, q.x, q.y, P.st.r), src); if (inTele(t, P.x, P.y, P.st.r)) return hurt(dmg, src); for (const p of pets) if (inTele(t, p.x, p.y, 8)) p.t = 0; return false; };
function foeShot(x, y, a, spd, dmg, o = {}) { if (acting && acting.blind > gameT && !firm(acting)) return; shots.push(Object.assign({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, a, dmg, r: 8, life: 4.5, kind: 'orb', by: acting }, o)); }

/* ---------- Status effects and shared movement ---------- */
function foeStatus(e, dt) {
  // time multiplier: slows stretch a foe's attacks as well as its feet
  let tm = 1; e.inStasis = false; e.slowed = false;
  for (const z of zones) if (z.type === 'stasis' && hypot(e.x - z.x, e.y - z.y) < z.r + e.r * 0.5) e.inStasis = true;
  if (e.inStasis) tm *= firm(e) ? 0.7 : 0.35;
  if (P.over > 0) tm *= firm(e) ? 0.75 : 0.5;
  if (e.chill > 0) { e.chill -= dt; tm *= firm(e) ? 0.8 : 0.5; }
  if (P.oath) tm *= oathSlow(e); e.slowed = tm < 0.95; tm *= edgeSlow(e);
  if (e.freeze > 0) { e.freeze -= dt; tm *= 0.02; e.slowed = true; }
  if (e.stun > 0) { e.stun -= dt; if (!e.boss) { tm *= 0.02; if (e.st === 'wind') { e.st = 'chase'; e.t = 0.6; teles.forEach(t => { if (t.owner === e) t.dead = true; }); } } }
  if (e.poiseMax || e.stagger > 0) tickPoise(e, dt); if (e.stagger > 0) tm = 0.02; e.tm = tm * weightHaste() * (e.pace || 1);
  for (const k of ['flash', 'vuln', 'inv']) if (e[k] > 0) e[k] -= dt;
  if (e.poisonT > 0) e.poisonT -= dt; else if (e.poison > 0) e.poison = Math.max(0, e.poison - dt * 8);
  if (e.burn > 0) e.burn -= dt;
  if ((e.dotTick -= dt) <= 0) {
    e.dotTick = 0.3;
    if (e.poison > 0) hitFoe(e, e.poison * 0.85 * 0.3, { dot: true, proc: true });
    if (!e.dead && e.burn > 0) { hitFoe(e, 11 * 0.3, { dot: true, proc: true, col: '#ffb03a' }); burst(e.x, e.y - 14, '#ffb03a', 2, 60, 3, 0.5, -120); }
  }
}
function steer(e, a, spd, dt) {
  // avoid walking into terrain hazards: fall back to the flow field
  const nx = e.x + Math.cos(a) * 34, ny = e.y + Math.sin(a) * 34;
  if (tileAt(nx, ny) === 2 && tileAt(e.x, e.y) !== 2) a = flowDir(e);
  moveBody(e, Math.cos(a) * spd * dt * e.tm, Math.sin(a) * spd * dt * e.tm, Math.min(e.r, 22));
  e.wob += dt * e.tm * spd * 0.06;
}
function updateFoe(e, dt) {
  acting = e; if (e.wait || (e.calm && dozing(e, dt))) return; if (e.alert > 0) e.alert -= dt;
  if (e.spawn > 0) { e.spawn -= dt; if (e.spawn <= 0) burst(e.x, e.y, '#ff4a5e', 8, 160); return; }
  foeStatus(e, dt); if (e.dead) return; if (e.lord) { lordTick(e, dt); if (e.dead) return; }
  if (e.pull) { const p = e.pull, k = Math.min(1, dt / Math.max(p.t, 0.001)); moveBody(e, (p.x - e.x) * k, (p.y - e.y) * k, Math.min(e.r, 22)); if ((p.t -= dt) <= 0) e.pull = null; }
  if (e.kx || e.ky) { moveBody(e, e.kx * dt, e.ky * dt, Math.min(e.r, 22)); const f = Math.exp(-dt * 8); e.kx *= f; e.ky *= f; if (Math.abs(e.kx) + Math.abs(e.ky) < 4) e.kx = e.ky = 0; }
  // A foe that ever leaves the map could never be killed, and its room would stay shut
  if (!(e.x > 0 && e.y > 0 && e.x < MW * T && e.y < MH * T)) { const q = e.room ? roomPoint(e.room, 0) : besideOf(P, 90, 200); e.x = q.x; e.y = q.y; e.kx = e.ky = 0; e.pull = null; }
  if (tileAt(e.x, e.y) === 2 && !e.boss && e.type !== 'wraith') { if ((e.hazT = (e.hazT || 0) - dt) <= 0) { e.hazT = 0.4; hitFoe(e, 6 + run.floor * 2, { dot: true, proc: true, col: L.biome.haz }); if (e.dead) return; } }
  if (e.elite) eliteTick(e, dt);
  const edt = dt * e.tm * foeSpeed(); e.t -= edt;
  if (e.st === 'wind' && e.t <= 0) rest(e, 0.5); // failsafe: no foe can stay stuck in a wind-up
  const d = dist(e, P), see = d < 640 && canSee(e, P); if (d < 560) P.fight = gameT + 1.1;
  if (e.home && !L.locked && (e.lost = d > 860 ? (e.lost || 0) + dt : 0) > 3) { forget(e); return; }
  if (!(e.stagger > 0)) { if (e.boss) bossAI(e, dt, edt, d); else { const w = e.st === 'chase' && preyOf(e, d); if (w) hunt(e, dt, w); else AI[e.type](e, dt, d, see, angTo(e, P)); } }
  if (e.st === 'lunge' || e.st === 'rush' || e.st === 'ride') dodgedAt(q => dist(e, q) < e.r + P.st.r + 8, e);
  // separation keeps packs readable
  for (const o of foes) if (o !== e && !o.dead && !(o.spawn > 0)) { const dx = e.x - o.x, dy = e.y - o.y, m = (e.r + o.r) * 0.92, q = dx * dx + dy * dy; if (q < m * m && q > 0.01) { const l = Math.sqrt(q), s = (m - l) * 0.35 * (e.boss || e.type === 'pod' ? 0 : 1); e.x += dx / l * s; e.y += dy / l * s; } }
  if (!e.boss) for (const p of L.props) { const pd = dist(p, e), r = p.r + e.r - 4; if (pd < r && pd > 0.01) { if (e.heavy && !p.use) { hitProp(p, 99); break; } e.x += (e.x - p.x) / pd * (r - pd); e.y += (e.y - p.y) / pd * (r - pd); } }
  collideTiles(e, Math.min(e.r, 22));
  if (L.locked && e.room === L.locked && !inRoom(L.locked, e.x, e.y, -8)) { const p = roomPoint(L.locked); e.x = p.x; e.y = p.y; e.pull = null; }
}
function eliteTick(e, dt) {
  e.et = (e.et || rand(1, 3)) - dt * e.tm; const has = k => e.elite.includes(k);
  if (has('vampiric')) e.hp = Math.min(e.max, e.hp + e.max * 0.012 * dt);
  if (has('molten') && (e.mt = (e.mt || 0) - dt * e.tm) <= 0) { e.mt = 0.45; zones.push({ type: 'hot', x: e.x, y: e.y, r: 27, t: 3.2, age: 0, seed: rand(99), dmg: 5 * dmgScale() }); }
  if (e.et <= 0) {
    e.et = 4.2;
    if (has('mortar')) for (let i = 0; i < 3; i++) after(i * 0.25, () => { const x = P.x + rand(-70, 70), y = P.y + rand(-70, 70); tele('circle', { x, y, r: 58 }, 1, t => { ringFx(x, y, 58, '#ff5a6e'); Snd.play('slam', 0.06); strike(t, e.dmg, e); }, e); }, e);
    if (has('shielding')) for (const o of foes) if (o !== e && !o.dead && dist(o, e) < 260) { o.wardHp = o.wardMax = o.max * 0.25; bolt(e.x, e.y, o.x, o.y, '#7fc6ff'); }
  }
}
const windup = (e, t = 0) => { e.st = 'wind'; e.t = t + 9; };
function rest(e, t) { e.st = 'chase'; e.t = t; }
function approach(e, a, see, dt, k = 1) { e.face = a; steer(e, see ? a : flowDir(e), e.spd * foeSpeed() * k, dt); }

/* ---------- Foe behaviours ---------- */
const AI = {
  ghoul(e, dt, d, see, a) {
    if (e.st === 'wind') return;
    if (e.st === 'lunge') { moveBody(e, Math.cos(e.la) * 470 * dt * e.tm, Math.sin(e.la) * 470 * dt * e.tm, e.r); if (dist(e, P) < e.r + P.st.r + 6 && hurt(e.dmg, e)) rest(e, 0.7); if (e.t <= 0) rest(e, 0.7); return; }
    if (d < 120 && see && e.t <= 0) { windup(e); e.face = a; tele('line', { x: e.x, y: e.y, a, len: 125, w: 14 }, 0.42, () => { e.st = 'lunge'; e.la = a; e.t = 0.24; Snd.play('swing', 0.08); }, e); return; }
    if (d > e.r + P.st.r) approach(e, a, see, dt, e.t > 0 && d < 90 ? 0.35 : 1);
  },
  mite(e, dt, d, see, a) {
    // It rears up before it bites, still creeping closer
    approach(e, a + Math.sin(e.wob * 1.3 + e.seed) * 0.75, see, dt, e.st === 'wind' ? 0.4 : 1); e.face = a; if (e.st === 'wind') return;
    if (d < e.r + P.st.r + 8 && e.t <= 0) { windup(e); tele('circle', { x: e.x, y: e.y, r: e.r + P.st.r + 6, nip: true }, 0.28, t => { rest(e, 0.6); if (strike(t, e.dmg, e)) { e.kx = -Math.cos(a) * 260; e.ky = -Math.sin(a) * 260; } }, e); }
  },
  archer(e, dt, d, see, a) {
    if (e.st === 'wind') return; e.face = a;
    if (see && d < 460 && e.t <= 0) { windup(e); tele('line', { x: e.x, y: e.y, a, len: Math.min(560, rayDist(e.x, e.y, a, 560)), w: 5, thin: true }, 0.68, () => { foeShot(e.x, e.y - 6, a, 560, e.dmg, { kind: 'arrow', r: 7 }); Snd.play('eshot'); rest(e, rand(1.5, 2.2)); }, e); return; }
    if (d < 190 && see) steer(e, a + Math.PI + e.strafe * 0.5, e.spd * foeSpeed(), dt); else if (d > 340 || !see) approach(e, a, see, dt); else steer(e, a + e.strafe * 1.57, e.spd * 0.5, dt);
    if (chance(dt * 0.4)) e.strafe *= -1;
  },
  brute(e, dt, d, see, a) {
    if (e.st === 'wind') return;
    if (d < 125 && e.t <= 0) { windup(e); e.face = a; const x = e.x + Math.cos(a) * 58, y = e.y + Math.sin(a) * 58; tele('circle', { x, y, r: 88 }, 0.85, t => { ringFx(x, y, 95, '#ff5a6e', 0.3, 8); Snd.play('slam'); shake(8); burst(x, y, '#c9b7a0', 22, 300, 4, 0.5, 300); strike(t, e.dmg, e); rest(e, 1.2); }, e); return; }
    if (d > 60) approach(e, a, see, dt, e.t > 0.6 ? 0.5 : 1);
  },
  cultist(e, dt, d, see, a) {
    if (e.st === 'wind') { if (e.t <= 9) { e.st = 'chase'; } return; } e.face = a;
    if (d < 130 && (e.bl || 0) < gameT) { e.bl = gameT + 4; const r = L.locked || L.rooms.find(r => inRoom(r, e.x, e.y)); if (r) { burst(e.x, e.y, '#d58bff', 16, 220); const p = roomPoint(r, 230); e.x = p.x; e.y = p.y; burst(e.x, e.y, '#d58bff', 16, 220); } return; }
    if (see && d < 440 && e.t <= 0) { windup(e, 0.75); Snd.play('warn'); for (let i = 0; i < 3; i++) after(0.4 + i * 0.16, () => { foeShot(e.x, e.y - 14, angTo(e, P) + (i - 1) * 0.35, 215, e.dmg, { home: 1.5, r: 9, life: 3.4 }); Snd.play('eshot'); if (i === 2) rest(e, rand(2.2, 3)); }, e); return; }
    if (d > 330 || !see) approach(e, a, see, dt); else steer(e, a + e.strafe * 1.5, e.spd * 0.6, dt);
  },
  bloat(e, dt, d, see, a) {
    if (e.st === 'wind') return;
    if (d < 66) { windup(e); tele('circle', { x: e.x, y: e.y, r: 102 }, 0.75, t => { if (e.dead) return; Snd.play('boom'); shake(9); ringFx(e.x, e.y, 105, '#ff7a5e', 0.35, 9); burst(e.x, e.y, '#ff9b52', 34, 380, 4); strike(t, e.dmg, e); for (const o of foes) if (o !== e && !o.dead && dist(o, e) < 100) hitFoe(o, 18, { proc: true }); e.hp = 0; killFoe(e); }, e); return; }
    approach(e, a, see, dt, 1.05);
  },
  shield(e, dt, d, see, a) {
    if (e.st === 'wind') return;
    e.face += clamp(angDiff(e.face, a), -2.3 * dt * e.tm, 2.3 * dt * e.tm);
    if (d < 88 && e.t <= 0 && Math.abs(angDiff(e.face, a)) < 0.6) { windup(e); const f = e.face; tele('cone', { x: e.x, y: e.y, a: f, half: 0.62, r: 100 }, 0.6, t => { Snd.play('clank'); spray(e.x, e.y, f, 0.6, '#ffd0b0', 12, 380); strike(t, e.dmg, e); rest(e, 1.3); }, e); return; }
    if (d > 44) steer(e, see ? a : flowDir(e), e.spd * foeSpeed(), dt);
  },
  pod(e, dt, d, see, a) {
    e.face = a; if (e.st === 'wind') return;
    if (see && d < 520 && e.t <= 0) { windup(e); Snd.play('warn'); const n = 8 + Math.min(4, run.floor), o = rand(TAU); tele('circle', { x: e.x, y: e.y, r: 34, soft: true }, 0.6, () => { for (let i = 0; i < n; i++) foeShot(e.x, e.y - 8, o + i / n * TAU, 170, e.dmg, { r: 8 }); Snd.play('eshot'); rest(e, rand(2, 2.8)); }, e); }
  },
  wraith(e, dt, d, see, a) {
    e.fade = lerp(e.fade === undefined ? 1 : e.fade, e.st === 'chase' && e.t > 0 && d > 130 ? 0.38 : 1, dt * 6);
    if (e.st === 'wind') return;
    if (e.st === 'lunge') { moveBody(e, Math.cos(e.la) * 780 * dt * e.tm, Math.sin(e.la) * 780 * dt * e.tm, e.r); if (dist(e, P) < e.r + P.st.r + 10) hurt(e.dmg, e); if (e.t <= 0) rest(e, rand(1.3, 2)); return; }
    if (d < 260 && see && e.t <= 0) { windup(e); e.face = a; tele('line', { x: e.x, y: e.y, a, len: 270, w: 20 }, 0.62, () => { e.st = 'lunge'; e.la = a; e.t = 0.32; Snd.play('dash'); }, e); return; }
    if (e.t > 0 && d < 170) steer(e, a + e.strafe * 1.7, e.spd * 1.1, dt); else approach(e, a, see, dt); e.face = a;
  },
  necro(e, dt, d, see, a) {
    e.face = a; if (e.st === 'wind') return;
    for (const o of foes) o.linked = o.linked && o.linked !== e ? o.linked : (o !== e && !o.boss && dist(o, e) < 210 ? e : null);
    if (e.t <= 0 && foes.filter(o => !o.calm && !o.wait).length < 22) { windup(e); Snd.play('warn'); tele('circle', { x: e.x, y: e.y, r: 46, soft: true }, 0.9, () => { Snd.play('raise'); for (let i = 0; i < 3; i++) { const m = spawnFoe('mite', e.x + rand(-60, 60), e.y + rand(-60, 60), { quick: true }); collideTiles(m, m.r); m.minion = true; m.room = e.room; } rest(e, 5); }, e); return; }
    if (d < 260) steer(e, a + Math.PI + e.strafe * 0.7, e.spd, dt); else if (d > 420 || !see) approach(e, a, see, dt);
  }
};

/* ---------- Bosses ---------- */
/** Health of a keeper at this depth. */
const keeperHp = B => B.hp * hpScale() * (1.9 + run.floor * 0.12) * (mm('warder') ? 1.35 : 1) * (atl('deep') ? 1.5 : 1);
function spawnBoss(room, other) {
  const B = other || BOSSES[L.spec.area ? L.spec.area.boss : L.spec.map ? L.spec.map.boss : (run.floor - 1) % 5], e = Object.assign(baseFoe(room.px, room.py, B.r), { boss: B, type: 'boss', spd: B.spd, dmg: B.dmg * dmgScale(), phase: 0, heavy: true, room });
  if (B.key) guardBorn(e); if (B.lord) lordBorn(e); e.max = e.hp = keeperHp(B) * (poured('mourn') ? 1.3 : 1); e.spawn = 1.6; e.wait = e.shown = true; e.face = 0.785; e.t = 1.4; givePoise(e, bossPoise() * (atl('deep') ? 1.5 : 1)); foes.push(e);
  return e;
}
function bossAI(e, dt, edt, d) {
  if (e.spin) e.wob += dt * 2; e.wob += dt; if (e.gulp) tickGulp(e, edt);
  const want = e.hp < e.max * 0.33 ? 2 : e.hp < e.max * 0.66 ? 1 : 0;
  if (want > e.phase) { // phase change: brief immunity, room-wide knockback, bullets cleared
    e.phase = want; e.inv = 1.5; e.st = 'wind'; e.t = 14; teles.forEach(t => { if (t.owner === e) t.dead = true; }); sched = sched.filter(s => s.owner !== e); beams = beams.filter(b => b.owner !== e); shots = shots.filter(s => s.mine);
    Snd.play('roar'); shake(18); stop(0.18); flash(e.x, e.y, 600, '#ff5a6e', 0.5); ringFx(e.x, e.y, 420, '#ff5a6e', 0.7, 12); if (e.lord) lordPhase(e); else toast(want === 2 ? 'It does not want to go' : 'It remembers you now', '#ff8a7a');
    if (d < 260) { const a = angTo(e, P); moveBody(P, Math.cos(a) * 110, Math.sin(a) * 110, P.st.r); }
    if (!bn('blood')) orbs.push({ kind: 'hp', x: e.x, y: e.y, vx: rand(-200, 200), vy: rand(-200, 200), t: 20, v: 0.15 });
    after(1.5, () => rest(e, 0.4), e); return;
  }
  if (e.lord && lordMoves(e, dt, d)) return;
  if (e.st === 'rush') { const hit = moveBody(e, Math.cos(e.la) * 760 * dt * e.tm, Math.sin(e.la) * 760 * dt * e.tm, 30); if (dist(e, P) < e.r + P.st.r + 8) hurt(e.dmg * 1.2, e); burst(e.x, e.y + 20, '#c9b7a0', 2, 120); if (hit || e.t <= 0) { shake(12); Snd.play('slam'); if (e.phase > 0 || hit) ringShots(e, 10 + e.phase * 3, 210); rest(e, 1.1); } return; }
  if (e.st === 'wind') return;
  e.face = angTo(e, P); if (d > 120 && e.lord !== 'corvane') steer(e, canSee(e, P) ? e.face : flowDir(e), e.spd * (1 + e.phase * 0.18), dt);
  if (e.t <= 0) { const list = e.boss.atk[e.phase].filter(a => a !== e.lastAtk && !(a === 'broodcall' && foes.filter(o => o.room === e.room).length > 9)); const a = e.lastAtk = e.due || (list.length ? pick(list) : e.lastAtk); e.due = null; e.st = 'wind'; e.t = 14; ATK[a](e); }
}
/** Recovery between boss attacks shrinks with phase and map modifiers. */
const done = (e, t) => rest(e, t * (1 - e.phase * 0.16) * (mm('warder') ? 0.75 : 1));
function ringShots(e, n, spd, off = rand(TAU), o = {}) { for (let i = 0; i < n; i++) foeShot(e.x, e.y - 10, off + i / n * TAU, spd, e.dmg * 0.75, o); Snd.play('eshot'); }
const ATK = {
  slam(e) { const n = 1 + (e.phase > 1 ? 1 : 0); for (let i = 0; i <= n - 1; i++) after(i * 1, () => tele('circle', { x: e.x, y: e.y, r: 150 }, 0.9, t => { Snd.play('slam'); shake(14); burst(e.x, e.y, '#d9cdb8', 40, 460, 4, 0.6, 200); strike(t, e.dmg * 1.3, e); shockRing(e, 0); if (i === n - 1) done(e, 1.3); }, e), e); },
  cone(e) { const a = angTo(e, P); tele('cone', { x: e.x, y: e.y, a, half: 0.75, r: 300 }, 0.85, t => { Snd.play('slam'); Snd.play('swing'); shake(9); spray(e.x, e.y, a, 0.7, L.biome.torch, 50, 700, 4, 0.5); strike(t, e.dmg * 1.2, e); if (e.phase > 0) for (let i = -2; i <= 2; i++) foeShot(e.x, e.y, a + i * 0.26, 290, e.dmg * 0.7); done(e, 1.1); }, e); },
  charge(e) { const reps = e.phase > 1 ? 2 : 1; let k = 0; const go = () => { const a = angTo(e, P), len = rayDist(e.x, e.y, a, 620); e.face = a; tele('line', { x: e.x, y: e.y, a, len, w: e.r }, 0.75, () => { e.st = 'rush'; e.la = a; e.t = len / 760; Snd.play('dash'); }, e); }; go(); if (reps > 1) after(1.9, () => { if (e.st !== 'rush') { e.st = 'wind'; e.t = 14; go(); } }, e); },
  radial(e) { tele('circle', { x: e.x, y: e.y, r: 70, soft: true }, 0.6, () => { const n = 14 + e.phase * 4, w = 2 + e.phase; for (let i = 0; i < w; i++) after(i * 0.42, () => { ringShots(e, n, 200 + i * 15, i * 0.12); if (i === w - 1) done(e, 1.2); }, e); }, e); },
  spiral(e) { tele('circle', { x: e.x, y: e.y, r: 70, soft: true }, 0.7, () => { const n = 34 + e.phase * 10, arms = 2 + (e.phase > 1 ? 1 : 0), dir = pick([1, -1]); for (let i = 0; i < n; i++) after(i * 0.075, () => { for (let k = 0; k < arms; k++) foeShot(e.x, e.y - 10, dir * i * 0.27 + k / arms * TAU, 195, e.dmg * 0.7); if (i % 3 === 0) Snd.play('eshot'); if (i === n - 1) done(e, 1); }, e); }, e); },
  meteors(e) { const n = 8 + e.phase * 4; for (let i = 0; i < n; i++) after(i * 0.19, () => { const near = i % 3 === 0, p = near ? { x: P.x + P.vx * 0.3, y: P.y + P.vy * 0.3 } : roomPoint(e.room); tele('circle', { x: p.x, y: p.y, r: 66, fall: true }, 1, t => { Snd.play('boom', 0.07); shake(5); flash(p.x, p.y, 150, L.biome.torch); burst(p.x, p.y, L.biome.torch, 18, 320, 4); strike(t, e.dmg, e); if (L.bi === 3) zones.push({ type: 'hot', x: p.x, y: p.y, r: 44, t: 3, age: 0, seed: rand(99), dmg: e.dmg * 0.35 }); }, e); if (i === n - 1) done(e, 1.5); }, e); },
  lines(e) { const w = 2 + e.phase; for (let k = 0; k < w; k++) after(k * 0.7, () => { const a = angTo(e, P) + (k % 2 ? 0.25 : 0), n = 5 + e.phase; for (let i = 0; i < n; i++) { const b = a + i / n * TAU; tele('line', { x: e.x, y: e.y, a: b, len: 620, w: 17 }, 0.8, t => { beams.push({ fx: true, x: t.x, y: t.y, x2: t.x + Math.cos(b) * t.len, y2: t.y + Math.sin(b) * t.len, w: 17, col: '#ff5a7a', t: 0.25, m: 0.25 }); if (!i) { Snd.play('lance'); shake(6); } strike(t, e.dmg, e); }, e); } if (k === w - 1) done(e, 1.7); }, e); },
  blink(e) { const n = 2 + e.phase; for (let i = 0; i < n; i++) after(i * 1, () => { burst(e.x, e.y, '#9fd8ff', 30, 300); const a = rand(TAU), o = { x: P.x, y: P.y }; moveBody(o, Math.cos(a) * 60, Math.sin(a) * 60, 30); e.x = o.x; e.y = o.y; collideTiles(e, 30); Snd.play('dash'); tele('circle', { x: e.x, y: e.y, r: 118 }, 0.72, t => { Snd.play('slam'); shake(8); ringFx(e.x, e.y, 120, '#ff5a6e'); strike(t, e.dmg * 1.1, e); if (i === n - 1) { ringShots(e, 12, 190); done(e, 1.3); } }, e); }, e); },
  broodcall(e) { tele('circle', { x: e.x, y: e.y, r: 90, soft: true }, 0.9, () => { Snd.play('raise'); for (let i = 0; i < 4 + e.phase; i++) { const p = roomPoint(e.room, 120), m = spawnFoe('mite', p.x, p.y); m.minion = true; m.room = e.room; } done(e, 1.4); }, e); },
  pools(e) { const n = 5 + e.phase * 2; for (let i = 0; i < n; i++) { const p = i < 2 ? { x: P.x + rand(-90, 90), y: P.y + rand(-90, 90) } : roomPoint(e.room); tele('circle', { x: p.x, y: p.y, r: 60 }, 1, t => { strike(t, e.dmg * 0.7, e); Snd.play('steam', 0.2); zones.push({ type: 'hot', x: p.x, y: p.y, r: 58, t: 6, age: 0, seed: rand(99), dmg: e.dmg * 0.35 }); }, e); } done(e, 1.8); },
  ringgap(e) { const n = 2 + e.phase; for (let i = 0; i < n; i++) after(0.6 + i * 0.75, () => { shockRing(e, 1); if (i === n - 1) done(e, 1.6); }, e); tele('circle', { x: e.x, y: e.y, r: 60 }, 0.6, () => { }, e); },
  beams(e) { const n = 2 + e.phase, a = angTo(e, P) + Math.PI / n, dir = pick([1, -1]); for (let i = 0; i < n; i++) beams.push({ owner: e, a: a + i / n * TAU, spin: dir * (0.42 + e.phase * 0.09), warm: 1.1, t: 5, w: 13, dmg: e.dmg * 0.9 }); Snd.play('warn'); after(3, () => ringShots(e, 10, 165), e); after(5.2, () => done(e, 1.1), e); }
};
/** Expanding hostile ring. With gap set there is a safe slice; otherwise dash through it. */
function shockRing(e, gap) { Snd.play('slam', 0.1); rings.push({ x: e.x, y: e.y, r: 30, max: 620, spd: gap ? 235 : 300, w: 9, dmg: e.dmg * 0.9, src: e, gap: gap ? 0.75 : 0, ga: angTo(e, P) + rand(-1.3, 1.3), hit: false, reach: gap ? 620 : 330 }); }
