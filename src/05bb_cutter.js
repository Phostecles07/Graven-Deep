/* =====================================================================
   5bb. THREAD-CUTTER: Pins, Threads and the skills that use them
   A foe holds Pins: e.pins, until e.pinT. A Thread is { a, b } in P.ties, and P.tethers is how many there are.
   Whoever is joined, by however many Threads, shares three things:
     poise   what a hit on a weak foe would take from poise goes to every elite and keeper on its Threads
     death   a weak foe that dies passes part of its health on to them as harm
     status  slows, burning and toxin spread along each Thread
   With nobody else to tie a foe to, Stitch and Baste tie it to a nail in the floor: { peg: 1, x, y }, which stands in for the other foe.
   Skills call pin(). Basic attacks and dashes plant Pins in cutHit, for this class and for its Class-Twisted Jewel.
   Words are in 02d, 02f, 02g and 02k. Drawing is in 08y.
   ===================================================================== */
const CUT = { col: '#ff7fa8', pale: '#ffd3e0', pins: 3, stay: 8, ties: 5, near: 300, snap: 390, poise: 0.6, death: 0.45, deathMax: 60, fall: 6, ends: 8, shred: 0.03 };
/** Elites, keepers and Remnants: whoever is worth sending harm to. */
const isBig = e => !!(e.elite || firm(e));
const pinned = e => e.pins > 0 && awake(e);
const pinMax = () => CUT.pins + Save.up('cutter3');
const tieMax = () => (CUT.ties + 2 * Save.up('cutter1') + (mine('bobbin').length ? 2 : 0)) * (oa('tailor') ? 2 : 1);
const tieReach = () => CUT.near * (Save.up('cutter2') ? 1.4 : 1), snapAt = () => oa('tailor') ? 1e9 : CUT.snap * (Save.up('cutter2') ? 1.4 : 1);
const setTies = l => { P.ties = l; P.tethers = l.length; };
const onTie = (t, e) => t.a === e || t.b === e, isTied = e => P.ties.some(t => onTie(t, e));

/** Join two foes. The oldest Thread gives way when there are too many. True if it is a new one. */
function tie(a, b) {
  if (a === b || (a.peg && b.peg) || !awake(a) || !awake(b) || dist(a, b) > snapAt() || P.ties.some(t => onTie(t, a) && onTie(t, b))) return false;
  setTies([...P.ties, { a, b, at: gameT }].slice(-tieMax())); gainRes(P.cls === 'cutter' ? 0.03 : 0.008); Snd.play('thread', 0.12); bolt(a.x, a.y - 12, b.x, b.y - 12, CUT.pale); return true;
}
/** Plant Pins. A foe that was pinned already is tied to the last one struck; chain ties it at once. */
function pin(e, n = 1, chain) {
  if (!awake(e)) return; const was = e.pins > 0, q = P.lastPin; e.pins = Math.min(pinMax(), (e.pins || 0) + n); e.pinT = gameT + CUT.stay;
  if ((was || chain) && q && q !== e && pinned(q) && dist(q, e) < tieReach()) tie(q, e); P.lastPin = e;
}
/** Tie a lone foe to a nail in the floor. */
function nail(e, x, y) { if (e.dead || solidAt(x, y)) return; if (tie(e, { peg: 1, x, y, r: 4, pins: 1, pinT: gameT + 11 })) { Snd.play('clank', 0.1); burst(x, y, CUT.pale, 6, 120); } }
/** Everyone joined to a foe, near or far along the Threads. */
function web(e) { if (!P.ties.length) return []; const seen = new Set([e]), l = [e]; for (const q of l) for (const t of P.ties) if (onTie(t, q)) { const o = t.a === q ? t.b : t.a; if (!seen.has(o)) { seen.add(o); l.push(o); } } return l.slice(1).filter(q => !q.peg && awake(q)); }

