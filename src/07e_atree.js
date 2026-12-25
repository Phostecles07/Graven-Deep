/* =====================================================================
   7e. ATLAS TREE RULES: buying marks, and what they do to a map
   Save.d.atree lists the marks bought. A map keeps the marks it was opened with, in way.tree, and run.at holds what they add up to.
   ===================================================================== */
const marksLeft = () => atlasPoints() - Save.d.atree.length;
const keysHeld = () => Save.d.atree.filter(id => ATREE[id].kind === 'key').length;
/** Which of these marks are joined to the middle through each other. */
function marksJoined(list) { const o = new Set(list), seen = new Set(['seat']), q = ['seat']; while (q.length) for (const t of ATREE[q.pop()].to) if (o.has(t) && !seen.has(t)) { seen.add(t); q.push(t); } return list.filter(id => seen.has(id)); }
/** Shortest way from what is bought to a mark. */
function markPath(id) {
  const own = new Set(Save.d.atree); own.add('seat'); if (own.has(id) || !markShown(id)) return []; const from = {}, q = [id], seen = new Set(q);
  while (q.length) { const c = q.shift(); for (const t of ATREE[c].to) { if (own.has(t)) { const p = [c]; let k = c; while (from[k]) { k = from[k]; p.push(k); } return p; } if (!seen.has(t) && markShown(t)) { seen.add(t); from[t] = c; q.push(t); } } } return [];
}
const keyBarred = id => ATREE[id].kind === 'key' && keysHeld() >= MARK_KEYS;
function buyMark(id) { const p = markPath(id); if (!p.length || p.length > marksLeft() || keyBarred(id)) return false; Save.d.atree.push(...p); return true; }
const canReturn = id => Save.d.atree.includes(id) && marksJoined(Save.d.atree.filter(k => k !== id)).length === Save.d.atree.length - 1;
function returnMark(id) { if (!canReturn(id) || Save.d.shards < MARK_REFUND) return false; Save.d.shards -= MARK_REFUND; Save.d.atree = Save.d.atree.filter(k => k !== id); return true; }
function returnMarks() { const d = Save.d, n = d.atree.length * MARK_REFUND; if (!n || d.shards < n) return false; d.shards -= n; d.atree = []; return true; }
/** Drop anything a save should not hold: unknown marks, loose ones, and more than its points pay for. */
function mendMarks() { const d = Save.d, l = Array.isArray(d.atree) ? [...new Set(d.atree)].filter(markShown) : []; let keys = 0; d.atree = marksJoined(marksJoined(l.filter(id => ATREE[id].kind !== 'key' || ++keys <= MARK_KEYS)).slice(0, atlasPoints())); }

/** What a list of marks adds up to: shares by kind of small mark, and 1 for each notable or keystone. */
function markSums(list) { const o = {}; for (const id of list || []) { const n = ATREE[id]; if (n && markShown(id)) if (n.k) o[n.k] = (o[n.k] || 0) + n.add / 100; else o[id] = 1; } return o; }
/** A mark's worth in the map the hero stands in, 0 anywhere else. */
const atl = k => run && run.at && run.at[k] || 0;
/** The same for the work done between maps, which follows the tree as it is now. */
const atlNow = k => Save.d.atree.includes(k);
/** A number from 0 to 1 that stays the same for one map, however often it is entered. */
function fated(salt) { return seeded((Save.d.way.seed ^ Math.imul(salt + 1, 0x9E3779B1)) >>> 0, () => (Math.random(), Math.random())); }
/** A share of a thing as a count: 2.3 is two, and three every third time or so. */
const share = n => Math.floor(n) + (chance(n % 1) ? 1 : 0);

