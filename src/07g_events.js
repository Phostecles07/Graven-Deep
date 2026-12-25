/* =====================================================================
   7g. MAP EVENTS: one special thing a map may hold, and the two that exist
   To add one, give EVENTS an entry. The rest finds it there:
     from      lowest map tier it appears in
     odds      share of maps that have it, at the time a map is opened
     build     (lv, ev, from, boss) while the place is laid out: pick a room, put a prop down. Seeded, so it is the same every visit
     enter     (ev) once foes stand in their places and the hero has woken
     tick      (dt, ev) every step
     goal      (ev) a line for the display while it is under way, or null
     kill      (e, ev) a foe that was not summoned has fallen
     words     what the Atlas and Blue Wax call it
   A map's own events are the list way.ev. Each is { k: which, ...whatever it must remember }, and they are kept in the save.
   ===================================================================== */
const EVENTS = {};
/** Decide what a map holds, the first time it is entered. Never more than one by chance: every kind takes its share of a single number. */
function rollEvents(w) {
  if (w.ev) return w.ev; w.ev = []; if (w.done || atl('kings')) return w.ev; let x = fated(20);
  for (const k in EVENTS) { const E = EVENTS[k]; if (w.m.t < E.from) continue; if ((x -= E.odds()) < 0) { w.ev.push({ k }); break; } } return w.ev;
}
/** Put a chosen event in a map that has not been entered yet, beside whatever chance gives it. For Atlas wax. */
function addEvent(w, k) { const own = rollEvents(w); if (!own.some(e => e.k === k)) own.push({ k }); }
const eventsHere = () => { const w = onWay(); return w && w.ev || []; };
const eventHere = k => eventsHere().find(e => e.k === k);
const buildEvents = (lv, from, boss) => { for (const e of lv.spec.events) if (EVENTS[e.k].build) EVENTS[e.k].build(lv, e, from, boss); };
const enterEvents = () => { for (const e of eventsHere()) if (EVENTS[e.k].enter) EVENTS[e.k].enter(e); };
const tickEvents = dt => { for (const e of eventsHere()) if (EVENTS[e.k].tick) EVENTS[e.k].tick(dt, e); };
const eventKill = f => { for (const e of eventsHere()) if (EVENTS[e.k].kill) EVENTS[e.k].kill(f, e); };
const eventGoal = () => { for (const e of eventsHere()) { const t = EVENTS[e.k].goal && EVENTS[e.k].goal(e); if (t) return t; } return null; };
/** Rooms an event may use: ordinary ones, without the Namestone, that no other event has claimed. */
const eventRooms = (lv, from, boss) => { const taken = stoneRoom(from, boss); return lv.rooms.filter(r => (r.type === 'combat' || r.type === 'elite') && r !== taken && !r.claimed); };

/** Room to run in the middle of a room: no water, pillars, traps or crates inside a circle. */
function clearCircle(lv, r, R) {
  const near = (x, y, m) => hypot(x - r.px, y - r.py) < R + m; for (let y = r.y0 + 1; y < r.y1; y++) for (let x = r.x0 + 1; x < r.x1; x++) if (near((x + .5) * T, (y + .5) * T, 24)) lv.tile[y * MW + x] = 1;
  lv.traps = lv.traps.filter(t => !near(t.x, t.y, t.kind === 'vent' ? 160 : 30)); lv.props = lv.props.filter(p => p.use || p.room !== r || !near(p.x, p.y, 24));
}

/* ---------- Teaching a skill outright ---------- */
const LIFE = Object.keys(SKILLS).filter(k => /Gath|Craft/.test(SKILLS[k].g)), FIGHT = Object.keys(SKILLS).filter(k => SKILLS[k].g === 'Combat');
/** What a minute's fighting or delving brings, before the depth of the place. Measured with a scripted hero. */
const TRAIN = { onslaught: 30, precision: 17, vitality: 16, warding: 25, agility: 30, slayer: 20, delving: 40 };
/** Experience worth so many minutes of training a skill in this map. Work with the hands goes by the best ore or herb the hero could use. */
function training(id, min) {
  if (TRAIN[id]) return min * TRAIN[id] * (1 + run.floor * 0.2 + run.tier * 0.3);
  const best = TIER_REQ.filter(q => q <= skill(id)).length - 1; return min * 36 * Math.pow(1.85, Math.min(best, 3 + Math.floor(run.tier / 3), 4));
}
/** What a gift of experience will really add, after bonuses and with a limit on levels. */
const giftOf = (id, xp, levels = 99) => { const have = Save.d.sk[id] || 0; return Math.max(0, Math.round(Math.min(xp * skillRate(id), XP_AT[Math.min(99, skill(id) + levels)] - have))); };
function giveSkill(id, xp, levels) { const n = giftOf(id, xp, levels); if (n) gainSk(id, n / skillRate(id)); return n; }

