/* =====================================================================
   7n. THE KEY: four Fragments, the names cut into it, and what comes of turning it
   Kept in the save:
     key    null, or the list of Lords whose names are cut into the key in hand
     last   { n, u }: how often the Unwritten has fallen, and how often with all four names read
     vowed3 1 when a save had eighty names carved before it could be met, so the third Oath notable stays
   ===================================================================== */
const lastWins = () => (Save.d.last || {}).n || 0, lastFull = () => (Save.d.last || {}).u || 0;
const keyHeld = () => Array.isArray(Save.d.key), keyNames = () => keyHeld() ? Save.d.key : [];
/** The middle of the wall is only noticed once a Lord has fallen. */
const midKnown = () => LORD_KEYS.some(lordKnown) || keyHeld() || lastWins() > 0;
const canJoin = () => !keyHeld() && LORD_KEYS.every(k => fragsOf(k) > 0);
function joinKey() { if (!canJoin()) return false; for (const k of LORD_KEYS) addTo('fragm', k, -1); Save.d.key = []; Save.write(); return true; }
/** Why a name cannot be cut into the key. Empty when it can. */
function keyBar(k) { if (!keyHeld() || !LORD_KEYS.includes(k)) return 'You have no key.'; if (keyNames().includes(k)) return 'It is already there.'; const d = nameDepth(k); return d < LAST_KEY.depth ? `Depth ${d} of ${LAST_KEY.depth}` : mat('chisel') < LAST_KEY.cost ? 'Needs a Name Chisel' : ''; }
/** The name stays with the hero. Only the chisel is used up. */
function cutKey(k) { if (keyBar(k)) return false; addMat('chisel', -LAST_KEY.cost); spareMats([['chisel', LAST_KEY.cost]]); Save.d.key.push(k); Save.write(); return true; }
/** All four names, each of them still deep enough. */
const keyFull = () => LORD_KEYS.every(k => keyNames().includes(k) && nameDepth(k) >= LAST_KEY.depth);
function openLast() {
  if (!keyHeld() || !Save.d.mapsOpen || (run && !inHub())) return false; const full = keyFull(); closeWay(); Save.d.key = null;
  const m = { s: ATLAS.find(a => a.t === MAP_TIERS).i, b: LAST.place, t: MAP_TIERS, r: 0, m: [], x: 0, lord: 'unwritten' }; if (full) m.uber = 1;
  Save.d.way = { m, tor: torAt(), left: full ? 1 : LAST_KEY.entries, seed: randi(1, 1e9), st: blank(), boons: {}, tree: Save.d.atree.filter(id => ['trophy', 'heavy'].includes(id)), done: 0, ev: [] }; takeHand(Save.d.way); Save.d.runs++; Save.write(); openDoor(); return true;
}
/** It has fallen. Called in place of lordDown. */
function lastDown(e, w) {
  const S = Save.d.last || (Save.d.last = { n: 0, u: 0 }), full = !!e.uber, first = full ? !S.u : !S.n; w.done = 1; bankCarried(w); questEvent('map'); Save.d.fed = 0; S.n++; if (full) { S.u++; addMat('firstink'); }
  dropShards(e.x, e.y, LAST_KEY.pay[+full]); flash(e.x, e.y, 900, '#ffffff', 1); ringFx(e.x, e.y, 420, PAGE_COL, 1.4, 14);
  after(0.9, () => { toast(e.boss.full, PAGE_COL, 5); if (full) toast('First Ink', MATS.firstink.col, 5); if (S.n === 1 && oathOpen()) toast('Your Oath has room for one more notable', '#ffd66b', 5); });
  if (first) soon(2.6, () => say(LAST_SAID[+full]));
}
