/* =====================================================================
   5b. KITS: later skills for the first three heroes, and the Bellwright,
   Lamplighter and Scrivener. Zones added here tick in ZONE.
   ===================================================================== */
const BEAT = 0.8;                                   // seconds between beats
const spot = max => { const d = Math.min(max, hypot(P.ax - P.x, P.ay - P.y)), r = Math.max(0, Math.min(d, rayDist(P.x, P.y, P.aim, d + 14) - 14)); return { x: P.x + Math.cos(P.aim) * r, y: P.y + Math.sin(P.aim) * r }; };
const awake = e => !e.dead && !(e.spawn > 0);
const near = (x, y, r) => foes.filter(e => awake(e) && hypot(e.x - x, e.y - y) < r + e.r);
const mine = type => zones.filter(z => z.type === type && z.t > 0);
/** Set down a lasting thing, retiring the oldest when there are too many. */
function plantZone(z, max) { const q = mine(z.type); if (q.length >= max) q[0].t = Math.min(q[0].t, 0.01); zones.push(Object.assign({ ab: srcAb, age: 0, tick: 0, seed: rand(99) }, z)); }
/** Kick a dash off. */
function dashAt(a, t, v, inv, more) { P.dash = Object.assign({ t, vx: Math.cos(a) * v, vy: Math.sin(a) * v }, more); P.inv = Math.max(P.inv, inv); Snd.play('dash'); quake(); }
/** Damage every foe in a cone in front of the hero. */
function cone(r, half, dmg, o) { const hit = near(P.x, P.y, r).filter(e => Math.abs(angDiff(P.aim, angTo(P, e))) < half + 0.12 || dist(e, P) < 34); for (const e of hit) { hitFoe(e, dmg, Object.assign({ ang: angTo(P, e) }, o)); if (o.fn && !e.dead) o.fn(e); } for (const p of L.props.slice()) if (dist(p, P) < r + p.r && Math.abs(angDiff(P.aim, angTo(P, p))) < half + 0.15) hitProp(p, dmg); return hit; }
/** Damage every foe along a line. */
function lineHit(x1, y1, x2, y2, w, dmg, o = {}) { let n = 0; for (const e of foes.slice()) if (awake(e) && segDist(e.x, e.y, x1, y1, x2, y2) < w + e.r) { n++; hitFoe(e, dmg, Object.assign({ ang: Math.atan2(y2 - y1, x2 - x1) }, o)); if (o.fn && !e.dead) o.fn(e); } return n; }

