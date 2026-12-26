/* =====================================================================
   4s. UNERASED ITEMS: how they drop and what each one does. Words and numbers are in 02w_unerased.js.
   On the hero: P.un, { key: 1 } for each one worn, set in computeStats. P.u holds what they remember during a run.
   Their damage is part of the Brands' share in hitFoe, so whatever a blow sets off gets it once and not twice.
   ===================================================================== */
const un = k => !!P && !!P.un && !!P.un[k];
const unMem = () => P.u || (P.u = { fight: 0, hitT: -99, sewnT: -99, roadT: 0, walk: 0, vow: 0, vowT: 0, ring: 0, blows: 0 });

/* ---------- Finding them ---------- */
function makeUnerased(id = pick(UNE_KEYS)) {
  const U = UNERASED[id], was = run.tor; run.tor = Math.max(was || 0, UNE.from); let it; try { it = makeItem(3, U.slot); while (it.stats.filter(isAff).length < UNE.aff && addAffix(it)); } finally { run.tor = was; }
  for (const a of it.stats) if (isAff(a)) a[2] = Math.max(a[2], rand(UNE.roll, 1)); it.brandR = Math.max(it.brandR || 0, rand(UNE.roll, 1)); it.sock = Math.max(it.sock || 0, UNE.sock);
  delete it.cls; it.une = id; it.name = U.n; it.fav = 1; return recalc(it);
}
const uneOdds = e => e.lord === 'unwritten' ? e.uber ? 1 : UNE.last : e.lord ? UNE.lord : e.boss ? UNE.boss : e.elite ? UNE.elite : 0;
function unDrop(e) {
  if (!(run.tor >= UNE.from) || e.minion || e.bare || e.past || e.duel || !onWay() || atl('flood') || !chance(uneOdds(e))) return;
  const it = makeUnerased(); (Save.d.une || (Save.d.une = {}))[it.une] = 1; items.push({ it, x: e.x, y: e.y + 24, vx: 0, vy: 90, z: 0, vz: 320, seed: rand(9) });
  Snd.play('mythic'); shake(16); flash(e.x, e.y, 700, UNE_COL, 1); ringFx(e.x, e.y, 320, UNE_COL, 1.1, 12); toast(it.name, UNE_COL, 5); teach('unerased');
}

/* ---------- Damage ---------- */
const greatNames = () => Object.keys(NAMES).filter(k => !NAMES[k].el && nameBook()[k] > 0).length;
/** Different skills cast lately, the basic attack included. */
const rollCall = () => P.kit.filter((id, i) => id && i !== 4 && P.castN[i] > 0 && gameT - P.castT0[i] < UND.roll.t).length;
/** Everything the worn ones add to this blow, multiplied together. */
function unMult(e, o, crit) {
  const u = unMem(); let m = 1;
  if (un('first')) m *= 1 + UND.first.cut * (e.lines || 0); if (un('blade')) m *= 1 + u.fight; if (un('face') && crit) m *= 1 + clamp((P.st.crit - 1) * UND.face.each, 0, UND.face.top); if (un('roll')) m *= 1 + UND.roll.each * rollCall();
  if (un('sewn') && sewnReady()) m *= 1 + UND.sewn.ready; if (un('stone') && gameT - u.hitT > UND.stone.after) m *= 1 + UND.stone.more; if (un('signed') && isWorn(srcAb)) m *= 1 + UND.signed.more; if (un('full') && e.hp > e.max * UND.full.above) m *= 1 + UND.full.more;
  if (un('road') && u.roadT > gameT) m *= 1 + UND.road.more; if (un('soles')) m *= 1 + UND.soles.each * Math.floor(u.walk); if (un('promise') && u.vowT > gameT) m *= 1 + UND.promise.each * u.vow; if (un('band') && (e.elite || firm(e))) m *= 1 + UND.band.more;
  if (un('bell') && u.ring > UND.bell.every - UND.bell.t) m *= 1 + UND.bell.more; if (un('page')) m *= 1 + UND.page.each * greatNames(); return m;
}
function unHit(e) {
  if (un('first')) e.lines = Math.min(UND.first.top, (e.lines || 0) + 1);
  if (un('signed') && srcAb === 0 && !ul('clapper')) for (let i = 1; i < P.cd.length; i++) if (isWorn(i) && P.cd[i] > 0) P.cd[i] = Math.max(0, P.cd[i] - UND.signed.cut);
}
function vowKept(n) { const u = unMem(); if (!(u.vowT > gameT)) u.vow = 0; u.vow = Math.min(UND.promise.top, u.vow + n); u.vowT = gameT + UND.promise.t; }
function unKill(e) { unDrop(e); if (un('promise') && !e.minion) vowKept(1); }

/* ---------- Being hit ---------- */
const sewnReady = () => gameT - unMem().sewnT > UND.sewn.rest;
const unTakes = by => (un('stone') ? 1 - UND.stone.less : 1) * (un('band') && by && (by.elite || by.boss) ? 1 + UND.band.hurt : 1);
/** Counts the blows, and turns some of them aside. */
function unStops(d, dot) {
  if (dot || !(d > 0)) return false; const u = unMem();
  if (un('door') && ++u.blows >= UND.door.every) { u.blows = 0; P.hitInv = 0.4; heal(P.st.maxHp * UND.door.heal); Snd.play('ward'); num(P.x, P.y, 'turned aside', UNE_COL, 15); ringFx(P.x, P.y, 60, UNE_COL, 0.4, 6); return true; }
  u.hitT = gameT; u.fight *= 0.5; return false;
}
/** A killing blow. True when the coat has taken it. */
function unDeath() {
  if (!un('sewn') || !sewnReady()) return false; unMem().sewnT = gameT; P.hp = Math.max(1, P.st.maxHp * UND.sewn.left); P.hitInv = 1.2;
  Snd.play('gong'); flash(P.x, P.y, 420, UNE_COL, 0.8); ringFx(P.x, P.y, 170, UNE_COL, 0.7, 9); num(P.x, P.y - 24, 'NOT YET', UNE_COL, 22); return true;
}
ON.dodge.push(() => { if (un('road') && !phantom) unMem().roadT = gameT + UND.road.t; });
ON.stagger.push(e => { if (un('promise') && firm(e)) vowKept(UND.promise.big); });

function tickUnerased(dt) {
  if (!P.un || P.dead) return; const u = unMem(), v = hypot(P.vx, P.vy);
  u.fight = inFight() ? Math.min(UND.blade.top, u.fight + UND.blade.each * dt) : 0; u.walk = v > 40 ? Math.min(UND.soles.top, u.walk + v * dt / UND.soles.step) : Math.max(0, u.walk - UND.soles.fade * dt);
  if (un('bell') && (u.ring += dt) >= UND.bell.every) u.ring = 0; if (un('bell') && u.ring > UND.bell.every - UND.bell.t && !u.rang) { u.rang = 1; Snd.play('ding', 0.2); ringFx(P.x, P.y, 90, UNE_COL, 0.5, 5); } else if (u.ring < 1) u.rang = 0;
}
