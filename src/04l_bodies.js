/* =====================================================================
   4l. BODIES: how big everyone is, where they may stand, and what happens when something puts them in a wall
   Everyone is a circle on the floor, r wide, centred on their feet. Walls, crowds and attacks all read it from here,
   and the drawing is made to the same sizes, so what looks like a hit is one.
   ===================================================================== */
const FEET = 22;                                    // no foe is wider than this to a wall, or the big ones would stick in doorways
const feet = e => Math.min(e.r, FEET);
/** How far past its drawn edge an area reaches the hero. Barely: the middle of the body has to be inside. A perfect dodge counts from further out. */
const edge = () => P.st.r * 0.4, edgeNear = () => P.st.r * 0.8;
/** The hero's body to a shot or a charging foe: a little smaller than it looks. A perfect dodge gets the whole of it. */
const torso = () => P.st.r * 0.75, torsoNear = () => P.st.r;
/** Has this warned area caught the hero? Dashing out of it at the last moment is noticed on the way. */
function meets(t, src) { dodgedAt(q => inTele(t, q.x, q.y, edgeNear()), src); return inTele(t, P.x, P.y, edge()); }
/** A charge or a lunge that runs into the hero. It strikes once, however long the two of them touch. rest() readies the next. */
function runsInto(e, dmg) { if (e.ran || dist(e, P) >= e.r + torso()) return false; return e.ran = hurt(dmg, e); }
/** Did something that moved from (s.ox, s.oy) this step pass within reach of a point? However fast it was, it cannot skip over anybody. */
const passed = (s, x, y, reach) => segDist(x, y, s.ox, s.oy, s.x, s.y) < reach;

/* ---------- Ground: every tile that can be walked to, doors open or shut ---------- */
function groundOf(lv) {
  if (lv.ground) return lv.ground; const f = lv.ground = new Uint8Array(MW * MH), s = lv.start, q = [s.cy * MW + s.cx]; f[q[0]] = 1;
  for (let i = 0; i < q.length; i++) for (const d of [1, -1, MW, -MW]) { const n = q[i] + d; if (n >= 0 && n < f.length && !f[n] && lv.tile[n]) { f[n] = 1; q.push(n); } }
  return f;
}
const tileNo = (x, y) => Math.floor(y / T) * MW + Math.floor(x / T);
/** Inside a wall, outside the map, or in a pocket nobody can walk to. */
const wedged = (x, y) => !(x > 0 && y > 0 && x < MW * T && y < MH * T) || solidAt(x, y) || !groundOf(L)[tileNo(x, y)];
/** The nearest dry floor to a point. in: only inside this room. */
function nearestFloor(x, y, room, m = 14) {
  const g = groundOf(L), tx = clamp(Math.floor(x / T) || 0, 0, MW - 1), ty = clamp(Math.floor(y / T) || 0, 0, MH - 1); let b = null, bd = Infinity;
  for (let k = 0; k < MW && (k - 1) * T < bd; k++) for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== k) continue; const a = tx + i, c = ty + j; if (a < 0 || c < 0 || a >= MW || c >= MH) continue;
    const n = c * MW + a; if (L.tile[n] !== 1 || L.bar[n] || !g[n] || (room && (a < room.x0 || a > room.x1 || c < room.y0 || c > room.y1))) continue;
    const X = clamp(x, a * T + m, a * T + T - m), Y = clamp(y, c * T + m, c * T + T - m), d = hypot(X - x, Y - y); if (d < bd) { bd = d; b = { x: X, y: Y }; }
  }
  return b || { x: L.start.px, y: L.start.py };
}
/** Can one walk from a to b with the doors as they are now? */
function sameSide(a, b) {
  const to = tileNo(b.x, b.y), seen = new Uint8Array(MW * MH), q = [tileNo(a.x, a.y)]; seen[q[0]] = 1;
  for (let i = 0; i < q.length; i++) { if (q[i] === to) return true; for (const d of [1, -1, MW, -MW]) { const n = q[i] + d; if (n >= 0 && n < seen.length && !seen[n] && L.tile[n] && !L.bar[n]) { seen[n] = 1; q.push(n); } } }
  return false;
}
/**
 * After anything has moved somebody: if they ended up where nobody can stand, bring them back along the way they came,
 * to the first floor there is. Returns true when it had to.
 */
function settle(o, r) {
  if (!wedged(o.x, o.y)) { o.okx = o.x; o.oky = o.y; o.okL = L; return false; }
  if (o.okL === L) {
    const n = Math.ceil(hypot(o.x - o.okx, o.y - o.oky) / 8) || 1;
    for (let i = 1; i <= n; i++) { const q = { x: lerp(o.x, o.okx, i / n), y: lerp(o.y, o.oky, i / n) }; if (wedged(q.x, q.y)) continue; collideTiles(q, r); if (!wedged(q.x, q.y)) { o.x = o.okx = q.x; o.y = o.oky = q.y; return true; } }
  }
  const q = nearestFloor(isFinite(o.x) ? o.x : 0, isFinite(o.y) ? o.y : 0, null, Math.min(r, 20)); o.x = o.okx = q.x; o.y = o.oky = q.y; o.okL = L; return true;
}
/** A dash that goes through walls (dash.phase) has ended. It may not end in one, nor behind a door that is still shut. */
function landPhase(D) { settle(P, P.st.r); if (!sameSide(D.from, P)) { P.x = P.okx = D.from.x; P.y = P.oky = D.from.y; } }

/* ---------- Crowds ---------- */
/** Keep a foe from standing in anyone else. Only it moves, never the hero, so no crowd can push anybody through a door. */
function makeRoom(e) {
  const still = e.boss || e.type === 'pod';
  if (!still) for (const o of foes) {
    if (o === e || o.dead || o.spawn > 0) continue; let dx = e.x - o.x, dy = e.y - o.y; const m = (e.r + o.r) * 0.92; if (dx > m || dx < -m || dy > m || dy < -m) continue; let l = hypot(dx, dy); if (l >= m) continue;
    if (l < 0.1) { const a = e.seed * 7 + o.seed; dx = Math.cos(a); dy = Math.sin(a); l = 1; }   // on the very same spot: each picks a side
    const s = (m - l) * 0.35; e.x += dx / l * s; e.y += dy / l * s;
  }
  if (!still && !P.dead && !P.dash && !P.zip && !/^(lunge|rush|ride|slide)$/.test(e.st) && !e.slide) { const dx = e.x - P.x, dy = e.y - P.y, l = hypot(dx, dy), m = (e.r + P.st.r) * 0.7; if (l < m) { const a = l < 0.1 ? e.seed : Math.atan2(dy, dx), s = (m - l) * 0.35; e.x += Math.cos(a) * s; e.y += Math.sin(a) * s; } }
}

/* ---------- Things that lie about ---------- */
/** What has landed must lie where it can be picked up. */
function layDown(i) { if (wedged(i.x, i.y) || tileAt(i.x, i.y) === 2) Object.assign(i, nearestFloor(i.x, i.y, L.locked && inRoom(L.locked, P.x, P.y) ? L.locked : null)); }
/** Orbs roll to a stop at a wall. */
function rollOrb(o, dt) {
  if (wedged(o.x, o.y)) Object.assign(o, nearestFloor(o.x, o.y), { vx: 0, vy: 0 });
  const x = o.x + o.vx * dt, y = o.y + o.vy * dt; if (wedged(x, y)) o.vx = o.vy = 0; else { o.x = x; o.y = y; }
}
