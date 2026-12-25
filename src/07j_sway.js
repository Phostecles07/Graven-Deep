/* =====================================================================
   7j. INFLUENCE: places on the Atlas that answer to a struck-out Lord
   Save.d.sway lists their spots. A map opened on one keeps the Guardian it rolled in way.guard, so coming back finds the same one.
   ===================================================================== */
const swayable = a => a.t >= SWAY_FROM && a.t <= SWAY_TO, swayOn = () => ATLAS.some(a => a.t >= SWAY_FROM && isCarved(a.i)), swayed = i => (Save.d.sway || []).includes(i);
/** Keep as many places marked as there should be: open ones first, and in different quarters where that works. not: a spot it has just left. */
function tendSway(not = -1) {
  const d = Save.d, had = (d.sway || []).length; d.sway = (d.sway || []).filter((i, n, l) => ATLAS[i] && swayable(ATLAS[i]) && l.indexOf(i) === n); if (!swayOn()) { d.sway = []; return; }
  while (d.sway.length < SWAY_MAPS + atlNow('marked')) { const quarters = d.sway.map(i => ATLAS[i].q), all = shuffle(ATLAS.filter(a => swayable(a) && a.i !== not && !d.sway.includes(a.i))), rank = a => (spotOpen(a.i) ? 2 : 0) + (quarters.includes(a.q) ? 0 : 1); d.sway.push(all.reduce((x, a) => rank(a) > rank(x) ? a : x).i); }
  if (!had) teach('sway');
}
/** A way has been opened: does a Guardian stand in it? Red Wax makes sure. */
function rollGuard(w) { tendSway(); if (w.m.red || (swayed(w.m.s) && Math.random() < GUARD_ODDS)) w.guard = pick(Object.keys(GUARDS)); }
/** The Guardian of the map the hero is in, or null. */
const guardHere = () => run.mode === 'map' && Save.d.way && GUARDS[Save.d.way.guard] || null;
/** The keeper of a marked place is down, so the mark moves on. */
function swayMoves(i) { if (swayed(i)) Save.d.sway = Save.d.sway.filter(k => k !== i); tendSway(i); }
