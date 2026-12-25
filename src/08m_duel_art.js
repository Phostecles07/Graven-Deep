/* =====================================================================
   8m. DUEL ART: Crowther, his circle, his name around it, and a skill that has been locked
   ===================================================================== */
MODEL.npc_crowther = MODEL.crowther = () => human({ // tall, hooded, white to the elbows with dust
  dim: { sw: 8.8, hip: 29, leg: 14, shin: 15 }, scale: 1.08, ...bootLeg('#3f3b36', LEATH2, 3.2), body: [robe([[10.6, -20], [8.8, -4], [8, 8], [8.4, 15], [4.2, 21]], '#4a4742', 0, 6, 0.16), slab([7.8, -3, 0], [1.5, 24, 11], '#8a6a48', 0, Q(0, 0, 0.08)), slab([8.7, 1, 0], [0.7, 5, 9], '#5a4330'), ball([0, 17, 0], [8.4, 3.6, 10], '#38352f'), tatter(10, -14, 8, '#38352f', 9)],
  head: [hood(6, '#38352f', 7), ball([2.4, 4, 0], [3.6, 4.4, 3.8], '#16130f'), ball([3.8, 1, 0], [2.8, 3, 3], '#c9c4b8'), ball([5.4, 5, 1.6], 0.75, LAMP, 2), ball([5.4, 5, -1.6], 0.75, LAMP, 2)],
  arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.6, 3, '#4a4742')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.8, 2.6, CHALK), ball([0, -l - 0.8, 0], 2.6, CHALK)],
  right: [limb([-4, -12, 0], [9, -12, 0], 1.2, 1.2, WOOD), limb([10, -17, 0], [10, -7, 0], 4.6, 4.6, '#7d5a3c', 0, 8)], left: [limb([-4, -12, 0], [13, -12, 0], 1.3, 1, '#c4c8cf', 1), slab([15, -12, 0], [4, 1, 4.4], '#e6e8ec', 1)]
});
MODEL.duelstone = () => prop(slab([0, 5, 0], [26, 10, 34], '#5a5e66', 0.1), slab([0, 20, 0], [12, 22, 28], '#6a6f78', 0.1), [0, 1, 2].map(i => slab([6.3, 26 - i * 5, i % 2 ? 1 : -1], [0.8, 1.6, 20 - i * 4], '#ffe9c0', 1.9)), limb([2, 31, -10], [2, 33, 8], 1.2, 1, '#c4c8cf', 1), limb([-3, 32, 3], [-3, 32, 13], 1.1, 1.1, WOOD), limb([-7, 32, 1], [1, 32, 1], 3.6, 3.6, '#7d5a3c', 0, 8));
FACE_OF.crowther = 'npc_crowther';
/** The circle scratched on the floor, with the letters he has left. */
function paintDuel() {
  const R = L.duel; if (!R) return; g.lineCap = 'butt'; for (const [c, w] of [['rgba(10,8,7,.8)', 11], ['#cfc8b8', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(R.x, R.y, R.r, 0, TAU); g.stroke(); } g.strokeStyle = 'rgba(207,200,184,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(R.x, R.y, R.r - 34, 0, TAU); g.stroke();
  const gone = CROW.length - R.left; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 34px ${SERIF}`;
  for (let i = 0; i < CROW.length; i++) { const [x, y, a] = letterAt(R, i); g.save(); g.translate(x, y); g.rotate(-Math.PI / 4); g.fillStyle = '#0d0b09'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.strokeStyle = i < gone ? '#4a443a' : '#cfc8b8'; g.lineWidth = 3; g.stroke(); if (i >= gone) { g.fillStyle = '#ffe9c0'; g.fillText(CROW[i], 0, 2); } else for (const o of [-7, 0, 7]) line([-13, o + 4, 13, o - 4], '#6a6254', 3); g.restore(); } g.restore();
}
/** His name across the top, and how many hits are left. */
function duelHud(cx, y, w) {
  const R = L.duel, gone = CROW.length - R.left, s = Math.min(26, w / CROW.length), x0 = cx - s * (CROW.length - 1) / 2;
  for (let i = 0; i < CROW.length; i++) { const x = x0 + i * s; g.fillStyle = '#0a0908'; g.fillRect(x - s / 2 + 1, y - 18, s - 2, 25); g.fillStyle = i < gone ? '#1d1a14' : '#3a342b'; g.fillRect(x - s / 2 + 3, y - 16, s - 6, 21); if (i < gone) line([x - 6, y - 2, x + 6, y - 9], '#6a6254', 2); else label(CROW[i], x, y + 1, 17, '#ffe9c0', 'center', SERIF); }
  const n = DUEL_HITS - R.hits; label(n === 1 ? 'One more hit and he wins' : `He wins after ${n} more hits`, cx, y + 25, 13, n === 1 ? '#ff8a90' : '#e6d8c4', 'center');
}
/** Over a skill on the bar while it is locked. */
function cutMark(x, y, S, i) {
  const h = S / 2, t = P.cut[i] - gameT; g.fillStyle = 'rgba(8,6,5,.78)'; g.fillRect(x - h, y - h, S, S); for (const o of [-7, 0, 7]) line([x - h + 7, y + o + 7, x + h - 7, y + o - 7], '#b8b0a0', 2.5); if (t < 1e6) label(Math.ceil(t), x, y + 7, 20, '#fff', 'center', SERIF, 700);
}
