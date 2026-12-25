/* =====================================================================
   7h. THE WEIGHTLESS FLOOR: a room of black water, and your own reflection a moment behind you
   ev: { done } once the room has been cleared, { won } if the reflection never touched the hero
   L.water: { room, on, M: the reflection, seen: casts it still has to repeat, hits: casts that landed, wave, touched }
   The skills themselves are in 05e_mirror.js. Mirror-Cut Jewels are at the end.
   ===================================================================== */
const ECHO_LATE = 1.5, WATER_CASTS = 12, WATER_WAVES = 2, MIRROR_CUT = 0.15;
EVENTS.water = {
  from: 9, odds: () => 0.05, words: 'the Weightless Floor',
  build(lv, ev, from, boss) {
    // Ordinary fights only: the elite room keeps its elite. No walls, pools, traps or crates in the way
    const l = eventRooms(lv, from, boss), plain = l.filter(r => r.type === 'combat'), r = pick(plain.length ? plain : l); if (!r) return; r.type = 'quiet'; r.shape = 'cut';
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) lv.tile[y * MW + x] = 1;
    lv.traps = lv.traps.filter(t => !(t.x > (r.x0 - 3) * T && t.x < (r.x1 + 4) * T && t.y > (r.y0 - 3) * T && t.y < (r.y1 + 4) * T)); lv.props = lv.props.filter(p => p.use || p.room !== r);
    lv.water = { room: r, on: false, M: null }; if (!ev.done) lv.props.push({ kind: 'waterstone', x: r.px, y: r.py, r: 20, hp: 1e9, room: r, seed: 0, use: 'Look into the water', go: 'water' });
  },
  tick(dt, ev) { const w = L.water; if (!w) return; if (w.on) tickWater(dt, ev, w); else if (!ev.done && !(gameT < (this.at || 0))) { this.at = gameT + 0.5; if (run.state === 'play' && !inFight() && inRoom(w.room, P.x, P.y, 30)) teach('water'); } },
  goal() { const w = L.water; if (!w || !w.on) return null; const n = w.hits.size; return n < WATER_CASTS ? `Land ${WATER_CASTS} skills. ${n} so far` : 'Clear the room'; }
};
const waterFoes = () => foes.filter(e => e.glass && !e.dead);
GO.water = p => {
  const ev = eventHere('water'), w = L.water; if (!ev || ev.done || !w || w.on) return; if (P.fight > gameT) { Snd.play('deny', 0.3); num(P.x, P.y, 'not with them so close', '#ffb06b', 13); return; }
  say([['', 'You look down, and your face looks up. It is a moment late. When you lift a hand, it waits, and then it lifts one too.'], ['', 'It will repeat every skill you use, and it will be aiming at you. The dead in the water only feel your skills.']], null, [{ t: 'Step onto the water', fn: () => openWater(w, p) }, { t: 'Look away', fn: () => {} }]);
};
function openWater(w, p) {
  const r = w.room; L.props = L.props.filter(q => q !== p); L.locked = r; setDoors(r, 1); Object.assign(w, { on: true, seen: [], hits: new Set(), wave: 0, next: 0.6, touched: 0 }); P.fight = gameT + 1;
  if (P.mark && !inRoom(r, P.mark.x, P.mark.y)) { P.mark.x = P.x; P.mark.y = P.y; }
  const M = w.M = { who: 'your own reflection', x: 0, y: 0, r: 14, tm: 1, face: 0, far: true, plain: true, ox: 0, oy: 0, step: (a, d, t) => { M.gx = Math.cos(a) * d; M.gy = Math.sin(a) * d; M.gt = t + 0.35; }, struck: () => { if (!w.touched++) toast('Your reflection has touched you', '#ff8a9a', 2.4); } };
  placeMirror(w, 1); Snd.play('seal'); Snd.play('stasis'); shake(6); ringFx(r.px, r.py, 420, '#9fc4e8', 0.9, 9); burst(M.x, M.y, '#9fc4e8', 40, 240, 3, 0.9);
}
/** The reflection stands across the middle of the room from the hero, and slides back there after a skill has moved it. */
function placeMirror(w, dt) {
  const M = w.M, r = w.room, k = M.gt > 0 ? 1 : 0; if (k) M.gt -= dt; M.ox = lerp(M.ox, k ? M.gx : 0, 1 - Math.exp(-dt * (k ? 14 : 4))); M.oy = lerp(M.oy, k ? M.gy : 0, 1 - Math.exp(-dt * (k ? 14 : 4)));
  M.x = clamp(2 * r.px - P.x + M.ox, r.x0 * T + 30, (r.x1 + 1) * T - 30); M.y = clamp(2 * r.py - P.y + M.oy, r.y0 * T + 30, (r.y1 + 1) * T - 30); if (!(M.castT > 0)) M.face += angDiff(M.face, angTo(M, P)) * Math.min(1, dt * 8);
}
/** The hero has used a skill. Counted for the jewel in any map, and remembered by the water. */
function castSeen(id, i) {
  const w = onWay(); if (w && i > 0 && i < 4) { const c = w.cast || (w.cast = {}); c[id] = (c[id] || 0) + 1; }
  if (L.water && L.water.on) L.water.seen.push({ id, k: P.k, t: ECHO_LATE });
}
/** Foes in the water only feel skills, and what skills leave on them. Returns false when a blow does nothing. */
function glassHit(e, o) {
  if (srcAb < 0) { if (o.dot) return true; if (!(e.missT > gameT)) { e.missT = gameT + 1; num(e.x, e.y, 'only skills', '#9fc4e8', 12); } return false; }
  const w = L.water; if (w && w.on && !(e.spawn > 0)) w.hits.add(srcAb + ':' + P.castN[srcAb]); return true;
}
/** How well the hero stops and turns. Black water gives a little less hold when the feet stop. */
const footing = m => !L.water || !inRoom(L.water.room, P.x, P.y, -8) ? 16 : m.x || m.y ? 9 : 2.6;
function tickWater(dt, ev, w) {
  const M = w.M; if (P.dead) return; P.fight = Math.max(P.fight || 0, gameT + 0.5); if (M.castT > 0) M.castT -= dt; placeMirror(w, dt);
  for (const q of w.seen) if ((q.t -= dt) <= 0) { if (ABIL[q.id].cd >= 1) num(M.x, M.y - 12, ABIL[q.id].n, '#9fc4e8', 13); mirrorCast(M, q.id, { k: q.k }); } w.seen = w.seen.filter(q => q.t > 0);
  const n = waterFoes().length; w.next -= dt;
  if (w.wave < WATER_WAVES ? w.next <= 0 && n < 2 : !n && w.next <= 0 && w.hits.size < WATER_CASTS) waterWave(w);
  else if (!n && w.wave >= WATER_WAVES && w.hits.size >= WATER_CASTS) closeWater(ev, w);
}
/** A pack comes up out of the water, away from the hero. Later ones are nobody's loot. */
function waterWave(w) {
  const r = w.room, more = ++w.wave > WATER_WAVES; w.next = 1.2; let at = null, best = -1; for (let i = 0; i < 10; i++) { const p = roomPoint(r, 90), d = Math.min(420, dist(p, P)); if (d > best) { best = d; at = p; } }
  const l = rollPack({ type: 'combat' }, w.wave).filter(q => q[0] !== 'pod' && q[0] !== 'necro'); if (!l.length) l.push(['ghoul', false]);
  l.slice(0, more ? 3 : 6).forEach(([k, elite], i) => { const p = i ? besideOf(at, 34, 130) : at; Object.assign(spawnFoe(k, p.x, p.y, { elite: more ? false : elite }), { glass: 1, room: r, minion: more }); }); Snd.play('raise'); ringFx(at.x, at.y, 130, '#9fc4e8', 0.6, 6);
}
function closeWater(ev, w) {
  const r = w.room, clean = !w.touched; w.on = false; mirrorEnd(w.M); ev.done = 1; if (clean) ev.won = 1; L.locked = null; setDoors(r, 0); shots = shots.filter(s => s.mine);
  Snd.play('clear'); flash(r.px, r.py, 420, '#9fc4e8', 0.5); ringFx(w.M.x, w.M.y, 200, '#9fc4e8', 0.8, 8); burst(w.M.x, w.M.y, '#d9f3ff', 60, 320, 4, 1); dropMat(P.x, P.y - 40, 6);
  if (clean) { const j = cutMirror(); Snd.play('mythic'); toast(`Mirror-Cut Jewel for ${ABIL[j.s].n}`, '#d9f3ff', 4); teach('mirror'); } else toast('The water is still', '#9fc4e8', 3); Save.write();
}

