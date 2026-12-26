/* =====================================================================
   5. PLAYER: movement and the three class kits
   ===================================================================== */
function newPlayer(cls) {
  srcAb = -1; P = { cls, ks: {}, gemx: [{}, {}, {}, {}], work: null, moveT: 0, x: 0, y: 0, vx: 0, vy: 0, aim: 0, ax: 0, ay: 0, gear: hero(cls).gear, uniq: {}, cd: [0, 0, 0, 0, 0, 0, 0], cdm: [1, 1, 1, 1, 1, 1, 1], res: 0, hp: 1, inv: 0, hitInv: 0, flash: 0, wardT: 0, hitCount: 0, frenzy: 0, frenzyT: 0, over: 0, overKills: 0, combo: 0, comboT: 0, bulwark: 0, absorbed: 0, anchor: null, dash: null, zip: null, walk: 0, idleT: 0, castT: 0, potions: 3, maxPotions: 3, swing: null, slow: 0, stormT: 0, crowd: 0, drain: 0, kit: [], rank: [], k: 1, beat: 0, beatN: 0, split: 0, spin: 0, stand: 0, bitter: 0, orbit: 0, night: 0, carbon: 0, red: 0, boost: [1, 1, 1, 1, 1, 1, 1], close: 0, cb: {}, tw: {}, nm: { g: null, l: null, gd: 0, ld: 0 }, castN: [0, 0, 0, 0, 0, 0, 0], castT0: [0, 0, 0, 0, 0, 0, 0], onB: [0, 0, 0, 0, 0, 0, 0], oath: null, ties: [], tethers: 0, lastPin: null, left: null, dodgeCd: 0, keen: 0, keenFrom: 0, keenHit: -1 };
  computeStats(); P.maxPotions = P.potions = flasks(); P.hp = P.st.maxHp; if (cls === 'warden') P.res = P.st.maxCharge;
}
const castRate = () => P.st.aspd * (1 + frenzy()) * (P.over > 0 ? 1.6 : 1) * (P.cls === 'bell' ? 1 + P.res * 0.03 : 1) * nameSpeed() * oathHaste() * impHaste();

/** Slot a skill is worn in right now, or -1. */
const slotOf = id => P.kit.indexOf(id);
function setCd(i, base) {
  if (P.loose > gameT && isWorn(i)) { P.cd[i] = P.cdm[i] = 0.3; return; }
  if (i > 0 && i < 4 && ul('clapper')) return clapCd(i);
  const c = (i === 0 ? base * (holds('hammer') ? BASE.hammer.slow : 1) / castRate() : base * P.st.cdr * (i === 4 ? 1 + 0.2 * bn('quake') : 1) * (P.over > 0 && P.kit[i] !== 'rewind' ? 0.5 : 1) * (isWorn(i) ? 1 - RANK_CD * (P.rank[i] - 1) : 1)) / (i < 4 ? strideRate() : 1);
  const h = gem('haste', i); P.cd[i] = P.cdm[i] = i && uq('mirror') && chance(0.12) ? 0.15 : c / (1 + h / 100); if (i === 4) spareDash();
}
/** Try to fire the ability in slot i. Every class routes through here. P.k is what this one cast is worth. */
function tryAbility(i) {
  const deny = t => { if (!(P.denyT > gameT)) { P.denyT = gameT + 0.8; Snd.play('deny', 0.3); num(P.x, P.y, t, '#ffb06b', 13); } return false; };
  if (i === 4 && ul('pass')) return false; if (P.door) return false; if (ul('order') && isWorn(i)) return orderPick(i);
  if (P.cd[i] > 0 || P.zip || dazed() || (P.dash && (i !== 4 || ul('sword')))) return false; if (cutOff(i)) return deny('locked'); if (mustRun(i)) return deny('run first');
  const face = i === 0 || i === 4 ? maskOn() : null; if (face) return maskCast(i, face);
  const id = P.kit[i]; if (!id) return deny(skillPoints(hero(P.cls)) > 0 ? 'learn a skill' : 'no skill here');
  const A = ABIL[id], cost = costOf(id);
  if (cost && P.res < cost) return deny(P.cls === 'warden' ? 'no charge' : 'not enough ' + CLASSES[P.cls].res.toLowerCase());
  P.res -= cost; P.castT = 0.16; P.idleT = 0; run.casts++; P.k = 1; const sure = readyCast(i); P.boost[i] = /chrono|warden|blight/.test(A.cls) ? P.k : 1;
  const aim = P.aim; P.castAt = { x: P.x, y: P.y }; P.castN[i]++; P.castT0[i] = gameT; srcAb = i; if (i === 2) P.lesser = false; if (i && i < 4 && ul('late') && LATES(id)) { lateCast(id, i, A); if (sure) sure(); srcAb = -1; return true; } const was = P.inv, ok = staffCast(i, () => lampAims(i, id) ? lampCast(id, A) : CAST[id](A)) !== false;
  if (ok) {
    fuseCast(id, i, aim); srcAb = i; castSeen(id, i); if (sure) sure(); if (isWorn(i) && word('marrow')) P.hp = Math.max(1, P.hp - P.st.maxHp * WORD.blood); if (i && ks('blood')) P.hp = Math.max(1, P.hp - P.st.maxHp * 0.03); if (P.oath) { oathCast(id, i, aim); srcAb = i; } if (i === 4) { gainSk('agility', 7); if (ul('sword')) wayPaid(); markDash(); gateLeft(was); shroudDash(); varrowDash(); } if (!i) orderCount(); jewelCast(id, i, aim); srcAb = i;
    const t = gem('twin', i) + sylTwin(i), k = P.k; if (t && chance(t / 100)) after(0.16, () => { if (P.dead || P.zip || P.kit[i] !== id) return; const c = P.cd.slice(), m = P.cdm.slice(); P.k = k; CAST[id](A); P.cd = c; P.cdm = m; });
  }
  srcAb = -1; return ok;
}
function dashDir() { const m = Input.move(); return m.x || m.y ? Math.atan2(m.y, m.x) : P.aim; }
function quake() { if (!bn('quake')) return; const r = 105 * AR(); ringFx(P.x, P.y, r, '#ffe6b0', 0.35, 7); Snd.play('slam', 0.1); shake(4); blast(P.x, P.y, r, 16 * bn('quake'), { kb: 300, col: '#ffe6b0' }); }
/** Fan of projectiles; Splintered Fate turns one into three. */
function volley(x, y, ang, make) { for (const o of fan(0.24)) shots.push(Object.assign({ mine: true, ab: srcAb, tag: echoTag, x, y, r: 6, life: 1.1, hit: new Set(), a: ang + o }, make(ang + o))); }

