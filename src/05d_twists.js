/* =====================================================================
   5d. SKILL TWISTS: what they do. Words are in 02g_twists.js.
   A twist acts in one of five places: right after its skill is cast (TWIST_CAST), while a
   zone lasts (TWIST_ZONE), once per step (tickTwists), when a foe dies (twistKill), or inside
   the skill's own code, wherever that asks tw('skill.key').
   ===================================================================== */
/** Is this twist working right now? True while its skill is worn, high enough and twisted that way. */
const tw = k => P.tw[k];
/** What a hero picked for a skill: [place at rank 5, place at rank 10], as positions in TWISTS[id]. 4 is the rare one. */
const twistsOf = (id, h = hero()) => (h.tw && h.tw[id]) || [];
const ownsRare = id => !!(Save.d.twists && Save.d.twists[id]);
/** Twists that count at the skill's present rank. Picks are remembered through a refund. */
const twistsOn = (id, h = hero()) => TWISTS[id] ? twistsOf(id, h).filter((n, i) => n >= 0 && n !== null && TWISTS[id][n] && rankOf(id, h) >= TWIST_AT[i] && (n < 4 || ownsRare(id))) : [];
function twistBag(h) { const o = {}, on = wornIds(h); for (const id of on) if (id) for (const n of twistsOn(id, h)) o[id + '.' + TWISTS[id][n][0]] = 1; const j = wornCut(h); if (j && on.includes(j.s)) o[j.s + '.' + TWISTS[j.s][j.k][0]] = 1; return o; }
/** Places in the row for rank 5 (0) or rank 10 (1), the rare one last. */
const twistRow = (id, row) => [row * 2, row * 2 + 1, ...(ownsRare(id) ? [4] : [])];
const twistPicked = (id, row, h = hero()) => { const n = twistsOf(id, h)[row]; return twistRow(id, row).includes(n) ? n : null; };
/** Free to change in the Sanctuary; out in the field only an empty place can be filled. */
const canTwist = (id, row, n, h = hero()) => { const at = twistPicked(id, row, h), home = !run || inHub(); return rankOf(id, h) >= TWIST_AT[row] && twistRow(id, row).includes(n) && at !== n && (home || (at === null && !(n === 4 && twistPicked(id, 1 - row, h) === 4))); };
function setTwist(id, row, n) {
  const h = hero(); if (!canTwist(id, row, n, h)) return false; const t = twistsOf(id, h).slice(); for (let i = 0; i < 2; i++) if (t[i] === undefined) t[i] = null;
  if (n === 4 && t[1 - row] === 4) t[1 - row] = null; t[row] = n; (h.tw = h.tw || {})[id] = t; if (run && P && P.cls === Save.d.cls) computeStats(); return true;
}
/** Skills worn or learned that still have a twist to pick. */
const twistsWaiting = (h = hero()) => Object.keys(h.sk).filter(id => TWISTS[id] && TWIST_AT.some((r, row) => h.sk[id] >= r && twistPicked(id, row, h) === null));

/* ---------- Rare Twists: found once, kept by the whole save file ---------- */
function rareLeft() { return Object.keys(TWISTS).filter(id => !ownsRare(id) && !orbs.some(o => o.kind === 'twist' && o.id === id)); }
/** Half the time it is for a skill the hero wears. */
function dropTwist(x, y) { const l = rareLeft(), w = l.filter(id => P.kit.includes(id)), id = pick(w.length && chance(0.5) ? w : l); if (id) orbs.push({ kind: 'twist', id, x, y, vx: rand(-120, 120), vy: rand(-120, 120), t: 120, v: 1 }); }
function takeTwist(id) { (Save.d.twists = Save.d.twists || {})[id] = 1; Snd.play('mythic', 0.2); toast(`Rare Twist for ${ABIL[id].n}: ${TWISTS[id][4][1]}`, '#ffb3e6', 3.4); teach('rare'); }

/* ---------- Shared pieces ---------- */
/** Send one enemy shot back at the nearest foe. */
function turnShot(s, col = '#ffffff') {
  const n = nearFoe(s.x, s.y, 520), a = n ? angTo(s, n) : Math.atan2(-s.vy, -s.vx), v = Math.max(360, hypot(s.vx, s.vy) * 1.3);
  Object.assign(s, { mine: true, ab: srcAb, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: 12, hit: new Set(), pierce: 0, life: 1.8, home: 0, on: null, kind: 'shard', r: 9, col, by: null }); burst(s.x, s.y, col, 6, 170);
}
/** Enemy shots that pass test(s): break them, or turn them. Returns how many. */
function stopShots(test, turn, col = '#ffffff') { let n = 0; for (const s of shots) if (!s.mine && !s.dead && test(s)) { n++; if (turn) turnShot(s, col); else { s.dead = true; burst(s.x, s.y, col, 6, 120, 2.5, 0.3); } } if (n) Snd.play(turn ? 'clank' : 'ding', 0.08); return n; }
const within = (o, r) => s => hypot(s.x - o.x, s.y - o.y) < r + s.r;
/** Move a light foe toward a point without crossing walls. */
function tug(e, x, y, d) { if (e.boss || e.heavy || e.dead) return; const q = hypot(x - e.x, y - e.y); if (q > 6) moveBody(e, (x - e.x) / q * Math.min(d, q), (y - e.y) / q * Math.min(d, q), Math.min(e.r, 22)); }
const chillFor = (e, t) => { e.chill = Math.max(e.chill, t); };
const alsoOn = (s, f) => { const was = s.on; s.on = e => { if (was) was(e); f(e); }; };
/** Creep a zone toward the nearest foe. */
function stalk(z, reach, v, dt, gap = 8) { const n = nearFoe(z.x, z.y, reach); if (!n || dist(n, z) < gap) return; const a = angTo(z, n), x = z.x + Math.cos(a) * v * dt, y = z.y + Math.sin(a) * v * dt; if (!solidAt(x, y)) { z.x = x; z.y = y; } }
/** A stripe on the floor that slows, or sets alight. */
const stripe = (x, y, x2, y2, w, t, col, o) => zones.push(Object.assign({ type: 'stripe', ab: srcAb, x, y, x2, y2, w, r: w, t, m: t, age: 0, col }, o));
const field = (x, y, r, t) => zones.push({ type: 'stasis', ab: srcAb, x, y, r, t, m: t, age: 0, small: 1 });
const bitOfGlass = (x, y, a, o) => shots.push(Object.assign({ mine: true, ab: srcAb, x, y, vx: Math.cos(a) * 460, vy: Math.sin(a) * 460, a, r: 8, life: 0.42, hit: new Set(), dmg: 5, col: '#ffffff', kind: 'shard', pierce: 1, kb: 40 }, o));
/** Send a few shots out in a ring. */
const spatter = (x, y, n, a0, o) => { for (let i = 0; i < n; i++) bitOfGlass(x, y, a0 + i / n * TAU, o); };

