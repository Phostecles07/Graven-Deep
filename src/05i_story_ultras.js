/* =====================================================================
   5i. ULTRA UNIQUES OF THE STORY KEEPERS: the rules of the last eight
   Their words and the keepers that hold them are in 02j. Only one Ultra is worn at a time, so none of these can meet.
   ===================================================================== */
const GATE = { t: 4, max: 3, half: 64 }, ORDER = { every: 3, share: 0.5 }, LOAD = { chips: [1, 2, 3, 8], make: 40 }, GRAVE = { t: 8, foes: 8, cost: 0.2, max: 4, up: 0.5 };
const LAMPLIT = { r: 0.58, low: 0.45, every: 0.4, off: 110 }, DOOR = { walk: 0.35, half: 1.15, win: 0.2, least: 0.18, rest: 0.25 };
/** Where something about this map is remembered: on the open way, or on the run anywhere else. */
const mapNote = () => onWay() || run;

/* ---------- Gate Without a Wall ---------- */
/** After a dash with it. inv: how long the hero was safe before, which is all that is left of it. */
function gateLeft(inv) {
  if (!ul('gate')) return; P.inv = inv; const a = P.dash ? Math.atan2(P.dash.vy, P.dash.vx) : dashDir(), { x, y } = P.castAt; if (P.dash) P.dash.bare = 1;
  const end = q => { const d = rayDist(x, y, q, GATE.half); return [x + Math.cos(q) * d, y + Math.sin(q) * d]; }, [x1, y1] = end(a - Math.PI / 2), [x2, y2] = end(a + Math.PI / 2);
  plantZone({ type: 'realgate', x, y, r: GATE.half, a, x1, y1, x2, y2, t: GATE.t, m: GATE.t, side: new Map() }, GATE.max); Snd.play('clank', 0.1); burst(x, y, '#cfc8b8', 14, 160, 3, 0.4);
}
/** Nothing changes sides while the gate stands. Each foe and shot keeps to the side it was first seen on. */
ZONE.realgate = z => {
  const c = Math.cos(z.a), s = Math.sin(z.a), off = o => (o.x - z.x) * c + (o.y - z.y) * s, by = (o, r) => Math.abs((o.y - z.y) * c - (o.x - z.x) * s) < GATE.half + r, sideOf = (o, d) => { let k = z.side.get(o); if (!k) z.side.set(o, k = d < 0 ? -1 : 1); return k; };
  for (const e of foes) { if (!awake(e)) continue; const d = off(e), k = sideOf(e, d); if (!by(e, e.r * 0.5)) { z.side.set(e, d < 0 ? -1 : 1); continue; } const gap = e.r + 7 - d * k; if (gap > 0) { moveBody(e, c * k * gap, s * k * gap, Math.min(e.r, 22)); e.kx = e.ky = 0; } }
  for (const q of shots) { if (q.mine || q.dead) continue; const d = off(q), k = sideOf(q, d); if (!by(q, 0)) { z.side.set(q, d < 0 ? -1 : 1); continue; } if (d * k < 8 + q.r) { q.dead = true; burst(q.x, q.y, '#cfc8b8', 6, 130, 2.5, 0.3); Snd.play('clank', 0.05); } }
};