/* ---------- Chronomancer ---------- */
function addEntropy(v) {
  if (P.cls !== 'chrono') { if (v > 0) gainRes(v / 250); return; } // borrowed: a little of the hero's own resource instead
  if (P.over > 0) return; P.res += v * (v > 0 ? P.st.res : 1); P.idleT = 0;
  if (P.res >= 100) { P.res = 100; P.over = 4 + (Save.up('chrono2') ? 2 : 0); P.overMax = P.over; P.overKills = 0; Snd.play('overdrive'); flash(P.x, P.y, 460, '#6fe0ff', 0.45); ringFx(P.x, P.y, 420, '#6fe0ff', 0.7, 8); shake(8); toast('TEMPORAL OVERDRIVE', '#6fe0ff'); if (oa('sundial.equinox')) echoes.forEach((e, i) => { e.t = Math.min(e.t, 0.02 + i * 0.04); }); }
}
function endOverdrive() {
  P.res = 0;
  if (P.overKills >= 3) { heal(P.st.maxHp * 0.08); toast('Paradox averted', '#6fe0ff'); ringFx(P.x, P.y, 160, '#6fe0ff'); return; }
  Snd.play('backlash'); shake(12); P.slow = 1.6; const d = P.hp * 0.18; P.hp = Math.max(1, P.hp - d); redFlash = 0.8; num(P.x, P.y, 'BACKLASH -' + Math.round(d), '#ff5a6e', 20); burst(P.x, P.y, '#6fe0ff', 40, 380);
}
/** One Chronomancer attack. Echoes replay it with isEcho set. */
function chronoCast(kind, x, y, ang, mul, isEcho) {
  if (kind === 'bolt') { volley(x, y - 8, ang, a => ({ vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, dmg: 10 * mul, col: isEcho ? '#b9a5ff' : '#6fe0ff', kind: 'shard', pierce: 0, r: isEcho ? 6 : 7, kb: 60 })); Snd.play(isEcho ? 'echo' : 'bolt', 0.05); }
  else {
    if (isEcho && tw('lance.home')) { const d = rayDist(x, y, ang, 640) - 12, X = x + Math.cos(ang) * d, Y = y + Math.sin(ang) * d; x = X; y = Y; ang = Math.atan2(P.y - y, P.x - x); }
    const prism = tw('lance.prism'), col = isEcho ? '#b9a5ff' : '#8beaff'; Snd.play('lance', 0.08); shake(isEcho ? 3 : 7);
    const ray = (x, y, a, reach, k, struck) => {
      const len = rayDist(x, y, a, reach), w = 20 * AR() * (prism ? 0.7 : 1), x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      beams.push({ fx: true, x, y, x2, y2, w: w * (k < 0.7 ? 0.6 : 1), col, t: 0.3, m: 0.3 });
      for (const e of foes.slice()) if (!e.dead && !struck.has(e) && segDist(e.x, e.y, x, y, x2, y2) < w + e.r) { struck.add(e); hitFoe(e, 36 * mul * k * (e.slowed ? 2 : 1), { ang: a, kb: 160, col: '#8beaff', proj: true }); }
      for (const p of L.props.slice()) if (segDist(p.x, p.y, x, y, x2, y2) < w + p.r) hitProp(p, 36);
      if (tw('lance.hang') && !isEcho) stripe(x, y, x2, y2, 15, 0.85, '#8beaff');
      if (tw('lance.rebound') && len < reach - 4 && reach > 400) { const bx = x2 - Math.cos(a) * 12, by = y2 - Math.sin(a) * 12, sx = solidAt(bx + Math.sign(Math.cos(a)) * 22, by), sy = solidAt(bx, by + Math.sign(Math.sin(a)) * 22); ray(bx, by, sx && !sy ? Math.PI - a : sy && !sx ? -a : a + Math.PI, 380, k * 0.5, struck); }
    };
    for (const o of fan(0.2)) { const struck = new Set(); for (const q of prism ? [0, -0.24, 0.24] : [0]) ray(x, y, ang + o + q, 640, prism ? 0.85 : 1, struck); }
  }
}
function chronoAttack(kind) {
  const tag = echoTag = oathTag();
  chronoCast(kind, P.x, P.y, P.aim, 1, false);
  if (P.split > 0) for (const s of splitSpots()) chronoCast(kind, s.x, s.y, Math.atan2(P.ay - s.y, P.ax - s.x), tw('split.twins') ? 0.33 : 0.6, false);
  const e = { kind, x: P.x, y: P.y, ang: P.aim, t: 1, m: 1, mul: 0.5, ab: srcAb, tag, who: tag && nearFoe(P.ax, P.ay, 220) }; echoes.push(e);
  if (Save.up('chrono1')) echoes.push(Object.assign({}, e, { t: 2, m: 2, mul: 0.35 }));
  echoTag = null;
}
/** An echo's time has come. */
function fireEcho(e) { srcAb = e.ab; if (e.tag) oathEcho(e); chronoCast(e.kind, e.x, e.y, e.ang, e.mul, true); echoTag = null; srcAb = -1; }
/* ---------- Riftwarden ---------- */
function refund(n) { if (P.cls !== 'warden') { gainRes(n * 0.12); return; } P.res = Math.min(P.st.maxCharge, P.res + n * P.st.res); }
function wardenSwing() {
  P.combo = P.comboT > 0 ? (P.combo + 1) % 3 : 0; P.comboT = 1.1;
  const third = P.combo === 2, r = (third ? 118 : 104) * AR(), half = third ? Math.PI : 1.15, aim = P.aim;
  P.swing = { t: third ? 0.26 : 0.2, m: third ? 0.26 : 0.2, dir: P.combo === 1 ? -1 : 1, r, half, aim, third };
  Snd.play('swing'); P.vx += Math.cos(aim) * 130; P.vy += Math.sin(aim) * 130;
  after(third ? 0.1 : 0.05, () => {
    let n = 0;
    for (const e of foes.slice()) { if (e.dead || dist(e, P) > r + e.r) continue; const a = angTo(P, e); if (Math.abs(angDiff(aim, a)) < half + 0.15 || dist(e, P) < 36) { n++; hitFoe(e, third ? 32 : 19, { ang: a, kb: third ? 300 : 130, col: '#ffb06b' }); } }
    for (const p of L.props.slice()) if (dist(p, P) < r + p.r && Math.abs(angDiff(aim, angTo(P, p))) < half + 0.15) hitProp(p, 20);
    if (third) { Snd.play('slam', 0.05); shake(n ? 8 : 4); ringFx(P.x, P.y, r, '#ff9d4d', 0.3, 7); if (n) { refund(n >= 3 ? 1 : 0.5); stop(0.06); } }
    else if (n) stop(0.03);
  });
}
function throwAnchor() {
  Snd.play('chain');
  const trio = tw('anchor.trio'), hit = trio ? { hit: new Set() } : null;
  for (const o of trio ? [0, -0.26, 0.26] : [0]) volley(P.x, P.y - 6, P.aim + o, a => ({ vx: Math.cos(a) * 1150, vy: Math.sin(a) * 1150, ...hit, dmg: trio ? 7.5 : 17, col: '#ffb06b', kind: 'anchor', pierce: 99, r: 15, life: 0.44, caught: [], tether: true }));
}
function anchorEnd(s, wall, heavy) {
  s.dead = true;
  for (const e of s.caught) if (!e.dead && !e.heavy && !e.boss) { { const far = tw('anchor.over') ? -120 : 52; e.pull = { t: 0.24, x: P.x + Math.cos(s.a) * far + rand(-16, 16), y: P.y + Math.sin(s.a) * far + rand(-16, 16) }; e.stun = Math.max(e.stun, 0.8); } }
  if (s.caught.length && !heavy) { Snd.play('clank'); shake(4); if (s.caught.length >= 3) refund(0.5); return; }
  if ((wall || heavy) && !P.zip && !s.part) { const d = hypot(s.x - P.x, s.y - P.y); if (d > 50) { P.zip = { x: s.x - Math.cos(s.a) * 26, y: s.y - Math.sin(s.a) * 26, t: 0.5, px: 0, py: 0 }; Snd.play('clank'); } }
}
function zipLand() {
  srcAb = slotOf('anchor'); P.zip = null; P.inv = Math.max(P.inv, 0.15); const r = 110 * AR(); ringFx(P.x, P.y, r, '#ff9d4d', 0.35, 8); Snd.play('slam'); shake(10);
  if (blast(P.x, P.y, r, 28, { kb: 260, col: '#ffb06b', fn: e => { stunFoe(e, 0.6); } })) { refund(1); stop(0.07); }
  if (tw('anchor.brace')) { P.brace = 2; Snd.play('ward', 0.1); } if (tw('anchor.ring')) after(0.3, () => { ringFx(P.x, P.y, r * 1.5, '#ffd9a8', 0.4, 6); Snd.play('slam', 0.1); shake(5); blast(P.x, P.y, r * 1.5, 7, { kb: 200, col: '#ffd9a8' }); });
  srcAb = -1;
}
/* ---------- Blightcaller ---------- */
const FLASK = {
  acid: { col: '#a8f04a', dmg: 6, r: 58, life: 5 }, frost: { col: '#8fe6ff', dmg: 14, r: 88, life: 5 }, fire: { col: '#ffb03a', dmg: 18, r: 80, life: 4 }
};
function throwFlask(el) {
  Snd.play('toss');
  const max = 460 * castReach, d = Math.min(max, hypot(P.ax - P.x, P.ay - P.y)), offs = fan(0.3);
  for (const o of offs) {
    const a = P.aim + o, dd = Math.min(d, Math.max(10, rayDist(P.x, P.y, a, d + 14) - 14)), t = 0.18 + dd / 1500;
    shots.push({ mine: true, ab: srcAb, kind: 'flask', el, x: P.x, y: P.y, sx: P.x, sy: P.y, tx: P.x + Math.cos(a) * dd, ty: P.y + Math.sin(a) * dd, t: 0, dur: t, life: 9, col: FLASK[el].col, a, r: 0, hit: new Set() });
  }
  twistThrow(); oathThrow();
}
function flaskLand(s) {
  if (twistLand(s)) { s.dead = true; return; }
  const F = FLASK[s.el], r = F.r * (s.big || 1) * AR() * (P.bitter > 0 ? 1.4 : 1); s.dead = true; Snd.play('glass'); burst(s.tx, s.ty, F.col, 14, 260, 3, 0.45);
  ringFx(s.tx, s.ty, r, F.col, 0.25, 4);
  const lift = s.el === 'acid' && P.cls === 'blight' ? 1 + 0.5 * clamp((15 - hero(P.cls).lvl) / 10, 0, 1) : 1; // A young Blightcaller has no reactions yet: +50% to level 5, gone by 15.
  blast(s.tx, s.ty, r, F.dmg * lift * (s.k || 1), { col: F.col, proj: true, fn: e => { if (s.el === 'acid') poison(e, 2); else if (s.el === 'fire') e.burn = Math.max(e.burn, 3); else { e.chill = 2.5; } } });
  twistPuddle(s, r);
}
function poison(e, n) { e.poison = Math.min(25, e.poison + n); e.poisonT = 4; if (P.cls === 'blight') { P.res = Math.min(100, P.res + n * 0.8 * P.st.res); P.idleT = 0; } }
function puddle(el, x, y, r) {
  if (solidAt(x, y)) return;
  const z = { type: 'puddle', ab: srcAb, el, x, y, r, t: FLASK[el].life * (Save.up('blight3') ? 1.5 : 1), age: 0, seed: rand(99), tick: 0 }; if (oa('mire.deep')) oathMerge(z); zones.push(z);
  const acids = zones.filter(q => q.type === 'puddle' && q.el === 'acid'); if (acids.length > 14) acids[0].t = Math.min(acids[0].t, 0.2);
  react(z);
}
/** Puddle chemistry: any two different elements that overlap react and are consumed. */
function react(z) {
  const hits = zones.filter(q => q !== z && !q.gone && q.type === 'puddle' && q.el !== z.el && hypot(q.x - z.x, q.y - z.y) < (q.r + z.r) * 0.85);
  if (!hits.length) return;
  const vol = P.cls === 'blight' ? P.res : 0, crit = vol >= critAt(), k0 = (crit ? 2 : 1) * (1 + vol / 100 * 0.6), size = (Save.up('blight1') ? 1.3 : 1) * (crit ? 1.45 : 1);
  if (crit) { P.res = 0; toast('CRITICAL MASS', '#c4ff5e'); stop(0.1); shake(14); flash(z.x, z.y, 520, '#d8ff7a', 0.4); }
  else if (vol) P.res = Math.max(0, P.res - 6);
  const doAt = (el, a, x, y, r, delay, more) => after(delay, () => {
    const k = k0 * more, pair = [el, a].sort().join('+');
    if (pair === 'acid+fire') { Snd.play('boom', 0.06); shake(7); flash(x, y, r * 2, '#ffb03a', 0.3); ringFx(x, y, r * 1.5 * size, '#ffd06b', 0.4, 9); burst(x, y, '#ffb03a', 30, 460, 4); burst(x, y, '#a8f04a', 14, 320, 3); blast(x, y, r * 1.5 * size, 23 * k, { kb: 280, col: '#ffd06b' }); }
    else if (pair === 'acid+frost') { Snd.play('shatter', 0.06); shake(5); flash(x, y, r * 2, '#c9f6ff', 0.25); ringFx(x, y, r * 1.45 * size, '#c9f6ff', 0.4, 7); burst(x, y, '#c9f6ff', 26, 400, 4); blast(x, y, r * 1.45 * size, 18 * k, { col: '#c9f6ff', fn: e => { e.vuln = 6; freezeFoe(e, 1.1); if (!(P.shatT > gameT)) P.shatT = gameT + 0.5, num(e.x, e.y - 16, 'shattered', '#c9f6ff', 12); } }); }
    else { Snd.play('steam', 0.1); shake(4); zones.push({ type: 'steam', ab: srcAb, x, y, r: r * 1.5 * size, t: 3, age: 0, tick: 0, k, seed: rand(99) }); blast(x, y, r * 1.5 * size, 14 * k, { col: '#e8eef5', fn: e => { stunFoe(e, 1.2); } }); }
    if (oa('crucible.third')) tonicJoins(x, y, r * 1.5 * size);
  });
  const lasts = q => q.el === 'fire' && tw('fire.kiln') && !q.kept && (q.kept = 1);
  const all = oathChain(z, hits.sort((a, b) => dist(a, z) - dist(b, z)).slice(0, 7));
  all.forEach((q, i) => { const more = chainMore(q, i, z); if (!lasts(q) && !(i === all.length - 1 && oa('crucible.residue') && !q.kept && (q.kept = 1))) { q.gone = true; q.t = 0; } doAt(q.el, q.el === z.el ? all[0].el : z.el, q.x, q.y, Math.max(q.r, 66), i * 0.07, more); });
  if (!lasts(z)) { z.gone = true; z.t = 0; }
}
function raise() {
  const near = corpses.filter(c => hypot(c.x - P.ax, c.y - P.ay) < 210).slice(0, 4 + (Save.up('blight2') ? 2 : 0));
  if (!near.length) { const toll = resMax() * 0.2; if (P.res < toll) { num(P.x, P.y, 'no corpses', '#c4ff5e', 13); Snd.play('deny', 0.3); return false; } P.res -= toll; near.push({ x: P.x + Math.cos(P.aim) * 40, y: P.y + Math.sin(P.aim) * 40 }); }
  Snd.play('raise');
  if (tw('raise.big') && near.length > 1) { const n = near.length; corpses = corpses.filter(q => !near.includes(q)); for (const c of near) { burst(c.x, c.y, '#c4ff5e', 14, 200); bolt(c.x, c.y, near[0].x, near[0].y, '#c4ff5e'); } near.length = 1; near[0] = { x: near[0].x, y: near[0].y, n }; }
  if (tw('raise.wait')) while (pets.length && pets.length + near.length > 6) pets.shift();
  for (const c of near) { corpses = corpses.filter(q => q !== c); burst(c.x, c.y, '#c4ff5e', 16, 200); ringFx(c.x, c.y, 46, '#c4ff5e'); pets.push({ x: c.x, y: c.y, r: 13, t: (tw('raise.wait') ? 60 : 6) + (Save.up('blight2') ? 2 : 0), a: rand(TAU), wob: rand(9), vx: 0, vy: 0, ab: srcAb, own: 1, k: c.n ? c.n * 0.95 : 1, big: tw('raise.big') ? (c.n ? 1.35 + c.n * 0.1 : 1.35) : 1, spit: tw('raise.spit') ? 0.4 : 0 }); }
}