/* ---------- Chronomancer ---------- */
/** Where the second self stands: beside the hero, on the side away from walls. */
function splitSpot() { for (const s of [1, -1]) { const a = P.aim + 1.57 * s, x = P.x + Math.cos(a) * 58, y = P.y + Math.sin(a) * 58; if (!solidAt(x, y)) return { x, y }; } return { x: P.x, y: P.y }; }
Object.assign(CAST, {
  sand(A) { const s = spot(420); zones.push({ type: 'sand', ab: srcAb, x: s.x, y: s.y, r: 92 * AR(), t: 3, m: 3, age: 0, tick: 0, seed: rand(99) }); Snd.play('stasis'); addEntropy(10); setCd(srcAb, A.cd); },
  clock(A) {
    const r = 205 * AR(); ringFx(P.x, P.y, r, '#e8d39a', 0.5, 9); flash(P.x, P.y, r * 1.4, '#6fe0ff', 0.35); Snd.play('stasis'); Snd.play('shatter'); shake(7); shots = shots.filter(s => s.mine || hypot(s.x - P.x, s.y - P.y) > r);
    blast(P.x, P.y, r, 40, { col: '#e8d39a', fn: e => { if (e.boss) e.chill = Math.max(e.chill, 1.4); else e.freeze = Math.max(e.freeze, 1.4); } }); addEntropy(14); setCd(srcAb, A.cd);
  },
  split(A) { P.split = 6; Snd.play('overdrive'); ringFx(P.x, P.y, 90, '#b9a5ff', 0.5, 6); addEntropy(8); setCd(srcAb, A.cd); },
  /* ---------- Riftwarden ---------- */
  crash(A) {
    const r = 215 * AR(); P.swing = { t: 0.24, m: 0.24, dir: 1, r: r * 0.7, half: 0.7, aim: P.aim, third: false }; P.vx += Math.cos(P.aim) * 200; P.vy += Math.sin(P.aim) * 200; Snd.play('swing');
    after(0.1, () => { const n = cone(r, 0.7, 36, { kb: 340, col: '#ffb06b', fn: e => { if (!e.boss) e.stun = Math.max(e.stun, 0.9); } }).length; Snd.play('slam'); shake(n ? 11 : 6); for (let i = 1; i < 5; i++) spray(P.x + Math.cos(P.aim) * r * i / 6, P.y + Math.sin(P.aim) * r * i / 6, P.aim, 0.8, '#ffd9a8', 8, 420, 4); if (n >= 3) refund(1); if (n) stop(0.06); }); setCd(srcAb, A.cd);
  },
  spin(A) { P.spin = 2.5; P.spinT = 0; P.spinAb = srcAb; Snd.play('chain'); setCd(srcAb, A.cd); },
  stand(A) {
    const got = near(P.x, P.y, 320 * AR()); P.stand = 4; Snd.play('ward'); Snd.play('chain'); shake(6); ringFx(P.x, P.y, 320 * AR(), '#ffb06b', 0.4, 6);
    for (const e of got) { bolt(P.x, P.y - 12, e.x, e.y - 8, '#ffb06b'); hitFoe(e, 15, { col: '#ffb06b' }); if (!e.dead && !e.heavy && !e.boss) { const a = angTo(P, e); e.pull = { t: 0.26, x: P.x + Math.cos(a) * 56, y: P.y + Math.sin(a) * 56 }; } }
    heal(P.st.maxHp * Math.min(0.24, 0.04 + 0.03 * got.length)); setCd(srcAb, A.cd);
  },
  /* ---------- Blightcaller ---------- */
  spore(A) { zones.push({ type: 'spore', ab: srcAb, x: P.x + Math.cos(P.aim) * 50, y: P.y + Math.sin(P.aim) * 50, vx: Math.cos(P.aim) * 74, vy: Math.sin(P.aim) * 74, r: 92 * AR(), t: 6, age: 0, tick: 0, drip: 0.6, seed: rand(99) }); Snd.play('toss'); Snd.play('steam'); setCd(srcAb, A.cd); },
  vine(A) {
    const got = near(P.ax, P.ay, 210).sort((a, b) => hypot(a.x - P.ax, a.y - P.ay) - hypot(b.x - P.ax, b.y - P.ay)).slice(0, 4); if (!got.length) { num(P.x, P.y, 'nothing to root', '#c4ff5e', 13); return false; } Snd.play('raise');
    got.forEach(e => { if (!e.boss) e.stun = Math.max(e.stun, 1.6); e.root = gameT + 4; for (let i = 0; i < 5; i++) after(i * 0.32, () => { if (e.dead || P.dead) return; hitFoe(e, 11, { col: '#a8f04a' }); poison(e, 1); heal(P.st.maxHp * 0.009, true); bolt(P.x, P.y - 12, e.x, e.y - 6, '#a8f04a'); burst(e.x, e.y, '#7fbf3a', 5, 120, 3); }); }); setCd(srcAb, A.cd);
  },
  bitter(A) { heal(P.st.maxHp * 0.15); gainRes(0.3 / P.st.res); P.bitter = 6; Snd.play('heal'); burst(P.x, P.y, '#c4ff5e', 30, 200, 3, 0.9); ringFx(P.x, P.y, 80, '#c4ff5e'); setCd(srcAb, A.cd); }
});