/* ---------- Standing Order ---------- */
/** The slot that goes next: the one asked for or the first after it that is ready. 0 when none is. */
function orderNext() { const l = wornSlots(), at = Math.max(0, l.indexOf(P.ord)); for (let i = 0; i < l.length; i++) { const s = l[(at + i) % l.length]; if (!(P.cd[s] > 0) && !cutOff(s)) return s; } return 0; }
function orderPick(i) { if (P.kit[i] && P.ord !== i) { P.ord = i; Snd.play('scratch', 0.2); num(P.x, P.y - 12, ABIL[P.kit[i]].n, '#d8cbb0', 14); } return false; }
/** One more basic attack. Every third one signs an order. */
function orderCount() {
  if (!ul('order') || (P.ordN = (P.ordN || 0) + 1) < ORDER.every) return;
  for (let n = wornSlots().length; n > 0; n--) { const i = orderNext(); if (!i) return; const l = wornSlots(), after1 = l[(l.indexOf(i) + 1) % l.length], ok = orderCast(i); P.ord = after1; if (ok) { P.ordN = 0; return; } }
}
function orderCast(i) {
  const id = P.kit[i], cd = P.cd.slice(), cdm = P.cdm.slice(), res = P.res, k = P.k, ab = srcAb; P.k = 1; P.res = Math.max(res, resMax() / 2); P.castAt = { x: P.x, y: P.y }; P.castN[i]++; P.castT0[i] = gameT; srcAb = i; const aim = P.aim, ok = CAST[id](ABIL[id]) !== false, own = P.cd[i];
  if (ok) { fuseCast(id, i, aim); srcAb = i; castSeen(id, i); if (P.oath) { oathCast(id, i, aim); srcAb = i; } jewelCast(id, i, aim); num(P.x, P.y - 18, ABIL[id].n, '#d8cbb0', 14); }
  P.cd = cd; P.cdm = cdm; if (ok) P.cd[i] = P.cdm[i] = own * ORDER.share; P.res = Math.max(res, Math.min(P.res, res + resMax() * 0.2)); P.k = k; srcAb = ab; return ok;
}

/* ---------- Brannoc's Last Load ---------- */
function loadPays(it, x, y) { orbs.push({ kind: 'mat', id: 'chip', n: LOAD.chips[it.rar], x, y, vx: rand(-110, 110), vy: rand(-110, 110), t: 120, v: 1 }); scatter(x, y, salvageValue(it)); Snd.play('crate', 0.1); }
function takeChips(n) {
  addMat('chip', n); num(P.x, P.y - 14, `${n} ${MATS.chip.n}${n > 1 ? 's' : ''}`, MATS.chip.col, 13); Snd.play('drop', 0.1);
  while (mat('chip') >= LOAD.make) { addMat('chip', -LOAD.make); addMat('chisel', 1); toast('Forty shards make a Name Chisel', MATS.chisel.col, 3); Snd.play('clank'); }
}

/* ---------- The Second Stone ---------- */
const graves = () => run ? mapNote().graves || 0 : 0;
/** The hero should have died. Returns false when they do. */
function graveOpens(src) {
  if (P.grave || graves() >= GRAVE.max) return false; mapNote().graves = graves() + 1; P.grave = { t: GRAVE.t, n: 0, src }; P.hp = 1; P.dash = P.zip = null; computeStats();
  Snd.play('seal'); Snd.play('stasis'); shake(14); stop(0.12); flash(P.x, P.y, 420, '#b9d0e8', 0.5); ringFx(P.x, P.y, 260, '#b9d0e8', 0.7, 9); burst(P.x, P.y, '#b9d0e8', 50, 320, 4, 0.9); toast('Buried. Slay an elite or 8 foes', '#b9d0e8', 3); return true;
}
function graveKill(e) { const q = P.grave; if (!q || e.minion || (++q.n < GRAVE.foes && !e.elite && !e.boss && !e.past)) return; graveShut(); }
function graveShut() { P.grave = null; P.hp = P.st.maxHp * GRAVE.up; P.inv = 1.5; Snd.play('mythic'); shake(8); flash(P.x, P.y, 360, '#ffe9c0', 0.5); ringFx(P.x, P.y, 200, '#ffe9c0', 0.6, 8); toast(graves() < GRAVE.max ? 'You climb back out' : 'You climb back out, for the last time', '#ffe9c0', 3); }

/* ---------- Someone Else's Lamp ---------- */
const lampLight = () => ul('lamp') ? LAMPLIT.low + (1 - LAMPLIT.low) * clamp(P.hp / P.st.maxHp, 0, 1) : 1;
const lampReach = () => lightReach() * LAMPLIT.r;
/** Skills that carry the hero along have to start from the hero. */
const CARRIES = new Set(['rewind', 'wick', 'strike', 'anchor']);
/** Where a worn skill starts: a little short of the point aimed at, inside the light and in sight. Null when that is where the hero stands anyway. */
function lampSpot() { const d = Math.min(hypot(P.ax - P.x, P.ay - P.y), lampReach(), rayDist(P.x, P.y, P.aim, 700) - 20), k = d - LAMPLIT.off; return k < 40 ? null : { x: P.x + Math.cos(P.aim) * k, y: P.y + Math.sin(P.aim) * k, aim: P.aim, far: LAMPLIT.off }; }
const lampAims = (i, id) => ul('lamp') && isWorn(i) && !CARRIES.has(id) && !!lampSpot();
function lampCast(id, A) { const at = lampSpot(), k = P.k; let r; atSpot(at, () => { P.k = k; r = CAST[id](A); }); ringFx(at.x, at.y, 40, '#5fe8b0', 0.25, 4); return r; }

