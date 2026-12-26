/* =====================================================================
   5c. COMBOS AND CARVED NAMES: what they do. Words are in 02f_fusions.js.
   ===================================================================== */
/** Is this combo working right now? True while both of its skills are worn. */
const cb = id => !!P.cb[id];
const wornCombos = eq => Object.values(COMBOS).filter(c => c.of.every(id => eq.includes(id)));
/** Run something as if a given worn skill had caused it, so its rank, gems and mastery count. */
function asSkill(id, fn) { const keep = srcAb; srcAb = slotOf(id); fn(); srcAb = keep; }
/** Name a combo over the hero's head as it goes off, but not every time. */
function shout(id) { riftCombo(id); const T = P.shoutT || (P.shoutT = {}); if (T[id] > gameT) return; T[id] = gameT + 6; num(P.x, P.y - 26, COMBOS[id].n, '#ffe9a8', 16); }
const offCd = (key, t) => { const C = P.icd || (P.icd = {}); if (C[key] > gameT) return false; C[key] = gameT + t; return true; };
/** A patch of burning ground that does not mix with flasks. */
const embers = (x, y, r, t) => { if (!solidAt(x, y)) zones.push({ type: 'puddle', el: 'fire', ab: srcAb, x, y, r, t, age: 0, seed: rand(99), tick: 0.1 }); };
/** Something small that seeks a foe. */
function seeker(x, y, dmg, o) { const a = rand(TAU); shots.push(Object.assign({ mine: true, ab: srcAb, x, y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, a, r: 9, life: 2.6, hit: new Set(), dmg, col: '#ffe2a0', kind: 'moth', pierce: 0, seek: 6 }, o)); }
const clayBorn = (x, y) => pets.push({ x, y, r: 13, t: 6, a: rand(TAU), wob: rand(9), vx: 0, vy: 0, ab: slotOf('raise') });
/** An explosion with everything that goes with one. */
function pop(x, y, r, dmg, col, o) { ringFx(x, y, r, col, 0.35, 8); flash(x, y, r * 1.7, col, 0.3); burst(x, y, col, 20, 360, 4); Snd.play('boom', 0.06); shake(4); return blast(x, y, r, dmg, Object.assign({ col, proc: true }, o)); }
/** Hold a foe and drink from it. */
function leechOn(e, n, dmg, share) { stunFoe(e, 1.2); e.root = gameT + 3; for (let i = 0; i < n; i++) after(i * 0.32, () => { if (e.dead || P.dead) return; hitFoe(e, dmg, { proc: true, col: '#a8f04a' }); heal(P.st.maxHp * share, true); bolt(P.x, P.y - 12, e.x, e.y - 6, '#a8f04a'); }); }