/* ---------- Bellwright: P.beat is the time since the last beat ---------- */
const beatWin = () => 0.13 * (Save.up('bell1') ? 1.33 : 1);
const onBeat = () => P.beat < beatWin() || P.beat > BEAT - beatWin();
const bells = () => mine('bell');
function ringBell(z, dmg, r) { const keep = srcAb; srcAb = z.ab; const R = r * AR(); z.rung = 0.35; ringFx(z.x, z.y, R, '#ffe07a', 0.4, 6); blast(z.x, z.y, R, dmg, { col: '#ffe07a', kb: 70 }); srcAb = keep; }
Object.assign(CAST, {
  toll(A) {
    const k = P.k; volley(P.x, P.y - 6, P.aim, a => ({ vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, dmg: 15 * k, col: k > 1 ? '#fff6c8' : '#ffe07a', kind: 'wave', pierce: 5, r: 24, life: 0.4, kb: 110 })); Snd.play('swing', 0.05); Snd.play(k > 1 ? 'gong' : 'ding', 0.05);
    if (k > 1) for (const z of bells()) ringBell(z, 9, 105); setCd(srcAb, A.cd);
  },
  plant(A) { const s = spot(300); plantZone({ type: 'bell', x: s.x, y: s.y, r: 18, t: 16, k: P.k }, 3 + Save.up('bell2')); Snd.play('clank'); Snd.play('gong'); shake(4); ringBell(zones[zones.length - 1], 14 * P.k, 115); setCd(srcAb, A.cd); },
  peal(A) {
    const r = 250 * AR(), k = P.k, a0 = P.aim; Snd.play('gong'); Snd.play('slam', 0.05); shake(k > 1 ? 10 : 6);
    for (let i = 0; i < 3; i++) after(i * 0.05, () => zones.push({ type: 'arc', x: P.x, y: P.y, r, a: a0, half: 0.66, t: 0.3, m: 0.3, age: 0 })); cone(r, 0.66, 32 * k, { kb: 300, col: '#ffe07a' });
    for (const z of bells()) if (dist(z, P) < r + 40 && Math.abs(angDiff(a0, angTo(P, z))) < 0.85) after(0.12, () => ringBell(z, 24 * k, 150)); setCd(srcAb, A.cd);
  },
  note(A) { zones.push({ type: 'note', ab: srcAb, x: P.x, y: P.y, r: 10, t: 3, age: 0, tick: 0, k: P.k }); Snd.play('hum'); setCd(srcAb, A.cd); },
  hush(A) {
    const r = 235 * AR(), k = P.k; shots = shots.filter(s => { if (s.mine || hypot(s.x - P.x, s.y - P.y) > r) return true; burst(s.x, s.y, '#fff6c8', 5, 90); return false; });
    ringFx(P.x, P.y, r, '#fff6c8', 0.6, 10); flash(P.x, P.y, r * 1.3, '#fff6c8', 0.3); Snd.play('ward'); shake(5); blast(P.x, P.y, r, 28 * k, { col: '#fff6c8', fn: e => { e.stun = Math.max(e.stun || 0, e.boss ? 0.35 : k > 1 ? 1.9 : 1.4); } }); setCd(srcAb, A.cd);
  },
  round(A) { P.orbit = 6; P.orbitN = P.k > 1 ? 5 : 3; P.orbitAb = srcAb; P.orbitK = P.k; Snd.play('gong'); setCd(srcAb, A.cd); },
  cresc(A) {
    const free = P.pause > gameT && cb('pause'), n = free ? 8 : Math.floor(8 * P.res / resMax() + 0.01); if (n < 1) { num(P.x, P.y, 'not enough ' + CLASSES[P.cls].res.toLowerCase(), '#ffe07a', 13); return false; } const k = P.k; if (free) P.pause = 0; else if (!(P.over > 0)) P.res = 0; P.spent = 1;
    for (let i = 0; i < n; i++) after(i * 0.09, () => { if (P.dead) return; const r = (95 + i * 24) * AR(); ringFx(P.x, P.y, r, '#ffe07a', 0.4, 8); Snd.play('gong', 0.02); shake(3 + i); blast(P.x, P.y, r, 19 * k, { col: '#ffe07a', kb: 90 }); if (i === n - 1 && n > 5) { flash(P.x, P.y, 420, '#fff6c8', 0.4); Snd.play('boom'); stop(0.08); } }); setCd(srcAb, A.cd);
  },
  halfstep(A) { dashAt(dashDir(), 0.16, 1080, 0.27); setCd(srcAb, A.cd * (P.k > 1 ? 0.5 : 1)); },
  /* ---------- Lamplighter ---------- */
  taper(A) { const k = P.k; volley(P.x, P.y - 8, P.aim, a => ({ vx: Math.cos(a) * 720, vy: Math.sin(a) * 720, dmg: 14 * k, col: '#5fe8b0', kind: 'shard', pierce: 0, r: 7, kb: 50, wick: 1, on: lit(0) })); Snd.play('bolt', 0.05); setCd(srcAb, A.cd); },
  lamp(A) { const s = spot(340); plantZone({ type: 'lamp', x: s.x, y: s.y, r: 15, t: 18 }, 4 + Save.up('lamp1')); Snd.play('toss'); Snd.play('light'); flash(s.x, s.y, 120, '#5fe8b0', 0.3); blast(s.x, s.y, 62 * AR(), 12, { col: '#5fe8b0' }); setCd(srcAb, A.cd); },
  snuff(A) {
    const q = mine('lamp'); if (!q.length && cb('burnt')) q.push(Object.assign(spot(300), { t: 1 })); if (!q.length) { num(P.x, P.y, 'no lamps', '#5fe8b0', 13); return false; } const k = P.k * (1 + 0.18 * (q.length - 1));
    q.forEach((z, i) => { z.t = 0.12 + i * 0.09; after(i * 0.09, () => { z.t = 0; const r = 128 * AR(); ringFx(z.x, z.y, r, '#c8ffe6', 0.4, 9); flash(z.x, z.y, r * 1.8, '#5fe8b0', 0.3); burst(z.x, z.y, '#5fe8b0', 26, 420, 4); Snd.play('boom', 0.05); shake(5); blast(z.x, z.y, r, 30 * k, { col: '#5fe8b0', kb: 200, fn: e => { e.burn = Math.max(e.burn, 3); } }); }); gainRes(P.cls === 'lamp' ? 0.09 : 0.03); }); setCd(srcAb, A.cd);
  },
  drawn(A) {
    const k = P.k; Snd.play('lance', 0.05); for (const o of [{ x: P.x, y: P.y }, ...mine('lamp')]) { const a = Math.atan2(P.ay - o.y, P.ax - o.x); volley(o.x, o.y - 6, a, b => ({ vx: Math.cos(b) * 820, vy: Math.sin(b) * 820, dmg: 30 * k, col: '#a6ffd8', kind: 'shard', pierce: 6, r: 11, life: 0.75, kb: 90, drawn: 1, on: lit(2.5) })); } setCd(srcAb, A.cd);
  },
  moths(A) {
    const k = P.k, src = [{ x: P.x, y: P.y, n: 5 }, ...mine('lamp').map(z => ({ x: z.x, y: z.y, n: 2 }))], more = gem('fork') ? 2 : 0; Snd.play('raise');
    for (const o of src) for (let i = 0; i < o.n + (o.n > 2 ? more : 0); i++) { const a = rand(TAU); shots.push({ mine: true, ab: srcAb, x: o.x, y: o.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, a, r: 9, life: 3.4, hit: new Set(), dmg: 18 * k, col: '#ffe2a0', kind: 'moth', pierce: 0, seek: 5.5, on: lit(2) }); } setCd(srcAb, A.cd);
  },
  wick(A) {
    const q = mine('lamp').sort((a, b) => hypot(a.x - P.ax, a.y - P.ay) - hypot(b.x - P.ax, b.y - P.ay))[0], from = { x: P.x, y: P.y }, r = 105 * AR(), flare = o => { ringFx(o.x, o.y, r, '#c8ffe6', 0.4, 8); flash(o.x, o.y, 230, '#5fe8b0', 0.3); burst(o.x, o.y, '#5fe8b0', 24, 330, 4); blast(o.x, o.y, r, 27 * P.k, { col: '#5fe8b0', kb: 240, fn: e => { e.burn = Math.max(e.burn, 3); } }); };
    Snd.play('rewind'); P.inv = Math.max(P.inv, 0.45); P.snap = { x: from.x, y: from.y, t: gameT }; if (q) { P.x = q.x; P.y = q.y + 20; collideTiles(P, P.st.r); flare(from); flare(P); q.t = Math.max(q.t, 10); } else { plantZone({ type: 'lamp', x: P.x, y: P.y, r: 15, t: 18 }, 4 + Save.up('lamp1')); flare(from); dashAt(dashDir(), 0.12, 1500, 0.4); } setCd(srcAb, A.cd);
  },
  night(A) { P.night = 7; Snd.play('stasis'); Snd.play('light'); ringFx(P.x, P.y, 420, '#5fe8b0', 0.8, 10); toast('Long Night', '#5fe8b0'); setCd(srcAb, A.cd); },
  smoke(A) { dashAt(dashDir(), 0.17, 1020, 0.28, { drip: 0 }); setCd(srcAb, A.cd); },
  /* ---------- Scrivener ---------- */
  nib(A) {
    const k = P.k, len = Math.min(190 * AR(), rayDist(P.x, P.y, P.aim, 190 * AR())); Snd.play('swing', 0.04); Snd.play('scratch', 0.05); P.vx += Math.cos(P.aim) * 90; P.vy += Math.sin(P.aim) * 90;
    const x2 = P.x + Math.cos(P.aim) * len, y2 = P.y + Math.sin(P.aim) * len; beams.push({ fx: true, x: P.x, y: P.y, x2, y2, w: 8, col: '#b18cff', t: 0.14, m: 0.14 });
    const n = lineHit(P.x, P.y, x2, y2, 17 * AR(), 18 * k, { col: '#c9adff', kb: 60, fn: e => write(e, 1) }); if (n) stop(0.02); for (const p of L.props.slice()) if (segDist(p.x, p.y, P.x, P.y, x2, y2) < 17 + p.r) hitProp(p, 20); setCd(srcAb, A.cd);
  },
  strike(A) {
    const a = P.aim, done = new Set(), ab = srcAb, k = P.k, ink = { x: P.x, y: P.y }; Snd.play('lance');
    dashAt(a, 0.2, 1500, 0.32, { cut: () => { const keep = srcAb; srcAb = ab; for (const e of foes.slice()) if (awake(e) && !done.has(e) && segDist(e.x, e.y, ink.x, ink.y, P.x, P.y) < 40 + e.r) { done.add(e); const n = cash(e); if (n) { shake(2 + n); burst(e.x, e.y, '#b18cff', 6 + n * 4, 300, 3.5); } hitFoe(e, (20 + 18 * n) * k, { col: '#c9adff', kb: 120, ang: a }); } ink.x = P.x; ink.y = P.y; srcAb = keep; } });
    beams.push({ fx: true, x: P.x, y: P.y, x2: P.x + Math.cos(a) * Math.min(300, rayDist(P.x, P.y, a, 300)), y2: P.y + Math.sin(a) * Math.min(300, rayDist(P.x, P.y, a, 300)), w: 13, col: '#b18cff', t: 0.35, m: 0.35 }); setCd(srcAb, A.cd);
  },
  print(A) { const s = spot(340); zones.push({ type: 'page', ab: srcAb, x: s.x, y: s.y, r: 118 * AR(), t: 7, age: 0, tick: 0, k: P.k, seed: rand(99) }); Snd.play('scratch'); Snd.play('stasis'); setCd(srcAb, A.cd); },
  blot(A) {
    const s = spot(400), r = 122 * AR(), got = near(s.x, s.y, r); Snd.play('glass'); Snd.play('steam'); burst(s.x, s.y, '#6a4bb8', 34, 330, 4, 0.6); ringFx(s.x, s.y, r, '#b18cff', 0.35, 7); zones.push({ type: 'blot', x: s.x, y: s.y, r, t: 2.4, age: 0, seed: rand(99) });
    const top = got.reduce((m, e) => Math.max(m, e.let || 0), 0); blast(s.x, s.y, r, 18 * P.k, { col: '#b18cff', fn: e => { e.chill = Math.max(e.chill, 3); const n = Math.max(2, top - (e.let || 0)); write(e, n); } }); setCd(srcAb, A.cd);
  },
  carbon(A) { P.carbon = 6; Snd.play('ward'); Snd.play('scratch'); ringFx(P.x, P.y, 260, '#b18cff', 0.6, 6); setCd(srcAb, A.cd); },
  redink(A) { const d = Math.min(P.hp - 1, P.st.maxHp * 0.1); P.hp -= d; num(P.x, P.y, '-' + Math.round(d), '#ff5a6e', 16); P.red = 6; Snd.play('hurt'); burst(P.x, P.y, '#e0304a', 26, 240, 3.5); setCd(srcAb, A.cd); },
  final(A) {
    const got = foes.filter(e => awake(e) && e.let > 0 && dist(e, P) < 560); if (!got.length) { num(P.x, P.y, 'no names begun', '#b18cff', 13); return false; } const k = P.k; Snd.play('scratch'); Snd.play('overdrive');
    got.forEach((e, i) => after(0.1 + Math.min(i, 12) * 0.05, () => { if (e.dead) return; const n = cash(e), full = n >= 5, x = e.x, y = e.y; flash(x, y, full ? 220 : 110, '#b18cff', 0.3); shake(full ? 7 : 3); Snd.play(full ? 'boom' : 'shatter', 0.04); hitFoe(e, (16 + 24 * n) * k, { col: '#c9adff' }); if (full) { ringFx(x, y, 105, '#c9adff', 0.35, 8); blast(x, y, 105, 26 * k, { col: '#c9adff', proc: true }); } })); setCd(srcAb, A.cd);
  },
  margin(A) { for (const e of near(P.x, P.y, 105)) { write(e, 1); burst(e.x, e.y, '#b18cff', 6, 140); } dashAt(dashDir(), 0.14, 1230, 0.27); setCd(srcAb, A.cd); }
});

