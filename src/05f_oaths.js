/* =====================================================================
   5f. OATHS: what they do. Words are in 02k_oaths.js.
   P.oath is a bag: oa('maw') is true under that Oath, oa('maw.out') when that notable is picked too. A hero could hold two.
   The rest of the game asks here at a few set moments, and only when P.oath is not null.
   All "more damage" adds up in one place, oathMore, so Oaths never multiply each other.
   ===================================================================== */
const oa = k => !!P && !!P.oath && !!P.oath[k];

/* ---------- Swearing ---------- */
const oathOpen = (h = hero()) => !!Save.d.mapsOpen && h.lvl >= OATH_LEVEL;
/** What opens a notable. They are counted together, and each stays done once it is, so none that was open ever shuts. vowed: see 07m. vowed3: see 07n. */
const oathSteps = () => [
  { on: carvedCount() >= OATH_AT[0], t: `${OATH_AT[0]} names carved into the Atlas` },
  { on: !!(Save.d.felled || []).length || !!Save.d.vowed, t: 'One of the four Erased Lords beaten' },
  { on: lastWins() > 0 || !!Save.d.vowed3, t: 'The Unwritten beaten' }
];
const oathPlaces = () => oathSteps().filter(s => s.on).length;
const vowsOf = (k, h = hero()) => ((h.vows && h.vows[k]) || []).filter(n => OATHS[k].nt[n]).slice(0, oathPlaces());
const oathOf = h => h.oath && OATHS[h.oath] && oathOpen(h) ? h.oath : null;
/** Something to swear or to pick. */
const oathWaiting = (h = hero()) => oathOpen(h) && (!oathOf(h) || vowsOf(h.oath, h).length < oathPlaces());
const oathHome = () => !run || inHub();
/** The first Oath is free, and so is the first change of mind. */
const oathPrice = (h = hero()) => (h.sworn || 0) < 2 ? 0 : OATH_COST;
/** The kind of Fragment a paid change uses up: whichever there is most of, or null. */
const spareFrag = () => { const f = Save.d.fragm || {}; return Object.keys(f).reduce((a, k) => f[k] > (a ? f[a] : 0) ? k : a, null); };
const canSwear = (k, h = hero(), cls = Save.d.cls) => oathOpen(h) && OATHS[k].cls === cls && h.oath !== k && (oathHome() || !h.oath) && Save.d.shards >= oathPrice(h) && (!oathPrice(h) || !!spareFrag());
function swear(k) { const h = hero(); if (!canSwear(k, h)) return false; if (oathPrice(h)) Save.d.fragm[spareFrag()]--; Save.d.shards -= oathPrice(h); h.oath = k; h.sworn = (h.sworn || 0) + 1; oathReset(); return true; }
/** Picks can be changed for free in the Sanctuary. Out in the field only an empty place can be filled. */
const canVow = (n, h = hero()) => { const k = oathOf(h); if (!k || !OATHS[k].nt[n]) return false; const l = vowsOf(k, h); return l.includes(n) ? oathHome() : l.length < oathPlaces(); };
function vow(n) { const h = hero(); if (!canVow(n, h)) return false; const l = vowsOf(h.oath, h), v = h.vows || (h.vows = {}); v[h.oath] = l.includes(n) ? l.filter(q => q !== n) : [...l, n]; oathReset(); return true; }
function oathReset() { if (run && P && P.cls === Save.d.cls) { P.rot = P.tense = P.anvil = P.ends = P.loose = 0; P.stacks = []; computeStats(); } }
function oathBag(h) { const k = oathOf(h); if (!k) return null; const o = { [k]: 1 }; const two = oathTwo(h, OATHS[k].cls); for (const n of two ? Object.keys(OATHS[k].nt) : vowsOf(k, h)) o[k + '.' + n] = 1; if (two) { o[two] = 1; for (const n in OATHS[two].nt) o[two + '.' + n] = 1; } return o; }

/* ---------- Casting something again from another place ---------- */
/** Run fn as if the hero stood somewhere else. What it throws, plants or schedules keeps the strength of the cast it belongs to. */
function atSpot(at, fn) {
  const keep = {}; for (const k of ['x', 'y', 'vx', 'vy', 'aim', 'ax', 'ay', 'dash', 'zip', 'inv', 'swing', 'castAt', 'k', 'splitAt']) keep[k] = P[k]; const was = spotNow, sh = castShare, all = [shots, zones, pets].map(l => new Set(l));
  spotNow = at; Object.assign(P, { x: at.x, y: at.y, aim: at.aim, ax: at.x + Math.cos(at.aim) * at.far, ay: at.y + Math.sin(at.aim) * at.far, castAt: { x: at.x, y: at.y }, k: 1 }); fn(); Object.assign(P, keep); spotNow = was;
  [shots, zones, pets].forEach((l, i) => { for (const q of l) if (!all[i].has(q)) { if (q.type === 'note') { q.stay = 1; q.a0 = at.aim; } if (sh !== 1) { if (i < 2) q.part = sh; else q.k = (q.k || 1) * sh; } } });
}
/** Use a worn skill again somewhere else, for nothing. share: how strong it is. A repeat never repeats itself. */
function castAgain(id, i, at, share, combos) {
  if (P.dead || P.kit[i] !== id) return; if (id === 'rewind') { ringFx(at.x, at.y, 125, '#e8d39a', 0.45, 7); blast(at.x, at.y, 125, 30 * share, { col: '#e8d39a', kb: 160 }); return; } // there is no way back to there
  const cd = P.cd.slice(), cdm = P.cdm.slice(), res = P.res, hp = P.hp, snap = P.snap, ab = srcAb, sh = castShare; srcAb = i; castShare = share; P.res = Math.max(res, resMax() / 2);
  atSpot(at, () => { CAST[id](ABIL[id]); if (combos) { fuseCast(id, i, at.aim); srcAb = i; } }); P.cd = cd; P.cdm = cdm; P.res = res; P.hp = Math.max(hp, P.hp); P.snap = snap; srcAb = ab; castShare = sh;
}