/* =====================================================================
   Namestone Shrine: thirty seconds inside a ring that closes behind you
   ev: { done } once its lesson has been learned, { offer, xp } while one is still to be picked
   ===================================================================== */
const RING_R = 290, RING_T = 30, RING_FULL = 60, RING_MOST = 16;
EVENTS.shrine = {
  from: 1, odds: () => 0.15 + (atl('shrine') ? 0.2 : 0), words: 'a Namestone Shrine',
  build(lv, ev, from, boss) {
    const r = pick(eventRooms(lv, from, boss)); if (!r) return; r.claimed = 1; clearCircle(lv, r, RING_R);
    lv.props.push({ kind: ev.done ? 'ringdone' : 'ringstone', x: r.px, y: r.py, r: 20, hp: 1e9, room: r, seed: 0, sealed: true, use: ev.done ? null : ev.offer ? 'Choose what to learn' : 'Touch the shrine', go: 'ring' });
  },
  tick(dt, ev) { if (L.ring) tickRing(dt, ev); else if (run.state === 'play' && !(gameT < (this.at || 0))) { this.at = gameT + 0.5; if (!inFight() && L.props.some(p => p.kind === 'ringstone' && !p.sealed && dist(p, P) < 300)) teach('ring'); } },
  goal: () => null
};
GO.ring = p => {
  const ev = eventHere('shrine'); if (!ev || ev.done || L.ring) return; if (ev.offer) return UI.show('lesson');
  if (P.fight > gameT) { Snd.play('deny', 0.3); num(P.x, P.y, 'not with them so close', '#ffb06b', 13); return; }
  say([['', 'The names on this stone are still being scraped, from the inside. Touch it and a ring closes round you for thirty seconds. Whoever is in there with you will want you gone. The more of them you put down, the more the stone teaches you.']], null, [{ t: 'Touch it', fn: () => openRing(p) }, { t: 'Leave it alone', fn: () => {} }]);
};
function openRing(p) {
  L.ring = { x: p.x, y: p.y, r: RING_R, t: RING_T, next: 0.8, wave: 0, worth: 0, prop: p }; p.use = null; Snd.play('seal'); Snd.play('roar', 0.2); shake(9); ringFx(p.x, p.y, RING_R, '#ff9a6a', 0.7, 9); toast('Hold on', '#ff9a6a', 2);
}
/** How much of the full lesson has been earned, from 0.05 to 1. */
const ringShare = R => clamp(R.worth / RING_FULL, 0.05, 1);
/** Hold a body inside the ring, or keep it out. */
function ringHold(o, R, r, out) { const d = hypot(o.x - R.x, o.y - R.y), m = out ? R.r + r : R.r - r; if (out ? d >= m : d <= m) return false; const a = Math.atan2(o.y - R.y, o.x - R.x); o.x = R.x + Math.cos(a) * m; o.y = R.y + Math.sin(a) * m; collideTiles(o, Math.min(r, FEET)); return true; }
function tickRing(dt, ev) {
  const R = L.ring; if (P.dead) return; if (ringHold(P, R, P.st.r)) { P.dash = P.zip = null; } if (P.mark) ringHold(P.mark, R, P.st.r);
  P.fight = Math.max(P.fight || 0, gameT + 0.5); const own = foes.filter(e => e.ring && !e.dead); for (const e of foes) if (!e.dead && !e.wait) if (ringHold(e, R, e.r, !e.ring && !(e.minion && hypot(e.x - R.x, e.y - R.y) < R.r))) { e.pull = null; if (!e.ring) e.kx = e.ky = 0; }
  if ((R.t -= dt) <= 0) return closeRing(ev);
  if (((R.next -= dt) <= 0 || (own.length < 3 && R.next < 4)) && R.t > 2.5 && own.length < RING_MOST) { R.next = 6; ringWave(R, own.length); }
}
/** One wave: a pack's worth, a little more each time, never an elite. They are nobody's loot. */
function ringWave(R, there) {
  let n = 0; for (const [k] of rollPack({ type: 'combat' }, ++R.wave)) {
    if (k === 'pod' || k === 'necro' || there + n >= RING_MOST) continue; let p = null, best = -1; for (let i = 0; i < 10; i++) { const a = rand(TAU), d = rand(90, R.r - 34), q = { x: R.x + Math.cos(a) * d, y: R.y + Math.sin(a) * d }, far = Math.min(200, dist(q, P)); if (far > best && tileAt(q.x, q.y) === 1) { best = far; p = q; } } if (!p) continue;
    n++; Object.assign(spawnFoe(k, p.x, p.y), { ring: 1, minion: true, room: null });
  } if (n) Snd.play('raise');
}
function closeRing(ev) {
  const R = L.ring; L.ring = null; for (const e of foes.slice()) if ((e.ring || e.minion) && !e.dead && hypot(e.x - R.x, e.y - R.y) < R.r + 40) { e.ring = 0; e.minion = true; e.spawn = 0; e.hp = 0; killFoe(e); } shots = shots.filter(s => s.mine); teles = teles.filter(t => !t.owner || !t.owner.dead);
  // Which three does not change with another try, and what was earned is kept until it is spent
  const some = (l, n) => seeded((Save.d.way.seed ^ 0x51ED27) >>> 0, () => shuffle(l.slice()).slice(0, n)); ev.offer = some(LIFE, 2).concat(some(FIGHT, 1)); ev.share = Math.round(ringShare(R) * 100) / 100; R.prop.use = 'Choose what to learn';
  eventPays(R.x, R.y); Snd.play('clear'); ringFx(R.x, R.y, R.r, '#ffd89a', 0.9, 9); flash(R.x, R.y, 380, '#ffd89a', 0.5); Save.write(); after(0.9, () => { if (!P.dead && ev.offer && !UI.open) UI.show('lesson'); });
}
const lessonXp = (ev, id) => giftOf(id, training(id, 5) * ev.share);

