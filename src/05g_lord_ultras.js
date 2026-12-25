/* =====================================================================
   5g. ULTRA UNIQUES OF THE ERASED LORDS, AND WHAT THEIR NAMES DO
   ===================================================================== */
const GALLOP = { rise: 2, fall: 5, from: 0.35, every: 0.8, reach: 24 }, LATE_HOUR = { by: 1.5, k: 2.5 }, SHADE = { share: 0.35, every: 1.1, low: 0.25, back: 0.4, gone: 20 };

/* ---------- The Empty Saddle ---------- */
/** How much faster the hero runs, as a factor from 1 to 2. */
const gallop = () => ul('saddle') ? 1 + (P.gal || 0) : 1;
const mustRun = i => i === 0 && ul('saddle') && hypot(P.vx, P.vy) < 60 && !P.dash;
function tickGallop(dt) {
  const m = Input.move(), on = (m.x || m.y) && !dazed() && !(P.slow > 0) && !P.zip; P.gal = clamp((P.gal || 0) + (on ? dt / GALLOP.rise : -dt * GALLOP.fall), 0, 1); if (P.gal < GALLOP.from || !P.kit[0]) return;
  for (const e of foes) if (!e.dead && !(e.spawn > 0) && !e.wait && !(e.trodT > gameT) && dist(e, P) < e.r + GALLOP.reach) { e.trodT = gameT + GALLOP.every; const a = Math.atan2(P.vy, P.vx); castAgain(P.kit[0], 0, { x: e.x - Math.cos(a) * 26, y: e.y - Math.sin(a) * 26, aim: a, far: 30 }, 1); }
}

/* ---------- The Late Hour ---------- */
/** Run a cast at some other strength, and mark all it throws or plants with that strength. */
function atShare(share, fn) {
  const was = castShare, all = [shots, zones, pets].map(l => new Set(l)); castShare = share; fn(); castShare = was;
  [shots, zones, pets].forEach((l, i) => { for (const q of l) if (!all[i].has(q)) { if (i < 2) q.part = share; else q.k = (q.k || 1) * share; } });
}
/** Going back needs to be used twice, so it keeps its own time. */
const LATES = id => id !== 'rewind';
/** A worn skill is used now and happens later, from wherever the hero is by then, at the place it was aimed. */
function lateCast(id, i, A) {
  const to = { x: P.ax, y: P.ay }, k = P.k, l = P.lates || (P.lates = []), q = { i, t: gameT + LATE_HOUR.by, x: to.x, y: to.y }; l.push(q); setCd(i, A.cd); Snd.play('ding', 0.2); ringFx(P.x, P.y, 46, '#ff9ab0', 0.4, 4);
  after(LATE_HOUR.by, () => {
    l.splice(l.indexOf(q), 1); if (P.dead || P.zip || P.kit[i] !== id) return; const cd = P.cd.slice(), cdm = P.cdm.slice(), keep = [P.aim, P.ax, P.ay, P.k]; Object.assign(P, { ax: to.x, ay: to.y, aim: Math.atan2(to.y - P.y, to.x - P.x), k }); P.castAt = { x: P.x, y: P.y }; srcAb = i;
    atShare(LATE_HOUR.k, () => { CAST[id](A); fuseCast(id, i, P.aim); }); srcAb = -1; [P.aim, P.ax, P.ay, P.k] = keep; P.cd = cd; P.cdm = cdm; flash(P.x, P.y, 140, '#ff9ab0', 0.2); Snd.play('gong', 0.25);
  });
}
/** A blow on the hero waits too. Returns true when it has been put off. */
function lateHurt(amt, src, o) { if (!ul('late') || o.dot || o.due) return false; (P.debts || (P.debts = [])).push({ t: gameT + LATE_HOUR.by, amt, src, o }); P.hitInv = 0.45; num(P.x, P.y - 10, 'later', '#ff9ab0', 14); Snd.play('ding', 0.1); return true; }
function tickDebts() {
  const l = P.debts; if (!l || !l.length) return; if (!ul('late')) { P.debts = []; return; }
  for (const q of l.filter(q => q.t <= gameT)) { l.splice(l.indexOf(q), 1); if (P.dead) return; const a = P.inv, b = P.hitInv; P.inv = P.hitInv = 0; hurt(q.amt, q.src && q.src.dead ? null : q.src, Object.assign({}, q.o, { due: 1 })); P.inv = Math.max(a, P.inv); P.hitInv = Math.max(b, 0); }
}
ON.dodge.push(() => { if (ul('late') && P.debts && P.debts.length) { P.debts = []; num(P.x, P.y - 44, 'NEVER', '#ff9ab0', 19); ringFx(P.x, P.y, 110, '#ff9ab0', 0.5, 6); } });