/* ---------- Small counters ---------- */
/** Short bonuses that stack. Each one runs out by itself. */
const addStack = t => { const l = P.stacks || (P.stacks = []); l.push(gameT + t); if (l.length > 10) l.shift(); };
const stacks = () => { if (!P.stacks) return 0; if (P.stacks.length && P.stacks[0] <= gameT) P.stacks = P.stacks.filter(t => t > gameT); return P.stacks.length; };
/** Is this foe stopped in time? Keepers are only slowed by it, but it counts. */
const halted = e => e.freeze > 0 || e.halt > gameT;
const blindFoe = e => { e.blind = gameT + 2; };
const isBlind = e => !!e && e.blind > gameT;
const PULLS = new Set(['anchor', 'well', 'stand']);
const rotMax = () => oa('rot.built') ? 14 : 10;
const critAt = () => oa('crucible.pressure') ? 80 : 100;
const lampMax = () => 4 + Save.up('lamp1') + (oa('bearer.more') ? 1 : 0);
const bellMax = () => oa('great.bronze') ? 1 : 3 + Save.up('bell2');
/** Seconds between beats, and what acting on one is worth. */
const beatLen = () => BEAT / (oa('chime') ? 1.35 : oa('great') ? 0.5 : 1);
const beatWorth = () => oa('chime') ? 1.5 : oa('great') ? 3 : 1.6;

/* ---------- Numbers the rest of the game asks for ---------- */
function oathMore(e, o) {
  let m = epiOn('kiln') && e.burn > 0 ? epiNum('kiln', 'burn') : 0; if (!P.oath) return 1 + m;
  if (oa('sundial.gnomon') && echoTag && echoTag.echo && (echoTag.stood || e.inStasis)) m += 0.2;
  if (oa('second.late') && halted(e)) m += 0.5;
  if (oa('rewind.credit') && P.hp < pastHp() - 1) m += 0.25;
  if (oa('maw') || oa('ledger.total')) m += (oa('maw') ? 0.04 : 0.03) * stacks();
  if (oa('mire')) m += 0.05 * Math.min(10, e.mire || 0);
  if (oa('rot')) m += 0.04 * Math.floor(P.rot || 0);
  if (oa('fray')) m += CUT.shred * (e.shred || 0) + (oa('fray.ravel') && P.loose > gameT ? 0.15 : 0);
  if (oa('moth.dust') && isBlind(e)) m += 0.35;
  if (oa('redactor') && cashing(e) && !o.dot && !o.proc) m += 0.08 * Math.floor((1 - Math.max(0, e.hp) / e.max) * 10);
  return 1 + m;
}
/** Added to the chance of a crit. 1 is certain. */
function oathCrit(e, o) {
  if (!P.oath || o.dot || o.proc) return 0;
  if (echoTag && oa('sundial.noon')) { const n = (echoTag.hits.get(e) || 0) + 1; echoTag.hits.set(e, n); return n > 2 ? 1 : 0; }
  return oa('chime') && srcAb >= 0 && P.onB[srcAb] ? 0.15 : 0;
}
const oathPoise = () => !P.oath ? 1 : oa('great') && P.onB[srcAb] ? 3 : oa('maw') && PULLS.has(P.kit[srcAb]) ? 2 : 1;
const oathHaste = () => oa('second.pocket') ? 1 + 0.12 * (P.pocket || 0) : oa('seam.out') && P.inOut > gameT ? 1.25 : 1;
const oathStride = () => oa('rot') ? 1 + 0.02 * Math.floor(P.rot || 0) : 1;
const oathArmor = () => oa('anvil.hot') && P.anvil > P.st.maxHp / 2 ? 0.1 : 0;
const oathTough = () => !P.oath ? 1 : (oa('great.tower') && beatLen() - P.beat < 0.5 ? 0.8 : 1) * (oa('mire.still') && P.wade > 1 ? 0.8 : 1) * (oa('tailor.weave') ? 1 - 0.02 * Math.min(10, P.tethers) : 1);
/** How much slower a foe's time runs. */
function oathSlow(e) { let k = 1; if (oa('mire') && e.wet) k *= firm(e) ? 0.85 : 0.7; if (e.halt > gameT && !(e.freeze > 0)) k *= 0.25; if (e.held > gameT) k *= firm(e) ? 0.8 : 0.6; return k; }

