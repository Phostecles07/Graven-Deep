/* =====================================================================
   6c. ATLAS GUARDIANS: the rule each one fights by
   They are keepers with e.guard set. Who they are is in 02j, how they look in 8g and 8n.
   ===================================================================== */
const GULP_FOR = 1.5, GULP_AIM = 0.4, CHOKE = 25, TOLL_GAP = 0.62, TOLL_WAIT = 0.8, TOLL_SEEN = 0.32, LIT_FOR = 10, LIT_NEED = 3, PLATES = 4;
/** The Guardian the hero is fighting, by its rule, or null. */
const guardian = k => foes.find(e => e.guard === k && !e.dead && !e.wait) || null;
function guardBorn(e) { e.guard = e.boss.key; if (e.guard === 'ore') { e.plates = PLATES; givePoise(e, e.poiseMax * 0.75); e.pace = 0.95; } if (e.guard === 'ringer') e.streak = 0; }

/* ---------- The Ink-Drinker ---------- */
/** What it can drink: field on the hero, and the colour it comes back in. */
const DRINKS = { split: '#b9a5ff', stand: '#ffb06b', bitter: '#c4ff5e', night: '#5fe8b0', carbon: '#b18cff', red: '#e0304a', orbit: '#ffe07a', spin: '#ff9d4d', bulwark: '#ffd9a8', over: '#6fe0ff', nward: '#7fc6ff', frenzyT: '#ff9ab0' };
const spit = (e, a, o) => foeShot(e.x, e.y - 14, a, 165, e.dmg, Object.assign({ kind: 'ink', col: '#7a6ad0', r: 11, home: 0.9, life: 5 }, o));
ATK.gulp = e => {
  const t = tele('cone', { x: e.x, y: e.y, a: angTo(e, P), half: 0.42, r: 430 }, GULP_FOR, () => {
    e.gulp = null; dodgedAt(q => inTele(t, q.x, q.y, P.st.r), e); if (e.choked) return; const got = [];
    if (inTele(t, P.x, P.y, P.st.r) && !veiled()) { for (const k in DRINKS) if (P[k] > 0) { got.push(DRINKS[k]); P[k] = k === 'over' ? 0.01 : 0; } if (!got.length) P.res = Math.max(0, P.res - resMax() * 0.35); num(P.x, P.y - 22, got.length ? 'drunk' : 'drained', '#b9a5ff', 17); burst(P.x, P.y - 10, got[0] || '#7a6ad0', 24, 260, 4); }
    Snd.play('toss'); const n = 2 + e.phase, a = angTo(e, P); got.forEach((col, i) => after(0.35 + i * 0.3, () => { spit(e, angTo(e, P), { col, r: 15, dmg: e.dmg * 1.15, home: 1.2 }); Snd.play('eshot'); }, e));
    after(0.35 + got.length * 0.3, () => { for (let i = 0; i < n; i++) spit(e, angTo(e, P) + (i - (n - 1) / 2) * 0.36); Snd.play('eshot'); done(e, 1.8); }, e);
  }, e);
  e.gulp = t; e.choked = false; Snd.play('raise', 0.1);
};
function tickGulp(e, dt) { const t = e.gulp; if (!t) return; if (t.dead) { e.gulp = null; return; } if (t.dur - t.t > GULP_AIM) { t.a += clamp(angDiff(t.a, angTo(e, P)), -2.2 * dt, 2.2 * dt); e.face = t.a; } }
function choke(e) {
  const t = e.gulp; e.gulp = null; e.choked = true; if (t) t.dead = true; Snd.play('steam'); burst(e.x, e.y - 40, '#7a6ad0', 40, 380, 4, 0.7, 260); num(e.x, e.y - 40, 'CHOKES', '#b9a5ff', 22); takePoise(e, CHOKE); if (!(e.stagger > 0)) rest(e, 1.6);
}

