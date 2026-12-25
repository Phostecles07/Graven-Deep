/* =====================================================================
   8w. TRUE WORDS IN THE WORLD: Varrow's thread, and the light of a woken Word on whoever wears it
   ===================================================================== */
ZONE.thread = (z, dt) => { if ((z.tick -= dt) > 0) return; z.tick = 0.3; for (const e of foes.slice()) if (awake(e) && segDist(e.x, e.y, z.x1, z.y1, z.x2, z.y2) < 14 + e.r) { e.burn = Math.max(e.burn, 1.5); hitFoe(e, WORD.thread, { dot: true, proc: true, col: '#5fe8b0' }); } };
ZDRAW.thread = z => { const a = Math.min(1, z.t * 1.5); line([z.x1, z.y1, z.x2, z.y2], rgba('#1f6a50', 0.7 * a), 12); line([z.x1, z.y1, z.x2, z.y2], rgba('#5fe8b0', 0.85 * a), 5); for (let i = 0; i < 6; i++) { const q = (gameT * 0.5 + i / 6) % 1; g.fillStyle = rgba('#dcfff0', a); g.fillRect(lerp(z.x1, z.x2, q) - 3, lerp(z.y1, z.y2, q) - 3, 6, 6); } };
ZCOL.thread = '#5fe8b0';
/** How many dashes Varrow has ready, as marks over the dash button. */
function dashMarks(x, y) { if (!word('varrow')) return; const n = dashesLeft(); for (let i = 0; i < 2; i++) { g.fillStyle = '#0a0908'; g.fillRect(x - 11 + i * 12, y - 2, 10, 7); g.fillStyle = i < n ? WORD_COL : '#4a4339'; g.fillRect(x - 10 + i * 12, y - 1, 8, 5); } }
