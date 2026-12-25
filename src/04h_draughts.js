/* =====================================================================
   4h. MAP DRAUGHTS: brewed at the still, poured on a map before it is opened
   Save.d.pour counts the bottles. A map keeps what was poured on it in m.d, for all of its entries.
   ===================================================================== */
const pours = () => Save.d.pour || (Save.d.pour = {});
/** Is the hero in a map with this one poured on it? */
const poured = id => !!run && run.mode === 'map' && !!run.map && run.map.d === id;
const mixUses = D => [['herb' + D.use[0], D.use[1]], ...(D.seal ? [['sigil', 1]] : [])];
const canMix = id => skill('alchemy') >= DRAUGHTS[id].lv && mixUses(DRAUGHTS[id]).every(([k, n]) => mat(k) >= n);
function mix(id) { if (!canMix(id)) return false; const D = DRAUGHTS[id], u = mixUses(D); for (const [k, n] of u) addMat(k, -n); spareMats(u); pours()[id] = (pours()[id] || 0) + 1; gainSk('alchemy', 40 * Math.pow(1.9, D.use[0]) + D.lv * 3); questEvent('brew'); return true; }
const canPour = (id, m) => !!m && !m.d && pours()[id] > 0 && !(id === 'black' && m.cor);
/** Pour one. Returns what to say when it did more than soak in. */
function pour(id, m) { if (!canPour(id, m)) return false; pours()[id]--; m.d = id; return id === 'black' ? byFate(() => MAP_CRAFT.sigil.fn(m, true)) : true; }
/** Common and Rare gear melts as it drops. The shards are its salvage value twice over, and no bonus touches them. */
function melts(it, x, y) { if (!poured('greed') || it.rar > 1) return false; scatter(x, y, salvageValue(it) * 2); Snd.play('shard', 0.1); return true; }
