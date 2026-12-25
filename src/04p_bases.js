/* =====================================================================
   4p. WEAPON AND ARMOUR BASES: making them, holding them, and what their rules do. Words and numbers are in 02s_bases.js.
   On the hero: P.base and P.off, the bases in each hand, and P.fam, { material: pieces worn }, set in computeStats.
   For the Thread-Cutter: P.tethers above zero counts as tethered. Both hits of Twin Shears go through hitFoe without proc,
   so anything that plants Pins in a hit there plants two.
   ===================================================================== */
const isBase = (it, k) => !!it && it.base === k, twoHanded = it => !!it && !!it.base && !!BASES[it.base].two;
const holds = k => !!P && (P.base === k || P.off === k), famN = k => P && P.fam && P.fam[k] || 0;
const tethered = () => P.tethers > 0;

/* ---------- Items ---------- */
/** Give a new item its base, name part and first stat. */
function makeBase(it) { const l = basesFor(it.slot); if (!l.length) return null; it.base = pick(l); it.stats[0] = [BASES[it.base].im[0], 1]; return baseWord(it.base, it.slot); }
/** An item back to what its slot alone would make it. */
function dropBase(it) { delete it.base; it.stats[0] = [IMPLICIT[it.slot][0], 1]; }
/** The first stat's numbers. Older gear kept the stat it had, so that decides whose numbers count. */
const implicitOf = (it, k) => { const B = it.base && BASES[it.base]; return B && B.im[0] === k ? it.slot === 'armor' && B.body || B.im : IMPLICIT[it.slot]; };
/** Gear from before there were bases gets one that fits its name. */
function oldBase(it) {
  const O = OLD_BASES[it.slot]; if (it.base || it.ult || !O) return; const l = it.slot === 'weapon' ? O[it.cls] || O.chrono : O; it.base = l[kindOf(it)]; it.old = 1;
}
const baseFits = (it, k) => !WORDS[k].base || !!it.old || it.base === WORDS[k].base;

/* ---------- Hands ---------- */
/** An offhand finds no room beside a weapon that needs both hands. */
const handsFull = it => it.slot === 'offhand' && twoHanded(hero().gear.weapon);
/** Put the offhand away for a weapon that needs both. False when there is no room for it. */
function clearHand() { const G = hero().gear, it = G.offhand; if (!it) return true; if (!((atStash() && toStash(it)) || toBag(it, false))) return false; delete G.offhand; return true; }

/* ---------- Stats ---------- */
function readBases(s) {
  P.fam = {}; for (const k of FAM_SLOTS) { const b = P.gear[k] && P.gear[k].base; if (b) P.fam[b] = (P.fam[b] || 0) + 1; }
  P.base = P.gear.weapon ? P.gear.weapon.base || null : null; P.off = P.gear.offhand && !twoHanded(P.gear.weapon) ? P.gear.offhand.base || null : null;
  s.armor += famN('slate') * BASE.slate.armor; s.crit += famN('wire') * BASE.wire.crit; s.shard += famN('linen') * BASE.linen.shard;
}
/** An Epitaph's number, one tier up when it is on Gilded Wire. */
const epiNum = (k, what) => P.epi[k] > 1 ? EPI2[what] : EPI[what];
const epiText = it => isBase(it, 'wire') ? EPI_UP[it.epi] : EPIS[it.epi].t;