/* ---------- Shared hooks ---------- */
/** Decide what this cast is worth before it happens. Returns what to do if it goes through. */
function readyCast(i) {
  if ((P.cls === 'bell' || ABIL[P.kit[i]].cls === 'bell') && onBeat()) { P.k = 1.6; P.spent = 0; return () => { if (P.cls === 'bell' && !P.spent && !(P.tempoT > gameT)) { P.res = Math.min(8, P.res + P.st.res); P.tempoT = gameT + 0.3; } ringFx(P.x, P.y, 44, '#fff6c8', 0.25, 4); }; }
  if (P.cls === 'scriv' && i > 0 && i < 4 && P.res >= 100) { P.k = 2; return () => { P.res = Math.max(0, P.res - 100); P.cd[i] *= 0.5; toast('SIGNED', '#c9adff', 1.4); flash(P.x, P.y, 300, '#b18cff', 0.35); Snd.play('mythic', 0.2); }; }
  return null;
}
/** Setting foes alight from a shot. */
const lit = t => e => { if (t) e.burn = Math.max(e.burn, t); };
const fullName = () => 5 + Save.up('scriv1');
/** Write letters on a foe. */
function write(e, n) {
  if (e.dead) return; n *= P.red > 0 ? 2 : 1; if (Save.up('scriv2') && chance(0.2)) n++; const was = e.let || 0; e.let = Math.min(fullName(), was + n); e.letT = 9;
  if (e.let >= 5 && was < 5) { num(e.x, e.y - 16, 'named', '#c9adff', 14); Snd.play('ding', 0.1); }
}
/** Strike a name out. Returns how many letters it had. */
function cash(e) { const n = e.let || 0; e.let = 0; if (n) { gainRes(P.cls === 'scriv' ? n * 0.05 * (Save.up('scriv3') ? 1.4 : 1) : n * 0.012); fuseCash(e, n); } return n; }
/** After any real hit by the hero. */
function kitHit(e, d) {
  fuseHit(e, d);
  if (P.red > 0) heal(Math.min(d * 0.045, P.st.maxHp * 0.02), true);
  if (P.carbon > 0 && e.let > 0) { const raw = d / P.st.dmg * (cb('pressed') && srcAb === slotOf('lance') ? 1 : 0.5); let n = 0; for (const q of foes.slice()) if (q !== e && awake(q) && q.let > 0 && dist(q, e) < 460 && n++ < 8) { hitFoe(q, raw, { proc: true, col: '#b18cff' }); if (chance(0.4)) bolt(e.x, e.y - 14, q.x, q.y - 14, '#b18cff'); } }
}
/** Homing for moths, and tapers splitting as they pass a lamp. */
function guide(s, dt) {
  if (s.seek) { const n = nearFoe(s.x, s.y, 480, [...s.hit]); if (n) { const a = Math.atan2(s.vy, s.vx), na = a + clamp(angDiff(a, angTo(s, n)), -s.seek * dt, s.seek * dt), v = Math.min(480, hypot(s.vx, s.vy) + 260 * dt); s.vx = Math.cos(na) * v; s.vy = Math.sin(na) * v; s.a = na; } return; }
  for (const z of zones) if (z.type === 'lamp' && hypot(z.x - s.x, z.y - 8 - s.y) < 30) {
    s.wick = 0; s.on = lit(3); s.col = '#c8ffe6'; s.dmg *= 1.15; s.life = Math.max(s.life, 0.6); z.rung = 0.2; Snd.play('light', 0.06);
    for (const o of [-0.26, 0.26]) shots.push({ mine: true, ab: s.ab, x: s.x, y: s.y, vx: Math.cos(s.a + o) * 720, vy: Math.sin(s.a + o) * 720, a: s.a + o, r: 7, life: s.life, hit: new Set(s.hit), dmg: s.dmg * 0.7, col: '#c8ffe6', kind: 'shard', pierce: 0, kb: 50, on: lit(3) }); return;
  }
}
/** Which lamps are joined, and which triangles they close. Shared by the rules and the drawing. */
function lampWeb() {
  const q = cb('vespers') && P.night > 0 ? [...mine('lamp'), ...bells()] : mine('lamp'), reach = 330 * P.st.area * (Save.up('lamp2') ? 1.3 : 1) * (P.night > 0 ? 1.5 : 1), ln = [], tri = [], ok = (a, b) => dist(a, b) < reach;
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) if (ok(q[i], q[j])) { ln.push([q[i], q[j]]); for (let k = j + 1; k < q.length; k++) if (ok(q[i], q[k]) && ok(q[j], q[k])) tri.push([q[i], q[j], q[k]]); } return { ln, tri };
}
const inTri = (e, [a, b, c]) => { const s = (p, q) => (q.x - p.x) * (e.y - p.y) - (q.y - p.y) * (e.x - p.x), x = s(a, b), y = s(b, c), z = s(c, a); return !((x < 0 || y < 0 || z < 0) && (x > 0 || y > 0 || z > 0)); };
/** Bells the Long Note runs through, as line segments. */
function noteLines() { const q = bells(), o = cb('harp') ? foes.filter(e => !e.dead && e.root > gameT && dist(e, P) < 560).map(e => [P, e]) : []; if (!q.length && !o.length) { const d = rayDist(P.x, P.y, P.aim, 340); return [[P, { x: P.x + Math.cos(P.aim) * d, y: P.y + Math.sin(P.aim) * d }]]; } q.forEach((z, i) => { o.push([P, z]); if (i) o.push([q[i - 1], z]); }); return o; }