/* ---------- Right after a skill is cast. srcAb is its slot. ---------- */
const FUSE_CAST = {
  rewind() {
    const s = P.snap; if (!s || s.t !== gameT) return; // the first press only leaves a mark
    if (cb('drag')) { shout('drag'); asSkill('anchor', () => near(s.x, s.y, 190).forEach((e, i) => { if (!e.boss && !e.heavy) { const a = i * 2.4; bolt(e.x, e.y - 8, P.x, P.y - 8, '#ffb06b'); const q = { x: P.x, y: P.y }; moveBody(q, Math.cos(a) * 56, Math.sin(a) * 56, 16); e.x = q.x; e.y = q.y; e.pull = null; stunFoe(e, 1.2); } hitFoe(e, 22, { col: '#ffb06b' }); })); }
    if (cb('dacapo')) { shout('dacapo'); asSkill('cresc', () => { for (const o of [{ x: s.x, y: s.y }, { x: P.x, y: P.y }]) for (let i = 0; i < 4; i++) after(i * 0.1, () => { const r = (95 + i * 26) * AR(); ringFx(o.x, o.y, r, '#ffe07a', 0.4, 8); Snd.play('gong', 0.04); blast(o.x, o.y, r, 15, { col: '#ffe07a', kb: 60 }); }); }); }
  },
  clock() {
    const r = P.clockR, c = P.clockAt;
    if (cb('winter')) { shout('winter'); asSkill('frost', () => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; puddle('frost', c.x + Math.cos(a) * r * 0.6, c.y + Math.sin(a) * r * 0.6, 74 * AR()); } near(c.x, c.y, r).slice(0, 9).forEach(e => after(1.35, () => { if (e.dead) return; Snd.play('shatter', 0.05); burst(e.x, e.y, '#c9f6ff', 16, 320, 4); ringFx(e.x, e.y, 70, '#c9f6ff', 0.3, 6); hitFoe(e, 34, { col: '#c9f6ff' }); })); }); }
    if (cb('hour')) for (const z of zones) if (z.type === 'sand' && z.t > 0.05) { shout('hour'); z.hour = 2 + z.t * 0.8; z.t = 0.01; }
  },
  lance(A, aim) {
    const len = rayDist(P.x, P.y, aim, 640), x2 = P.x + Math.cos(aim) * len, y2 = P.y + Math.sin(aim) * len;
    if (cb('lighthouse')) for (const z of mine('lamp')) if (segDist(z.x, z.y, P.x, P.y, x2, y2) < 52) {
      shout('lighthouse'); z.rung = 0.35; const got = near(z.x, z.y, 420).filter(e => canSee(e, z)).sort((a, b) => dist(a, z) - dist(b, z)).slice(0, 2);
      for (const e of got) { const a = angTo(z, e), d = rayDist(z.x, z.y, a, 430), x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d; beams.push({ fx: true, x: z.x, y: z.y, x2: x, y2: y, w: 15, col: '#a6ffd8', t: 0.32, m: 0.32 }); lineHit(z.x, z.y, x, y, 17 * AR(), 26, { proj: true, col: '#a6ffd8', fn: lit(2) }); }
    }
    if (cb('pressed')) { const n = foes.filter(e => awake(e) && segDist(e.x, e.y, P.x, P.y, x2, y2) < 20 * AR() + e.r); if (n.length) shout('pressed'); n.forEach(e => write(e, 2)); }
  },
  strike(A, aim) {
    if (!cb('counter')) return; const x = P.x, y = P.y, d = rayDist(x, y, aim, strikeShape().len), x2 = x + Math.cos(aim) * d, y2 = y + Math.sin(aim) * d;
    after(0.42, () => { shout('counter'); for (let i = 0; i < 7; i++) ghosts.push({ x: lerp(x, x2, i / 6), y: lerp(y, y2, i / 6), t: 0.16 + i * 0.04, m: 0.45, face: aim, col: '#b9a5ff' }); beams.push({ fx: true, x, y, x2, y2, w: 13, col: '#b9a5ff', t: 0.3, m: 0.3 }); Snd.play('lance', 0.05); lineHit(x, y, x2, y2, 40, 26, { col: '#b9a5ff', kb: 60, fn: e => write(e, 2) }); });
  },
  stand() {
    if (cb('watch')) { shout('watch'); asSkill('lamp', () => { for (let i = 0; i < 3; i++) { const a = P.aim + Math.PI / 3 + i * TAU / 3, d = Math.max(20, Math.min(135, rayDist(P.x, P.y, a, 150) - 16)); plantZone({ type: 'lamp', x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: 15, t: 12 }, lampMax()); } }); Snd.play('light'); }
    if (cb('contract')) { shout('contract'); asSkill('print', () => zones.push({ type: 'page', ab: srcAb, x: P.x, y: P.y, r: 135 * AR(), t: 6, age: 0, tick: 0.3, k: 1, seed: rand(99), bind: 1 })); Snd.play('scratch'); }
  },
  crash(A, aim) {
    if (!cb('lantern')) return; shout('lantern');
    asSkill('snuff', () => {
      const fly = (x, y, d) => { const a = aim, q = Math.max(20, rayDist(x, y, a, d) - 18), X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; beams.push({ fx: true, x, y, x2: X, y2: Y, w: 7, col: '#5fe8b0', t: 0.3, m: 0.3 }); return { X, Y }; };
      const land = (q, k) => after(0.28, () => { pop(q.X, q.Y, 122 * AR(), 30 * k, '#5fe8b0', { proc: false, kb: 160, fn: lit(3) }); });
      const own = fly(P.x, P.y, 270); land(own, 1); after(0.29, () => plantZone({ type: 'lamp', x: own.X, y: own.Y, r: 15, t: 12 }, lampMax()));
      for (const z of mine('lamp')) if (dist(z, P) < 235 * AR() && Math.abs(angDiff(aim, angTo(P, z))) < 0.95) { z.t = 0; land(fly(z.x, z.y, 240), 1.15); }
    });
  },
  redink() { if (cb('paid')) { shout('paid'); if (!(P.bulwark > 0)) { P.absorbed = 0; P.bulAb = slotOf('bulwark'); } P.bulwark = Math.max(P.bulwark, 1.6); Snd.play('ward'); } },
  blot() {
    if (!cb('blackroot')) return; const z = zones.filter(q => q.type === 'blot').pop(); if (!z) return; const got = near(z.x, z.y, z.r).slice(0, 5); if (got.length) shout('blackroot'); asSkill('vine', () => got.forEach(e => leechOn(e, 4, 8, 0.006)));
  },
  hush() { if (cb('pause')) { P.pause = gameT + 5; shout('pause'); } },
  wick() {
    if (cb('road')) { const s = P.snap, to = P.dash ? { x: P.x + P.dash.vx * 0.12, y: P.y + P.dash.vy * 0.12 } : P, n = clamp(Math.round(dist(s, to) / 44), 2, 14); shout('road'); asSkill('fire', () => { for (let i = 0; i <= n; i++) embers(lerp(s.x, to.x, i / n), lerp(s.y, to.y, i / n), 42 * AR(), 4); }); }
    if (cb('nightwalk') && P.night > 0) { shout('nightwalk'); P.cd[srcAb] = P.cdm[srcAb] = 0.6; }
  }
};
/** Called once for every cast that went through. */
function fuseCast(id, i, aim) { srcAb = i; const f = FUSE_CAST[id]; if (f) f(ABIL[id], aim); nameCast(i, aim); }