/* ---------- The hero is about to be hit, or has been ---------- */
/** True when the blow never lands. */
function oathWards(src, o, amt) {
  if (o.dot) return false; const no = (t, col) => { P.hitInv = 0.3; num(P.x, P.y - 12, t, col, 15); return true; };
  if (oa('moth') && isBlind(src) && chance(0.3)) return no('missed', '#ffe2a0');
  if (oa('anvil.brace') && !o.env && P.bulwark > 0 && gameT - P.braceAt < 0.3) { P.braceAt = -9; oathStore(amt * 1.25 * Math.pow(1.36, o.flat ? 0 : run.tier)); P.left = { x: P.x, y: P.y, t: gameT }; perfectDodge(src); return no('braced', '#ffd9a8'); }
  if (oa('moth.porch')) { const z = mine('lamp').find(q => !(q.porch > gameT) && dist(q, P) < LAMPSIDE); if (z) { z.porch = gameT + 10; z.rung = 0.35; bolt(z.x, z.y - 20, P.x, P.y - 14, '#c8ffe6'); Snd.play('ward', 0.1); return no('lamplight', '#c8ffe6'); } }
  return false;
}
const LAMPSIDE = 95;
/** Harm that did not get through. */
function oathStore(v) { if (oa('anvil') && v > 0) P.anvil = Math.min(P.st.maxHp, (P.anvil || 0) + v); }
/** A shot has met the shield. Just after it went up, that is a Perfect Dodge. */
function oathBlocked(s) {
  if (oa('anvil')) oathStore(s.dmg * (s.flat ? 1 : 1.25 * Math.pow(1.36, run.tier)));
  if (oa('anvil.brace') && P.bulwark > 0 && gameT - P.braceAt < 0.3) { P.braceAt = -9; P.left = { x: P.x, y: P.y, t: gameT }; perfectDodge(s.by); }
}
function oathStruck() { if (P.pocket) { P.pocket = 0; num(P.x, P.y - 28, 'pockets empty', '#b9a5ff', 12); } }

/* ---------- Oath of the Rewind ---------- */
const BACK = 3;
/** Where the hero was three seconds ago, or as far back as this place goes. */
const pastMe = () => P.trail && P.trail[0] || { x: P.x, y: P.y, hp: P.hp, t: gameT };
const pastHp = () => Math.min(pastMe().hp, P.st.maxHp);
function cleanSlate() { if (!oa('rewind.slate')) return; sched = sched.filter(s => !s.sore); P.slow = 0; P.cd[4] = 0; burst(P.x, P.y - 10, '#ffffff', 14, 160, 3); }
/** A killing blow. True when the hero has been put back to where they were. */
function oathDeath() {
  if (!oa('rewind') || run.turned) return false; const q = pastMe(), spot = { x: P.x, y: P.y }, log = (P.casts || []).filter(c => gameT - c.t < BACK), t0 = gameT - BACK;
  run.turned = 1; run.winded = true; run.unburied = 1; run.told = 0; for (let i = 0; i < 10; i++) ghosts.push({ x: lerp(P.x, q.x, i / 10), y: lerp(P.y, q.y, i / 10), t: 0.2 + i * 0.06, m: 0.8, face: P.aim, col: '#e8d39a' });
  P.dash = P.zip = null; P.hp = clamp(q.hp, P.st.maxHp * 0.15, P.st.maxHp); if (!L.locked || inRoom(L.locked, q.x, q.y)) { P.x = q.x; P.y = q.y; } P.inv = 1.2; P.trail = null; shots = shots.filter(s => s.mine || hypot(s.x - P.x, s.y - P.y) > 160);
  Snd.play('rewind'); Snd.play('stasis'); shake(12); slowmo = 0.5; flash(P.x, P.y, 420, '#e8d39a', 0.5); ringFx(P.x, P.y, 220, '#e8d39a', 0.7, 9); toast('Not yet. Three seconds ago.', '#e8d39a', 2.6); cleanSlate();
  if (oa('rewind.left')) for (const c of log) after(c.t - t0 + 0.2, () => { ghosts.push({ x: spot.x, y: spot.y, t: 0.5, m: 0.5, face: c.aim, col: '#e8d39a' }); castAgain(c.id, c.i, { x: spot.x, y: spot.y, aim: c.aim, far: c.far }, 1); });
  return true;
}

