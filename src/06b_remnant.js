/* =====================================================================
   6b. THE REMNANT OF YOUR PAST: whoever falls in a map leaves themself behind
   Kept in the save:
     way.look   the strongest each hero has been in this map, by class. See lookNow
     way.fell   { x, y, v, t, k, l, hold }: the Remnant standing in the open map. v: Soul Shards it holds. t: tier it fell at. hold: chase currencies, as in way.hold
                k: how much of its reward it is worth, 0 to 1. l: the look it wears
     past       the same, for one whose map has closed. It waits in the next map of its tier or above
     fed        1 once a Remnant has had its chance to drop something, until a guardian falls
     frags      loose Echoing Fragments: { slot, a: an affix }
     hero.top   how strong this hero was in the last ten maps
   Its skills are the mirrored ones of 05e_mirror.js. Here is only what wears them, and what decides when.
   ===================================================================== */
/** mend: the most it can heal in a second. sips: the most in one fight. room: how far from the hero's first step it stands. */
const PAST = { hp: 0.6, poise: 60, bonus: 0.25, echo: 0.1, mat: 0.1, mend: 0.02, sips: 0.2, room: 300, erase: t => 50 + 15 * t };

/* ---------- What it wears ---------- */
/** The hero as they stand now. s: how strong that is, skills and gems counted, so nothing taken off goes unnoticed. */
function lookNow() {
  const h = hero(P.cls), gear = {}, gems = P.gemx.map(q => Object.assign({}, q)); let s = 0;
  for (const k of SLOTS) { const it = P.gear[k]; if (!it) continue; s += itemScore(it); gear[k] = it.stats.filter(isAff).map(a => a.slice()); }
  for (let i = 0; i < 5; i++) if (P.kit[i]) s += (i && i < 4 ? 40 : 0) + 4 * (P.rank[i] || 0); for (const q of gems) for (const k in q) s += 6 * q[k];
  const sum = k => SLOTS.reduce((n, q) => n + (P.gear[q] ? itemStats(P.gear[q]).reduce((m, a) => m + (a[0] === k ? a[1] : 0), 0) : 0), 0);
  return { c: P.cls, kit: P.kit.slice(0, 5), gems, n: { g: P.nm.g, l: P.nm.l, x: Object.keys(P.nm.x || {}) }, o: h.oath || null, skin: (skinOf(P.cls) || [])[0], gear, aspd: sum('aspd'), cdr: sum('cdr'), move: sum('move'), s: Math.round(s) };
}
/** Remember the strongest look of this map. Changing into rags before a fall changes nothing. */
function seeLook() { const w = onWay(); if (!w || w.done || !P.st) return; const l = w.look || (w.look = {}), q = lookNow(); if (!l[P.cls] || q.s > l[P.cls].s) l[P.cls] = q; }
/** How much of its reward a look is worth, beside the best of this hero's last ten maps. Rags are worth nothing. */
const lookWorth = l => clamp((l.s / Math.max(1, l.s, ...(hero(l.c).top || [])) - 0.4) / 0.5, 0, 1);

