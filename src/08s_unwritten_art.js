/* =====================================================================
   8s. THE UNWRITTEN ART: the borrowed fire, the skill it holds, and the view being rubbed out. The figure itself is in 8g.
   ===================================================================== */
ZDRAW.lastfire = z => {
  const k = clamp(z.t / z.m, 0, 1); g.fillStyle = 'rgba(255,180,90,.16)'; g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,180,90,.55)'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = '#ffb45a'; g.lineWidth = 7; g.beginPath(); g.arc(z.x, z.y, z.r, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke();
  // The frost closes in on the circle and arrives when the ring runs out
  g.strokeStyle = '#d3f0fa'; g.lineWidth = 5; g.beginPath(); g.arc(z.x, z.y, z.r + 14 + 380 * k, 0, TAU); g.stroke();
};
ZCOL.lastfire = '#ffb45a';
/** Under the figures: a worn edge of blank paper around the thing itself. */
function paintPage() {
  const e = lordHere('unwritten'); if (!e || e.dead || !inView(e.x, e.y, 300)) return; const R = e.r + 26;
  g.lineWidth = 3; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + gameT * 0.12, w = 0.05 + hash2(i, 3) * 0.12, r = R + hash2(i, 8) * 16; g.strokeStyle = rgba(PAGE_COL, 0.28 + hash2(i, 5) * 0.4); g.beginPath(); g.arc(e.x, e.y, r, a, a + w); g.stroke(); }
}
/** Over the figures: which skill it holds and for how long, the fire, and the blank. Drawn in screen units, under the display. */
function pageOver() {
  const e = lordHere('unwritten'); if (!e || e.dead) return;
  for (const z of zones) if (z.type === 'lastfire' && inView(z.x, z.y)) for (let i = 0; i < 6; i++) { const q = (gameT * 1.4 + i / 6) % 1, x = IX(z.x, z.y) + Math.sin(i * 9 + gameT * 6) * 7 * (1 - q), y = IY(z.x, z.y, 6) - q * 30; oval(x, y, 9 * (1 - q) + 1, 11 * (1 - q) + 1, i % 2 ? '#ff8a2a' : '#ffd66b', 0); }
  if (e.took && inView(e.x, e.y, 200)) { const x = IX(e.x, e.y), y = IY(e.x, e.y, 150); g.save(); g.translate(x, y); g.fillStyle = 'rgba(16,13,10,.9)'; g.fillRect(-21, -21, 42, 42); g.strokeStyle = '#ff8a90'; g.lineWidth = 2; g.strokeRect(-21, -21, 42, 42); abilityIcon(e.took.id, CLASSES[ABIL[e.took.id].cls].col); g.fillStyle = '#ff8a90'; g.fillRect(-21, 24, 42 * clamp(e.took.t / PAGE.hold, 0, 1), 3); g.restore(); }
  if (e.blank > 0.01) eraseView(e.blank);
}
/** Blank paper from the edges in, around a hole that follows the hero. k: 0 nothing, 1 all but the hole that is always left. */
function eraseView(k) {
  const x = IX(P.x, P.y), y = IY(P.x, P.y, 20), far = 620, r = lerp(far, PAGE.least, k), N = 72, edge = (i, o) => { const a = i / N * TAU, q = r + o + (hash2(i % N, 11) - 0.5) * 34 + Math.sin(gameT * 1.3 + i * 1.7) * 4; return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.72]; };
  const cover = (o, col) => { g.fillStyle = col; g.beginPath(); g.rect(x - 2600, y - 2600, 5200, 5200); for (let i = N; i >= 0; i--) { const [a, b] = edge(i, o); g[i === N ? 'moveTo' : 'lineTo'](a, b); } g.closePath(); g.fill('evenodd'); };
  cover(0, 'rgba(238,233,220,.35)'); cover(26, 'rgba(238,233,220,.55)'); cover(52, '#e9e3d4');
  g.strokeStyle = 'rgba(120,108,90,.55)'; g.lineWidth = 2; for (let i = 0; i < N; i += 2) { const [a, b] = edge(i, 60 + hash2(i, 4) * 90); g.beginPath(); g.moveTo(a, b); g.lineTo(a + 14 + hash2(i, 6) * 40, b - 3); g.stroke(); }
}
/** Two more slots over the ledge, while the Unused Page is worn. */
function extraSlots(cx, vh) {
  if (!ul('page')) return; const S = 34, h = S / 2, y = vh - 104;
  for (const i of [5, 6]) {
    const x = cx + (i === 5 ? -22 : 22), id = P.kit[i]; g.fillStyle = '#0d0b09'; g.fillRect(x - h - 2, y - h - 2, S + 4, S + 4); g.strokeStyle = '#a2947b'; g.lineWidth = 1.5; g.strokeRect(x - h - 1, y - h - 1, S + 2, S + 2); label(barKey(i), x - h + 1, y - h + 9, 11, '#cdc8c1', 'left'); if (!id) continue;
    const col = CLASSES[ABIL[id].cls].col, on = P.cd[i] <= 0 && P.res >= costOf(id); g.save(); g.beginPath(); g.rect(x - h, y - h, S, S); g.clip(); g.fillStyle = rgba(col, on ? 0.25 : 0.08); g.fillRect(x - h, y - h, S, S); g.save(); g.translate(x, y); g.scale(0.8, 0.8); g.globalAlpha = on ? 1 : 0.38; abilityIcon(id, col); g.restore();
    const f = clamp(P.cd[i] / P.cdm[i], 0, 1); if (f > 0) { g.fillStyle = 'rgba(5,3,3,.74)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 30, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.fill(); } g.restore(); if (P.cd[i] > 0.9) label(Math.ceil(P.cd[i]), x, y + 6, 17, '#fff', 'center', SERIF, 700); label(barKey(i), x - h + 1, y - h + 9, 11, '#cdc8c1', 'left'); if (cutOff(i)) cutMark(x, y, S, i);
  }
}