/* ---------- What a Thread carries ---------- */
/** After a real hit by the hero. */
function cutHit(e) { if ((P.cls === 'cutter' && (srcAb === 0 || srcAb === 4)) || (P.ct === 'cutter' && srcAb === 0)) pin(e); }
/** A weak foe has no poise of its own, so the blow wears down whoever it is tied to. Each cast counts once against each of them. */
function tiePoise(e, n) {
  if (isBig(e)) return; for (const q of web(e)) if (q.poiseMax) { const at = q.tieAt || (q.tieAt = [0, 0, 0, 0]); if (at[srcAb] > gameT) continue; at[srcAb] = gameT + (srcAb ? POISE_GAP.skill : POISE_GAP.basic); takePoise(q, n * CUT.poise * (oa('tailor.bias') ? 1.5 : 1)); }
}
/** The same for a hold: t seconds of it. */
function tieHold(e, t) { if (P.ties.length && !isBig(e)) for (const q of web(e)) if (q.poiseMax && !(q.tieHeld > gameT)) { q.tieHeld = gameT + t + 2; takePoise(q, t * POISE_HIT.stun * CUT.poise * bindPoise() * basePoise()); } }
/** Someone on a Thread has died. */
function tieKill(e) {
  if (e.shred > 0 && oa('fray.unpick')) { const q = web(e)[0] || nearFoe(e.x, e.y, 320, [e]); if (q) { fray(q, Math.ceil(e.shred / 2)); bolt(e.x, e.y - 10, q.x, q.y - 10, CUT.col); } }
  if (!isTied(e)) return; const all = web(e), next = P.ties.filter(t => onTie(t, e)).map(t => t.a === e ? t.b : t.a); setTies(P.ties.filter(t => !onTie(t, e))); const x = e.x, y = e.y;
  if (!isBig(e)) {
    const k = oa('tailor.bias') ? 1.5 : 1, harm = Math.min(e.max * CUT.death / P.st.dmg, CUT.deathMax) * k;
    for (const q of all) if (isBig(q) && !q.dead) { bolt(x, y - 10, q.x, q.y - 14, CUT.col); hitFoe(q, harm, { proc: true, col: CUT.col }); takePoise(q, (CUT.fall + (oa('tailor') ? 8 : 0)) * k); }
    if (oa('tailor')) { const wide = oa('tailor.whole'); after(0.05, () => pop(x, y, (wide ? 135 : 92) * AR(), 14, CUT.col, { kb: 120, fn: q => { if (wide) pin(q, 1, true); } })); }
  }
  for (let i = 1; i < next.length; i++) if (tie(next[i - 1], next[i])) burst(x, y - 8, CUT.pale, 6, 140);   // the Thread draws tight between its neighbours
}
/** Oath of the Fray: armour that does not come back. */
const shredMax = () => oa('fray.raw') ? 15 : 10;
function fray(e, n) { e.shred = Math.min(shredMax(), (e.shred || 0) + n); }
const endsNeeded = () => CUT.ends - (oa('fray.pull') ? 1 : 0);

/* ---------- Once per step ---------- */
/** Do two lines cross? */
function crosses(ax, ay, bx, by, cx, cy, dx, dy) { const s = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px)); return s(ax, ay, bx, by, cx, cy) !== s(ax, ay, bx, by, dx, dy) && s(cx, cy, dx, dy, ax, ay) !== s(cx, cy, dx, dy, bx, by); }
function tickTies(dt) {
  if (P.cls === 'cutter') P.res = Math.min(100, P.res + (6 + Math.min(8, P.tethers)) * P.st.res * dt);
  for (const e of foes) if (e.pins > 0 && e.pinT < gameT) e.pins = 0; if (P.lastPin && !pinned(P.lastPin)) P.lastPin = null;
  if (P.ties.length) {
    const far = snapAt(), left = P.ties.filter(({ a, b }) => { if (!pinned(a) || !pinned(b) || a.pinT < gameT || b.pinT < gameT) return false; if (dist(a, b) < far) return true; const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; num(x, y, 'snapped', CUT.pale, 12); burst(x, y, CUT.pale, 8, 160); return false; });
    if (left.length !== P.ties.length) setTies(left);
    if ((P.tieT = (P.tieT || 0) - dt) <= 0) { P.tieT = 0.3; for (const { a, b } of P.ties) if (!a.peg && !b.peg) for (const [p, q] of [[a, b], [b, a]]) { for (const s of ['chill', 'burn']) if (p[s] > q[s]) q[s] = Math.min(3, p[s]); if (p.poison / 2 > q.poison) { q.poison = Math.floor(p.poison / 2); q.poisonT = p.poisonT; } } }
  }
  const D = P.dash, x = P.x, y = P.y;
  if (D && oa('seam') && P.wire && P.ties.length) {
    const cut = D.cutTies || (D.cutTies = new Set());
    for (const t of P.ties.slice()) if (!cut.has(t) && crosses(P.wire.x, P.wire.y, x, y, t.a.x, t.a.y, t.b.x, t.b.y)) {
      cut.add(t); Snd.play('snip', 0.05); Snd.play('lance', 0.1); shake(4); beams.push({ fx: true, x: t.a.x, y: t.a.y, x2: t.b.x, y2: t.b.y, w: 10, col: '#ffffff', t: 0.25, m: 0.25 }); const was = srcAb, { a, b } = t; srcAb = 4;
      if (oa('seam.razor')) { lineHit(a.x, a.y, b.x, b.y, 26, 24, { col: CUT.pale }); if (P.cd[4] > 0) P.cd[4] = Math.max(0.15, P.cd[4] - 0.5); } else for (const e of [a, b]) if (!e.peg && !e.dead) hitFoe(e, 24, { col: CUT.pale }); srcAb = was; if (oa('seam.out')) P.inOut = gameT + 3;
    }
  }
  P.wire = { x, y };
}

