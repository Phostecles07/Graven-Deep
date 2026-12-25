/* =====================================================================
   5e. MIRRORED SKILLS: every skill of the seven heroes, turned on the hero
   mirror(M, id, o) makes M cast skill id at the hero. M is whoever casts:
     x, y, r, tm     where it stands and how fast its time runs. A foe has all four already
     dead            set it, and everything it has cast stops: warnings, shots, floors, bells
     far             short skills reach across the room as waves and rings, for a caster that cannot walk up
     plain           its attacks give no Perfect Dodge
     who             what it is called when it kills
     step(a, d, t)   how it moves when a skill moves it: angle, distance, seconds. Leave out to stand still
     mend(k)         how it heals: a share of its health. Leave out if it cannot
     struck(dot)     told each time it hurts the hero
     g, force        the Support Gems of the skill in use, as { id: rank }, and how much harder it hits. A hit never passes a quarter
   o: k, what the cast was worth (more than 1 for a Bellwright on the beat or a signed skill).
   Harm is a share of a normal hero's health and never the hero's own damage: 12% to 25% a hit, less for ground that burns.
   What a caster has going (bells, lamps, letters, red ink) is kept on M.m, so two casters never share it.
   ===================================================================== */
const BITE_MAX = 0.25, BITE_MIN = 0.12, LETTERS_MAX = 5;
/** The health of an ordinary hero at this depth, measured with a scripted hero of each class in epic gear. */
const normalHp = () => run.mode === 'map' && run.map ? 300 + 55 * run.map.t : 130 + 35 * run.floor;
/** Hurt the hero for a share of a normal hero's health. Armour and map lines do not change it. */
function bite(M, share, on, dot) { const ok = hurt(Math.min(dot ? share : share * mForce(M), BITE_MAX) * normalHp(), M, { flat: true, dot }); if (ok && on) on(); return ok; }
/** Strength of a Support Gem on the skill M is using, or 0. */
const mGem = (M, id) => M.g && M.g[id] ? GEMS[id].v(M.g[id]) : 0;
const mForce = M => (M.force || 1) * (mGem(M, 'brutal') || mGem(M, 'focus') || mGem(M, 'keen') ? 1.12 : 1);
const mWide = M => 1 + mGem(M, 'wide') / 200 - (mGem(M, 'focus') ? 0.12 : 0);
/** The hero has been hurt by something of M's. */
function mStruck(M, dot) { if (M.struck) M.struck(dot); if (!dot && M.m && mOn(M, 'carbon')) linger(M, 0.02, 2); }
/** A warning that stays where it was drawn, whatever its owner does next. */
const still = t => { t.follow = false; return t; };
const lag = t => () => { P.slow = Math.max(P.slow, t); };
/** Fire or toxin that stays on the hero: n small bites, half a second apart. */
const linger = (M, share, n) => { for (let i = 1; i <= n; i++) { after(i * 0.5, () => bite(M, share, null, true), M); sched[sched.length - 1].sore = 1; } };
const both = (...f) => () => { for (const q of f) q(); };