/* ---------- Right after a cast. o: where the hero stood (x, y), aim, new zones z and shots s ---------- */
const TWIST_CAST = {
  stasis({ z: [z] }) { if (tw('stasis.walk')) { z.walk = 1; z.r *= 0.8; } if (tw('stasis.hold')) { z.t = z.m = z.t * 2; z.r *= 0.8; } },
  rewind({ i }) {
    const s = P.snap; if (P.mark && !P.mark.hp) P.mark.hp = P.hp; if (!s || s.t !== gameT) return; const here = { x: P.x, y: P.y };
    if (tw('rewind.road')) { beams.push({ fx: true, x: s.x, y: s.y, x2: P.x, y2: P.y, w: 22, col: '#ffd66b', t: 0.45, m: 0.45 }); lineHit(s.x, s.y, P.x, P.y, 30, 12, { col: '#ffd66b' }); }
    if (tw('rewind.thaw')) for (const q of [s, here]) field(q.x, q.y, 84 * AR(), 3);
    if (tw('rewind.clear')) for (const q of [s, here]) { ringFx(q.x, q.y, 190, '#ffffff', 0.5, 3); stopShots(within(q, 190), false, '#e8d39a'); }
    if (tw('rewind.undo') && s.hp > P.hp) { const h = s.hp - P.hp; P.hp = Math.min(P.st.maxHp, s.hp); num(P.x, P.y - 18, 'undone +' + Math.round(h), '#7dff9a', 18); }
    if (tw('rewind.again') && !s.again) { P.mark = { x: s.x, y: s.y, t: 3, again: 1 }; P.cd[i] = P.cdm[i] = 0.35; }
  },
  sand({ z: [z] }) { if (tw('sand.quick')) { z.t = z.m = 1.5; z.fall = 1.9; } if (tw('sand.drift')) z.drift = 1; },
  split() { P.splitAt = tw('split.stay') ? splitSpot(true) : null; P.splitMax = P.split; },
  anchor({ s }) { for (const q of s) q.hook = 1; },
  well({ z: [z], aim, i, A }) {
    if (tw('well.vast')) { z.r *= 1.4; z.t = z.m = 2.9; z.k *= 1.05; }
    const all = [z]; if (tw('well.pair')) { const dx = -Math.sin(aim) * 58, dy = Math.cos(aim) * 58, two = Object.assign({}, z); Object.assign(z, { r: z.r * 0.65, k: z.k * 0.55 }); Object.assign(two, { r: z.r, k: z.k, x: z.x - dx, y: z.y - dy }); z.x += dx; z.y += dy; zones.push(two); all.push(two); }
    if (tw('well.roll')) for (const q of all) { q.vx = Math.cos(aim) * 95; q.vy = Math.sin(aim) * 95; }
    if (tw('well.throw') && !P.wells) { P.wells = { all, at: gameT, i, cd: A.cd }; P.cd[i] = P.cdm[i] = 0.3; }
  },
  bulwark() { if (tw('bulwark.brief')) P.bulwark *= 0.5; },
  crash({ aim }) {
    const r = 215 * AR(), x = P.x, y = P.y;
    if (tw('crash.fence')) { const d = Math.max(20, Math.min(r * 0.62, rayDist(x, y, aim, r) - 16)); after(0.12, () => zones.push({ type: 'fence', x: x + Math.cos(aim) * d, y: y + Math.sin(aim) * d, r: 58, a: aim, t: 3, m: 3, age: 0 })); }
    if (tw('crash.crack')) after(0.5, () => { const d = rayDist(x, y, aim, 340), x2 = x + Math.cos(aim) * d, y2 = y + Math.sin(aim) * d; stripe(x, y, x2, y2, 20, 0.7, '#ffb06b', { crack: 1 }); Snd.play('slam', 0.05); shake(6); for (let k = 1; k < 8; k++) burst(lerp(x, x2, k / 7), lerp(y, y2, k / 7), '#8a7a62', 7, 260, 4, 0.5, 400); lineHit(x, y, x2, y2, 28, 8, { col: '#ffd9a8' }); });
  },
  spin() { P.spinAdd = 0; },
  stand({ i }) {
    const got = near(P.x, P.y, 320 * AR()); P.stoodUp = 0;
    if (tw('stand.stones')) { P.stand += 0.5 * Math.min(8, got.length); P.stones = Math.min(8, got.length); } else P.stones = 0;
    if (tw('stand.tied')) for (const e of got) if (!e.boss && !e.heavy) e.tied = gameT + 3;
    if (tw('stand.answer')) P.standAb = i;
    if (tw('stand.post')) { zones.push({ type: 'post', ab: i, x: P.x, y: P.y, r: 125, t: P.stand + 3, m: P.stand + 3, age: 0 }); P.stand = 0.1; }
  },
  spore({ z: [z] }) {
    if (tw('spore.seek')) { z.seek = 1; z.k = 0.5; }
    if (tw('spore.grow')) { const s = spot(340); z.x = s.x; z.y = s.y; z.vx = z.vy = 0; z.grow = z.r; z.r *= 0.55; z.k = 0.65; }
  },
  bitter() {
    if (tw('bitter.gulp')) { heal(P.st.maxHp * 0.15); P.bitter *= 0.5; }
    if (tw('bitter.spill')) { ringFx(P.x, P.y, 112 * AR(), '#a8f04a', 0.35, 6); puddle('acid', P.x, P.y, 112 * AR()); for (const e of near(P.x, P.y, 112 * AR())) poison(e, 3); }
    if (tw('bitter.gather')) zones.filter(q => q.type === 'puddle' && !q.gone && dist(q, P) < 300).slice(0, 8).forEach((q, n) => { q.gone = true; q.t = 0; bolt(q.x, q.y, P.x, P.y - 12, FLASK[q.el].col); after(n * 0.06, () => { heal(P.st.maxHp * 0.02, n > 0); burst(P.x, P.y - 12, FLASK[q.el].col, 6, 120); }); });
  },
  peal({ aim }) {
    if (!tw('peal.echo')) return; const x = P.x, y = P.y, k = P.k, q = pealShape();
    after(0.5, () => { Snd.play('gong', 0.1); for (let i = 0; i < 2; i++) after(i * 0.06, () => zones.push({ type: 'arc', x, y, r: q.r, a: aim, half: q.half, t: 0.3, m: 0.3, age: 0, back: 1 })); for (const e of near(x, y, q.r)) if (Math.abs(angDiff(aim, Math.atan2(e.y - y, e.x - x))) < q.half + 0.12) hitFoe(e, 32 * 0.2 * k, { col: '#ffe07a', ang: aim + Math.PI, kb: 120 }); });
  },
  note({ z: [z], aim }) { if (tw('note.stay')) { z.stay = 1; z.a0 = aim; } z.bn = P.beatN; },
  hush() {
    const q = hushShape(), n = P.hushed || 0; if (tw('hush.pocket')) dome(P.x, P.y, q.r * 0.6, 3, '#fff6c8');
    if (tw('hush.swallow')) for (let k = 0; k < Math.min(8, n); k++) seeker(P.x, P.y, 6, { col: '#fff6c8', kind: 'shard', r: 9 });
    if (tw('hush.edge')) for (const e of near(P.x, P.y, q.r)) if (!e.boss && !e.heavy) { const a = angTo(P, e), d = rayDist(P.x, P.y, a, q.r); e.pull = { t: 0.22, x: P.x + Math.cos(a) * (d - 20), y: P.y + Math.sin(a) * (d - 20) }; }
    if (tw('hush.rest')) P.always = gameT + 3;
  },
  round({ i }) { P.orbitAdd = 0; if (tw('round.swing')) P.orbitK *= 0.76; if (tw('round.fourth')) { P.orbitN++; P.orbitK *= 0.9; } },
  lamp({ z: [z] }) {
    if (tw('lamp.giant')) { for (const q of mine('lamp')) if (q !== z) q.t = Math.min(q.t, 0.01); z.giant = 1; z.burnT = 0; }
  },
  drawn({ s, x, y, aim }) {
    s.forEach((q, n) => { if (tw('drawn.meet')) { q.meet = { x: P.ax, y: P.ay }; q.dmg *= 0.75; } if (tw('drawn.back')) q.back = 1; if (tw('drawn.scent')) q.scent = 1; if (tw('drawn.pin')) alsoOn(q, e => { if (q.pinned || e.boss || e.heavy) return; q.pinned = e; const d = rayDist(e.x, e.y, q.a, 230) - 18; if (d > 10) { e.pull = { t: 0.3, x: e.x + Math.cos(q.a) * d, y: e.y + Math.sin(q.a) * d }; stunFoe(e, 0.4); } }); });
    if (tw('drawn.trail')) { const d = rayDist(x, y, aim, 520); stripe(x, y, x + Math.cos(aim) * d, y + Math.sin(aim) * d, 13, 1.2, '#5fe8b0', { burns: 1 }); }
  },
  moths({ s, x, y }) {
    if (tw('moths.great')) { for (const q of s.slice(1)) q.dead = true; const n = s.length; Object.assign(s[0], { great: 1, x, y, r: 24, pierce: 1e6, life: 4, dmg: s[0].dmg * (0.6 + 0.08 * (n - 5)), again: 1, seek: 4.2 }); s = [s[0]]; const q = s[0]; q.full = q.dmg; q.on = e => { if (q.dmg === q.full) lit(2)(e); q.dmg *= 0.5; }; }
    s.forEach((q, n) => {
      if (tw('moths.orbit') && !q.great) { q.dmg *= 0.85; q.tame = 0.6 + n * 0.37; q.wait = q.seek; q.seek = 0; q.life = 9; }
      if (tw('moths.nectar')) alsoOn(q, () => { if (!offCd('nectar', 0.12)) return; bolt(q.x, q.y, P.x, P.y - 12, '#ffe2a0'); heal(P.st.maxHp * 0.006, true); gainRes(0.015); });
      if (tw('moths.pale') && n % 2) { q.col = '#ffffff'; q.pale = 1; alsoOn(q, e => stunFoe(e, 0.7)); }
    });
    if (tw('moths.pale') && tw('moths.great')) alsoOn(s[0], e => stunFoe(e, 0.35));
  },
  wick({ x, y }) {
    const r = 105 * AR(), land = P.dash ? { x: x + P.dash.vx * 0.12, y: y + P.dash.vy * 0.12 } : { x: P.x, y: P.y };
    if (tw('wick.carry')) near(x, y, 115).forEach((e, i) => { if (e.boss || e.heavy) return; bolt(x, y - 8, land.x, land.y - 8, '#5fe8b0'); const q = { x: P.dash ? x : land.x, y: P.dash ? y : land.y }, a = i * 2.4; if (P.dash) moveBody(q, land.x - x, land.y - y, 16); moveBody(q, Math.cos(a) * 58, Math.sin(a) * 58, 16); e.x = q.x; e.y = q.y; e.pull = null; e.kx = e.ky = 0; stunFoe(e, 0.6); });
    if (tw('wick.leave') && !mine('lamp').some(z => hypot(z.x - x, z.y - y) < 60)) plantZone({ type: 'lamp', x, y, r: 15, t: 18 }, lampMax());
    if (tw('wick.after')) after(1, () => { for (const q of [{ x, y }, land]) pop(q.x, q.y, r, 5.5, '#5fe8b0', { proc: false, fn: lit(2) }); });
    if (tw('wick.veil')) { P.inv = Math.max(P.inv, 1.3); P.veil = 1.3; }
  },
  night() {
    if (tw('night.dusk')) P.night = 12;
    if (tw('night.tide')) { for (const z of mine('lamp')) z.t = 18; for (const s of [1, -1]) { const a = P.aim + s * 1.2, d = Math.max(18, rayDist(P.x, P.y, a, 135) - 16); asSkill('lamp', () => plantZone({ type: 'lamp', x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: 15, t: 18 }, lampMax())); flash(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 130, '#5fe8b0', 0.3); } }
  },
  strike({ x, y, aim }) {
    const w = strikeShape(), d = rayDist(x, y, aim, w.len), x2 = x + Math.cos(aim) * d, y2 = y + Math.sin(aim) * d, k = P.k;
    if (tw('strike.back')) after(0.45, () => { beams.push({ fx: true, x: x2, y: y2, x2: x, y2: y, w: 9, col: '#ffffff', t: 0.3, m: 0.3 }); Snd.play('scratch'); Snd.play('lance', 0.1); lineHit(x2, y2, x, y, w.w, 13 * k, { col: '#c9adff' }); });
    if (tw('strike.smear')) stripe(x, y, x2, y2, w.w * 0.7, 3, '#6a4bb8', { ink: 1 });
  },
  print({ z: [z] }) { if (tw('print.poster')) { z.r *= 1.4; z.slow = 1; } if (tw('print.turn')) z.turns = z.t / 2; if (tw('print.bind')) z.bound = new Set(); z.mine = 1; },
  blot({ z: [z] }) {
    if (tw('blot.creep')) { z.t = 4.8; z.creep = 1; }
    if (tw('blot.sink')) for (const e of near(z.x, z.y, z.r)) stunFoe(e, 0.7);
    if (tw('blot.drops')) spatter(z.x, z.y, 5, z.seed, { dmg: 3, col: '#b18cff', on: e => write(e, 1) });
  },
  carbon() { if (tw('carbon.seal')) near(P.x, P.y, 360).filter(e => !e.let).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 3).forEach(e => { bolt(P.x, P.y - 12, e.x, e.y - 10, '#b18cff'); write(e, 1); }); },
  redink({ hp }) {
    if (tw('redink.theirs')) { const e = near(P.x, P.y, 340).find(q => q.let >= 5); if (e) { P.hp = hp; num(P.x, P.y - 16, 'they paid', '#c9adff', 14); bolt(e.x, e.y - 10, P.x, P.y - 12, '#ff5a6e'); hitFoe(e, 20, { col: '#ff5a6e' }); hp = 0; } }
    if (tw('redink.deep')) { P.red = 10; if (hp) { const d = Math.min(P.hp - 1, P.st.maxHp * 0.1); P.hp -= d; num(P.x, P.y - 18, '-' + Math.round(d), '#ff5a6e', 16); } }
    if (tw('redink.open')) pop(P.x, P.y, 145 * AR(), 22, '#e0304a', { proc: false, kb: 120, fn: e => write(e, 1) }); // Red Ink writes twice
  }
};
/** Casts that a twist handles in full. Return true to skip the usual one. */
const TWIST_PRE = {
  well(A) {
    const W = P.wells; if (!W || gameT - W.at < 0.25) return false; const all = W.all.filter(z => z.t > 0); P.wells = null; if (!all.length) return false;
    const s = spot(320), cx = all.reduce((n, z) => n + z.x, 0) / all.length, cy = all.reduce((n, z) => n + z.y, 0) / all.length;
    for (const z of all) { bolt(z.x, z.y, z.x + s.x - cx, z.y + s.y - cy, '#ff9d4d'); z.x += s.x - cx; z.y += s.y - cy; z.t = z.m; }
    Snd.play('chain'); Snd.play('well'); shake(5); setCd(srcAb, A.cd); return true;
  }
};
for (const id in TWISTS) {
  const base = CAST[id];
  CAST[id] = A => {
    const pre = TWIST_PRE[id]; if (pre && pre(A)) return; const x = P.x, y = P.y, hp = P.hp, aim = P.aim, zs = new Set(zones), ss = new Set(shots), i = srcAb;
    const r = base(A); if (r === false || !twistsAny(id)) return r; TWIST_CAST[id] && TWIST_CAST[id]({ A, x, y, hp, aim, i, z: zones.filter(q => !zs.has(q)), s: shots.filter(q => !ss.has(q)) }); return r;
  };
}
const twistsAny = id => TWISTS[id].some(t => P.tw[id + '.' + t[0]]);