/* =====================================================================
   Mirror-Cut Jewels: { s: the skill, k: which of its twists, a place in TWISTS[s] }
   Loose ones are in Save.d.mirrors, for any hero of the save file. The one a hero wears is hero().mir.
   ===================================================================== */
const mirrors = () => Save.d.mirrors || (Save.d.mirrors = []);
/** The skill used most in this map. Attacks and dashes are left out: a jewel can do nothing for them. */
function favourite() { const c = (onWay() || {}).cast || {}, l = Object.keys(c).filter(id => TWISTS[id]).sort((a, b) => c[b] - c[a]); return l[0] || P.kit.slice(1, 4).find(Boolean) || skillsOf(P.cls)[0]; }
/** Cut a jewel for it, with a twist the hero does not have on it now. A Rare Twist only if the save file has found it. */
function cutMirror(s = favourite()) { const on = twistsOn(s), l = [0, 1, 2, 3].concat(ownsRare(s) ? [4] : []).filter(k => !on.includes(k)), j = { s, k: pick(l) }; mirrors().push(j); return j; }
const mirrorText = j => `${ABIL[j.s].n} deals ${Math.round(MIRROR_CUT * 100)}% more damage and has ${TWISTS[j.s][j.k][1]}: ${TWISTS[j.s][j.k][2]}`;
/** Wear loose jewel i, or none. Not in a fight. */
function wearMirror(i) {
  if (!canSwap()) return false; const h = hero(), l = mirrors(), j = i === null ? null : l[i]; if (i !== null && !j) return false;
  if (j) l.splice(i, 1); if (h.mir) l.push(h.mir); if (j) h.mir = j; else delete h.mir; if (run && P && P.cls === Save.d.cls) computeStats(); return true;
}
Object.assign(LESSONS, {
  water: { t: 'The Weightless Floor', art: 'waterstone', p: () => ['Your reflection repeats every skill you use, a second and a half later, aimed at where you are by then. Use a skill, then move.', `The dead in here can only be hurt by your skills, your basic attack included, and you must land ${WATER_CASTS} before the water lets you go. If the reflection never touches you, it leaves a Mirror-Cut Jewel.`] },
  mirror: { t: 'A jewel cut by a reflection', art: 'hero', p: () => ['It is cut for the skill you used most in this map. That skill hits harder and gains a twist it did not have.', 'Set it on the Passives page. A hero can wear one, and it only works while you wear that skill.'], go: ['Set it', 'tree'] }
});
