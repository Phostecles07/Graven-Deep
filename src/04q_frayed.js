/* =====================================================================
   4q. THE FRAYED SEAL: finding it, pressing it, and what the buffs do. Words and numbers are in 02t_frayed.js.
   On the hero: P.imp, { key: 1 } for each buff that is worn and on, set in computeStats, and P.impT, { key: when it is ready again }.
   Two items with the same buff do no more than one.
   ===================================================================== */

/* ---------- Finding it ---------- */
/** Flat chance p, for the fights that are the same at any tier. */
function findSeal(x, y, p) { if (chance(p)) dropChase(x, y, 'fray'); }
function sealKill(e) {
  if (e.minion || e.bare || e.past || e.duel || !onWay()) return;
  if (e.lord) return findSeal(e.x, e.y, e.lord === 'unwritten' ? PULL_DROP.last : PULL_DROP.lord); if (e.boss && atl('flood')) return;
  if (e.boss && e.guard) return findSeal(e.x, e.y, PULL_DROP.guard); if ((e.boss || e.elite) && chaseHit(e.boss ? PULL_DROP.boss : PULL_DROP.elite)) dropChase(e.x, e.y, 'fray');
}

/* ---------- Pressing it ---------- */
/** Why it cannot go on this. Empty when it can. */
function sealBar(it) { return !it ? 'Pick an item.' : it.ult ? 'An Ultra Unique has no loose threads.' : locked(it) ? lockWord(it) : it.stats.some(isAff) ? '' : 'It has no affix to pull on.'; }
const canPull = it => chaseLeft('fray') && !sealBar(it);
const pickImprint = () => { let q = rand(100), g1 = 0; while (g1 < 2 && (q -= IMP_ODDS[g1]) > 0) g1++; return pick(IMP_KEYS.filter(k => IMPRINTS[k].q === g1)); };
/** What a pull does to an item. It changes the item and says how it went. */
function pullThread(it) {
  const r = Math.random(), end = r < SEAL_ENDS.snag.p ? 'snag' : r < SEAL_ENDS.snag.p + SEAL_ENDS.knot.p ? 'knot' : 'stitch', say = SEAL_ENDS[end].n; it.cor = 1; it.pull = end;
  if (end === 'stitch') { it.imp = pickImprint(); return `${say}: it learned ${IMPRINTS[it.imp].n}`; }
  if (end === 'snag') {
    const l = loose(it); if (!l.length) return `${say}: it pulled on gold, and the gold held`; const a = pick(l), was = affTier(a), k = tierOf(a), to = k - (chance(PULL.deep) ? 2 : 1); a[2] = to < 0 ? (k ? Math.random() / 5 : 0) : (to + Math.random() * 0.9999) / 5; it.pulled = a[0];
    return `${say}: ${STATS[a[0]][0]} fell ${was === affTier(a) ? `to the bottom of ${was}` : `from ${was} to ${affTier(a)}`}`;
  }
  const a = pick(it.stats.filter(isAff)), k = tierOf(a), past = k === 4 || chance(PULL.top); a[2] = past ? PULL.past : (k + 0.9999) / 5; it.pulled = a[0];
  return `${say}: ${STATS[a[0]][0]} rose ${past ? 'past its normal limit' : `to the top of ${affTier(a)}`}`;
}
/** Loading the same save again gives the same end, and so does whatever a Slate has shown. */
function sealItem(it) {
  if (!canPull(it)) return false; const r = it.slate ? slateRun(it, 'pull', () => pullThread(it)) : byFate(() => pullThread(it));
  delete it.slate; recalc(it); addMat('fray', -1); gainSk('smithing', 250); return r;
}
CHASE_USE.fray = { can: canPull, run: sealItem, snd: it => 'p_' + it.pull };
/** The item after a pull, for a Slate: { msg, it }. */
function slatePull(it) { const c = JSON.parse(JSON.stringify(it)), msg = slateRun(c, 'pull', () => pullThread(c)); return { msg, it: recalc(c) }; }

/* ---------- The buffs ---------- */
const imp = k => !!P && !!P.imp && !!P.imp[k], impAt = k => P.impT && P.impT[k] || 0;
const impRest = (k, t) => { (P.impT || (P.impT = {}))[k] = gameT + t; };
/** The ones a key triggers, in the order they are worn. */
const impCasts = () => P && P.imp ? Object.keys(P.imp).filter(k => IMPRINTS[k].as === 'cast') : [];
const impReady = k => impAt(k) <= gameT;

