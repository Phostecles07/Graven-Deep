/* =====================================================================
   7k. THE BORROWED FACE: a mirror that lets the hero wear an elite's Mask
   ev: { on: the mirror is awake, m: whose Mask is worn, c: cracks left in it, n: kills banked, done: no more faces here }
   A Mask stands in for the basic attack and the dash. It never touches P.kit, so a Remnant remembers what the hero really does.
   ===================================================================== */
EVENTS.mask = {
  from: 3, odds: () => 0.08, words: 'the Borrowed Face',
  build(lv, ev, from, boss) {
    const way = new Set(wayTo(from, boss)), l = eventRooms(lv, from, boss), side = l.filter(r => !way.has(r)), r = pick(side.length ? side : l); if (!r) return; r.claimed = 1; clearCircle(lv, r, 60); ev.r = r.id;
    lv.props.push({ kind: 'facemirror', x: r.px, y: r.py, r: 20, hp: 1e9, room: r, seed: 0, rot: Math.PI / 4, sealed: true, use: ev.on || ev.done ? null : 'Touch the mirror', go: 'face' });
  },
  /** There must be faces to take: two elites who have one, away from the mirror. */
  enter(ev) {
    if (ev.done || ev.m) return; let n = 2 - foes.filter(faced).length; const l = L.rooms.filter(r => r.state !== 'clear' && (r.type === 'combat' || r.type === 'elite') && r.id !== ev.r), kinds = Object.keys(L.biome.foes).filter(k => MASKS[k]);
    for (let i = 0; n > 0 && l.length && kinds.length; i++, n--) { const r = l[(i * 3) % l.length]; setPack([[pick(kinds), true]], roomPoint(r, 200), r); }
  },
  tick(dt, ev) {
    if (!ev.m || P.dead) return; if (!Input.down.Space) { P.unmask = 0; P.unmaskOk = true; } else if (P.unmaskOk) P.unmask = (P.unmask || 0) + dt;
    if ((ev.c -= MASK.tick * dt) <= 0 || P.unmask >= MASK.hold) breakMask();
  },
  goal: ev => ev.on && !ev.m && !ev.done ? 'Weaken an elite, then finish it with your basic attack' : null,
  kill(e, ev) { if (ev.m) ev.n = Math.min(MASK.top, (ev.n || 0) + 1); else if (ev.on && !ev.done && e.loose) wearMask(ev, e.type, e); }
};
/** Rooms on the way from one to another, for places still being built. */
function wayTo(a, b) { const from = new Map([[a, null]]), q = [a]; for (const r of q) for (const n of r.links) if (!from.has(n)) { from.set(n, r); q.push(n); } const l = []; for (let r = b; r; r = from.get(r)) l.unshift(r); return l; }
/** Elites with a face to take. */
const faced = e => !!e.elite && !!MASKS[e.type] && !e.dead && !e.minion && !e.bare;
const maskEv = () => eventHere('mask');
/** Which Mask the hero wears, or null. */
const maskOn = () => { const ev = maskEv(); return ev && ev.m || null; };
/** Kills banked in this map, whether or not the Mask is still whole. */
const maskBank = () => { const ev = maskEv(); return ev && ev.n || 0; };
const maskShards = () => maskBank() * MASK.shard, maskRub = () => 1 + maskBank() * MASK.epi;
GO.face = p => {
  const ev = maskEv(); if (!ev || ev.on || ev.done) return;
  say([['', 'A bronze mirror, cracked across. It shows the room behind you, and nobody standing in it. It would like a face. It does not mind whose.']], null, [{ t: 'Touch it', fn: () => {
    ev.on = 1; p.use = null; Snd.play('mythic', 0.2); flash(p.x, p.y, 260, '#e0b070', 0.5); ringFx(p.x, p.y, 120, '#e0b070', 0.6); teach('mask');
    if (!foes.some(faced)) { const s = besideOf(p, 90, 160), e = spawnFoe(pick(Object.keys(L.biome.foes).filter(k => MASKS[k])), s.x, s.y, { elite: true }); e.room = null; Snd.play('raise'); toast('Somebody steps out of it', '#e0b070', 3); }
    Save.write();
  } }, { t: 'Leave it alone', fn: () => {} }]);
};
/**
 * While the mirror waits, the hero's basic attack cannot kill an elite outright from above the line: it leaves a tenth, so a face is never lost to a lucky hit.
 * Called with every hit before it lands. e.loose says whether this hit may take the face.
 */
