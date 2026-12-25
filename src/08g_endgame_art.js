/* =====================================================================
   8g. ART for the endgame keepers: three Atlas Guardians, four Erased Lords,
   the Unwritten in both forms, Hale's ghost riders and the hero's own Remnant.
   Models only. Nothing in the game spawns them yet.
   ===================================================================== */
const VEIN = '#ff8420', RAIN = '#5aa6d8', RAIN2 = '#8fdff0', FROST = '#cfe6ee', FROST2 = '#8fb4c8', VOID = '#0b0a10', RED = '#ff4a5e';
/** A ring facing +X, or part of one. */
const hoop = (x, y, z, r, w, col, m = 0, n = 24, from = 0, to = 1) => Array.from({ length: Math.round(n * (to - from)) }, (_, i) => { const a = (from + i / n) * TAU, b = (from + (i + 1) / n) * TAU; return limb([x, y + Math.cos(a) * r, z + Math.sin(a) * r], [x, y + Math.cos(b) * r, z + Math.sin(b) * r], w, w, col, m, 5); });
/** Strokes that read as writing but spell nothing. */
const glyph = (x, y, z, s, col, seed, m = 2) => [0, 1, 2, 3].map(i => { const a = hash2(seed, i) * 4 | 0, u = (hash2(seed + 3, i) - 0.5) * s, v = (hash2(seed + 7, i) - 0.5) * s; return a < 2 ? slab([x, y + u, z], [0.7, s * 0.16, s * 0.8], col, m) : slab([x, y, z + v], [0.7, s, s * 0.16], col, m, a === 3 ? Q(0.5, 0, 0) : null); });
const icicles = (r, y, len, n, col = FROST, seed = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + seed, l = len * (0.5 + hash2(i, seed + 5) * 0.7); return limb([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r * 1.03, y - l, Math.sin(a) * r * 1.03], 1.5, 0.05, col, 0.9, 5); });

/** A horse facing +X, standing on y = 0. The rain one runs off at the hooves. */
const steed = (c1, c2, m) => [
  ball([0, 37, 0], [21, 10.5, 9.4], c1, m), ball([15, 39, 0], [10, 12, 9], c1, m), ball([-17, 39, 0], [10, 11, 9.4], c1, m),
  chainOf([[18, 42, 0], [28, 55, 0], [33, 64, 0]], 8.4, 4.8, c1, m), limb([32, 65, 0], [46, 55, 0], 5, 2.9, c1, m, 7), ball([33, 65, 0], [5.4, 5, 4.4], c1, m),
  mirror(s => [limb([31, 68, s * 2.6], [30, 75, s * 3.4], 1.6, 0.2, c1, m, 4), ball([38, 64, s * 3.7], [1.3, 1.1, 0.8], '#ffffff', 2)]),
  Array.from({ length: 9 }, (_, i) => { const k = i / 8, x = lerp(31, 13, k), y = lerp(70, 48, k); return limb([x, y, 0], [x - 13 - (i % 3) * 4, y - 2 - (i % 2) * 7, (i % 2 ? 1 : -1) * 4], 2.4, 0.1, c2, 2, 4); }),
  [-3, -1, 1, 3].map(i => chainOf([[-25, 43, i * 0.6], [-37, 38, i * 1.8], [-44 - Math.abs(i) * 2, 20, i * 3]], 2.8, 0.1, c2, 2)),
  [[16, 5, 13, 24, 9], [14, -5, 19, 26, 14], [-16, 5, -25, 19, -20], [-18, -5, -13, 18, -12]].map(l => [limb([l[0], 34, l[1]], [l[2], l[3], l[1]], 5, 3, c1, m), limb([l[2], l[3], l[1]], [l[4], 5, l[1]], 3, 2, c1, m), [0, 1, 2].map(i => limb([l[4] + i * 2 - 2, 6, l[1] + i - 1], [l[4] - 5 + i * 4, 0, l[1] + (i - 1) * 3], 1.4, 0.2, c2, 2, 4))])
];
const rider = (o = {}) => human({
  scale: o.scale || 1.5, dim: { hip: 46, leg: 13, shin: 14, sw: 10, hw: 9.4 },
  leg: (s, l) => [limb([0, 1, 0], [5, -l, s * 1.5], 4.6, 3.8, o.plate, 0.7)], shin: (s, l) => [limb([5, 1, s * 1.5], [2, -l, s * 1.5], 3.8, 3, o.plate2, 0.7), ball([5, 0, s * 1.5], 4, o.plate, 0.8), slab([4.5, -l, s * 1.5], [9, 2.6, 4.4], o.plate2, 0.7)],
  body: [ball([0, 4, 0], [8.4, 8, 9], o.plate2, 0.6), ball([1, 13, 0], [9.6, 9, 11], o.plate, 0.8), robe([[12, -9], [10, -2], [8.4, 3]], o.cloth, 0, 6, 0.24), limb([0, 2, 0], [0, 4, 0], 9, 9, LEATH2, 0, 12), limb([9.2, 18, -4], [10.2, 7, 4], 0.9, 0.5, o.glow, 2, 4),
    [-3, -2, -1, 0, 1, 2, 3].map(i => chainOf([[-6, 19, i * 3], [-17, 8 + Math.abs(i), i * 4.4], [-30 - (i & 1) * 5, 0 - (i & 1) * 4, i * 5.4]], 3.6, 0.6, i % 2 ? o.cloth : o.cloth2))],
  head: [limb([0, -1, 0], [0, 7, 0], 5.6, 5.8, o.plate, 0.8, 9), ball([0, 7.4, 0], [5.8, 5.4, 5.6], o.plate, 0.8), slab([5.2, 5.6, 0], [2, 1.7, 7.6], VOID), slab([5.7, 5.6, 0], [1.8, 0.9, 6.4], o.glow, 2), limb([5.8, 9.6, -2.4], [6, 1.4, 2.4], 0.6, 0.4, o.glow, 2, 4), Array.from({ length: 6 }, (_, i) => limb([-1 - i, 12.4 - i * 0.7, 0], [-9 - i * 2, 18 - i * 3.4, (i % 2 ? 2 : -2)], 1.8, 0.1, o.crest, 0.2, 4))],
  arm: (s, l) => [ball([0, 1, s * 1.6], [6, 5.2, 6], o.plate, 0.8), limb([0, 0, 0], [0, -l, 0], 3.8, 3.2, o.plate2, 0.6)], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 3.4, 3.8, o.plate, 0.8), ball([0, -l - 0.6, 0], 2.8, o.plate2, 0.6)],
  right: [limb([-20, -12, 0], [44, -12, 0], 1.7, 1.3, WOOD), limb([4, -12, 0], [9, -12, 0], 5.6, 2, o.plate, 0.8, 9), limb([44, -12, 0], [60, -12, 0], 3.6, 0.05, o.tip, 1.7, 4), [0, 1, 2].map(i => limb([40 - i * 5, -12, 0], [30 - i * 5, -17 - i, (i - 1) * 3], 1.4, 0.1, o.glow, 1.8, 4))],
  extra: [J('horse', null, [0, 0, 0], o.horse)]
});