/** Burn everyone on a thread or inside a triangle of lamps. */
function weave(dt) {
  if ((P.webT = (P.webT || 0) - dt) > 0) return; P.webT = 0.3; const w = lampWeb(), n = P.night > 0 ? 2 : 1;
    for (const e of foes.slice()) { if (!awake(e)) continue; const on = w.ln.some(([a, b]) => segDist(e.x, e.y, a.x, a.y, b.x, b.y) < 11 + e.r), inn = w.tri.some(t => inTri(e, t)); if (on || inn) { e.burn = Math.max(e.burn, 1); hitFoe(e, ((on ? 9 : 0) + (inn ? 8 : 0)) * n, { dot: true, proc: true, col: '#5fe8b0' }); } }
}
/** Zones that tick for the heroes. srcAb is already the slot that made them. */
const ZONE = {
  sand(z, dt) {
    if ((z.tick -= dt) <= 0) { z.tick = 0.3; for (const e of near(z.x, z.y, z.r)) hitFoe(e, 11, { dot: true, proc: true, col: '#e8d39a' }); }
    if (z.t <= 0) { Snd.play('slam'); shake(8); ringFx(z.x, z.y, z.r, '#e8d39a', 0.4, 9); burst(z.x, z.y, '#e8d39a', 40, 340, 3.5); for (const e of near(z.x, z.y, z.r)) hitFoe(e, 48 * (z.hour || 1) * (e.slowed ? 2 : 1), { col: '#e8d39a', ang: angTo(z, e), kb: 120 }); if (cb('gravesand')) { shout('gravesand'); for (let i = 0; i < 3; i++) { const a = z.seed + i * 2.1; clayBorn(z.x + Math.cos(a) * 30, z.y + Math.sin(a) * 30); } } }
  },
  spore(z, dt) {
    const x = z.x + z.vx * dt, y = z.y + z.vy * dt; if (solidAt(x, y)) z.vx = z.vy = 0; else { z.x = x; z.y = y; }
    if ((z.tick -= dt) <= 0) { z.tick = 0.5; for (const e of near(z.x, z.y, z.r)) { poison(e, 2); hitFoe(e, 9, { dot: true, proc: true, col: '#a8f04a' }); } } if ((z.drip -= dt) <= 0) { z.drip = 1.3; puddle('acid', z.x, z.y, 50 * AR()); }
  },
  bell(z, dt) { z.rung = Math.max(0, (z.rung || 0) - dt); },
  note(z, dt) { z.x = P.x; z.y = P.y; if ((z.tick -= dt) > 0) return; z.tick = 0.2; z.n = (z.n || 0) + 1; const done = new Set(); for (const [a, b] of noteLines()) for (const e of foes.slice()) if (awake(e) && !done.has(e) && segDist(e.x, e.y, a.x, a.y, b.x, b.y) < 15 + e.r) { done.add(e); hitFoe(e, 9 * z.k, { dot: true, proc: true, col: '#ffe07a' }); if (cb('litany') && z.n % 3 === 0) { shout('litany'); write(e, 1); } } if (cb('harp') && done.size) { shout('harp'); heal(P.st.maxHp * 0.0022 * Math.min(8, done.size), true); } },
  lamp(z, dt) {
    z.rung = Math.max(0, (z.rung || 0) - dt); if (z !== zones.find(q => q.type === 'lamp' && q.t > 0) ) return; weave(dt);
  },
  page(z, dt) { if ((z.tick -= dt) > 0) return; z.tick = 0.5; const on = near(z.x, z.y, z.r); if (z.bind && on.length) heal(P.st.maxHp * 0.005 * Math.min(8, on.length), true); for (const e of on) { write(e, 1); hitFoe(e, 11 * z.k, { dot: true, proc: true, col: '#c9adff' }); } }
};
/** Timers and steady effects of every kit, once per step. */
function tickKit(dt) {
  for (const k of ['split', 'stand', 'bitter', 'night', 'carbon', 'red', 'orbit', 'spin']) if (P[k] > 0) P[k] = Math.max(0, P[k] - dt);
  if (P.spin > 0 && (P.spinT -= dt) <= 0) { P.spinT = 0.22; srcAb = P.spinAb; const r = 138 * AR(); Snd.play('swing', 0.1); if (blast(P.x, P.y, r, 11.5, { col: '#ffb06b', kb: 60 }) >= 3) refund(0.1); srcAb = -1; }
  if (P.orbit > 0) { srcAb = P.orbitAb; for (let i = 0; i < P.orbitN; i++) { const q = orbitAt(i); for (const e of near(q.x, q.y, 17)) if (!(e.orbT > gameT)) { e.orbT = gameT + 0.3; hitFoe(e, 17 * P.orbitK, { col: '#ffe07a', kb: 70, ang: angTo(P, e) }); Snd.play('ding', 0.06); } } srcAb = -1; }
  // Anyone who wears a Bellwright skill hears the beat
  if (P.keeps && (P.beat += dt) >= BEAT) { P.beat -= BEAT; P.beatN++; if (inFight()) Snd.play('tick'); for (const z of bells()) ringBell(z, 11 * (z.k > 1 ? 1.2 : 1), 108); }
  for (const e of foes) if (e.let && (e.letT -= dt) <= 0) e.let = 0;
  if (P.cls === 'bell') {
    if (P.idleT > (Save.up('bell3') ? 5 : 2.5)) P.res = Math.max(0, P.res - 2 * dt);
  } else if (P.cls === 'lamp') { let n = 0; for (const e of foes) if (!e.dead && e.burn > 0 && n < 8) n++; P.res = Math.min(100, P.res + (9 + 1.3 * n) * P.st.res * (Save.up('lamp3') ? 1.3 : 1) * dt); }
}
const orbitAt = i => { const a = gameT * 3.4 + i / P.orbitN * TAU, r = 92 * P.st.area; return { x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r }; };
Object.assign(SOUNDS, {
  ding: (s, p) => { s.tone(1180 * p, 1170, 0.25, 'sine', 0.07); s.tone(2950 * p, 2900, 0.12, 'sine', 0.025); },
  gong: (s, p) => { for (const [f, g] of [[196, 0.2], [392, 0.1], [523, 0.08], [1060, 0.05]]) s.tone(f * p, f * p * 0.99, 0.9, 'sine', g); s.noise(0.05, 3000, 700, 0.1); },
  tick: s => { s.tone(880, 860, 0.05, 'triangle', 0.045); },
  hum: s => { s.tone(196, 196, 2.6, 'triangle', 0.09); s.tone(294, 295, 2.6, 'sine', 0.07); },
  light: (s, p) => { s.noise(0.22, 900 * p, 3600, 0.12, 'bandpass', 1.5); s.tone(320 * p, 640, 0.16, 'sine', 0.06); },
  scratch: (s, p) => { s.noise(0.09, 3800 * p, 6200, 0.1, 'bandpass', 3); s.noise(0.07, 5200, 3000, 0.07, 'bandpass', 3, 0.06); }
});