/* ---------- Chronomancer ---------- */
/** Follows one cast and all its echoes. */
const oathTag = () => oa('sundial') ? { hits: new Map() } : null;
function oathEcho(e) {
  echoTag = { hits: e.tag.hits, echo: 1, stood: zones.some(z => z.type === 'stasis' && z.t > 0 && hypot(z.x - e.x, z.y - e.y) < z.r) };
  if (oa('sundial.shadow')) { const n = e.who && !e.who.dead ? e.who : nearFoe(e.x, e.y, 560); if (n && canSee(n, e)) e.ang = Math.atan2(n.y - e.y, n.x - e.x); }
  if (!e.last) echoes.push(Object.assign({}, e, { t: 1, m: 1, mul: 0.3, last: 1 }));
}
ON.dodge.push(() => {
  if (!P.oath) return;
  if (oa('second')) {
    ringFx(P.x, P.y, 270, '#b9a5ff', 0.6, 8); flash(P.x, P.y, 420, '#6fe0ff', 0.3); Snd.play('stasis', 0.2);
    for (const e of near(P.x, P.y, 270)) { e.halt = gameT + 0.8; freezeFoe(e, 0.8); } for (const s of shots) if (!s.mine && hypot(s.x - P.x, s.y - P.y) < 270) s.stopT = gameT + 0.8;
    for (let i = 1; i < P.cd.length; i++) P.cd[i] = Math.max(0, P.cd[i] - 1);
    if (oa('second.pocket')) P.pocket = Math.min(3, (P.pocket || 0) + 1); if (oa('second.change')) addEntropy(25); if (oa('second.thief') && offCd('thief', 3)) P.cd[4] = 0;
  }
  if (oa('rot.fever') && P.rot >= 10) heal(P.st.maxHp * 0.05);
});

/* ---------- Riftwarden ---------- */
/** The hero has hold of a foe, or of a keeper who will not move. */
function pulled(e) {
  if (e.pullAt > gameT) return; e.pullAt = gameT + 0.4; e.haul = gameT + 0.9; addStack(4); if (oa('maw.out') && !firm(e)) stunFoe(e, 0.5); burst(e.x, e.y - 6, '#ff9d4d', 5, 140);
}
const ANVIL_DMG = 130, ANVIL_R = 185;
function letOut() {
  const f = (P.anvil || 0) / P.st.maxHp, far = oa('anvil.ring'), r = ANVIL_R * P.st.area * (far ? 1.5 : 1); if (f < 0.04) return; P.anvil = 0; const x = P.x, y = P.y;
  const go = k => { ringFx(x, y, r, '#ff9d4d', 0.45, 6 + 8 * f); Snd.play('boom', 0.06); shake(5 + 7 * f); blast(x, y, r, (12 + ANVIL_DMG * f) * k, { col: '#ffd9a8', kb: k < 1 ? -160 : 240, oath: 1 }); };
  go(1); if (far) after(0.4, () => go(0.5)); if (oa('anvil.quench')) heal(P.st.maxHp * f * 0.1);
}
/** Steady effects that Fracture can spend: every kit's, and a few that items and names give. */
const BUFFS = ['bulwark', 'spin', 'stand', 'bitter', 'night', 'split', 'carbon', 'red', 'orbit', 'brace', 'veil', 'quick', 'frenzyT'];
const BREAK_DMG = 150;
function fracture(e) {
  const had = {}, on = BUFFS.filter(k => P[k] > 0), weak = oa('fracture.hair') ? Math.min(3, ['chill', 'burn', 'poison', 'vuln', 'let'].filter(k => e[k] > 0).length + (halted(e) ? 1 : 0)) : 0, n = on.length + weak; if (!n || !offCd('fracture', on.length ? 0.6 : 2)) return;
  if (P.bulwark > 0) P.absorbed *= clamp(3 / Math.max(0.5, 3 - P.bulwark), 1, 3); // Bulwark answers as if held to its end
  for (const k of on) { had[k] = P[k]; P[k] = 0.001; } // run out at once, so each still does what it does at its end
  for (let i = 0; i < n; i++) after(0.06 + i * 0.09, () => {
    const x = e.x, y = e.y; pop(x, y, 118 * P.st.area, BREAK_DMG, '#ffc27a', { proc: false, oath: 1, kb: 90 });
    if (oa('fracture.fault')) for (const q of foes.filter(q => q !== e && awake(q) && dist(q, e) < 420).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, 3)) { bolt(x, y, q.x, q.y, '#ffc27a'); hitFoe(q, BREAK_DMG / 2, { oath: 1, col: '#ffc27a' }); }
  });
  num(e.x, e.y - 30, n > 1 ? `FRACTURE ×${n}` : 'FRACTURE', '#ffc27a', 17);
  if (oa('fracture.clean')) after(0.12 + n * 0.09, () => { if (!e.dead || P.dead) return; for (const k in had) P[k] = Math.max(P[k] || 0, had[k]); if (on.length) num(P.x, P.y - 20, 'clean break', '#ffd9a8', 14); });
}
ON.stagger.push(e => {
  if (oa('fracture.point')) { e.stagger += 1; e.staggerMax += 1; }
  if (oa('great.knell')) for (const z of bells()) ringBell(z, 24, 150);
});