/* ---------- When a worn skill strikes a foe ---------- */
function fuseHit(e, d) {
  if (srcAb < 1) return; const id = P.kit[srcAb];
  if (id === 'anchor') { if (cb('shut')) e.hook = gameT + 3; if (cb('eye')) { shout('eye'); pin(e, 2, true); } }
  else if (id === 'crash') { if (e.hook > gameT) { e.hook = 0; shout('shut'); pop(e.x, e.y, 98 * AR(), 36, '#ffb06b', { kb: 160 }); } }
  else if (id === 'spin') { if (cb('wheel')) e.burn = Math.max(e.burn, 2.5); }
  else if (id === 'peal') { if (cb('brittle') && (e.chill > 0 || e.freeze > 0)) { shout('brittle'); e.chill = e.freeze = 0; Snd.play('shatter', 0.05); burst(e.x, e.y, '#c9f6ff', 18, 380, 4); ringFx(e.x, e.y, 84, '#c9f6ff', 0.3, 6); blast(e.x, e.y, 84 * AR(), 24, { proc: true, col: '#c9f6ff' }); } }
  else if (id === 'round') { if (cb('dance') && offCd('dance', 0.22)) { shout('dance'); asSkill('moths', () => seeker(e.x, e.y, 15, { on: lit(2), hit: new Set([e]) })); } }
  else if (id === 'hush') { if (cb('rites')) { shout('rites'); write(e, 3); } }
  else if (id === 'snuff') { if (cb('burnt')) { if (e.let > 0 && !(e.burntT > gameT)) { e.burntT = gameT + 0.3; shout('burnt'); const x = e.x, y = e.y; after(0.12, () => pop(x, y, 78 * AR(), 20, '#c9adff')); } write(e, 2); } }
}
/** After letters are cashed from a foe. */
function fuseCash(e, n) {
  if (cb('pen')) { shout('pen'); poison(e, n * 3); if (offCd('pen', 0.15)) asSkill('final', () => puddle('acid', e.x, e.y, 52)); }
  if (n >= 5 && cb('redline') && P.red > 0 && srcAb === slotOf('strike')) { const s = srcAb; shout('redline'); after(0.2, () => { P.cd[s] = 0; }); }
}
/** After a blow lands on the hero. */
function fuseHurt(d, src, dot) {
  P.nakedT = 0; if (dot) return; breakPlate();
  if (P.bulwark > 0 && cb('alarm') && offCd('alarm', 0.4)) {
    shout('alarm'); const a = src && src.x !== undefined ? angTo(P, src) : P.aim, r = 240 * P.st.area; Snd.play('gong'); shake(5);
    asSkill('peal', () => { for (let i = 0; i < 3; i++) after(i * 0.05, () => zones.push({ type: 'arc', x: P.x, y: P.y, r, a, half: 0.75, t: 0.3, m: 0.3, age: 0 })); for (const e of near(P.x, P.y, r)) if (Math.abs(angDiff(a, angTo(P, e))) < 0.85) hitFoe(e, 27, { col: '#ffe07a', kb: 200, ang: angTo(P, e) }); for (const z of bells()) if (dist(z, P) < r + 40) ringBell(z, 20, 140); });
  }
  if (doorUp() && offCd('door', 1)) { const a = src && src.x !== undefined ? angTo(P, src) : P.aim; P.doorHit = 0.25; Snd.play('clank'); Snd.play('slam', 0.05); spray(P.x + Math.cos(a) * 30, P.y + Math.sin(a) * 30, a, 0.8, '#9fc4e8', 18, 420, 4); for (const e of near(P.x, P.y, 170)) if (Math.abs(angDiff(a, angTo(P, e))) < 1) hitFoe(e, 34 * nameK('halloran'), { proc: true, kb: 380, col: '#9fc4e8', ang: angTo(P, e) }); }
}
/** Extra harm in the Bulwark burst for health that is missing. */
const fuseDebt = () => cb('paid') ? 85 * (1 - clamp(P.hp / P.st.maxHp, 0, 1)) : 0;
/** After a well has collapsed. */
function fuseWell(z) {
  const R = z.r * 0.62;
  if (cb('gather')) for (const e of near(z.x, z.y, R)) { shout('gather'); pin(e, 1, true); }
  if (cb('horizon') && zones.some(q => q.type === 'stasis' && q.t > 0 && dist(q, z) < q.r + R)) { shout('horizon'); for (const i of [1, 2]) after(i * 0.36, () => { for (const e of near(z.x, z.y, z.r)) if (!e.boss && !e.heavy) { const a = angTo(z, e); e.pull = { t: 0.16, x: z.x + Math.cos(a) * 26, y: z.y + Math.sin(a) * 26 }; } ringFx(z.x, z.y, R * (1 + i * 0.12), '#8beaff', 0.35, 10); flash(z.x, z.y, 260, '#6fe0ff', 0.25); Snd.play('boom'); shake(8); blast(z.x, z.y, R * (1 + i * 0.12), 26 * z.k, { col: '#8beaff' }); }); }
  if (cb('sinkhole')) asSkill('spore', () => { for (const e of near(z.x, z.y, R)) { const n = e.poison; if (n < 1) continue; shout('sinkhole'); e.poison = 0; burst(e.x, e.y, '#a8f04a', 18, 340, 4); hitFoe(e, 2.4 * n, { proc: true, dot: true, col: '#c4ff5e' }); } zones.push({ type: 'spore', ab: srcAb, x: z.x, y: z.y, vx: 0, vy: 0, r: 92 * AR(), t: 4, age: 0, tick: 0.2, drip: 0.4, seed: rand(99) }); });
}

