/* =====================================================================
   4g. CHISEL BENCH: Epitaphs and Over-Carving
   On an item: epi, its Epitaph, with epa the affix that Your own hand counts higher. over, an extra name. crk, cracked. blk, blanked.
   In the save: mat.chisel, mat.rub_<key> for rubbings, rubbed for stones that have given theirs, fate and cast for byFate.
   ===================================================================== */
/** Nothing at the Forge or the bench can change this any more. */
const locked = it => !!(it.cor || it.crk || it.bind || it.mir || it.word);
const lockWord = it => it.mir ? 'A mirrored copy can never be changed.' : it.word ? 'A True Word has woken in it, and nothing can change it now.' : it.bind ? 'Soul-bound items cannot be changed.' : it.crk ? 'Cracked items cannot be changed.' : 'Corrupted items cannot be changed.';
/** Something decided by the save file and not by the moment, so loading the same save again gives the same result. */
function byFate(fn) { const n = Save.d.cast = (Save.d.cast || 0) + 1; return seeded((Save.d.fate ^ Math.imul(n, 0x9E3779B1)) >>> 0, () => (Math.random(), Math.random(), fn())); }

/** What an Uncarved Slate has settled about an item: the same answer each time it is asked, for looking and for doing. k: seal, pull, over or bind. */
const SLATE_FOR = { seal: 0x3C6EF372, over: 0x1B873593, bind: 0x5BD1E995, pull: 0x27D4EB2F };
const slateRun = (it, k, fn) => seeded((it.slate ^ SLATE_FOR[k]) >>> 0, fn);
const freshSlate = () => byFate(() => randi(1, 2e9));

/* ---------- Epitaphs ---------- */
const epiOn = k => !!P && !!P.epi && !!P.epi[k];
/** Stones that any hero of this file has read. */
const stoneRead = k => Object.values(Save.d.ch).some(h => h && h.camp && h.camp.epi && h.camp.epi[EPIS[k].i]);
/** The first reading of a stone leaves a rubbing in your hand. Saves from before the bench get theirs on loading. */
function rubStones() { const r = Save.d.rubbed || (Save.d.rubbed = {}), got = EPI_KEYS.filter(k => !r[k] && stoneRead(k)); for (const k of got) { r[k] = 1; addMat('rub_' + k); } return got; }
const epiFits = (k, slot) => slot !== 'weapon' && (!EPIS[k].on || EPIS[k].on.includes(kin(slot)));
/** Why this Epitaph cannot be cut here now. Empty when it can. */
function epiBar(it, k, stat) {
  if (!it || !EPIS[k]) return 'Pick an item.'; if (locked(it)) return lockWord(it); if (!epiFits(k, it.slot)) return 'It does not go on this.'; if (!stoneRead(k)) return 'You have not read this stone.';
  if (it.epi === k && (k !== 'hand' || it.epa === stat)) return 'It is already here.'; if (k === 'hand' && !it.stats.some(a => isAff(a) && a[0] === stat)) return 'Pick an affix.'; if (mat('rub_' + k) < 1) return 'You have no rubbing of it.'; return mat('chisel') < 1 ? 'You need a Name Chisel.' : '';
}
function cutEpi(it, k, stat) {
  if (epiBar(it, k, stat)) return false; addMat('rub_' + k, -1); addMat('chisel', -1); spareMats([['chisel', 1]]);
  it.epi = k; delete it.epa; if (k === 'hand') it.epa = stat; recalc(it); gainSk('smithing', 120); return true;
}