/* ---------- The Blank Map ---------- */
/** Uncover the whole place on the automap. */
function drawAll() { for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const k = y * MW + x; if (L.seen[k] || !(L.tile[k] || L.tile[k - 1] || L.tile[k + 1] || L.tile[k - MW] || L.tile[k + MW])) continue; L.seen[k] = 1; mapPixel(x, y); } }
const canStep = () => ul('blank') && !!onWay() && run.state === 'play' && !inFight() && !L.duel && !L.ring;
/** Step to a room. The keeper's hall can only be stood in front of. */
function stepTo(id) {
  const r = L.rooms[id]; if (!r || !canStep()) return false; const at = fallSpot(r.px, r.py); burst(P.x, P.y, '#8fe0a0', 30, 260, 3, 0.7); Object.assign(P, { x: at.x, y: at.y, vx: 0, vy: 0, dash: null, zip: null }); P.inv = Math.max(P.inv, 1); Cam.x = P.x; Cam.y = P.y; updateFlow();
  Snd.play('dash'); ringFx(P.x, P.y, 120, '#8fe0a0', 0.6, 6); burst(P.x, P.y, '#8fe0a0', 30, 260, 3, 0.7); return true;
}
/** The keeper's door has shut: one pack out of every room that was passed over is in there too. */
function skippedCome(hall) {
  if (!ul('blank') || !onWay()) return; let n = 0;
  for (const r of L.rooms) { if (r === hall || r.state === 'clear') continue; const one = foes.find(e => e.room === r && !e.dead && e.pack && e.calm); if (!one) continue; for (const e of foes) if (e.pack === one.pack && !e.dead) { const p = roomPoint(hall, 260); Object.assign(e, { x: p.x, y: p.y, room: hall, calm: false, home: null, spawn: 0.9, woke: gameT }); n++; } }
  if (n) toast('The rooms you skipped are here', '#8fe0a0', 3);
}

/* ---------- The Long Company ---------- */
/** The shade walks with the hero as run.shade. While it has turned it is a foe, marked e.shade, that fights as any Remnant does. */
function tickShade(dt) {
  if (!ul('company') || inHub() || !run.hand && run.mode !== 'story') { run.shade = null; return; }
  const foe = foes.find(e => e.shade && !e.dead), low = P.hp / P.st.maxHp; if (foe) { if (low > SHADE.back) { foes.splice(foes.indexOf(foe), 1); mirrorEnd(foe); shadeUp(foe.x, foe.y); toast('It remembers you', '#9fe8ff', 2.4); } return; }
  const S = run.shade; if (!S) { if (!(run.shadeT > gameT)) shadeUp(P.x - 40, P.y + 20); return; } if (!(run.floor && L)) return;
  if (low < SHADE.low && !P.dead) { run.shade = null; const e = remnantFoe({ x: S.x, y: S.y, l: lookNow() }); Object.assign(e, { shade: 1, calm: false, home: null, room: null, spawn: 0.5, title: 'Your own shade' }); e.max = e.hp = e.max * 0.35; foes.push(e); Snd.play('roar', 0.2); toast('Your shade has turned', '#ff8a7a', 2.6); return; }
  const n = nearFoe(S.x, S.y, 560), to = n && !n.calm ? n : null, stay = to ? PAST_STAY[P.cls] * 0.7 + to.r : 56, q = to || P, d = dist(S, q), a = angTo(S, q); if (dist(S, P) > 900) { S.x = P.x; S.y = P.y; }
  if (d > stay) moveBody(S, Math.cos(a) * 250 * dt, Math.sin(a) * 250 * dt, 13); S.face = to || d > stay ? a : P.aim; if (S.hit > 0) S.hit -= dt;
  if (!to || d > 480 || (S.t -= dt) > 0) return; S.t = SHADE.every; S.hit = 0.3; const l = [1, 2, 3].filter(i => P.kit[i] && P.kit[i] !== 'rewind' && !(S.cd[i] > gameT)), i = l.length && ++S.n % 3 === 0 ? pick(l) : 0; if (i) S.cd[i] = gameT + Math.max(5, ABIL[P.kit[i]].cd * 1.3); if (P.kit[i]) castAgain(P.kit[i], i, { x: S.x, y: S.y, aim: a, far: d }, SHADE.share);
}
function shadeUp(x, y) { run.shade = { x, y, face: 0, t: 1, n: 0, cd: [], hit: 0 }; ringFx(x, y, 70, '#9fe8ff', 0.5, 5); }
function shadeDown(e) { run.shadeT = gameT + SHADE.gone; mirrorHush(e); burst(e.x, e.y, '#9fe8ff', 40, 300, 4, 0.8); }