/* ---------- Blightcaller ---------- */
/** Puddles a reaction reaches beyond the ones it began with. */
function oathChain(z, l) {
  if (!oa('crucible')) return l; const q = l.slice();
  for (let i = 0; i < q.length && q.length < 5; i++) for (const n of zones) if (q.length < 5 && n !== z && n.type === 'puddle' && !n.gone && !q.includes(n) && dist(n, q[i]) < (n.r + q[i].r) * 1.05) q.push(n); return q;
}
const chainMore = (q, i, z) => !P.oath ? 1 : Math.max(q.fill || 1, z.fill || 1) * (oa('crucible') ? 1 + 0.15 * Math.min(4, i) : 1) + (oa('crucible.boil') && q.age >= 3 ? 0.4 : 0) + (oa('crucible.third') && P.tonic && !/wrath|wind|stone/.test(P.tonic) ? 0.1 : 0);
function tonicJoins(x, y, r) { const t = P.tonic; if (t === 'wrath') for (const e of near(x, y, r)) e.burn = Math.max(e.burn, 3); else if (t === 'wind') for (const e of near(x, y, r)) tug(e, x, y, 90); else if (t === 'stone') for (const e of near(x, y, r)) stunFoe(e, 0.6); }
/** A new puddle drinks the ones like it that it touches. */
function oathMerge(z) { let n = 0; z.fill = 1; for (const q of zones) if (q.type === 'puddle' && !q.gone && q.el === z.el && q.t > 0 && hypot(q.x - z.x, q.y - z.y) < q.r + z.r) { z.r = Math.max(z.r, q.r); z.t = Math.max(z.t, q.t); z.fill = Math.min(4, z.fill + (q.fill || 1)); q.gone = true; q.t = 0; n++; } if (n) { z.r = Math.min(165 * P.st.area, z.r * 1.25); z.part = castShare * z.fill; } }
function oathThrow() { if (!oa('rot') || castShare !== 1) return; P.rot = Math.min(rotMax(), (P.rot || 0) + 1); P.rotT = 4; }
function oathDrink() { if (!oa('rot.purge') || !(P.rot >= 1)) return; const n = Math.floor(P.rot); P.rot = 0; Snd.play('glass'); ringFx(P.x, P.y, 130, '#a8f04a', 0.4, 8); srcAb = 0; for (const e of near(P.x, P.y, 150)) { poison(e, n); hitFoe(e, 4 * n, { proc: true, col: '#a8f04a' }); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; puddle('acid', P.x + Math.cos(a) * 105, P.y + Math.sin(a) * 105, 48 * P.st.area); } srcAb = -1; }

/* ---------- Bellwright ---------- */
function oathBeat() { if (oa('chime.run') && P.res >= 8) after(0.16, () => { for (const z of bells()) ringBell(z, 11, 108); }); }
const TENSE_DMG = 13;
function tension(id, i) {
  if (i === 4) return; if (!P.onB[i]) { P.tense = Math.min(10, (P.tense || 0) + (oa('clapper.wrong') && P.lastId && P.lastId !== id ? 2 : 1)); P.lastId = id; return; }
  P.lastId = id; const n = P.tense || 0; if (!n) return; P.tense = 0; const x = P.x, y = P.y, r = (105 + n * 9) * P.st.area, twice = n >= 10 && oa('clapper.held');
  const go = () => { ringFx(x, y, r, '#fff6c8', 0.35, 5 + n); flash(x, y, r * 1.4, '#ffe07a', 0.25); Snd.play('gong', 0.1); if (n > 4) Snd.play('boom', 0.08); shake(2 + n * 0.8); blast(x, y, r, TENSE_DMG * (1 + 0.15 * n), { col: '#fff6c8', kb: 60 + n * 14, oath: 1, fn: e => { if (oa('clapper.rim')) e.vuln = Math.max(e.vuln, 3); } }); };
  go(); if (twice) { after(0.18, go); P.hp = Math.max(1, P.hp - P.st.maxHp * 0.05); num(P.x, P.y - 18, 'held too long', '#ff9a6a', 14); } if (oa('clapper.ragged')) P.res = Math.min(resMax(), P.res + 4);
}

