/* =====================================================================
   7o. THE BOTTOMLESS PIT AND ECHOING RIFTS: places a map can lead into
   Both are runs of their own mode, 'pit' and 'rift'. The map stays open behind them, so nobody is on the way (onWay is null):
   nothing is carried, no Remnant is left, and no entry is used up.
     way.pit    1 once its Pit has been entered. way.hole: where the hero comes back up
     hero.pit   the most floors this hero has cleared in one go
     pot        what the Pit owes: { sh, mat: {id: n}, gems: [[id, rank]], jew: [[id, quality]], it: [items] }. Paid on the way out, or in the Sanctuary
     way.ev     holds the Rift like any event: { k: 'rift', c: whose hands, ask, done, offer: classes of the jewels to pick from }
   ===================================================================== */
const inPit = () => !!run && run.mode === 'pit', inRift = () => !!run && run.mode === 'rift', away = () => inPit() || inRift();
/** How a map is run, the same for the places under it. */
function wayRun(w) { const g0 = mapGain(w.m), mods = {}; for (const k of mapMods(w.m)) mods[k] = 1; return { floor: 5, tier: 0.5 + (w.m.t - 1) * 0.72, tor: w.tor || 0, mods, q: g0[0] / 100, rar: g0[1] / 100, map: w.m, boons: w.boons, at: markSums(w.tree), hand: takeHand(w) }; }

/* ---------- The way down ---------- */
const openFloor = w => !!w && !w.m.lord && (w.tree || []).includes('open');
const pitOdds = () => PIT.odds + atl('pit') + (atl('floor') ? 0.04 : 0);
const pitHere = w => !!w && !w.pit && !w.m.lord && (openFloor(w) || fated(40) < pitOdds());
/** Put the loose boards down. Nothing shows until the hero is close. With The Open Floor they lie in the last hall, beside the door home. */
function placeHole(w) {
  const put = (x, y, room, hid) => L.props.push({ kind: 'pithole', x, y, r: hid ? -90 : 1, hp: 1e9, room, seed: 0, hid, use: hid ? null : 'Look down the hole', go: 'pit' });
  if (openFloor(w)) { const r = L.boss; if (!L.props.some(p => p.go === 'leave')) L.props.push({ kind: 'door', x: r.px + (w.pit ? 0 : 2 * T), y: r.py, r: 1, hp: 1e9, room: r, use: 'Return to the Sanctuary', go: 'leave' }); if (!w.pit) put(r.px - 2 * T, r.py, r, 0); return; }
  if (!pitHere(w)) return; const fit = L.rooms.filter(r => (r.type === 'combat' || r.type === 'elite') && !L.props.some(p => p.room === r && p.go)); if (!fit.length) return;
  const r = fit[Math.floor(fated(41) * fit.length)], at = seeded(w.seed ^ 0x5f3759, () => { let p; for (let i = 0; i < 30; i++) { p = roomPoint(r); if (!L.traps.some(t => hypot(t.x - p.x, t.y - p.y) < (t.kind === 'vent' ? 165 : 70)) && !L.props.some(q => hypot(q.x - p.x, q.y - p.y) < 60)) break; } return p; }); put(at.x, at.y, r, 1);
}
/** Boards creak when somebody stands beside them. */
function findHole() {
  const p = L.props.find(q => q.kind === 'pithole' && q.hid && dist(q, P) < 150 && canSee(P, q)); if (p) { p.hid = 0; p.r = 1; p.use = 'Look down the hole'; Snd.play('crate'); burst(p.x, p.y, '#8a6a48', 18, 150, 3, 0.7); toast('The boards are loose here', '#d9b48a', 3); }
  if (!inFight() && L.props.some(q => q.kind === 'pithole' && !q.hid && dist(q, P) < 200)) teach('hole');
}
GO.pit = p => {
  if (P.fight > gameT || L.locked) { Snd.play('deny', 0.3); num(P.x, P.y, 'not with them so close', '#ffb06b', 13); return; }
  const best = hero(run.cls).pit || 0; say([['', `There is no bottom to see. Whoever goes down has ${PIT.t} seconds for each floor, and this map has only one way in.${best ? ` You have cleared ${best} ${best === 1 ? 'floor' : 'floors'} before.` : ''}${items.length ? ' What still lies on the ground up here will be lost.' : ''}`]], null, [{ t: 'Climb down', fn: () => enterPit(p) }, { t: 'Not now', fn: () => {} }]);
};
/** Pick up whatever is still rolling about before leaving a map. */
function gatherOrbs() { const l = orbs; orbs = []; for (const o of l) if (o.kind === 'shard') bank(o.v); else if (o.kind !== 'hp') takeOrb(o); }
function leaveMap(w, p) { gatherOrbs(); w.hole = { x: p.x, y: p.y }; return { winded: run.winded, tonic: P.tonic, graves: graves() }; }
function enterPit(p) {
  const w = onWay(); if (!w || w.pit) return; w.pit = 1; const o = leaveMap(w, p); Save.d.pot = { sh: 0, mat: {}, gems: [], jew: [], it: [] };
  newRun('pit', Object.assign(wayRun(w), { winded: o.winded, graves: o.graves, depth: 0, clock: 0, base: 0, got: 0 })); run.base = run.tier; P.tonic = o.tonic; computeStats(); P.hp = P.st.maxHp; if (run.mods.thirst) P.maxPotions = Math.max(1, P.maxPotions - 2); P.potions = P.maxPotions; pitFloor();
}