/* ---------- The ways a mirrored skill can reach the hero ---------- */
/** A shot. on: what else it does to whoever it hits. */
function mShot(M, x, y, a, v, share, o = {}) { shots.push(Object.assign({ x, y: y - 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, dmg: Math.min(share * mForce(M), BITE_MAX) * normalHp(), flat: true, r: 8, life: 1100 / v, kind: 'orb', by: M }, o)); if (!o.forked && o.kind !== 'mhook' && mGem(M, 'fork')) for (const s of [-0.24, 0.24]) mShot(M, x, y, a + s, v, share, Object.assign({}, o, { forked: 1 })); }
/** A warned circle on the floor. then: runs when it lands, hit or miss. */
function mSpot(M, x, y, r, wait, share, o = {}) {
  r *= mWide(M);
  return still(tele('circle', { x, y, r }, wait, t => {
    if (o.off && o.off()) return; ringFx(x, y, r, o.col || '#ff8a9a', 0.35, 7); burst(x, y, o.col || '#ff8a9a', 18, 300, 3.5); Snd.play(o.snd || 'slam', 0.08); shake(4);
    const on = meets(t, M); if (share && on) bite(M, share, o.on); if (o.then) o.then();
  }, M));
}
/** A warned line from a point. */
function mLine(M, x, y, a, len, w, wait, share, o = {}) {
  const n = rayDist(x, y, a, len); return still(tele('line', { x, y, a, len: n, w }, wait, t => {
    beams.push({ fx: true, x, y, x2: x + Math.cos(a) * n, y2: y + Math.sin(a) * n, w, col: o.col || '#ff8a9a', t: 0.3, m: 0.3 }); Snd.play(o.snd || 'lance', 0.08); shake(3);
    if (meets(t, M)) bite(M, typeof share === 'function' ? share() : share, o.on); if (o.then) o.then();
  }, M));
}
/** A swing in front of the caster. From afar it leaves as a fan of waves. */
function mSwing(M, r, half, wait, share, o = {}) {
  const a = angTo(M, P); if (!M.far) return still(tele('cone', { x: M.x, y: M.y, r, a, half }, wait, t => { spray(M.x, M.y, a, half, o.col || '#ff8a9a', 14, 420, 4); Snd.play(o.snd || 'swing', 0.08); if (meets(t, M)) bite(M, share, o.on); }, M));
  const n = half > 2 ? 3 : half > 0.5 ? 2 : 1; after(wait, () => { Snd.play(o.snd || 'swing', 0.08); for (let i = -n; i <= n; i++) if (n > 1 || !i) mShot(M, M.x, M.y, a + i * 0.3, 430, share, { r: 15, wave: 1, on: o.on }); }, M);
}
/** Everything around the caster. From afar it is a ring that rolls over the room, with one gap to stand in. */
function mAround(M, r, wait, share, o = {}) {
  if (!M.far) return mSpot(M, M.x, M.y, r, wait, share, o);
  after(wait, () => { Snd.play(o.snd || 'slam', 0.08); shake(4); rings.push({ x: M.x, y: M.y, r: 20, spd: 330, reach: 1300, w: 8, dmg: share * normalHp(), flat: true, src: M, gap: 1.1, ga: angTo(M, P) + rand(-0.9, 0.9), on: o.on }); if (o.then) o.then(); }, M);
}
/** Bad ground. share: harm each time it ticks. slow, pen, pull, drift: what else it does. end: runs when it is spent. */
function mFloor(M, el, x, y, r, t, share, o = {}) { if (solidAt(x, y)) return null; const z = Object.assign({ type: 'mfloor', el, x, y, r, t, m: t, age: 0, tick: 0.35, seed: rand(99), by: M, share, every: 0.4 }, o); zones.push(z); return z; }
/** Throw a flask. It can be shot down like anything else in the air. */
function mFlask(M, el, x, y, r, wait, share, o = {}) {
  const s = { kind: 'flask', el, x: M.x, y: M.y, sx: M.x, sy: M.y, tx: x, ty: y, t: 0, dur: wait, life: 9, z: 0, col: MCOL[el], a: 0, r: 8, by: M, vx: 0, vy: 0, land: q => { q.dead = q.landed = true; } }; shots.push(s); Snd.play('toss');
  mSpot(M, x, y, r, wait, share, Object.assign({ snd: 'glass', col: MCOL[el] }, o, { off: () => s.kind !== 'flask' || (s.dead && !s.landed) }));
}
/** A puddle that reacts with the caster's own puddles of another kind, as the Blightcaller's do. */
function mPuddle(M, el, x, y, r) {
  const other = zones.find(z => z.type === 'mfloor' && z.by === M && z.t > 0.3 && z.wet && z.el !== el && hypot(z.x - x, z.y - y) < (z.r + r) * 0.85);
  if (other) { other.t = 0; return mSpot(M, (x + other.x) / 2, (y + other.y) / 2, r * 1.6, 0.55, 0.22, { snd: 'boom', col: MCOL[el], on: el === 'frost' || other.el === 'frost' ? lag(1.4) : null }); }
  const all = zones.filter(z => z.type === 'mfloor' && z.by === M && z.wet && z.t > 0.3); if (all.length >= 6) all[0].t = 0.2;   // a fast thrower must leave somewhere to stand
  mFloor(M, el, x, y, r, { acid: 2.4, fire: 3, frost: 4 }[el], el === 'frost' ? 0.01 : 0.022, { wet: 1, slow: el === 'frost' ? 0.6 : 0 });
}
const mStep = (M, a, d, t) => { if (M.step) M.step(a, d, t); };
/** Pull or push the hero over a few steps, never through a wall. */
function mDrag(M, x, y, d) { const a = Math.atan2(y - P.y, x - P.x), n = Math.min(d, hypot(x - P.x, y - P.y)); for (let i = 0; i < 8; i++) after(i * 0.025, () => { if (!P.dead && !P.dash && !P.zip) moveBody(P, Math.cos(a) * n / 8, Math.sin(a) * n / 8, P.st.r); }, M); }

