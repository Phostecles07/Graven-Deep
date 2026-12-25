/* =====================================================================
   8t. THE PIT, RIFTS AND THE STORY KEEPERS' ULTRAS: models, marks and clocks
   ===================================================================== */
{
  const W1 = '#6b4a30', W2 = '#7d5a3c', ROPE = '#b99a6a', DARK = '#040404';
  // Broken boards round a black hole
  MODEL.pithole = () => prop(limb([0, 0.4, 0], [0, 1.2, 0], 33, 33, DARK, 0, 12), [0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 0.9, r = 34 + (i % 3) * 3; return slab([Math.cos(a) * r, 2 + (i % 2), Math.sin(a) * r], [12, 2.4, 25 + (i % 3) * 5], i % 2 ? W1 : W2, 0.1, Q(0, -a, (i % 2 ? 0.1 : -0.16))); }), slab([-14, 3, 6], [30, 2, 7], W2, 0.1, Q(0, 0.5, 0.12)));
  // Two posts and a rope going up out of sight
  MODEL.pitrope = () => prop(limb([0, 0, 0], [0, 170, 0], 1.7, 1.7, ROPE, 0.3, 6), [18, 46, 74, 102, 130].map(y => ball([0, y, 0], [3.4, 2.6, 3.4], ROPE, 0.3)), limb([0, 0.6, 0], [0, 2.6, 0], 9, 9, ROPE, 0.2, 8));
  // A tall crack in the air, with splinters of slate held round it
  MODEL.riftdoor = () => prop(slab([0, 46, 0], [2, 76, 9], '#ffffff', 2.2, Q(0.09, 0, 0)), slab([0, 40, 5], [1.6, 40, 7], '#cfe4ff', 1.8, Q(-0.2, 0, 0)), slab([0, 58, -5], [1.6, 36, 6], '#cfe4ff', 1.8, Q(-0.16, 0, 0)), [0, 1, 2, 3, 4, 5].map(i => slab([(i % 2 ? 4 : -4), 14 + i * 14, (i % 2 ? 1 : -1) * (15 + (i % 3) * 4)], [6, 11, 5], '#565d6e', 0.15, Q(i * 0.5, i, 0.3))), limb([0, 0, 0], [0, 3, 0], 22, 18, '#3d424d', 0.1, 9));
}
ZCOL.realgate = '#cfc8b8';
ZDRAW.realgate = (z, a) => { line([z.x1, z.y1, z.x2, z.y2], rgba('#0a0908', 0.8 * a), 13); line([z.x1, z.y1, z.x2, z.y2], rgba('#cfc8b8', 0.7 * a), 5); };
function lightPit() {
  for (const p of L.props) if (p.kind === 'riftdoor') { light(p.x, p.y, 230, p.col, 0.9); light(p.x, p.y, 90, '#ffffff', 0.5); } else if (p.kind === 'pithole' && !p.hid) light(p.x, p.y, 150, '#d9b48a', 0.7); else if (p.kind === 'pitrope') light(p.x, p.y, 150, '#ffe9c0', 0.8);
  if (P.grave) light(P.x, P.y, 230, '#b9d0e8', 0.8);
}
/** Above the figures: gates, the brace, the edge of the lamp's light, numbers over the listed, and the time left as a shade. */
function storyOver() {
  for (const z of zones) if (z.type === 'realgate') barsAt(z.x, z.y, z.a, z.r, 66, '#cfc8b8', Math.min(1, z.t * 2, z.age * 8 + 0.2) * 0.95);
  if (P.door) barsAt(P.x + Math.cos(P.aim) * 30, P.y + Math.sin(P.aim) * 30, P.aim, 34, 66, P.door.hit > 0 || P.door.t < DOOR.win ? '#ffffff' : '#d8b26a', 0.95);
  if (ul('lamp') && !P.dead && !inHub()) planeAt(1, () => { g.setLineDash([10, 12]); circle(P.x, P.y, lampReach(), 'rgba(95,232,176,.4)', 2); g.setLineDash([]); });
  if (ul('list') && !inHub()) { const q = listNext(), off = listShut(); for (const e of foes) if (e.no && !e.dead && inView(e.x, e.y)) label(e.no, IX(e.x, e.y), IY(e.x, e.y, e.boss ? 172 : 124 + e.r), e === q ? 24 : 18, off ? '#6f6a62' : e === q ? LISTED : '#b9ad98', 'center', SERIF); }
  if (ul('order') && !P.dead && !inHub()) { const i = orderNext(); if (i) label(`${ABIL[P.kit[i]].n} in ${ORDER.every - (P.ordN || 0)}`, IX(P.x, P.y), IY(P.x, P.y) + 30, 13, '#d8cbb0', 'center'); }
  if (P.grave) { const X = IX(P.x, P.y), Y = IY(P.x, P.y, 84), k = P.grave.t / GRAVE.t; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(X, Y, 16, 0, TAU); g.stroke(); g.strokeStyle = '#b9d0e8'; g.lineWidth = 5; g.beginPath(); g.arc(X, Y, 16, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); label(`${P.grave.n} of ${GRAVE.foes}`, X, Y - 26, 15, '#d9e6f4', 'center', SERIF); }
}
/** On the small map: who is next on the list, a hole once it is found, and a Rift once its room is seen. */
function storyMap(mp) {
  const dot = (o, c) => { const [x, y] = mp(o.x / T, o.y / T); oval(x, y, 4, 4, c, 1.5, '#ffffff'); }; const q = ul('list') && !inHub() && !listShut() && listNext(); if (q) dot(q, LISTED);
  for (const p of L.props) if ((p.kind === 'pithole' && !p.hid) || p.kind === 'pitrope' || (p.kind === 'riftdoor' && L.seen[Math.floor(p.y / T) * MW + Math.floor(p.x / T)])) dot(p, p.col || (p.kind === 'pitrope' ? '#ffe9c0' : '#8a6a48'));
}
/** The clock of a floor or a Rift, and what is still to do. Returns where the next bar may go. */
function clockHud(cx, y, w) {
  if (!away()) return y; const s = Math.max(0, Math.ceil(run.clock)), low = s <= 15 && run.state === 'play', x = cx - w / 2, f = inPit() ? pitShare() : run.ask === 'combo' ? clamp(run.combos / RIFT.combos, 0, 1) : run.struck ? 0 : 1, col = inRift() ? CLASSES[P.cls].col : '#d9b48a'; if (run.boss && !run.boss.dead) y += 62;
  label(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, cx, y - 2, low ? 30 : 26, low ? (Math.floor(gameT * 4) % 2 ? '#ff5a6e' : '#ffb0b8') : '#ffe9c0', 'center', SERIF); y += 10;
  g.fillStyle = '#0a0908'; g.fillRect(x - 3, y - 3, w + 6, 13); g.fillStyle = '#1d1a14'; g.fillRect(x, y, w, 7); g.fillStyle = f >= 1 ? '#ffd66b' : col; g.fillRect(x, y, w * f, 7);
  label(inPit() ? run.hole ? `Floor ${run.depth}. The way down is open` : `Floor ${run.depth}` : run.ask === 'combo' ? `${Math.min(RIFT.combos, run.combos)} of ${RIFT.combos} combos` : run.struck ? 'You were hit. Clear the room for one jewel' : 'Not hit yet', cx, y + 24, 14, '#e6d8c4', 'center'); return y + 54;
}
