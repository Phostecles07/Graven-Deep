/* =====================================================================
   7p. ATLAS WAX: finding it, pressing it onto a map, and what the map does then
   Save.d.wax counts what is held. A map keeps its wax: m.red is 1, m.blue the event chosen, m.k the line that took the place of its own.
   ===================================================================== */
const wax = k => (Save.d.wax || {})[k] || 0;
const waxHeld = () => Object.keys(WAX).some(k => wax(k) > 0);

/* ---------- Finding it ---------- */
/** more: what the small marks of the Atlas Tree add. */
const waxOdds = (more, merchant) => Math.min(1, WAX_ODDS + more + (merchant ? WAX_MERCHANT : 0));
/** Which kind, from a number between 0 and 1: only those of use at that depth. */
function waxKind(t, x) { const l = Object.keys(WAX).filter(k => t >= WAX[k].from); x *= l.reduce((s, k) => s + WAX[k].w, 0); return l.find(k => (x -= WAX[k].w) < 0) || l[0]; }
/** A map's keeper is down. What it leaves was settled when the map was opened, so this never disturbs any other roll. */
function rollWax(e, m) {
  if (fated(30) >= waxOdds(atl('wax'), atl('merchant'))) return; const k = waxKind(m.t, fated(31)), W = WAX[k]; addTo('wax', k, 1);
  burst(e.x, e.y, W.col, 30, 240, 4, 1); ringFx(e.x, e.y, 120, W.col, 0.6, 6); Snd.play('mythic', 0.2); toast(W.n, W.col, 4.5); teach('wax');
}

/* ---------- Pressing it on ---------- */
/** Why this wax will not take on this map, or ''. ev: the event chosen, for blue. */
function waxBar(k, m, ev) {
  if (k === 'red') return m.red ? 'It is marked for a Guardian already' : m.t < SWAY_FROM || m.t > SWAY_TO ? `Only for maps of tier ${SWAY_FROM} to ${SWAY_TO}` : atlNow('open') ? 'The Open Floor leaves no keeper to call' : '';
  if (k === 'blue') return m.blue ? 'It holds an event of your choice already' : atlNow('kings') ? 'Nothing but Kings leaves no room for one' : ev && EVENTS[ev].from > m.t ? `From tier ${EVENTS[ev].from}` : '';
  return m.cor ? 'Corrupted maps cannot be changed' : !builtIn(m) ? 'This place has no line of its own' : '';
}
/** Press one on. True when it took. */
function pressWax(k, m, ev) {
  if (!m || !WAX[k] || wax(k) < 1 || (k === 'blue' && !EVENTS[ev]) || waxBar(k, m, ev)) return false;
  if (k === 'black') { const have = new Set([...mapMods(m), spotOf(m).mod]), l = Object.keys(MAP_MODS).filter(q => !have.has(q)); if (!l.length) return false; m.k = byFate(() => pick(l)); m.m = m.m.filter(q => q !== m.k); } else if (k === 'blue') m.blue = ev; else m.red = 1;
  addTo('wax', k, -1); return true;
}

/* ---------- Once the way is open ---------- */
/** The Atlas Tree may have changed since the wax went on. What can no longer work comes back. */
function waxBack(m) { const own = Save.d.atree, back = (k, why) => { delete m[k]; addTo('wax', k, 1); toast(`${why}. Your ${WAX[k].n} is back`, WAX[k].col, 4); }; if (m.red && own.includes('open')) back('red', 'The Open Floor has no keeper'); if (m.blue && own.includes('kings')) back('blue', 'Nothing but Kings has no room for an event'); }
/** What a map holds by chance, and the event pressed into it. If chance had already given the same one, the wax comes back. */
function waxEvents(w) {
  const own = rollEvents(w), k = w.m.blue; if (!k || w.blued || w.done || !EVENTS[k]) return own; w.blued = 1;
  if (own.some(e => e.k === k)) { addTo('wax', 'blue', 1); toast(`This place already had ${EVENTS[k].words}. Your Blue Wax is back`, WAX.blue.col, 4.5); } else addEvent(w, k); return own;
}