/* ---------- What a caster has going ---------- */
const mSelf = M => M.m || (M.m = { combo: 0, let: 0, letT: 0, on: {} });
const mOn = (M, k) => mSelf(M).on[k] > gameT, mSet = (M, k, t) => { mSelf(M).on[k] = gameT + t; };
const mOwn = (M, type) => zones.filter(z => z.type === type && z.by === M && z.t > 0.05);
/** Set down a bell or a lamp, retiring the oldest. */
function mPlant(M, type, x, y, max, t) { const q = mOwn(M, type); if (q.length >= max) q[0].t = 0.01; if (solidAt(x, y)) { x = M.x; y = M.y; } zones.push({ type, x, y, r: type === 'mlamp' ? 26 : 18, t, age: 0, tick: 1, seed: rand(99), by: M }); burst(x, y, type === 'mlamp' ? '#5fe8b0' : '#ffe07a', 12, 160, 3); }
/** Part of the way from the caster to the hero. */
const mToward = (M, k) => ({ x: lerp(M.x, P.x, k), y: lerp(M.y, P.y, k) });
const mRing = (M, z, share, r = 105) => { z.rung = 0.35; Snd.play('gong', 0.1); mSpot(M, z.x, z.y, r, 0.6, share, { col: '#ffe07a', snd: 'ding' }); };
/** Write on the hero. Five letters are a whole name. */
function mWrite(M, n = 1) { const m = mSelf(M); if (!(m.letT > gameT)) m.let = 0; m.let = Math.min(LETTERS_MAX, m.let + n * (mOn(M, 'red') ? 2 : 1)); m.letT = gameT + 9; num(P.x, P.y - 16, m.let >= LETTERS_MAX ? 'named' : m.let + (m.let > 1 ? ' letters' : ' letter'), '#c9adff', 13); }
const mLetters = M => { const m = mSelf(M); return m.letT > gameT ? m.let : 0; };
/** Strike the name out. Returns how long it was. */
const mCash = M => { const n = mLetters(M); mSelf(M).let = 0; return n; };
/** Pin the hero, up to four times. */
const mPins = M => { const m = mSelf(M); return m.pinT > gameT ? m.pins || 0 : 0; };
const sewn = (M, n) => () => { const m = mSelf(M); m.pins = Math.min(4, mPins(M) + n); m.pinT = gameT + 8; num(P.x, P.y - 16, m.pins + (m.pins > 1 ? ' pins' : ' pin'), '#ffb3cb', 13); };
const inked = (M, n) => () => mWrite(M, n);
/** Where the caster stands, and beside it the second self while Split Second lasts. */
const mSelves = M => { if (!mOn(M, 'split')) return [M]; const a = angTo(M, P) + 1.57; return [M, { x: M.x + Math.cos(a) * 58, y: M.y + Math.sin(a) * 58 }]; };
const MCOL = { acid: '#a8f04a', frost: '#8fe6ff', fire: '#ffb03a', sand: '#e8d39a', hold: '#6fe0ff', well: '#ff9d4d', page: '#b18cff', ink: '#7a5ac8', spore: '#a8f04a', hem: '#ff7fa8' };