/* ---------- Floors ---------- */
const pitKept = (left = run.clock) => Math.min(PIT.keep, Math.max(0, left));
/** The next floor down. Health and draughts come along. */
function pitFloor() {
  const n = ++run.depth, w = Save.d.way, hp = P.hp / P.st.maxHp, sips = P.potions, keeper = n % PIT.every === 0; run.tier = run.base + PIT.deep * (n - 1); run.clock = PIT.t + (n > 1 ? pitKept() : 0); run.hole = 0;
  enterLevel((w.seed ^ Math.imul(n + 7, 0x9E3779B1)) >>> 0, { b: (MAPS[run.map.b].b + n - 1) % 5, title: `The Bottomless Pit, floor ${n}`, hall: keeper, rooms: PIT.rooms });
  P.hp = keeper || n === 1 ? P.st.maxHp : Math.min(P.st.maxHp, P.st.maxHp * (hp + PIT.sip)); P.potions = keeper || n === 1 ? P.maxPotions : Math.min(P.maxPotions, sips + 1); run.intro = 2;
  for (const e of foes) if (!e.minion) e.pit = 1; run.worth = pitLeft(); if (keeper) toast('Something keeps this floor', '#ff9a6a', 3);
}
/** Which keeper stands on a fifth floor. It has part of the health of one that keeps a map. */
const pitKeeper = () => inPit() ? BOSSES[MAPS[pick(Object.keys(MAPS))].boss] : null;
const pitLeft = () => foes.reduce((s, e) => s + (e.pit && !e.dead ? e.boss ? 100 : FOES[e.type].cost * (e.elite ? 3 : 1) : 0), 0);
/** From 0 to 1: how much of what has to fall has fallen. */
const pitShare = () => run.worth ? clamp((1 - pitLeft() / run.worth) / PIT.need, 0, 1) : 1;
function pitCleared() {
  const n = run.depth, h = hero(run.cls), at = fallSpot(P.x, P.y, 60); run.hole = 1; run.got = n; pitPays(n); if (n > (h.pit || 0)) { h.pit = n; run.record = 1; } Save.write();
  const put = (kind, x, y, use, go) => L.props.push({ kind, x, y, r: 1, hp: 1e9, room: L.start, seed: 0, use, go }); put('pithole', at.x, at.y, `Drop to floor ${n + 1}`, 'pitdown'); const up = fallSpot(at.x + 80, at.y - 40); put('pitrope', up.x + (hypot(up.x - at.x, up.y - at.y) < 50 ? 60 : 0), up.y, 'Climb out with what you have', 'pitup');
  Snd.play('clear'); Snd.play('crate'); shake(7); ringFx(at.x, at.y, 150, '#d9b48a', 0.7, 8); burst(at.x, at.y, '#8a6a48', 30, 240, 4, 0.8); toast(`Floor ${n} cleared. The way down is open`, '#ffd66b', 3);
}
/** What a floor adds to the pot. Deeper floors are worth more, and a keeper's most of all. */
function pitPays(n) {
  const q = Save.d.pot, k = n % PIT.every === 0, mats = Object.keys(MATS).filter(m => MATS[m].w), add = (m, c = 1) => { q.mat[m] = (q.mat[m] || 0) + c; }; q.sh += Math.round((8 + run.map.t * 1.5) * shardRate() * (1 + n * 0.08) * (k ? 2.5 : 1) * (1 + foeShards()));
  for (let i = share((k ? 5 : 2) * (1 + atl('mat')) * foeMats()); i > 0; i--) add(pick(mats)); for (let i = share((k ? 1.5 : 0.35) * (1 + atl('gem'))); i > 0; i--) q.gems.push([pick(Object.keys(GEMS)), 1 + (chance(0.2 + n * 0.02) ? 1 : 0) + (k ? 1 : 0)]);
  if (chaseHit(CHASE.pit * (1 + n * 0.1) * (k ? 3 : 1))) { const id = pickChase(); add(id); Snd.play('c_' + id); toast(`${MATS[id].n}, for the way out`, MATS[id].col, 5); }
  if (chaseHit(CHASE.pit * SYL_RATE * 2 * (1 + n * 0.1) * (k ? 3 : 1))) { const id = pickSyl(); add(id); Snd.play('c_' + id); toast(`${MATS[id].n}, for the way out`, MATS[id].col, 3); }
  if (k) { q.jew.push([pick(Object.keys(JEWELS)), clamp(Math.floor(run.map.t / 4) + Math.floor(n / 10), 0, 4)]); if (chance(0.2 + n * 0.02)) add('chisel'); }
  for (let i = k ? 2 : chance(0.5) ? 1 : 0; i > 0; i--) { const it = makeItem(rollRarity(k && i === 2 ? 2 : n > 10 ? 1 : 0)); if (ul('load')) { add('chip', LOAD.chips[it.rar]); q.sh += salvageValue(it); } else if (!atl('uncarved') || it.rar === 3) q.it.push(it); }
}
/** Hand over what the Pit owes: things on the ground around the hero, or in the stash when they are home. */
function payPot() {
  const q = Save.d.pot; Save.d.pot = null; if (!q) return; Save.d.shards += q.sh; run.shards += q.sh; for (const k in q.mat) if (k === 'chip') takeChips(q.mat[k]); else if (staked(k)) { gainChase(k, q.mat[k]); toast(MATS[k].n, MATS[k].col, 5); } else addMat(k, q.mat[k]); for (const [k, r] of q.gems) addGem(k, r); for (const [k, z] of q.jew) addJewel(k, z);
  q.it.forEach((it, i) => { if (inHub()) { if (!toStash(it) && !toBag(it)) Save.d.shards += scrapItem(it); } else { const a = i * 2.4; items.push({ it, x: P.x, y: P.y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, z: 0, vz: 260, seed: rand(9) }); } }); Save.write();
}
GO.pitdown = () => { if (run.state === 'play') pitFloor(); };
GO.pitup = () => endAway('up');