function faceGuard(e, o, d) {
  if (!e.elite || !faced(e)) return d; const ev = maskEv(); if (!ev || !ev.on || ev.m || ev.done) return d;
  const basic = srcAb === 0 && !o.dot && !o.proc, low = e.hp < e.max * MASK.at; e.loose = basic && (low || uq('execute')); return basic && !low && d >= e.hp ? Math.max(0, e.hp - e.max * 0.1) : d;
}
function wearMask(ev, k, e) {
  Object.assign(ev, { m: k, c: MASK.cracks, n: ev.n || 0 }); P.unmask = 0; P.unmaskOk = false; P.cd[0] = 0; P.cd[4] = 0; P.claw = P.wail = 0; Save.write();
  Snd.play('mythic'); slowmo = 0.5; flash(e.x, e.y, 300, MASKS[k].col, 0.5); bolt(e.x, e.y - 20, P.x, P.y - 24, MASKS[k].col); ringFx(P.x, P.y, 110, MASKS[k].col, 0.6, 7); toast(`You wear ${MASKS[k].n.replace('The', 'the')}`, MASKS[k].col, 3);
}
function breakMask(quiet) {
  const ev = maskEv(); if (!ev || !ev.m) return; const M = MASKS[ev.m]; delete ev.m; delete ev.c; ev.done = 1; P.unmask = 0; P.cd[0] = Math.min(P.cd[0], 0.2); Save.write(); if (quiet) return; eventPays();
  Snd.play('shatter'); shake(6); burst(P.x, P.y - 24, M.col, 34, 320, 4, 0.8, 300); toast(ev.n ? `The Mask breaks. ${Math.round(ev.n * MASK.shard * 100)}% more Soul Shards here` : 'The Mask breaks', M.col, 3);
}
/** A blow lands on the hero. */
function maskStruck() { const ev = maskEv(); if (!ev || !ev.m) return; ev.c -= MASK.struck; burst(P.x, P.y - 26, MASKS[ev.m].col, 8, 180, 3, 0.5, 300); if (ev.c <= 0) breakMask(); }