/* =====================================================================
   The Nameless Procession: three pilgrims to walk to the guardian's hall
   ev: { on: walking, ps: [{ n: who, hp, let: letters, face, dead, home }], got: letters found, chest: the cache is waiting, done }
   Health is PILGRIM_HP, or twice that with a face. Foes hurt them as they would on the first floor, whatever the tier.
   ===================================================================== */
const PILGRIMS = [
  ['Annis Calloway', 'Calloway. I sold candles. I had forgotten candles.'], ['Joss Pellar', 'Pellar! Say it again. No, let me say it.'], ['Old Tamsin', 'Tamsin. They called me old when I was thirty.'],
  ['Corin Vane', 'I held a horse for Lord Hale once. The horse came home.'], ['Maud Isley', 'Lady Corvane was always late. She said the clock was wrong, and so it was.'], ['Peter Rusk', 'I carried chain for Lord Isham. He drew this road, then he rubbed it out.'],
  ['Hob Farrow', 'We burned the chairs that winter. Lady Merrow counted them.'], ['Sister Wenna', 'There were four of them scraped out in one night. I heard the chisels.'], ['Linnet Ash', 'Ash. My mother was Ash too. That makes two of us.'],
  ['Garrick Thole', 'It was not the king who asked for it. Something asked the king.'], ['Bede Marlow', 'I had a stone. It was a good stone. I should like to see it.'], ['Ivy Quarrel', 'Quarrel by name. My husband made that joke for forty years.']
];
const PILGRIM_HP = 160, WALK_SLOW = 0.4, WALK_FAR = 700, WALK_WARY = 330, LETTERS = 2, WALK_ELITES = 6;
EVENTS.walk = {
  from: 3, odds: () => 0.1, words: 'the Nameless Procession',
  build(lv, ev, from) { if (!ev.ps) { const who = shuffle(PILGRIMS.map((_, i) => i)); ev.ps = [0, 1, 2].map(i => ({ n: who[i], hp: PILGRIM_HP, let: 0 })); } if (!ev.on && !ev.done) for (let i = 0; i < 3; i++) lv.props.push({ kind: 'npc_pilgrim', npc: 'pilgrim', x: from.px + (i - 1) * 46, y: from.py - 78 - (i === 1 ? 20 : 0), r: 10, hp: 1e9, room: from, seed: 0, use: 'Speak to the pilgrims', go: 'walk' }); },
  enter(ev) {
    const r = L.boss; L.path = walkField(r); L.walk = null; if (ev.on && !ev.done) startWalk(ev); if (ev.chest) putCache(ev);
    if (ev.done || !ev.ps.some(p => !p.dead && !p.home)) return;
    // Enough people on the way whose letters can be taken
    const way = new Set(roomsTo(r)), open = L.rooms.filter(q => q.state !== 'clear' && !calm(q) && q !== r), on = open.filter(q => way.has(q)), rooms = on.length ? on : open; let n = WALK_ELITES - (ev.got || 0) - foes.filter(e => e.elite && !e.minion).length;
    for (let i = 0; n > 0 && rooms.length; i++, n--) { const q = rooms[i % rooms.length], light = Object.keys(L.biome.foes).filter(k => k !== 'mite' && k !== 'pod'); setPack([[pick(light), true]], roomPoint(q, 200), q); }
  },
  tick(dt, ev) { if (L.walk) tickWalk(dt, ev); for (const e of foes) if (e.borne && !e.dead) borneTick(e, dt); },
  goal(ev) { if (!ev.on || ev.done) return null; if (ev.chest) return 'Open the Memory Cache'; const k = L.walk ? L.walk.filter(p => !p.face).length * LETTERS - L.walk.reduce((s, p) => s + (p.face ? 0 : p.let), 0) : 0; return k ? `Walk the pilgrims to the hall. ${k} ${k === 1 ? 'letter' : 'letters'} still missing` : 'Walk the pilgrims to the hall'; },
  kill(e) { if (!L.walk || !e.elite || e.bare || !L.walk.some(p => !p.face)) return; orbs.push({ kind: 'letter', x: e.x, y: e.y, vx: rand(-90, 90), vy: rand(-90, 90), t: 600, v: 1 }); }
};
/** Rooms on the shortest way from the entrance. */
function roomsTo(r) { const from = new Map([[L.start, null]]), q = [L.start]; for (const a of q) for (const b of a.links) if (!from.has(b)) { from.set(b, a); q.push(b); } const l = []; for (let a = r; a; a = from.get(a)) l.unshift(a); return l; }
/** Steps to a room from every bit of plain floor. Barred doors count as open: nobody here walks through one. */
function walkField(r) { const f = new Int16Array(MW * MH).fill(-1), q = [r.cy * MW + r.cx]; f[q[0]] = 0; for (const c of q) for (const s of [1, -1, MW, -MW]) { const n = c + s; if (f[n] < 0 && L.tile[n] === 1) { f[n] = f[c] + 1; q.push(n); } } return f; }
GO.walk = () => {
  const ev = eventHere('walk'); if (!ev || ev.on) return;
  say([['pilgrim', 'Three of them, holding on to each other\'s sleeves. Their faces are smooth plaster.'], ['pilgrim', 'One of them points down the road, towards the guardian\'s hall. They have been told there are names there. They cannot fight.']], null,
    [{ t: 'Walk with them', fn: () => { ev.on = 1; L.props = L.props.filter(p => p.go !== 'walk'); startWalk(ev); Save.write(); Snd.play('clear'); teach('walk'); } }, { t: 'Not now', fn: () => {} }]);
};
/** Set the pilgrims down behind the hero. They always start from where the hero wakes, so nobody is left alone in the dark. */
function startWalk(ev) {
  L.walk = ev.ps.filter(p => !p.dead && !p.home); if (!L.walk.length) L.walk = null; else L.walk.forEach((p, i) => { const s = inRoom(L.start, P.x, P.y) ? { x: L.start.px + (i - 1) * 46, y: L.start.py - 78 } : besideOf(P, 40, 110); if (tileAt(s.x, s.y) !== 1) { s.x = P.x; s.y = P.y; } p.hp = Math.max(p.hp, pilgrimMax(p) / 2); WALKER.set(p, { x: s.x, y: s.y, r: 12, face: 0.8, vel: 0, stuck: 0, hurt: 0, say: null, sayT: 0 }); });
}
/** Where each pilgrim is. Kept apart from the event, which is written to the save. */
const WALKER = new WeakMap(), bodyOf = p => WALKER.get(p);
const pilgrimMax = p => PILGRIM_HP * (p.face ? 2 : 1);
const walkers = () => L && L.walk ? L.walk.map(bodyOf) : [];
const pilgrimPace = p => P.st.move * (p.face ? 1 : WALK_SLOW);
/** Is anyone hostile in plain sight? Pilgrims will not walk up to the dead by themselves. */
const wary = b => foes.some(e => !e.dead && !e.wait && !e.boss && dist(e, b) < WALK_WARY && canSee(b, e));
function tickWalk(dt, ev) {
  for (const p of L.walk.slice()) {
    const b = bodyOf(p); b.hurt = Math.max(0, b.hurt - dt); b.sayT = Math.max(0, b.sayT - dt); if ((b.look = (b.look || 0) - dt) <= 0) { b.look = 0.25; b.wary = wary(b); }
    if (inRoom(L.boss, b.x, b.y, -1.6 * T)) { arrive(p, b, ev); continue; }
    if (!b.wary) p.hp = Math.min(pilgrimMax(p), p.hp + 4 * dt);
    const go = !b.wary && !P.dead && dist(b, P) < WALK_FAR; if (!go) { b.vel = 0; b.stuck = 0; if (dist(b, P) < WALK_FAR) b.face = angTo(b, P); continue; }
    const a = flowDir(b, L.path, null), x = b.x, y = b.y; if (a !== null) { b.face = a; moveBody(b, Math.cos(a) * pilgrimPace(p) * dt, Math.sin(a) * pilgrimPace(p) * dt, 12); } b.vel = a === null ? 0 : p.face ? 1 : 0.5;
    for (const o of walkers()) if (o !== b) { const d = dist(b, o); if (d < 26) { const q = d > 0.1 ? angTo(o, b) : rand(TAU); moveBody(b, Math.cos(q) * 40 * dt, Math.sin(q) * 40 * dt, 12); } }
    // Failsafe: anyone who has got nowhere for three seconds is set back on the road, one step further along it
    b.stuck = hypot(b.x - x, b.y - y) < pilgrimPace(p) * dt * 0.3 ? b.stuck + dt : Math.max(0, b.stuck - dt); if (b.stuck > 3) { b.stuck = 0; const s = nextStep(b); if (s) { b.x = s.x; b.y = s.y; } }
  }
  if (L.walk && !L.walk.length) L.walk = null;
}
/** The middle of the next floor tile towards the hall, looking further out if the body is somewhere the road does not reach. */
function nextStep(b) { const tx = Math.floor(b.x / T), ty = Math.floor(b.y / T), here = L.path[ty * MW + tx]; for (let r = 1; r < 9; r++) { let best = null, bv = here < 0 ? 1e9 : here; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const v = tx + x < 0 || ty + y < 0 || tx + x >= MW || ty + y >= MH ? -1 : L.path[(ty + y) * MW + tx + x]; if (v >= 0 && v < bv) { bv = v; best = { x: (tx + x + .5) * T, y: (ty + y + .5) * T }; } } if (best) return best; } return null; }
function arrive(p, b, ev) {
  p.home = 1; p.hx = Math.round(b.x); p.hy = Math.round(b.y); L.walk.splice(L.walk.indexOf(p), 1); (L.home = L.home || []).push(p); Snd.play('clear'); burst(b.x, b.y, '#ffd89a', 24, 180, 3, 0.9, -120); if (!L.walk.length) endWalk(ev); Save.write();
}
/** Nobody is left on the road: the ones who made it leave something, and the ones who did not have already said what they had to say. */
function endWalk(ev) { const n = ev.ps.filter(p => p.home).length; if (n) { ev.chest = 1; putCache(ev); toast(n === 3 ? 'All three of them made it' : n === 2 ? 'Two of them made it' : 'One of them made it', '#ffd89a', 3); } else { ev.done = 1; toast('There is nobody left to walk with', '#a79f8f', 3); } Save.write(); }
function putCache(ev) { const l = ev.ps.filter(p => p.home); L.home = l; for (const p of l) if (!bodyOf(p)) WALKER.set(p, { x: p.hx, y: p.hy, r: 12, face: 0.8, vel: 0, hurt: 0, sayT: 0 }); const q = l[l.length - 1], at = cacheSpot(q.hx, q.hy); L.props.push({ kind: 'cache', x: at.x, y: at.y, r: 18, hp: 1e9, room: L.boss, seed: 0, use: 'Open the Memory Cache', go: 'cache' }); }
/** Clear floor outside the hall's door, a step back along the road so that the door closing cannot shut it in. */
function cacheSpot(x, y) { const tx = Math.floor(x / T), ty = Math.floor(y / T); let b = null, bd = 1e9; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const X = (tx + i + .5) * T, Y = (ty + j + .5) * T, d = hypot(X - x, Y - y); if (d < bd && d > 40 && L.path[(ty + j) * MW + tx + i] >= 0 && !inRoom(L.boss, X, Y, -1.1 * T) && !L.props.some(p => p.use && hypot(p.x - X, p.y - Y) < 50)) { bd = d; b = { x: X, y: Y }; } } return b || { x, y }; }
/** The life skill the hero has least of. */
const leastSkill = () => LIFE.reduce((a, b) => (Save.d.sk[b] || 0) < (Save.d.sk[a] || 0) ? b : a);
/** Put materials a skill works with in the bag. Returns them in words. */
function skillGoods(id, n) {
  const best = clamp(TIER_REQ.filter(q => q <= skill(id)).length - 1, 0, 4), give = (k, c, nm) => { addMat(k, c); return `${c} ${nm}`; };
  if (id === 'mining') return give('ore' + best, 4 * n, ORES[best].n); if (id === 'herbalism' || id === 'alchemy') return give('herb' + best, 4 * n, HERBS[best].n);
  if (id === 'smithing') return give('ore' + best, 2 * n, ORES[best].n) + ' and ' + give('scrap', 4 * n, MATS.scrap.n); if (id === 'runecutting') { const k = pick(Object.keys(GEMS)); for (let i = 0; i < n; i++) addGem(k, 1); return `${n} ${GEMS[k].n} ${RANKS[0]}`; }
  const k = pick(['drill', 'dust', 'kindle']); return give(k, n, MATS[k].n);
}
GO.cache = p => {
  const ev = eventHere('walk'); if (!ev || !ev.chest) return; const n = ev.ps.filter(q => q.home).length, id = leastSkill(), S = SKILLS[id], goods = skillGoods(id, n), xp = giveSkill(id, n * 150 * (1 + run.map.t * 0.35), 3);
  delete ev.chest; ev.done = 1; L.props.splice(L.props.indexOf(p), 1); for (const q of L.home || []) { const b = bodyOf(q); burst(b.x, b.y, '#ffe9c0', 30, 160, 3, 1.2, -160); } L.home = null; Save.write();
  eventPays(p.x, p.y); Snd.play('mythic'); flash(p.x, p.y, 300, S.col, 0.5); burst(p.x, p.y, S.col, 50, 300, 3, 1); say([['', `Somebody's hands remember ${S.n}, and now yours do. You gain ${fmt(xp)} experience in it, and find ${goods}.`]]);
};