const impDmg = () => (imp('bare') ? IMP.bare.dmg : 1) * (P.trophyT > gameT ? IMP.trophy.dmg : 1);
const impTakes = () => (imp('loose') ? IMP.loose.takes : 1) * (imp('tight') ? IMP.tight.takes : 1);
const impHaste = () => imp('loose') ? IMP.loose.haste : 1;
const impStride = () => (imp('tight') ? IMP.tight.move : 1) * (P.rubbleT > gameT ? IMP.rubble.move : 1);
const impArmor = () => imp('still') && !(P.moveT > 0) ? IMP.still : 0;
const impHeal = () => imp('bare') ? IMP.bare.heal : 1;
const impFree = () => P.freeT > gameT;
/** Dust takes a light hit whole. d: what is left of it after everything else. */
function impStops(d, dot) {
  if (dot || !(d > 0) || !imp('dust') || d > P.st.maxHp * IMP.dust.light || !impReady('dust')) return false;
  impRest('dust', IMP.dust.rest); P.hitInv = 0.4; Snd.play('ward'); num(P.x, P.y, 'dust', '#d9cdb8', 15); ringFx(P.x, P.y, 56, '#d9cdb8', 0.4, 6); burst(P.x, P.y - 10, '#d9cdb8', 22, 180, 4, 0.8); return true;
}
/** Something in the way has been broken. */
function impSmash() { if (imp('rubble')) P.rubbleT = gameT + IMP.rubble.t; if (imp('crumb')) heal(P.st.maxHp * IMP.crumb, true); }
/** A Soul Shard has reached the hero's hand. */
function impShard(v) { if (!imp('soul') || ul('clapper')) return; const cut = Math.min(IMP.soul.top, v * IMP.soul.cut); for (let i = 1; i < P.cd.length; i++) if (isWorn(i) && P.cd[i] > 0) P.cd[i] = Math.max(0, P.cd[i] - cut); }
function impKill(e) { if (e.elite && !e.minion && imp('trophy')) { P.trophyT = gameT + IMP.trophy.t; num(P.x, P.y - 24, IMPRINTS.trophy.n, IMP_COL[1], 15); ringFx(P.x, P.y, 80, IMP_COL[1], 0.5, 6); } }
/** While it is true, what runs on a Perfect Dodge knows that nobody dodged anything. */
let phantom = false;
function impCrit() {
  if (!imp('pulse') || !impReady('pulse') || hushed()) return; impRest('pulse', IMP.pulse.rest); const keep = srcAb; srcAb = -1;
  after(0.02, () => {
    if (P.dead) return; const S = IMP.pulse, r = S.r * P.st.area; P.keen = gameT + KEEN_FOR; P.keenFrom = gameT; P.keenHit = -1; Snd.play('perfect'); ringFx(P.x, P.y, r, '#ffe9a8', 0.4, 7); flash(P.x, P.y, 190, '#ffe9a8', 0.3);
    blast(P.x, P.y, r, S.dmg, { proc: true, col: '#ffe9a8', fn: e => takePoise(e, S.blow * bindPoise()) }); phantom = true; try { for (const f of ON.dodge) f(null); } finally { phantom = false; }
  }); srcAb = keep;
}
/** Stagger damage reaching the neighbours. Each cast counts once against each of them, however many foes it struck. */
function impPoise(e, n) {
  if (!(P.commonT > gameT)) return; for (const q of near(e.x, e.y, IMP.common.r)) if (q !== e && q.poiseMax) {
    const at = q.impAt || (q.impAt = [0, 0, 0, 0]); if (at[srcAb] > gameT) continue; at[srcAb] = gameT + (srcAb ? POISE_GAP.skill : POISE_GAP.basic); bolt(e.x, e.y - 10, q.x, q.y - 12, IMP_COL[2]); takePoise(q, n * IMP.common.share);
  }
}
const IMP_CAST = {
  patch() { P.nward = Math.max(P.nward || 0, P.st.maxHp * IMP.patch.ward); P.sapT = Math.max(P.sapT || 0, gameT + IMP.patch.t); Snd.play('ward'); ringFx(P.x, P.y, 70, '#7fc6ff', 0.5, 7); },
  taut() {
    Snd.play('thread'); Snd.play('slam', 0.1); ringFx(P.x, P.y, IMP.taut.r, IMP_COL[1], 0.4, 6);
    for (const e of near(P.x, P.y, IMP.taut.r)) { bolt(P.x, P.y - 10, e.x, e.y - 10, IMP_COL[1]); if (e.poiseMax) takePoise(e, IMP.taut.blow * bindPoise()); if (!firm(e) && !e.elite) for (let i = 0; i < 8; i++) after(i * 0.025, () => { if (!e.dead && dist(e, P) > 60) tug(e, P.x, P.y, 28); }); }
  },
  common() { P.commonT = gameT + IMP.common.t; Snd.play('stasis', 0.1); for (let i = 0; i < IMP.common.t; i++) after(i, () => { if (!P.dead) ringFx(P.x, P.y, IMP.common.r, IMP_COL[2], 0.8, 3); }); },
  again() { readySkills(); P.freeT = gameT + IMP.again.t; Snd.play('overdrive'); flash(P.x, P.y, 260, IMP_COL[2], 0.35); ringFx(P.x, P.y, 120, IMP_COL[2], 0.5, 8); }
};
/** The key: everything worn that can be triggered and is ready goes off together. */
function useImprints() {
  if (!P || P.dead || P.grave || dazed()) return; const l = impCasts(), go = l.filter(impReady); if (!l.length) return; if (!go.length) return Snd.play('deny', 0.2);
  for (const k of go) { impRest(k, IMPRINTS[k].cd); const keep = srcAb; srcAb = -1; IMP_CAST[k](); srcAb = keep; num(P.x, P.y - 22, IMPRINTS[k].n, IMP_COL[IMPRINTS[k].q], 15); }
}
