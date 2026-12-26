/* =====================================================================
   8r. ERASED LORDS ART: clock, blank floor, drawn walls, braziers and the riders. The Lords themselves are in 8g.
   ===================================================================== */
MODEL.inkwall = () => prop(slab([0, 27, 0], [47, 54, 47], '#dcd2b8', 0.25), slab([0, 55, 0], [48, 2, 48], '#a84e38', 0.7), slab([0, 27, 24], [40, 1.4, 1], '#54705a', 0.6), slab([24, 27, 0], [1, 1.4, 40], '#54705a', 0.6), slab([24, 40, 6], [1, 1.2, 24], '#a84e38', 0.6), slab([-6, 14, 24], [26, 1.2, 1], '#a84e38', 0.6));
MODEL.lordfire = () => prop(limb([0, 0, 0], [0, 4, 0], 13, 11, IRON2, 0.6, 8), limb([0, 4, 0], [0, 24, 0], 4, 4, IRON2, 0.6, 6), limb([0, 24, 0], [0, 34, 0], 8, 17, IRON2, 0.7, 8), limb([0, 33, 0], [0, 35, 0], 14, 14, '#2a1614', 0, 8), [0, 1, 2, 3].map(i => limb([Math.cos(i * 1.57) * 16, 34, Math.sin(i * 1.57) * 16], [Math.cos(i * 1.57) * 18, 41, Math.sin(i * 1.57) * 18], 1.6, 0.4, IRON, 0.8, 4)));
function syncLords(dt) {
  for (const z of zones) if (z.type === 'rider') { const r = rigFor(z, 'ghost_rider'), a = motion(r, z.x, z.y, z.a, dt); r.material(Mat.ghost('#8fc4ee', 0.85)); r.place(z.x, z.y, 0, a); r.pose({ walk: gameT * 14, move: 1, wind: 0, strike: 0.7, t: gameT }); }
  const h = lordHere('hale'); if (h) { const r = live.get(h); if (r && r.j.horse) { const down = h.stagger > 0 && h.phase > 1; r.j.horse.visible = !down; if (down) r.root.position.y -= 34; } }
  const S = run.shade; if (S && !P.dead) { const r = rigFor(S, lookOf()), a = motion(r, S.x, S.y, S.face, dt), k = S.hit > 0 ? 1 : 0; r.material(Mat.ghost('#9fe8ff', 0.6)); r.place(S.x, S.y, 0, a); r.pose({ walk: r.walk, move: r.vel, wind: 0, strike: k, t: gameT, cast: k, hold: 0.5 }); }
}
function lightLords() {
  const e = lordHere(); if (run.shade) light(run.shade.x, run.shade.y, 90, '#9fe8ff', 0.6); if (!e) return; const r = e.room; for (const x of [0.25, 0.75]) for (const y of [0.25, 0.75]) light(lerp(r.x0, r.x1, x) * T, lerp(r.y0, r.y1, y) * T, 430, LORD_BITS[e.lord].col, 0.4);
  if (e.fires) for (const p of e.fires) if (p.lit > 0) light(p.x, p.y, 330, '#ffb45a', Math.min(1, p.lit / 4) * (0.95 + Math.sin(gameT * 11 + p.x) * 0.05));
}
/** A strip of falling rain between two points. */
function rainStrip(x1, y1, x2, y2, w, col, a, seed) {
  const n = Math.ceil(hypot(x2 - x1, y2 - y1) / 11), nx = -(y2 - y1), ny = x2 - x1, l = hypot(nx, ny) || 1; line([x1, y1, x2, y2], rgba('#0a1420', 0.6 * a), w * 2 + 8); line([x1, y1, x2, y2], rgba(col, 0.35 * a), w * 2); g.lineCap = 'butt';
  for (let i = 0; i <= n; i++) { const k = i / Math.max(1, n), o = (hash2(i, seed | 0) - 0.5) * 2 * w, q = (gameT * 2.2 + hash2(i, 7)) % 1, x = lerp(x1, x2, k) + nx / l * o, y = lerp(y1, y2, k) + ny / l * o, h = 34 * (1 - q); g.strokeStyle = rgba(i % 3 ? col : '#eaf6ff', 0.9 * a); g.lineWidth = 2; g.beginPath(); g.moveTo(x - h, y - h); g.lineTo(x - h + 13, y - h + 13); g.stroke(); }
}
ZDRAW.rain = (z, a) => { const k = z.age < 0.45 ? 0.35 : Math.min(1, z.t / 0.4), l = z.r * 2 || 1, ux = (z.x2 - z.x1) / l, uy = (z.y2 - z.y1) / l, G = RIDE.gap - 8; for (const [x1, y1, x2, y2] of [[z.x1, z.y1, z.gx - ux * G, z.gy - uy * G], [z.gx + ux * G, z.gy + uy * G, z.x2, z.y2]]) { line([x1, y1, x2, y2], rgba('#ff5a6e', 0.8 * k), 27); rainStrip(x1, y1, x2, y2, 11, '#8fc4ee', k, z.seed); } };
ZDRAW.drizzle = (z, a) => rainStrip(z.x1, z.y1, z.x2, z.y2, 14, '#8fc4ee', Math.min(1, z.t) * 0.8, z.seed);
ZDRAW.rider = z => { g.strokeStyle = '#ff5a6e'; g.lineWidth = 3; g.beginPath(); g.arc(z.x, z.y, z.r + 4, 0, TAU); g.stroke(); };
Object.assign(ZCOL, { rain: '#5a86b0', drizzle: '#5a86b0', rider: '#8fc4ee' });
/** The clock on the floor of her hall, its hand or hands, and whether they point at her. */
function paintClock(e) {
  const x = e.room.px, y = e.room.py, R = 330, open = clockOpen(e), ring = (r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
  g.lineCap = 'butt'; ring(R, 5, 'rgba(236,202,120,.5)'); ring(R - 22, 2, 'rgba(236,202,120,.35)'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a); line([x + c * (R - 20), y + s * (R - 20), x + c * (R - (i % 3 ? 42 : 62)), y + s * (R - (i % 3 ? 42 : 62))], 'rgba(236,202,120,.6)', i % 3 ? 3 : 7); }
  if (e.hand === undefined) return; const hand = (a, l, w, c, half) => { if (half) { g.fillStyle = rgba(c, open ? 0.26 : 0.13); g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, a - half, a + half); g.closePath(); g.fill(); } line([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], INK, w + 6); line([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], c, w); };
  if (e.phase === 1) { const k = (e.hour || 0) / CLOCK.hour; g.strokeStyle = rgba('#ff9ab0', 0.9); g.lineWidth = 12; g.beginPath(); g.arc(x, y, R - 11, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); hand(-Math.PI / 2 + TAU * k, R - 30, 8, '#ffe9a8'); }
  else if (e.phase) { hand(e.hand, CLOCK.len, 7, '#ff5a6e', CLOCK.both); hand(e.hand2, CLOCK.len, 7, '#ff5a6e', CLOCK.both); } else hand(e.hand, R - 6, 9, '#ffe9a8', CLOCK.half);
  if (e.phase !== 1) { g.strokeStyle = open ? '#ffe9a8' : 'rgba(160,150,170,.7)'; g.lineWidth = open ? 6 : 3; if (!open) g.setLineDash([8, 8]); g.beginPath(); g.arc(e.x, e.y, e.r + 16, 0, TAU); g.stroke(); g.setLineDash([]); }
}
/** Floor that he has rubbed out, floor about to go, and the lit square. */
function paintCells(e) {
  const r = e.room; for (const i in e.cells) { const c = e.cells[i], b = cellBox(e, +i); if (c.warn > 0) { const k = 1 - c.warn / DRAW.warn; g.fillStyle = `rgba(255,59,46,${0.1 + k * 0.22})`; g.fillRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6); g.strokeStyle = '#ff4a3a'; g.lineWidth = 4; g.strokeRect(b.x + 6, b.y + 6, b.w - 12, b.h - 12); }
    else { g.fillStyle = '#e8dfc8'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = '#ff5a6e'; g.lineWidth = 5; g.strokeRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6); g.strokeStyle = 'rgba(120,108,90,.5)'; g.lineWidth = 2; for (let n = 1; n < 7; n++) { const y = b.y + b.h * n / 7, x = b.x + 14 + hash2(n, +i) * b.w * 0.4; line([x, y, x + b.w * (0.2 + hash2(+i, n) * 0.3), y - 9], 'rgba(120,108,90,.4)', 2); } } }
  if (e.phase === 2) { g.strokeStyle = 'rgba(143,224,160,.4)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const b = cellBox(e, i); g.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2); } if (e.lit9 >= 0) { const b = cellBox(e, e.lit9); g.fillStyle = `rgba(143,224,160,${0.24 + Math.sin(gameT * 5) * 0.08})`; g.fillRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16); g.strokeStyle = '#8fe0a0'; g.lineWidth = 6; g.strokeRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20); } }
  if (e.walls && !e.walls.up) for (const [x, y] of e.walls.l) { g.strokeStyle = '#ff5a6e'; g.lineWidth = 3; g.strokeRect(x * T + 3, y * T + 3, T - 6, T - 6); }
}
function paintFires(e) { for (const p of e.fires) { const on = p.lit > 0, used = p.used; if (on) { const k = p.lit / WINTER.burn; g.fillStyle = 'rgba(255,180,90,.12)'; g.beginPath(); g.arc(p.x, p.y, WINTER.warm, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,180,90,.45)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#ffb45a'; g.lineWidth = 6; g.beginPath(); g.arc(p.x, p.y, WINTER.warm, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k)); g.stroke(); } else if (!used) { g.strokeStyle = `rgba(255,180,90,${0.5 + Math.sin(gameT * 4) * 0.25})`; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, 44, 0, TAU); g.stroke(); } } }
function paintLords() { const e = foes.find(q => q.lord && !q.dead); if (!e || !inView(e.room.px, e.room.py, 1100)) return; if (e.lord === 'corvane') paintClock(e); if (e.lord === 'isham' && e.cells) paintCells(e); if (e.lord === 'merrow') paintFires(e); }
/** Over the figures: fires, the cold, blows and skills that are still on their way. */
function lordOver() {
  const e = foes.find(q => q.lord && !q.dead), X = IX(P.x, P.y), Y = IY(P.x, P.y, 72);
  if (e && e.fires) for (const p of e.fires) if (p.lit > 0 && inView(p.x, p.y)) for (let i = 0; i < 6; i++) { const q = (gameT * 1.4 + i / 6) % 1, x = IX(p.x, p.y) + Math.sin(i * 9 + gameT * 6) * 7 * (1 - q), y = IY(p.x, p.y, 36) - q * 30; oval(x, y, 8 * (1 - q) + 1, 10 * (1 - q) + 1, i % 2 ? '#ff8a2a' : '#ffd66b', 0); }
  if (P.dead) return; if (e && e.lord === 'merrow' && !e.wait && !e.warm) { for (let i = 0; i < 9; i++) { const q = (gameT * 0.6 + hash2(i, 5)) % 1; oval(X - 34 + hash2(i, 2) * 68 + Math.sin(gameT * 3 + i) * 5, Y - 14 + q * 70, 2.2, 2.2, '#eef8fc', 0); } label('COLD', X, Y - 14, 12, '#d3f0fa', 'center'); }
  if (e && e.owed > 0) label(fmt(e.owed), IX(e.x, e.y), IY(e.x, e.y, 142), 15, '#c9c0d6', 'center');
  (P.debts || []).forEach((q, i) => { const k = clamp((q.t - gameT) / LATE_HOUR.by, 0, 1); oval(X - 14 + i * 12, Y - 4, 4.5, 4.5, INK, 0); oval(X - 14 + i * 12, Y - 4, 4.5 * (1 - k) + 1, 4.5 * (1 - k) + 1, '#ff5a6e', 0); });
  for (const q of P.lates || []) { const k = clamp((q.t - gameT) / LATE_HOUR.by, 0, 1), x = IX(q.x, q.y), y = IY(q.x, q.y); g.strokeStyle = '#ff9ab0'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 10 + 30 * k, 5 + 15 * k, 0, 0, TAU); g.stroke(); }
}