/* ---------- Real seconds ---------- */
/** Slowed time does not slow the clock. It stands still while a menu is open. */
function tickClock(raw) {
  if (!away() || UI.open || run.state !== 'play' || P.dead) return; const was = Math.ceil(run.clock); run.clock -= Math.min(raw, 0.25); const now = Math.ceil(run.clock); if (now !== was && now <= 10 && now > 0) Snd.play('tick');
  if (run.clock <= 0) { run.clock = 0; endAway('time'); }
}
/** Everything about these places that is watched each step. */
function tickAway() {
  if (onWay()) { if (!(gameT < (L.holeT || 0))) { L.holeT = gameT + 0.3; findHole(); } return; }
  if (!away() || P.dead || run.state !== 'play') return; for (const e of foes) e.bare = 1; if (inPit()) { if (!run.hole && !L.locked && pitShare() >= 1) pitCleared(); } else if (!foes.some(e => !e.minion && !e.dead)) riftWon();
}
/** It is over. why: time, fell, up or won. */
function endAway(why) { run.state = 'over'; run.why = why; Snd.play(why === 'time' ? 'stagger' : 'ui'); if (inRift() && why !== 'won') run.lost = 1; UI.show(inPit() ? 'pitend' : 'riftend'); }
/** Up again, where the hero went down. The map is as it was left. */
function backToMap() {
  const w = Save.d.way; if (!w) return enterHub(); enterMap(true); const q = w.hole && fallSpot(w.hole.x, w.hole.y); if (q) { P.x = Cam.x = q.x; P.y = Cam.y = q.y; for (const e of foes) if (e.calm && dist(e, P) < 330) { const p = roomPoint(e.room || L.start, 420); Object.assign(e, { x: p.x, y: p.y, home: p }); } updateFlow(); } payPot();
}