/** Pages, or what is left of them, drifting round a body. */
const drift = (n, r0, r1, y0, y1, seed, col) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + seed, r = lerp(r0, r1, hash2(i, seed + 1)), s = 0.6 + hash2(i, seed + 4) * 0.8; return slab([Math.cos(a) * r, lerp(y0, y1, hash2(i, seed + 9)), Math.sin(a) * r], [0.7, 9 * s, 7 * s], col(i), 0.1, Q(hash2(i, 3) * 2, a, hash2(i, 5) * 2)); });
const nameless = (o) => human({
  scale: o.scale, noLegs: true, dim: { hip: 44, sw: 14, ch: 28, arm: 17, fore: 19, hx: 4 },
  body: [robe([[2, -34], [8, -24], [6, -15], [12, -5], [9.6, 6], [12.6, 16], [13, 22], [5, 29]], o.skin, 0.12, 5, 0.3, 26), Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, y = -20 + i * 2.9, r = 11 + (i % 3) * 1.4; return slab([Math.cos(a) * r, y, Math.sin(a) * r], [0.9, 10, 7], i % 4 ? o.skin : o.skin2, 0.1, Q(0, -a, 0.3)); }),
    ball([9.6, 12, 0], [5, 10, 6], VOID), o.heart, Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return limb([12, 12 + Math.cos(a) * 9.6, Math.sin(a) * 6], [15.4, 12 + Math.cos(a) * (4 + i % 3), Math.sin(a) * 3], 1.4, 0.1, o.skin, 0.1, 4); }),
    mirror(s => [chainOf([[-4, 20, s * 10], [-12, 34, s * 27], [-2, 40, s * 40], [9, 30, s * 47]], 3.8, 1.8, o.skin2, 0.1), [-1, 0, 1].map(k => limb([9, 30, s * 47], [17, 22 + k, s * 47 + k * 4], 1.1, 0.1, o.skin2, 0.1, 4)), chainOf([[-4, 9, s * 9], [-10, 10, s * 25], [2, 1, s * 35], [13, -5, s * 33]], 3.2, 1.5, o.skin2, 0.1), [-1, 0, 1].map(k => limb([13, -5, s * 33], [20, -11, s * 33 + k * 3.6], 1, 0.1, o.skin2, 0.1, 4))])],
  head: o.head, arm: (s, l) => [ball([0, 0, 0], [5.4, 5, 5.4], o.skin, 0.1), limb([0, 0, 0], [0, -l, 0], 3.6, 2.6, o.skin, 0.1)], fore: (s, l) => [ball([0, 0, 0], 3, o.skin2, 0.1), limb([0, 0, 0], [0, -l, 0], 2.6, 2, o.skin, 0.1), fingers(l, o.skin, 11, 0.1)],
  extra: [J('orbit', null, [0, 46, 0], o.orbit), ...(o.halo ? [J('halo', 'body', [-16, 20, 0], o.halo)] : [])]
});