/* ---------- Shapes that twists change, shared by rules and drawing ---------- */
const pealShape = () => { const r = 250 * AR(); return tw('peal.all') ? { r: r * 0.72, half: Math.PI, k: 0.9 } : tw('peal.far') ? { r: r * 1.6, half: 0.32, k: 1.05 } : { r, half: 0.66, k: 1 }; };
const hushShape = () => tw('hush.close') ? { r: 235 * AR() * 0.6, more: 1 } : { r: 235 * AR(), more: 0 };
const strikeShape = () => tw('strike.broad') ? { len: 150, w: 72, t: 0.1 } : { len: 300, w: 40, t: 0.2 };
const spinReach = () => tw('spin.far') ? 1.45 : 1;
/** A shelter no enemy shot survives in. */
const dome = (x, y, r, t, col) => zones.push({ type: 'dome', x, y, r, t, m: t, age: 0, col });

/* ---------- While a zone lasts ---------- */
const TWIST_ZONE = {
  stasis(z, dt) {
    if (z.walk) { z.x = P.x; z.y = P.y; } if (z.small) return;
    if (tw('stasis.tide')) for (const e of near(z.x, z.y, z.r)) tug(e, z.x, z.y, 62 * dt);
    if (tw('stasis.turn')) for (const s of shots) if (!s.mine && within(z, z.r)(s) && (s.held = (s.held || 0) + dt) > 0.45) turnShot(s, '#8beaff');
    if (z.t <= 0 && tw('stasis.snap') && !z.inferno) { ringFx(z.x, z.y, z.r, '#ffffff', 0.45, 8); flash(z.x, z.y, z.r * 1.5, '#8beaff', 0.3); Snd.play('shatter'); for (const e of near(z.x, z.y, z.r)) { freezeFoe(e, 1.2); burst(e.x, e.y, '#c9f6ff', 8, 160, 3); } }
  },
  sand(z, dt) {
    if (z.drift) stalk(z, 340, 72, dt); if (z.t > 0) return;
    if (tw('sand.dune')) zones.push({ type: 'dune', ab: z.ab, x: z.x, y: z.y, r: z.r * 1.1, t: 4, m: 4, age: 0, seed: z.seed });
    if (tw('sand.glass')) spatter(z.x, z.y, 6, z.seed, { dmg: 9 * (z.k || 1), col: '#fff0c0', pierce: 3, life: 0.5, r: 10 });
    if (tw('sand.turned') && !z.turned) { const s = spot(420); bolt(z.x, z.y, s.x, s.y, '#e8d39a'); zones.push({ type: 'sand', ab: z.ab, x: s.x, y: s.y, r: z.r, t: z.m, m: z.m, age: 0, tick: 0, seed: rand(99), k: 0.2, fall: z.fall, drift: z.drift, turned: 1 }); }
  },
  well(z, dt) {
    if (z.vx) { const x = z.x + z.vx * dt, y = z.y + z.vy * dt; if (solidAt(x, y)) z.vx = z.vy = 0; else { z.x = x; z.y = y; } }
    if (z.t <= 0 && tw('well.shards')) spatter(z.x, z.y, 8, z.age, { dmg: 4 * z.k, col: '#ffb06b', pierce: 2, r: 10, life: 0.5 });
  },
  puddle(z, dt) {
    if (z.gone) return; const S = P.tw;
    if (z.el === 'frost') {
      if (S['frost.mirror']) stopShots(within(z, z.r), true, '#c9f6ff');
      if (S['frost.solid'] && z.solid) for (const e of near(z.x, z.y, z.r - 6)) if (!(e.iceT > gameT)) { e.iceT = gameT + 3; freezeFoe(e, 0.7); burst(e.x, e.y, '#dff8ff', 10, 170, 3); Snd.play('shatter', 0.1); }
    } else if (z.spits && (z.spitT = (z.spitT === undefined ? 0.6 : z.spitT) - dt) <= 0) { z.spitT = 1; const n = nearFoe(z.x, z.y, 280); if (n) { const a = angTo(z, n); bitOfGlass(z.x, z.y, a, { dmg: 6, col: '#ffb03a', pierce: 0, life: 0.7, on: lit(2) }); burst(z.x, z.y, '#ffb03a', 8, 180, 3, 0.4, -100); } }
  },
  spore(z, dt) {
    if (z.seek) { const n = nearFoe(z.x, z.y, 460); if (n) { const a = angTo(z, n), v = dist(n, z) < 20 ? 0 : 82, f = 1 - Math.exp(-dt * 3); z.vx = lerp(z.vx, Math.cos(a) * v, f); z.vy = lerp(z.vy, Math.sin(a) * v, f); } }
    if (z.grow) z.r = Math.min(z.grow * 1.1, z.r + z.grow * 0.11 * dt);
    if (tw('spore.rain')) { z.drip -= dt * 0.8; if (chance(dt * 26)) { const a = rand(TAU), q = z.r * Math.sqrt(Math.random()); parts.push({ x: z.x + Math.cos(a) * q, y: z.y + Math.sin(a) * q - 60, vx: 0, vy: 220, col: '#c4ff5e', size: 3, t: 0.3, m: 0.3, grav: 0 }); } }
    if (tw('spore.choke')) for (const e of near(z.x, z.y, z.r)) chillFor(e, 0.3);
  },
  bell(z, dt) {
    if (z.fly > 0) { z.fly -= dt; const x = z.x + z.vx * dt, y = z.y + z.vy * dt; if (solidAt(x, y)) z.fly = 0; else { z.x = x; z.y = y; } if (z.fly <= 0) { Snd.play('clank'); Snd.play('gong', 0.1); shake(5); ringBell(z, 24, 115); } }
    else if (tw('plant.walk') && z.t > 0.1) stalk(z, 420, 40, dt, 46);
    if (z.t <= 0 && tw('plant.fall')) { const ab = srcAb; Snd.play('gong', 0.3); pop(z.x, z.y, 105 * AR(), 22, '#ffe07a', { proc: false, kb: 130 }); burst(z.x, z.y, '#a07a3c', 22, 320, 4, 0.6, 400); srcAb = ab; }
  },
  note(z) {
    const L0 = noteLines(z), on = s => L0.some(([a, b]) => segDist(s.x, s.y, a.x, a.y, b.x, b.y) < 13 + s.r);
    if (tw('note.cut')) stopShots(on, false, '#ffe07a');
    if (tw('note.drag')) for (const e of foes) if (awake(e) && on(e)) chillFor(e, 0.4);
    if (tw('note.choir') && z.bn !== P.beatN) { z.bn = P.beatN; z.flare = gameT + 0.2; Snd.play('gong', 0.15); for (const e of foes.slice()) if (awake(e) && on(e)) hitFoe(e, 7 * z.k, { col: '#fff6c8' }); }
  },
  lamp(z, dt) {
    if (z.giant && (z.burnT -= dt) <= 0 && z.t > 0) { z.burnT = 0.3; const n = P.night > 0 ? 2 : 1; for (const e of near(z.x, z.y, giantReach())) { e.burn = Math.max(e.burn, 1); hitFoe(e, 7 * n, { dot: true, proc: true, col: '#5fe8b0' }); } }
    if (tw('lamp.swallow') && !z.fed && z.t > 0) { let one = false; stopShots(s => !one && within(z, 34)(s) && (one = true), false, '#5fe8b0'); if (one) { z.fed = 1; z.rung = 0.35; flash(z.x, z.y, 150, '#c8ffe6', 0.3); } }
    if (z.t <= 0 && tw('lamp.spill') && !z.spilt) { z.spilt = 1; embers(z.x, z.y, 46, 1.2); burst(z.x, z.y, '#ffb03a', 14, 200, 3); }
  },
  page(z, dt) {
    if (!z.mine) return; if (z.slow && z.tick === 0.5) z.tick = 0.62;
    if (z.turns && z.t < z.turns) { z.turns = 0; const n = nearFoe(P.x, P.y, 520); if (n) { bolt(z.x, z.y, n.x, n.y, '#ded4ba'); burst(z.x, z.y, '#ded4ba', 20, 220, 4); z.x = n.x; z.y = n.y; z.age = 0; Snd.play('scratch'); ringFx(z.x, z.y, z.r, '#b18cff', 0.3, 5); } }
    if (z.bound) for (const e of near(z.x, z.y, z.r)) if (!z.bound.has(e)) { z.bound.add(e); stunFoe(e, 0.8); burst(e.x, e.y, '#b18cff', 10, 150, 3); }
    if (z.t <= 0 && tw('print.bill')) for (const e of near(z.x, z.y, z.r)) if (e.let >= 5) { bolt(e.x, e.y - 220, e.x, e.y - 10, '#c9adff'); Snd.play('shatter', 0.1); hitFoe(e, 30 * z.k, { col: '#c9adff' }); }
  },
  blot(z, dt) {
    if (z.creep) { stalk(z, 380, 58, dt, 12); if ((z.wr = (z.wr === undefined ? 1.2 : z.wr) - dt) <= 0) { z.wr = 1.2; for (const e of near(z.x, z.y, z.r)) write(e, 1); } for (const e of near(z.x, z.y, z.r)) chillFor(e, 0.4); }
    if (z.t <= 0 && tw('blot.dry')) { srcAb = slotOf('blot'); pop(z.x, z.y, z.r * 1.05, 12, '#b18cff', { proc: false, kb: 200 }); }
  },
  /* Zones only twists make */
  dome(z) { stopShots(within(z, z.r), false, z.col); },
  fence(z, dt) { const c = Math.cos(z.a + 1.57) * 48, s = Math.sin(z.a + 1.57) * 48; stopShots(q => segDist(q.x, q.y, z.x - c, z.y - s, z.x + c, z.y + s) < 12 + q.r, false, '#ffd9a8'); },
  dune(z) { for (const e of near(z.x, z.y, z.r)) chillFor(e, 0.3); },
  stripe(z) { if (z.crack) return; for (const e of foes) if (awake(e) && segDist(e.x, e.y, z.x, z.y, z.x2, z.y2) < z.w + e.r) { if (z.burns) e.burn = Math.max(e.burn, 1.2); else chillFor(e, 0.1); } },
  post(z) { if (dist(z, P) < z.r) P.stand = Math.max(P.stand, 0.12); },
  hand(z) { const was = z.sw || 0, now = (1 - z.t / z.m) * TAU; z.sw = now; for (const e of near(z.x, z.y, z.r)) { const a = (angTo(z, e) - z.a + TAU * 2) % TAU; if (a >= was && a < now) hitFoe(e, 9, { col: '#e8d39a' }); } }
};
for (const k in TWIST_ZONE) { const base = ZONE[k], f = TWIST_ZONE[k]; ZONE[k] = base ? (z, dt) => { base(z, dt); f(z, dt); } : f; }
const giantReach = () => 150 * P.st.area;