/* ---------- Leaving one behind ---------- */
/** The hero has fallen in a map. The older Remnant is gone, and whatever it held. */
function fallInMap() {
  const w = onWay(); run.dropped = run.lost = 0; run.tookHold = run.lostHold = null; if (w) gatherChase(); if (!w || w.done) return; seeLook(); const old = w.fell || Save.d.past, l = w.look[P.cls];
  run.lost = old ? old.v : 0; run.dropped = w.carry || 0; w.carry = 0; run.lostHold = old && old.hold; run.tookHold = w.hold; delete w.hold; Save.d.past = null; w.fell = Object.assign(fallSpot(P.x, P.y), { v: run.dropped, t: w.m.t, k: lookWorth(l), l }); if (run.tookHold) w.fell.hold = run.tookHold;
}
/** Stand it in the map the hero has just walked into. One from a closed map waits in the first hall. */
function placeRemnant() {
  const w = onWay(); if (!w) return; seeLook(); const p = Save.d.past;
  if (!w.fell && p && !w.done && w.m.t >= p.t) { const r = L.start.links[0] || L.start; w.fell = Object.assign(p, { x: r.px, y: r.py }); Save.d.past = null; }
  const f = w.fell; if (!f) return; if (!f.l) Object.assign(f, { l: w.look[P.cls] || lookNow(), k: 1, t: w.m.t });   // from before Remnants, when only the shards lay there
  Object.assign(f, fallSpot(f.x, f.y, PAST.room)); foes.push(remnantFoe(f)); teach('remnant');
}
/** Every name it carries, the extra ones on its gear included. */
const pastNames = l => [l.n.g, l.n.l, ...(l.n.x || [])], pastNamed = (l, k) => pastNames(l).includes(k);
function remnantFoe(f) {
  const l = f.l, e = Object.assign(baseFoe(f.x, f.y, 15), { type: 'remnant_' + l.c, past: 1, look: l, heavy: true, calm: true, home: { x: f.x, y: f.y }, room: null, face: rand(TAU), idle: 2, who: 'your own Remnant', title: 'Your Remnant', cd: [0, 1.5, 3, 4.5, 1], at: {}, basics: 0, sip: 0, sips: PAST.sips, breath: 0,
    spd: 125 * (1 + Math.min(0.25, l.move / 200)) * (pastNamed(l, 'hasted') ? 1.12 : 1), step(a, d, t) { t = Math.max(0.05, t); e.slide = { a: e.turn === undefined ? a : e.turn, v: d / t, t }; }, mend(k) { e.sip = Math.min(e.sips, e.sip + k); }, struck: dot => pastStruck(e, dot) });
  if (l.skin && (SKINS[l.c] || []).some(q => q[0] === l.skin)) e.body = `remnant_${l.c}.${l.skin}`;
  e.max = e.hp = PAST.hp * keeperHp(BOSSES[MAPS[run.map.b].boss]); givePoise(e, PAST.poise); if (pastNamed(l, 'shielding')) e.wardHp = e.wardMax = e.max * 0.15; return e;
}
const remnantHere = () => foes.find(e => e.past && !e.shade && !e.dead);