/* ---------- Over-Carving ---------- */
/** The chances at the bench: Smithing makes them better, and Steady Hand keeps items whole. */
function overOdds(lv = skill('smithing'), steady = atlNow('steady')) { const k = clamp((lv - 1) / 98, 0, 1), s = steady ? OVER.steady : 0, hold = lerp(...OVER.hold, k) + s, crack = lerp(...OVER.crack, k) - s; return { hold, crack, blank: 1 - hold - crack }; }
/** The extra names that work on a hero: the first two that are not already on the weapon. They belong to the items. */
function overNames(h, g, l) { const b = nameBook(), o = {}; for (const s of SLOTS) { const k = h.gear[s] && h.gear[s].over; if (k && b[k] && k !== g && k !== l && Object.keys(o).length < OVER.top) o[k] = nameDepth(k); } return o; }
/** An item needs a name or an Epitaph before it can take one more. A weapon has its names from the hand that holds it. */
const overBase = it => it.slot === 'weapon' ? hero().gear.weapon === it && !!(carved().g || carved().l) : !!it.epi;
/** Why this item cannot be Over-Carved. Empty when it can. */
function overBar(it) {
  if (!it) return 'Pick an item.'; if (it.ult) return 'An Ultra Unique will not take another name.'; if (locked(it)) return lockWord(it); if (it.blk) return 'It has gone blank once already.'; if (it.over) return 'It already has its extra name.';
  return overBase(it) ? '' : it.slot === 'weapon' ? 'Wear it with a name carved in it first.' : 'Cut an Epitaph into it first.';
}
/** Names the hero could add: held, and not already at work. */
const overPicks = (h = hero()) => { const c = carved(), on = new Set([c.g, c.l, ...SLOTS.map(s => h.gear[s] && h.gear[s].over)]); return namesHeld().filter(k => !on.has(k)); };
/** How a try ends for a number from 0 to 1. */
const overEnd = r => { const o = overOdds(); return r < o.hold ? 'hold' : r < o.hold + o.crack ? 'crack' : 'blank'; };
/** One try. With First Ink it is sure to hold. Returns hold, crack or blank, or null when it cannot be done. */
function overCarve(it, k, ink) {
  if (overBar(it) || !overPicks().includes(k) || mat('chisel') < OVER.cost || (ink && mat('firstink') < 1)) return null; const end = ink ? 'hold' : overEnd(it.slate ? slateRun(it, 'over', () => Math.random()) : byFate(() => Math.random()));
  if (ink) addMat('firstink', -1); addMat('chisel', -OVER.cost); spareMats([['chisel', OVER.cost]]); if (end === 'hold') it.over = k; else if (end === 'crack') it.crk = 1; else { it.blk = 1; strip(it); delete it.epi; delete it.epa; }
  if (isBase(it, 'wire') && chance(BASE.wire.spare)) { addMat('chisel', OVER.cost); toast('The wire held. No chisels used', BASES.wire.col, 2.6); }
  delete it.slate; recalc(it); gainSk('smithing', 300); return end;
}

/* ---------- What Epitaphs do ---------- */
/** How far the hero's light reaches, before anything makes it flicker. */
const lightReach = () => (bn('dark') ? 380 : 620) * (mm('dim') ? 0.65 : 1) * (epiOn('little') ? epiNum('little', 'light') : 1) * lampLight() * (imp('wick') ? IMP.wick : 1);
/** Slow at the edge of the light. It is not counted as a slow by skills that look for one. */
function edgeSlow(e) { if (!epiOn('little') || e.calm) return 1; const r = lightReach(), d = dist(e, P); return d < r && d > r * EPI.edge && canSee(e, P) ? EPI.slow : 1; }
const epiArmor = () => epiOn('masons') ? Math.min(epiNum('masons', 'foes'), P.close || 0) / 100 : 0;
/** What is left of the first hit in each room. */
function epiTakes(d, dot) { if (dot || !epiOn('joan')) return d; const i = L.rooms.findIndex(r => inRoom(r, P.x, P.y, 0)), s = run.joan || (run.joan = {}); if (i < 0 || s[i]) return d; s[i] = 1; num(P.x, P.y - 18, 'halved', EPIS.joan.col, 14); return d * epiNum('joan', 'ward'); }
ON.dodge.push(() => { if (epiOn('ansa')) heal(P.st.maxHp * epiNum('ansa', 'sip')); });
/** Healing draughts the hero sets out with. */
const flasks = () => 3 + Save.up('flask') + (epiOn('bess') ? epiNum('bess', 'bess') : 0) + wordFlasks();
/** Taking off Bess Holloway or Isham takes their draughts along. Putting them on makes room but does not fill it. */
function countFlasks() { const b = (epiOn('bess') ? epiNum('bess', 'bess') : 0) + wordFlasks(); if (P.maxPotions && b !== P.bess) { P.maxPotions += b - P.bess; P.potions = Math.min(P.potions, P.maxPotions); } P.bess = b; }

/* ---------- Finding chisels and rubbings, in maps only ---------- */
const dropCarve = (e, id) => orbs.push({ kind: 'mat', id, x: e.x, y: e.y, vx: rand(-130, 130), vy: rand(-130, 130), t: 120, v: 1 });
/** A rubbing of a stone you can use, if you have read any. */
const someRub = () => { const l = EPI_KEYS.filter(stoneRead); return 'rub_' + pick(l.length ? l : EPI_KEYS); };
function carveLoot(e) {
  if (run.mode !== 'map') return; const c = CARVE_LOOT;
  if (chance(e.boss ? c.chisel + (atl('spare') ? c.spare : 0) : c.eChisel)) dropCarve(e, 'chisel'); if (chance(e.boss ? c.rub + (atl('rubbing') ? c.table : 0) : c.eRub) * maskRub()) dropCarve(e, someRub());
}