/* ---------- Once per step ---------- */
function tickTwists(dt) {
  const W = P.was || (P.was = {}), done = k => { const over = W[k] > 0 && !(P[k] > 0); W[k] = P[k]; return over; };
  for (const k of ['brace', 'veil']) if (P[k] > 0) P[k] -= dt;
  if (P.wells && !P.wells.all.some(z => z.t > 0)) { const q = P.wells; P.wells = null; if (P.kit[q.i] === 'well') { setCd(q.i, q.cd); P.cd[q.i] = Math.max(0.3, P.cd[q.i] - (gameT - q.at)); } }
  // Things that happen when a steady effect runs out
  if (done('split') && tw('split.burst')) asSkill('split', () => { for (const s of W.selves || []) pop(s.x, s.y, 130 * AR(), 17, '#b9a5ff', { proc: false, kb: 160 }); }); if (P.split > 0) W.selves = splitSpots();
  if (done('spin') && tw('spin.loose')) asSkill('spin', () => { const s = spot(320); beams.push({ fx: true, x: P.x, y: P.y, x2: s.x, y2: s.y, w: 9, col: '#ffb06b', t: 0.25, m: 0.25 }); Snd.play('chain'); after(0.16, () => { Snd.play('slam'); pop(s.x, s.y, 98 * AR(), 26, '#ffb06b', { proc: false, kb: 180 }); }); });
  if (done('stand') && tw('stand.answer') && !P.dead) asSkill('stand', () => { Snd.play('slam'); pop(P.x, P.y, 165 * AR(), 24, '#ffb06b', { proc: false, kb: 220 }); burst(P.x, P.y, '#8a7a62', 30, 340, 4, 0.6, 400); });
  if (done('orbit') && tw('round.loose')) asSkill('round', () => { for (const s of W.notes || []) seeker(s.x, s.y, 17 * P.orbitK, { col: '#ffe07a', kind: 'shard', r: 10 }); }); if (P.orbit > 0) W.notes = Array.from({ length: P.orbitN }, (_, i) => orbitAt(i));
  if (done('night') && tw('night.dawn')) asSkill('night', () => { for (const z of mine('lamp')) { z.rung = 0.35; pop(z.x, z.y, 128 * AR(), 28, '#fff0c0', { proc: false, fn: lit(3) }); } flash(P.x, P.y, 700, '#ffe9b0', 0.6); });
  if (done('carbon') && tw('carbon.ash')) for (const e of foes.slice()) if (awake(e) && e.let > 0 && dist(e, P) < 580) asSkill('carbon', () => { ringFx(e.x, e.y, 46, '#ff8a4a', 0.35, 5); burst(e.x, e.y, '#ff8a4a', 16, 220, 3.5, 0.6, -120); lit(3)(e); hitFoe(e, 16, { col: '#ff8a4a' }); });
  if (done('red') && tw('redink.rest') && !P.dead) { heal(P.st.maxHp * 0.1); ringFx(P.x, P.y, 60, '#ff9aa6', 0.4, 5); }
  // While they last
  if (P.split > 0 && tw('split.shade')) for (const s of splitSpots()) stopShots(within(s, 26), false, '#b9a5ff');
  if (P.bulwark > 0 && tw('bulwark.shove') && offCd('shove', 0.12)) { let n = 0; for (const e of near(P.x, P.y, 72)) if (!e.boss && !e.heavy) { const a = angTo(P, e); e.kx += Math.cos(a) * 330; e.ky += Math.sin(a) * 330; n++; } if (n) ringFx(P.x, P.y, 78, '#ffd9a8', 0.2, 4); }
  if (P.spin > 0) { if (tw('spin.clear')) stopShots(within(P, 130 * P.st.area * spinReach()), false, '#ffd9a8'); if (tw('spin.draw')) for (const e of near(P.x, P.y, 230 * P.st.area)) if (dist(e, P) > 60) tug(e, P.x, P.y, 150 * dt); }
  if (P.orbit > 0 && tw('round.guard')) for (let i = 0; i < P.orbitN; i++) stopShots(within(orbitAt(i), 20), false, '#ffe07a');
  if (tw('stand.tied')) for (const e of foes) if (e.tied > gameT && !e.dead && dist(e, P) > 130) tug(e, P.x, P.y, 420 * dt);
  if (P.bitter > 0 && tw('bitter.trail') && P.moveT > 0 && offCd('boots', 0.4)) asSkill('bitter', () => { const z = zones.length; puddle('acid', P.x, P.y, 36 * AR()); if (zones.length > z) zones[z].t = 2.2; });
  if (P.night > 0) {
    if (tw('night.stars') && offCd('stars', 1)) { const n = pick(foes.filter(e => awake(e) && !e.calm && dist(e, P) < 440)); if (n) asSkill('night', () => { const x = n.x, y = n.y; zones.push({ type: 'slag', x, y, r: 58, t: 0.45, m: 0.45, age: 0, col: '#a6ffd8' }); after(0.45, () => pop(x, y, 66 * AR(), 20, '#a6ffd8', { proc: false, fn: lit(2) })); }); }
    if (tw('night.dim')) for (const e of near(P.x, P.y, 420)) chillFor(e, 0.3);
  }
  if (P.carbon > 0 && tw('carbon.seal')) for (const e of foes) if (e.let > 0) e.letT = 9;
  if (tw('plant.half')) { const half = P.beat > beatLen() / 2; if (half && !P.offB && bells().length) for (const z of bells()) ringBell(z, 11 * 0.56 * (z.k > 1 ? 1.2 : 1), 108); P.offB = half; }
  for (const s of shots) if (s.mine && !s.dead) twistShot(s, dt); srcAb = -1;
}
/** Shots that fly in their own way. */
function twistShot(s, dt) {
  srcAb = s.ab === undefined ? -1 : s.ab;
  if (s.hook && tw('anchor.snatch')) stopShots(within(s, 34), true, '#ffb06b');
  if (s.again && (s.hitT = (s.hitT || s.again) - dt) <= 0) { s.hitT = s.again; s.hit.clear(); if (s.full) s.dmg = s.full; }
  if (s.tame) { const a = gameT * 3 + s.tame * 7, r = 54 + (s.tame * 31 % 26), n = s.life < 1 ? null : nearFoe(P.x, P.y, 235); s.x = P.x + Math.cos(a) * r; s.y = P.y + Math.sin(a) * r; s.vx = s.vy = 0; if ((n && !n.calm && s.age2 > s.tame * 0.25) || s.life < 1) { s.tame = 0; s.seek = s.wait + 2; s.vx = Math.cos(a) * 300; s.vy = Math.sin(a) * 300; s.life = Math.max(s.life, 2); s.life = Math.min(s.life, 3.4); } s.age2 = (s.age2 || 0) + dt; }
  if (s.scent) { let b = null, bd = 420; for (const e of foes) if (awake(e) && e.burn > 0 && !s.hit.has(e)) { const d = dist(e, s); if (d < bd && Math.abs(angDiff(s.a, angTo(s, e))) < 1.5) { bd = d; b = e; } } if (b) { const v = hypot(s.vx, s.vy); s.a += clamp(angDiff(s.a, angTo(s, b)), -7 * dt, 7 * dt); s.vx = Math.cos(s.a) * v; s.vy = Math.sin(s.a) * v; } }
  if (s.meet) { const d = hypot(s.meet.x - s.x, s.meet.y - s.y); if (d < 20 || d > (s.md === undefined ? 1e9 : s.md) + 1) { s.dead = true; pop(s.x, s.y, 80 * AR(), 10, '#a6ffd8', { proc: false, kb: 60 }); } s.md = d; }
}
/** A shot has reached the end of its flight or a wall. Returns true if it goes on. */
function twistSpent(s) {
  if (!s.back) return false; s.back = 0; s.vx *= -1; s.vy *= -1; s.x += s.vx * 0.03; s.y += s.vy * 0.03; s.a += Math.PI; s.life = 0.75; s.hit.clear(); s.dmg *= 0.2; s.pierce = 6; s.col = '#ffffff'; return true;
}