/* ---------- Lamplighter ---------- */
/** Move the lamps that walk. Each keeps its place beside the hero, and stops short of walls. */
function carryLamps(dt) {
  for (const z of mine('lamp')) {
    if (z.parked) continue; if (z.ox === undefined) { z.ox = z.x - P.x; z.oy = z.y - P.y; }
    const d = hypot(z.ox, z.oy), a = Math.atan2(z.oy, z.ox), k = d > 20 ? Math.max(0, Math.min(d, rayDist(P.x, P.y, a, d + 16) - 16)) / d : 1, tx = P.x + z.ox * k, ty = P.y + z.oy * k, f = 1 - Math.exp(-dt * 14); z.x = lerp(z.x, tx, f); z.y = lerp(z.y, ty, f);
  }
}
/** Closed shapes for the Pyre: how many lamps they join, and how far the floor has crept. */
function oathWeb(w) {
  if (!oa('pyre')) return w; w.n = new Set(w.tri.flat()).size; if (!oa('pyre.creep') || !w.n) return w;
  const cx = [...new Set(w.tri.flat())], x = cx.reduce((s, q) => s + q.x, 0) / w.n, y = cx.reduce((s, q) => s + q.y, 0) / w.n, k = 1 + (P.creep || 0); w.tri = w.tri.map(t => t.map(q => ({ x: x + (q.x - x) * k, y: y + (q.y - y) * k }))); return w;
}
/** One tick of the threads on a foe under an Oath. n: what Long Night makes of it. */
function oathBurn(e, on, inn, n, w) {
  let a = on ? 9 * n : 0, b = inn ? 8 * n : 0;
  if (oa('bearer') && on) { const still = w.ln.some(([p, q]) => (p.parked || q.parked) && segDist(e.x, e.y, p.x, p.y, q.x, q.y) < 11 + e.r); a *= (still ? 1 : 0.8) * (oa('bearer.procession') && P.moveT > 0 ? 2.5 : 1); if (oa('bearer.procession') && P.moveT > 0) b *= 2.5; }
  if (oa('pyre') && w.n) { const k = Math.max(n, w.n > 4 ? 2 : w.n > 3 ? 1.7 : 1.4); a = on ? 9 * (inn ? k : n) : 0; b = inn ? 8 * k : 0; } return a + b;
}
/** Watch who is inside the burning shape, about three times a second. */
function oathShape(e, inn) {
  if (oa('pyre.white')) { e.heat = inn ? (e.heat || 0) + 0.3 : 0; if (e.heat >= 4) { e.heat = 0; e.vuln = Math.max(e.vuln, 6); num(e.x, e.y - 20, 'white hot', '#ffffff', 14); Snd.play('shatter', 0.1); } }
  if (oa('pyre.keep') && e.inside && !inn) { e.held = gameT + 1.6; burst(e.x, e.y, '#5fe8b0', 6, 120); } e.inside = inn;
}
ZONE.ash = (z, dt) => { if ((z.tick -= dt) > 0) return; z.tick = 0.3; for (const e of foes.slice()) if (awake(e) && z.tri.some(t => inTri(e, t))) { e.burn = Math.max(e.burn, 1); hitFoe(e, 11, { dot: true, proc: true, col: '#ff9a5a' }); } };
{ const lamp = CAST.lamp, snuff = CAST.snuff;
  // Set Lamp on a lamp parks it or takes it up again, for nothing
  CAST.lamp = A => {
    if (oa('bearer.pole') && !spotNow) { const s = spot(340), z = mine('lamp').find(q => hypot(q.x - s.x, q.y - s.y) < 46); if (z) { z.parked = !z.parked; z.ox = z.x - P.x; z.oy = z.y - P.y; P.res = Math.min(100, P.res + costOf('lamp')); P.cd[srcAb] = P.cdm[srcAb] = 0.4; num(z.x, z.y - 26, z.parked ? 'parked' : 'carried', '#c8ffe6', 14); Snd.play('clank', 0.1); return; } }
    return lamp(A);
  };
  CAST.snuff = A => {
    const w = oa('pyre.ash') ? lampWeb() : null, tri = w && w.tri.map(t => t.map(q => ({ x: q.x, y: q.y }))), had = oa('bearer.carry') && !tw('lamp.relight') ? mine('lamp').map(z => ({ z, ox: z.ox, oy: z.oy, parked: z.parked, x: z.x, y: z.y })) : [], r = snuff(A); if (r === false) return r;
    if (tri && tri.length) { const x = tri.flat().reduce((s, q) => s + q.x, 0) / tri.length / 3, y = tri.flat().reduce((s, q) => s + q.y, 0) / tri.length / 3; zones.push({ type: 'ash', ab: srcAb, x, y, r: 10, t: 4, m: 4, age: 0, tick: 0.3, tri }); }
    if (had.length) asSkill('lamp', () => after(4, () => { let n = 0; for (const q of had) if (!(q.z.t > 0) && mine('lamp').length < lampMax()) { const at = q.parked ? { x: q.x, y: q.y } : { x: P.x + (q.ox || 0), y: P.y + (q.oy || 0) }; plantZone({ type: 'lamp', x: solidAt(at.x, at.y) ? P.x : at.x, y: solidAt(at.x, at.y) ? P.y : at.y, ox: q.ox, oy: q.oy, parked: q.parked, r: 15, t: 18, giant: tw('lamp.giant'), burnT: 0 }, lampMax()); n++; } if (n) Snd.play('light'); })); return r;
  };
}

