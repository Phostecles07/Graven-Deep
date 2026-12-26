/* =====================================================================
   4r. DEPTH: opening levels, how much harder and richer they are, and what Brands do. Numbers and words are in 02v_torment.js.
   On the hero: P.brand, { key: multiplier } for each Brand worn, the strongest of its kind, set in computeStats.
   ===================================================================== */
/** The deepest level open. Somebody who has finished a tier 10 map before Depths existed has the first. */
const torTop = () => { const d = Save.d; return Math.max(d.tor.top, Object.values(d.atlas).some(t => t >= TOR.from) || ATLAS.some(a => a.t >= TOR.from && isCarved(a.i)) ? 1 : 0); };
const torAt = () => clamp(Save.d.tor.at, 0, torTop());
/** The level a map would be opened at now. */
const torFor = m => m.t >= TOR.from ? torAt() : 0;
const torHp = (l = run.tor) => TOR.hp[l], torHurt = (l = run.tor) => TOR.hurt[l], torLast = (l = run.tor) => TOR.last[0] + TOR.last[1] * l;
/** What gets through to a keeper. Its health can only fall so fast, with a second's worth saved up, so even the best build has a fight on its hands. */
function torTakes(e, d) {
  const each = e.max / torLast(); if (!(e.gaveT <= gameT)) { e.give = each; e.gaveT = gameT; } e.give = Math.min(each, e.give + (gameT - e.gaveT) * each); e.gaveT = gameT; const v = Math.min(d, e.give); e.give -= v; return v;
}
/** A map has been finished. was: the deepest level open before it. */
function torDone(w, was) {
  const T = Save.d.tor, l = w.tor || 0; T.top = torTop(); if (l) T.done = Math.max(T.done, l);
  if (l && l === T.top && l < TOR.max && w.m.t >= torNeed(l)) T.top = l + 1; if (T.top <= was) return;
  toast(`Depth ${T.top} is open`, BRAND_COL, 5); Snd.play('c_brand'); teach('torment');
}

/* ---------- Gear ---------- */
const torStat = (it, k) => (1 + (TOR.stat[k] || 0) * it.tor) * (it.une ? UNE.stat : 1);
const pickBrand = not => pick(BRAND_KEYS.filter(k => k !== not));
function setBrand(it) { it.brand = pickBrand(it.brand); it.brandR = Math.random(); }
/** Something made in a map at a Depth belongs to it. */
function tormented(it) { it.tor = run.tor; if (chance(TOR.mark[it.rar])) setBrand(it); }
/** What a Brand multiplies damage by when it counts in full. */
const brandVal = it => 1 + BRANDS[it.brand].s * (0.35 + 0.65 * (it.brandR || 0)) * ((it.tor || 1) + 3) / (BRAND.full + 3);
const brandScore = it => (brandVal(it) - 1) * 120;
function readBrands() { P.brand = {}; for (const k of SLOTS) { const it = P.gear[k]; if (it && it.brand) P.brand[it.brand] = Math.max(P.brand[it.brand] || 1, brandVal(it)); } }
/** All Brands that count for this blow, together. */
function brandMult(e, o, crit) { let m = 1; for (const k in P.brand) { let x = BRANDS[k].on(e, o, crit); if (!(x > UND.lit.part) && un('lit')) x = UND.lit.part; if (x > 0) m *= 1 + (P.brand[k] - 1) * Math.min(BRAND.cap, +x); } return m * unMult(e, o, crit); }
ON.dodge.push(() => { if (!phantom) P.brandT = gameT + BRAND.keen; });

/* ---------- The Branding Iron ---------- */
function brandKill(e) { if (!run.tor || !e.boss || e.minion || e.bare || e.past || e.duel || !onWay() || atl('flood')) return; if (e.lord || chance(TOR.stone[0] + TOR.stone[1] * run.tor)) dropChase(e.x, e.y, 'brand'); }
/** It sits outside whatever else was done to an item, so corruption does not stop it. A mirrored copy never changes. */
const canBrand = it => chaseLeft('brand') && !it.mir;
function brandItem(it) { if (!canBrand(it)) return false; it.tor = Math.max(it.tor || 0, Save.d.tor.done, 1); setBrand(it); recalc(it); addMat('brand', -1); gainSk('smithing', 250); return `Depth ${it.tor}, ${BRANDS[it.brand].n}: ${brandSay(it)}`; }
CHASE_USE.brand = { can: canBrand, run: brandItem };
const brandSay = it => `${brandVal(it).toFixed(2)} times the damage ${BRANDS[it.brand].t}`;