/* ---------- The Open List ---------- */
const LISTED = '#e8c87a';
/** Give every elite and guardian in this place a number: rooms in the order one comes to them, guardians last. */
function writeList() {
  L.listed = 1; const at = new Map([[L.start, 0]]), q = [L.start]; for (const r of q) for (const n of r.links) if (!at.has(n)) { at.set(n, q.length); q.push(n); }
  foes.filter(e => !e.dead && !e.minion && !e.bare && (e.elite || e.boss)).sort((a, b) => !!a.boss - !!b.boss || (at.get(a.room) || 0) - (at.get(b.room) || 0)).forEach((e, i) => { e.no = i + 1; });
}
const listNow = () => { const m = mapNote(); return m.list || (m.list = { n: 0, off: 0 }); };
const listNext = () => foes.reduce((b, e) => e.no && !e.dead && (!b || e.no < b.no) ? e : b, null);
const listShut = () => ul('list') && !!listNow().off;
function listKill(e) {
  if (!ul('list') || !e.no || e.minion) return; const l = listNow(); if (l.off) return; const low = listNext();
  if (low && low.no < e.no) { l.off = 1; Snd.play('deny'); toast(`Out of order: ${low.no} was next`, '#ff8a9a', 3.4); return; }
  dropItem(e.x, e.y + 14, Math.min(3, ++l.n)); num(e.x, e.y - 34, `No. ${e.no}`, LISTED, 20); Snd.play('scratch');
}

/* ---------- No One Passes ---------- */
const doorFaces = o => Math.abs(angDiff(P.aim, angTo(P, o))) < DOOR.half;
/** Does the brace stop this blow? Only what comes from somewhere, and from in front. */
function doorStops(src, o) { if (o.dot || o.env || !src || src.x === undefined || !doorFaces(src)) return false; doorHit(src, src); return true; }
function doorHit(src, from) {
  const a = angTo(P, from), x = P.x + Math.cos(a) * 26, y = P.y + Math.sin(a) * 26; Snd.play('clank', 0.08); spray(x, y, a, 0.7, '#ffe9b0', 6, 260, 3); P.door.hit = 0.15;
  if (P.door.t < DOOR.win && !P.door.met) { P.door.met = 1; P.left = { x: P.x, y: P.y, t: gameT }; perfectDodge(src || null); P.left = null; }
}
function tickDoor(dt) {
  if (P.door && (P.door.hit > 0)) P.door.hit -= dt; const hold = ul('pass') && Input.down.Space && !dazed() && !P.zip && !P.grave;
  if (P.door) { P.door.t += dt; if (!ul('pass') || (!hold && P.door.t > DOOR.least)) { P.door = null; P.doorAt = gameT + DOOR.rest; } } else if (hold && !(P.doorAt > gameT)) { P.door = { t: 0 }; Snd.play('ward', 0.2); }
}

/* ---------- Every step ---------- */
function tickStoryUltras(dt) {
  tickDoor(dt); if (P.grave) { P.hp = 1; if ((P.grave.t -= dt) <= 0) { const s = P.grave.src; P.grave = null; playerDies(s); return; } }
  if (ul('list') && !inHub() && !L.listed && !P.dead) writeList();
  if (ul('lamp') && !P.dead && (P.litT = (P.litT || 0) - dt) <= 0) { P.litT = LAMPLIT.every; for (const e of near(P.x, P.y, lampReach())) if (!e.wait && canSee(P, e)) e.burn = Math.max(e.burn, LAMPLIT.every * 1.6); }
}