/* ---------- What each ability does. srcAb is the slot it was cast from. ---------- */
const CAST = {
  shard: A => { chronoAttack('bolt'); addEntropy(4.5); setCd(srcAb, A.cd); },
  stasis: A => { const d = Math.min(420 * castReach, hypot(P.ax - P.x, P.ay - P.y)); zones.push({ type: 'stasis', ab: srcAb, x: P.x + Math.cos(P.aim) * d, y: P.y + Math.sin(P.aim) * d, r: 128 * AR(), t: 5, m: 5, age: 0 }); Snd.play('stasis'); addEntropy(12); setCd(srcAb, A.cd); },
  lance: A => { chronoAttack('lance'); addEntropy(14); setCd(srcAb, A.cd); },
  rewind: A => {
      if (!P.mark) { P.mark = { x: P.x, y: P.y, t: 8 }; Snd.play('stasis'); ringFx(P.x, P.y, 50, '#e8d39a'); P.cd[srcAb] = P.cdm[srcAb] = 0.35; return; }
      const m = P.mark, r = 125 * AR(), again = m.again; P.mark = null; P.snap = { x: P.x, y: P.y, t: gameT, hp: m.hp, again }; Snd.play('rewind'); shake(6);
      for (let i = 0; i < 8; i++) ghosts.push({ x: lerp(P.x, m.x, i / 8), y: lerp(P.y, m.y, i / 8), t: 0.15 + i * 0.05, m: 0.5, face: P.aim, col: '#e8d39a' });
      for (const q of [{ x: P.x, y: P.y }, m]) { ringFx(q.x, q.y, r, '#e8d39a', 0.45, 7); flash(q.x, q.y, 200, '#e8d39a', 0.3); blast(q.x, q.y, r, again ? 6 : 30, { kb: 240, col: '#e8d39a' }); }
      P.x = m.x; P.y = m.y; P.inv = Math.max(P.inv, 0.5);
      if (again) { /* only the first way back heals */ } else if (P.cls !== 'chrono') heal(P.st.maxHp * 0.12); else if (!(P.over > 0)) { heal(P.st.maxHp * P.res / 100 * 0.3 * (Save.up('chrono3') ? 2 : 1)); P.res = 0; }
      setCd(srcAb, A.cd);
    },
  blink: A => { const a = dashDir(); ghosts.push({ x: P.x, y: P.y, t: 0.5, m: 0.5, face: P.aim, col: '#6fe0ff' }); P.dash = { t: 0.1, vx: Math.cos(a) * 1700, vy: Math.sin(a) * 1700 }; P.inv = Math.max(P.inv, 0.24); Snd.play('dash'); quake(); setCd(srcAb, A.cd); },
  flail: A => { wardenSwing(); setCd(srcAb, P.combo === 2 ? A.cd * 1.35 : A.cd); },
  anchor: A => { throwAnchor(); setCd(srcAb, A.cd); },
  well: A => {
      const d = Math.min(260 * castReach, hypot(P.ax - P.x, P.ay - P.y)), k = Save.up('warden2') ? 1.35 : 1;
      zones.push({ type: 'well', ab: srcAb, x: P.x + Math.cos(P.aim) * d, y: P.y + Math.sin(P.aim) * d, r: 185 * AR() * k, t: 1.7, m: 1.7, age: 0, k }); Snd.play('slam'); Snd.play('well'); shake(8); setCd(srcAb, A.cd);
    },
  bulwark: A => { P.bulwark = 3; P.bulAb = srcAb; P.absorbed = 0; Snd.play('ward'); Snd.play('clank'); ringFx(P.x, P.y, 90, '#ffd9a8'); setCd(srcAb, A.cd); },
  rush: A => { const a = dashDir(); P.dash = { t: 0.2, vx: Math.cos(a) * 880, vy: Math.sin(a) * 880, ram: new Set() }; P.inv = Math.max(P.inv, 0.3); Snd.play('dash'); quake(); setCd(srcAb, A.cd); },
  acid: A => { throwFlask('acid'); setCd(srcAb, A.cd); },
  frost: A => { throwFlask('frost'); setCd(srcAb, A.cd); },
  fire: A => { throwFlask('fire'); setCd(srcAb, A.cd); },
  raise: A => { if (raise() === false) return false; setCd(srcAb, A.cd); },
  vapour: A => { const a = dashDir(); P.dash = { t: 0.17, vx: Math.cos(a) * 1020, vy: Math.sin(a) * 1020, drip: 0 }; P.inv = Math.max(P.inv, 0.28); Snd.play('dash'); quake(); setCd(srcAb, A.cd); }
};