/* ---------- All fifty-six. M casts, k is what the cast was worth ---------- */
const MIRROR = {
  /* Chronomancer */
  shard(M) { for (const s of mSelves(M)) { const a = angTo(s, P), x = s.x, y = s.y; mShot(M, x, y, a, 560, 0.12, { r: 7, col: '#6fe0ff' }); after(1, () => { ghosts.push({ x, y, t: 0.4, m: 0.4, face: a, col: '#b9a5ff' }); mShot(M, x, y, a, 560, 0.12, { r: 6, col: '#b9a5ff' }); }, M); } Snd.play('bolt', 0.05); },
  stasis(M) { mFloor(M, 'hold', P.x, P.y, 128, 4, 0, { slow: 0.5 }); Snd.play('stasis'); },
  lance(M) { for (const s of mSelves(M)) { const a = angTo(s, P), x = s.x, y = s.y, col = '#8beaff'; mLine(M, x, y, a, 900, 18, 0.5, () => P.slow > 0 ? 0.25 : 0.19, { col }); after(1, () => mLine(M, x, y, a, 900, 16, 0.4, 0.14, { col: '#b9a5ff' }), M); } },
  rewind(M) {
    const m = mSelf(M), col = '#e8d39a', at = m.mark && m.mark.t > gameT ? m.mark : null; if (!at) { m.mark = { x: M.x, y: M.y, t: gameT + 9 }; ringFx(M.x, M.y, 50, col); Snd.play('stasis'); return; }
    m.mark = null; mSpot(M, M.x, M.y, 125, 0.6, 0.2, { col }); mSpot(M, at.x, at.y, 125, 0.6, 0.2, { col, snd: 'rewind' }); mStep(M, angTo(M, at), dist(M, at), 0.05); if (M.mend) M.mend(0.12);
  },
  sand(M) { const x = P.x, y = P.y; mFloor(M, 'sand', x, y, 92, 3, 0.02); after(2.2, () => mSpot(M, x, y, 92, 0.8, 0.23, { col: '#e8d39a' }), M); Snd.play('stasis'); },
  clock(M) { mAround(M, 205, 0.7, 0.16, { col: '#e8d39a', snd: 'shatter', on: lag(1.4) }); },
  split(M) { mSet(M, 'split', 6); Snd.play('overdrive'); ringFx(M.x, M.y, 90, '#b9a5ff', 0.5, 6); },
  blink(M) { mStep(M, angTo(M, P) + 1.57 * (chance(0.5) ? 1 : -1), 170, 0.1); Snd.play('dash'); },
  /* Riftwarden */
  flail(M) { const m = mSelf(M); m.combo = m.comboT > gameT ? (m.combo + 1) % 3 : 0; m.comboT = gameT + 1.4; if (m.combo === 2) mAround(M, 118, 0.4, 0.16, { col: '#ff9d4d' }); else mSwing(M, 104, 0.4, 0.3, 0.12, { col: '#ffb06b' }); },
  anchor(M) { mShot(M, M.x, M.y, angTo(M, P), 800, 0.13, { kind: 'mhook', r: 14, on: () => { mDrag(M, M.x, M.y, 220); Snd.play('clank'); } }); Snd.play('chain'); },
  well(M) { const x = P.x, y = P.y; mFloor(M, 'well', x, y, 165, 1.7, 0, { pull: 95 }); after(0.7, () => mSpot(M, x, y, 105, 1, 0.23, { col: '#ff9d4d', snd: 'boom' }), M); Snd.play('well'); },
  bulwark(M) { mSet(M, 'guard', 3); Snd.play('ward'); ringFx(M.x, M.y, 90, '#ffd9a8'); after(2.6, () => mAround(M, 180, 0.4, 0.2, { col: '#ffd9a8', snd: 'boom' }), M); },
  crash(M) { mSwing(M, 215, 0.7, 0.6, 0.22, { col: '#ffb06b', snd: 'slam', on: lag(0.9) }); },
  spin(M) { const a0 = angTo(M, P); Snd.play('chain'); if (!M.far) { for (let i = 0; i < 5; i++) after(i * 0.5, () => mSpot(M, M.x, M.y, 138, 0.4, 0.13, { col: '#ffb06b', snd: 'swing' }), M); return; } for (let i = 0; i < 9; i++) after(0.3 + i * 0.25, () => { for (const s of [0, 1]) mShot(M, M.x, M.y, a0 + 0.9 + i * 0.42 + s * Math.PI, 330, 0.12, { r: 11, wave: 1 }); Snd.play('swing', 0.1); }, M); },
  stand(M) { mSet(M, 'stand', 4); Snd.play('chain'); bolt(M.x, M.y - 12, P.x, P.y - 12, '#ffb06b'); mDrag(M, M.x, M.y, 170); mAround(M, 150, 0.8, 0.13, { col: '#ffb06b' }); if (M.mend) M.mend(0.07); },
  rush(M) { const a = angTo(M, P); mLine(M, M.x, M.y, a, 260, 28, 0.35, 0.14, { col: '#ffb06b', snd: 'dash', on: () => mDrag(M, P.x + Math.cos(a) * 200, P.y + Math.sin(a) * 200, 90), then: () => mStep(M, a, 200, 0.2) }); },
  /* Blightcaller */
  acid(M) { const x = P.x, y = P.y, r = mOn(M, 'bitter') ? 81 : 58; mFlask(M, 'acid', x, y, r, 0.65, 0.12, { then: () => mPuddle(M, 'acid', x, y, r) }); },
  frost(M) { const x = P.x, y = P.y, r = mOn(M, 'bitter') ? 112 : 80; mFlask(M, 'frost', x, y, r, 0.75, 0.14, { on: lag(2), then: () => mPuddle(M, 'frost', x, y, r) }); },
  fire(M) { const x = P.x, y = P.y, r = mOn(M, 'bitter') ? 106 : 76; mFlask(M, 'fire', x, y, r, 0.75, 0.16, { on: () => linger(M, 0.02, 3), then: () => mPuddle(M, 'fire', x, y, r) }); },
  raise(M) { const a = angTo(M, P); Snd.play('raise'); for (const o of [-0.7, 0.7]) mShot(M, M.x, M.y, a + o, 215, 0.16, { kind: 'mclay', r: 13, life: 5, home: 1.9, col: '#c4ff5e', on: () => linger(M, 0.015, 3) }); },
  spore(M) { const a = angTo(M, P), q = mToward(M, 0.35); mFloor(M, 'spore', q.x, q.y, 85, 6, 0.022, { vx: Math.cos(a) * 78, vy: Math.sin(a) * 78, every: 0.5 }); Snd.play('steam'); },
  vine(M) { mSpot(M, P.x, P.y, 62, 0.65, 0.12, { col: '#7fbf3a', snd: 'raise', on: () => { lag(1.7)(); linger(M, 0.025, 4); bolt(M.x, M.y - 12, P.x, P.y - 8, '#a8f04a'); if (M.mend) M.mend(0.05); } }); },
  bitter(M) { mSet(M, 'bitter', 6); Snd.play('heal'); burst(M.x, M.y, '#c4ff5e', 30, 200, 3, 0.9); if (M.mend) M.mend(0.15); },
  vapour(M) { const a = angTo(M, P) + rand(-0.8, 0.8); for (let i = 0; i < 3; i++) mFloor(M, 'acid', M.x + Math.cos(a) * i * 60, M.y + Math.sin(a) * i * 60, 42, 4, 0.022, { wet: 1 }); mStep(M, a, 170, 0.17); Snd.play('dash'); },
  /* Bellwright */
  toll(M, k) { mShot(M, M.x, M.y, angTo(M, P), 520, k > 1 ? 0.15 : 0.12, { r: 19, wave: 1 }); Snd.play(k > 1 ? 'gong' : 'ding', 0.05); if (k > 1) for (const z of mOwn(M, 'mbell')) mRing(M, z, 0.12); },
  plant(M) { const q = mToward(M, rand(0.4, 0.7)); mPlant(M, 'mbell', q.x, q.y, 3, 12); Snd.play('clank'); mRing(M, zones[zones.length - 1], 0.13); },
  peal(M, k) { mSwing(M, 250, 0.66, 0.55, k > 1 ? 0.23 : 0.19, { col: '#ffe07a', snd: 'gong' }); for (const z of mOwn(M, 'mbell')) after(0.5, () => mRing(M, z, 0.16, 130), M); },
  note(M) { const a = angTo(M, P); Snd.play('hum'); beams = beams.filter(b => b.owner !== M); beams.push({ owner: M, x: M.x, y: M.y, len: 0, a: a - 0.75, spin: 0.55, w: 9, dmg: 0.13 * normalHp(), flat: true, t: 3.4, warm: 0.7 }); },
  hush(M) { const n = shots.length; shots = shots.filter(s => !s.mine || hypot(s.x - M.x, s.y - M.y) > 235); if (shots.length < n) burst(M.x, M.y, '#fff6c8', 20, 200); Snd.play('ward'); mAround(M, 235, 0.65, 0.15, { col: '#fff6c8', on: lag(1.4) }); },
  round(M, k) { const n = k > 1 ? 5 : 3, a = angTo(M, P); Snd.play('gong'); for (let i = 0; i < n; i++) after(0.3 + i * 0.35, () => mShot(M, M.x, M.y, a + (i - (n - 1) / 2) * 0.5, 300, 0.13, { r: 12, home: 1.3, life: 3.2, col: '#ffe07a', kind: 'mnote' }), M); },
  cresc(M, k) { for (let i = 0; i < 3; i++) if (M.far) mAround(M, 0, 0.5 + i * 0.75, k > 1 ? 0.18 : 0.15, { snd: 'gong' }); else after(i * 0.3, () => mSpot(M, M.x, M.y, 100 + i * 60, 0.5, k > 1 ? 0.18 : 0.15, { col: '#ffe07a', snd: 'gong' }), M); },
  halfstep(M) { mStep(M, angTo(M, P) + 1.2 * (chance(0.5) ? 1 : -1), 170, 0.16); Snd.play('dash'); },
  /* Lamplighter */
  taper(M) { const a = angTo(M, P), lit = mOwn(M, 'mlamp').length > 0, on = () => linger(M, 0.015, 2); for (const o of lit ? [-0.24, 0, 0.24] : [0]) mShot(M, M.x, M.y, a + o, 540, 0.12, { r: 7, col: '#5fe8b0', on }); Snd.play('bolt', 0.05); },
  lamp(M) { const q = mToward(M, rand(0.35, 0.8)), s = rand(-130, 130), a = angTo(M, P) + 1.57; mPlant(M, 'mlamp', q.x + Math.cos(a) * s, q.y + Math.sin(a) * s, 4, 14); Snd.play('light'); },
  snuff(M) { const q = mOwn(M, 'mlamp'), col = '#5fe8b0', o = { col, snd: 'boom', on: () => linger(M, 0.02, 3) }; if (!q.length) return mSpot(M, P.x, P.y, 90, 0.7, 0.16, o); for (const z of q) { z.t = Math.min(z.t, 0.7); mSpot(M, z.x, z.y, 125, 0.7, 0.21, o); } },
  drawn(M) { for (const q of [M, ...mOwn(M, 'mlamp')]) mLine(M, q.x, q.y, Math.atan2(P.y - q.y, P.x - q.x), 760, 11, 0.5, 0.18, { col: '#a6ffd8', on: () => linger(M, 0.02, 2) }); },
  moths(M) { for (const q of [M, M, ...mOwn(M, 'mlamp')]) for (const o of [-0.9, 0.9]) mShot(M, q.x, q.y, angTo(q, P) + o + rand(-0.3, 0.3), 250, 0.12, { r: 8, home: 2.2, life: 3.4, kind: 'mmoth', col: '#ffe2a0', on: () => linger(M, 0.015, 2) }); Snd.play('raise'); },
  wick(M) {
    const q = mOwn(M, 'mlamp').sort((a, b) => dist(a, P) - dist(b, P))[0], o = { col: '#5fe8b0', snd: 'boom', on: () => linger(M, 0.02, 3) }; Snd.play('rewind'); mSpot(M, M.x, M.y, 105, 0.6, 0.18, o);
    if (q) { q.t = Math.max(q.t, 6); mSpot(M, q.x, q.y, 105, 0.6, 0.18, o); mStep(M, angTo(M, q), dist(M, q), 0.05); } else { mPlant(M, 'mlamp', M.x, M.y, 4, 14); mStep(M, angTo(M, P), 150, 0.12); }
  },
  night(M) { mSet(M, 'night', 7); Snd.play('stasis'); const a = rand(TAU); for (let i = 0; i < 3; i++) mPlant(M, 'mlamp', P.x + Math.cos(a + i * TAU / 3) * 175, P.y + Math.sin(a + i * TAU / 3) * 175, 5, 7); },
  smoke(M) { const a = angTo(M, P) + rand(-0.8, 0.8); for (let i = 0; i < 3; i++) mFloor(M, 'fire', M.x + Math.cos(a) * i * 60, M.y + Math.sin(a) * i * 60, 34, 2.5, 0.025); mStep(M, a, 170, 0.17); Snd.play('dash'); },
  /* Scrivener */
  nib(M) { const a = angTo(M, P); Snd.play('scratch', 0.05); if (M.far) mShot(M, M.x, M.y, a, 640, 0.12, { kind: 'arrow', r: 7, on: inked(M, 1) }); else mLine(M, M.x, M.y, a, 190, 15, 0.3, 0.12, { col: '#c9adff', snd: 'scratch', on: inked(M, 1) }); },
  strike(M) { const a = angTo(M, P); mLine(M, M.x, M.y, a, M.far ? 1000 : 420, 24, 0.55, () => 0.14 + 0.022 * mCash(M), { col: '#b18cff', then: () => mStep(M, a, M.far ? 200 : 420, 0.2) }); },
  print(M) { mFloor(M, 'page', P.x, P.y, 112, 6, 0.018, { every: 0.5, pen: 1 }); Snd.play('scratch'); },
  blot(M) { const x = P.x, y = P.y; mFlask(M, 'ink', x, y, 112, 0.7, 0.14, { on: both(lag(2), inked(M, 2)), then: () => mFloor(M, 'ink', x, y, 112, 2.4, 0, { slow: 0.5 }) }); },
  carbon(M) { mSet(M, 'carbon', 6); Snd.play('ward'); ringFx(M.x, M.y, 200, '#b18cff', 0.6, 6); },
  redink(M) { mSet(M, 'red', 6); Snd.play('hurt'); burst(M.x, M.y, '#e0304a', 26, 240, 3.5); },
  final(M) { const n = mCash(M); Snd.play('scratch'); mSpot(M, P.x, P.y, 70 + n * 10, 0.75, 0.13 + n * 0.024, { col: '#c9adff', snd: n >= LETTERS_MAX ? 'boom' : 'shatter' }); },
  margin(M) { if (dist(M, P) < 105) mWrite(M); mStep(M, angTo(M, P) + 1.57 * (chance(0.5) ? 1 : -1), 170, 0.14); Snd.play('dash'); },
  /* Thread-Cutter: every Pin on the hero makes Unravel worse */
  snips(M) { mSwing(M, 125, 0.85, 0.32, 0.12, { col: '#ff7fa8', snd: 'snip', on: sewn(M, 1) }); },
  stitch(M) { const a = angTo(M, P); mLine(M, M.x, M.y, a, M.far ? 900 : 360, 24, 0.5, 0.14, { col: '#ff7fa8', on: sewn(M, 2), then: () => mStep(M, a, M.far ? 200 : 360, 0.18) }); },
  baste(M) { const a = angTo(M, P); Snd.play('snip'); for (let i = -3; i <= 3; i++) mShot(M, M.x, M.y, a + i * 0.16, 470, 0.12, { kind: 'arrow', r: 7, col: '#ffd3e0', on: both(lag(1.6), sewn(M, 1)) }); after(0.9, () => { if (mPins(M)) { bolt(M.x, M.y - 12, P.x, P.y - 12, '#ff7fa8'); mDrag(M, M.x, M.y, 90); } }, M); },
  unravel(M) { const n = mPins(M); mSelf(M).pins = 0; Snd.play('thread'); mSpot(M, P.x, P.y, 78 + n * 10, 0.75, 0.13 + n * 0.03, { col: '#ffd3e0', snd: n > 2 ? 'boom' : 'snip', on: lag(1) }); },
  hem(M) { mFloor(M, 'hem', P.x, P.y, 118, 5, 0.018, { slow: 0.55 }); Snd.play('thread'); sewn(M, 1)(); },
  mend(M) { const n = mPins(M); Snd.play('heal'); ringFx(M.x, M.y, 60, '#ffd3e0', 0.4, 6); if (M.mend) M.mend(0.05 + 0.015 * n); if (n) { bolt(P.x, P.y - 12, M.x, M.y - 12, '#ff7fa8'); linger(M, 0.015, n); } },
  bobbin(M) { const x = P.x, y = P.y; Snd.play('clank'); mFloor(M, 'hem', x, y, 130, 4, 0.012, { pull: 40, end: () => mSpot(M, x, y, 130, 0.6, 0.17, { col: '#ff7fa8', snd: 'boom' }) }); },
  slipstitch(M) { if (dist(M, P) < 110) sewn(M, 1)(); mStep(M, angTo(M, P) + 1.3 * (chance(0.5) ? 1 : -1), 180, 0.15); Snd.play('dash'); }
};
/** M casts skill id at the hero. */
function mirrorCast(M, id, o = {}) { if (M.dead || P.dead || !MIRROR[id]) return false; const ab = srcAb; srcAb = -1; M.face = angTo(M, P); M.castT = 0.35; MIRROR[id](M, o.k || 1); srcAb = ab; return true; }
/** M is done. mirrorHush only takes back everything it has in the world. */
function mirrorEnd(M) { M.dead = true; mirrorHush(M); }
function mirrorHush(M) { M.m = null; for (const t of teles) if (t.owner === M) t.dead = true; sched = sched.filter(s => s.owner !== M); shots = shots.filter(s => s.by !== M); rings = rings.filter(r => r.src !== M); beams = beams.filter(b => b.owner !== M); zones = zones.filter(z => z.by !== M); }

