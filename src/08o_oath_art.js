/* =====================================================================
   8o. OATH ART: what an Oath shows on the floor, over a head and on the glass
   ===================================================================== */
Object.assign(ZCOL, { ash: '#ff9a5a' });
ZDRAW.ash = (z, a) => { for (const t of z.tri) { g.beginPath(); for (const q of t) g.lineTo(q.x, q.y); g.closePath(); g.fillStyle = rgba('#ff7a3a', (0.2 + Math.sin(gameT * 9) * 0.04) * a); g.fill(); g.strokeStyle = rgba('#ffb46a', 0.6 * a); g.lineWidth = 2; g.stroke(); } };
/** What the Oath has saved up: [how full, colour, words], or null. */
function oathGauge() {
  if (!P.oath) return null; const n = stacks();
  if (oa('anvil')) return [(P.anvil || 0) / P.st.maxHp, '#ffb06b', P.anvil > 1 ? `Stored ${Math.round(P.anvil)}` : ''];
  if (oa('clapper')) return [(P.tense || 0) / 10, '#ffe07a', P.tense ? `Tension ${P.tense}` : ''];
  if (oa('rot')) return [(P.rot || 0) / rotMax(), '#a8f04a', P.rot >= 1 ? `Poison ${Math.floor(P.rot)}: ${Math.floor(P.rot) * 4}% more damage` : ''];
  if (oa('maw')) return [n / 10, '#ff9d4d', n ? `${n} pulled: ${n * 4}% more damage` : ''];
  if (oa('ledger.total')) return [n / 10, '#c9adff', n ? `${n} copied: ${n * 3}% more damage` : ''];
  if (oa('fray')) return P.loose > gameT ? [(P.loose - gameT) / 3, '#ffd3e0', 'No cooldowns'] : [(P.ends || 0) / endsNeeded(), '#ff7fa8', P.ends >= endsNeeded() ? 'Loose Ends: use a skill' : P.ends ? `Loose Ends ${P.ends} of ${endsNeeded()}` : ''];
  if (oa('second.pocket')) return [(P.pocket || 0) / 3, '#b9a5ff', P.pocket ? `Pocketed ${P.pocket * 12}%` : '']; return null;
}
function oathGround() {
  if (!P.oath) return; const q = oathGauge(); if (q && q[0] > 0) { g.strokeStyle = q[1]; g.lineWidth = 4; g.lineCap = 'butt'; g.beginPath(); g.arc(P.x, P.y, 32, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(q[0], 0, 1)); g.stroke(); }
  if (oa('rewind') && !run.turned && P.trail) { const m = pastMe(); if (dist(m, P) > 20) { g.setLineDash([6, 6]); circle(m.x, m.y, 18, 'rgba(232,211,154,.6)', 2); g.setLineDash([]); } }
  for (const e of foes) if (!e.dead && inView(e.x, e.y)) { if (e.halt > gameT) circle(e.x, e.y, e.r + 12, 'rgba(185,165,255,.9)', 3); if (e.held > gameT) circle(e.x, e.y, e.r + 8, 'rgba(95,232,176,.6)', 2); }
  if (oa('bearer.pole') || oa('moth')) for (const z of mine('lamp')) { if (z.parked) { g.strokeStyle = 'rgba(200,255,230,.8)'; g.lineWidth = 3; g.strokeRect(z.x - 20, z.y - 20, 40, 40); } if (oa('moth')) circle(z.x, z.y, LAMPSIDE, z.porch > gameT || !oa('moth.porch') ? 'rgba(95,232,176,.22)' : 'rgba(200,255,230,.5)', 2); }
}
function oathOver() {
  if (!P.oath) return;
  for (const e of foes) { if (e.dead || !inView(e.x, e.y)) continue; const X = IX(e.x, e.y), Y = IY(e.x, e.y, e.boss ? 104 : 52);
    if (e.blind > gameT) for (let i = 0; i < 3; i++) { const a = gameT * 3 + i * 2.1, x = X + Math.cos(a) * 15, y = Y + Math.sin(a * 1.4) * 8, f = Math.abs(Math.sin(gameT * 24 + i)) * 4 + 1; poly([x, y, x - 6, y - f, x - 5, y + 2], '#ffe2a0', 1, INK); poly([x, y, x + 6, y - f, x + 5, y + 2], '#ffe2a0', 1, INK); }
    if (e.wrote) e.wrote.forEach((id, i) => { g.save(); g.translate(X - (e.wrote.length - 1) * 11 + i * 22, Y - 40); g.scale(0.55, 0.55); abilityIcon(id, '#c9adff'); g.restore(); }); }
}
/** The line on the health glass, and the words over the panel. */
function oathHud(cx, vh, by) {
  if (!P.oath) return; const q = oathGauge(), y = vh - (P.cls === 'warden' ? 126 : 98); if (q && q[2]) label(q[2], cx, y, 13, q[1], 'center');
  if (oa('rewind')) { if (!run.turned) { const y1 = Math.round(by - clamp(pastHp() / P.st.maxHp, 0, 1) * WIN_H), x = cx - WIN_X; g.fillStyle = '#0a0706'; g.fillRect(x - WIN_W / 2, y1 - 2, WIN_W, 5); g.fillStyle = '#fff0c0'; g.fillRect(x - WIN_W / 2, y1 - 1, WIN_W, 3); } else if (oa('rewind.twice')) label(`Oath spent, ${5 - (run.told || 0)} elites to go`, cx, y, 13, '#e8d39a', 'center'); else label('Oath spent until you rest', cx, y, 13, '#a79f8f', 'center'); }
}