/* ---------- Letters and faces ---------- */
/** A letter goes to whoever is closest to having a face again. */
function takeLetter() {
  const ev = eventHere('walk'); if (ev) ev.got = (ev.got || 0) + 1;
  const l = (L.walk || []).filter(p => !p.face); if (!l.length) return; const p = l.reduce((a, b) => b.let > a.let || (b.let === a.let && dist(bodyOf(b), P) < dist(bodyOf(a), P)) ? b : a), b = bodyOf(p); p.let++; Snd.play('scratch'); bolt(P.x, P.y - 14, b.x, b.y - 20, '#ffe9c0'); num(P.x, P.y - 14, 'a letter', '#ffe9c0', 14);
  if (p.let >= LETTERS) { p.face = 1; p.hp = pilgrimMax(p); b.say = PILGRIMS[p.n]; b.sayT = 8; Snd.play('heal'); ringFx(b.x, b.y, 110, '#ffe9c0', 0.7); burst(b.x, b.y - 20, '#ffe9c0', 34, 200, 3, 1, -120); toast(`${PILGRIMS[p.n][0]} has a face again`, '#ffe9c0', 3); } Save.write();
}

/* ---------- How foes and pilgrims meet ---------- */
const HUNTERS = { ghoul: 1, mite: 1, brute: 1, shield: 1, wraith: 1, archer: 2, cultist: 2 };
/** The pilgrim a foe goes for instead of the hero: a closer one, in sight, with nobody else after them. A foe that has just been struck by the hero only wants the hero. */
function preyOf(e, d) {
  if (!L.walk || !HUNTERS[e.type] || e.spite > gameT || e.ring) return null; let b = null, bd = Math.min(360, d * 0.8);
  for (const q of walkers()) { const w = dist(e, q); if (w < bd && (!(q.huntT > gameT) || q.hunter === e) && canSee(e, q)) { bd = w; b = q; } } if (b) { b.hunter = e; b.huntT = gameT + 1; } return b;
}
function hunt(e, dt, b) {
  if (e.st === 'wind') return; const a = angTo(e, b), d = dist(e, b), far = HUNTERS[e.type] === 2; e.face = a;
  if (far ? d < 330 : d < e.r + 34) {
    if (e.t > 0) return; windup(e);
    if (far) tele('line', { x: e.x, y: e.y, a, len: Math.min(420, rayDist(e.x, e.y, a, 420)), w: 5, thin: true }, 0.8, () => { foeShot(e.x, e.y - 6, a, 420, e.dmg, e.type === 'archer' ? { kind: 'arrow', r: 7 } : { r: 9 }); Snd.play('eshot'); rest(e, rand(1.6, 2.3)); }, e);
    else tele('circle', { x: b.x, y: b.y, r: e.heavy ? 66 : 30 }, e.heavy ? 0.85 : 0.55, t => { Snd.play(e.heavy ? 'slam' : 'swing', 0.08); strike(t, e.dmg, e); rest(e, e.type === 'mite' ? 0.9 : 1.3); }, e); return;
  }
  steer(e, a, e.spd * foeSpeed() * 0.9, dt);
}
/** Hurt every pilgrim that test finds. amt is in the hero's terms, before the tier. A blow meant for somebody else does half. */
function woundPilgrims(test, amt, src) {
  if (!L.walk) return false; let any = false; for (const p of L.walk.slice()) { const b = bodyOf(p); if (b.hurt > 0 || !test(b)) continue; any = true; const v = Math.max(3, amt / dmgScale() * (b.hunter === src && b.huntT + 2 > gameT ? 1 : 0.5)); p.hp -= v; b.hurt = 0.5; Snd.play('hit', 0.08); burst(b.x, b.y - 16, '#e8e0cc', 10, 200, 3, 0.5, 300); num(b.x, b.y, '-' + Math.round(v), '#ffb39a', 15); if (p.hp <= 0) pilgrimFalls(p, b); } return any;
}
function pilgrimFalls(p, b) {
  const ev = eventHere('walk'); p.dead = 1; L.walk.splice(L.walk.indexOf(p), 1); Snd.play('die', 0.3); burst(b.x, b.y - 14, '#e8e0cc', 40, 300, 4, 0.8, 300); toast(`${p.face ? PILGRIMS[p.n][0] : 'A pilgrim'} has fallen`, '#ff8a7a', 2.6);
  if (!L.walk.length) endWalk(ev); Save.write(); after(1.1, () => bearNode(b.x, b.y));
}