/* ---------- Once per step ---------- */
function tickFuse(dt) {
  // Ice and fire: flames caught in a slow field
  for (const s of shots) if (s.drawn) for (const z of zones) {
    if (z.type === 'stasis' && !z.inferno && cb('inferno') && dist(s, z) < z.r) { z.inferno = 1; z.itick = 0; z.t += 1.5; z.m = z.t; shout('inferno'); Snd.play('light'); Snd.play('boom'); flash(z.x, z.y, z.r * 2, '#a6ffd8', 0.4); }
    if (z.type === 'blot' && !z.lit && cb('ink') && dist(s, z) < z.r) { z.lit = 1; z.t = 0.15; shout('ink'); asSkill('blot', () => pop(z.x, z.y, z.r * 1.1, 44, '#a6ffd8', { proc: false, kb: 160, fn: e => { e.burn = Math.max(e.burn, 3); write(e, 1); } })); }
  }
  for (const z of zones) {
    if (z.inferno) {
      srcAb = slotOf('drawn'); if ((z.itick -= dt) <= 0) { z.itick = 0.3; for (const e of near(z.x, z.y, z.r)) { e.burn = Math.max(e.burn, 1); hitFoe(e, 11, { dot: true, proc: true, col: '#a6ffd8' }); } }
      if (z.t <= dt) { z.inferno = 0; pop(z.x, z.y, z.r, 42, '#a6ffd8', { proc: false, fn: e => { freezeFoe(e, 0.8); } }); Snd.play('shatter'); }
    }
    if (z.type === 'spore' && cb('nursery') && (z.hatch = (z.hatch === undefined ? 0.4 : z.hatch) - dt) <= 0) { z.hatch = 0.55; shout('nursery'); srcAb = slotOf('moths'); seeker(z.x, z.y, 15, { on: lit(2) }); }
  }
  if (P.spin > 0) {
    if (cb('wheel') && offCd('wheel', 0.14)) { shout('wheel'); srcAb = slotOf('fire'); const a = gameT * 9, r = 118 * P.st.area; embers(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 38 * AR(), 3); }
    if (cb('carillon') && offCd('carillon', P.orbit > 0 ? 0.15 : 0.3)) { shout('carillon'); srcAb = slotOf('round'); seeker(P.x, P.y, 15, { col: '#ffe07a', kind: 'shard', r: 10 }); Snd.play('ding', 0.08); }
  }
  // Bells answer the second self between beats
  if (cb('canon')) { const half = P.beat > beatLen() / 2; if (half && !P.halfB && P.split > 0 && bells().length) { shout('canon'); for (const z of bells()) ringBell(z, 13, 116); } P.halfB = half; }
  if (cb('vespers') && P.night > 0 && !mine('lamp').length) { shout('vespers'); srcAb = slotOf('plant'); weave(dt); }
  if (cb('clay') && P.bitter > 0 && inFight() && offCd('clay', 1)) clayBorn(P.x + rand(-40, 40), P.y + rand(-40, 40));
  srcAb = -1; tickTwists(dt); tickNames(dt);
}
/** Kills, from anything. */
function fuseKill(e) { if (cb('clay') && P.bitter > 0 && !e.boss && pets.length < 9) { shout('clay'); clayBorn(e.x, e.y); } nameKill(e); }

