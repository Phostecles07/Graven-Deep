/* =====================================================================
   8d. ART for the later kits: three heroes, their props, ground effects, icons
   ===================================================================== */
const BRONZE = '#a07a3c', FELT = '#4a3a30', TEALC = '#2f4a48', INKC = '#3b3054', PAPER = '#ded4ba';
/** A bell, mouth down, hanging from y. */
const bellAt = (x, y, z, s, col = BRONZE) => [limb([x, y, z], [x, y - s * 0.4, z], s * 0.35, s * 0.62, col, 0.9, 10), limb([x, y - s * 0.4, z], [x, y - s * 1.2, z], s * 0.62, s * 0.78, col, 0.9, 10), limb([x, y - s * 1.2, z], [x, y - s * 1.5, z], s * 0.78, s * 1.06, col, 0.9, 10), ball([x, y - s * 1.5, z], s * 0.26, IRON2, 0.8)];
Object.assign(MODEL, {
  // Bellwright: a ringer with a yoke of handbells and a bell for a hammer
  bell: () => human({
    dim: { sw: 10, hw: 4.6, ch: 21 }, scale: 1.03, ...bootLeg('#4b3d30', LEATH2, 3.7),
    body: [robe([[11, -13], [9, -4], [8.4, 4], [10, 13], [8.6, 18], [3.6, 22]], '#6a4436', 0, 6, 0.16), tatter(9.6, -11, 6, '#4d3027', 9), robe([[9.4, 1.4], [9.8, 3], [9.4, 4.8]], LEATH, 0.1, 1, 0), slab([8.6, -5, 0], [1.4, 17, 9], LEATH, 0, Q(0, 0, 0.12)), limb([-1, 23, -19], [-1, 23, 19], 1.7, 1.7, WOOD), [-17, -12, 12, 17].map((z, i) => [limb([-1, 23, z], [-1, 19, z], 0.4, 0.4, LEATH2, 0, 4), bellAt(-1, 19, z, i % 3 ? 4.4 : 3.4)]), slab([9.6, 11, 0], [1.6, 8, 1.8], '#ffe07a', 1.7), slab([9.6, 11, 0], [1.6, 1.8, 7], '#ffe07a', 1.7)],
    head: [ball([0, 4.6, 0], [4.9, 5.6, 4.7], '#a8866c'), limb([0, 7, 0], [-0.4, 10.6, 0], 5.5, 4.6, FELT, 0, 10), ball([-0.6, 10.6, 0], [4.7, 2.6, 4.5], FELT), limb([0, 6.4, 0], [0, 7.6, 0], 6.4, 5.9, '#33271f', 0, 12), mirror(s => [ball([0, 4.6, s * 4.8], [2.4, 3.2, 1.6], BRONZE, 0.8), ball([4.5, 5, s * 1.7], [0.6, 0.7, 0.8], '#ffe9a8', 2)]), ball([3.8, 0.8, 0], [2.6, 3.4, 3.8], '#5b4636')],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.9, 3.4, '#6a4436'), ball([0, 1, s * 1.4], [4.8, 4, 4.6], LEATH)], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 3.5, 3.2, '#a8866c'), limb([0, -4, 0], [0, -l + 1, 0], 3.8, 3.8, LEATH), ball([0, -l - 0.8, 0], 2.7, LEATH2)],
    right: [limb([-12, -12, 0], [21, -12, 0], 1.4, 1.4, WOOD), part(tube(0.55, 12), [25, -12, 0], Q(0, 0, -1.57), [8, 13, 8], BRONZE, 0.9), limb([31, -12, 0], [33, -12, 0], 8, 9.4, BRONZE, 0.9, 12), limb([33, -12, 0], [36, -12, 0], 2, 2.6, IRON2, 0.8), limb([18, -12, 0], [19.4, -12, 0], 5, 5, '#ffe07a', 1.6, 10)]
  }),
  // Lamplighter: night-watch coat, tall hat, and a pole with a green flame
  lamp: () => human({
    dim: { sw: 7.6, hw: 3.6, leg: 14, shin: 15, hip: 29 }, ...bootLeg('#2b302e', '#1f2321', 2.8),
    body: [robe([[11.4, -19], [8.6, -9], [6.6, 0], [6.8, 8], [7.6, 14], [6, 18], [2.7, 21]], TEALC, 0, 5, 0.22), tatter(10.4, -17, 6, '#233a38', 9), robe([[9.6, 11], [8.2, 15], [3.6, 20.4]], '#233a38', 0, 6, 0.14), slab([6.8, 2, 0], [1, 15, 2], PAPER), [4, 0, -4].map(y => ball([7.6, y + 4, 2], 0.8, BRONZE, 0.9)), limb([-6, 2, 8], [-6, -5, 8], 3.2, 3.2, IRON2, 0.7, 7), ball([-6, 3, 8], 1.4, '#5fe8b0', 1.8), slab([0, 5, 0], [14, 1.8, 15], LEATH2, 0, Q(0.5, 0, 0))],
    head: [ball([0, 4.4, 0], [4.4, 5.4, 4.3], '#20201f'), mask(2.4, 4.2, 4, '#5fe8b0', 0.1, '#c9c2ae'), limb([0, 7.6, 0], [0, 8.8, 0], 8.4, 8, '#1e2b2a', 0, 14), limb([0, 8.6, 0], [-1.6, 20, 0], 5, 5.6, '#1e2b2a', 0, 12), limb([-0.1, 9.4, 0], [-0.4, 11.4, 0], 5.3, 5.3, '#5a8a72', 0, 12), limb([0.5, 14, 5.4], [1.4, 22, 6], 0.7, 0.3, PAPER, 0, 4)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.1, 2.7, TEALC)], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 2.8, 3.6, TEALC), limb([0, -l + 2.6, 0], [0, -l + 0.8, 0], 3.8, 3.8, '#5a8a72'), ball([0, -l - 0.8, 0], 1.9, '#20201f')],
    right: [limb([-24, -12, 0], [26, -12, 0], 1.1, 1.1, WOOD), limb([26, -12, 0], [29, -12, 0], 2.2, 3, IRON, 0.8, 7), chainOf([[24, -12, 0], [28, -7, 0], [33, -6, 0]], 0.9, 0.5, IRON, 0.8), ball([32.4, -12, 0], [4.2, 2.6, 2.6], '#5fe8b0', 2), ball([35.8, -12, 0], [3, 1.4, 1.4], '#dcfff0', 2)],
    left: [limb([0, -12, 0], [0, -15, 0], 0.4, 0.4, IRON, 0.7, 4), limb([0, -15, 0], [0, -17, 0], 1, 3.6, IRON2, 0.8, 6), limb([0, -17, 0], [0, -23, 0], 3, 3, '#8dffd0', 1.9, 6), limb([0, -23, 0], [0, -24.4, 0], 3.8, 3.8, IRON2, 0.8, 6)]
  }),
  // Scrivener: a clerk wrapped in struck-out pages, with a pen as long as a spear
  scriv: () => human({
    dim: { sw: 7.4, hw: 3.4 }, ...bootLeg('#29243a', '#1d1a28', 2.7),
    body: [robe([[10.6, -20], [8.2, -10], [6.2, -1], [6.2, 7], [7.2, 13], [5.6, 18], [2.6, 21]], INKC, 0, 7, 0.2), tatter(9.6, -18, 7, '#2a2240', 10), [0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.05 + 0.3, y = -3 - (i % 3) * 5; return [slab([Math.cos(a) * 8.6, y, Math.sin(a) * 8.6], [0.8, 9, 6], PAPER, 0, Q(0, -a, 0.16)), slab([Math.cos(a) * 9.2, y + 1.6, Math.sin(a) * 9.2], [0.7, 0.9, 4.4], '#5a4a8a', 0, Q(0, -a, 0.16))]; }), robe([[8.8, 13], [7.6, 16], [3.2, 20.6]], PAPER, 0, 9, 0.1), slab([-7.6, 6, 0], [4.4, 13, 10], '#5a2f38'), slab([-7.6, 6, 0], [3.6, 11.8, 10.6], PAPER), limb([5, 0, 6.6], [5, -5, 6.6], 2.2, 2.6, '#1a1626', 0.8, 8), ball([5, 0.6, 6.6], 1.3, '#b18cff', 2)],
    head: [ball([0, 4.6, 0], [4.4, 5.6, 4.4], '#8d857a'), ball([-1.4, 6, 0], [4.6, 5.4, 4.8], '#211c2e'), slab([3.9, 5.6, 0], [1.6, 2.6, 8.2], PAPER), mirror(s => ball([4.9, 5.6, s * 1.8], [0.6, 0.8, 1.1], '#c9adff', 2)), limb([-1, 10, 0], [-6, 12, 0], 3, 1.2, '#211c2e'), chainOf([[-2, 9, 4.4], [-7, 14, 6], [-13, 16, 6]], 0.8, 1.6, '#e7e0ff'), limb([0, 1.4, 0], [0, -0.6, 0], 3.4, 4, '#211c2e')],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.9, 2.6, INKC)], fore: (s, l) => [limb([0, 1, 0], [0, -l + 2, 0], 2.7, 3.2, INKC), limb([0, -l + 3, 0], [0, -l + 1.4, 0], 3.4, 3.2, PAPER), ball([0, -l - 0.4, 0], 1.9, '#4a3a6a')],
    right: [limb([-20, -11.5, 0], [18, -11.5, 0], 1, 1.2, '#1f1a2c', 0.5), limb([18, -11.5, 0], [21, -11.5, 0], 2, 2, GOLD, 0.9, 7), slab([26, -11.5, 0], [10, 1, 5], '#c4c8d0', 1), limb([30, -11.5, 0], [40, -11.5, 0], 2.5, 0.1, '#c4c8d0', 1, 4), limb([28, -11.2, 0], [40, -11.2, 0], 0.5, 0.2, '#b18cff', 2, 4), [-1, 1].map(s => slab([-20, -11.5, s * 2.2], [15, 0.6, 4], '#cfc4ec', 0, Q(0, s * 0.18, 0)))],
    left: [slab([2, -12.6, 0], [9, 1.6, 12], '#5a2f38', 0, Q(0, 0, 0.3)), slab([2.2, -11.6, 0], [8, 0.7, 11], PAPER, 0, Q(0, 0, 0.3))]
  }),
  Zbell: () => prop(mirror(s => limb([0, 0, s * 15], [0, 34, s * 7], 1.8, 1.4, WOOD, 0, 6)), limb([0, 34, -10], [0, 34, 10], 1.8, 1.8, WOOD), slab([0, 9, 0], [2, 2, 25], WOOD), bellAt(0, 33, 0, 9.4), limb([0, 23, 0], [0, 22, 0], 7, 7, '#ffe07a', 1.7, 12)),
  Zlamp: () => prop(limb([0, 0, 0], [0, 3, 0], 6, 4, IRON2, 0.6, 7), limb([0, 3, 0], [0, 27, 0], 1.3, 1.1, IRON2, 0.7, 6), limb([0, 27, 0], [0, 29, 0], 3, 5, IRON2, 0.8, 6), limb([0, 29, 0], [0, 39, 0], 3.6, 4.4, '#8dffd0', 1.95, 6), [0, 1, 2].map(i => limb([Math.cos(i * 2.1) * 4.6, 29, Math.sin(i * 2.1) * 4.6], [Math.cos(i * 2.1) * 5, 39, Math.sin(i * 2.1) * 5], 0.5, 0.5, IRON, 0.8, 4)), limb([0, 39, 0], [0, 45, 0], 6.4, 0.6, IRON2, 0.8, 6))
});

