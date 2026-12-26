/* =====================================================================
   4n. CHASE CURRENCIES: finding them, keeping them, using them
   On an item: mir, a mirrored copy, which nothing can change. gilt, a list of the stats whose affix is gold.
               slate, the number that decides its next Seal of either kind, Over-Carving or Soul-Binding. See slateRun in 04g.
   In the save: way.hold, what is carried and not yet safe, { id: how many }. fell.hold and past.hold, what a Remnant took.
   Anything whose entry in matOf has chase: 1 follows the same rules.
   ===================================================================== */
const staked = id => { const M = matOf(id); return !!(M && M.chase); };

/* ---------- Finding them ---------- */
const pickChase = () => { let q = rand(CHASE_KEYS.reduce((s, k) => s + MATS[k].w4, 0)); for (const k of CHASE_KEYS) if ((q -= MATS[k].w4) <= 0) return k; return CHASE_KEYS[0]; };
/** One roll in a map of the endgame. Deeper maps and maps with more loot help. */
const chaseHit = p => !!run && !!run.map && chance(p * (1 + CHASE.tier * (run.map.t - 1)) * (1 + (run.q || 0)) * (1 + (run.tor ? run.tor * TOR.chase : 0)));
/** It waits for the hero for as long as it takes, and comes from any distance once the fight is over. */
function dropChase(x, y, id = pickChase()) {
  const M = MATS[id], a = rand(TAU); orbs.push({ kind: 'mat', id, sure: 1, x, y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, t: 120, v: 1 }); Snd.play('c_' + id); shake(12); slowmo = Math.max(slowmo, 0.5);
  flash(x, y, 560, M.col, 0.9); ringFx(x, y, 260, M.col, 1.1, 11); burst(x, y, M.col, 60, 340, 4, 1.3, -60); toast(M.n, M.col, 5);
}
function chaseRoll(x, y, p) { if (!onWay()) return; if (chaseHit(p)) dropChase(x, y); sylRoll(x, y, p); }
/** Every foe that was not summoned. One of two guardians counts like any other. */
function chaseKill(e) { if (e.minion || e.bare || e.past || e.duel || (e.boss && atl('flood'))) return; chaseRoll(e.x, e.y, e.boss ? CHASE.boss * (e.lord ? 2 : 1) : e.elite ? CHASE.elite : CHASE.foe); }
/** An event of a map has been seen through. */
const eventPays = (x = P.x, y = P.y) => chaseRoll(x, y, CHASE.event);

/* ---------- Carrying them ---------- */
const holdHere = () => { const w = onWay(); return w && w.hold || {}; };
/** What is in a hold, as [id, how many]. Ids from a newer version stay in the save but are not shown. */
const heldList = h => Object.keys(h || {}).filter(k => h[k] > 0 && matOf(k)).map(k => [k, h[k]]);
const holdText = h => { const l = heldList(h).map(([k, n]) => n > 1 ? `${n} × ${matOf(k).n}` : matOf(k).n); return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || ''; };
/** Put what is in one hold into another. */
function pourHold(from, to) { for (const k in from || {}) if (from[k] > 0) to[k] = (to[k] || 0) + from[k]; return to; }
/** Into the hand of a hero in an unfinished map, or straight to the stash. */
function gainChase(id, n = 1) { const w = onWay(); if (w && !w.done) { pourHold({ [id]: n }, w.hold || (w.hold = {})); teach(MATS[id] && (MATS[id].lesson || MATS[id].syl && 'syl') || 'chase'); } else addMat(id, n); Save.write(); }
function takeChase(id) { const M = matOf(id), w = onWay(); gainChase(id); num(P.x, P.y - 16, M.n, M.col, 18); burst(P.x, P.y - 10, M.col, 30, 200, 3, 1, -120); Snd.play('drop'); if (w && !w.done) toast('Not safe until you bank it', M.col, 3); }
/** Make what a way holds safe. Returns its words, empty when there was nothing. */
function bankHold(w) { const t = holdText(w && w.hold); if (!w || !w.hold) return ''; for (const k in w.hold) addMat(k, w.hold[k]); delete w.hold; if (t) toast(`${t}: safe in the stash`, '#ffe2a0', 4); return t; }
/** Nothing this rare is left on the ground. */
function gatherChase() { for (const o of orbs) if (o.sure) gainChase(o.id); orbs = orbs.filter(o => !o.sure); }
/** For a Remnant: with what it holds, in a sentence that has already named the shards, or not. */
const holdToo = (h, and = ', and ') => { const t = holdText(h); return t ? and + 'the ' + t : ''; };

/* ---------- Using them ---------- */
const chaseLeft = k => mat(k) > 0;
const mirrorRoom = () => Save.d.stash.length < STASH_MAX || hero().pack.length < BAG_MAX;
const canMirror = it => chaseLeft('mirror') && !it.ult && it.rar < 3 && !it.cor && !it.mir && mirrorRoom();
/** The copy, exact in everything that was ever done to the item. */
function mirrorItem(it) {
  if (!canMirror(it)) return false; const c = JSON.parse(JSON.stringify(it)); for (const k of ['fav', 'nw', 'slate']) delete c[k]; c.mir = 1; recalc(c); if (!toStash(c) && !toBag(c)) return false;
  addMat('mirror', -1); return `The copy is in the ${Save.d.stash.includes(c) ? 'stash' : 'bag'}`;
}
/** The part of the roll that belongs to a tier: fifths, from T5 at the bottom to T1. */
const tierOf = a => Math.min(4, Math.floor(a[2] * 5));
const canMaster = it => chaseLeft('master') && !locked(it) && loose(it).length > 0;
function masterItem(it) {
  if (!canMaster(it)) return false; let up = 0, dn = 0; for (const a of loose(it)) { const k = tierOf(a), was = a[2]; a[2] = Math.min(1, (k + roll(sm()) * (k < 4 ? 0.9999 : 1)) / 5); if (a[2] > was) up++; else if (a[2] < was) dn++; }
  recalc(it); addMat('master', -1); gainSk('smithing', 250); return `${up} ${up === 1 ? 'affix' : 'affixes'} higher, ${dn} lower`;
}
const canStamp = it => chaseLeft('stamp') && !locked(it) && !it.ult && it.rar > 0 && loose(it).length > 0;
function stampItem(it) { if (!canStamp(it)) return false; const a = pick(loose(it)); (it.gilt || (it.gilt = [])).push(a[0]); addMat('stamp', -1); gainSk('smithing', 250); return `${STATS[a[0]][0]} is gold now, and stays`; }
const canSlate = it => chaseLeft('slate') && !locked(it) && !it.ult && !it.slate;
function slateItem(it) { if (!canSlate(it)) return false; it.slate = freshSlate(); addMat('slate', -1); return 'The Slate is down. Read what it shows'; }
/** What each does: can, whether it works on an item. run: do it, returning a message, or false. */
const CHASE_USE = { mirror: { can: canMirror, run: mirrorItem }, master: { can: canMaster, run: masterItem }, stamp: { can: canStamp, run: stampItem }, slate: { can: canSlate, run: slateItem } };

/* ---------- What a Slate shows. Nothing here changes the item. ---------- */
/** The item after a Nameless Seal: { msg, it }. */
function slateSeal(it) { const c = JSON.parse(JSON.stringify(it)), msg = slateRun(c, 'seal', () => CRAFT.sigil.fn(c)); return { msg, it: recalc(c) }; }
const slateOver = it => overEnd(slateRun(it, 'over', () => Math.random()));