/* ---------- Flasks ---------- */
/** As a flask lands, before it breaks. Returns true if the twist does the breaking. */
function twistLand(s) {
  if (s.broke || s.ab === undefined || P.kit[s.ab] !== s.el) return false; const at = (x, y, o) => flaskLand(Object.assign({}, s, { tx: x, ty: y, broke: 1 }, o));
  if (s.el === 'frost') {
    if (tw('frost.roll')) { const d = Math.min(125, rayDist(s.tx, s.ty, s.a, 140) - 14); if (d > 20) { const x = s.tx + Math.cos(s.a) * d, y = s.ty + Math.sin(s.a) * d; bolt(s.tx, s.ty, x, y, '#8fe6ff'); after(0.22, () => at(x, y, { k: 0.2, big: 0.7, last: 0.4 })); } }
    return false;
  }
  if (s.el !== 'fire') return false; const go = k => {
    if (tw('fire.three')) { for (let i = 0; i < 3; i++) { const a = s.a + i * TAU / 3; at(s.tx + Math.cos(a) * 52, s.ty + Math.sin(a) * 52, { k: 0.4 * k, big: 0.62, lead: !i }); } return true; }
    if (tw('fire.wall')) { for (let i = -2; i <= 2; i++) { const x = s.tx - Math.sin(s.a) * i * 50, y = s.ty + Math.cos(s.a) * i * 50; if (!solidAt(x, y)) at(x, y, { k: 0.45 * k, big: 0.5, lead: !i }); } return true; }
    if (k > 1) at(s.tx, s.ty, { k }); return k > 1;
  };
  if (tw('fire.fuse')) { s.dead = true; zones.push({ type: 'fuse', x: s.tx, y: s.ty, r: 80 * AR(), t: 0.8, m: 0.8, age: 0 }); after(0.8, () => go(1.7)); return true; }
  return go(1);
}
/** The puddle a flask leaves. */
function twistPuddle(s, r) {
  if (s.el === 'frost' && P.kit[s.ab] === 'frost' && tw('frost.shards')) { spatter(s.tx, s.ty, 9, rand(1), { dmg: 26 * (s.k || 1), col: '#c9f6ff', pierce: 4, r: 11, life: 0.4, on: e => chillFor(e, 2) }); return; }
  const n = zones.length; puddle(s.el, s.tx, s.ty, r); const z = zones[n]; if (!z) return; if (s.last) z.t *= s.last;
  if (P.kit[s.ab] !== s.el) return; if (tw('frost.solid')) z.solid = 1; if (tw('fire.sparks') && (!s.big || s.lead)) z.spits = 1;
}
/** Every third flask brings a second one while Bitter Tonic lasts. */
function twistThrow() { if (!(P.bitter > 0) || !tw('bitter.third') || (P.thirds = (P.thirds || 0) + 1) % 3) return; const s = shots[shots.length - 1], d = hypot(s.tx - P.x, s.ty - P.y), a = s.a + 0.28, q = Math.max(10, Math.min(d, rayDist(P.x, P.y, a, d + 14) - 14)); shots.push(Object.assign({}, s, { a, tx: P.x + Math.cos(a) * q, ty: P.y + Math.sin(a) * q, k: 0.6, big: 0.7, hit: new Set() })); }

