/* =====================================================================
   8i. ART for skill twists
   ===================================================================== */
Object.assign(ZCOL, { dome: '#fff6c8', fence: '#ffd9a8', dune: '#e8d39a', stripe: '#8beaff', post: '#ffb06b', hand: '#e8d39a', fuse: '#ffb03a' });
Object.assign(ZDRAW, {
  dome(z, a, inn) { g.fillStyle = rgba(z.col, 0.09 * a); g.beginPath(); g.arc(z.x, z.y, z.r * inn, 0, TAU); g.fill(); circle(z.x, z.y, z.r * inn, rgba(z.col, 0.9 * a), 3); g.setLineDash([12, 10]); g.lineDashOffset = gameT * 20; circle(z.x, z.y, z.r * inn * 0.9, rgba(z.col, 0.5 * a), 2); g.setLineDash([]); },
  fence(z, a) { const c = Math.cos(z.a + 1.57) * 48, s = Math.sin(z.a + 1.57) * 48; line([z.x - c, z.y - s, z.x + c, z.y + s], rgba('#1a1713', 0.6 * a), 14); },
  dune(z, a, inn) { for (let i = 0; i < 3; i++) { blob(z.x, z.y, z.r * (1 - i * 0.28) * inn, z.seed + i * 2, 30, 0.12); g.fillStyle = rgba(i % 2 ? '#c9ae72' : '#e8d39a', 0.24 * a); g.fill(); } for (let i = -2; i <= 2; i++) { const w = Math.sqrt(1 - i * i / 9) * z.r * 0.8 * inn; g.strokeStyle = rgba('#fff0c8', 0.5 * a); g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 12; k++) { const x = z.x - w + k / 12 * w * 2, y = z.y + i * z.r * 0.28 + Math.sin(k * 1.1 + i) * 5; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } },
  stripe(z, a) {
    const n = 14, k = z.t / z.m; if (z.crack) { const p = []; for (let i = 0; i <= n; i++) { const q = i / n, s = (i % 2 ? 1 : -1) * (4 + (i * 7 % 9)), l = hypot(z.x2 - z.x, z.y2 - z.y) || 1; p.push(lerp(z.x, z.x2, q) - (z.y2 - z.y) / l * s, lerp(z.y, z.y2, q) + (z.x2 - z.x) / l * s); } line(p, rgba('#120c08', a), 17 * k + 3); line(p, rgba('#ff9d4d', 0.9 * a), 7 * k + 1); return; }
    const p = [z.x, z.y, z.x2, z.y2]; line(p, rgba(z.ink ? '#1c1430' : z.col, (z.ink ? 0.75 : 0.22) * a), z.w * 2); line(p, rgba(z.col, (z.ink ? 0.4 : 0.75) * a), z.ink ? z.w * 1.4 : 4);
    if (!z.ink) for (let i = 0; i < n; i++) { const q = (i / n + gameT * 0.3) % 1; g.fillStyle = rgba('#ffffff', 0.8 * a); g.fillRect(lerp(z.x, z.x2, q) - 2, lerp(z.y, z.y2, q) + Math.sin(i * 2.4 + gameT * 6) * z.w * 0.6 - 2, 4, 4); }
  },
  post(z, a, inn) { const on = dist(z, P) < z.r; g.fillStyle = rgba('#ffb06b', (on ? 0.14 : 0.06) * a); g.beginPath(); g.arc(z.x, z.y, z.r * inn, 0, TAU); g.fill(); circle(z.x, z.y, z.r * inn, rgba('#ffb06b', (on ? 0.95 : 0.5) * a), 4); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; line([z.x + Math.cos(q) * z.r * 0.88, z.y + Math.sin(q) * z.r * 0.88, z.x + Math.cos(q) * z.r * 1.08, z.y + Math.sin(q) * z.r * 1.08], rgba('#ffd9a8', 0.9 * a), 5); } },
  hand(z) { const q = z.a + (1 - z.t / z.m) * TAU; g.fillStyle = rgba('#e8d39a', 0.14); g.beginPath(); g.moveTo(z.x, z.y); g.arc(z.x, z.y, z.r, z.a, q); g.closePath(); g.fill(); circle(z.x, z.y, z.r, rgba('#e8d39a', 0.5), 2); line([z.x, z.y, z.x + Math.cos(q) * z.r, z.y + Math.sin(q) * z.r], '#fff0c8', 9); line([z.x, z.y, z.x + Math.cos(q) * z.r, z.y + Math.sin(q) * z.r], '#c9a35a', 4); },
  fuse(z) { const k = 1 - z.t / z.m; g.setLineDash([9, 7]); circle(z.x, z.y, z.r, rgba('#ffb03a', 0.8), 2.5); g.setLineDash([]); g.fillStyle = rgba('#ff8a3a', 0.12 + 0.25 * k); g.beginPath(); g.arc(z.x, z.y, z.r * k, 0, TAU); g.fill(); }
});
/** Marks on the floor for twists that change something already there. */
function twistGround() {
  for (const z of zones) {
    if (z.type === 'stasis' && !z.small) {
      if (z.walk) circle(z.x, z.y, z.r * 0.4 + Math.sin(gameT * 4) * 5, 'rgba(111,224,255,.7)', 2);
      if (tw('stasis.tide')) for (let i = 0; i < 6; i++) { const q = 1 - (z.age * 0.5 + i / 6) % 1, b = i * 1.05 - q * 2; line([z.x + Math.cos(b) * z.r * q, z.y + Math.sin(b) * z.r * q, z.x + Math.cos(b + 0.2) * z.r * q * 0.8, z.y + Math.sin(b + 0.2) * z.r * q * 0.8], `rgba(200,244,255,${0.8 * q})`, 3); }
    } else if (z.type === 'puddle' && z.solid) { const r = z.r * 0.8, a = Math.min(1, z.t * 2); for (let i = 0; i < 6; i++) { const q = z.seed + i * 1.05; line([z.x, z.y, z.x + Math.cos(q) * r * 0.5, z.y + Math.sin(q) * r * 0.5, z.x + Math.cos(q + 0.25) * r, z.y + Math.sin(q + 0.25) * r], `rgba(255,255,255,${0.75 * a})`, 2.5); } }
    else if (z.type === 'lamp' && z.giant) { const r = giantReach(), a = Math.min(1, z.t * 2, z.age * 4); g.fillStyle = rgba('#5fe8b0', 0.13 * a); g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); g.fill(); circle(z.x, z.y, r, rgba('#5fe8b0', 0.8 * a), 3); for (let i = 0; i < 10; i++) { const q = i / 10 * TAU + gameT * 0.4; line([z.x + Math.cos(q) * r * 0.3, z.y + Math.sin(q) * r * 0.3, z.x + Math.cos(q) * r * 0.95, z.y + Math.sin(q) * r * 0.95], rgba('#c8ffe6', 0.25 * a), 5); } }
    else if (z.type === 'page' && z.turns && z.t < z.turns + 0.7) circle(z.x, z.y, z.r * (0.6 + 0.4 * Math.sin(gameT * 14)), 'rgba(255,255,255,.7)', 3);
    if (z.type === 'lamp' && tw('lamp.swallow') && !z.fed) circle(z.x, z.y, 34, 'rgba(200,255,230,.55)', 2);
    if (z.type === 'spore' && z.seek) { const a = Math.atan2(z.vy, z.vx); line([z.x, z.y, z.x + Math.cos(a) * z.r * 0.7, z.y + Math.sin(a) * z.r * 0.7], 'rgba(196,255,94,.5)', 4); }
  }
  if (P.brace > 0) { circle(P.x, P.y, 34, 'rgba(255,217,168,.9)', 5); circle(P.x, P.y, 42, 'rgba(255,157,77,.6)', 2); } if (P.veil > 0) circle(P.x, P.y, 38, 'rgba(95,232,176,.6)', 3);
  if (P.always > gameT) circle(P.x, P.y, 46, 'rgba(255,246,200,.8)', 3);
  if (P.stand > 0 && P.stones) for (let i = 0; i < P.stones; i++) { const a = i / P.stones * TAU + gameT * 0.5; oval(P.x + Math.cos(a) * 48, P.y + Math.sin(a) * 48, 6, 5, '#a8937a', 1.5); }
  if (P.wells) for (const z of P.wells.all) if (z.t > 0) { g.setLineDash([8, 8]); line([z.x, z.y, P.ax, P.ay], 'rgba(255,217,168,.6)', 3); g.setLineDash([]); circle(P.ax, P.ay, 26, 'rgba(255,157,77,.8)', 3); }
}
/** Things drawn above the figures. */
function twistOver() {
  for (const z of zones) if (z.type === 'fence') barsAt(z.x, z.y, z.a, 48, 70, '#ffd9a8', Math.min(1, z.t * 3, z.age * 8)); else if (z.type === 'fuse') { const X = IX(z.x, z.y), Y = IY(z.x, z.y, 12); oval(X, Y, 8, 9, '#6a3a1a', 2); glow(X, Y - 14, 14 + Math.sin(gameT * 40) * 5, '#ffd06b', 1); }
  if (tw('stand.tied')) for (const e of foes) if (e.tied > gameT && !e.dead) { const n = 9; for (let i = 1; i < n; i++) { const x = lerp(P.x, e.x, i / n), y = lerp(P.y, e.y, i / n); oval(IX(x, y), IY(x, y, 22 - Math.sin(i / n * Math.PI) * 9), 4, 2.8, '#aeaca8', 1.4); } }
}
/** Shots only twists throw, or change the look of. */
function twistShotArt(s) {
  if (s.kind === 'gate') { barsAt(s.x, s.y, s.a, 42, 62, '#ffd9a8', Math.min(1, s.life * 6)); return true; }
  if (s.great || s.pale || s.small) { const k = s.great ? 3.2 : s.pale ? 1.1 : 0.65, c = s.pale ? '#ffffff' : '#ffe2a0', X = IX(s.x, s.y), Y = IY(s.x, s.y, 30 + Math.sin(gameT * 7) * 5), f = (Math.abs(Math.sin(gameT * (s.great ? 13 : 26) + s.seek)) * 5 + 2) * k; if (s.kind !== 'moth') return false; glow(X, Y, 20 * k, s.pale ? '#bfe9ff' : '#ffb45a', 0.7); for (const q of [-1, 1]) { poly([X, Y, X + q * 8 * k, Y - f, X + q * 7 * k, Y + 3 * k], c, 1, INK); if (s.great) { poly([X, Y + 2, X + q * 5 * k, Y + 1, X + q * 4 * k, Y + 6 * k], '#d99a4a', 1, INK); oval(X + q * 5 * k, Y - f * 0.4, 3, 3, '#8a3a1a', 0); } } return true; }
  return false;
}
