/* =====================================================================
   7d. ATLAS RULES: which names can be reached, carving them back, and old saves
   Save.d.wall holds one entry per known spot: 1 carved, 0 opened by a rubbing rather than by a neighbour.
   ===================================================================== */
const spotOf = m => ATLAS[m.s];
const isCarved = i => Save.d.wall[i] === 1;
const spotOpen = i => ATLAS[i].t === 1 || i in Save.d.wall || ATLAS[i].to.some(isCarved);
const carvedCount = () => ATLAS.filter(a => isCarved(a.i)).length;
/** One Atlas Point for every name carved. Whatever spends them only has to remember what it spent. */
const atlasPoints = () => carvedCount();
/** The modifier a map has from its place, or the one Black Wax put there instead (m.k). */
const builtIn = m => m.k || (spotOf(m) || {}).mod || null;
/** The modifiers a map is run with: the one its spot always has, then its own. */
const mapMods = m => { if (m.lord) return []; const own = builtIn(m); return own ? [own, ...m.m.filter(k => k !== own)] : m.m; };

/** A spot for a rubbing: an open one of that tier or the nearest shallower, with names not carved yet three times as likely. */
function openSpot(t) {
  const open = ATLAS.filter(a => spotOpen(a.i)), best = Math.max(...open.filter(a => a.t <= Math.max(1, t)).map(a => a.t)), bag = open.filter(a => a.t === best).flatMap(a => isCarved(a.i) ? [a.i] : [a.i, a.i, a.i]);
  return pick(bag);
}
/** Any spot of exactly this tier, an open one if there is one. */
function tierSpot(t) { const all = ATLAS.filter(a => a.t === t), open = all.filter(a => spotOpen(a.i)); return pick(open.length ? open : all).i; }
/** Holding a rubbing is a way in, so its spot counts as open from then on. */
const holdSpot = i => { if (!spotOpen(i)) Save.d.wall[i] = 0; };
/** The spot a corrupted map slips down to: along a line, one tier deeper. */
const deeperSpot = i => pick(ATLAS[i].to.filter(n => ATLAS[n].t === ATLAS[i].t + 1));

/** Point every held map at a spot. Maps from before the wall keep their tier and lines, and their place where that tier has it. */
function placeMaps() {
  const d = Save.d, taken = new Set(d.maps.map(m => m.s)), fits = m => { const a = spotOf(m); return !!a && a.t === m.t && a.b === m.b; };
  const rank = (m, a) => (a.b === m.b ? 4 : 0) + (taken.has(a.i) ? 0 : 2) + (spotOpen(a.i) ? 1 : 0), find = m => { const t = clamp(Math.round(m.t) || 1, 1, MAP_TIERS), all = ATLAS.filter(a => a.t === t); return all.reduce((x, a) => rank(m, a) > rank(m, x) ? a : x); };
  for (const m of d.maps) {
    if (!fits(m)) { const a = find(m), n = m.m.length; taken.add(a.i); m.s = a.i; m.t = a.t; m.b = a.b; m.m = m.m.filter(k => k !== builtIn(m)); rollMods(m, n - m.m.length); }
    holdSpot(m.s);
  }
  // The way that is already open keeps the ground it was drawn with; finishing it carves the nearest match.
  if (d.way && !spotOf(d.way.m)) { const a = find(d.way.m); d.way.m.s = a.i; holdSpot(a.i); }
}
/** Saves from before the wall: every spot of a place, down to the deepest tier beaten there, is carved already. */
function creditWall() { const d = Save.d; d.wall = {}; for (const a of ATLAS) if (a.t <= (d.atlas[a.b] || 0)) d.wall[a.i] = 1; }

/** The guardian is down: cut the name into the wall. Returns the spots this opened, or null if it was cut before. */
function carveSpot(i) {
  if (isCarved(i)) return null; const shut = ATLAS[i].to.filter(n => !spotOpen(n)); Save.d.wall[i] = 1; Wall.fresh = i;
  toast(`${ATLAS[i].n} is carved. 1 Atlas Point.`, '#ffd66b', 4); return shut;
}

/** Tobin sells a plain map of any open spot. */
const mapPrice = i => 10 + ATLAS[i].t * 8;
function buyMap(i) { if (!spotOpen(i) || Save.d.shards < mapPrice(i) || Save.d.maps.length >= MAPS_MAX) return null; Save.d.shards -= mapPrice(i); const m = makeMap(ATLAS[i].t, 0, i); giveMap(m); return m; }
/** Whether three maps of a tier can be traded: somewhere one tier deeper has to be open. */
const canTrade = t => t < MAP_TIERS && Save.d.maps.filter(m => m.t === t).length >= 3 && ATLAS.some(a => a.t === t + 1 && spotOpen(a.i));