/* =====================================================================
   Carved names
   ===================================================================== */
/** Names taken so far, by how many times. Shared by every hero in the file. */
function nameBook() {
  const d = Save.d; if (d.names) return d.names; const b = d.names = {}, give = i => { const k = Object.keys(NAMES).find(q => NAMES[q].boss === i); if (k) b[k] = 1; };
  // Files from before names: keepers already laid to rest gave theirs up
  for (const c in d.ch) { const q = d.ch[c].camp; if (q) AREAS.forEach((A, i) => { if (q.done || i < q.a) give(A.boss); }); } for (const m in d.atlas) if (MAPS[m]) give(MAPS[m].boss);
  if (d.mapsOpen) for (const k in NAMES) if (NAMES[k].el) b[k] = 1; return b; // anyone this far has put down plenty of elites
}
const namesHeld = () => Object.keys(NAMES).filter(k => nameBook()[k] > 0);
const nameDepth = k => DEPTH_AT.filter(n => (nameBook()[k] || 0) >= n).length;
/** Take a name from someone who has just fallen. */
function takeName(k, x, y) {
  const b = nameBook(), was = nameDepth(k), N = NAMES[k]; b[k] = (b[k] || 0) + 1 + nameTwice(); const now = nameDepth(k); if (now === was) return;
  after(0.3, () => { Snd.play('scratch'); Snd.play('mythic', 0.2); flash(x, y, 240, N.col, 0.4); burst(x, y, N.col, 34, 240, 3.5, 1, -120); toast(was ? `${N.n} cuts deeper: cut ${now} of ${DEPTH_AT.length}` : `You take a name: ${N.n}`, N.col, 3.4); });
  teach('name'); if (P && P.nm) computeStats();
}
function dropNames(e) {
  if (e.minion || e.bare) return; if (e.boss) { const k = nameFrom(e); if (k) takeName(k, e.x, e.y); return; }
  if (!e.elite) return; const first = !Object.keys(nameBook()).some(k => NAMES[k] && NAMES[k].el), k = pick(e.born || e.elite); if (NAMES[k] && (first || chance(epiOn('corin') ? epiNum('corin', 'corin') : 0.18))) takeName(k, e.x, e.y);
}
/** The names on a hero's weapon and how deep they are. They follow the hand that cut them, so a new weapon keeps them. In a map they are the ones it was opened with. */
function carved(cls = Save.d.cls) {
  if (run && run.hand && run.cls === cls) return run.hand; const h = hero(cls), c = h.carve || {}, b = nameBook(), on = !!h.gear.weapon, g = on && b[c.g] && !wearsUlt(h, 'own') ? c.g : null, l = on && b[c.l] ? c.l : null; return { g, l, gd: g ? Math.min(DEPTH_AT.length, nameDepth(g) + (boundOn(h, 'great') ? 1 : 0)) : 1, ld: l ? nameDepth(l) : 1, x: overNames(h, g, l) };
}
const namesFixed = () => !!onWay();
function carve(k) { const h = hero(), side = NAMES[k].el ? 'l' : 'g'; if (namesFixed() || !h.gear.weapon || !nameBook()[k]) return false; h.carve = h.carve || {}; h.carve[side] = h.carve[side] === k ? null : k; if (run && P) P.wisps = P.nward = P.plates = P.inkN = 0; return true; }

