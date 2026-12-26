/* =====================================================================
   7m. SCRAPS, DOORS AND FRAGMENTS: the way to an Erased Lord and what comes back
   Kept in the save:
     scraps  { hale: 2 }: Scraps held, by Lord
     fragm   the same for Fragments. (frags is something else: Echoing Fragments)
     felled  Lords beaten at least once, in the order of the first time. The Unwritten borrows from that order
     vowed   1 when a save had fifty names carved before there were Lords, so its second Oath notable stays
   A Lord's hall is a map like any other, with m.lord set, so entries, shards, Remnants and names all work as they do there.
   ===================================================================== */
const scraps = k => (Save.d.scraps || {})[k] || 0, fragsOf = k => (Save.d.fragm || {})[k] || 0;
const addTo = (field, k, n) => { const o = Save.d[field] || (Save.d[field] = {}); o[k] = (o[k] || 0) + n; };
const allFrags = () => LORD_KEYS.reduce((s, k) => s + fragsOf(k), 0);
/** The map being played is a Lord's hall. */
const lordMap = (m = run && run.map) => m && m.lord && (m.uber ? LAST_FULL : LORDS[m.lord]) || null;

/* ---------- Scraps ---------- */
/** The Lord whose quarter a map lies in. */
const quarterLord = m => LORD_KEYS[ATLAS[m.s].q];
const scrapOdds = m => m.t < SCRAP.from || m.t > SCRAP.to ? 0 : Math.min(1, (SCRAP.odds + atl('scrap') + (atl('loose') ? SCRAP.loose : 0)) * (atl('kings') ? SCRAP.kings : 1));
function rollScrap(e, m) {
  const p = scrapOdds(m); if (!p || !chance(p)) return; const k = quarterLord(m), B = LORD_BITS[k]; addTo('scraps', k, 1); const n = scraps(k); burst(e.x, e.y, B.col, 34, 260, 4, 1); ringFx(e.x, e.y, 130, B.col, 0.7, 7); Snd.play('scratch');
  toast(n % SCRAP.need ? `${B.scrap}: ${n % SCRAP.need} of ${SCRAP.need}` : `${B.scrap}: a corner door can be opened`, B.col, 4.5); teach('scrap');
}

/* ---------- Doors ---------- */
const canOpen = k => !!Save.d.mapsOpen && scraps(k) >= SCRAP.need;
/** Three Scraps, and the way is open. Marks of the Atlas Tree about maps mean nothing in there; the ones about Lords do. */
function openLord(k) {
  if (!LORD_KEYS.includes(k) || !canOpen(k) || (run && !inHub())) return false; closeWay(); addTo('scraps', k, -SCRAP.need); const s = ATLAS.find(a => a.t === MAP_TIERS && a.q === LORDS[k].q).i;
  Save.d.way = { m: { s, b: LORDS[k].place, t: MAP_TIERS, r: 0, m: [], x: 0, lord: k }, tor: torAt(), left: 3, seed: randi(1, 1e9), st: blank(), boons: {}, tree: Save.d.atree.filter(id => ['seal', 'trophy', 'heavy'].includes(id)), done: 0, ev: [] }; takeHand(Save.d.way); Save.d.runs++; Save.write(); openDoor(); return true;
}

/* ---------- When one falls ---------- */
/** Called in place of what a map's keeper does. */
function lordDown(e, w) {
  if (e.lord === 'unwritten') return lastDown(e, w);
  const k = e.lord, first = !lordKnown(k), B = LORD_BITS[k]; w.done = 1; bankCarried(w); questEvent('map'); Save.d.fed = 0; if (first) (Save.d.felled || (Save.d.felled = [])).push(k);
  const n = atl('seal') && chance(SCRAP.seal) ? 2 : 1; addTo('fragm', k, n); dropShards(e.x, e.y, 160); flash(e.x, e.y, 700, B.col, 1); ringFx(e.x, e.y, 320, B.col, 1.1, 12);
  after(0.9, () => { toast(first ? `The name was ${LORDS[k].full}` : LORDS[k].full, B.col, 5); toast(n > 1 ? `${B.frag}, twice over` : B.frag, B.col, 5); }); teach('fragment'); if (canJoin()) teach('lastkey');
}