/* ---------- Scrivener ---------- */
/** Was this foe's full name cashed by the blow landing now? */
const cashing = e => P.cashE === e && P.cashT === gameT;
const nearestTo = (e, n, r, not = e) => foes.filter(q => q !== e && q !== not && awake(q) && !q.calm && dist(q, e) < r).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, n);
/** Put a whole name on a foe without the pen: red ink and luck have no part in it. */
function copyName(from, q, n) { bolt(from.x, from.y - 12, q.x, q.y - 12, '#c9adff'); q.let = Math.max(q.let || 0, Math.min(fullName(), n)); q.letT = 9; }
/** A name of n letters has just been struck from e. The blow itself is still to come. */
function oathCash(e, n) {
  const i = srcAb, full = n >= 5;
  if (full) {
    P.cashE = e; P.cashT = gameT; if (oa('redactor.heavy')) takePoise(e, 20);
    if (oa('ledger')) for (const q of nearestTo(e, oa('ledger.over') ? 5 : 3, 420)) { copyName(e, q, n); if (oa('ledger.entry')) { q.burn = Math.max(q.burn, e.burn); if (e.poison > q.poison) { q.poison = e.poison; q.poisonT = 4; } } if (oa('ledger.total')) addStack(5); }
  }
  if (oa('redactor.clause') && P.kit[i] === 'strike' && e.elite && !e.elite.includes('struck')) {
    const k = pick(e.elite); e.born = e.born || e.elite.slice(); e.elite = e.elite.filter(q => q !== k); if (!e.elite.length) e.elite = ['struck']; if (k === 'shielding') e.wardHp = e.wardMax = 0; if (k === 'hasted') e.spd /= 1.3; num(e.x, e.y - 34, ELITE[k].n, '#8d8478', 15); Snd.play('scratch');
  }
  if (e.wrote && castShare === 1) { const l = e.wrote; e.wrote = null; l.forEach((id, j) => { const s = slotOf(id), at = { x: e.x, y: e.y, aim: P.aim, far: 60 }; if (s < 1) return; after(0.1 + j * 0.16, () => { burst(at.x, at.y, '#b18cff', 14, 220, 3.5); num(at.x, at.y - 26, ABIL[id].n, '#c9adff', 14); castAgain(id, s, at, 0.9, oa('palimpsest.old')); }); if (oa('palimpsest.clean')) after(0.02, () => { P.cd[s] = Math.max(0, P.cd[s] - 1); }); }); }
}
/** Left on an elite whose affixes have all been struck out. Kept out of any list of affixes to roll. */
Object.defineProperty(ELITE, 'struck', { value: { n: 'Struck', col: '#8d8478' }, enumerable: false });

/* ---------- When the hero casts, hits and kills ---------- */
function oathCast(id, i, aim) {
  frayCast(id, i);
  if (oa('rewind')) { if (i !== 4 && id !== 'rewind') (P.casts || (P.casts = [])).push({ t: gameT, id, i, aim, far: hypot(P.ax - P.x, P.ay - P.y) }); if (id === 'rewind' && !P.mark) cleanSlate(); }
  if (id === 'rewind' && P.snap && P.snap.t === gameT) cleanSlate();
  if (id === 'bulwark') P.braceAt = gameT;
  if (oa('anvil') && id === 'flail' && P.combo === 2) after(0.1, letOut);
  if (oa('rot.share') && id === 'bitter' && P.rot >= 1) { const n = Math.floor(P.rot); P.rot = 0; for (const e of near(P.x, P.y, 300)) { bolt(P.x, P.y - 12, e.x, e.y - 8, '#a8f04a'); poison(e, n); hitFoe(e, 5 * n, { proc: true, col: '#a8f04a' }); } }
  if (oa('clapper')) tension(id, i);
  if (id === 'round') P.roundAt = gameT;
}
function oathHit(e, d, crit, o) {
  const id = isWorn(srcAb) ? P.kit[srcAb] : null;
  if (oa('moth') && (id === 'drawn' || id === 'moths') && !o.dot) blindFoe(e);
  if (oa('maw') && (id === 'anchor' || id === 'stand') && !o.dot) pulled(e);
  if (oa('palimpsest') && id && borrowed(id, P.cls) && castShare === 1 && !e.dead) {
    if (oa('palimpsest.margin') && !e.dead) { const by = e.marginBy || (e.marginBy = []); if (by[srcAb] !== P.castN[srcAb]) { by[srcAb] = P.castN[srcAb]; write(e, 1); } }
    if (e.let > 0) { const l = e.wrote || (e.wrote = []); if (!l.includes(id)) { l.push(id); if (l.length > (oa('palimpsest.layers') ? 2 : 1)) l.shift(); num(e.x, e.y - 30, `${ABIL[id].n}, written`, '#b18cff', 12); } }
  }
  if (o.dot || o.proc || o.oath) return;
  if (oa('fracture') && !e.dead && (e.stun > 0 || e.stagger > 0 || halted(e)) && (srcAb > 0 && HEAVY.has(id) || !srcAb && P.combo === 2)) fracture(e);
  if (oa('chime.bright') && crit && srcAb >= 0 && P.onB[srcAb] && offCd('bright', 0.3)) P.res = Math.min(resMax(), P.res + 2);
  if (cashing(e) && e.boss && e.stagger > 0 && oa('redactor.bar') && e.barred !== e.breaks) { e.barred = e.breaks; const v = d / P.st.dmg / STAGGER_DMG / (e.vuln > 0 ? 1.35 : 1); after(0.2, () => { if (e.dead) return; num(e.x, e.y - 40, 'BLACK BAR', '#ffffff', 18); beams.push({ fx: true, x: e.x - 90, y: e.y, x2: e.x + 90, y2: e.y, w: 22, col: '#1c1430', t: 0.35, m: 0.35 }); Snd.play('boom'); hitFoe(e, v, { proc: true, col: '#c9adff' }); }); }
}
function oathKill(e) {
  if (!P.oath) return;
  if (oa('rewind.twice') && e.elite && run.turned && (run.told = (run.told || 0) + 1) >= 5) { run.turned = 0; run.told = 0; toast('The Oath holds again', '#e8d39a', 2.4); Snd.play('stasis'); }
  if (oa('maw.swallow') && zones.some(z => z.type === 'well' && z.t > -0.1 && dist(z, e) < z.r)) refund(1);
  if (oa('mire.drown') && !e.boss) { const z = zones.find(q => q.type === 'puddle' && !q.gone && dist(q, e) < q.r + e.r * 0.5); if (z) { const x = e.x, y = e.y, el = z.el, keep = srcAb; srcAb = z.ab === undefined ? -1 : z.ab; after(0.05, () => puddle(el, x, y, 52 * P.st.area)); srcAb = keep; } }
  if (oa('moth.wings') && srcAb > 0 && P.kit[srcAb] === 'moths' && offCd('wings', 0.08)) for (let i = 0; i < 2; i++) seeker(e.x, e.y, 9, { on: lit(2), small: 1 });
  if (oa('redactor.notice') && cashing(e) && srcAb > 0 && offCd('notice', 4)) { const s = srcAb; after(0.02, () => { P.cd[s] = 0; num(P.x, P.y - 20, 'again', '#c9adff', 15); }); }
  if (oa('ledger.due') && e.let > 0) for (const q of nearestTo(e, 1, 420)) copyName(e, q, e.let);
}