/* ---------- Skills ---------- */
/** Draw every loose end in toward the nearest elite or keeper, or toward the toughest pinned foe. */
function drawTight() {
  const l = foes.filter(e => pinned(e) && dist(e, P) < 600), by = (a, b) => dist(a, P) - dist(b, P), to = foes.filter(e => awake(e) && isBig(e) && !e.calm && dist(e, P) < 600).sort(by)[0] || l.slice().sort((a, b) => b.hp - a.hp)[0]; if (!to || !l.length) return; if (l.length === 1 && l[0] === to) return nail(to, P.x, P.y);
  if (!pinned(to)) pin(to); const hard = tw('baste.yank'); Snd.play('thread'); let i = 0;
  for (const e of l) if (e !== to) { tie(e, to); if (!e.boss && !e.heavy) { const a = angTo(to, e), r = (hard ? 34 : 70) + to.r; if (dist(e, to) > r) e.pull = { t: 0.3, x: to.x + Math.cos(a) * r, y: to.y + Math.sin(a) * r }; } if (hard && i++ < 8) after(0.28, () => { if (!e.dead) hitFoe(e, 12, { col: CUT.col }); }); }
}
Object.assign(CAST, {
  snips(A) {
    const k = P.k, r = 128 * AR(), s = P.snipN = (P.snipN || 0) + 1, aim = P.aim; P.swing = { t: 0.16, m: 0.16, dir: s % 2 ? 1 : -1, r, half: 0.85, aim, third: false }; Snd.play('snip', 0.06); P.vx += Math.cos(aim) * 110; P.vy += Math.sin(aim) * 110;
    after(0.04, () => { if (P.dead) return; if (cone(r, 0.85, 13 * k, { kb: 50, col: CUT.pale }).length) stop(0.02); }); setCd(srcAb, A.cd);
  },
  slipstitch(A) {
    const done = new Set(), ab = srcAb, from = { x: P.x, y: P.y };
    dashAt(dashDir(), 0.16, 1180, 0.28, { cut: () => { const keep = srcAb; srcAb = ab; for (const e of foes.slice()) if (awake(e) && !done.has(e) && segDist(e.x, e.y, from.x, from.y, P.x, P.y) < 40 + e.r) { done.add(e); hitFoe(e, 6, { col: CUT.pale }); } from.x = P.x; from.y = P.y; srcAb = keep; } }); setCd(srcAb, A.cd);
  },
  stitch(A) {
    const a = P.aim, ab = srcAb, k = P.k * (tw('stitch.long') ? 0.8 : 1), t = tw('stitch.long') ? 0.28 : 0.18, d = rayDist(P.x, P.y, a, 1600 * t), x = P.x, y = P.y, x2 = x + Math.cos(a) * d, y2 = y + Math.sin(a) * d, done = [], at = { x, y }; let ties = 0;
    const lamps = cb('candlewick') ? mine('lamp').filter(z => segDist(z.x, z.y, x, y, x2, y2) < 75) : []; if (lamps.length) { shout('candlewick'); Snd.play('light'); for (const z of lamps) z.rung = 0.35; }
    Snd.play('lance', 0.05); Snd.play('thread');
    dashAt(a, t, 1600, t + 0.14, {
      cut: () => {
        const keep = srcAb; srcAb = ab;
        for (const e of foes.slice()) if (awake(e) && !done.includes(e) && segDist(e.x, e.y, at.x, at.y, P.x, P.y) < 42 + e.r) {
          if (!done.length && !(P.lastPin && dist(P.lastPin, e) < tieReach())) P.lastPin = null; const n = P.ties.length, first = P.ties[0]; done.push(e); pin(e, 2, true); if (P.ties.length > n || P.ties[0] !== first) ties++;
          if (tw('stitch.cold')) chillFor(e, 3); if (lamps.length) e.burn = Math.max(e.burn, 4); if (cb('intime') && e.inStasis) { shout('intime'); freezeFoe(e, 1.2); } hitFoe(e, 30 * k, { col: CUT.pale, ang: a });
        } at.x = P.x; at.y = P.y; srcAb = keep;
      },
      end: () => { const e = done[done.length - 1]; if (done.length === 1 && !ties) nail(e, x, y); if (e && !e.dead && tw('stitch.knot')) { stunFoe(e, 1.1); ringFx(e.x, e.y, 44, CUT.pale, 0.3, 5); } if (ties >= 3 && tw('stitch.never') && offCd('never', 6)) { P.cd[ab] = 0; num(P.x, P.y - 20, 'again', CUT.pale, 15); } }
    });
    if (tw('stitch.back')) after(t + 0.28, () => { beams.push({ fx: true, x: x2, y: y2, x2: x, y2: y, w: 8, col: '#ffffff', t: 0.25, m: 0.25 }); Snd.play('snip'); lineHit(x2, y2, x, y, 40, 9 * k, { col: CUT.pale, fn: e => pin(e, 1, true) }); });
    beams.push({ fx: true, x, y, x2, y2, w: 9, col: CUT.col, t: 0.35, m: 0.35 }); setCd(srcAb, A.cd);
  },
  baste(A) {
    const few = tw('baste.few'), round = tw('baste.round'), n = few ? 3 : round ? 14 : 7, dmg = (few ? 20 : round ? 8 : 10) * P.k, gap = round ? TAU / n : few ? 0.2 : 0.13; Snd.play('snip'); Snd.play('bolt', 0.1);
    const on = e => { chillFor(e, 2.5); pin(e, 1, true); if (tw('baste.hot')) e.burn = Math.max(e.burn, 3); if (tw('baste.blood') && offCd('blood', 0.1)) heal(P.st.maxHp * 0.008, true); if (cb('thistle')) { shout('thistle'); poison(e, 3); } };
    for (let i = 0; i < n; i++) volley(P.x, P.y - 6, P.aim + (i - (n - 1) / 2) * gap, a => ({ vx: Math.cos(a) * 860, vy: Math.sin(a) * 860, dmg, col: CUT.pale, kind: 'needle', pierce: few ? 99 : 0, r: few ? 10 : 7, life: 0.52, kb: 30, on }));
    after(0.45, () => { if (!P.dead) drawTight(); }); setCd(srcAb, A.cd);
  },
  unravel(A) {
    const got = foes.filter(e => pinned(e) && dist(e, P) < 640); if (!got.length) { num(P.x, P.y, 'nothing pinned', CUT.pale, 13); return false; }
    const ties = P.ties.slice(), n = Math.min(12, ties.length), keep = tw('unravel.keep'), k = P.k * (1 + 0.15 * n) * (keep ? 0.67 : 1), line = Math.min(0.32, 0.1 + 0.02 * n) * (tw('unravel.wide') ? 1.35 : 1), mates = new Map(got.map(e => [e, ties.filter(t => onTie(t, e)).map(t => t.a === e ? t.b : t.a)]));
    Snd.play('thread'); Snd.play('snip'); Snd.play(n > 3 ? 'boom' : 'shatter', 0.05); shake(4 + n); if (n > 3) stop(0.06);
    for (const { a, b } of ties) beams.push({ fx: true, x: a.x, y: a.y, x2: b.x, y2: b.y, w: 12, col: CUT.pale, t: 0.3, m: 0.3 });
    if (oa('fray')) { for (const [e, l] of mates) if (l.length) fray(e, l.length); if (!(P.loose > gameT)) P.ends = Math.min(20, (P.ends || 0) + ties.length); }
    const draw = cb('drawstring') ? mine('hem') : []; if (draw.length) { shout('drawstring'); for (const z of draw) { z.t = 0.02; for (const e of near(z.x, z.y, z.r)) { if (!e.boss && !e.heavy) e.pull = { t: 0.24, x: z.x + rand(-18, 18), y: z.y + rand(-18, 18) }; hitFoe(e, 20, { col: CUT.pale, proc: true }); } } }
    if (tw('unravel.whip')) for (const { a, b } of ties) lineHit(a.x, a.y, b.x, b.y, 24, 6 * P.k, { col: CUT.pale, proc: true });
    if (!keep) setTies([]);
    for (const e of got) {
      if (e.dead) continue; const p = e.pins, q = mates.get(e)[0], big = isBig(e), low = 1 - clamp(e.hp / e.max, 0, 1); e.pins = keep ? Math.max(1, p - 1) : 0; stunFoe(e, 0.9); if (q && !e.boss && !e.heavy) { const a = angTo(e, q), v = Math.min(90, dist(e, q) / 2); e.pull = { t: 0.2, x: e.x + Math.cos(a) * v, y: e.y + Math.sin(a) * v }; }
      burst(e.x, e.y - 8, CUT.col, 6 + p * 3, 260, 3); hitFoe(e, (22 + 15 * p) * k * (big ? 1 + 0.5 * low : 1), { col: CUT.pale });
      if (!e.dead && !firm(e) && !(e.inv > 0) && e.hp < e.max * line * (big ? 0.5 : 1)) { num(e.x, e.y - 16, 'cut loose', '#ffffff', 16); e.hp = 0; killFoe(e); }
      if (e.dead && tw('unravel.last')) { const x = e.x, y = e.y; after(0.12, () => pop(x, y, 88 * AR(), 13, CUT.col, { fn: f => pin(f, 1, true) })); }
    }
    if (tw('unravel.spool') && n) { for (const i of wornSlots()) if (i !== srcAb) P.cd[i] = Math.max(0, P.cd[i] - 0.3 * n); num(P.x, P.y - 18, `${(0.3 * n).toFixed(1)}s back`, CUT.pale, 15); }
    if (cb('hands') && P.split > 0) after(0.5, () => { shout('hands'); Snd.play('snip'); for (const e of got) if (!e.dead) hitFoe(e, 14 * k, { col: '#b9a5ff', proc: true }); });
    if (cb('chord') && n > 1) { shout('chord'); const m = Math.min(4, n >> 1); asSkill('cresc', () => { for (let i = 0; i < m; i++) after(0.1 + i * 0.1, () => { const r = (95 + i * 26) * AR(); ringFx(P.x, P.y, r, '#ffe07a', 0.4, 8); Snd.play('gong', 0.04); blast(P.x, P.y, r, 15, { col: '#ffe07a', kb: 60 }); }); }); }
    gainRes(0.02 * n); setCd(srcAb, A.cd);
  },
  hem(A) {
    const s = spot(340), r = 132 * AR() * (tw('hem.wide') ? 1.4 : 1); zones.push({ type: 'hem', ab: srcAb, x: s.x, y: s.y, r, t: 6, m: 6, age: 0, tick: 0.5, sew: 1.5, k: P.k, seed: rand(99), in: new Set(near(s.x, s.y, r)) }); Snd.play('thread'); ringFx(s.x, s.y, r, CUT.pale, 0.4, 6);
    for (const e of near(s.x, s.y, r)) { pin(e, 1, true); hitFoe(e, 12 * P.k, { col: CUT.pale }); } setCd(srcAb, A.cd);
  },
  mend(A) {
    const l = [...new Set(P.ties.flatMap(t => [t.a, t.b]))].filter(e => !e.peg && awake(e)), n = Math.min(8, P.tethers), deep = tw('mend.deep'); Snd.play('heal'); Snd.play('thread'); if (!deep) heal(P.st.maxHp * (0.06 + 0.02 * n)); P.nward = Math.max(P.nward || 0, P.st.maxHp * (0.06 + 0.015 * n) * (deep ? 2 : 1)); P.sapT = gameT + 8; ringFx(P.x, P.y, 60, CUT.pale, 0.4, 6); burst(P.x, P.y - 10, CUT.pale, 18, 180, 3);
    for (const e of l) { bolt(e.x, e.y - 10, P.x, P.y - 14, CUT.col); hitFoe(e, (tw('mend.graft') ? 26 : 13) * P.k, { col: CUT.pale }); if (e.dead) continue; if (tw('mend.lace')) chillFor(e, 3); if (cb('signature')) { shout('signature'); write(e, 2); } }
    if (cb('motheaten') && n) { shout('motheaten'); const at = P.ties.slice(0, 6).map(t => ({ x: (t.a.x + t.b.x) / 2, y: (t.a.y + t.b.y) / 2 })); asSkill('moths', () => { for (const q of at) seeker(q.x, q.y, 15, { on: lit(2) }); }); }
    if (tw('mend.away')) { P.slow = 0; P.inv = Math.max(P.inv, 0.7); } if (tw('mend.full')) { gainRes(0.35 / P.st.res); for (const e of l) e.pinT = gameT + CUT.stay * 1.5; } setCd(srcAb, A.cd);
  },
  bobbin(A) {
    const s = spot(320), two = tw('bobbin.two'), set = (x, y, k) => plantZone({ type: 'bobbin', x, y, r: 16, reach: 270 * AR() * k, t: tw('bobbin.treadle') ? 4.7 : 7, k: P.k * k, tick: 0.15 }, two ? 2 : 1); Snd.play('clank'); Snd.play('thread'); shake(3);
    if (two) { const a = P.aim + 1.57; for (const q of [-1, 1]) { const x = s.x + Math.cos(a) * 70 * q, y = s.y + Math.sin(a) * 70 * q; set(solidAt(x, y) ? s.x : x, solidAt(x, y) ? s.y : y, 0.65); } } else set(s.x, s.y, 1); setCd(srcAb, A.cd);
  }
});