/* ---------- Echoing Rifts ---------- */
EVENTS.rift = {
  from: RIFT.from, odds: () => RIFT.odds + atl('rift') + (atl('thin') ? 0.04 : 0), words: 'an Echoing Rift',
  build(lv, ev, from, boss) {
    if (!ev.c) { ev.c = pick(Object.keys(POOL).filter(k => k !== Save.d.cls)); ev.ask = pick(Object.keys(RIFT_ASK)); } if (ev.done && !ev.offer) return;
    const r = pick(eventRooms(lv, from, boss)); if (!r) return; r.claimed = 1; lv.props.push({ kind: 'riftdoor', x: r.px, y: r.py, r: 1, hp: 1e9, room: r, seed: 0, sealed: true, col: CLASSES[ev.c].col, use: ev.offer ? 'Choose what to keep' : 'Look into the Rift', go: 'rift' });
  },
  tick() { if (run.state === 'play' && !(gameT < (this.at || 0))) { this.at = gameT + 0.5; if (!inFight() && L.props.some(p => p.kind === 'riftdoor' && !p.sealed && dist(p, P) < 260)) teach('rift'); } }
};
GO.rift = p => {
  const w = onWay(), ev = eventHere('rift'); if (!ev || P.fight > gameT) return; if (ev.offer) return UI.show('riftend'); if (ev.c === run.cls) ev.c = pick(Object.keys(POOL).filter(k => k !== run.cls));
  const C = CLASSES[ev.c]; say([['', `Somebody else is fighting in there, over and over: a ${C.name}. They hold out their hands, and you could take them. Clear the room in ${RIFT.t} seconds to keep a piece of them. ${RIFT_ASK[ev.ask]} as well, and you may choose between two.${items.length ? ' What still lies on the ground out here will be lost.' : ''}`]], null, [{ t: 'Step in', fn: () => enterRift(w, ev, p) }, { t: 'Not now', fn: () => {} }]);
};
/** Another class's full bar on this hero's level, gear and passives. An Ultra Unique, a jewel and an Oath stay with their owner. */
function lentHero(k, h) {
  const all = POOL[k].slice(1, 7), pair = shuffle(Object.values(COMBOS).filter(c => c.of.every(id => all.includes(id))))[0].of, eq = [...pair, pick(all.filter(id => !pair.includes(id)))], r = clamp(Math.floor((h.lvl - 1) / 4), 1, RANK_MAX), gear = {}; for (const s in h.gear) if (h.gear[s]) { gear[s] = Object.assign({}, h.gear[s]); delete gear[s].ult; }
  return { cls: k, h: { lvl: h.lvl, xp: h.xp, pp: h.pp, gift: 1, sk: Object.fromEntries([...eq, POOL[k][0]].map(id => [id, r])), eq, tree: h.tree.slice(), gear, gems: h.gems.map(() => []), pack: [] } };
}
function enterRift(w, ev, p) {
  const o = leaveMap(w, p); ev.done = 1; Save.write(); newRun('rift', Object.assign(wayRun(w), { boons: {}, winded: true, lent: lentHero(ev.c, hero(run.cls)), ev, ask: ev.ask, clock: RIFT.t, combos: 0, struck: 0 })); run.hand = null; computeStats();
  enterLevel(w.seed ^ 0x2545F, { b: MAPS[w.m.b].b, title: 'An Echoing Rift', rooms: 2 }); P.hp = P.st.maxHp; run.intro = 2; toast(`${CLASSES[ev.c].name}: ${run.lent.h.eq.map(id => ABIL[id].n).join(', ')}`, CLASSES[ev.c].col, 5);
}
/** A combo has gone off. One that keeps going counts once a second. */
function riftCombo(id) { if (!inRift() || run.comboT > gameT) return; run.comboT = gameT + 1; run.combos++; if (run.ask === 'combo' && run.combos <= RIFT.combos) num(P.x, P.y - 44, `${run.combos} of ${RIFT.combos}`, '#ffe9a8', 17); }
const riftAsked = () => run.ask === 'clean' ? !run.struck : run.combos >= RIFT.combos;
function riftWon() {
  const ev = run.ev, own = run.cls; run.asked = riftAsked(); ev.offer = [ev.c]; if (run.asked) ev.offer.push(pick(Object.keys(POOL).filter(k => k !== own && k !== ev.c))); Snd.play('mythic'); flash(P.x, P.y, 420, CLASSES[ev.c].col, 0.5); if (chaseHit(CHASE.event)) { const id = pickChase(); Save.d.pot = { sh: 0, mat: { [id]: 1 }, gems: [], jew: [], it: [] }; Snd.play('c_' + id); } Save.write(); endAway('won');
}
/** Keep one of the jewels a Rift left. */
function takeTwisted(k) { const ev = away() ? run.ev : eventHere('rift'); if (!ev || !ev.offer || !ev.offer.includes(k)) return false; delete ev.offer; facets().push({ c: 'twist', k }); L.props = L.props.filter(p => p.kind !== 'riftdoor'); Save.write(); teach('classjewel'); return true; }