/* ---------- Ground effects ---------- */
const ZCOL = { bell: '#ffe07a', lamp: '#5fe8b0', sand: '#e8d39a', spore: '#a8f04a', page: '#b18cff', blot: '#6a4bb8', note: '#ffe07a', arc: '#ffe07a' };
const circle = (x, y, r, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
const ZDRAW = {
  bell(z, a) { circle(z.x, z.y, 22, rgba('#ffe07a', 0.7 * a), 2.5); const k = P.beat / beatLen(); circle(z.x, z.y, 22 + 60 * k, rgba('#ffe07a', (1 - k) * 0.35 * a), 2); },
  lamp(z, a) { circle(z.x, z.y, 19, rgba('#5fe8b0', 0.8 * a), 2.5); if (z.t < 4) circle(z.x, z.y, 27, rgba('#5fe8b0', 0.25 + 0.25 * Math.sin(gameT * 12)), 2); },
  sand(z, a, inn) { const c = '#e8d39a', f = 1 - z.t / z.m; g.fillStyle = rgba(c, 0.1 * a); g.beginPath(); g.arc(z.x, z.y, z.r * inn, 0, TAU); g.fill(); g.fillStyle = rgba(c, 0.34 * a); g.beginPath(); g.arc(z.x, z.y, z.r * f, 0, TAU); g.fill(); circle(z.x, z.y, z.r * inn, rgba(c, 0.9 * a), 3); for (let i = 0; i < 14; i++) { const q = (gameT * 1.1 + i * 0.37) % 1, b = i * 2.4 + z.seed; g.fillStyle = rgba(c, 1 - q); g.fillRect(z.x + Math.cos(b + q * 2) * z.r * (1 - q) - 2, z.y + Math.sin(b + q * 2) * z.r * (1 - q) - 2, 4, 4); } },
  spore(z, a, inn) { for (let i = 0; i < 3; i++) { blob(z.x, z.y, z.r * (1 - i * 0.26) * inn, z.seed + i * 3 + gameT * 0.3); g.fillStyle = rgba('#a8f04a', 0.13 * a); g.fill(); } blob(z.x, z.y, z.r * inn, z.seed + gameT * 0.3); g.strokeStyle = rgba('#a8f04a', 0.6 * a); g.lineWidth = 2; g.stroke(); },
  page(z, a, inn) { const s = z.r * 0.8 * inn; g.save(); g.translate(z.x, z.y); g.rotate(z.seed); g.fillStyle = rgba('#ded4ba', 0.34 * a); g.fillRect(-s, -s, s * 2, s * 2); g.strokeStyle = rgba('#b18cff', 0.9 * a); g.lineWidth = 3; g.strokeRect(-s, -s, s * 2, s * 2); for (let i = 0; i < 8; i++) { const y = -s * 0.8 + i * s * 0.23, w = s * (1.2 + ((i * 5) % 4) * 0.12) * Math.min(1, Math.max(0, z.age * 1.6 - i * 0.25)); line([-s * 0.8, y, -s * 0.8 + w, y], rgba('#5a3fa0', 0.85 * a), 4); } g.restore(); circle(z.x, z.y, z.r * inn, rgba('#b18cff', 0.4 * a), 2); },
  blot(z, a, inn) { blob(z.x, z.y, z.r * inn, z.seed, 30, 0.3); g.fillStyle = rgba('#1c1430', 0.7 * a); g.fill(); g.strokeStyle = rgba('#b18cff', 0.8 * a); g.lineWidth = 2.5; g.stroke(); },
  arc(z) { const f = z.t / z.m, r = z.r * (z.back ? 0.25 + f * 0.75 : 1 - f * 0.75); g.lineCap = 'butt'; for (const [c, w] of [[rgba(z.col || '#ffe07a', f * 0.6), 20], [rgba('#fff6c8', f), 6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(z.x, z.y, r, z.a - z.half, z.a + z.half); g.stroke(); } },
  note() {}
};
/** Ground marks that belong to a hero rather than a zone. */
function kitGround() {
  if (P.keeps) { const k = P.beat / beatLen(), on = onBeat(); circle(P.x, P.y, 25 + (1 - k) * 46, rgba(on ? '#ffffff' : '#ffe07a', 0.25 + k * 0.65), on ? 4 : 2.5); if (on) circle(P.x, P.y, 30, 'rgba(255,246,200,.8)', 3); }
  if (mine('lamp').length || (cb('vespers') && P.night > 0)) { const w = lampWeb(), n = P.night > 0 ? 1.6 : 1; for (const t of w.tri) { g.beginPath(); for (const q of t) g.lineTo(q.x, q.y); g.closePath(); g.fillStyle = rgba('#5fe8b0', (0.1 + Math.sin(gameT * 5) * 0.02) * n); g.fill(); } for (const [a, b] of w.ln) { line([a.x, a.y, b.x, b.y], rgba('#1f6a50', 0.7), 10); line([a.x, a.y, b.x, b.y], rgba('#5fe8b0', 0.8), 4 * n); for (let i = 0; i < 5; i++) { const q = (gameT * 0.4 + i / 5) % 1; g.fillStyle = '#dcfff0'; g.fillRect(lerp(a.x, b.x, q) - 3, lerp(a.y, b.y, q) - 3, 6, 6); } } }
  if (P.spin > 0) { const r = 130 * P.st.area * spinReach(); circle(P.x, P.y, r, 'rgba(255,217,168,.35)', 3); }
  if (P.red > 0) circle(P.x, P.y, 34, `rgba(224,48,74,${0.5 + Math.sin(gameT * 9) * 0.2})`, 3); if (P.stand > 0) circle(P.x, P.y, 34, 'rgba(255,176,107,.8)', 4); if (P.carbon > 0) circle(P.x, P.y, 40, 'rgba(177,140,255,.6)', 2);
  fuseGround(); twistGround(); oathGround(); tieGround();
}
const NAMES6 = ['MARTEN', 'ALDITH', 'OSWINE', 'HESTER', 'ROWENA', 'TOBIAS', 'EDMUND', 'ISOLDE'];
/** Things drawn above the 3D figures. */
function kitOver() {
  for (const e of foes) if (e.let > 0 && !e.dead && inView(e.x, e.y)) label(NAMES6[Math.floor(e.seed) % NAMES6.length].slice(0, e.let), IX(e.x, e.y), IY(e.x, e.y, e.boss ? 120 : 52 + e.r), 13, e.let >= 5 ? '#ffffff' : '#c9adff', 'center', SERIF);
  if (P.orbit > 0) for (let i = 0; i < P.orbitN; i++) { const q = orbitAt(i), X = IX(q.x, q.y), Y = IY(q.x, q.y, 24); glow(X, Y, 22, '#ffe07a', 0.7); oval(X, Y, 6, 4.6, '#ffe07a', 1.5, INK, -0.4); line([X + 5, Y - 1, X + 5, Y - 17, X + 11, Y - 12], '#fff6c8', 2); }
  if (P.spin > 0) { const r = 126 * P.st.area * spinReach(); for (let k = 0; k < 2; k++) { const a = -gameT * 15 + k * Math.PI; for (let i = 2; i < 9; i++) { const q = i / 9, x = P.x + Math.cos(a) * r * q, y = P.y + Math.sin(a) * r * q; oval(IX(x, y), IY(x, y, 26), 3.6, 2.4, '#aeaca8', 1.2); } const x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; glow(IX(x, y), IY(x, y, 24), 26, '#ff9d4d', 0.6); oval(IX(x, y), IY(x, y, 24), 9, 9, '#95938f', 2); } }
  for (const z of zones) if (z.type === 'note') for (const [a, b] of noteLines(z)) { const w = (z.flare > gameT ? 2.4 : 1) * Math.min(1, z.t * 3) * (5 + Math.sin(gameT * 30) * 1.5), p = [IX(a.x, a.y), IY(a.x, a.y, 24), IX(b.x, b.y), IY(b.x, b.y, 24)]; line(p, 'rgba(160,122,60,.7)', w * 2.4); line(p, '#ffe07a', w * 1.2); line(p, '#fffbe6', w * 0.5); }
  for (const z of zones) if (z.type === 'sand') { const X = IX(z.x, z.y), Y = IY(z.x, z.y), w = 13 * Math.min(1, z.age * 4) * Math.min(1, z.t * 3 + 0.3); g.fillStyle = 'rgba(232,211,154,.55)'; g.fillRect(X - w, Y - 300, w * 2, 300); g.fillStyle = 'rgba(255,244,210,.8)'; g.fillRect(X - w * 0.35, Y - 300, w * 0.7, 300); }
  fuseOver(); twistOver(); oathOver(); tieOver();
  for (const z of zones) if (z.type === 'spore') for (let i = 0; i < 6; i++) { const a = i * 1.05 + z.seed + gameT * 0.5, x = z.x + Math.cos(a) * z.r * 0.5, y = z.y + Math.sin(a) * z.r * 0.5; glow(IX(x, y), IY(x, y, 22), z.r * 0.45, '#a8f04a', 0.22 * Math.min(1, z.t)); }
}
/** Shots with their own shape. Returns true when it has drawn one. */
function kitShot(s) {
  if (s.kind === 'wave') { const f = clamp(s.life * 4, 0, 1); planeAt(20, () => { g.lineCap = 'butt'; for (let i = 0; i < 3; i++) { g.strokeStyle = rgba(i ? s.col : '#fffbe6', f * (1 - i * 0.3)); g.lineWidth = 5 - i; g.beginPath(); g.arc(s.x - Math.cos(s.a) * (22 + i * 11), s.y - Math.sin(s.a) * (22 + i * 11), 28, s.a - 0.85, s.a + 0.85); g.stroke(); } }); return true; }
  if (twistShotArt(s) || needleArt(s)) return true;
  if (s.kind === 'moth') { const X = IX(s.x, s.y), Y = IY(s.x, s.y, 26 + Math.sin(gameT * 9 + s.y) * 4), f = Math.abs(Math.sin(gameT * 26 + s.x)) * 5 + 2; glow(X, Y, 20, '#ffb45a', 0.7); poly([X, Y, X - 8, Y - f, X - 7, Y + 3], '#ffe2a0', 1, INK); poly([X, Y, X + 8, Y - f, X + 7, Y + 3], '#ffe2a0', 1, INK); return true; }
  return false;
}

/* ---------- Icons, drawn in a 28 unit square around 0,0 ---------- */
const NEWICON = {
  sand: (L, A, c) => { poly([-10, -12, 10, -12, 2, 0, 10, 12, -10, 12, -2, 0], 'rgba(0,0,0,0)', 2.6, c); poly([-7, 11, 7, 11, 0, 3], c, 0); L([0, -4, 0, 6], 2); },
  clock: (L, A, c) => { A(0, 0, 13); for (let i = 0; i < 4; i++) L([Math.cos(i * 1.57) * 10, Math.sin(i * 1.57) * 10, Math.cos(i * 1.57) * 13, Math.sin(i * 1.57) * 13], 3); L([-3, -5, -3, 5], 3.5); L([3, -5, 3, 5], 3.5); },
  split: (L, A, c) => { for (const [x, a] of [[5, 1], [-6, 0.5]]) { g.globalAlpha *= a; oval(x, -7, 4.5, 5, c, 0); poly([x - 6, 13, x - 4, 0, x + 4, 0, x + 6, 13], c, 0); } },
  crash: (L) => { for (const x of [-9, -3, 3, 9]) L([x, -12, x, 8], 3); L([-12, -7, 12, -7], 3); L([-12, 2, 12, 2], 3); L([-13, 13, 13, 13], 2.5); },
  spin: (L, A, c) => { A(0, 0, 11, 0.4, 2.7, 3.5); A(0, 0, 11, 3.5, 5.8, 3.5); oval(11, 2, 4.5, 4.5, c, 0); oval(-11, -2, 4.5, 4.5, c, 0); },
  stand: (L, A, c) => { oval(0, 0, 4.5, 4.5, c, 0); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78, x = Math.cos(a), y = Math.sin(a); L([x * 15, y * 15, x * 8, y * 8], 3); } A(0, 0, 8, 0, TAU, 2); },
  spore: (L, A, c) => { oval(-5, 2, 7, 6, c, 0); oval(5, 3, 7, 6, c, 0); oval(0, -4, 7, 6, c, 0); for (const [x, y] of [[-10, -9], [9, -10], [12, 11], [-11, 12]]) oval(x, y, 1.8, 1.8, c, 0); },
  vine: (L, A, c) => { L([-10, 13, -2, 4, 4, 5, 6, -3, 1, -8, 4, -13], 3.2); poly([-3, 4, -11, 1, -7, -5], c, 0); poly([6, -3, 14, -3, 10, 4], c, 0); },
  bitter: (L, A, c) => { poly([-9, -8, 9, -8, 6, 12, -6, 12], 'rgba(0,0,0,0)', 2.8, c); poly([-7, -1, 7, -1, 5, 10, -5, 10], c, 0); A(10, 0, 4, -1.4, 1.4, 2.5); L([-3, -13, -1, -10], 2); L([3, -14, 3, -10], 2); },
  toll: (L, A, c) => { bellIcon(c, -4, 0, 0.8); A(3, 0, 8, -0.8, 0.8, 2.6); A(3, 0, 12, -0.8, 0.8, 2.6); },
  plant: (L, A, c) => { L([-11, 13, -8, -11, 8, -11, 11, 13], 2.8); bellIcon(c, 0, 1, 0.75); },
  peal: (L, A, c) => { oval(-10, 0, 3.5, 3.5, c, 0); for (const r of [9, 15, 21]) A(-10, 0, r, -0.7, 0.7, 3); },
  note: (L, A, c) => { L([-13, 0, 13, 0], 4); bellIcon(c, -9, 0, 0.45); bellIcon(c, 9, 0, 0.45); L([-4, -6, 4, -6], 1.6); L([-4, 6, 4, 6], 1.6); },
  hush: (L, A, c) => { bellIcon(c, 0, 0, 0.95); g.globalAlpha = 1; L([-13, 12, 13, -12], 3.4); },
  round: (L, A, c) => { A(0, 0, 11, 0, TAU, 1.6); for (let i = 0; i < 3; i++) { const a = i * 2.09 - 1.57, x = Math.cos(a) * 11, y = Math.sin(a) * 11; oval(x, y, 4, 3.4, c, 0); L([x + 3.4, y, x + 3.4, y - 8], 1.8); } },
  cresc: (L, A, c) => { oval(0, 0, 3.5, 3.5, c, 0); A(0, 0, 7, 0, TAU, 2); A(0, 0, 10.5, 0, TAU, 2.6); A(0, 0, 14.5, 0, TAU, 3.4); },
  halfstep: (L, A, c) => { oval(-7, 8, 5, 4, c, 0); L([-2.5, 8, -2.5, -9, 5, -5], 2.8); poly([4, 2, 13, 7, 4, 12], c, 0); },
  taper: (L, A, c) => { L([-11, 11, 1, -1], 4.5); poly([1, -1, 3, -10, 11, -12, 9, -4], c, 0); },
  lamp: (L, A, c) => { lampIcon(c, 0, 0, 1); },
  snuff: (L, A, c) => { lampIcon(c, 0, 1, 0.6); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; L([Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * 14, Math.sin(a) * 14], 2.6); } },
  drawn: (L, A, c) => { oval(10, -9, 3, 3, c, 0); for (const [x, y] of [[-12, -10], [-12, 4], [0, 13]]) { L([x, y, lerp(x, 10, 0.7), lerp(y, -9, 0.7)], 3); } },
  moths: (L, A, c) => { for (const [x, y, s] of [[-5, 5, 1], [6, -6, 0.8]]) { poly([x, y, x - 8 * s, y - 7 * s, x - 7 * s, y + 5 * s], c, 0); poly([x, y, x + 8 * s, y - 7 * s, x + 7 * s, y + 5 * s], c, 0); } },
  wick: (L, A, c) => { lampIcon(c, 8, 0, 0.55); A(-4, 2, 8, 2, 4.6, 2.8); poly([-3, -10, 3, -5, -4, -2], c, 0); L([-13, 12, -6, 12], 2); },
  night: (L, A, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 12, 0.6, 5.2); g.arc(6, -3, 9.5, 4.9, 1, true); g.fill(); oval(9, 9, 2, 2, c, 0); oval(11, -9, 1.6, 1.6, c, 0); },
  smoke: (L, A, c) => { A(-6, 6, 5, 0, TAU, 2.6); A(1, -1, 4, 0, TAU, 2.4); poly([3, -11, 14, -4, 5, 3], c, 0); },
  nib: (L, A, c) => { poly([13, -13, 5, 3, -3, -5], c, 0); L([-13, 13, 1, -1], 3); },
  strike: (L, A, c) => { g.globalAlpha *= 0.6; for (const y of [-8, 0, 8]) L([-11, y, 11, y], 2.4); g.globalAlpha = 1; L([-13, 10, 13, -10], 4.4); },
  print: (L, A, c) => { poly([-9, -13, 5, -13, 10, -8, 10, 13, -9, 13], 'rgba(0,0,0,0)', 2.6, c); for (const y of [-6, -1, 4, 9]) L([-5, y, 6, y], 1.8); },
  blot: (L, A, c) => { oval(0, 2, 9, 8, c, 0); for (const [x, y, r] of [[-11, -6, 3], [9, -9, 3.5], [12, 6, 2], [-9, 11, 2.4], [0, -11, 2]]) oval(x, y, r, r, c, 0); },
  carbon: (L, A, c) => { g.strokeStyle = c; g.lineWidth = 2.6; g.strokeRect(-11, -12, 14, 18); g.fillStyle = c; g.fillRect(-3, -5, 14, 18); },
  redink: (L) => { poly([0, -13, 8, 2, 6, 10, 0, 13, -6, 10, -8, 2], '#ff5a6e', 0); },
  final: (L, A, c) => { L([-12, 6, -7, -8, -3, 6, 1, -8, 6, 4, 12, -4], 2.8); L([-13, 12, 13, 12], 3.4); },
  margin: (L, A, c) => { L([-10, -13, -10, 13], 2.4); poly([2, -8, 14, 0, 2, 8], c, 0); L([-5, 0, 3, 0], 3); }
};
function bellIcon(c, x, y, s) { poly([-3, -12, 3, -12, 7, 4, 11, 9, -11, 9, -7, 4].map((v, i) => (i % 2 ? y : x) + v * s), c, 0); oval(x, y + 11.5 * s, 2.8 * s, 2.8 * s, c, 0); }
function lampIcon(c, x, y, s) { poly([-7, -6, 7, -6, 5, 9, -5, 9].map((v, i) => (i % 2 ? y : x) + v * s), 'rgba(0,0,0,0)', 2.4, c); poly([-9, -7, 9, -7, 0, -14].map((v, i) => (i % 2 ? y : x) + v * s), c, 0); oval(x, y + 2 * s, 2.6 * s, 4.4 * s, c, 0); line([x - 7 * s, y + 12 * s, x + 7 * s, y + 12 * s], c, 2.6); }
const OLDICON = { chrono: ['shard', 'stasis', 'lance', 'rewind', 'blink'], warden: ['flail', 'anchor', 'well', 'bulwark', 'rush'], blight: ['acid', 'frost', 'fire', 'raise', 'vapour'] };
/** Icon of any ability in the current 2D context. */
function abilityIcon(id, c) {
  const f = NEWICON[id]; if (!f) return firstIcon(ABIL[id].cls, OLDICON[ABIL[id].cls].indexOf(id), c);
  f((p, w = 3) => line(p, c, w), (x, y, r, a = 0, b = TAU, w = 3) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); }, c);
}
/** Fill the little icon canvases inside menus. */
function paintIcons() { const keep = g; uiEl.querySelectorAll('canvas[data-ab]').forEach(c => { const id = c.dataset.ab; g = c.getContext('2d'); g.setTransform(c.width / 34, 0, 0, c.width / 34, c.width / 2, c.height / 2); g.clearRect(-17, -17, 34, 34); abilityIcon(id, c.dataset.off ? '#7b7772' : CLASSES[ABIL[id].cls].col); }); uiEl.querySelectorAll('canvas[data-slot]').forEach(c => { g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, c.width / 2, c.height / 2); g.clearRect(-99, -99, 198, 198); slotIcon(c.dataset.slot, c.width * 0.3, c.dataset.col); }); g = keep; paintArt(); }