/* ---------- Things they leave behind. srcAb is already the slot that made them. ---------- */
ZONE.hem = (z, dt) => {
  if (tw('hem.walk')) { z.x = lerp(z.x, P.x, Math.min(1, dt * 5)); z.y = lerp(z.y, P.y, Math.min(1, dt * 5)); } if (tw('hem.selvage')) stopShots(s => Math.abs(hypot(s.x - z.x, s.y - z.y) - z.r) < 14 + s.r, false, CUT.pale);
  const inn = new Set(foes.filter(e => awake(e) && dist(e, z) < z.r)), hold = !tw('hem.wide');
  for (const e of [...inn, ...z.in]) if (!e.dead && inn.has(e) !== z.in.has(e) && !(e.hemT > gameT)) { e.hemT = gameT + 0.5; Snd.play('snip', 0.1); pin(e, 1, true); chillFor(e, 1.5); hitFoe(e, 12 * z.k, { col: CUT.pale }); }
  if (hold) for (const e of z.in) if (!e.dead && !inn.has(e) && !e.boss && !e.heavy && dist(e, z) < z.r + 60) { tug(e, z.x, z.y, dist(e, z) - z.r + 6); inn.add(e); } z.in = inn;
  if (tw('hem.take')) for (const e of inn) if (dist(e, z) > 40) tug(e, z.x, z.y, 60 * dt);
  if ((z.sew -= dt) <= 0) { z.sew = 1.5; for (const e of inn) { pin(e, 1, true); if (cb('sewn')) { shout('sewn'); write(e, 1); } } }
  if ((z.tick -= dt) <= 0) { z.tick = 0.5; for (const e of inn) { if (cb('hemfire')) { shout('hemfire'); e.burn = Math.max(e.burn, 1.5); } hitFoe(e, 6 * z.k * (cb('hemfire') ? 1.5 : 1), { dot: true, proc: true, col: CUT.pale }); } }
  if (z.t <= 0 && tw('hem.closed')) { ringFx(z.x, z.y, z.r, '#ffffff', 0.35, 8); Snd.play('snip'); for (const e of inn) if (!e.dead) hitFoe(e, 11 * (e.pins || 0) * z.k, { col: CUT.pale }); }
};
ZONE.bobbin = (z, dt) => {
  if (tw('bobbin.roll')) stalk(z, 460, 95, dt, 46); const all = near(z.x, z.y, z.reach); for (const e of all) if (pinned(e) && dist(e, z) > 60) tug(e, z.x, z.y, 46 * dt);
  if (tw('bobbin.dead')) for (const e of all) if (pinned(e)) e.vuln = Math.max(e.vuln, 0.12);
  if ((z.tick -= dt) <= 0) { z.tick = tw('bobbin.treadle') ? 0.35 : 0.7; const l = all.sort((a, b) => (a.pins || 0) - (b.pins || 0) || dist(a, z) - dist(b, z)).slice(0, 2); for (const e of l) { bolt(z.x, z.y - 18, e.x, e.y - 10, CUT.pale); pin(e, 1, true); hitFoe(e, 9 * z.k, { col: CUT.pale }); } if (l.length) { Snd.play('snip', 0.1); if (cb('rope') && bells().length) { shout('rope'); for (const b of bells()) ringBell(b, 8, 105); } } }
  if (z.t <= 0) { const big = tw('bobbin.sprung'); pop(z.x, z.y, 130 * AR() * (big ? 1.4 : 1), (big ? 42 : 26) * z.k, CUT.col, { proc: false, kb: 160 }); }
};
/** The Bobbined Clone a Perfect Dodge leaves under the Oath of the Seam. */
ZONE.sewn = (z, dt) => { if ((z.tick -= dt) > 0) return; z.tick = 0.6; const l = near(z.x, z.y, 440).filter(e => canSee(e, z)).sort((a, b) => dist(a, z) - dist(b, z)).slice(0, oa('seam.pair') ? 2 : 1); for (const e of l) { bolt(z.x, z.y - 16, e.x, e.y - 10, CUT.pale); pin(e, 1, true); hitFoe(e, 10, { col: CUT.pale, proc: true }); } if (l.length) Snd.play('snip', 0.1); };