/* ---------- Once per step ---------- */
function tickOaths(dt) {
  if (!P.oath) return;
  if (oa('rewind')) { const l = P.trail || (P.trail = []); if (!l.length || gameT - l[l.length - 1].t > 0.1) l.push({ x: P.x, y: P.y, hp: P.hp, t: gameT }); while (l.length > 1 && gameT - l[1].t > BACK) l.shift(); if (P.casts) P.casts = P.casts.filter(c => gameT - c.t < BACK); }
  if (oa('maw')) {
    for (const e of foes) { if (e.dead) continue; if (e.pull && e.pull !== e.lastPull) { e.lastPull = e.pull; pulled(e); } if (oa('maw.company') && e.haul > gameT && !e.heavy && !firm(e)) for (const b of foes) if (b !== e && b.poiseMax && !b.dead && dist(b, e) < b.r + e.r + 12) { e.haul = 0; takePoise(b, 8); num(b.x, b.y - 24, 'crushed in', '#ffd66b', 13); shake(3); break; } }
    for (const z of zones) if (z.type === 'well') { const got = z.got || (z.got = new Set()); for (const e of near(z.x, z.y, z.r * 0.8)) if (!got.has(e)) { got.add(e); pulled(e); } else e.haul = gameT + 0.3; if (oa('maw.ground')) { if (!z.fed) { z.fed = 1; z.t *= 1.5; z.m *= 1.5; } const d = hypot(P.ax - z.x, P.ay - z.y); if (d > 10) { const x = z.x + (P.ax - z.x) / d * Math.min(d, 85 * dt), y = z.y + (P.ay - z.y) / d * Math.min(d, 85 * dt); if (!solidAt(x, y)) { z.x = x; z.y = y; } } } }
  }
  if (oa('mire')) {
    const q = zones.filter(z => z.type === 'puddle' && !z.gone && z.t > 0);
    for (const e of foes) { if (e.dead) continue; e.wet = q.some(z => hypot(z.x - e.x, z.y - e.y) < z.r + e.r * 0.5); e.mire = e.wet ? Math.min(10, (e.mire || 0) + dt) : Math.max(0, (e.mire || 0) - dt * 2); if (e.wet && oa('mire.mud') && !firm(e) && (e.st === 'lunge' || e.st === 'rush')) { rest(e, 0.9); num(e.x, e.y - 14, 'stuck', '#a8f04a', 12); } }
    P.wade = q.some(z => dist(z, P) < z.r) ? (P.wade || 0) + dt : 0;
  }
  if (oa('rot') && P.rot > 0) {
    const low = P.st.maxHp * (oa('rot.built') ? 0.1 : 0) + 1; if (P.hp > low) P.hp = Math.max(low, P.hp - P.st.maxHp * 0.004 * Math.floor(P.rot) * dt);
    if ((P.rotT -= dt) <= 0) P.rot = Math.max(0, P.rot - 2.5 * dt);
  }
  if (oa('chime.over') && P.orbit > 0 && P.res >= 8 && gameT - P.roundAt < 15) P.orbit = Math.max(P.orbit, 0.3);
  if (oa('bearer')) carryLamps(dt);
  if (oa('pyre.creep')) P.creep = lampWeb().n ? Math.min(0.3, (P.creep || 0) + 0.05 * dt) : 0;
  if (oa('moth')) {
    if (mine('lamp').some(z => dist(z, P) < LAMPSIDE)) heal(P.st.maxHp * 0.01 * dt, true);
    if (oa('moth.drawn')) for (const e of foes) if (!e.dead && isBlind(e)) { const z = mine('lamp').sort((a, b) => dist(a, e) - dist(b, e))[0]; if (z) tug(e, z.x, z.y, 85 * dt); }
  }
}