/* ---------- The four names ---------- */
/** hale: after a dash. With an angle, a line of it is laid that way at once. */
function rainTrail(s, to = null) { const at = { x: s.x, y: s.y }, k = nameK('hale'), D = P.dash; if (to !== null) { const d = Math.max(20, rayDist(s.x, s.y, to, 220) - 10), x2 = s.x + Math.cos(to) * d, y2 = s.y + Math.sin(to) * d; zones.push({ type: 'drizzle', x: (x2 + s.x) / 2, y: (y2 + s.y) / 2, x1: s.x, y1: s.y, x2, y2, r: d / 2, t: 3, m: 3, age: 0, tick: 0, k, seed: rand(99) }); return; } after(D ? D.t + 0.02 : 0.05, () => { const d = hypot(P.x - at.x, P.y - at.y); if (d > 40) zones.push({ type: 'drizzle', x: (P.x + at.x) / 2, y: (P.y + at.y) / 2, x1: at.x, y1: at.y, x2: P.x, y2: P.y, r: d / 2, t: 3, m: 3, age: 0, tick: 0, k, seed: rand(99) }); }); }
ZONE.drizzle = (z, dt) => { if ((z.tick -= dt) > 0) return; z.tick = 0.4; for (const e of foes.slice()) if (awake(e) && segDist(e.x, e.y, z.x1, z.y1, z.x2, z.y2) < 22 + e.r) hitFoe(e, 12 * z.k, { proc: true, col: '#8fc4ee', ang: 0 }); };
function lordNames(fight) {
  if (has('corvane')) { if (!fight) { P.tollT = 0; P.tollD = 0; } else if (!P.tollT) { P.tollT = gameT + 10; P.tollD = 0; } else if (P.tollT <= gameT) { const e = foes.filter(q => awake(q) && !q.calm && dist(q, P) < 520).sort((a, b) => b.hp - a.hp)[0], d = P.tollD * nameToll(nameD('corvane')) * nameShare('corvane'); P.tollT = gameT + 10; P.tollD = 0; if (e && d > 0) { Snd.play('gong', 0.1); ringFx(e.x, e.y, 120, '#ff9ab0', 0.5, 8); hitFoe(e, d / P.st.dmg, { proc: true, col: '#ff9ab0' }); P.tollD = 0; } } }
  if (has('merrow') && fight && offCd('winter', 5)) { ringFx(P.x, P.y, 235, '#d3f0fa', 0.6, 7); Snd.play('shatter', 0.3); for (const e of near(P.x, P.y, 235)) { e.chill = Math.max(e.chill || 0, 2.2); hitFoe(e, 18 * nameK('merrow'), { proc: true, col: '#d3f0fa', ang: angTo(P, e) }); } }
}
const nameReach = e => has('isham') && dist(e, P) > 250 ? 1 + nameFar(nameD('isham')) * nameShare('isham') : 1;

function tickLordUltras(dt) {
  if (ul('saddle')) tickGallop(dt); else P.gal = 0; tickDebts(); if (run) tickShade(dt);
}
