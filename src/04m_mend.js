/* =====================================================================
   4m. MENDING A SAVE: everything in a file is looked over as it opens, so nothing in it can leave a blank square or stop the game
   What this version does not know is not thrown away. An unknown mark on an item waits in it.odd, a whole thing that
   cannot be used waits in Save.d.odd, and both come back when a version that knows them opens the file.
   ===================================================================== */
/** The marks an item can carry, and the table each has to be found in. */
const ITEM_MARKS = () => ({ uniq: UNIQUES, uniq2: UNIQUES, ult: ULTRAS, epi: EPIS, over: NAMES, bind: BINDS, word: WORDS, base: BASES, imp: IMPRINTS, brand: BRANDS, une: UNERASED });
/** Put an item right. False when there is no telling what it is. */
function mendItem(it) {
  if (!it || typeof it !== 'object' || !SLOTS.includes(it.slot) || !Array.isArray(it.stats)) return false;
  if (typeof it.name !== 'string' || !it.name) it.name = (SLOT_NAMES[it.slot] || [])[0] || 'Something old'; if (!RARITY[it.rar]) it.rar = 0; if (!isFinite(it.pl)) it.pl = 0;
  const odd = it.odd || {}, marks = ITEM_MARKS(), good = a => Array.isArray(a) && STATS[a[0]] && isFinite(a[1]);
  for (const k in marks) { if (!it[k] && odd[k] && marks[k][odd[k]]) { it[k] = odd[k]; delete odd[k]; } if (it[k] && !marks[k][it[k]]) { odd[k] = it[k]; delete it[k]; } }
  const all = [...it.stats, ...(odd.stats || [])], bad = all.filter(a => !good(a)); if (bad.length || odd.stats) { it.stats = all.filter(good); if (bad.length) odd.stats = bad; else delete odd.stats; } if (!it.stats.length) it.stats = [[IMPLICIT[it.slot][0], 1]];
  if (it.syl || odd.syl) { const l = [...(Array.isArray(it.syl) ? it.syl : []), ...(odd.syl || [])], no = l.filter(k => !SYLS[k]); it.syl = l.filter(k => SYLS[k]); if (!it.syl.length) delete it.syl; if (no.length) odd.syl = no; else delete odd.syl; }
  if (it.gilt && !Array.isArray(it.gilt)) delete it.gilt; if (it.slate && !isFinite(it.slate)) delete it.slate; if (it.tor !== undefined && !(it.tor >= 1)) delete it.tor; if (it.brand && !(it.brandR >= 0 && it.brandR <= 1)) it.brandR = 0;
  if (!odd.base) oldBase(it); if (Object.keys(odd).length) it.odd = odd; else delete it.odd; recalc(it); return true;
}
/** A map only has to be readable: one from an older Atlas has no place of its own yet, and placeMaps finds it one. */
const mendMap = m => !!m && typeof m === 'object' && isFinite(m.t) && Array.isArray(m.m) && m.m.every(k => MAP_MODS[k]) && (!m.lord || !!LORDS[m.lord]);
/** The Depths a file has open. */
function mendTorment(d) { const t = d.tor && typeof d.tor === 'object' ? d.tor : {}, n = k => clamp(Math.floor(+t[k]) || 0, 0, TOR.max); d.tor = { at: n('at'), top: n('top'), done: n('done') }; }
/** Look over every item and map of the open file. Returns how many had to be put aside. */
function mendGear(d = Save.d) {
  const old = Array.isArray(d.odd) ? d.odd : [], aside = [], fits = (fn, x) => { try { return fn(x); } catch (e) { return false; } }, sift = (l, fn, to) => l.filter(x => fits(fn, x) || (x && aside.push({ to, x }), false));
  d.stash = sift(d.stash, mendItem, 'stash'); d.golds = sift(d.golds, mendItem, 'golds'); d.maps = sift(d.maps, mendMap, 'maps'); if (d.pot && Array.isArray(d.pot.it)) d.pot.it = sift(d.pot.it, mendItem, 'stash');
  for (const c in d.ch) { const h = d.ch[c]; if (!h || typeof h !== 'object') continue; if (Array.isArray(h.pack)) h.pack = sift(h.pack, mendItem, 'stash'); if (!h.gear || typeof h.gear !== 'object') h.gear = {}; for (const s in h.gear) { const it = h.gear[s]; if (it && fits(mendItem, it) && it.slot === s) continue; if (it) aside.push({ to: 'stash', x: it }); delete h.gear[s]; } }
  for (const o of [d.way, d.way && d.way.fell, d.past]) if (o && o.hold) { if (typeof o.hold !== 'object') delete o.hold; else for (const k in o.hold) if (!(o.hold[k] > 0)) delete o.hold[k]; }
  const n = aside.length; for (const q of old) if (q && (q.to === 'maps' ? fits(mendMap, q.x) : fits(mendItem, q.x)) && Array.isArray(d[q.to])) d[q.to].push(q.x); else if (q) aside.push(q);
  if (aside.length) d.odd = aside; else delete d.odd; return n;
}