/* ---------- How it fights ---------- */
/** How near it has to be for a skill to matter. Anything not here reaches across a room. */
const PAST_REACH = { flail: 100, snips: 115, stitch: 330, bobbin: 420, spin: 130, stand: 150, cresc: 180, nib: 180, clock: 195, crash: 205, bulwark: 200, hush: 225, peal: 240, rewind: 260, wick: 300, toll: 360, strike: 390 };
const pastReach = id => PAST_REACH[id] || 460;
/** How far off each hero likes to stand. */
const PAST_STAY = { chrono: 270, warden: 80, blight: 240, bell: 200, lamp: 260, scriv: 145, cutter: 110 };
/** Some skills are worth nothing until something else has been done. */
const PAST_WHEN = { snuff: e => mOwn(e, 'mlamp').length > 1, final: e => mLetters(e) > 1, lamp: e => mOwn(e, 'mlamp').length < 4, unravel: e => mPins(e) > 1 };
const pastDue = (e, k, t) => { if (e.at[k] > gameT) return false; e.at[k] = gameT + t; return true; };
function pastThink(e, dt, d, see, a) {
  if (!e.shade && (L.locked || L.ring || L.duel)) { if (dist(e, e.home) > 4 || e.hp < e.max) forget(e); e.calm = true; return; }   // it does not follow through a door that shuts
  const m = dt * e.tm, l = e.look; for (let i = 0; i < 5; i++) e.cd[i] -= m; if (e.castT > 0) e.castT -= m;
  if (e.sip > 0 && !(e.vuln > 0)) { const h = Math.min(e.sip, PAST.mend * dt); e.sip -= h; e.sips -= h; e.hp = Math.min(e.max, e.hp + h * e.max); }
  if (e.slide) { const s = e.slide; moveBody(e, Math.cos(s.a) * s.v * m, Math.sin(s.a) * s.v * m, 14); if ((s.t -= m) <= 0) e.slide = null; return; }
  pastHook(e, 'tick', m); e.face = a;
  if (e.arm) { if ((e.arm.t -= m) <= 0) { const i = e.arm.i; e.arm = null; pastCast(e, i); } return; }
  const stay = PAST_STAY[l.c], ready = [1, 2, 3].filter(i => l.kit[i] && e.cd[i] <= 0 && (!PAST_WHEN[l.kit[i]] || PAST_WHEN[l.kit[i]](e)));
  if (e.cd[4] <= 0 && see) { // a step: out of the way of a shot, in towards a hero who runs, or away from one too close
    const s = shots.find(q => q.mine && hypot(q.x - e.x, q.y - e.y) < 120 && q.vx * (e.x - q.x) + q.vy * (e.y - q.y) > 0), turn = s && chance(dt * 1.5) ? s.a + e.strafe * 1.57 : d > stay + 190 && d < 640 ? a : stay > 140 && d < 75 ? a + Math.PI + e.strafe * 0.6 : null;
    if (turn !== null) { e.turn = turn; pastCast(e, 4); return; }
  }
  if (e.t <= 0 && see) {
    const l1 = ready.filter(i => pastReach(l.kit[i]) >= d), i = l1.length && (e.basics > 1 || chance(0.6)) ? pick(l1) : pastReach(l.kit[0]) >= d ? 0 : l1.length ? pick(l1) : -1;
    if (i >= 0) { e.arm = { i, t: i ? 0.25 : 0.12 }; return; }
  }
  if ((e.breath -= m) > 0) return;   // it stands still a moment after a skill: the time to hit it
  const want = Math.min(stay, ...ready.map(i => pastReach(l.kit[i]) * 0.8)); if (chance(dt * 0.5)) e.strafe *= -1;
  if (!see || d > want + 25) steer(e, see ? a : flowDir(e), e.spd * foeSpeed(), dt); else if (d < want - 60) steer(e, a + Math.PI + e.strafe * 0.5, e.spd * 0.8, dt); else if (Math.sin(gameT * 1.4 + e.seed) > 0) steer(e, a + e.strafe * 1.57, e.spd * 0.4, dt);
}
/** Use whatever is in slot i, with the gems that sit in it. */
function pastCast(e, i) {
  const l = e.look, id = l.kit[i], x = e.x, y = e.y; e.g = l.gems[i] || null; const haste = 1 + mGem(e, 'haste') / 100;
  if (!i) { e.basics++; e.t = rand(1.15, 1.5) / (1 + Math.min(0.4, l.aspd / 250)) / haste; } else if (i < 4) { e.basics = 0; e.t = rand(1.4, 1.9); e.breath = 0.9; }
  mirrorCast(e, id, { k: l.c === 'bell' && e.basics % 3 === 2 ? 1.5 : 1 }); if (i && i < 4 && ABIL[id].cd >= 2) num(e.x, e.y - 20, ABIL[id].n, '#ff9aa6', 13);
  e.cd[i] = i === 4 ? rand(4.5, 6.5) : !i ? 0 : id === 'rewind' && e.m && e.m.mark ? 2.5 : Math.max(3.5, ABIL[id].cd * 1.15) * (1 - Math.min(0.3, l.cdr / 200)) / haste;
  if (i < 4 && chance(mGem(e, 'twin') / 100)) after(0.45, () => mirrorCast(e, id), e); pastHook(e, i === 4 ? 'dash' : i ? 'skill' : 'basic', x, y); e.turn = undefined;
}
/** It has hurt the hero. Support Gems and names do their part. */
function pastStruck(e, dot) {
  if (dot || e.dead) return; if (mGem(e, 'ignite') || mGem(e, 'venom')) linger(e, 0.012, 2); if (mGem(e, 'rime')) P.slow = Math.max(P.slow, 0.8); if (mGem(e, 'shackle') && chance(mGem(e, 'shackle') / 100)) P.slow = Math.max(P.slow, 1.6); if (mGem(e, 'siphon')) e.mend(0.01); pastHook(e, 'struck');
}
/** What its names do for it. basic, skill and dash get where it stood; tick gets the time passed; takes is a share of the harm done to it. */
const PAST_NAME = {
  marrec: { basic(e) { if ((e.gates = (e.gates || 0) + 1) % 6) return; mSpot(e, P.x, P.y, 72, 0.75, 0.18, { col: '#d9cdb8', on: lag(1) }); } },
  graft: { tick(e) { if (!pastDue(e, 'root', 9)) return; const x = lerp(e.x, P.x, 0.5), y = lerp(e.y, P.y, 0.5); if (solidAt(x, y)) return; Snd.play('raise', 0.2); burst(x, y, '#c8d06a', 20, 160); for (let i = 0; i < 4; i++) after(0.7 + i * 0.6, () => mShot(e, x, y, Math.atan2(P.y - y, P.x - x), 260, 0.12), e); } },
  clerks: { dash(e, x, y) { const a = rand(TAU); for (let i = 0; i < 6; i++) mLine(e, x, y, a + i * TAU / 6, 230, 9, 0.6, 0.13, { col: '#b18cff', snd: 'scratch' }); } },
  brannoc: { struck(e) { if (pastDue(e, 'slag', 4)) mSpot(e, P.x, P.y, 76, 0.85, 0.14, { col: '#ff8a4a', snd: 'boom' }); } },
  osmer: { tick(e) { if (!pastDue(e, 'light', 12) || !e.at.lit) { e.at.lit = 1; return; } const a = angTo(e, P) + 1.57; for (const s of [0, Math.PI]) beams.push({ owner: e, x: e.x, y: e.y, len: 0, a: a + s, spin: 0.7, w: 8, dmg: 0.13 * normalHp(), flat: true, t: 4, warm: 0.8 }); } },
  buried: {},
  ysolde: { skill(e) { if (pastDue(e, 'wisps', 8)) for (const o of [-1.2, -0.4, 0.4, 1.2]) mShot(e, e.x, e.y, angTo(e, P) + o, 240, 0.12, { r: 8, home: 2, life: 3.2, kind: 'mmoth' }); } },
  quill: { tick(e) { e.force = 1.12; } },
  edrin: { dash(e) { e.edge = 1; }, basic(e) { if (!e.edge) return; e.edge = 0; mLine(e, e.x, e.y, angTo(e, P), 330, 22, 0.45, 0.18, { col: '#ffe0a8' }); } },
  halloran: { takes: e => e.arm || e.castT > 0 ? 0.7 : 1 },
  molten: { dash(e, x, y) { mFloor(e, 'fire', x, y, 40, 3, 0.022); } },
  vampiric: { struck(e) { e.mend(0.015); } },
  hale: { dash(e, x, y) { mLine(e, x, y, Math.atan2(e.y - y, e.x - x), 200, 12, 0.6, 0.12, { col: '#8fc4ee' }); } },
  corvane: { tick(e) { if (pastDue(e, 'late', 9)) mAround(e, 160, 1.2, 0.18, { col: '#ff9ab0', snd: 'gong' }); } },
  isham: { tick(e) { pastForce(e, dist(e, P) > 250 ? 0.2 : 0); } },
  merrow: { tick(e) { if (pastDue(e, 'cold', 7) && dist(e, P) < 260) { P.slow = Math.max(P.slow, 1.2); ringFx(e.x, e.y, 250, '#d3f0fa', 0.5, 6); } } },
  hasted: {}, shielding: {},   // set when it is made
  splitting: { tick(e) { if (e.split || e.hp > e.max / 2) return; e.split = 1; Snd.play('shatter'); for (let i = 0; i < 6; i++) mShot(e, e.x, e.y, i * TAU / 6, 250, 0.12, { r: 8, home: 1.6, life: 3, col: '#8dff9a' }); } },
  mortar: { tick(e) { if (pastDue(e, 'mortar', 6)) for (let i = 0; i < 3; i++) after(i * 0.3, () => mSpot(e, P.x + rand(-80, 80), P.y + rand(-80, 80), 55, 1, 0.13, { col: '#d58bff' }), e); } }
};
/** How hard it hits for its Oath, on top of the name that already helps it. */
const pastForce = (e, more) => { e.force = (pastNamed(e.look, 'quill') ? 1.12 : 1) * (1 + more); };
const pastEvery = (e, k, n) => (e[k] = (e[k] || 0) + 1) % n === 0;
/** The same for the Oath it had sworn, by the key in hero().oath. Each one keeps the idea of its core rule. */
const PAST_OATH = {
  sundial: { basic(e, x, y) { after(1.9, () => { ghosts.push({ x, y, t: 0.4, m: 0.4, face: e.face, col: '#b9a5ff' }); mShot(e, x, y, Math.atan2(P.y - y, P.x - x), 520, 0.12, { r: 6, col: '#b9a5ff' }); }, e); } },
  second: { dash(e) { ringFx(e.x, e.y, 200, '#b9a5ff', 0.5, 6); if (dist(e, P) < 200) P.slow = Math.max(P.slow, 0.8); for (let i = 1; i < 4; i++) e.cd[i] -= 1; } },
  rewind: { tick(e) { const l = e.trail || (e.trail = []); if (!l.length || gameT - l[l.length - 1].t > 0.25) l.push({ x: e.x, y: e.y, hp: e.hp, t: gameT }); while (l.length > 1 && gameT - l[1].t > 3) l.shift(); if (e.turned || e.hp > e.max * 0.08) return; e.turned = 1; const q = l[0]; e.hp = Math.min(e.max * 0.3, Math.max(e.hp, q.hp)); e.x = q.x; e.y = q.y; e.inv = 0.8; Snd.play('rewind'); ringFx(q.x, q.y, 130, '#e8d39a', 0.5, 7); num(q.x, q.y - 24, 'Not yet', '#e8d39a', 17); } },
  maw: { struck(e) { e.maw = gameT + 4; }, tick(e) { pastForce(e, e.maw > gameT ? 0.2 : 0); if (pastDue(e, 'haul', 8) && e.at.hauled) { bolt(e.x, e.y - 12, P.x, P.y - 12, '#ff9d4d'); mDrag(e, e.x, e.y, 90); Snd.play('chain'); } e.at.hauled = 1; } },
  anvil: { takes: () => 0.88, basic(e) { if (pastEvery(e, 'anvilN', 4)) mAround(e, 170, 0.75, 0.17, { col: '#ffd9a8', snd: 'boom' }); } },
  fracture: { skill(e) { if (P.slow > 0 || dist(e, P) < 140) mSpot(e, P.x, P.y, 85, 0.9, 0.16, { col: '#ffc27a', snd: 'boom' }); } },
  crucible: { skill(e) { const a = rand(TAU); for (let i = 0; i < 3; i++) after(0.5 + i * 0.3, () => mSpot(e, P.x + Math.cos(a) * (i - 1) * 90, P.y + Math.sin(a) * (i - 1) * 90, 62, 0.8, 0.13, { col: '#ffd06b', snd: 'boom' }), e); } },
  mire: { tick(e) { if (pastDue(e, 'mire', 6)) mFloor(e, 'spore', P.x, P.y, 95, 5, 0.018, { slow: 0.6 }); } },
  rot: { tick(e, m) { pastForce(e, 0.25); if (e.hp > e.max * 0.15) e.hp -= e.max * 0.006 * m; } },
  chime: { basic(e) { e.t *= 0.75; } },
  great: { basic(e) { if (pastEvery(e, 'tollN', 5)) mAround(e, 210, 1.05, 0.22, { col: '#ffe07a', snd: 'gong' }); } },
  clapper: { basic(e) { e.tense = Math.min(10, (e.tense || 0) + 2); }, skill(e) { const n = e.tense || 0; e.tense = 0; if (n > 3) mAround(e, 90 + n * 9, 0.7, 0.12 + n * 0.007, { col: '#fff6c8', snd: 'gong' }); } },
  bearer: { tick(e) { for (const z of mOwn(e, 'mlamp')) { if (z.ox === undefined) { z.ox = z.x - e.x; z.oy = z.y - e.y; } const x = lerp(z.x, e.x + z.ox, 0.06), y = lerp(z.y, e.y + z.oy, 0.06); if (!solidAt(x, y)) { z.x = x; z.y = y; } } }, basic(e) { if (pastEvery(e, 'lampN', 5) && mOwn(e, 'mlamp').length < 3) { const a = rand(TAU); mPlant(e, 'mlamp', e.x + Math.cos(a) * 110, e.y + Math.sin(a) * 110, 4, 12); } } },
  pyre: { skill(e) { mFloor(e, 'fire', P.x, P.y, 80, 3.5, 0.026); } },
  moth: { takes: () => 0.9, tick(e) { if (pastDue(e, 'moth', 7)) for (const o of [-0.8, 0.8]) mShot(e, e.x, e.y, angTo(e, P) + o, 230, 0.12, { r: 8, home: 2.1, life: 3.4, kind: 'mmoth' }); } },
  redactor: { tick(e) { pastForce(e, 0.35 * (1 - clamp(P.hp / P.st.maxHp, 0, 1))); } },
  ledger: { struck(e) { if (pastDue(e, 'write', 1.2)) mWrite(e, 1); } },
  palimpsest: { skill(e) { const x = P.x, y = P.y; after(0.6, () => mSpot(e, x, y, 90, 0.8, 0.14, { col: '#b18cff', snd: 'scratch' }), e); } },
  tailor: { skill(e) { const x = P.x, y = P.y; if (mPins(e)) mSpot(e, x, y, 95, 0.8, 0.14, { col: '#ff7fa8', snd: 'boom', on: sewn(e, 1) }); } },
  seam: { dash(e) { const x = e.x, y = e.y; ghosts.push({ x, y, t: 1.4, m: 1.4, face: e.face, col: '#ff7fa8' }); for (const t of [0.6, 1.2]) after(t, () => mShot(e, x, y, Math.atan2(P.y - y, P.x - x), 480, 0.12, { r: 7, kind: 'arrow', col: '#ffd3e0', on: sewn(e, 1) }), e); } },
  fray: { skill(e) { if (pastEvery(e, 'frayN', 5)) { for (let i = 1; i < 4; i++) e.cd[i] = Math.min(e.cd[i], 0.4 + i * 0.5); num(e.x, e.y - 24, 'loose ends', '#ffd3e0', 14); } } }
};
const pastParts = l => [...pastNames(l).map(k => PAST_NAME[k]), PAST_OATH[l.o]].filter(Boolean);
function pastHook(e, on, ...o) { for (const q of pastParts(e.look)) if (q[on]) q[on](e, ...o); }
/** Share of the harm that gets through: its own guards and names. */
const pastTakes = e => pastParts(e.look).reduce((k, q) => k * (q.takes ? q.takes(e) : 1), mOn(e, 'guard') ? 0.5 : mOn(e, 'stand') ? 0.6 : 1);
/** The Twice-Buried's name: it gets up once. */
function pastClimbs(e) {
  if (!pastNamed(e.look, 'buried') || e.climbed) return false; e.climbed = 1; e.hp = e.max * 0.25; e.inv = 1.2; num(e.x, e.y - 30, 'Buried, again', NAMES.buried.col, 18); Snd.play('seal'); burst(e.x, e.y, '#6a5a44', 50, 280, 5, 1, 300); mSpot(e, e.x, e.y, 170, 0.9, 0.2, { col: '#a9b6a0' }); return true;
}

