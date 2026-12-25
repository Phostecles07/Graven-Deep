/* =====================================================================
   8n. GUARDIAN AND ULTRA ART: ink, bell and plates, and what the hero wears. The models are in 8g.
   ===================================================================== */
/** How far the hero sees, and whether torches burn. It fades rather than snapping. */
let gloomK = 1; const gloom = () => gloomK += ((hallDark() ? 0.4 : 1) - gloomK) * 0.06;
/** Shots the Ink-Drinker spits, in the colour of what it drank. Returns true when it has drawn one. */
function inkShot(s) {
  if (s.kind !== 'ink') return false; const X = IX(s.x, s.y), Y = IY(s.x, s.y, 22), w = Math.sin(gameT * 9 + s.r) * 1.5; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(X, IY(s.x, s.y), s.r, s.r * 0.5, 0, 0, TAU); g.fill();
  for (let i = 3; i > 0; i--) { const x = s.x - s.vx * i * 0.05, y = s.y - s.vy * i * 0.05; oval(IX(x, y), IY(x, y, 22), s.r * (0.8 - i * 0.18), s.r * (0.8 - i * 0.18), '#17131f', 0); }
  glow(X, Y, s.r * 2.6, s.col, 0.7); oval(X, Y, s.r + 1.5 + w, s.r + 1.5 - w, '#0d0a14', 2.5, '#ff5a6e'); oval(X, Y, s.r * 0.62, s.r * 0.62, s.col, 0); oval(X - s.r * 0.25, Y - s.r * 0.25, 2.4, 2, '#ffffff', 0); return true;
}
/** Above the figures: what is being drunk, how often the bell has rung, the hero's shell and stun. */
function guardOver() {
  for (const e of foes) if (e.guard && !e.dead) {
    if (e.gulp) { const k = e.gulp.t / e.gulp.dur, X = IX(e.x, e.y), Y = IY(e.x, e.y, 104), near = inTele(e.gulp, P.x, P.y, edge()), cols = Object.keys(DRINKS).filter(q => P[q] > 0).map(q => DRINKS[q]); glow(X, Y, 20 + k * 34, '#7a6ad0', 0.8); if (near) for (let i = 0; i < 12; i++) { const q = (gameT * 0.9 + i / 12) % 1, x = lerp(IX(P.x, P.y), X, q), y = lerp(IY(P.x, P.y, 30), Y, q) - Math.sin(q * Math.PI) * 26, r = 5 * (1 - q * 0.5); oval(x, y, r, r, cols.length ? cols[i % cols.length] : '#7a6ad0', 1.5, INK); } }
    if (e.guard === 'ringer' && gameT - e.tollAt < 1) for (let i = 0; i < e.tolls; i++) { const X = IX(e.x, e.y) + (i - (e.tolls - 1) / 2) * 20, Y = IY(e.x, e.y, 128); glow(X, Y, 20, '#ffe2a0', 0.8); oval(X, Y, 6, 6, '#ffe2a0', 2, INK); }
  }
  if (P.dead) return; const X = IX(P.x, P.y), Y = IY(P.x, P.y, 72);
  if (ul('vein')) { const f = clamp((P.shell || 0) / P.st.maxHp, 0, 1); if (f < 1) { g.fillStyle = '#080506'; g.fillRect(X - 23, Y - 2, 46, 7); g.fillStyle = '#ff9a3a'; g.fillRect(X - 22, Y - 0.5, 44 * f, 4); } if (f > 0) { g.strokeStyle = `rgba(255,154,58,${0.25 + f * 0.35})`; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + 0.3, x = X + Math.cos(a) * 25, y = Y + 40 + Math.sin(a) * 36; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
  if (dazed()) for (let i = 0; i < 4; i++) { const a = gameT * 5 + i / 4 * TAU; oval(X + Math.cos(a) * 20, Y - 8 + Math.sin(a) * 7, 3.4, 3.4, '#ffd66b', 1.5, INK); }
  if (ul('clapper') && P.clap > 0) { const r = P.clap / clapFull(); g.strokeStyle = 'rgba(232,220,192,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y - 2, 7, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - r)); g.stroke(); }
  cupHeld().forEach((k, i, l) => { const x = X + (i - (l.length - 1) / 2) * 15, f = (P.cup[k] - gameT) / CUP_FOR; g.fillStyle = INK; g.fillRect(x - 6, Y - 6, 12, 12); g.fillStyle = ELITE[k].col; g.fillRect(x - 4, Y + 4 - 8 * f, 8, 8 * f); });
}
/** Beside a Guardian's name: plates it still wears, or Perfect Dodges in a row. */
function guardPips(b, x, y, w) {
  const row = (n, all, on) => { for (let i = 0; i < all; i++) { g.fillStyle = '#0a0908'; g.fillRect(x + w - 4 - (all - i) * 15, y - 21, 13, 13); g.fillStyle = i < n ? on : '#3a342b'; g.fillRect(x + w - 2 - (all - i) * 15, y - 19, 9, 9); } };
  if (b.guard === 'ore') row(b.plates, PLATES, '#ff9a3a'); if (b.guard === 'ringer') row(b.lit > gameT ? LIT_NEED : b.streak, LIT_NEED, '#ffe2a0');
}
/** A red beam that beats like a heart over an Ultra Unique on the ground. */
function ultraBeam(i) { const X = IX(i.x, i.y), Y = IY(i.x, i.y), b = 0.6 + 0.4 * Math.pow(Math.abs(Math.sin(gameT * 2.6)), 3), q = g.createLinearGradient(0, Y, 0, Y - 340); q.addColorStop(0, rgba(ULTRA_COL, 0.8 * b)); q.addColorStop(1, rgba(ULTRA_COL, 0)); g.fillStyle = q; g.fillRect(X - 7 * b, Y - 340, 14 * b, 340); glow(X, Y - 8, 60 * b, ULTRA_COL, 0.7); }