/* ---------- Weapons ---------- */
/** On top of everything else, for one hit. */
function baseMult(e, o) {
  let m = 1; if (srcAb === 0) m *= holds('shears') && !o.dot ? BASE.shears.part : holds('hammer') ? BASE.hammer.hit : 1;
  if (holds('lantern')) { if (e.burn > 0) m *= BASE.lantern.burn; if (o.dot && o.ember) m *= BASE.lantern.tick; const A = srcAb >= 0 && ABIL[P.kit[srcAb]]; if (A && A.cls === 'lamp') m *= BASE.lantern.light; } return m;
}
/** After a real hit by the hero. */
function baseHit(e, dmg, o) {
  if (srcAb !== 0) return;
  if (holds('shears') && !o.snip) after(BASE.shears.gap, () => { if (e.dead || P.dead) return; Snd.play('snip', 0.05); hitFoe(e, dmg, { ...o, snip: 1, kb: 0 }); });
  if (holds('hammer') && P.castN[0] % BASE.hammer.every === 0 && P.tolled !== P.castN[0]) {
    P.tolled = P.castN[0]; const H = BASE.hammer, x = e.x, y = e.y, r = H.r * P.st.area; Snd.play('toll'); shake(6); ringFx(x, y, r, '#ffe07a', 0.4, 9); burst(x, y, '#d9cdb8', 18, 300, 3.5, 0.5, 300);
    blast(x, y, r, H.dmg, { proc: true, kb: 160, col: '#ffe07a', fn: q => takePoise(q, H.blow * bindPoise()) });
  }
}
const basePoise = () => holds('chisel') ? BASE.chisel.poise : 1;
/** Names on the weapon itself, not ones an Epitaph's item carries. */
const carveUp = k => holds('chisel') && (P.nm.g === k || P.nm.l === k || (P.gear.weapon && P.gear.weapon.over === k)) ? BASE.chisel.name : 1;
/** Everyone the Quill-Blade counts as marked or named. */
const isNamed = e => !!(e.boss || e.elite || e.past || e.lord || e.let > 0 || e.vuln > 0 || P.listed === e);
function baseKill(e) { if (!holds('quill') || e.minion || !isNamed(e) || !(P.cd[4] > 0)) return; P.cd[4] = Math.max(0, P.cd[4] - P.cdm[4] * BASE.quill.dash); if (P.spareT > 0) P.spareT = Math.max(0.01, P.spareT - P.cdm[4] * BASE.quill.dash); }
const nameTwice = () => holds('quill') && chance(BASE.quill.twice) ? 1 : 0;

/** Surveyor's Staff: run a skill with its reach drawn out, then rule a line from where it was cast. */
function staffCast(i, fn) {
  if (!isWorn(i) || !holds('staff')) return fn(); const n = shots.length, S = BASE.staff, x = P.x, y = P.y, a = P.aim; let ok; castReach = S.reach;
  try { ok = fn(); } finally { castReach = 1; } for (let j = n; j < shots.length; j++) if (shots[j].mine && !shots[j].dur) shots[j].life *= S.reach;
  if (ok !== false) {
    const d = rayDist(x, y, a, S.len) - 10, x2 = x + Math.cos(a) * d, y2 = y + Math.sin(a) * d, l = zones.filter(z => z.type === 'ruled'); if (l.length >= S.top) l[0].t = 0;
    if (d > 40) zones.push({ type: 'ruled', x: (x + x2) / 2, y: (y + y2) / 2, x1: x, y1: y, x2, y2, r: d / 2, t: S.t, m: S.t, age: 0 });
  } return ok;
}
const ruledSlow = e => e.ruled > gameT ? firm(e) ? BASE.staff.firm : BASE.staff.slow : 1;

/* ---------- Offhands ---------- */
/** Blank Buckler: what is left of a heavy blow. */
function buckleTakes(d, by, dot) {
  const B = BASE.buckler; if (dot || !holds('buckler') || d < P.st.maxHp * B.heavy || P.buckT > gameT) return d; P.buckT = gameT + B.rest;
  const r = B.r * P.st.area; Snd.play('buckle'); num(P.x, P.y - 22, 'blocked', '#f0e6d0', 16); ringFx(P.x, P.y, r, '#f0e6d0', 0.4, 9); flash(P.x, P.y, 240, '#f0e6d0', 0.3);
  const hit = new Set(near(P.x, P.y, r)); if (by && by.poiseMax && !by.dead) hit.add(by); for (const e of hit) takePoise(e, B.blow * basePoise() * bindPoise()); return d * B.takes;
}

/* ---------- Armour ---------- */
ON.dodge.push(() => {
  const n = famN('slate'), S = BASE.slate; if (!n) return; const r = S.r + S.step * n; ringFx(P.x, P.y, r, '#b9c0cc', 0.4, 8); burst(P.x, P.y, '#b9b4aa', 14 + 6 * n, 300, 4, 0.7);
  for (const e of near(P.x, P.y, r)) if (!firm(e) && !e.elite && !e.heavy) { const a = angTo(P, e); e.kx += Math.cos(a) * (S.kb + 60 * n); e.ky += Math.sin(a) * (S.kb + 60 * n); }
});
const baseWin = () => famN('shroud') * BASE.shroud.win;
/** Attack and cast speed on the move. */
const strideRate = () => famN('shroud') && (P.moveT > 0 || tethered()) ? 1 + famN('shroud') * BASE.shroud.speed : 1;
function shroudDash() { const n = famN('shroud'); if (n && P.dash) { P.dash.vx *= 1 + n * BASE.shroud.dash; P.dash.vy *= 1 + n * BASE.shroud.dash; } }
function tickBases(dt) { const k = famN('slate') * BASE.slate.shake * dt; if (!k) return; if (P.slow > 0) P.slow -= k; if (P.daze > 0) P.daze -= k; }