/* ---------- Loot ---------- */
/** How much of its worth a pile of shards has. In maps every bonus is added together, and the sum stops at four times. */
function shardRate(more = 0) {
  const own = Save.up('greed') * 0.12 + P.st.shard, deep = 1 + run.tier * 0.35; if (run.mode !== 'map') return (1 + own) * deep * (1 + bounty()) * (uq('greed') ? 1.5 : 1) * (1 + 0.7 * bn('swarm'));
  return deep * Math.min(SHARD_CAP, 1 + own + bounty() + (uq('greed') ? 0.5 : 0) + 0.7 * bn('swarm') + weightPay() + maskShards() + more);
}
/** The Uncarved: what foes carry is worth three times as much. */
const foeMats = () => atl('uncarved') && !ul('load') ? 3 : 1, foeShards = () => atl('uncarved') && !ul('load') ? 2 : 0;
/** Loot a guardian leaves. */
function keeperLoot(e) {
  if (atl('flood')) return; const more = atl('keep'), item = (x, y, min) => { for (let n = share(1 + more + 0.6 * atl('dark')); n > 0; n--) dropItem(x, y, min); };
  dropShards(e.x, e.y, 26 + run.floor * 9, more + foeShards()); item(e.x - 30, e.y, 2); item(e.x + 30, e.y, 1); if (chance(0.5)) item(e.x, e.y + 20);
  if (atl('grudge')) { const i = BOSSES.indexOf(e.boss), k = Object.keys(NAMES).find(q => NAMES[q].boss === i); if (k && nameDepth(k) >= 5) dropItem(e.x, e.y - 26, 1); }
  carveLoot(e); if (atl('deep')) orbs.push(Object.assign(chance(0.5) ? { kind: 'jewel', id: pick(Object.keys(JEWELS)), q: clamp(Math.floor(run.map.t / 4) + randi(0, 1), 1, 4) } : { kind: 'mat', id: pick(['kindle', 'dust', 'drill', 'sigil']) }, { x: e.x, y: e.y, vx: rand(-90, 90), vy: rand(-90, 90), t: 120, v: 1 }));
}
/** After crafting: sometimes the material is still in your hand. used: [[material, how many]]. */
function spareMats(used) { if (!atlNow('waste') || !chance(0.15)) return; for (const [k, n] of used) addMat(k, n); toast('Nothing wasted', ATLAS_BRANCHES.c.col, 2); }
/** One more line than the map should hold, and more loot. */
function preCarve(m) { m.pre = 1; m.x = (m.x || 0) + 10; return rollMods(m, MAP_MAXMODS[m.r] + 1 - m.m.length); }

/* ---------- Foes ---------- */
/** How many packs a room gets. */
const packsIn = n => Math.max(1, share((n + (atl('stair') && chance(0.4) ? 1 : 0)) * (atl('flood') ? 2 : 1) * (atl('rank') ? 0.5 : 1)));
/** The second guardian of a map, or null: never the same one twice. */
function secondKeeper() { if (!atl('second') || fated(1) >= 0.1) return null; const l = BOSSES.filter((B, i) => i !== MAPS[run.map.b].boss); return l[Math.floor(fated(2) * l.length)]; }
/** Something has fallen in a map. */
function atlasKill(e) {
  const w = run.mode === 'map' && Save.d.way; if (!w || e.minion || e.bare || e.boss) return;
  if (e.elite) { carveLoot(e); if (atl('cutter') && chance(0.1)) dropGem(e.x, e.y); if (atl('last') && !w.last && !foes.some(o => o !== e && !o.dead && o.elite && !o.minion)) { w.last = 1; dropGem(e.x, e.y, 2); toast('The last one standing', ATLAS_BRANCHES.l.col, 2.4); } }
  if (!atl('wick') || (w.wicks || 0) >= 3) return; const l = run.wick = (run.wick || []).filter(t => gameT - t < 20); l.push(gameT); if (l.length < 40 || L.locked) return;
  w.wicks = (w.wicks || 0) + 1; run.wick = []; toast('Someone has seen your light', ATLAS_BRANCHES.l.col, 2.6); Snd.play('warn');
  after(0.8, () => { const p = besideOf(P, 190, 320), n = foes.length; setPack(rollPack({ type: 'combat' }, 2, false, true), p, null); for (const o of foes.slice(n)) o.spawn = 0.85; rouse(foes[n]); });
}
