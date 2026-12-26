/* =====================================================================
   8f. ART for combos and carved names
   ===================================================================== */
Object.assign(ZCOL, { gate: '#d9cdb8', slag: '#ff8a4a', root: '#c8d06a' });
Object.assign(ZDRAW, {
  gate(z) { const a = Math.min(1, z.t * 3); circle(z.x, z.y, 122, rgba('#d9cdb8', 0.5 * a), 3); g.fillStyle = rgba('#1a1713', 0.35 * a); g.beginPath(); g.arc(z.x, z.y, 118, 0, TAU); g.fill(); },
  slag(z) { const c = z.col || '#ff8a4a', k = 1 - z.t / z.m; g.setLineDash([9, 7]); circle(z.x, z.y, z.r, rgba(c, 0.8), 2.5); g.setLineDash([]); circle(z.x, z.y, z.r * k, rgba(c, 0.6), 3); },
  root(z, a) { circle(z.x, z.y, 24, rgba('#c8d06a', 0.6 * a), 2); for (let i = 0; i < 6; i++) { const q = i * 1.05 + z.seed; line([z.x, z.y, z.x + Math.cos(q) * 20, z.y + Math.sin(q) * 16, z.x + Math.cos(q + 0.4) * 34, z.y + Math.sin(q + 0.4) * 28], rgba('#6b5a34', 0.9 * a), 5); } }
});
/** Marks on the floor. */
function fuseGround() {
  for (const z of zones) if (z.inferno) { const r = z.r, q = Math.min(1, z.t * 2); g.fillStyle = rgba('#5fe8b0', 0.2 * q); g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); g.fill(); g.strokeStyle = rgba('#dcfff0', 0.8 * q); g.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + z.age * 0.25; line([z.x + Math.cos(a) * r * 0.18, z.y + Math.sin(a) * r * 0.18, z.x + Math.cos(a + 0.3) * r * 0.55, z.y + Math.sin(a + 0.3) * r * 0.55, z.x + Math.cos(a + 0.15) * r * 0.95, z.y + Math.sin(a + 0.15) * r * 0.95], rgba(i % 2 ? '#a6ffd8' : '#c9f6ff', 0.75 * q), 4); } }
  if (cb('shut')) for (const e of foes) if (e.hook > gameT && !e.dead) circle(e.x, e.y, e.r + 9, rgba('#ffb06b', 0.85), 3);
  if (P.pause > gameT && cb('pause')) circle(P.x, P.y, 52, rgba('#fff6c8', 0.5 + Math.sin(gameT * 10) * 0.3), 3);
  if (P.listed && !P.listed.dead) { const e = P.listed; g.setLineDash([6, 6]); circle(e.x, e.y, e.r + 13, rgba('#c9adff', 0.9), 3); g.setLineDash([]); }
  if (P.edge > gameT) { const a = P.aim; line([P.x + Math.cos(a) * 34, P.y + Math.sin(a) * 34, P.x + Math.cos(a) * 92, P.y + Math.sin(a) * 92], rgba('#ffe0a8', 0.6), 5); }
  if (has('osmer') && P.kingT > 0 && P.kingT < 4) for (const [x, y] of kingBeams()) line([P.x, P.y, x, y], rgba('#ffe0a0', 0.22), 26);
}
/** An upright barred gate or door, standing on the floor at x, y and facing a. */
function barsAt(x, y, a, w, h, col, al) {
  const c = Math.cos(a + 1.57), s = Math.sin(a + 1.57), at = (k, z) => [IX(x + c * w * k, y + s * w * k), IY(x + c * w * k, y + s * w * k, z)]; g.globalAlpha = al;
  poly([...at(-1, 0), ...at(1, 0), ...at(1, h), ...at(-1, h)], rgba(col, 0.2), 3, col); for (let i = -2; i <= 2; i++) line([...at(i / 3, 2), ...at(i / 3, h - 2)], col, 3); line([...at(-1, h * 0.5), ...at(1, h * 0.5)], col, 3); g.globalAlpha = 1;
}
/** Things drawn above the figures. */
function fuseOver() {
  for (const z of zones) {
    if (z.inferno) for (let i = 0; i < 9; i++) { const a = i * 2.4 + z.age * 0.3, q = z.r * (0.25 + (i % 4) * 0.2), x = z.x + Math.cos(a) * q, y = z.y + Math.sin(a) * q, k = (gameT * 0.8 + i * 0.21) % 1; glow(IX(x, y), IY(x, y, 8 + k * 34), 26 * (1 - k) + 6, i % 2 ? '#5fe8b0' : '#8beaff', 0.6 * (1 - k) * Math.min(1, z.t * 2)); }
    else if (z.type === 'gate') { const k = Math.min(1, z.age / 0.14); barsAt(z.x, z.y, z.a, 46, 74, '#d9cdb8', Math.min(1, z.t * 3) * k); }
    else if (z.type === 'slag') { const k = 1 - z.t / z.m, X = IX(z.x, z.y), Y = IY(z.x, z.y, (1 - k) * 330), c = z.col || '#ff8a4a'; line([X, Y - 46, X, Y], rgba(c, 0.5), 8); glow(X, Y, 28, c, 0.9); glow(X, Y, 11, '#ffffff', 1); }
    else if (z.type === 'root') { const a = Math.min(1, z.age * 4) * Math.min(1, z.t * 2), X = IX(z.x, z.y), Y = IY(z.x, z.y), s = Math.sin(gameT * 3 + z.seed) * 4; g.globalAlpha = a; line([X, Y, X - 4, Y - 16, X + s, Y - 32], '#6b5a34', 6); for (const q of [-1, 1]) line([X - 3, Y - 14, X + q * 13, Y - 22], '#6b5a34', 3); glow(X + s, Y - 36, 18, '#c8d06a', 0.6 * a); g.globalAlpha = a; oval(X + s, Y - 36, 7, 8, '#c8d06a', 1.8); oval(X + s + 1, Y - 36, 2.6, 3.4, '#2c2a14', 0); g.globalAlpha = 1; }
  }
  if (P.wisps > 0) for (let i = 0; i < P.wisps; i++) { const q = wispAt(i), X = IX(q.x, q.y), Y = IY(q.x, q.y, 34 + Math.sin(gameT * 5 + i) * 4); glow(X, Y, 17, '#ffb45a', 0.8); poly([X, Y - 8, X + 3.6, Y + 1, X, Y + 5, X - 3.6, Y + 1], '#fff0c8', 0); }
  if (has('osmer') && P.kingT > 0 && P.kingT < 4) for (const [x, y] of kingBeams()) { const p = [IX(P.x, P.y), IY(P.x, P.y, 24), IX(x, y), IY(x, y, 24)], w = Math.min(1, P.kingT * 4, (4 - P.kingT) * 4) * (7 + Math.sin(gameT * 30)); line(p, 'rgba(255,224,160,.4)', w * 2.2); line(p, '#ffe0a0', w); line(p, '#ffffff', w * 0.4); }
  if (doorUp()) barsAt(P.x + Math.cos(P.aim) * 34, P.y + Math.sin(P.aim) * 34, P.aim, 30, 62, P.doorHit > 0 ? '#ffffff' : '#9fc4e8', 0.85);
  if (P.plates > 0) for (let i = 0; i < P.plates; i++) { const q = plateAt(i), X = IX(q.x, q.y), Y = IY(q.x, q.y, 30); poly([X - 6, Y - 9, X + 6, Y - 9, X + 7, Y + 5, X, Y + 11, X - 7, Y + 5], '#a8742e', 2, '#ffcf8a'); }
  if (P.nward > 0) { const X = IX(P.x, P.y), Y = IY(P.x, P.y, 32); g.strokeStyle = 'rgba(127,198,255,.75)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X, Y, 31, 40, 0, 0, TAU); g.stroke(); }
  if (P.listed && !P.listed.dead && inView(P.listed.x, P.listed.y)) { const e = P.listed; label('next', IX(e.x, e.y), IY(e.x, e.y, e.boss ? 140 : 72 + e.r), 13, '#c9adff', 'center', SERIF); }
}
/** A line over the skill slots joins two that make a combo. */
function comboLinks(cx, y) {
  for (const c of wornCombos(P.kit)) { const [i, j] = c.of.map(slotOf).sort((a, b) => a - b); if (j > 4) continue; const Y = j - i > 1 ? y - 4 : y, a = cx + SLOT_X(i) + (j - i > 1 ? 6 : 10), b = cx + SLOT_X(j) - (j - i > 1 ? 6 : 10), on = P.shoutT && P.shoutT[c.id] > gameT + 5; line([a, Y, b, Y], on ? '#ffffff' : '#ffd66b', on ? 4 : 2); for (const x of [a, b]) line([x, Y, x, y + 3], on ? '#ffffff' : '#ffd66b', 2); }
}