const has = k => nameShare(k) > 0;
/** How much of its strength a name has on this hero: all of it on the weapon or from the Drunk Cup, less when Over-Carved, none if it is not there. */
const nameShare = k => carveUp(k) * nameOn(k), nameOn = k => P.nm.g === k || P.nm.l === k || cupHas(k) ? 1 : P.nm.x && P.nm.x[k] ? word('osmer') ? 1 : OVER.share : 0;
/** How deep a name is cut. One from the Drunk Cup is as deep as they go. */
const nameD = k => cupHas(k) ? CUP_DEPTH : P.nm.g === k ? P.nm.gd : P.nm.l === k ? P.nm.ld : P.nm.x && P.nm.x[k] || 1;
/** Force of a name on this hero. */
const nameK = k => nameForce(nameD(k)) * nameShare(k);
const doorUp = () => has('halloran') && P.moveT < -0.35 && !P.dash && !P.zip;
/** A shot the door turns back: only from the front. */
const doorTurns = s => doorUp() && Math.abs(angDiff(P.aim, Math.atan2(s.y - P.y, s.x - P.x))) < 1;
const nameSpeed = () => P.quick > 0 && has('hasted') ? 1 + nameHaste(nameD('hasted')) * nameShare('hasted') : 1;
const nameMult = e => nameReach(e) * nameRung(e) * (P.listed === e && has('quill') ? 1 + nameList(nameD('quill')) * nameShare('quill') : 1);
const nameTough = () => platesTake() * (doorUp() ? 1 - nameDoor(nameD('halloran')) * nameShare('halloran') : 1);
/** What the ward takes from a blow. Returns what is left. */
function wardTakes(d) { if (!(P.nward > 0)) return d; const a = Math.min(P.nward, d); P.nward -= a; if (P.nward <= 0) { ringFx(P.x, P.y, 60, '#7fc6ff'); Snd.play('shatter'); } return d - a; }
/** A killing blow, once in each place. */
function nameDeath() {
  if (!has('buried') || run.unburied) return false; run.unburied = 1; P.hp = P.st.maxHp * nameHeal(nameD('buried')) * nameShare('buried'); P.inv = 2.2; P.dash = P.zip = null; toast('Buried, again', NAMES.buried.col, 2.6); Snd.play('seal'); burst(P.x, P.y, '#6a5a44', 60, 300, 5, 1, 300); shots = shots.filter(s => s.mine);
  after(0.7, () => { Snd.play('slam'); pop(P.x, P.y, 235, 70 * nameK('buried'), '#a9b6a0', { kb: 460, fn: e => { stunFoe(e, 1); } }); burst(P.x, P.y, '#6a5a44', 50, 420, 5, 0.8, 300); }); return true;
}
/** With Osmer worn, a skill does what the names do on an attack and on a dash as well. */
function nameCast(i, aim) {
  if (i === 0) twistBasic(aim);
  srcAb = -1; if (isWorn(i)) inkSpit(); const all = isWorn(i) && word('osmer');
  if (i === 4 || all) {
    if (has('edrin')) P.edge = gameT + 2.5; if (has('hale')) rainTrail(P.castAt || P, all ? aim : null);
    if (has('clerks')) { const s = P.castAt || P, cut = new Set(), a0 = aim + 0.52; Snd.play('scratch'); Snd.play('lance', 0.05); for (let j = 0; j < 6; j++) { const a = a0 + j * TAU / 6, d = rayDist(s.x, s.y, a, 250), x2 = s.x + Math.cos(a) * d, y2 = s.y + Math.sin(a) * d; beams.push({ fx: true, x: s.x, y: s.y, x2, y2, w: 9, col: '#b18cff', t: 0.3, m: 0.3 }); for (const e of foes) if (awake(e) && segDist(e.x, e.y, s.x, s.y, x2, y2) < 17 + e.r) cut.add(e); } for (const e of cut) hitFoe(e, 27 * nameK('clerks'), { proc: true, col: '#c9adff', ang: angTo(s, e) }); }
  }
  if (i === 0 || all) {
    if (has('marrec') && (P.gateN = (P.gateN || 0) + 1) >= 6) { P.gateN = 0; const d = Math.max(0, Math.min(95, rayDist(P.x, P.y, aim, 110) - 14)), x = P.x + Math.cos(aim) * d, y = P.y + Math.sin(aim) * d; zones.push({ type: 'gate', x, y, r: 60, a: aim, t: 0.7, m: 0.7, age: 0 }); after(0.14, () => { Snd.play('slam'); Snd.play('clank'); shake(8); burst(x, y, '#d9cdb8', 26, 340, 4, 0.5, 300); ringFx(x, y, 125, '#d9cdb8', 0.3, 8); blast(x, y, 122, 34 * nameK('marrec'), { proc: true, kb: 180, col: '#d9cdb8', fn: e => { stunFoe(e, 0.6); } }); }); }
    if (has('edrin') && P.edge > gameT) { P.edge = 0; const d = rayDist(P.x, P.y, aim, 330), x2 = P.x + Math.cos(aim) * d, y2 = P.y + Math.sin(aim) * d; Snd.play('swing'); Snd.play('lance', 0.05); beams.push({ fx: true, x: P.x, y: P.y, x2, y2, w: 24, col: '#ffe0a8', t: 0.3, m: 0.3 }); for (let j = 1; j < 7; j++) ghosts.push({ x: lerp(P.x, x2, j / 6), y: lerp(P.y, y2, j / 6), t: 0.12 + j * 0.04, m: 0.4, face: aim, col: '#ffe0a8' }); lineHit(P.x, P.y, x2, y2, 34, 48 * nameK('edrin'), { proc: true, kb: 200, col: '#ffe0a8' }); shake(5); }
  }
  if (isWorn(i) && has('ysolde') && P.wisps > 0 && foes.some(e => awake(e) && !e.calm && dist(e, P) < 520)) { for (let j = 0; j < P.wisps; j++) { const q = wispAt(j); seeker(q.x, q.y, 24 * nameK('ysolde'), { on: lit(2), col: '#ffcf8a' }); } P.wisps = 0; Snd.play('light'); }
}
const wispAt = j => { const a = gameT * 2.2 + j * TAU / Math.max(1, P.wisps); return { x: P.x + Math.cos(a) * 46, y: P.y + Math.sin(a) * 46 }; };
/** After any real hit by the hero. */
function nameHit(e, d, crit) {
  if (P.tollT) P.tollD += d;
  if (has('vampiric')) heal(Math.min(d * nameSip(nameD('vampiric')) * nameShare('vampiric'), P.st.maxHp * 0.015), true);
  if (crit && has('brannoc') && offCd('slag', 1.4)) { const x = e.x, y = e.y, k = nameK('brannoc'), keep = srcAb; srcAb = -1; zones.push({ type: 'slag', x, y, r: 84, t: 0.45, m: 0.45, age: 0 }); after(0.45, () => { pop(x, y, 88, 40 * k, '#ff8a4a', { kb: 120, fn: lit(2) }); embers(x, y, 46, 2.5); }); srcAb = keep; }
}
function nameKill(e) {
  const keep = srcAb; srcAb = -1; const k = nameK('graft');
  if (has('graft') && !e.boss && chance(0.3) && zones.filter(z => z.type === 'root').length < 4) { Snd.play('raise', 0.2); zones.push({ type: 'root', x: e.x, y: e.y, r: 18, t: 6, age: 0, tick: 0.5, k, seed: rand(99) }); }
  if (has('ysolde')) P.wisps = Math.min(6, (P.wisps || 0) + (e.elite || e.boss ? 3 : 1));
  if (P.listed === e) { P.listed = null; if (has('quill')) { for (let i = 1; i < P.cd.length; i++) P.cd[i] = Math.max(0, P.cd[i] - 1.5 * nameShare('quill')); num(P.x, P.y, 'struck off', '#c9adff', 14); Snd.play('scratch'); } }
  if (has('hasted')) P.quick = 3;
  if (has('splitting') && !e.boss && chance(0.4)) for (let i = 0; i < 3; i++) seeker(e.x, e.y, 13 * nameK('splitting'), { col: '#8dff9a', kind: 'shard', r: 8, life: 1.6 });
  srcAb = keep;
}
function tickNames(dt) {
  srcAb = -1; if (P.quick > 0) P.quick -= dt; if (P.doorHit > 0) P.doorHit -= dt; P.nakedT = (P.nakedT || 0) + dt; const fight = foes.some(e => awake(e) && !e.calm && dist(e, P) < 460), k = nameK('osmer');
  if (has('osmer') && fight) { P.kingT = ((P.kingT || 0) + dt) % 9; if (P.kingT < 4) { if (offCd('king', 0.2)) { const cut = new Set(); for (const [x2, y2] of kingBeams()) for (const e of foes) if (awake(e) && segDist(e.x, e.y, P.x, P.y, x2, y2) < 13 + e.r) cut.add(e); for (const e of cut) hitFoe(e, 12 * k, { proc: true, col: '#ffe0a0', ang: angTo(P, e) }); } Snd.play('laser', 0.6); } } else if (P.kingT < 4) P.kingT = 0;
  if (has('quill')) { if (offCd('list', 0.6)) { const c = foes.filter(e => awake(e) && !e.calm && dist(e, P) < 520).sort((a, b) => b.hp - a.hp)[0] || null; if (!P.listed || P.listed.dead || dist(P.listed, P) > 700) P.listed = c; } } else P.listed = null;
  if (has('molten') && P.dash && offCd('molten', 0.04)) embers(P.x, P.y, 34, 2 + 0.4 * nameD('molten') * nameShare('molten'));
  if (has('shielding')) { if (P.nakedT > 6 && !(P.nward > 0)) { P.nward = P.st.maxHp * nameWard(nameD('shielding')) * nameShare('shielding'); P.nakedT = 0; ringFx(P.x, P.y, 54, '#7fc6ff'); Snd.play('ward'); } } else if (!(P.sapT > gameT) && !word('hale')) P.nward = 0;
  lordNames(fight); growPlates(dt);
  if (has('mortar') && fight && offCd('mortar', 4)) { const got = shuffle(foes.filter(e => awake(e) && !e.calm && dist(e, P) < 430)).slice(0, 3); for (let i = 0; got.length && i < 3; i++) { const e = got[i % got.length], x = e.x + (i < got.length ? 0 : rand(-40, 40)), y = e.y + (i < got.length ? 0 : rand(-40, 40)); after(i * 0.16, () => { zones.push({ type: 'slag', x, y, r: 58, t: 0.4, m: 0.4, age: 0, col: '#d58bff' }); after(0.4, () => pop(x, y, 66, 27 * nameK('mortar'), '#d58bff')); }); } }
}
/** Ends of the king's two beams. */
const kingBeams = () => [0, Math.PI].map(o => { const a = gameT * 1.7 + o, d = rayDist(P.x, P.y, a, 290); return [P.x + Math.cos(a) * d, P.y + Math.sin(a) * d]; });
Object.assign(ZONE, {
  root(z, dt) { if ((z.tick -= dt) > 0) return; z.tick = 0.55; const n = nearFoe(z.x, z.y, 430); if (!n) return; const a = angTo(z, n); srcAb = -1; shots.push({ mine: true, x: z.x, y: z.y - 8, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, a, r: 8, life: 1.1, hit: new Set(), dmg: 11 * z.k, col: '#c8d06a', kind: 'shard', pierce: 0, kb: 30, on: e => { e.poison = Math.min(25, e.poison + 1); e.poisonT = 4; } }); Snd.play('eshot', 0.2); }
});
