/* =====================================================================
   4d. BAG AND STASH: what a hero carries, what the Sanctuary keeps, and
   how things move between the ground, the bag, the stash and the body
   ===================================================================== */
const BAG_MAX = 24, STASH_MAX = 120, GOLD_MAX = 40, STASH_PAGE = 60;
/** Lists an item can lie in, by the first letter of its key: bag, stash, uniques. Worn gear uses g and the slot name. */
const SHELF = { b: () => hero().pack, s: () => Save.d.stash, u: () => Save.d.golds };
const shelfItems = k => SHELF[k]().map((it, i) => ({ it, key: k + i }));
/** The item behind a key: { it, key, w: slot when worn, list, i }, or null. */
function itemAt(key) {
  if (!key) return null; if (key[0] === 'g') { const w = key.slice(1), it = hero().gear[w]; return it ? { it, key, w } : null; }
  const list = SHELF[key[0]] && SHELF[key[0]](), i = +key.slice(1); return list && list[i] ? { it: list[i], key, list, i } : null;
}
const keyOf = it => { for (const k in SHELF) { const i = SHELF[k]().indexOf(it); if (i >= 0) return k + i; } return null; };
const atStash = () => !run || inHub();
/** Nothing changes hands while the hero is falling, during a cutscene, or while something is being made (atWork). */
let working = 0; const handsFree = () => !working && !Film.on && (!run || (run.state === 'play' && !!L));
/** Do something to an item with everything else held still, for anything that takes time or could be interrupted. */
function atWork(fn) { if (!handsFree()) return false; working++; try { return fn(); } finally { working--; } }
/** Gear stays as it is while anything is fighting back. */
const canSwap = () => handsFree() && (atStash() || (!inFight() && !run.lent));
const wrongClass = it => !!it.cls && it.cls !== Save.d.cls;

function toBag(it, fresh = true) { const l = hero().pack; if (l.length >= BAG_MAX) return false; if (fresh) it.nw = 1; l.push(it); return true; }
/** Mythic things have a tab of their own, and spill into the other when it is full. */
function toStash(it) { const d = Save.d, l = it.rar === 3 && d.golds.length < GOLD_MAX ? d.golds : d.stash; if (l === d.stash && l.length >= STASH_MAX) return false; delete it.nw; l.push(it); return true; }
/** Put on an item from the bag or stash. What was worn takes its place, so nothing can be lost. */
function wearFrom(key) {
  const q = itemAt(key); if (!q || q.w || wrongClass(q.it) || ultraClash(q.it) || !canSwap()) return false; const G = hero().gear, old = G[q.it.slot]; q.list.splice(q.i, 1);
  if (twoHanded(q.it) && ((old && G.offhand && key[0] === 'b' && !atStash() && hero().pack.length + 2 > BAG_MAX) || !clearHand())) { q.list.splice(q.i, 0, q.it); return false; }
  if (old) { if (key[0] === 'b') q.list.splice(q.i, 0, old); else if (!toStash(old) && !toBag(old, false)) { q.list.splice(q.i, 0, q.it); return false; } }
  delete q.it.nw; G[q.it.slot] = q.it; return true;
}
function takeOff(slot) { const G = hero().gear, it = G[slot]; if (!it || !canSwap() || !((atStash() && toStash(it)) || toBag(it, false))) return null; delete G[slot]; return it; }
/** Between bag and stash. */
function moveItem(key) { const q = itemAt(key); if (!q || q.w || !handsFree() || !atStash() || !(key[0] === 'b' ? toStash(q.it) : toBag(q.it, false))) return false; q.list.splice(q.i, 1); return true; }
/** Empty the bag into the stash. Favourites stay. Returns [moved, no room for]. */
function storeAll() { const h = hero(), keep = []; let n = 0, full = 0; if (!atStash() || !handsFree()) return [0, 0]; for (const it of h.pack) if (it.fav) keep.push(it); else if (toStash(it)) n++; else { keep.push(it); full++; } h.pack = keep; return [n, full]; }
function gainShards(v) { if (run && !inHub()) bank(v); else Save.d.shards += v; }
function trash(key) { const q = itemAt(key); if (!q || q.w || q.it.fav || !handsFree()) return false; q.list.splice(q.i, 1); gainShards(scrapItem(q.it)); return true; }
/** Plain things, never one that a chase currency was spent on. */
const isJunk = it => it.rar < 2 && !it.fav && !it.mir && !it.gilt && !it.slate && !it.syl && !it.imp;
function trashJunk(k) { if (!handsFree()) return 0; const l = SHELF[k](), out = l.filter(isJunk); for (const it of out) { l.splice(l.indexOf(it), 1); gainShards(scrapItem(it)); } return out.length; }

/* ---------- From the ground: a tap puts it in the bag, holding wears it ---------- */
const HOLD = 350; let Grab = null;
const lootShown = g => !(Save.d.opt.noCommon && g.it.rar === 0);
const lift = g => { items.splice(items.indexOf(g), 1); };
function grabStart(g) { Grab = { g, at: performance.now() }; }
const grabbed = () => Grab ? Math.min(1, (performance.now() - Grab.at) / HOLD) : 0;
function grabEnd() { const q = Grab; Grab = null; if (q && run && !UI.open && !P.dead && handsFree() && items.includes(q.g)) bagItem(q.g); }
function grabTick() { if (grabbed() < 1) return; const g = Grab.g; Grab = null; if (!P.dead && handsFree() && items.includes(g) && dist(g, P) < 130) wearGround(g); }
/** With no room the item stays where it is, and the map remembers where. */
function noRoom(g) { g.left = true; Snd.play('deny', 0.3); num(P.x, P.y, 'bag full, marked on the map', '#ff9aa6', 14); return false; }
function bagItem(g) {
  if (!toBag(g.it)) return noRoom(g); lift(g); Snd.play('equip'); num(g.x, g.y, `in the bag, ${hero().pack.length} of ${BAG_MAX}`, hue(g.it), 14); teach('bag'); if (g.it.base) teach('base'); return true;
}
function wearGround(g) {
  const old = P.gear[g.it.slot], both = twoHanded(g.it) && !!P.gear.offhand;
  if (wrongClass(g.it) || ultraClash(g.it) || ((old || both) && !canSwap())) { const why = wrongClass(g.it) ? 'not for this hero' : ultraClash(g.it) ? clashSay(g.it) : 'not with them so close'; if (bagItem(g)) num(P.x, P.y - 18, why, '#ffb06b', 13); return; }
  if (hero().pack.length + (old ? 1 : 0) + (both ? 1 : 0) > BAG_MAX) return noRoom(g); if (both) { toBag(P.gear.offhand, false); delete P.gear.offhand; } if (old) toBag(old, false); equip(g);
}