/* ---------- Footsteps: one per stride of ground actually covered ---------- */
const STRIDE = 60;
function footfall(ox, oy) {
  const d = hypot(P.x - ox, P.y - oy); if (d < 0.2) { P.stepD = STRIDE * 0.6; return; } if ((P.stepD = (P.stepD || 0) + d) < STRIDE) return; P.stepD -= STRIDE; P.foot = !P.foot;
  Snd.step2(tileAt(P.x, P.y) === 2 ? 'wet' : ['stone', 'earth', 'wood', 'grit', 'hall'][L.bi], P.foot, { warden: 1.5, bell: 1.2, chrono: 0.75, scriv: 0.75, cutter: 0.7 }[P.cls] || 0.95);
  if (tileAt(P.x, P.y) === 2) burst(P.x, P.y, L.biome.haz, 4, 90, 2.5, 0.3, 200); else if (L.bi === 3 || L.bi === 1) burst(P.x, P.y, L.bi === 3 ? '#cfc9b9' : '#7a6a52', 2, 40, 2.5, 0.35);
}

/* ---------- Per-frame player update ---------- */
function updatePlayer(dt) {
  if (P.dead) return;
  for (let i = 0; i < P.cd.length; i++) if (P.cd[i] > 0) P.cd[i] -= dt;
  for (const k of ['inv', 'hitInv', 'flash', 'wardT', 'comboT', 'castT', 'slow', 'frenzyT']) if (P[k] > 0) P[k] -= dt;
  tickWork(dt); P.moveT = hypot(P.vx, P.vy) > 70 || P.dash || P.zip ? 0.25 : P.moveT - dt; P.idleT += dt; if (P.st.regen) heal(P.st.regen * dt, true); if (P.frenzyT <= 0) P.frenzy = 0;
  // Resources
  if (P.cls === 'chrono') {
    if (P.over > 0) { P.over -= dt; P.res = 100 * clamp(P.over / P.overMax, 0, 1); if (P.over <= 0) { P.over = 0; endOverdrive(); } }
    else if (P.idleT > 1.6) P.res = Math.max(0, P.res - 9 * dt);
  } else if (P.cls === 'warden') {
    P.res = Math.min(P.st.maxCharge, P.res + dt / 2.6 * P.st.res);
    P.crowd = foes.reduce((n, e) => n + (!e.dead && dist(e, P) < 150 ? (e.boss ? 3 : 1) : 0), 0);
  }
  if (P.mark && (P.mark.t -= dt) <= 0) { const again = P.mark.again; P.mark = null; const s = slotOf('rewind'); if (s > 0) setCd(s, again ? 5 : 3); }
  if (P.bulwark > 0 && (P.bulwark -= dt) <= 0) {
    srcAb = P.bulAb; const ram = tw('bulwark.ram'), r = (ram ? 335 : 180) * AR(), d = 26 + P.absorbed * 2.5 + fuseDebt(); Snd.play('slam'); Snd.play('boom'); shake(11); flash(P.x, P.y, 300, '#ff9d4d');
    if (ram) for (let i = 0; i < 3; i++) after(i * 0.05, () => zones.push({ type: 'arc', x: P.x, y: P.y, r, a: P.aim, half: 0.6, t: 0.3, m: 0.3, age: 0, col: '#ffd9a8' })); else ringFx(P.x, P.y, r, '#ffd9a8', 0.45, 10);
    if (ram ? cone(r, 0.6, d, { kb: 420, col: '#ffd9a8' }).length : blast(P.x, P.y, r, d, { kb: 420, col: '#ffd9a8' })) refund(1);
    if (tw('bulwark.dome')) dome(P.x, P.y, 95, 3, '#ffd9a8'); if (tw('bulwark.paid') && P.absorbed > 0) heal(Math.min(P.absorbed * 0.25, P.st.maxHp * 0.25)); srcAb = -1;
  }
  if (P.cls === 'blight') { if (P.idleT > 3) P.res = Math.max(0, P.res - 5 * dt); }
  if (ks('host') || ks('lone') || epiOn('masons') || P.brand.crowd || P.brand.alone) P.close = foes.reduce((n, e) => n + (!e.dead && !e.calm && dist(e, P) < 260 ? 1 : 0), 0);
  tickKit(dt); tickFuse(dt); tickUltra(dt); tickOaths(dt); tickBases(dt); tickTies(dt);
  // Aim
  if (Input.touch && Input.tAim) { const q = Input.tAim; P.aim = q.a; P.ax = P.x + Math.cos(q.a) * q.d; P.ay = P.y + Math.sin(q.a) * q.d; }
  else if (Input.usingPad) {
    if (Input.padAim !== null) P.aim = Input.padAim; else { const n = nearFoe(P.x, P.y, 420); if (n) P.aim = angTo(P, n); else { const m = Input.move(); if (m.x || m.y) P.aim = Math.atan2(m.y, m.x); } }
    const n = nearFoe(P.x + Math.cos(P.aim) * 200, P.y + Math.sin(P.aim) * 200, 190), d = n ? dist(P, n) : 240; P.ax = P.x + Math.cos(P.aim) * d; P.ay = P.y + Math.sin(P.aim) * d;
  } else { const w = screenToWorld(Input.mx, Input.my); P.ax = w.x; P.ay = w.y; P.aim = Math.atan2(P.ay - P.y, P.ax - P.x); }
  // Movement
  const m = dazed() ? { x: 0, y: 0 } : Input.move();
  if (P.zip) {
    const z = P.zip, d = hypot(z.x - P.x, z.y - P.y), step = Math.min(d, 1500 * dt), a = Math.atan2(z.y - P.y, z.x - P.x); P.inv = Math.max(P.inv, 0.05);
    const ox = P.x, oy = P.y; moveBody(P, Math.cos(a) * step, Math.sin(a) * step, P.st.r); z.t -= dt;
    if (chance(0.6)) burst(P.x, P.y, '#ff9d4d', 2, 80); if (d < 22 || z.t <= 0 || hypot(P.x - ox, P.y - oy) < step * 0.2) zipLand();
  } else if (P.dash) {
    const D = P.dash, s = Math.min(dt, D.t); if (D.phase) { if (!D.from) D.from = { x: P.x, y: P.y }; P.x += D.vx * s; P.y += D.vy * s; } else moveBody(P, D.vx * s, D.vy * s, P.st.r); D.t -= dt;
    if (P.cls !== 'chrono') ghosts.push({ x: P.x, y: P.y, t: 0.22, m: 0.22, face: P.aim, col: CLASSES[P.cls].col });
    if (D.ram) for (const e of foes) if (!e.dead && !D.ram.has(e) && dist(e, P) < 44 + e.r) { D.ram.add(e); hitFoe(e, 16, { kb: 520, col: '#ffb06b' }); shake(4); }
    if (D.drip !== undefined && (D.drip -= dt) <= 0) { D.drip = 0.055; if (P.cls === 'lamp') zones.push({ type: 'puddle', el: 'fire', x: P.x, y: P.y, r: 32 * P.st.area, t: 2.5, age: 0, seed: rand(99), tick: 0 }); else puddle('acid', P.x, P.y, 42 * AR()); }
    if (D.cut) D.cut();
    if (D.t <= 0) { P.dash = null; if (D.phase) landPhase(D); if (D.end) D.end(); quake(); wayCast(); }
  } else {
    let sp = P.st.move * nameSpeed() * gallop() * oathStride() * impStride() * (un('soles') ? 1 + UND.soles.move : 1) * (1 + frenzy()) * (P.slow > 0 ? 0.55 : 1) * (P.door ? DOOR.walk : 1) * (P.swing || P.spin > 0 ? 0.75 : 1);
    const grip = footing(m); P.vx = lerp(P.vx, m.x * sp, 1 - Math.exp(-dt * grip)); P.vy = lerp(P.vy, m.y * sp, 1 - Math.exp(-dt * grip));
    const ox = P.x, oy = P.y; moveBody(P, P.vx * dt, P.vy * dt, P.st.r); P.walk += hypot(P.vx, P.vy) * dt * 0.05; footfall(ox, oy);
    if (tileAt(P.x, P.y) === 2) { P.hazT = (P.hazT || 0) - dt; if (P.hazT <= 0) { P.hazT = 0.35; hurt(4 + run.floor, null, { env: true, dot: true }); burst(P.x, P.y, L.biome.haz, 6, 120); } }
  }
  for (const p of L.props) { const d = dist(p, P), r = p.r + P.st.r - 3; if (d < r) { if (P.dash || P.zip) { if (!p.use) { hitProp(p, 99); continue; } } if (d < 0.01) { P.y += r; continue; } P.x += (P.x - p.x) / d * (r - d); P.y += (P.y - p.y) / d * (r - d); } }
  if (!(P.dash && P.dash.phase)) { collideTiles(P, P.st.r); if (settle(P, P.st.r)) { P.vx = P.vy = 0; P.dash = P.zip = null; } }
  if (P.swing && (P.swing.t -= dt) <= 0) P.swing = null;
  // Abilities: LMB and RMB repeat while held, the rest fire once per press
  if (Input.down.M0 || Input.take('M0')) tryAbility(0);
  if (Input.down.M2 || Input.buf.M2 > 0) { if (tryAbility(1)) Input.buf.M2 = 0; }
  for (const [k, i] of [['KeyQ', 2], ['KeyE', 3], ['Space', 4], ['KeyZ', 5], ['KeyV', 6]]) if (Input.buf[k] > 0 && P.cd[i] <= 0 && (i < 5 || P.kit[i])) { Input.buf[k] = 0; tryAbility(i); }
  if (Input.take('KeyR')) { if (draughts() > 0 && P.hp < P.st.maxHp) { P.potions--; oathDrink(); bindRinse(); wordDrink(); if (!ks('under')) heal(P.st.maxHp * 0.42, false, true); gainSk('vitality', 20); Snd.play('heal'); burst(P.x, P.y, '#7dff9a', 24, 160, 3, 0.8); } else Snd.play('deny', 0.2); }
  // Boon: orbiting blades and storm
  if (bn('blades')) for (let i = 0; i < 3; i++) {
    const a = gameT * 3.1 + i * TAU / 3, x = P.x + Math.cos(a) * 86 * AR(), y = P.y + Math.sin(a) * 86 * AR();
    for (const e of foes) if (!e.dead && hypot(e.x - x, e.y - y) < e.r + 15 && !(e.bladeT > gameT)) { e.bladeT = gameT + 0.42; hitFoe(e, 8 * bn('blades'), { proc: true, kb: 90, col: '#e8e0ff' }); }
  }
  if (bn('storm') && (P.stormT -= dt) <= 0) {
    P.stormT = 1.4 / bn('storm'); const c = foes.filter(e => !e.dead && !(e.spawn > 0) && dist(e, P) < 430);
    if (c.length) { const e = pick(c); bolt(e.x + rand(-50, 50), e.y - 440, e.x, e.y, '#fff2a8'); flash(e.x, e.y, 110, '#fff2a8'); Snd.play('zap'); hitFoe(e, 20, { proc: true, col: '#fff2a8' }); if (chance(0.16)) tele('circle', { x: P.x, y: P.y, r: 62 }, 0.9, t => { bolt(t.x, t.y - 440, t.x, t.y, '#ff8a9a'); Snd.play('zap'); if (inTele(t, P.x, P.y, edge())) hurt(12, null, { env: true }); }); }
  }
}