/* ---------- Oaths: the moments they wait for ---------- */
ON.dodge.push(() => {
  if (!oa('seam')) return; const at = P.castAt || P, t = oa('seam.pair') ? 6 : 4; zones.push({ type: 'sewn', ab: -1, x: at.x, y: at.y, r: 16, t, m: t, age: 0, tick: 0.1 }); ghosts.push({ x: at.x, y: at.y, t, m: t, face: P.aim, col: CUT.col }); Snd.play('thread');
  if (oa('seam.button')) after(t, () => pop(at.x, at.y, 120 * AR(), 24, CUT.col, { kb: 160 }));
});
ON.stagger.push(e => { if (oa('tailor.twice')) for (const q of near(e.x, e.y, 240)) pin(q, 2, true); });
/** After a skill is used: enough Loose Ends open three seconds without cooldowns. */
function frayCast(id, i) {
  if (!oa('fray') || !isWorn(i) || id === 'unravel' || P.loose > gameT || (P.ends || 0) < endsNeeded()) return; P.ends = 0; P.loose = gameT + 3; for (const j of wornSlots()) P.cd[j] = j === i ? 0.3 : 0;
  Snd.play('overdrive'); ringFx(P.x, P.y, 120, CUT.pale, 0.5, 8); flash(P.x, P.y, 260, CUT.col, 0.3); toast('Loose Ends', CUT.pale, 1.6);
}
Object.assign(SOUNDS, { thread: (s, p) => { s.tone(1400 * p, 2100 * p, 0.09, 'triangle', 0.05); s.noise(0.08, 5200, 7600, 0.06, 'bandpass', 4); } });