/* ---------- A pilgrim that got up again, with something of yours ---------- */
/**
 * Twenty marks of the passive tree that make sense on a foe, by node id. hp, dmg, spd and pace multiply; takes is the share of damage it suffers.
 * dmg may be a function of the foe. mend is the share of its health it regains each second (or loses). thorns answers blows, nova answers with a burst.
 */
const BORNE = {
  '3k': { dmg: 1.45, pace: 0.75 }, '1k': { dmg: () => chance(0.35) ? 1.8 : 0.7 }, '2k': { dmg: 1.3, spd: 1.2 }, '4k': { takes: 0.65, dmg: 0.85 }, '5k': { dmg: 1.35, mend: -0.01 }, '6k': { nova: 1, pace: 0.85 },
  '3K': { dmg: 1.4, hp: 0.7 }, '4K': { takes: 0.8, spd: 0.95, pace: 0.9 }, '5K': { hp: 1.3, spd: 0.85 }, '1K': { dmg: () => P.hp > P.st.maxHp * 0.99 ? 2.2 : P.hp < P.st.maxHp / 2 ? 0.85 : 1 }, '7K': { dmg: () => P.hp < P.st.maxHp / 3 ? 1.6 : 0.9 },
  '11K': { dmg: e => alone(e) ? 1.35 : 0.9 }, '2K': { dmg: e => alone(e) ? 0.8 : 1.25 }, '10k': { dmg: () => rand(0.4, 2) }, '9K': { mend: 0.02 },
  '6n': { thorns: 1 }, '4n': { takes: 0.85, hp: 1.1 }, '5n': { hp: 1.2, mend: 0.008 }, '2n': { spd: 1.2, pace: 1.12 }, '3n': { dmg: 1.2 }
};
const alone = e => !foes.some(o => o !== e && !o.dead && !o.wait && dist(o, e) < 300);
/** Get up as an elite carrying one of the hero's own notables or keystones, or none if the hero has none of those twenty. */
function bearNode(x, y) {
  const own = hero(P.cls).tree.filter(id => BORNE[id]), id = own.length ? pick(own) : null, e = spawnFoe('ghoul', x, y, { elite: true }), B = id && BORNE[id];
  e.elite = [pick(Object.keys(ELITE).filter(k => k !== 'splitting'))]; if (e.elite[0] !== 'shielding') e.wardHp = e.wardMax = 0; e.bare = true; e.room = null; e.title = id ? `Pilgrim with your ${TREE[id].n}` : 'Fallen Pilgrim';
  if (B) { e.borne = B; if (B.hp) e.max = e.hp *= B.hp; if (B.spd) e.spd *= B.spd; if (B.pace) e.pace = B.pace; } Snd.play('raise'); ringFx(x, y, 90, '#ff5a6e', 0.6); return e;
}
const borneDmg = e => { const m = e && e.borne && e.borne.dmg; return !m ? 1 : typeof m === 'function' ? m(e) : m; };
function borneTick(e, dt) { const m = e.borne.mend; if (m && !e.calm) e.hp = clamp(e.hp + e.max * m * dt, 1, e.max); }
/** The hero has struck it directly. */
function borneStruck(e) {
  const B = e.borne; if (e.stung > gameT || e.dead) return; if (B.thorns) { e.stung = gameT + 0.4; bolt(e.x, e.y - 10, P.x, P.y - 10, '#d9a07a'); hurt(e.dmg * 0.12, null, { dot: true, by: e }); }
  if (B.nova) { e.stung = gameT + 3; tele('circle', { x: e.x, y: e.y, r: 120 }, 0.6, t => { ringFx(e.x, e.y, t.r, '#d9a07a'); Snd.play('slam', 0.1); strike(t, e.dmg * 0.8, e); }, e); }
}

Object.assign(LESSONS, {
  ring: { t: 'A stone in a ring', art: 'ringstone', p: () => ['This is a Namestone Shrine. Touch it and you are shut in with the dead for thirty seconds. If you last, it teaches you one skill of three.', 'What you put down in the ring decides how much you learn, so hiding is worth almost nothing. If you fall, you can try again when you come back.'] },
  walk: { t: 'Walking with the nameless', art: 'npc_pilgrim', p: () => ['The pilgrims go to the guardian\'s hall. They stop when you are too far away and when they can see the dead, so go ahead and clear the road.', 'Foes may go for them. Hit a foe and it turns on you instead. Elites drop Scraped Letters, and two letters give a pilgrim their face back: they walk at your pace and stand twice as much.'] }
});