/* ---------- What it gives back ---------- */
function pastDown(e) {
  if (e.shade) return shadeDown(e); const w = onWay(), f = w && w.fell; mirrorHush(e); if (!f) return; w.fell = null; if (w.done) Save.d.shards += f.v; else w.carry = (w.carry || 0) + f.v; const back = holdText(f.hold); for (const [k, n] of heldList(f.hold)) gainChase(k, n);
  const more = Math.round(f.v * PAST.bonus * (atl('reckon') ? 1.5 : 1) * f.k), n = Math.min(10, more); for (let i = 0; i < n; i++) { const a = rand(TAU), s = rand(60, 190); orbs.push({ kind: 'shard', x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 60, v: Math.floor(more / n) + (i < more % n ? 1 : 0) }); }
  if (!Save.d.fed) { Save.d.fed = 1; if (chance(PAST.echo * f.k)) dropEcho(e, f.l); if (chance(PAST.mat * f.k)) dropPastMat(e, f.l); }
  Save.write(); Snd.play('mythic', 0.2); flash(e.x, e.y, 340, '#9fe8ff', 0.5); ringFx(e.x, e.y, 150, '#9fe8ff', 0.7, 8); burst(e.x, e.y, '#f0ead8', 50, 320, 4, 0.9, 300); if (back) { toast(`Yours again: ${back}`, '#ffe2a0', 5); if (!w.done) Snd.play('clear'); } toast(f.v ? `Your ${fmt(f.v)} Soul ${f.v === 1 ? 'Shard is' : 'Shards are'} yours again` : 'You have laid yourself to rest', '#9fe8ff', 3.4);
}
const frags = () => Save.d.frags || (Save.d.frags = []);
function dropEcho(e, l) { const all = Object.keys(l.gear).flatMap(slot => l.gear[slot].map(a => ({ slot, a: a.slice() }))); if (!all.length) return; const q = pick(all); frags().push(q); num(e.x, e.y - 30, `Echoing Fragment, ${STATS[q.a[0]][0]}`, '#9fe8ff', 17); teach('echo'); }
/** Something of what it wore: for the Forge from its weapon, offhand or relic, ore from anything it wore as armour, a jewel from its ring. */
function dropPastMat(e, l) {
  const slot = pick(Object.keys(l.gear)), t = clamp(Math.floor(run.map.t / 4), 0, 4); if (!slot) return;
  if (slot === 'ring') orbs.push({ kind: 'jewel', id: pick(Object.keys(JEWELS)), q: t, x: e.x, y: e.y, vx: 60, vy: 60, t: 120, v: 1 }); else if (FAM_SLOTS.includes(slot)) { addMat('ore' + t, 3); num(e.x, e.y - 16, `+3 ${ORES[t].n}`, ORES[t].col, 16); } else dropMat(e.x, e.y, 3);
}
const fragText = q => `${STATS[q.a[0]][0]}, ${affTier(q.a)}`;
/** Where a fragment would go on an item: over the same affix if it is weaker, into free room, or over the weakest. -1 when it would do no good. */
function fragPlace(q, it) {
  if (!it || locked(it) || it.slot !== q.slot) return -1; const same = it.stats.findIndex(a => a[0] === q.a[0] && isAff(a)); if (same > 0) return it.stats[same][2] < q.a[2] && !isGilt(it, it.stats[same]) ? same : -1; if (it.stats.length - 1 < affixMax(it)) return it.stats.length;
  let b = -1; it.stats.forEach((a, i) => { if (isAff(a) && !isGilt(it, a) && (b < 0 || a[2] < it.stats[b][2])) b = i; }); return b;
}
function setFrag(i, it) { const q = frags()[i], at = q ? fragPlace(q, it) : -1; if (at < 0) return false; it.stats[at] = q.a.slice(); frags().splice(i, 1); recalc(it); gainSk('smithing', 120); return true; }