/* ---------- Using one ---------- */
/** Do something as the dash, so nothing in it counts as another skill. */
const asDash = fn => { const was = srcAb; srcAb = 4; fn(); srcAb = was; };
/** What a masked blow leaves on a foe, by whose hand is under it. The hero's resource goes on filling. */
function maskMark(e) { if (e.dead) return; if (P.cls === 'blight') poison(e, 1); else if (P.cls === 'lamp') e.burn = Math.max(e.burn, 1.2); else if (P.cls === 'scriv') write(e, 1); }
function maskFeed(k) {
  if (P.cls === 'chrono') addEntropy(4.5); else if (P.cls === 'warden') { P.claps = ((P.claps || 0) + 1) % 3; if (!P.claps) refund(1); } else if (P.cls === 'bell' && k > 1) for (const z of bells()) ringBell(z, 9, 105);
}
const maskArc = (r, half, col) => zones.push({ type: 'arc', x: P.x, y: P.y, r, a: P.aim, half, t: 0.18, m: 0.18, age: 0, col });
const maskShot = (v, o) => volley(P.x, P.y - 8, P.aim, a => Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, on: maskMark }, o));
/** Small dead raised by the Mourner's Mask. */
const wailers = () => pets.filter(p => p.wail && !p.dead);
const raiseSmall = (x, y) => { pets.push({ x, y, r: 13, t: 12, a: rand(TAU), wob: rand(9), vx: 0, vy: 0, ab: 0, wail: 1, k: 1 }); burst(x, y, '#6dffa6', 14, 180); Snd.play('raise', 0.2); };
/** a returns the seconds until the next one when that is not the usual. k is what the beat is worth. */
const MCAST = {
  ghoul: {
    a(k) { P.claw = gameT - (P.clawT || -9) < 0.8 ? Math.min(6, (P.claw || 0) + 1) : 0; P.clawT = gameT; Snd.play('swing', 0.06); maskArc(92 * AR(), 0.8, '#e8dcc4'); P.vx += Math.cos(P.aim) * 110; P.vy += Math.sin(P.aim) * 110; cone(92 * AR(), 0.8, 11 * k, { kb: 30, col: '#e8dcc4', fn: maskMark }); return MASKS.ghoul.rate * (1 - 0.08 * P.claw); },
    d() { const n = nearFoe(P.x + Math.cos(P.aim) * 110, P.y + Math.sin(P.aim) * 110, 130), a = n ? angTo(P, n) : dashDir(); dashAt(a, 0.22, 900, 0.3, { cut() { const e = near(P.x, P.y, 30)[0]; if (!e) return; P.dash.t = 0; P.vx = P.vy = 0; asDash(() => { hitFoe(e, 22, { col: '#e8dcc4' }); if (!e.dead) stunFoe(e, 1); }); Snd.play('hit'); shake(4); } }); }
  },
  archer: {
    a(k) { Snd.play('bolt', 0.05); maskShot(980, { dmg: 22 * k, col: '#e8d6b4', kind: 'long', pierce: 99, r: 7, life: 0.75, kb: 40 }); },
    d() { const a = P.aim; for (const o of [-0.22, 0, 0.22]) shots.push({ mine: true, ab: 0, x: P.x, y: P.y - 8, vx: Math.cos(a + o) * 980, vy: Math.sin(a + o) * 980, a: a + o, dmg: 15, col: '#e8d6b4', kind: 'long', pierce: 99, r: 7, life: 0.7, hit: new Set(), on: maskMark }); dashAt(a + Math.PI, 0.2, 820, 0.3); }
  },
  brute: {
    a(k) { const r = 92 * AR(); P.castT = 0.3; Snd.play('swing', 0.2); after(0.2, () => { const x = P.x + Math.cos(P.aim) * 54, y = P.y + Math.sin(P.aim) * 54; ringFx(x, y, r, '#c9b7a0', 0.3, 8); Snd.play('slam'); shake(6); burst(x, y, '#c9b7a0', 14, 260, 4, 0.5, 300); blast(x, y, r, 40 * k, { kb: 180, col: '#e0ccb0', fn: maskMark }); }); },
    d() { dashAt(dashDir(), 0.26, 640, 0.42, { end() { asDash(() => { const r = 105 * P.st.area; ringFx(P.x, P.y, r, '#c9b7a0', 0.35, 9); Snd.play('slam'); shake(9); blast(P.x, P.y, r, 26, { kb: 260, col: '#e0ccb0', fn: e => stunFoe(e, 0.5) }); }); } }); }
  },
  cultist: {
    a(k) { Snd.play('eshot', 0.1); maskShot(420, { dmg: 20 * k, col: '#d58bff', kind: 'ink', pierce: 0, r: 9, life: 1.8, seek: 7 }); },
    d() { const a = dashDir(), d = Math.max(0, rayDist(P.x, P.y, a, 170) - 16); zones.push({ type: 'spill', ab: 4, x: P.x, y: P.y, r: 78 * P.st.area, t: 3, m: 3, age: 0, tick: 0, seed: rand(99) }); burst(P.x, P.y, '#d58bff', 18, 220); P.x += Math.cos(a) * d; P.y += Math.sin(a) * d; collideTiles(P, P.st.r); P.inv = Math.max(P.inv, 0.25); burst(P.x, P.y, '#d58bff', 18, 220); Snd.play('dash'); quake(); }
  },
  bloat: {
    a(k) { const s = spot(340); Snd.play('toss'); shots.push({ mine: true, kind: 'flask', ab: 0, x: P.x, y: P.y, sx: P.x, sy: P.y, tx: s.x, ty: s.y, t: 0, dur: 0.42, z: 0, r: 6, life: 9, hit: new Set(), col: '#e8ff9a', land: q => { q.dead = true; const r = 76 * AR(); ringFx(q.tx, q.ty, r, '#e8ff9a', 0.3, 6); burst(q.tx, q.ty, '#e8e4d0', 18, 240, 4); Snd.play('boom', 0.1); blast(q.tx, q.ty, r, 29 * k, { kb: 90, col: '#e8ff9a', fn: maskMark }); } }); },
    d() { const r = 110 * P.st.area; ringFx(P.x, P.y, r, '#e8ff9a', 0.35, 9); burst(P.x, P.y, '#e8ff9a', 30, 360, 4); Snd.play('boom'); shake(7); blast(P.x, P.y, r, 28, { kb: 260, col: '#e8ff9a' }); dashAt(dashDir(), 0.1, 1500, 0.35); }
  },
  shield: {
    a(k) { Snd.play('clank', 0.06); maskArc(104 * AR(), 0.62, '#ffd0a0'); P.vx += Math.cos(P.aim) * 150; P.vy += Math.sin(P.aim) * 150; cone(104 * AR(), 0.62, 26 * k, { kb: 260, col: '#ffd0a0', fn: maskMark }); },
    d() { const a = dashDir(); dashAt(a, 0.34, 660, 0.42, { ram: new Set(), cut() { for (const s of shots) if (!s.mine && hypot(s.x - P.x, s.y - P.y) < 62 && Math.abs(angDiff(a, Math.atan2(s.y - P.y, s.x - P.x))) < 1.2) { s.dead = true; burst(s.x, s.y, '#ffd0a0', 6, 160); Snd.play('clank', 0.08); } } }); }
  },
  wraith: {
    a(k) { Snd.play('swing', 0.05); maskArc(110 * AR(), 0.5, '#bfe8f4'); cone(110 * AR(), 0.5, 16 * k, { col: '#bfe8f4', fn: e => { e.chill = Math.max(e.chill, 1.6); maskMark(e); } }); },
    d() { const hit = new Set(); dashAt(dashDir(), 0.26, 980, 0.36, { cut() { asDash(() => { for (const e of near(P.x, P.y, 34)) if (!hit.has(e)) { hit.add(e); hitFoe(e, 18, { col: '#bfe8f4' }); e.chill = Math.max(e.chill, 2); } }); } }); }
  },
  necro: {
    a(k) { const r = 170 * AR(); Snd.play('raise', 0.3); maskArc(r, 0.75, '#6dffa6'); cone(r, 0.75, 19 * k, { kb: 60, col: '#6dffa6', fn: maskMark }); P.wail = ((P.wail || 0) + 1) % 2; if (!P.wail && wailers().length < 4) raiseSmall(P.x + rand(-30, 30), P.y + rand(-30, 30)); },
    d() {
      const l = wailers(), x = P.x, y = P.y; Snd.play('dash'); quake();
      if (l.length) { const w = { x: P.ax, y: P.ay }, p = l.reduce((a, b) => dist(b, w) < dist(a, w) ? b : a); P.x = p.x; P.y = p.y; p.x = x; p.y = y; p.t = Math.max(p.t, 4); } else { const a = dashDir(), d = Math.max(0, rayDist(x, y, a, 140) - 16); P.x += Math.cos(a) * d; P.y += Math.sin(a) * d; raiseSmall(x, y); }
      collideTiles(P, P.st.r); P.inv = Math.max(P.inv, 0.28); bolt(x, y - 14, P.x, P.y - 14, '#6dffa6'); burst(P.x, P.y, '#6dffa6', 18, 200);
    }
  }
};
/** The basic attack or the dash, done with a borrowed face. Items and Oaths that change the hero's own have to wait. */
function maskCast(i, m) {
  const was = P.inv;
  P.castT = 0.16; P.idleT = 0; run.casts++; P.k = 1; const sure = i ? null : readyCast(0), k = P.k; P.boost[i] = 1; P.castAt = { x: P.x, y: P.y }; P.castN[i]++; P.castT0[i] = gameT; srcAb = i;
  const t = MCAST[m][i ? 'd' : 'a'](k); if (!i) maskFeed(k); if (sure) sure(); setCd(i, i ? MASKS[m].cd : t || MASKS[m].rate); if (i) { gainSk('agility', 7); markDash(); gateLeft(was); } srcAb = -1; return true;
}
/** Ink left behind by the Scrivener's blink. */
ZONE.spill = (z, dt) => { if ((z.tick -= dt) > 0) return; z.tick = 0.4; for (const e of near(z.x, z.y, z.r)) { e.chill = Math.max(e.chill, 0.6); hitFoe(e, 7, { dot: true, proc: true, col: '#d58bff' }); } };
