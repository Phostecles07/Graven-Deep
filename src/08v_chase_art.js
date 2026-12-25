/* =====================================================================
   8v. CHASE CURRENCIES IN THE WORLD: the light over one on the ground, and what is carried and not yet safe
   ===================================================================== */
/** A white column with the colour of the thing round it, two slow rings, and its name. */
function chaseBeam(o, X, Y) {
  const M = matOf(o.id), b = 0.75 + 0.25 * Math.sin(gameT * 3.4), beam = (w, c, a) => { const q = g.createLinearGradient(0, Y, 0, Y - 460); q.addColorStop(0, rgba(c, a)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(X - w / 2, Y - 460, w, 460); };
  beam(30 * b, M.col, 0.4); beam(12, M.col, 0.8); beam(4, '#ffffff', 0.95); glow(X, Y - 4, 80 * b, M.col, 0.8);
  for (const k of [0, 0.5]) { const t = (gameT * 0.6 + k) % 1; g.save(); g.globalAlpha = 1 - t; g.strokeStyle = M.col; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y + 8, 14 + t * 44, 7 + t * 22, 0, 0, TAU); g.stroke(); g.restore(); }
  artAt(orbArt(o), X, Y - 6, 36); label(M.n, X, Y - 38, 15, M.col, 'center');
}
/** Pictures of what would be lost in a fall, for the corner of the display. Returns the height it took. */
function holdRow(x, y, s) {
  const l = heldList(holdHere()); if (!l.length) return 0; l.forEach(([k, n], i) => { artAt(orbArt({ kind: 'mat', id: k }), x + s / 2 + i * (s + 8), y, s); if (n > 1) label(n, x + s + i * (s + 8), y + s / 2, 12, '#fff', 'right'); });
  label('not safe yet', x + l.length * (s + 8), y + 5, 13, '#ff9a90'); return s + 6;
}