Object.assign(MODEL, {
  /* ---- Atlas Guardians ---- */
  // The Ink-Drinker: a throat with a belly under it. What it has swallowed still shines through the glass.
  boss_ink: () => human({
    scale: 1.95, dim: { hip: 21, leg: 9, shin: 12, arm: 15, fore: 17, sw: 14, hw: 8, ch: 29, hx: 2 }, ...bootLeg('#2b2540', '#1c182a', 5),
    body: [ball([3, 7, 0], [18, 17, 18], '#3f3a68', 1), ball([-2, 22, 0], [11, 9, 13], '#2b2540'), robe([[17, -8], [18.4, -3], [18, 1]], '#1c182a', 0.3, 9, 0.16), [[17, 10, 7, 5, '#ff8a3c'], [19.6, 3, -3, 5.6, '#8fdff0'], [13, 14, -10, 4.4, '#a8e04a'], [15.4, 0, 9, 3.6, '#e8566e'], [19, 12.6, -2, 3.2, '#ecca78']].map(b => [ball([b[0], b[1], b[2]], b[3], b[4], 2), ball([b[0] + b[3] * 0.62, b[1] + b[3] * 0.5, b[2]], b[3] * 0.28, '#ffffff', 2)]),
      [-0.9, 0, 0.9].map(a => chainOf([[-6, 26, Math.sin(a) * 14], [12, 21, Math.sin(a) * 18], [20 * Math.cos(a) + 3, 9, Math.sin(a) * 21], [12, -8, Math.sin(a) * 15]], 1.1, 1.1, BRONZE, 0.9)), Array.from({ length: 9 }, (_, i) => limb([-9, 24, (i - 4) * 2.6], [-22 + Math.abs(i - 4) * 1.6, 41 - Math.abs(i - 4) * 3, (i - 4) * 6], 0.9, 2.4, i % 2 ? '#6d6860' : CHALK, 0, 4))],
    head: [limb([-1, -5, 0], [1, 4, 0], 6, 7, '#2b2540'), limb([1, 3, 0], [6, 17, 0], 7, 13, '#3b3054', 0.2, 14), limb([6, 16.6, 0], [6.4, 17.8, 0], 13.4, 13.4, BRONZE, 0.9, 16), limb([6.2, 17, 0], [6.6, 18.4, 0], 11.4, 11.4, VOID, 0, 16), ball([6.8, 17.6, 0], [7.6, 1.8, 7.6], '#5a4a9a', 1.7), Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return limb([6.4 + Math.cos(a) * 12, 17.6, Math.sin(a) * 12], [6.6 + Math.cos(a) * 8, 22, Math.sin(a) * 8], 1.2, 0.1, CHALK, 0.1, 4); }), mask(7, 5.4, 5, '#9a7cd0'), [-7, -3, 4, 8].map((z, i) => limb([17, 16, z], [18, 6 - (i % 2) * 6, z * 1.05], 1.7, 0.5, '#1c182a', 0.8, 5))],
    arm: (s, l) => [ball([0, 0, s], [6, 5.4, 6], '#2b2540'), limb([0, 0, 0], [0, -l, 0], 4, 3, '#2b2540')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.2, 2.6, '#3b3054'), limb([0, -l * 0.5, 0], [0, -l, 0], 3.4, 3, '#14111c', 0.9), fingers(l, '#14111c', 9, 0.9)],
    right: [limb([-4, -18, 0], [22, -18, 0], 1.2, 1.2, BRONZE, 0.9), limb([25, -24, 0], [25, -16, 0], 4, 7, BRONZE, 0.9, 10), limb([25, -16.4, 0], [25, -15.6, 0], 6, 6, '#9a7cd0', 1.9, 10)]
  }),
  // The Hollow Bell-Ringer: the bell is the body. The hood above it is empty.
  boss_ringer: () => human({
    scale: 2, dim: { hip: 25, leg: 12, shin: 13, arm: 15, fore: 14, sw: 13, hw: 5, ch: 27, hx: 0 }, ...bootLeg('#33291f', '#221c16', 3),
    body: [robe([[19, -12], [17.4, -9], [14.4, -2], [12.6, 8], [11.4, 17], [7, 23], [1, 25]], BRONZE, 0.95, 1, 0, 28), [[18.8, -11], [15, -3], [12.6, 11], [11.4, 17]].map(r => limb([0, r[1], 0], [0, r[1] + 1.2, 0], r[0] + 0.7, r[0] + 0.4, '#6b4f26', 0.8, 26)), chainOf([[17.6, -11, -9.4], [15.2, -4, -6.6], [13, 1, -8.6], [12.6, 8, -5]], 1.1, 0.4, '#ffb45a', 2), limb([0, -4, 0], [0, -19, 0], 1.4, 1.8, IRON2, 0.8), ball([0, -21, 0], 5, IRON, 0.9),
      Array.from({ length: 8 }, (_, i) => { const a = (i - 3.5) * 0.3; return glyph(Math.cos(a) * 14 + 0.6, 4, Math.sin(a) * 14, 3.4, '#4d3a1c', i, 0.2); }), robe([[16, 15], [12.6, 20], [7, 26]], '#33291f', 0, 7, 0.2), tatter(14.6, 16, 14, '#2a221a', 12), limb([-9, 14, 0], [-13, 50, 0], 1.8, 1.6, WOOD), limb([-13, 48, -21], [-13, 48, 21], 1.7, 1.7, WOOD), [-18, 0, 18].map(z => [limb([-13, 48, z], [-13, 45, z], 0.5, 0.5, IRON, 0.8, 4), bellAt(-13, 45, z, z ? 5 : 3.6)])],
    head: [part(tube(0.62, 12), [0, 5, 0], null, [8.4, 13, 8], '#3a2f25'), limb([-2, 10, 0], [-9, 14, 0], 5, 0.4, '#3a2f25'), ball([3.6, 4.6, 0], [4.6, 5.6, 5], VOID), hoop(6.4, 4.8, 0, 5.8, 1.2, '#4d3d2f', 0, 14), ball([8, 6, 0], [0.7, 0.7, 0.7], '#ffb45a', 2)],
    arm: (s, l) => [ball([0, 1, s], [5.4, 4.8, 5.4], '#33291f'), limb([0, 0, 0], [0, -l, 0], 3.6, 3, '#33291f'), limb([0, -l + 2, 0], [0, -l - 1, 0], 4.4, 5, '#2a221a')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2, 1.8, BONE2), fingers(l, BONE, 5), limb([0, -l + 3, 0], [0, -l + 1, 0], 2.8, 2.8, BRONZE, 0.9)],
    right: [limb([-20, -15, 0], [32, -15, 0], 1.6, 1.6, WOOD), limb([32, -15, -11], [32, -15, 11], 6.6, 6.6, WOOD, 0, 10), [-11, 9].map(z => limb([32, -15, z], [32, -15, z + 2], 7.4, 7.4, BRONZE, 0.9, 10))], left: [limb([0, -15, 0], [0, -21, 0], 0.7, 0.7, IRON, 0.8, 4), bellAt(0, -20, 0, 8.4)]
  }),
  // The Ore-Golem: a seam that stood up, wearing the plates that were meant to hold it down
  boss_ore: () => human({
    scale: 2.1, dim: { hip: 25, leg: 11, shin: 14, arm: 15, fore: 16, sw: 19, hw: 8, ch: 25, hx: 7 },
    leg: (s, l) => [rock([0, -4, 0], [8, 9, 8], '#544d47'), rock([4, -7, s], [3, 4, 3], VEIN, 1.7)], shin: (s, l) => [rock([0, -5, 0], [7, 9, 7], '#4a4540'), slab([5.6, -4, 0], [2.4, 11, 9], IRON2, 0.9), rock([2, -l + 2, 0], [10, 4.4, 8], '#3e3a36')],
    body: [rock([0, 3, 0], [12, 10, 12], '#4a4540'), rock([1, 16, 0], [16, 13, 19], '#5c554e'), rock([-7, 25, 5], [11, 9, 12], '#4a4540'), rock([-5, 24, -10], [9, 8, 9], '#544d47'),
      slab([13.6, 17, 0], [4, 17, 20], IRON, 0.95, Q(0, 0, 0.12)), slab([12, 3, 0], [3.4, 9, 15], IRON2, 0.9, Q(0, 0, -0.14)), [[-8, 24], [8, 24], [-8, 10.6], [8, 10.6]].map(p => ball([15.4 + (p[1] > 20 ? -1 : 0.6), p[1], p[0]], 1.3, GOLD, 0.9)), chainOf([[16, 25, 3], [16.4, 19, -2], [17, 14, 3], [16.6, 9, 0]], 1, 0.6, VEIN, 2),
      Array.from({ length: 13 }, (_, i) => { const a = i * 1.9 + 0.6, c = Math.cos(a), s = Math.sin(a), y = 8 + (i * 7) % 24; return limb([c * 11, y, s * 14], [c * 19, y + 9, s * 24], 3, 0.2, i % 3 ? VEIN : '#ecca78', 1.75, 5); }), limb([-10, 26, -8], [-24, 48, -16], 1.6, 1.6, WOOD), chainOf([[-31, 41, -26], [-24, 48, -16], [-15, 48, -4]], 1.2, 2.2, IRON, 1), limb([-9, 31, 9], [-9, 40, 9], 0.8, 0.8, IRON2, 0.8, 4)],
    head: [rock([0, 3, 0], [7.4, 7, 7], '#544d47'), slab([5, 6.4, 0], [4, 5, 11], IRON2, 0.9), mask(5.4, 1.4, 4.4, VEIN), limb([4, 9, 0], [8, 9.4, 0], 3.4, 3.4, IRON, 0.9, 8), limb([8, 9.4, 0], [9, 9.5, 0], 2.7, 2.7, '#ffcf7a', 2, 8)],
    arm: (s, l) => [rock([0, 2, s * 2], [11, 9.4, 10.6], '#5c554e'), slab([1, 7, s * 4], [14, 3.4, 14], IRON, 0.95, Q(s * 0.35, 0, 0)), rock([0, -9, 0], [6, 8, 6], '#4a4540'), limb([1, 8, s * 6], [2, 18, s * 11], 3.2, 0.2, VEIN, 1.75, 5)],
    fore: (s, l) => [rock([0, -6, 0], [8, 10, 8], '#5c554e'), slab([6.6, -5, 0], [2.4, 11, 10], IRON2, 0.9), rock([1, -l - 1, 0], [9.4, 8.4, 9.4], '#4a4540'), [[8, -18, 3], [8, -14, -5], [4, -23, 0]].map(p => rock(p, 3, VEIN, 1.8))]
  }),
  /* ---- The four Erased Lords ---- */
  boss_hale: () => rider({ scale: 1.6, plate: '#77838f', plate2: '#3e4a5a', cloth: '#2c3f63', cloth2: '#22304a', glow: RAIN2, crest: '#dcd2b8', tip: '#dff6ff', horse: [steed('#3f6fa0', RAIN2, 1.2), limb([-10, 47, 0], [12, 47, 0], 8.4, 8.4, LEATH2, 0, 8), slab([33, 62, 0], [3, 3, 11], IRON2, 0.8)] }),
  ghost_rider: () => rider({ scale: 1.15, plate: '#77838f', plate2: '#5a7a90', cloth: '#3f6fa0', cloth2: '#3f6fa0', glow: '#ffffff', crest: RAIN2, tip: '#ffffff', horse: steed('#3f6fa0', RAIN2, 1.1) }),
  // Lady Corvane, the Late Hour: the clock stands behind her and she carries its hands
  boss_corvane: () => human({
    scale: 1.85, noLegs: true, dim: { hip: 34, sw: 7.4, ch: 24, arm: 13, fore: 13 },
    body: [robe([[19, -33], [15, -24], [10, -12], [5.4, 0], [5, 4], [7, 13], [6.4, 18], [2.6, 23]], '#5a2f45', 0, 9, 0.16, 28), robe([[19.6, -33], [17.6, -29]], GOLD, 0.8, 9, 0.16, 28), slab([7.4, -14, 0], [1.2, 34, 5], '#33202c', 0, Q(0, 0, 0.32)), Array.from({ length: 6 }, (_, i) => ball([5.8 + i * 1.75, 0 - i * 5.4, 0], 1.1, GOLD, 0.9)), robe([[5.8, 1], [6.2, 2.6], [5.8, 4]], GOLD, 0.8, 1, 0), robe([[9.6, 14], [7.4, 18], [6.4, 27]], '#33202c', 0, 8, 0.2), hoop(8, 10, 0, 3.4, 0.7, GOLD, 0.9, 12), limb([8, 10, 0], [8.4, 12.4, 0], 0.5, 0.3, '#ffe9a8', 2, 4), limb([8, 10, 0], [8.4, 9, 2], 0.5, 0.3, '#ffe9a8', 2, 4)],
    head: [mask(2.4, 4.6, 4.8, '#ff9ab0'), ball([-1.4, 6, 0], [5, 6, 5.2], '#2a1c26'), limb([-2, 10, 0], [-5, 19, 0], 4.6, 5.8, '#2a1c26'), ball([-5, 19, 0], [5.8, 3.4, 5.8], '#2a1c26'), limb([-4, 12, -9], [-4, 17, 9], 0.6, 0.6, GOLD, 0.9, 4), chainOf([[2, 0, 4.6], [1, -8, 6]], 1.4, 0.4, '#2a1c26'), chainOf([[2, 0, -4.6], [1, -8, -6]], 1.4, 0.4, '#2a1c26')],
    arm: (s, l) => [ball([0, 1, s], [3.8, 4.6, 3.8], '#5a2f45'), limb([0, 0, 0], [0, -l, 0], 2.8, 2.2, '#5a2f45')], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 2.2, 5, '#5a2f45'), limb([0, -l + 2, 0], [0, -l + 1, 0], 5.2, 5.2, GOLD, 0.8), limb([0, -l + 2, 0], [0, -l, 0], 1.3, 1.2, CHALK), ball([0, -l - 1, 0], 1.7, CHALK)],
    right: [limb([-6, -14, 0], [34, -14, 0], 1, 1, GOLD, 0.95, 5), part(GEO.box, [25, -14, 0], Q(0, 0, 0.785), [6, 6, 1.4], GOLD, 0.95), limb([32, -14, 0], [47, -14, 0], 2.6, 0.05, '#ffe9a8', 1.6, 4)], left: [limb([-5, -14, 0], [15, -14, 0], 1.3, 1.3, GOLD, 0.95, 5), limb([14, -14, 0], [25, -14, 0], 4, 0.05, '#ffe9a8', 1.6, 4)],
    extra: [J('halo', 'body', [-13, 22, 0], hoop(0, 0, 0, 30, 1.7, GOLD, 0.95, 36, 0, 0.86), hoop(0, 0, 0, 24, 0.8, '#6b4f26', 0.8, 36, 0.04, 0.8), Array.from({ length: 11 }, (_, i) => { const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a); return limb([0, c * 23, s * 23], [0, c * (i % 3 ? 28 : 34), s * (i % 3 ? 28 : 34)], i % 3 ? 0.8 : 1.6, i % 3 ? 0.8 : 0.3, i % 3 ? BONE : '#ffe9a8', i % 3 ? 0.3 : 1.8, 4); }), [0.2, 0.5, 0.8].map(k => limb([-1, 0, 0], [-1, Math.cos(k * TAU) * 24, Math.sin(k * TAU) * 24], 0.7, 0.7, '#6b4f26', 0.8, 4)))]
  }),
  // Lord Isham, Who Drew the Map: wearing it, and still correcting it
  boss_isham: () => human({
    scale: 1.85, dim: { sw: 9, hw: 4, ch: 22 }, ...bootLeg('#3f4a3c', '#2a3029', 3.2),
    body: [robe([[14, -22], [11, -12], [8, -2], [7.6, 6], [8.8, 14], [7, 19], [3, 22]], PAPER, 0, 7, 0.2), Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.34, c = Math.cos(a), s = Math.sin(a); return chainOf([[c * 13.6, -18, s * 13.6], [c * 11 + 0.6, -8 + (i % 3) * 2, s * 11 + (i % 2 ? 2 : -2)], [c * 9, 4, s * 9]], 0.6, 0.6, i % 3 ? '#54705a' : '#a84e38', 0.2); }), robe([[8.6, 1], [9, 3], [8.6, 5]], '#54705a', 0.1, 1, 0), slab([9, 9, 0], [1.4, 2, 20], '#54705a', 0, Q(0.7, 0, 0)), robe([[15, 9], [11, 15], [4, 21]], '#54705a', 0, 6, 0.16),
      [[-13, -7, 0.2], [-13, 0, 0.02], [-13, 7, -0.2], [-16, -3.6, 0.1], [-16, 3.6, -0.1]].map((p, i) => { const q = [p[0], 2, p[1]], t = [p[0] - 3, 34 + (i % 3) * 5, p[1] * 1.7]; return [limb(q, t, 2.8, 2.8, i % 2 ? '#c4b898' : PAPER, 0, 8), limb(t, [t[0] - 0.2, t[1] + 1.4, t[2]], 3.4, 3.4, '#a84e38', 0.1, 8)]; }), slab([-14, 12, 0], [11, 3, 20], LEATH2)],
    head: [mask(2.6, 4.4, 4.8, '#8fe0a0'), ball([-1, 5, 0], [5, 6, 5], '#3a332a'), limb([0, 8, 0], [0, 9.2, 0], 12.6, 11.8, '#54705a', 0, 5), limb([0, 9, 0], [-1, 14.4, 0], 6, 4.6, '#54705a', 0, 9), limb([-0.2, 9.4, 0], [-0.4, 11, 0], 6.2, 5.9, GOLD, 0.8, 9), hoop(7.4, 6, 2.4, 2.3, 0.5, GOLD, 0.9, 10)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.8, 3.2, PAPER), ball([0, 1, s], [4.8, 4, 4.8], '#54705a')], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 3, 4.6, PAPER), limb([0, -l + 2, 0], [0, -l + 1, 0], 4.8, 4.8, '#a84e38'), ball([0, -l - 0.8, 0], 2.2, '#2a2620')],
    right: [ball([0, -12, 0], 3.4, GOLD, 0.95), limb([0, -12, 0], [-9, -12, 0], 1.6, 1.1, GOLD, 0.95), limb([0, -12, -2], [33, -12, -9], 2.2, 1.2, GOLD, 0.95, 6), limb([33, -12, -9], [46, -12, -11.6], 1.4, 0.05, '#dfe4e8', 1, 5), limb([0, -12, 2], [33, -12, 9], 2.2, 1.2, GOLD, 0.95, 6), limb([33, -12, 9], [46, -12, 11.6], 1.4, 0.05, '#a84e38', 0.9, 5), limb([19, -12, -6], [19, -12, 6], 0.8, 0.8, GOLD, 0.95, 5)],
    left: [slab([4, -19, 0], [0.9, 19, 22], PAPER), chainOf([[4.8, -26, -7], [4.8, -20, -3], [4.8, -22, 4], [4.8, -13, 8]], 0.7, 0.7, '#a84e38'), chainOf([[4.8, -12, -8], [4.8, -16, -1], [4.8, -26, 7]], 0.7, 0.7, '#54705a'), mirror(k => limb([4, -19 + k * 9.6, -12], [4, -19 + k * 9.6, 12], 1.3, 1.3, WOOD))],
    extra: [J('orbit', null, [0, 20, 0], Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, c = Math.cos(a), s = Math.sin(a), h = (i * 5) % 4 * 7 - 8, q = Q((i % 3 - 1) * 0.16, -a, (i % 2 - 0.5) * 0.3); return [slab([c * 43, h, s * 43], [14, 3.4, 14], '#77838f', 0.1, q), slab([c * 43, h + 2.2, s * 43], [10, 0.8, 10], '#8fe0a0', i % 3 ? 0.4 : 1.7, q)]; }))]
  }),
  // Lady Merrow, the Long Winter: she kept the last fire, and it went out in her hands
  boss_merrow: () => human({
    scale: 1.95, noLegs: true, dim: { hip: 30, sw: 9, ch: 23, arm: 13, fore: 14, hx: 1 },
    body: [robe([[24, -29], [17, -23], [12, -12], [7, -1], [6.6, 5], [8.6, 14], [7, 19], [3, 23]], '#8fb4c8', 0.35, 11, 0.2, 32), robe([[25, -29.4], [19, -26]], '#eef8fc', 0.4, 11, 0.24, 32), icicles(13, -9, 13, 14, FROST, 0.2), icicles(8.4, 3, 9, 10, '#eef8fc', 0.5), Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU; return limb([Math.cos(a) * 21, -29, Math.sin(a) * 21], [Math.cos(a) * 31, -29 + 9 + (i * 5) % 11, Math.sin(a) * 31], 3.6, 0.1, i % 2 ? FROST : FROST2, 0.95, 5); }),
      Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return ball([Math.cos(a) * 9.4 - 1, 18 + (i % 2) * 2, Math.sin(a) * 11], [4.6, 3.8, 4.4], i % 2 ? '#dcd2b8' : '#f2ede0'); }), chainOf([[-5, 18, 0], [-19, 2, 0], [-27, -27, 0]], 9, 13, '#5d7f96', 0.2), ball([8.4, 12, 0], [1.6, 2.4, 1.6], '#ffb45a', 2)],
    head: [mask(2.6, 4.6, 5, RAIN2, 0.5, '#eef4f4'), ball([-1.6, 5, 0], [5, 6.2, 5.4], '#dfeaf0'), mirror(s => [chainOf([[-1, 4, s * 5], [0, -6, s * 6.6], [2, -17, s * 7]], 2.6, 0.5, '#dfeaf0'), chainOf([[-1, 10, s * 3], [-3, 20, s * 11], [1, 31, s * 14], [6, 38, s * 11]], 1.9, 0.3, FROST, 0.9), limb([-3, 20, s * 11], [-2, 26, s * 21], 1.4, 0.1, FROST, 0.9, 5), limb([1, 31, s * 14], [-5, 38, s * 20], 1.1, 0.1, FROST, 0.9, 5), limb([-2, 15, s * 7], [7, 21, s * 9], 1.2, 0.1, FROST, 0.9, 5)]), limb([0, 9, 0], [0, 10.6, 0], 5.8, 6, '#a9c6d4', 0.9, 10), limb([5, 10, 0], [7, 17, 0], 1.4, 0.1, RAIN2, 1.7, 5)],
    arm: (s, l) => [ball([0, 1, s], [5, 4.4, 5], '#f2ede0'), limb([0, 0, 0], [0, -l, 0], 3, 2.4, '#8fb4c8', 0.3)], fore: (s, l) => [limb([0, 1, 0], [0, -l + 2, 0], 2.4, 5.4, '#8fb4c8', 0.3), icicles(5, -l + 2, 9, 7, FROST, s), fingers(l - 1, '#5d7f96', 7, 0.6)],
    right: [limb([-24, -14, 0], [26, -14, 0], 1.5, 1.3, IRON2, 0.8), limb([26, -14, 0], [31, -14, 0], 3, 8, IRON2, 0.8, 8), Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return limb([30, -14 + Math.cos(a) * 7, Math.sin(a) * 7], [39, -14 + Math.cos(a) * 9, Math.sin(a) * 9], 1.1, 0.1, IRON, 0.9, 4); }), [0, 1, 2, 3].map(i => limb([30, (i % 2) * 5 - 16.5, (i >> 1) * 5 - 2.5], [41 + i * 3, (i % 2) * 9 - 18.5, (i >> 1) * 9 - 4.5], 3, 0.1, i % 2 ? RAIN2 : FROST, 1.5, 5))]
  }),
  /* ---- The end of the ladder ---- */
  // The Unwritten: a blank page with the names torn out of it. Its face is the only one with no scratch.
  boss_unwritten: () => nameless({
    scale: 1.7, skin: '#eee9dc', skin2: '#b9b2a2', heart: glyph(14.4, 12, 0, 6, RED, 4),
    head: [limb([-3, -5, 0], [0, 2, 0], 3.4, 3.4, '#b9b2a2'), ball([0.6, 9, 0], [7, 11.6, 7.8], '#f6f2e8', 0.3), Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.34; return slab([-7, 13 + Math.cos(a) * 11, Math.sin(a) * 15], [0.8, 12, 6], i % 2 ? '#eee9dc' : '#b9b2a2', 0, Q(-a, 0, 0.2)); })],
    orbit: [drift(20, 26, 50, -38, 42, 1, i => i % 3 ? '#eee9dc' : '#8f897c'), Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, r = 32 + (i % 3) * 8; return glyph(Math.cos(a) * r, -32 + (i * 17) % 66, Math.sin(a) * r, 5, '#1a1820', i + 11, 0); })]
  }),
  // The Unwritten, fully named: it has read all four Lords and wears what it kept
  boss_unwritten2: () => nameless({
    scale: 1.8, skin: '#463c66', skin2: '#6a5f8c', heart: [ball([12, 12, 0], [3.4, 7.4, 4.2], RED, 2), glyph(16, 12, 0, 6, '#ffffff', 4)],
    head: [limb([-3, -5, 0], [0, 2, 0], 3.4, 3.4, '#6a5f8c'), ball([-0.4, 9, 0], [7, 11.6, 7.8], '#463c66', 0.5), slab([5, 9, 0], [5, 21, 1.6], RED, 2, Q(0.14, 0, 0)), [-6, -2, 3, 7].map((y, i) => slab([5.4, 9 + y, (i % 2 ? 1 : -1) * 2.4], [3.6, 1.2, 4], RED, 2)), mirror(s => [chainOf([[-1, 17, s * 4], [-3, 28, s * 13], [2, 40, s * 16]], 2, 0.3, FROST, 0.9), limb([-3, 28, s * 13], [-2, 34, s * 24], 1.4, 0.1, FROST, 0.9, 5)]), limb([0, 18, 0], [0, 20, 0], 5.8, 6.4, GOLD, 0.9, 10)],
    halo: [hoop(0, 0, 0, 40, 1.9, GOLD, 0.95, 36, 0.06, 0.92), Array.from({ length: 11 }, (_, i) => { const a = (i + 1) / 12 * TAU; return limb([0, Math.cos(a) * 34, Math.sin(a) * 34], [0, Math.cos(a) * 44, Math.sin(a) * 44], 1.3, 0.4, '#ffe9a8', 1.8, 4); })],
    orbit: [drift(16, 34, 52, -38, 30, 2, i => i % 3 ? '#24212e' : '#eee9dc'), Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, r = 34 + (i % 3) * 8; return glyph(Math.cos(a) * r, -32 + (i * 17) % 62, Math.sin(a) * r, 6, i % 4 ? RED : '#ffcf7a', i + 21); }), [0, 1, 2, 3].map(i => { const a = i * 1.57 + 0.5, c = Math.cos(a) * 46, s = Math.sin(a) * 46; return [slab([c, -34, s], [14, 3.4, 14], '#77838f', 0.1, Q(0.1, i, 0.12)), slab([c, -31.8, s], [10, 0.8, 10], '#8fe0a0', 1.7, Q(0.1, i, 0.12))]; }), [[-0.6, 1], [0.6, -1]].map(p => [limb([-10, 34, p[1] * 40], [34, 6, p[1] * 40], 1.7, 1.3, '#3e4a5a', 0.8), limb([34, 6, p[1] * 40], [48, -3, p[1] * 40], 3.4, 0.05, RAIN2, 1.8, 4)])]
  })
});
/** The Remnant is the hero who fell: same gear, plaster where the face was, and a broken name on the chest. */
for (const k of ['chrono', 'warden', 'blight', 'bell', 'lamp', 'scriv']) MODEL['remnant_' + k] = () => { const m = MODEL[k](), part = n => m.joints.find(j => j.name === n).parts; part('head').push(mask(4.2, 4.2, 5, RED, 0.5)); part('body').push(tatter(10, 2, 22, '#24212e', 10)); return m; };