/* ---------- The Hollow Bell-Ringer ---------- */
/** Is the hall dark? */
const hallDark = () => { const e = guardian('ringer'); return !!e && !(e.lit > gameT); };
const TOLLS = [
  (e, warn, end) => { const a = angTo(e, P); e.face = a; tele('cone', { x: e.x, y: e.y, a, half: 1.05, r: 320 }, warn, t => { Snd.play('swing'); spray(e.x, e.y, a, 1, '#e8dcc0', 40, 620, 4, 0.5); strike(t, e.dmg * 1.1, e); end(); }, e); },
  (e, warn, end) => { const x = P.x, y = P.y; tele('circle', { x, y, r: 125 }, warn, t => { Snd.play('slam'); shake(11); ringFx(x, y, 130, '#ff5a6e'); burst(x, y, '#d9cdb8', 30, 380, 4, 0.5, 200); strike(t, e.dmg * 1.2, e); end(); }, e); },
  (e, warn) => { const a = angTo(e, P), len = rayDist(e.x, e.y, a, 620); e.face = a; tele('line', { x: e.x, y: e.y, a, len, w: e.r }, warn, () => { e.st = 'rush'; e.la = a; e.t = len / 760; Snd.play('dash'); }, e); }
];
/** It rings once, twice or three times, waits, and does what it said. What it means to hit is only shown at the last moment, unless the hall is lit. */
ATK.toll = e => {
  const go = more => {
    const n = 1 + Math.floor(Math.random() * (more ? 2 : 3)), at = (n - 1) * TOLL_GAP + TOLL_WAIT, warn = e.lit > gameT ? TOLL_WAIT : TOLL_SEEN; e.tolls = 0; let rung = false; // one recording holds all n strokes, TOLL_GAP apart
    for (let i = 0; i < n; i++) after(i * TOLL_GAP, () => { e.tolls = i + 1; e.tollAt = gameT; if (!i) rung = Music.sting('toll' + n, { own: e }); if (!rung) Snd.play('gong'); ringFx(e.x, e.y, 90 + i * 45, '#e8dcc0', 0.55, 6); }, e);
    after(at - warn, () => TOLLS[n - 1](e, warn, () => more ? after(0.55, () => go(false), e) : done(e, 1.5)), e);
  }; go(e.phase > 0 && chance(0.35 + e.phase * 0.2));
};
function relight(e) { e.streak = 0; e.lit = gameT + LIT_FOR; Snd.play('light'); Snd.play('clear'); flash(e.x, e.y, 800, '#ffe2a0', 0.8); toast('The hall is lit', '#ffe2a0', 2.6); }

/* ---------- The Ore-Golem ---------- */
/** How much of a hit gets through, by how many plates are left. None of them help while it reels. In a lit hall the Bell-Ringer has nowhere to stand, and takes half as much again. */
const PLATE_LETS = [1, 0.9, 0.75, 0.5, 0.2], guardTakes = e => e.guard === 'ore' && !(e.stagger > 0) ? PLATE_LETS[e.plates] : e.lit > gameT ? 1.5 : 1;
/** A plate falls off and lies there to be mined: the best kind the hero can work, or the plainest. */
function dropPlate(e) {
  e.plates--; e.pace = 0.95 + 0.1 * (PLATES - e.plates); const c = besideOf(e, 80, 130), t = Math.max(0, TIER_REQ.filter(q => q <= skill('mining')).length - 1);
  L.props.push({ kind: 'ore' + (t + 1), node: 'ore', t, plate: 1, twice: 1, x: c.x, y: c.y, r: 15, hp: 1e9, room: e.room, seed: Math.random(), use: `Mine the broken plate, ${ORES[t].n}` });
  Snd.play('shatter'); burst(c.x, c.y, ORES[t].col, 30, 320, 4, 0.7, 260); num(e.x, e.y - 58, 'PLATE BROKEN', '#ffb45a', 18);
}

/* ---------- What all three share ---------- */
ON.dodge.push(() => { const i = guardian('ink'), r = guardian('ringer'); if (i && i.gulp) choke(i); if (r && !(r.lit > gameT)) { if (++r.streak >= LIT_NEED) relight(r); else { Snd.play('ding'); num(P.x, P.y - 40, `${r.streak} of ${LIT_NEED}`, '#ffe2a0', 16); } } });
/** Every stagger also shakes loose something to heal with, so whoever fights by the rule can outlast it. */
ON.stagger.push(e => { if (!e.guard) return; e.gulp = null; orbs.push({ kind: 'hp', x: e.x, y: e.y, vx: rand(-200, 200), vy: rand(-200, 200), t: 20, v: 0.3 }); if (e.guard === 'ore' && e.plates > 0) dropPlate(e); });
/** The hero has been hit. */
function guardStruck() { const r = guardian('ringer'); if (r) r.streak = 0; }
/** What a Guardian leaves besides a keeper's usual loot: something in keeping with it, and one time in 33 or so its Ultra Unique. */
function guardLoot(e) {
  if (atl('flood')) return; const drop = o => orbs.push(Object.assign({ x: e.x, y: e.y, vx: rand(-140, 140), vy: rand(-140, 140), t: 120, v: 1 }, o));
  if (e.guard === 'ink') drop({ kind: 'gem', id: pick(Object.keys(GEMS)), r: chance(0.3) ? 3 : 2 });
  if (e.guard === 'ringer') drop({ kind: 'jewel', id: pick(Object.keys(JEWELS)), q: randi(2, 4) });
  if (e.guard === 'ore') { for (const id of ['kindle', 'dust', 'drill']) drop({ kind: 'mat', id }); for (const id of ['ore3', 'ore3', 'ore4', 'ore4']) drop({ kind: 'mat', id }); }
}