/* ---------- When a foe dies ---------- */
function twistKill(e) {
  const by = srcAb > 0 ? P.kit[srcAb] : null;
  if (by === 'lance' && tw('lance.wake')) { if (offCd('wake', 4)) field(e.x, e.y, 70, 2); }
  else if (by === 'crash' && tw('crash.knock')) { const s = srcAb; after(0.02, () => { if (P.kit[s] !== 'crash' || P.cd[s] < 0.3) return; if (P.knockN === P.castN[s]) return; P.knockN = P.castN[s]; P.cd[s] *= 0.5; num(P.x, P.y - 18, 'next', '#ffb06b', 16); ringFx(P.x, P.y, 50, '#ffb06b', 0.3, 5); }); }
  else if (by === 'spin' && tw('spin.more') && P.spin > 0 && P.spinAdd < 1.5) { P.spin += 0.4; P.spinAdd += 0.4; }
  else if (by === 'moths' && tw('moths.breed') && offCd('brood', 0.1)) for (let i = 0; i < 2; i++) seeker(e.x, e.y, 9, { on: lit(2), small: 1 });
  if (tw('frost.brittle') && (e.chill > 0 || e.freeze > 0) && offCd('bodies', 0.08)) { const x = e.x, y = e.y, s = slotOf('frost'), keep = srcAb; srcAb = s; after(0.1, () => { Snd.play('shatter', 0.1); burst(x, y, '#c9f6ff', 18, 340, 4); ringFx(x, y, 80, '#c9f6ff', 0.3, 6); blast(x, y, 80, 12, { proc: true, col: '#c9f6ff', fn: q => chillFor(q, 1.5) }); }); srcAb = keep; }
  if (tw('spore.bud')) { const z = zones.find(q => q.type === 'spore' && q.t > 1 && dist(q, e) < q.r + e.r); if (z && (z.buds || 0) < 3) { z.buds = (z.buds || 0) + 1; const a = rand(TAU); zones.push(Object.assign({}, z, { x: e.x, y: e.y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, r: z.r * 0.7, grow: 0, buds: 9, seed: rand(99), drip: 0.8 })); burst(e.x, e.y, '#a8f04a', 16, 240, 4); } }
  if (tw('blot.legacy') && e.let > 0 && zones.some(q => q.type === 'blot' && q.t > 0 && dist(q, e) < q.r + e.r)) foes.filter(q => q !== e && awake(q) && dist(q, e) < 380).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, 3).forEach(q => { bolt(e.x, e.y - 10, q.x, q.y - 10, '#c9adff'); write(q, Math.ceil(e.let / (P.red > 0 ? 2 : 1))); });
  if (e.elite && !e.minion && chance(TWIST_DROP + (atl('odd') ? 0.02 : 0)) && rareLeft().length) dropTwist(e.x, e.y);
}
/** After a worn skill strikes. raw: the blow before the hero's damage bonus. */
function twistHit(e) {
  if (srcAb > 0 && P.kit[srcAb] === 'round' && tw('round.long') && P.orbit > 0 && P.orbitAdd < 1.5) { P.orbit += 0.05; P.orbitAdd += 0.05; }
  if (P.red > 0 && tw('redink.drops') && offCd('drops', 0.5)) asSkill('redink', () => seeker(e.x, e.y, 6, { col: '#ff5a6e', kind: 'shard', r: 8, hit: new Set([e]), life: 1.6 }));
}
/** A blow is about to land. Returns what is left of it. */
function twistTakes(d) {
  if (P.brace > 0) d *= 0.7; if (P.bulwark > 0 && tw('bulwark.brief')) d *= 0.5;
  if (tw('print.clause')) { const on = zones.filter(z => z.type === 'page' && z.t > 0).flatMap(z => near(z.x, z.y, z.r)).slice(0, 8); if (on.length) { const q = d * 0.2; d -= q; asSkill('print', () => { for (const e of new Set(on)) { bolt(P.x, P.y - 12, e.x, e.y - 10, '#b18cff'); hitFoe(e, 6, { proc: true, col: '#b18cff' }); } }); } }
  return d;
}
/** A blow would kill. Returns true if a twist has kept the hero standing. */
function twistDeath() {
  if (P.split > 0 && tw('split.other')) { const s = splitSpot(); P.split = 0; P.was.split = 0; P.hp = P.st.maxHp * 0.2; P.inv = 1.5; ghosts.push({ x: s.x, y: s.y, t: 1, m: 1, face: P.aim, col: '#ff5a6e' }); burst(s.x, s.y, '#b9a5ff', 50, 380, 4, 0.9); toast('The other one', '#b9a5ff'); Snd.play('backlash'); return true; }
  if (P.stand > 0 && tw('stand.wall') && !P.stoodUp) { P.stoodUp = 1; P.hp = 1; P.inv = 1.2; toast('Not today', '#ffb06b'); Snd.play('ward'); Snd.play('clank'); ringFx(P.x, P.y, 130, '#ffb06b', 0.5, 10); return true; }
  return false;
}
/** Basic attacks knock bells away. */
function twistBasic(aim) { if (!tw('plant.throw')) return; for (const z of bells()) if (!(z.thrown > gameT) && dist(z, P) < 125 && Math.abs(angDiff(aim, angTo(P, z))) < 0.8) { z.vx = Math.cos(aim) * 640; z.vy = Math.sin(aim) * 640; z.fly = clamp(dist(z, { x: P.ax, y: P.ay }) / 640, 0.12, 0.45); z.thrown = gameT + 4; z.rung = 0.35; Snd.play('gong'); spray(z.x, z.y, aim, 0.5, '#ffe07a', 12, 320, 3); return; } }