/* ---------- Ground, bells and lamps of a mirrored caster ---------- */
Object.assign(ZONE, {
  mfloor(z, dt) {
    if (z.by.dead) { z.t = 0; return; } if (z.vx) { const x = z.x + z.vx * dt, y = z.y + z.vy * dt; if (solidAt(x, y)) z.vx = z.vy = 0; else { z.x = x; z.y = y; } }
    const d = hypot(P.x - z.x, P.y - z.y), on = d < z.r && !P.dead && z.age > 0.3; if (on && z.pull && d > 12 && !P.dash) moveBody(P, (z.x - P.x) / d * z.pull * dt, (z.y - P.y) / d * z.pull * dt, P.st.r); if (on && z.slow && !P.dash) P.slow = Math.max(P.slow, 0.2);
    if (!on || cleanDash()) { z.tick = Math.max(0.1, z.tick - dt); return; } if ((z.tick -= dt) > 0) return; z.tick = z.every; if (z.pen) mWrite(z.by); if (z.share) bite(z.by, z.share, null, true);
  },
  mbell(z, dt) { if (z.by.dead) { z.t = 0; return; } z.rung = Math.max(0, (z.rung || 0) - dt); if ((z.tick -= dt) <= 0) { z.tick = BEAT * 3; if (z.t > 0.7) mRing(z.by, z, 0.12, 95); } },
  /** Lamps in reach of each other are joined by burning thread. The first one does the work for all. */
  mlamp(z, dt) {
    if (z.by.dead) { z.t = 0; return; } const q = mOwn(z.by, 'mlamp'); if (z !== q[0] || (z.webT = (z.webT || 0) - dt) > 0) return; z.webT = 0.3;
    if (!cleanDash() && mWeb(z.by).some(([a, b]) => Math.min(a.age, b.age) > 0.7 && segDist(P.x, P.y, a.x, a.y, b.x, b.y) < 8 + edge())) bite(z.by, mOn(z.by, 'night') ? 0.045 : 0.03, null, true);
  }
});
/** Every pair of lamps joined by thread. */
function mWeb(M) { const q = mOwn(M, 'mlamp'), reach = mOn(M, 'night') ? 480 : 330, l = []; for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) if (dist(q[i], q[j]) < reach) l.push([q[i], q[j]]); return l; }