/* ---------- Having it erased ---------- */
function eraseRemnant() {
  const w = onWay(), c = PAST.erase(w.m.t); if (!w.fell) return; if (Save.d.shards < c) { Snd.play('deny', 0.3); toast(`You need ${fmt(c)} Soul Shards in the bank`, '#ffb06b', 2.6); return; }
  Save.d.shards -= c; w.fell = null; const e = remnantHere(); if (e) { mirrorEnd(e); foes = foes.filter(q => q !== e); } Save.write(); Snd.play('scratch'); Snd.play('seal'); toast('It is only you now', '#d9d2c2', 3);
}
/** For the pages where a map is opened. */
const pastNote = () => { const p = Save.d.past; return p ? `<p class="dim">Your Remnant waits in the first hall of the next map you open at tier ${p.t} or above.${p.v ? ` It holds ${fmt(p.v)} Soul ${p.v === 1 ? 'Shard' : 'Shards'}.` : ''}${heldList(p.hold).length ? ` <b class="dn1">It has the ${holdText(p.hold)}.</b>` : ''}</p>` : ''; };
for (const c in CLASSES) { FOES['remnant_' + c] = { n: 'Remnant', r: 15, cost: 12, sh: 0, heavy: true }; AI['remnant_' + c] = pastThink; }
Object.assign(LESSONS, {
  remnant: { t: 'Your Remnant', art: 'remnant_warden', p: () => ['When you fall in a map, someone gets up in your place. It holds the Soul Shards you were carrying, and it fights with the best gear, gems, names and skills you had in there.', 'Put it down to take them back, and a few more. While it stands the dead are a little faster. If you fall again it is replaced, and what it held is lost. The Namestone will erase it for a price.'] },
  echo: { t: 'An Echoing Fragment', art: 'npc_hessel', p: () => ['It remembers one affix from what your Remnant wore. Hessel can set it into another item of the same kind.', 'Open the Forge, pick an item, then Craft.'], go: ['To the Forge', 'forge'] }
});
