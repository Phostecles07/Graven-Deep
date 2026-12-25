/* =====================================================================
   8a. MODELS: every figure and prop is modelled in code, then posed per frame
   Models face +X, +Y is up, +Z is the figure's right hand.
   Each part writes vertex colour plus "aM": 0 cloth .. 1 polished metal, 2 glowing.
   ===================================================================== */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const GEO = {
  ball: new THREE.IcosahedronGeometry(1, 2).toNonIndexed(), rock: new THREE.IcosahedronGeometry(1, 0).toNonIndexed(), box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed()
};
const tubeCache = {};
const tube = (k, seg = 9) => { const key = Math.round(k * 20) + '_' + seg; return tubeCache[key] || (tubeCache[key] = new THREE.CylinderGeometry(Math.round(k * 20) / 20, 1, 1, seg, 1).toNonIndexed()); };
const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const part = (geo, p, q, s, col, m = 0) => ({ geo, mat: new THREE.Matrix4().compose(V3(...p), q || new THREE.Quaternion(), V3(...s)), col, m });
/** Tapered limb between two points. */
const limb = (a, b, r1, r2, col, m = 0, seg = 9) => { const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length() || 0.01, q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()), r = Math.max(r1, 0.01); return part(tube(clamp(r2 / r, 0, 3), seg), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q, [r, l, r], col, m); };
const chainOf = (pts, r1, r2, col, m = 0) => pts.slice(1).map((p, i) => { const n = pts.length - 1; return limb(pts[i], p, lerp(r1, r2, i / n), lerp(r1, r2, (i + 1) / n), col, m); });
const ball = (p, s, col, m = 0, q) => part(GEO.ball, p, q, typeof s === 'number' ? [s, s, s] : s, col, m);
const rock = (p, s, col, m = 0, q) => part(GEO.rock, p, q, typeof s === 'number' ? [s, s, s] : s, col, m);
const slab = (p, s, col, m = 0, q) => part(GEO.box, p, q, s, col, m);
/** Lathe with cloth folds. Profile is [radius, height] from bottom to top. */
function robe(prof, col, m = 0, folds = 7, depth = 0.12, seg = 22, dx = 0) {
  const g0 = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg), pos = g0.attributes.position, h0 = prof[0][1], h1 = prof[prof.length - 1][1];
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), low = 1 - clamp((y - h0) / (h1 - h0 || 1), 0, 1), k = 1 + Math.sin(a * folds) * depth * low; pos.setX(i, x * k + dx * low); pos.setZ(i, z * k); }
  g0.computeVertexNormals(); return part(g0.toNonIndexed(), [0, 0, 0], null, [1, 1, 1], col, m);
}
const _c = new THREE.Color(), _v = V3(0, 0, 0), _n = V3(0, 0, 0);
/** Merge parts into one geometry, so each joint costs a single draw call. */
function weld(parts) {
  parts = parts.flat(9).filter(Boolean); let n = 0; for (const p of parts) n += p.geo.attributes.position.count;
  const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), C3 = new Float32Array(n * 3), M1 = new Float32Array(n); let o = 0;
  for (const p of parts) {
    const a = p.geo.attributes.position, b = p.geo.attributes.normal, nm = new THREE.Matrix4().copy(p.mat).invert().transpose(); _c.set(p.col); const flip = p.mat.determinant() < 0;
    for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i).applyMatrix4(p.mat); _n.fromBufferAttribute(b, i).transformDirection(nm); if (flip) _n.negate(); const k = o * 3; P3[k] = _v.x; P3[k + 1] = _v.y; P3[k + 2] = _v.z; N3[k] = _n.x; N3[k + 1] = _n.y; N3[k + 2] = _n.z; C3[k] = _c.r; C3[k + 1] = _c.g; C3[k + 2] = _c.b; M1[o] = p.m; o++; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N3, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C3, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M1, 1)); return g;
}
const J = (name, parent, pos, ...parts) => ({ name, parent, pos, parts });
const mirror = f => [f(-1), f(1)];

/** Humanoid skeleton. o supplies parts per joint in joint-local space; limbs hang down -Y. */
function human(o) {
  const d = Object.assign({ hip: 27, leg: 13, shin: 14, arm: 11, fore: 11, sw: 9, hw: 4.6, ch: 20, hx: 0 }, o.dim), L1 = o.leg || (() => []), L2 = o.shin || (() => []), A1 = o.arm || (() => []), A2 = o.fore || (() => []);
  const j = [J('body', null, [0, d.hip, 0], o.body), J('head', 'body', [d.hx, d.ch + 2, 0], o.head),
    J('armR', 'body', [0, d.ch - 3, d.sw], A1(1, d.arm)), J('foreR', 'armR', [0, -d.arm, 0], A2(1, d.fore), o.right || []), J('armL', 'body', [0, d.ch - 3, -d.sw], A1(-1, d.arm)), J('foreL', 'armL', [0, -d.arm, 0], A2(-1, d.fore), o.left || [])];
  if (!o.noLegs) j.push(J('legR', null, [0, d.hip, d.hw], L1(1, d.leg)), J('shinR', 'legR', [0, -d.leg, 0], L2(1, d.shin)), J('legL', null, [0, d.hip, -d.hw], L1(-1, d.leg)), J('shinL', 'legL', [0, -d.leg, 0], L2(-1, d.shin)));
  if (o.extra) j.push(...o.extra); return { kind: 'human', joints: j, scale: o.scale || 1, dim: d, door: o.door };
}
const bootLeg = (c1, c2, r = 3.4, m = 0) => ({ leg: (s, l) => [limb([0, 1, 0], [0, -l, 0], r * 1.15, r * 0.85, c1, m)], shin: (s, l) => [limb([0, 1, 0], [0, -l + 2, 0], r * 0.95, r * 0.7, c2, m), ball([2.2, -l + 1.6, 0], [4.6, 2.2, 2.6], c2, m)] });
const fingers = (l, col, len = 6, m = 0) => [-1, 0, 1].map(i => limb([0.5, -l, i * 1.3], [4, -l - len, i * 2.4], 0.9, 0.1, col, m, 5));

const BONE = '#d2c8b0', BONE2 = '#9c9078', IRON = '#6c7078', IRON2 = '#3e4149', LEATH = '#54402f', LEATH2 = '#33291f', GOLD = '#a8884e', CHALK = '#e0dbce', SLATE = '#5a616b', SLATE2 = '#3b4049', CLOTH = '#4c4a4a', CLOTH2 = '#312f33', LAMP = '#ffcf7a', WOOD = '#5e4a36', MOSS = '#5f6b42';
/** The dead of Varrow wear blank plaster faces. Where a name was scraped away, a gash glows. */
const mask = (x, y, r, col = LAMP, tilt = 0.5, face = CHALK) => [ball([x, y, 0], [r * 0.62, r * 1.16, r * 0.86], face, 0.12), ball([x + r * 0.42, y + r * 0.1, 0], [r * 0.3, r * 0.82, r * 0.62], face, 0.12), limb([x + r * 0.74, y + r * 0.62, -r * tilt], [x + r * 0.78, y - r * 0.42, r * tilt], r * 0.1, r * 0.07, col, 2, 4)];
const hood = (r, col, tip = 5) => [ball([-0.8, 5, 0], [r, r * 1.2, r * 0.98], col), limb([-1.5, 8, 0], [-tip, 9.6, 0], r * 0.72, 0.4, col)];
const tatter = (r, y, len, col, n = 9) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, l = len * (0.6 + ((i * 7) % 5) * 0.14); return limb([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r * 1.12, y - l, Math.sin(a) * r * 1.12], r * 0.3, r * 0.06, col, 0, 4); });
const flailHead = p => [ball(p, 5, IRON2, 0.8), limb([p[0], p[1] - 5.6, p[2]], [p[0], p[1] + 5.6, p[2]], 2, 2, GOLD, 0.8, 8), [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [.7, .7, 0], [-.7, .7, 0], [0, -.7, .7], [0, -.7, -.7]].map(d => limb([p[0] + d[0] * 4, p[1] + d[1] * 4, p[2] + d[2] * 4], [p[0] + d[0] * 8, p[1] + d[1] * 8, p[2] + d[2] * 8], 1.6, 0.4, IRON, 0.9, 5))];
const moth = (x, y, z, s, col) => [ball([x, y, z], [s * 0.5, s * 0.25, s * 0.25], '#3a332c'), mirror(k => ball([x, y + s * 0.2, z + k * s * 0.7], [s * 0.7, s * 0.1, s * 0.7], col, 0.9, Q(k * 0.5, 0, 0)))];
const branch = (p, h, col, seed = 0, r = 2.4) => [0, 1, 2].map(i => { const a = seed + i * 2.1, k = h * (0.7 + ((i * 5 + seed * 3) % 3) * 0.16), t = [p[0] + Math.cos(a) * h * 0.4, p[1] + k, p[2] + Math.sin(a) * h * 0.4], m = [p[0] + Math.cos(a) * h * 0.26, p[1] + k * 0.45, p[2] + Math.sin(a) * h * 0.26]; return [chainOf([p, m, t], r, r * 0.25, col), limb(m, [m[0] + Math.cos(a + 1.2) * h * 0.3, m[1] + k * 0.3, m[2] + Math.sin(a + 1.2) * h * 0.3], r * 0.5, 0.2, col, 0, 5), limb(t, [t[0] - Math.sin(a) * h * 0.2, t[1] + k * 0.2, t[2] + Math.cos(a) * h * 0.2], r * 0.3, 0.1, col, 0, 4)]; });
const slate = (p, s, col = SLATE, q) => [slab(p, s, col, 0.1, q), [0, 1, 2].map(i => slab([p[0] + s[0] * 0.52, p[1] + s[1] * (0.26 - i * 0.2), p[2] + (i % 2 ? 0.6 : -0.4)], [0.5, s[1] * 0.05, s[2] * (0.62 - (i % 2) * 0.16)], CHALK, 0, q))];

const MODEL = {
  /* ---- Heroes ---- */
  // Chronomancer: keeper of the last hour, hourglass staff and a broken clock ring
  chrono: () => human({
    dim: { sw: 7.5, hw: 3.4 }, ...bootLeg('#2c3038', LEATH2, 2.8),
    body: [robe([[12.6, -25], [10, -14], [7, -3], [6.2, 5], [7, 13], [6, 18], [2.6, 21]], '#3d4f63', 0, 8, 0.2), tatter(11, -22, 6, '#2e3c4c', 11), robe([[7.4, 3.2], [7.8, 4.6], [7.4, 6]], GOLD, 0.6, 1, 0), slab([6.9, -7, 0], [1.2, 24, 5], BONE2, 0, Q(0, 0, 0.18)), robe([[11, 12], [9, 16.5], [4, 20.5]], '#2a333f', 0, 6, 0.16), tatter(9.6, 13, 6, '#2a333f', 8), limb([6, 14, 0], [7.6, 11, 0], 1.5, 1.5, GOLD, 0.8), ball([8, 10.6, 0], 1.7, '#7fe6ff', 2)],
    head: [hood(5.6, '#2a333f', 8), ball([2.6, 4, 0], [3.8, 4.8, 3.9], '#0a0c12'), ball([5.8, 5, 1.5], [0.8, 0.7, 0.9], '#9ff2ff', 2), ball([5.8, 5, -1.5], [0.8, 0.7, 0.9], '#9ff2ff', 2)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.4, 3.2, '#3d4f63')], fore: (s, l) => [limb([0, 1.5, 0], [0, -l + 1, 0], 3.1, 4.7, '#3d4f63'), limb([0, -l + 1.6, 0], [0, -l + 0.6, 0], 4.9, 4.9, BONE2), ball([0, -l - 0.6, 0], 1.9, '#a8866c')],
    right: [limb([-22, -11.5, 0], [21, -11.5, 0], 1.1, 1.1, WOOD), limb([20, -11.5, 0], [22, -11.5, 0], 4.2, 4.2, GOLD, 0.8, 8), limb([22, -11.5, 0], [27.5, -11.5, 0], 3.8, 0.7, '#7fe6ff', 1.8, 8), limb([27.5, -11.5, 0], [33, -11.5, 0], 0.7, 3.8, '#c8f4ff', 1.9, 8), limb([33, -11.5, 0], [35, -11.5, 0], 4.2, 4.2, GOLD, 0.8, 8), [0, 1, 2].map(i => { const a = i * 2.09; return limb([21, -11.5 + Math.cos(a) * 4, Math.sin(a) * 4], [34, -11.5 + Math.cos(a) * 4, Math.sin(a) * 4], 0.5, 0.5, GOLD, 0.8, 4); })],
    extra: [J('halo', 'body', [-7, 25, 0], Array.from({ length: 18 }, (_, i) => { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU, r = 12; return limb([0, Math.cos(a) * r, Math.sin(a) * r], [0, Math.cos(b) * r, Math.sin(b) * r], 0.8, 0.8, GOLD, 0.8, 5); }), Array.from({ length: 10 }, (_, i) => { const a = i / 12 * TAU, o = i > 8 ? 4 : 0; return limb([0, Math.cos(a) * (11 + o), Math.sin(a) * (11 + o)], [0, Math.cos(a) * ((i % 3 ? 14 : 16) + o), Math.sin(a) * ((i % 3 ? 14 : 16) + o)], 0.8, 0.4, BONE, 0.6, 4); }), limb([0, 0, 0], [0, 10, 0], 0.7, 0.3, '#c8f4ff', 2, 4), limb([0, 0, 0], [0, 0, 7], 0.7, 0.3, '#c8f4ff', 2, 4))]
  }),
  // Riftwarden: sworn of a gate that no longer stands
  warden: () => human({
    dim: { sw: 11.5, hw: 5.2, ch: 21 }, scale: 1.06,
    leg: (s, l) => [limb([0, 1, 0], [0, -l, 0], 4.8, 4, IRON2, 0.5), slab([3, -5, s * 1.5], [3, 10, 7], IRON, 0.7, Q(0, 0, 0.15))], shin: (s, l) => [limb([0, 1, 0], [0, -l + 2, 0], 4, 4.4, IRON2, 0.6), ball([1.5, 0.5, 0], [3.6, 3.6, 3.8], IRON, 0.8), ball([2.5, -l + 2, 0], [6, 2.8, 3.7], IRON2, 0.6)],
    body: [robe([[9.6, -4], [8, 2], [10.8, 12], [10.4, 18], [5, 22]], IRON2, 0.6, 1, 0), slab([7.8, 12, 0], [5, 12, 15], IRON, 0.8, Q(0, 0, -0.12)), ball([10.6, 14, 0], [1.4, 3, 3], '#15120f'), ball([11.2, 14.4, 0], [1, 1.7, 1.7], '#ff9b3d', 2), slab([11, 10.6, 0], [1, 4.4, 1.6], '#ff9b3d', 2), robe([[9.6, -2], [10, 0.4], [9.6, 2.6]], LEATH, 0.1, 1, 0), tatter(9.6, -2, 13, '#5c3226', 9), slab([-9.4, 0, 0], [1.6, 40, 17], '#5c3226', 0, Q(0, 0, -0.16)), tatter(0, 0, 0, '#5c3226', 0), [-2, -1, 0, 1, 2].map(i => limb([-10, 6, i * 4.4], [-10, 34, i * 4.4], 0.9, 0.9, IRON, 0.8, 5)), [12, 20, 28].map(y => limb([-10, y, -10], [-10, y, 10], 0.9, 0.9, IRON, 0.8, 5)), [-2, -1, 0, 1, 2].map(i => limb([-10, 34, i * 4.4], [-10, 39, i * 4.4], 1.4, 0.1, IRON, 0.9, 4))],
    head: [robe([[5, -1], [6.4, 3], [6.4, 9], [4.6, 12.4], [0.4, 13.6]], IRON, 0.8, 1, 0), slab([5.4, 5.6, 0], [2.6, 8, 8.4], '#100d0c'), ball([5.8, 6.6, 1.8], [0.8, 0.9, 1], '#ffb04a', 2), ball([5.8, 6.6, -1.8], [0.8, 0.9, 1], '#ffb04a', 2), [-1.5, -0.5, 0.5, 1.5].map(i => limb([7.2, 1, i * 2.3], [6.8, 10.4, i * 2.3], 0.5, 0.5, '#8d8f94', 0.9, 4)), [3, 8.4].map(y => limb([7.2, y, -4.2], [7.2, y, 4.2], 0.5, 0.5, '#8d8f94', 0.9, 4))],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 4, 3.5, IRON2, 0.5), ball([0, 1.5, s * 2], [6.8, 5.6, 6.6], IRON, 0.8), ball([0, -1, s * 2.5], [7.2, 3, 7], IRON2, 0.7), slab([0, 5.4, s * 3], [9, 1.4, 2], GOLD, 0.7)], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.8, 4.4, IRON, 0.7), ball([0, -l - 1, 0], 3.3, IRON2, 0.6)],
    right: [limb([-4, -12, 0], [14, -12, 0], 1.5, 1.5, WOOD), limb([13, -12, 0], [16, -12, 0], 2.2, 2.2, IRON, 0.9)],
    extra: [J('flail', 'foreR', [0, 0, 0], [0, 1, 2, 3].map(i => part(GEO.ball, [18.5 + i * 3, -12.5 - i * 1.3, 0], Q(i * 1.57, 0, -0.4), [2, 1.1, 1.1], '#9a9da4', 1)), flailHead([34, -19, 0]))]
  }),
  // Blightcaller: grave herbalist, bark mask and a hat gone to mushrooms
  blight: () => human({
    dim: { sw: 8, hw: 3.8 }, ...bootLeg('#3c3a2a', LEATH2, 3),
    body: [robe([[13.2, -22], [10.5, -12], [7.4, -2], [7, 6], [7.8, 13], [6, 18], [2.8, 21]], '#565a3a', 0, 6, 0.24), tatter(11.6, -19, 7, '#3f4229', 11), slab([7, -4, 0], [1.4, 26, 8], '#8a7a58', 0.05, Q(0, 0, 0.13)), slab([7.4, 9, 0], [1.6, 2.6, 17], LEATH2, 0, Q(0.6, 0, 0)), [['#a8f04a', -4], ['#8fe6ff', 0], ['#ffa23a', 4]].map((c, i) => [ball([9, 6.5 + i * 2.6, c[1]], [1.8, 2.3, 1.8], c[0], 2), limb([9, 8.5 + i * 2.6, c[1]], [9, 10.2 + i * 2.6, c[1]], 0.7, 0.7, BONE)]), slab([-10, 7, 0], [8, 20, 13], WOOD), [0, 8, 16].map(y => slab([-10, y - 1, 0], [9, 1.4, 14], LEATH2)), ball([-10, 18, 3], [3, 4, 3], '#a8f04a', 1.6), branch([-10, 17, -3], 13, '#6b7a44', 1, 1.1), robe([[10.4, 13.6], [8.4, 17], [4, 20.5]], '#6b6a4c', 0, 5, 0.2)],
    head: [ball([0, 4.2, 0], [5, 5.6, 4.8], '#2b2a1c'), slab([4.4, 3.4, 0], [2, 10, 7], '#7a6246', 0, Q(0, 0, -0.08)), [-2, 0, 2].map(i => limb([5.6, -1, i], [5.4, 8, i * 1.1], 0.5, 0.3, '#4f3c29', 0, 4)), ball([5.6, 5.2, 2], [0.8, 1.3, 1], '#d9ff8a', 2), ball([5.6, 5.2, -2], [0.8, 1.3, 1], '#d9ff8a', 2), limb([0, 8.2, 0], [-0.6, 10, 0], 13, 11.6, '#3c3626', 0, 14), limb([-0.4, 9.6, 0], [-3, 17, 0], 6.6, 3.4, '#3c3626', 0, 10), limb([-3, 17, 0], [-8, 20, 0], 3.4, 0.4, '#3c3626', 0, 8), [[8, 9.6, 5, 2.6], [5, 10, -8, 3], [-7, 10, 7, 3.4], [2, 12.6, 6, 2]].map(m => [limb([m[0], m[1], m[2]], [m[0], m[1] + m[3] * 1.3, m[2]], 0.8, 0.7, BONE), ball([m[0], m[1] + m[3] * 1.5, m[2]], [m[3], m[3] * 0.55, m[3]], '#c8e08a', 1.3)])],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.5, 3.1, '#565a3a')], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 3.1, 3.9, '#565a3a'), limb([0, -l + 3, 0], [0, -l, 0], 3.3, 2.7, BONE2), ball([0, -l - 1, 0], 2, LEATH2)],
    right: [ball([3.4, -13, 0], [3.7, 4, 3.7], '#a8f04a', 2), limb([3.4, -10, 0], [3.4, -6, 0], 1.4, 1.2, BONE)], left: [chainOf([[0, -30, 0], [0.8, -12, 0], [0, 8, 0], [5, 13, 0], [9, 9, 0]], 1.1, 0.8, WOOD), limb([9, 9, 0], [9, 5, 0], 0.4, 0.4, IRON, 0.6, 4), ball([9, 3, 0], 2.2, '#c4ff5e', 2)]
  }),
  /* ---- The unnamed dead ---- */
  ghoul: () => human({
    dim: { hip: 23, leg: 11, shin: 12, arm: 13, fore: 13, sw: 8, ch: 17, hx: 4 }, ...bootLeg('#5a564e', '#46433e', 2.7),
    body: [chainOf([[-1, 0, 0], [-2, 7, 0], [1, 15, 0], [3, 18, 0]], 5.4, 5, '#6d6860'), robe([[8.4, -11], [6.6, -2], [7, 7], [7.8, 14], [4, 19]], CLOTH, 0, 5, 0.26), tatter(7, -8, 7, CLOTH2, 8), slab([4.6, 7, 0], [6, 2.4, 14], BONE2, 0, Q(0.6, 0, 0)), slab([4.6, 7, 0], [6, 2.4, 14], BONE2, 0, Q(-0.6, 0, 0))],
    head: [ball([0, 4.4, 0], [4.8, 5.4, 4.6], '#5a564e'), mask(3, 4.4, 4.8), tatter(4.4, 3, 7, CLOTH2, 5)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.8, 2, '#6d6860'), ball([0, 0, 0], [4, 3.4, 4], CLOTH)], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.2, 1.9, '#7d776c'), limb([0, -3, 0], [0, -l + 3, 0], 2.6, 2.4, BONE2), fingers(l, '#4a453e', 7)]
  }),
  // Deathwatch beetle, carrying a chip of someone's stone
  mite: () => ({
    kind: 'bug', scale: 1, joints: [J('body', null, [0, 7, 0], ball([-3, 1, 0], [10, 5.6, 7.4], '#3a332e', 0.6), limb([-13, 4, 0], [6, 6.8, 0], 0.7, 0.7, '#15120f', 0, 4), slab([-4, 7, 0], [8, 2.4, 7], SLATE, 0.1, Q(0.1, 0.4, 0.1)), slab([-4, 8.4, 0], [5, 0.5, 1], LAMP, 1.8, Q(0.1, 0.4, 0.1)), ball([7.4, 0, 0], [4, 3.4, 4.4], '#2a2521', 0.5), mirror(s => [ball([10, 1, s * 2], 1, '#ff7a4a', 2), chainOf([[10, -1, s * 2.4], [15, -1, s * 4.4], [18, -1.6, s * 1.4]], 1.2, 0.2, BONE2)])),
      ...[0, 1, 2].flatMap(i => mirror(s => J('leg' + (i * 2 + (s > 0 ? 1 : 0)), 'body', [4 - i * 5, 0, s * 4], chainOf([[0, 0, 0], [1 - i, 4, s * 7], [1.5 - i * 2, -7, s * 12]], 1.2, 0.3, '#2a2521', 0.3))))]
  }),
  archer: () => human({
    dim: { sw: 7.4, hw: 3.5 }, ...bootLeg('#4d5046', '#3a3c36', 2.5),
    body: [chainOf([[0, 0, 0], [-1, 8, 0], [1, 17, 0]], 5.2, 5.4, '#5f5a50'), robe([[9, -13], [6.8, -3], [6.4, 5], [7, 13], [4, 19]], '#565c50', 0, 6, 0.22), tatter(8, -10, 8, '#3f443b', 8), robe([[9.6, 12], [7.6, 16], [4, 20]], '#3f443b', 0, 5, 0.18), slab([-6, 9, 3], [4.5, 19, 5], LEATH, 0, Q(0.3, 0, 0)), [0, 1, 2].map(i => limb([-6, 17, i * 1.6], [-7, 25, i * 1.8 - 2], 0.5, 0.5, BONE, 0, 4))],
    head: [hood(5, '#3f443b', 6), mask(2.8, 4.4, 4.3)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.6, 2.1, '#565c50')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.2, 1.9, '#5f5a50'), limb([0, -2, 0], [0, -l + 2, 0], 2.6, 2.3, LEATH), ball([0, -l - 0.6, 0], 1.8, '#4a453e')],
    left: [chainOf([[-22, -8, 0], [-13, -13.5, 0], [0, -14.5, 0], [13, -13.5, 0], [22, -8, 0]], 1.3, 1.1, WOOD), limb([-22, -8, 0], [22, -8, 0], 0.35, 0.35, BONE, 0, 4)]
  }),
  // Gravebearer: buried with a stone on its back, and it brought the stone
  brute: () => human({
    dim: { hip: 30, leg: 14, shin: 16, arm: 17, fore: 17, sw: 17, hw: 9, ch: 30, hx: 9 }, scale: 1.12, ...bootLeg('#5a5148', '#463f38', 7),
    body: [ball([1, 6, 0], [13.6, 13, 15], '#6b6056'), ball([1, 19, 0], [14, 13, 19], '#655b51'), robe([[16.4, -15], [14.5, -3], [13.4, 2]], CLOTH2, 0, 6, 0.25), tatter(15, -10, 11, CLOTH2, 10), slate([-15, 25, 0], [7, 46, 30], SLATE, Q(0, 0, -0.16)), limb([-20, 48, 0], [-12, 48, 0], 14.8, 14.8, SLATE, 0.1, 12), [8, 24].map(y => limb([-14, y + 6, -17], [13, y - 2, -14], 1.4, 1.4, IRON2, 0.7, 5)), [8, 24].map(y => limb([-14, y + 6, 17], [13, y - 2, 14], 1.4, 1.4, IRON2, 0.7, 5)), [8, 24].map(y => limb([13, y - 2, -14], [13, y - 2, 14], 1.4, 1.4, IRON2, 0.7, 5)), rock([-20, 4, 9], [5, 5, 6], MOSS), rock([-22, 38, -12], [4, 6, 5], MOSS)],
    head: [ball([1, 3, 0], [7, 6.6, 6.4], '#5a5148'), mask(5, 3.4, 6.4), tatter(6, 4, 8, CLOTH2, 6)],
    arm: (s, l) => [ball([0, 0, 0], [8.6, 8, 8.2], '#655b51'), limb([0, 0, 0], [0, -l, 0], 7, 5.6, '#6b6056')], fore: (s, l) => [limb([0, 2, 0], [0, -l, 0], 5.8, 6.6, '#6b6056'), limb([0, -6, 0], [0, -l + 3, 0], 7.2, 7.4, BONE2), ball([0, -l - 2, 0], [6, 5.4, 6], '#463f38')],
    right: [limb([-8, -19, 0], [30, -19, 0], 2.4, 2.4, WOOD), slate([38, -19, 0], [18, 9, 24], SLATE), slab([30, -19, 0], [3, 11, 11], IRON2, 0.8)]
  }),
  // Scrivener: still writing, in whatever will hold a line
  cultist: () => human({
    dim: { sw: 7 }, noLegs: true,
    body: [robe([[13, -26], [10.5, -14], [6.6, -1], [6, 7], [7.2, 14], [5.6, 18], [2.6, 21]], '#4a3a42', 0, 9, 0.2), tatter(12, -22, 5, '#33272e', 11), slab([6.8, -6, 0], [1.3, 28, 6], BONE, 0, Q(0, 0, 0.17)), Array.from({ length: 6 }, (_, i) => slab([7.8 + (3 - i) * -0.62, 4 - i * 4, 0], [1, 0.8, 4.4 - (i % 3)], '#2a2228', 0, Q(0, 0, 0.17))), robe([[10, 13], [8.4, 17], [4, 21]], '#33272e', 0, 6, 0.16), slab([4, 2, 9], [9, 11, 3], '#6b4a30', 0, Q(0, 0.3, 0.2)), slab([4, 2, 9], [8, 10, 3.6], BONE, 0, Q(0, 0.3, 0.2))],
    head: [hood(5.6, '#33272e', 7), mask(3, 4.8, 4.8, '#ff6a7a'), limb([-1, 10, 0], [-1, 16, 0], 2.2, 2, BONE, 0, 8), ball([-1, 17.6, 0], [1, 1.8, 1], LAMP, 2)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.1, 3, '#4a3a42')], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 2.9, 4.8, '#4a3a42'), fingers(l - 1, '#1c161a', 4)],
    extra: [J('orbit', 'body', [0, 10, 0], [0, 1, 2].map(i => { const a = i * TAU / 3; return [slab([Math.cos(a) * 17, i * 3 - 3, Math.sin(a) * 17], [6, 8, 0.8], BONE, 0.2, Q(0, -a, 0.2)), slab([Math.cos(a) * 17.6, i * 3 - 3, Math.sin(a) * 17.6], [3.6, 1, 0.8], '#ff5a78', 2, Q(0, -a, 0.2))]; }))]
  }),
  // Limeburst: quicklime sewn into a shroud
  bloat: () => human({
    dim: { hip: 13, leg: 6, shin: 7, arm: 8, fore: 8, sw: 15, hw: 7, ch: 26, hx: 3 }, ...bootLeg('#8a8474', '#6d685c', 4.6),
    body: [ball([0, 13, 0], [17, 17, 17], '#a8a08c'), [[0, 0], [0.9, 0], [-0.9, 0]].map(q => part(tube(1, 16), [0, 13, 0], Q(1.57 + q[0], 0, 0.3), [17.4, 2, 17.4], '#5e5648')), limb([14, 2, 0], [14, 24, 0], 1, 1, '#4a4238', 0, 5), [0, 1, 2, 3, 4].map(i => limb([16.2 - Math.abs(i - 2) * 1.3, 5 + i * 4, -3], [16.2 - Math.abs(i - 2) * 1.3, 6.4 + i * 4, 3], 0.6, 0.6, '#3a332a', 0, 4)), [[10, 20, 9, 3], [13, 9, -8, 3.6], [-8, 22, -10, 3.4], [2, 5, 15, 3.2], [-13, 12, 8, 3.6]].map(b => ball([b[0] * 1.06, b[1], b[2] * 1.06], b[3], '#f0ffb8', 1.9))],
    head: [ball([0, 3, 0], [5.2, 5, 5], '#8a8474'), mask(2.6, 3, 4.4, '#e8ff9a'), limb([-1, 7, 0], [-3, 11, 0], 3, 1.6, '#a8a08c')],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 4, 3, '#a8a08c')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3, 2.6, '#8a8474'), fingers(l, '#5e5648', 4)]
  }),
  // Doorward: the hall is gone, the door is not
  shield: () => human({
    door: true, dim: { sw: 10, hw: 4.6 }, leg: (s, l) => [limb([0, 1, 0], [0, -l, 0], 4, 3.4, '#3f434b', 0.4)], shin: (s, l) => [limb([0, 1, 0], [0, -l + 2, 0], 3.6, 3.2, '#575c66', 0.6), ball([2.2, -l + 1.8, 0], [5.2, 2.4, 3], '#3f434b', 0.5)],
    body: [robe([[9.4, -9], [8, -1], [8.4, 9], [8.6, 16], [4.4, 21]], '#575c66', 0.6, 1, 0), tatter(8.6, -6, 12, '#4a3a34', 9), robe([[8.4, 0], [8.8, 2], [8.4, 4]], LEATH2, 0, 1, 0), slab([0, 18, 0], [11, 3, 20], '#3f434b', 0.6)],
    head: [robe([[5.4, -1], [6, 4], [5.8, 9], [3, 12], [0.3, 13]], '#575c66', 0.7, 1, 0), mask(3.4, 4.6, 4.6)],
    arm: (s, l) => [ball([0, 0.5, s * 1.5], [5.4, 5, 5.2], '#575c66', 0.7), limb([0, 0, 0], [0, -l, 0], 3.5, 3, '#3f434b', 0.4)], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.2, 3.5, '#4a4e57', 0.6), ball([0, -l - 1, 0], 2.7, '#3a3d44', 0.5)],
    right: [limb([-6, -12, 0], [36, -12, 0], 1.3, 1.3, WOOD), limb([34, -12, 0], [46, -12, 0], 2.8, 0.1, '#9a9da4', 1, 4)],
    left: [slab([10, -6, 0], [3, 44, 26], '#5a4430'), [-9, -3, 3, 9].map(z => slab([11.6, -6, z], [0.6, 43, 0.7], '#33261a')), [-20, 8].map(y => slab([11.8, y, 0], [1, 3.4, 26], IRON2, 0.8)), [-20, 8].flatMap(y => [-9, 0, 9].map(z => ball([12.6, y, z], 1.1, '#9a9da4', 1))), ball([12.8, -8, 8], 2.2, GOLD, 0.9), limb([10, 16, -13], [10, 16, 13], 1.8, 1.8, '#5a4430')]
  }),
  // Weeping root: rooted, spits sap
  pod: () => ({
    kind: 'pod', scale: 1, joints: [J('base', null, [0, 0, 0], Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a); return chainOf([[c * 4, 7, s * 4], [c * 13, 6, s * 13], [c * 20, 1, s * 20], [c * 26, 3, s * 26]], 4, 0.6, i % 2 ? '#8a8272' : '#6b6558'); }), ball([0, 4, 0], [9, 7, 9], '#6b6558')),
      J('stalk', null, [0, 6, 0], chainOf([[0, 0, 0], [-4, 12, 0], [2, 24, 0], [0, 32, 0]], 5.6, 3.8, '#a39a86'), limb([-4, 12, 0], [-13, 21, 4], 2, 0.3, '#8a8272', 0, 5), limb([2, 20, 0], [8, 26, -9], 1.8, 0.3, '#8a8272', 0, 5)),
      J('eye', 'stalk', [0, 34, 0], ball([1, 0, 0], 7.6, '#e8c45a', 1.8), Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a); return chainOf([[-2, c * 4, s * 4], [0, c * 10, s * 10], [9, c * 12, s * 12], [14, c * 5, s * 5]], 1.8, 0.3, i % 2 ? '#c4bba6' : '#8a8272'); }))]
  }),
  // Shroud: grave-cloth with nobody left in it
  wraith: () => human({
    dim: { hip: 30, sw: 7.5 }, noLegs: true,
    body: [robe([[2, -28], [8, -20], [9.5, -8], [6.6, 2], [7.6, 13], [5.6, 18], [2.6, 21]], '#a3a49e', 0, 7, 0.34, 24, -9), tatter(8, -14, 13, '#7d7f7c', 9), robe([[9.8, 12], [8, 17], [4, 21]], '#8c8e8a', 0, 5, 0.24)],
    head: [ball([-0.4, 5, 0], [5.8, 7, 5.4], '#8c8e8a'), limb([-1, 9, 0], [-9, 13, 0], 4.4, 0.3, '#8c8e8a'), ball([2.6, 4.4, 0], [3.8, 5.2, 4.1], '#0b0c10'), limb([5.8, 7.4, -2], [5.8, 2, 2], 0.6, 0.4, '#bfe8f4', 2, 4)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3, 2.8, '#a3a49e')], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 2.7, 5.2, '#a3a49e'), tatter(3, -l + 1, 10, '#7d7f7c', 5), fingers(l - 1, '#0b0c10', 8)]
  }),
  // Hired mourner: paid once, long ago, and never told to stop
  necro: () => human({
    dim: { sw: 8 }, noLegs: true, scale: 1.08,
    body: [robe([[14.5, -26], [11, -13], [7, -1], [6.6, 8], [8, 15], [5.6, 19], [2.6, 21]], '#24232a', 0, 8, 0.2), tatter(13, -22, 5, '#18171c', 12), slab([7, -5, 0], [1.4, 30, 5], '#4d4a55', 0, Q(0, 0, 0.18)), robe([[13, 8], [10, 15], [4.4, 21]], '#1c1b21', 0, 9, 0.2)],
    head: [mask(3, 4.6, 5, '#6dffa6'), robe([[9, -7], [7.6, 2], [7, 9], [3, 13.6], [0.3, 14.6]], '#1c1b21', 0, 7, 0.14).geo ? part(robe([[9, -7], [7.6, 2], [7, 9], [3, 13.6], [0.3, 14.6]], '#1c1b21', 0, 7, 0.14).geo, [-3.4, 0, 0], null, [1, 1, 1], '#1c1b21') : [], limb([7.2, 1.4, -2], [7.6, -5, -2.4], 0.5, 0.4, '#6dffa6', 2, 4)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.2, 3, '#24232a')], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 2.9, 4.6, '#24232a'), ball([0, -l - 0.5, 0], 1.8, CHALK)],
    left: [], extra: [J('bell', 'foreR', [0, -11, 0], limb([0, -26, 0], [0, 32, 0], 1.2, 1.2, '#2c2622'), chainOf([[0, 32, 0], [3, 37, 0], [9, 36, 0]], 1.1, 0.8, '#2c2622'), limb([9, 36, 0], [9, 32, 0], 0.4, 0.4, IRON, 0.6, 4), slab([9, 27, 0], [5, 8, 5], '#6dffa6', 1.9), [31.4, 22.6].map(y => slab([9, y, 0], [7, 1.4, 7], IRON2, 0.8)), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(p => limb([9 + p[0] * 3, 22.6, p[1] * 3], [9 + p[0] * 3, 31.4, p[1] * 3], 0.5, 0.5, IRON2, 0.8, 4)))]
  }),
  pet: () => human({
    dim: { hip: 9, leg: 4, shin: 5, arm: 6, fore: 6, sw: 6, hw: 3.4, ch: 11, hx: 1 }, ...bootLeg('#6b6a44', '#54532f', 2.2),
    body: [ball([0, 6, 0], [7.4, 7.6, 7.4], '#7d7a4a'), ball([4, 7, 2], 2.8, '#d9ff7a', 2), ball([-3, 9, -5], 2.2, '#d9ff7a', 2), limb([0, 12, 3], [0, 16, 3], 0.8, 0.7, BONE), ball([0, 17, 3], [3.4, 1.8, 3.4], '#c8e08a', 1.5)], head: [ball([0, 2, 0], [4.6, 4, 4.4], '#8a8656'), ball([3.8, 2.6, 1.7], 1, '#f4ffd0', 2), ball([3.8, 2.6, -1.7], 1, '#f4ffd0', 2)],
    arm: (s, l) => [limb([0, 0, 0], [0, -l, 0], 1.9, 1.5, '#7d7a4a')], fore: (s, l) => [limb([0, 0, 0], [0, -l, 0], 1.5, 1.2, '#7d7a4a')]
  }),
  /* ---- People ---- */
  npc_hessel: () => human({ // the last mason
    dim: { sw: 8.4, hx: 3 }, ...bootLeg('#4a443a', LEATH2, 3), body: [chainOf([[0, 0, 0], [0, 9, 0], [3, 18, 0]], 6.6, 6.6, '#7d7668'), robe([[9.6, -15], [8, -3], [7.6, 3]], '#6b5238', 0, 5, 0.16), slab([7, -2, 0], [1.6, 24, 11], '#8a6a48', 0, Q(0, 0, 0.1)), slab([-4, 17, 0], [10, 3, 17], '#5a5348')], head: [ball([0, 4.4, 0], [4.8, 5.4, 4.6], '#b39478'), ball([1.6, 0.6, 0], [4, 5.4, 3.8], '#c9c4b8'), ball([-0.8, 7.4, 0], [5, 3.6, 5], '#a8a294'), slab([4, 5.4, 0], [1.6, 1.8, 9.4], '#d8d2c2')],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.2, 2.8, '#7d7668')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.7, 2.4, '#b39478'), ball([0, -l - 0.8, 0], 2.4, '#a8866c')], right: [limb([-4, -12, 0], [10, -12, 0], 1.1, 1.1, WOOD), slab([11, -12, 0], [6, 9, 6], IRON, 0.8)], left: [limb([-3, -12, 0], [11, -12, 0], 1.1, 0.7, '#9a9da4', 0.9)] }),
  npc_wren: () => human({ // a girl in a grey dress, always wet from the rain
    dim: { hip: 18, sw: 5.4, ch: 14, arm: 8, fore: 8 }, noLegs: true, scale: 0.94, body: [robe([[9.4, -17], [7.4, -9], [4.8, -1], [4.6, 5], [5, 10], [2.2, 14]], '#c4c6c4', 0.1, 8, 0.2), robe([[5.2, 0], [5.4, 1.4], [5.2, 2.8]], '#7d8a94', 0, 1, 0)], head: [ball([0, 4, 0], [4.2, 4.8, 4], '#d8c8b4'), ball([-1.4, 4.6, 0], [4.6, 5.4, 4.8], '#3a332e'), robe([[4.6, -10], [4.8, -2], [4, 4]], '#3a332e', 0, 5, 0.1).geo ? part(robe([[4.6, -10], [4.8, -2], [4, 4]], '#3a332e', 0, 5, 0.1).geo, [-2.4, 0, 0], null, [0.7, 1, 1], '#3a332e') : [], ball([3.8, 4.4, 1.5], 0.6, '#1a1a22'), ball([3.8, 4.4, -1.5], 0.6, '#1a1a22')],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2, 1.7, '#c4c6c4')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 1.6, 1.4, '#d8c8b4')] }),
  npc_edrin: () => human({ // a soldier who keeps his names in a notebook
    dim: { sw: 9, hw: 4.4 }, leg: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.8, 3.2, '#4a4e57', 0.4)], shin: (s, l) => [limb([0, 1, 0], [0, -l + 2, 0], 3.4, 3, IRON2, 0.6), ball([2, -l + 1.8, 0], [5, 2.4, 3], IRON2, 0.5)], body: [robe([[9, -10], [7.4, -1], [8, 9], [8, 16], [4.4, 20]], '#6d5a44', 0, 5, 0.1), slab([6, 11, 0], [5, 11, 13], IRON, 0.7), slab([-8, 0, 0], [1.6, 36, 15], '#7d6a3e', 0, Q(0, 0, -0.14)), slab([5, -1, 7], [4, 6, 5], '#6b4a30')], head: [ball([0, 4.4, 0], [4.8, 5.4, 4.6], '#c0a084'), ball([-1.4, 6.4, 0], [5, 4.4, 5], '#5a4030'), ball([3, 1.4, 0], [2.6, 2.8, 3.6], '#5a4030'), ball([4.6, 5, 1.7], 0.7, '#1a1a22'), ball([4.6, 5, -1.7], 0.7, '#1a1a22')],
    arm: (s, l) => [ball([0, 0.5, s * 1.4], [5, 4.6, 5], IRON, 0.7), limb([0, 0, 0], [0, -l, 0], 3.2, 2.8, '#6d5a44')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3, 3.1, IRON2, 0.6), ball([0, -l - 1, 0], 2.4, LEATH)], right: [slab([13, -12, 0], [30, 3.4, 1.1], '#9a9da4', 1), limb([28, -12, 0], [34, -12, 0], 1.7, 0.05, '#9a9da4', 1, 4), slab([-2, -12, 0], [2, 2.4, 9], GOLD, 0.8), limb([-3, -12, 0], [-9, -12, 0], 1.1, 1.1, LEATH)] }),
  npc_pim: () => human({ // the ledger boy, who counts
    dim: { hip: 15, leg: 7, shin: 8, sw: 5, hw: 2.6, ch: 13, arm: 7, fore: 7 }, scale: 0.95, ...bootLeg('#4a4038', LEATH2, 2.2), body: [robe([[6.4, -8], [5.2, 0], [5.2, 8], [2.4, 13]], '#6b4a42', 0, 5, 0.12), slab([5, 5, 0], [3, 9, 8], '#6b4a30', 0, Q(0, 0, 0.3)), slab([5.8, 5.4, 0], [2.6, 8, 7], BONE, 0, Q(0, 0, 0.3))], head: [ball([0, 4, 0], [4.2, 4.6, 4.1], '#c9a88c'), ball([-0.8, 6.4, 0], [4.7, 3.4, 4.8], '#8a5a34'), mirror(s => ball([3.8, 4.2, s * 1.7], [0.6, 1.3, 1.3], '#e8e4d4', 0.8)), limb([3, 9, 3], [9, 11, 4], 0.4, 0.8, CHALK, 0, 4)], arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 1.9, 1.7, '#6b4a42')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 1.7, 1.5, '#6b4a42'), ball([0, -l, 0], 1.4, '#c9a88c')] }),
  npc_tobin: () => human({ // gravedigger, cheerful about it
    dim: { sw: 9.4 }, ...bootLeg('#3f3a30', '#2a2620', 3.4), body: [ball([1, 4, 0], [8.6, 8, 9], '#5a5240'), robe([[10.4, -16], [9.2, -3], [9, 8], [8.6, 15], [4.4, 20]], '#4d4838', 0, 6, 0.12), slab([7.4, 6, 0], [2, 3, 18], LEATH)], head: [ball([0, 4.4, 0], [5, 5.4, 4.8], '#c49a7c'), ball([4.8, 3.4, 0], [1.6, 1.4, 1.5], '#c4806a'), ball([1.6, 0.4, 0], [4.2, 2.6, 4.2], '#8a7a5a'), limb([0, 7.6, 0], [0, 8.8, 0], 9.4, 9, '#33301f', 0, 12), limb([0, 8.6, 0], [0, 13, 0], 5.4, 5, '#33301f', 0, 10)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.6, 3.2, '#4d4838')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3, 2.8, '#c49a7c'), ball([0, -l - 1, 0], 2.7, '#a87e62')], left: [limb([0, -34, 0], [0, 14, 0], 1.2, 1.2, WOOD), slab([0, -39, 0], [1.4, 13, 9], '#8d8f94', 0.8)] }),
  /* ---- Keepers of the five places ---- */
  // Marrec the Gatewright: still carrying the gate he failed to close
  boss_bone: () => human({
    scale: 2.1, dim: { sw: 12, hw: 5.4, ch: 22, hx: 2 }, leg: (s, l) => [limb([0, 1, 0], [0, -l, 0], 4.6, 3.8, '#4a4640'), slab([2.4, -5, 0], [4, 10, 7], IRON2, 0.7)], shin: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 3.8, 3.4, '#3d3a36'), ball([1, 0, 0], 3.8, IRON, 0.8), slab([2.4, -l + 1.4, 0], [9, 2.8, 5], IRON2, 0.6)],
    body: [ball([0, 6, 0], [9, 10, 10.4], '#57524a'), ball([1, 15, 0], [10.4, 8, 12.6], '#625c52'), robe([[11, -14], [9, -3], [8, 2]], '#4a3a30', 0, 5, 0.3), tatter(10, -11, 8, '#33281f', 9), [-3, -2, -1, 0, 1, 2, 3].map(i => limb([-13, -14, i * 5], [-15, 42, i * 5], 1.4, 1.4, IRON2, 0.8, 5)), [-8, 4, 16, 28, 38].map(y => limb([-13.4 - y * 0.03, y, -17], [-13.4 - y * 0.03, y, 17], 1.5, 1.5, IRON2, 0.8, 5)), [-3, -2, -1, 0, 1, 2, 3].map(i => limb([-13, -14, i * 5], [-12.8, -21, i * 5], 2, 0.1, IRON, 0.9, 4)), slab([-15, 43, 0], [6, 7, 42], WOOD), mirror(s => limb([-13, 20, s * 8], [8, 14, s * 7], 1.7, 1.7, '#7d7466', 0, 5)), ball([10, 12, 0], [2, 4, 4], '#15120f'), ball([11, 12, 0], [1.6, 2.4, 2.4], '#ffb04a', 2)],
    head: [ball([0, 4.6, 0], [5.4, 6, 5.2], '#4a4640'), mask(3.4, 4.6, 5.6), limb([-1, 9, 0], [-1, 11, 0], 6.4, 6, IRON2, 0.8, 8)],
    arm: (s, l) => [ball([0, 0.6, s * 1.5], [6.4, 5.6, 6.4], '#625c52'), limb([0, 0, 0], [0, -l, 0], 4.4, 3.8, '#57524a')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 4, 4.4, '#57524a'), limb([0, -3, 0], [0, -l + 2, 0], 4.9, 5, IRON2, 0.7), ball([0, -l - 1, 0], 3.6, '#3d3a36')],
    right: [limb([-12, -12, 0], [26, -12, 0], 1.8, 1.8, WOOD), slab([29, -12, 0], [11, 24, 11], '#5e636c', 0.4), slab([29, -23, 0], [13, 3, 13], IRON2, 0.9), slab([29, -1, 0], [13, 3, 13], IRON2, 0.9), slab([35, -12, 0], [1, 14, 1.4], LAMP, 1.8)]
  }),
  // Mother Graft: the oldest tree, and everyone she took in
  boss_brood: () => ({
    kind: 'bug', scale: 1.15, big: true, joints: [J('body', null, [0, 38, 0], chainOf([[-4, -20, 0], [-8, 2, 0], [2, 24, 0], [-4, 46, 0]], 21, 13, '#a39a86'), [[-18, -4, 10], [10, -2, -12], [-14, 18, -10]].map((p, i) => rock(p, [12, 14, 11], i % 2 ? '#8a8272' : '#7a7364')), branch([-4, 42, 0], 52, '#b8ae98', 0.4, 6.4), branch([-10, 22, 8], 36, '#a39a86', 2.2, 4.4), [[26, 74, 16], [-30, 78, 14], [-8, 88, -28], [20, 62, -26], [-36, 58, -16], [6, 96, 10]].map((p, i) => [limb([p[0], p[1] + 16, p[2]], p, 0.5, 0.5, '#5e5648', 0, 4), ball(p, 5.4, i % 2 ? '#ffd27a' : '#ff9d5a', 2), limb([p[0], p[1] + 4, p[2]], [p[0], p[1] + 8, p[2]], 4, 1, '#5e5648', 0, 7)]), [[17, 16, 0, 8], [12, -4, 10, 5.6], [10, 0, -13, 5], [5, 38, 7, 5]].map((m, i) => { const a = -Math.atan2(m[2], m[0]), q = Q(0, a, 0), f = (x, y, z) => { const v = V3(x, y, z).applyQuaternion(q); return [m[0] + v.x, m[1] + v.y, m[2] + v.z]; }, r = m[3]; return [part(GEO.ball, m.slice(0, 3), q, [r * 0.62, r * 1.16, r * 0.86], CHALK, 0.12), limb(f(r * 0.66, r * 0.6, -r * 0.5), f(r * 0.7, -r * 0.4, r * 0.5), r * 0.12, r * 0.08, i ? '#ffb04a' : '#ff7a5a', 2, 4)]; })),
      ...[0, 1, 2, 3].flatMap(i => mirror(s => J('leg' + (i * 2 + (s > 0 ? 1 : 0)), 'body', [12 - i * 8, -12, s * 10], chainOf([[0, 0, 0], [12 - i * 8, 18, s * 24], [20 - i * 14, 2, s * 44], [24 - i * 17, -26, s * 56]], 7, 1.2, i % 2 ? '#8a8272' : '#a39a86'), limb([20 - i * 14, 2, s * 44], [30 - i * 16, -14, s * 40], 2.4, 0.3, '#8a8272', 0, 5))))]
  }),
  // The Six Clerks: one ledger, one desk, one enormous robe
  boss_choir: () => ({
    kind: 'mass', scale: 1.25, joints: [J('body', null, [0, 6, 0], robe([[38, -6], [33, 6], [26, 24], [20, 40], [13, 54], [6, 62]], '#4a3a42', 0, 13, 0.18, 34), robe([[38.4, -6], [35, 0]], BONE2, 0, 13, 0.18, 34), Array.from({ length: 18 }, (_, i) => { const a = i * 2.4, y = 4 + (i * 7) % 42, r = 34 - y * 0.42; return slab([Math.cos(a) * r, y, Math.sin(a) * r], [0.8, 11, 8], i % 3 ? BONE : '#b8a888', 0, Q(0, -a, 0.36)); }), [[17, 34, 14], [21, 28, -10], [9, 46, -13], [6, 50, 12], [18, 50, 0], [0, 66, 0]].map((p, i) => { const a = i === 5 ? 0 : Math.atan2(p[2], p[0]), q = Q(0, -a, 0), f = (x, y, z) => { const v = V3(x, y, z).applyQuaternion(q); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; }, r = i === 5 ? 8 : 6.6; return [part(GEO.ball, f(-2.4, 0.6, 0), q, [r * 1.1, r * 1.35, r * 1.12], '#33272e'), part(GEO.ball, f(1.8, 0, 0), q, [r * 0.62, r * 1.1, r * 0.82], CHALK, 0.1), limb(f(r * 0.86, r * 0.5, -r * 0.46), f(r * 0.88, -r * 0.42, r * 0.46), r * 0.11, r * 0.08, '#ff6a7a', 2, 4)]; }), limb([0, 74, 0], [0, 83, 0], 3, 2.6, BONE, 0, 8), ball([0, 86, 0], [1.6, 3, 1.6], LAMP, 2), [2.4, 4.4].map(a => [limb([Math.cos(a) * 9, 60, Math.sin(a) * 9], [Math.cos(a) * 9, 67, Math.sin(a) * 9], 2.4, 2.2, BONE, 0, 8), ball([Math.cos(a) * 9, 69.4, Math.sin(a) * 9], [1.3, 2.4, 1.3], LAMP, 2)])),
      ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + 0.2, c = Math.cos(a), s = Math.sin(a), t = [c * 40, i % 2 ? 26 : 12, s * 40]; return J('tent' + i, null, [c * 20, 28, s * 20], chainOf([[0, 0, 0], [c * 18, 14, s * 18], [c * 30, 8, s * 30], t], 5.6, 2, '#33272e'), ball(t, 2.8, '#1c161a'), [-1, 0, 1].map(k => limb(t, [t[0] + c * 7 - s * k * 3, t[1] - 4, t[2] + s * 7 + c * k * 3], 1, 0.3, '#1c161a', 0, 4)), i % 2 ? [limb([t[0] + c * 4, t[1] - 5, t[2] + s * 4], [t[0] - c * 2, t[1] + 15, t[2] - s * 2], 0.7, 2.6, CHALK, 0, 4)] : slab([t[0] + c * 4, t[1] - 5, t[2] + s * 4], [9, 1, 11], BONE, 0, Q(0, -a, 0))); })]
  }),
  // Brannoc: a lime kiln that was given a man's name
  boss_cinder: () => human({
    scale: 2.05, dim: { hip: 25, leg: 11, shin: 14, arm: 14, fore: 15, sw: 16, hw: 7, ch: 25, hx: 3 }, leg: (s, l) => [limb([0, 1, 0], [0, -l, 0], 6.8, 5.6, '#7a4a38', 0, 7), limb([0, -4, 0], [0, -6, 0], 6.8, 6.8, IRON2, 0.7, 8)], shin: (s, l) => [limb([0, 1, 0], [0, -l + 2, 0], 5.6, 6, '#6b4032', 0, 7), slab([2, -l + 2.4, 0], [14, 5, 10], '#4a3a34')],
    body: [limb([0, -2, 0], [0, 12, 0], 11, 14, '#7a4a38', 0, 10), limb([0, 12, 0], [0, 24, 0], 14, 9, '#8a5642', 0, 10), [0, 6, 12, 18].map(y => limb([0, y, 0], [0, y + 0.8, 0], [11.6, 13, 14.3, 11.8][y / 6], [11.6, 13, 14.3, 11.8][y / 6], '#3f2a22', 0, 10)), limb([0, 11, 0], [0, 13, 0], 14.6, 14.6, IRON2, 0.8, 12), slab([12, 6.4, 0], [6, 11, 12], '#2a1c17'), slab([14.6, 6.4, 0], [2, 8.6, 9], '#ff9a3a', 2), [-2, 0, 2].map(i => limb([16, 2, i * 1.7], [16, 11, i * 1.7], 0.6, 0.6, IRON2, 0.8, 4)), mirror(s => [limb([-5, 20, s * 9], [-7, 38, s * 10], 4.6, 3.8, '#6b4032', 0, 8), limb([-7, 37, s * 10], [-7, 40, s * 10], 5, 5, IRON2, 0.7, 8), limb([-7, 39.6, s * 10], [-7, 40.6, s * 10], 3.4, 3.4, '#ffb04a', 2, 8)]), Array.from({ length: 8 }, (_, i) => rock([Math.cos(i * 0.8) * 12, 21 + (i % 2) * 2, Math.sin(i * 0.8) * 12], [4.4, 3, 4.4], '#d8d2c2'))],
    head: [limb([0, -1, 0], [0, 9, 0], 5.6, 5, '#8a5642', 0, 8), mask(4, 4.4, 5, '#ffd27a'), limb([0, 9, 0], [0, 10.6, 0], 6.2, 6.2, IRON2, 0.8, 8)],
    arm: (s, l) => [rock([0, 1.5, s * 1.5], [8.6, 7.4, 8.4], '#8a5642'), limb([0, 0, 0], [0, -l, 0], 5.4, 4.8, '#6b4032', 0, 7)], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 5, 7, '#7a4a38', 0, 7), limb([0, -6, 0], [0, -8, 0], 6.8, 7, IRON2, 0.8, 8), rock([0, -l - 2, 0], 7.4, '#5a372c'), limb([0, -l - 4, 0], [0, -l - 9, 0], 5, 4, '#ff8a2c', 2, 7)]
  }),
  // King Osmer: a statue that would not stop speaking
  boss_eye: () => ({
    kind: 'eye', scale: 1.15, joints: [J('body', null, [0, 58, 0], robe([[10, -46], [24, -36], [30, -18], [26, 0], [30, 14], [22, 24], [9, 30]], '#3a3b42', 0.15, 9, 0.14, 26), [0, 1, 2].map(i => chainOf([[27 - i * 2, 14 - i * 12, (i - 1) * 12], [29 - i * 4, 0 - i * 9, (i - 1) * 9], [25 - i * 2, -14 - i * 8, (i - 1) * 14]], 1.4, 0.5, '#e0b85a', 1.7)), slab([-10, 14, 0], [18, 7, 62], '#2a2b31', 0.2), mirror(s => [limb([-4, 14, s * 30], [10, -10, s * 34], 8, 6, '#3a3b42', 0.15, 7), limb([10, -10, s * 34], [30, -8, s * 24], 6, 5, '#45464e', 0.15, 7), ball([32, -8, s * 23], 5.6, '#565860', 0.2)]), ball([2, 40, 0], [12, 14.5, 12], '#565860', 0.2), limb([0, 49, 0], [0, 54, 0], 12.6, 13, '#a8884e', 0.8, 10), Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, h = i % 3 === 0 ? 24 : 13; return limb([Math.cos(a) * 12.4, 53, Math.sin(a) * 12.4], [Math.cos(a) * 14, 53 + h, Math.sin(a) * 14], 2.6, 0.4, '#a8884e', 0.8, 4); })),
      J('iris', 'body', [2, 40, 0], ball([9, -1, 0], [5, 12, 9], CHALK, 0.15), limb([14, 7, -6], [14.6, -7, 6], 1.5, 0.9, '#ffd27a', 2, 5), limb([14, 1, 0], [13.4, -9, -5], 0.9, 0.4, '#ffd27a', 2, 5)),
      ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, c = Math.cos(a), s = Math.sin(a), r = i % 2 ? 58 : 48; return J('tent' + i, 'body', [-6, c * 4 + 8, s * 6], slab([-10, c * r, s * r], [5, 22, 14], i % 2 ? '#565860' : '#45464e', 0.1, Q(a, 0.2, 0)), i % 3 ? [] : slab([-7, c * r, s * r], [0.8, 2, 9], '#ffd27a', 1.8, Q(a, 0.2, 0))); })]
  }),
  boss_buried: () => { const m = MODEL.brute(); m.scale = 1.75; m.joints.find(j => j.name === 'body').parts.push(rock([4, 32, 10], [9, 7, 9], '#4f4030'), rock([-2, 34, -8], [11, 7, 9], '#5a4a38'), branch([0, 34, 0], 22, '#6b6558', 1.2, 2.2)); m.joints.find(j => j.name === 'foreL').parts.push(slate([4, -22, 0], [24, 8, 22], SLATE2)); return m; },
  boss_moth: () => { const m = MODEL.necro(); m.scale = 1.8; m.joints.find(j => j.name === 'body').parts.push(mirror(s => [part(GEO.ball, [-10, 12, s * 24], Q(s * 0.2, s * 0.35, 0), [2, 21, 19], '#b8a888', 0.2), part(GEO.ball, [-9, 12, s * 25], Q(s * 0.2, s * 0.35, 0), [2.2, 9, 8], '#4a3a30', 0.1), part(GEO.ball, [-8, 13, s * 25], Q(s * 0.2, s * 0.35, 0), [2.2, 4, 4], '#ffb04a', 1.9), part(GEO.ball, [-10, -9, s * 18], Q(s * -0.3, s * 0.35, 0), [2, 13, 12], '#8a7a5e', 0.1)])); m.joints.find(j => j.name === 'head').parts.push(mirror(s => chainOf([[2, 12, s * 2], [6, 19, s * 6], [10, 22, s * 11]], 0.9, 0.5, BONE))); return m; },
  boss_quill: () => { const m = MODEL.cultist(); m.scale = 1.85; m.joints.find(j => j.name === 'body').parts.push(Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * 0.27; return limb([-7, 15, a * 6], [-15, 15 + Math.cos(a) * 28, Math.sin(a) * 30], 0.8, 2.6, i % 2 ? CHALK : '#6d6860', 0, 4); })); m.joints.find(j => j.name === 'foreR').parts.push(limb([-8, -12, 0], [30, -12, 0], 1, 1.8, '#1c161a'), limb([30, -12, 0], [42, -12, 0], 3.4, 0.1, IRON, 1, 4)); return m; },
  boss_edrin: () => { const m = MODEL.npc_edrin(); m.scale = 1.5; m.joints.find(j => j.name === 'head').parts = [ball([0, 4.4, 0], [4.8, 5.4, 4.6], '#5a4030'), mask(3, 4.4, 5, '#ff7a5a')]; m.joints.find(j => j.name === 'body').parts.push(tatter(9, -6, 14, '#4a3a30', 10)); return m; },
  boss_door: () => { const m = MODEL.shield(); m.scale = 1.85; m.joints.find(j => j.name === 'body').parts.push(slab([-9, 12, 0], [3, 46, 24], '#3f3024'), slab([-10.8, 12, 0], [1, 4, 24], IRON2, 0.8), mirror(s => limb([0, 20, s * 11], [-2, 31, s * 15], 2.2, 0.2, IRON, 0.9, 5))); m.joints.find(j => j.name === 'head').parts.push(limb([0, 11, 0], [0, 13.6, 0], 6.4, 7, GOLD, 0.7, 8)); return m; },
  /* ---- Props ---- */
  urn: () => prop(robe([[5, 0], [9, 5], [11, 13], [7.4, 21], [5, 24], [6.6, 27]], '#8a7a66', 0.05, 1, 0), limb([0, 25, 0], [0, 26.6, 0], 5, 5, '#15100c'), slab([9.6, 14, 0], [2.4, 7, 6], CHALK), limb([11.2, 17, -2], [11.2, 11, 2], 0.5, 0.4, '#3a332a', 0, 4)),
  crate: () => prop(slab([0, 12, 0], [26, 24, 22], WOOD), [-8, 0, 8].map(z => slab([13.2, 12, z], [0.8, 23, 0.8], '#2f2419')), [3, 21].map(y => [slab([0, y, 0], [27.4, 3, 23.4], '#46362a')]), slab([0, 24.6, 0], [28, 1.6, 24], '#6b553e'), slab([3, 25.6, 2], [10, 0.8, 14], BONE2, 0, Q(0, 0.4, 0))),
  // quicklime cask: do not get it wet
  barrel: () => prop(robe([[10, 0], [13, 8], [13.6, 15], [12.6, 23], [10, 30]], '#6b553e', 0.05, 14, 0.02, 28), [5, 24].map(y => robe([[12.8, y - 1.6], [13.8, y], [12.8, y + 1.6]], IRON2, 0.8, 1, 0)), ball([0, 30, 0], [9, 3.4, 9], '#f0f4c8', 1.5), [0, 1, 2, 3].map(i => { const a = i * 1.57; return slab([Math.cos(a) * 13.4, 15, Math.sin(a) * 13.4], [1.4, 8, 6], '#ff8a3a', 1.8, Q(0, -a, 0)); })),
  chest: () => prop(slab([0, 8, 0], [22, 16, 38], '#5e636c', 0.1), slab([0, 17.4, 0], [25, 4, 41], '#6d727b', 0.1), slab([0, 20, 0], [16, 2, 32], '#5a5f68', 0.1), [0, 1, 2].map(i => slab([11.4, 12 - i * 3.6, 0], [0.8, 1.1, 26 - (i % 2) * 8], LAMP, 1.7))),
  openchest: () => prop(slab([0, 8, 0], [22, 16, 38], '#5e636c', 0.1), slab([0, 16.2, 0], [17, 0.8, 32], '#0c0a0a'), slab([-15, 9, 3], [4, 25, 41], '#6d727b', 0.1, Q(0, 0, 0.4)), Array.from({ length: 9 }, (_, i) => ball([Math.sin(i * 5) * 6, 16.6, Math.cos(i * 3) * 12], [2, 0.9, 2], GOLD, 0.9))),
  shrine: () => prop(limb([0, 0, 0], [0, 6, 0], 24, 22, '#5a5e66', 0, 8), limb([0, 6, 0], [0, 10, 0], 19, 18, '#6b6f77', 0, 8), limb([0, 10, 0], [0, 24, 0], 9, 7, '#5a5e66', 0, 8), robe([[7, 23], [15, 27], [19, 34], [17.6, 34.6], [13, 30], [2, 29]], '#7a7d83', 0.1, 1, 0), slate([-19, 26, 0], [6, 44, 24], '#565b64'), rock([10, 3, 18], [6, 4, 6], MOSS), rock([-10, 4, -20], [8, 4, 6], MOSS)),
  shrinewater: () => prop(limb([0, 31, 0], [0, 32.4, 0], 16, 16, '#8affb8', 2, 20)),
  // The namestone: a standing slab with one lit line, waiting
  rest: () => prop(limb([0, 0, 0], [0, 5, 0], 26, 24, '#5a5e66', 0, 7), limb([0, 5, 0], [0, 9, 0], 19, 18, '#666b73', 0, 7), slab([0, 36, 0], [9, 56, 26], '#6a6f78', 0.1), limb([-4.5, 64, 0], [4.5, 64, 0], 13, 13, '#6a6f78', 0.1, 14), Array.from({ length: 6 }, (_, i) => slab([4.8, 58 - i * 5, 0], [0.7, 1.4, 17 - (i * 5) % 8], '#3f434b')), slab([4.9, 26, 0], [1, 2, 16], LAMP, 2), mirror(s => [limb([12, 9, s * 13], [12, 14, s * 13], 2.4, 2.2, BONE, 0, 7), ball([12, 15.8, s * 13], [1, 2, 1], LAMP, 2)]), [0, 1, 2, 3].map(i => limb([14 + (i % 2) * 3, 9, (i - 1.5) * 4], [15 + (i % 2) * 3, 11, (i - 1.5) * 4], 1.6, 1.5, BONE, 0, 6))),
  // What a fallen hero was carrying: an open cloth and a heap of shards
  fallen: () => prop(slab([0, 1, 0], [30, 1.4, 26], '#4a4038', 0, Q(0, 0.5, 0)), slab([9, 2.4, -7], [15, 2, 9], '#5a4e42', 0, Q(0, -0.3, 0.12)), Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, d = 2 + i * 1.05; return limb([Math.cos(a) * d, 1, Math.sin(a) * d], [Math.cos(a) * d * 1.5, 14 - i * 0.9, Math.sin(a) * d * 1.5], 2.6, 0.2, '#9fe8ff', 1.7, 5); })),
  // An epitaph worth reading
  epi: () => prop(slate([0, 15, 0], [6, 30, 21], '#6a6f78', Q(0, 0, 0.09)), limb([-4, 30, 0], [2, 30, 0], 10.4, 10.4, '#6a6f78', 0.1, 12), rock([5, 2, 9], [6, 3.4, 5], MOSS), slab([3.4, 24, 0], [1, 1.4, 12], LAMP, 1.9, Q(0, 0, 0.09))),
  epiread: () => prop(slate([0, 15, 0], [6, 30, 21], '#6a6f78', Q(0, 0, 0.09)), limb([-4, 30, 0], [2, 30, 0], 10.4, 10.4, '#6a6f78', 0.1, 12), rock([5, 2, 9], [6, 3.4, 5], MOSS)),
  lever: () => prop(slab([0, 4, 0], [18, 8, 12], '#5a5e66'), limb([0, 8, 0], [-10, 32, 0], 1.8, 1.5, IRON, 0.8), ball([-10.4, 33, 0], 3, LAMP, 1.6)),
  gate: () => prop([-1.5, -0.5, 0.5, 1.5].map(i => limb([0, 0, i * 11], [0, 50, i * 11], 1.8, 1.8, IRON2, 0.8, 5)), [8, 26, 44].map(y => limb([0, y, -24], [0, y, 24], 1.8, 1.8, IRON2, 0.8, 5)), [-1.5, -0.5, 0.5, 1.5].map(i => limb([0, 50, i * 11], [0, 58, i * 11], 2.6, 0.1, IRON, 0.9, 4))),
  bargain: () => prop(limb([0, 0, 0], [0, 6, 0], 15, 13, '#45464e', 0.1, 7), slab([0, 24, 0], [8, 38, 20], '#2a2b32', 0.2), [32, 25, 18].map((y, i) => slab([4.4, y, 0], [0.8, 1.6, 13 - i * 3], '#ff7a8a', 1.9))),
  basin: () => prop(limb([0, 0, 0], [0, 6, 0], 24, 22, '#5a5e66', 0, 8), limb([0, 6, 0], [0, 24, 0], 9, 7, '#6b6f77', 0, 8), robe([[7, 23], [15, 27], [19, 34], [17.6, 34.6], [13, 30], [2, 29]], '#7a7d83', 0.1, 1, 0), limb([0, 31, 0], [0, 32.4, 0], 16, 16, '#9fe8ff', 2, 20)),
  anvil: () => prop(limb([0, 0, 0], [0, 14, 0], 11, 10, WOOD, 0, 9), slab([0, 18, 0], [10, 8, 14], IRON2, 0.8), slab([0, 24, 0], [13, 6, 26], IRON, 0.9), limb([0, 24, 13], [0, 25, 24], 4, 0.4, IRON, 0.9, 6), slab([1, 28, -4], [4, 1.6, 12], '#ff9a4a', 1.9)),
  still: () => prop(limb([0, 0, 0], [0, 12, 0], 13, 11, '#6b4032', 0, 9), slab([10.5, 5, 0], [3, 7, 9], '#ff9a4a', 1.8), ball([0, 20, 0], [11, 10, 11], '#a8743e', 0.8), limb([0, 28, 0], [0, 40, 0], 4, 2, '#a8743e', 0.8, 8), chainOf([[0, 40, 0], [6, 46, 8], [6, 38, 20], [6, 14, 24]], 1.8, 1.4, '#c98a4e', 0.9), limb([6, 0, 24], [6, 13, 24], 5, 3.6, '#c4ff5e', 1.2, 8)),
  maptable: () => prop([[-11, -20], [11, -20], [-11, 20], [11, 20]].map(p => limb([p[0], 0, p[1]], [p[0], 20, p[1]], 2.2, 2, WOOD, 0, 6)), slab([0, 21.6, 0], [32, 3, 52], '#5f4830'), slab([1, 23.6, -8], [20, 0.8, 26], BONE, 0, Q(0, 0.16, 0)), slab([-2, 24.2, 13], [18, 0.8, 16], BONE2, 0, Q(0, -0.4, 0)), slab([2, 24.4, -8], [9, 0.6, 14], '#3f434b', 0, Q(0, 0.16, 0)), limb([10, 23, 20], [10, 29, 20], 2.2, 2, BONE, 0, 7), ball([10, 31, 20], [1, 2, 1], LAMP, 2)),
  torch: () => prop(slab([0, 2, 0], [3, 14, 6], IRON2, 0.7), chainOf([[0, 6, 0], [7, 11, 0], [11, 8, 0]], 1.3, 1, IRON2, 0.7), limb([11, 8, 0], [11, 5, 0], 0.5, 0.5, IRON, 0.7, 4), slab([11, -1, 0], [5, 8, 5], '#ffd894', 2), [3.6, -5.6].map(y => slab([11, y, 0], [7.4, 1.6, 7.4], IRON2, 0.8)), limb([11, 4, 0], [11, 7, 0], 3.4, 0.6, IRON2, 0.8, 4), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(p => limb([11 + p[0] * 3.1, -5.6, p[1] * 3.1], [11 + p[0] * 3.1, 3.6, p[1] * 3.1], 0.6, 0.6, IRON2, 0.8, 4))),
  brazier: () => prop(limb([0, 0, 0], [0, 4, 0], 12, 10, '#5a5e66', 0, 7), limb([0, 4, 0], [0, 24, 0], 3, 2.4, IRON2, 0.7, 6), limb([0, 24, 0], [0, 26, 0], 8, 9, IRON2, 0.8, 8), Array.from({ length: 7 }, (_, i) => { const a = i * 0.9, r = i ? 6 : 0, h = 5 + (i * 5) % 6; return [limb([Math.cos(a) * r, 26, Math.sin(a) * r], [Math.cos(a) * r, 26 + h, Math.sin(a) * r], 1.9, 1.7, BONE, 0, 7), ball([Math.cos(a) * r, 28 + h, Math.sin(a) * r], [1, 2, 1], '#ffe0a0', 2)]; })),
  spikes: () => prop([-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => limb([a * 13, 0, b * 13], [a * 13, 27, b * 13], 2.6, 0.05, '#8d9097', 1, 5)))),
  vent: () => prop(limb([0, 0, 0], [0, 7, 0], 16, 13, '#6b4032', 0, 8), limb([0, 7, 0], [0, 15, 0], 10, 8, '#7a4a38', 0, 8), limb([4, 9, 0], [21, 9, 0], 4, 5.6, IRON2, 0.8), limb([21, 9, 0], [21.6, 9, 0], 4.2, 4.2, '#ff8a3c', 2), limb([0, 15, 0], [0, 16, 0], 5, 5, '#ff8a3c', 1.8)),
  weaponI: () => prop(slab([10, 0, 0], [24, 1.2, 4], '#9a9da4', 1), limb([22, 0, 0], [28, 0, 0], 2, 0.05, '#9a9da4', 1, 4), slab([-2, 0, 0], [2, 2, 10], GOLD, 0.8), limb([-3, 0, 0], [-10, 0, 0], 1.2, 1.2, LEATH)),
  helmI: () => prop(robe([[7, 0], [7.6, 5], [6, 10], [0.4, 13]], IRON, 0.8, 1, 0), mask(4.4, 5, 5)),
  ...Object.fromEntries(ORES.flatMap((o, i) => [['ore' + (i + 1), () => prop(rock([0, 7, 0], [15, 10, 13], '#4a4540'), rock([-7, 15, 5], [9, 9, 8], '#544d47'), rock([8, 12, -6], [8, 8, 8], '#3e3a36'), Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, r = 8 + (k % 3) * 3; return rock([Math.cos(a) * r, 8 + (k * 5) % 13, Math.sin(a) * r], 2.6 + (k % 2) * 1.4, o.col, i > 1 ? 1.5 : 0.9); }))],
    ['herb' + (i + 1), () => prop(ball([0, 1, 0], [9, 2.4, 9], '#2f3a22'), Array.from({ length: 7 }, (_, k) => { const a = k / 7 * TAU, h = 11 + (k * 7) % 9, x = Math.cos(a) * 6, z = Math.sin(a) * 6; return [chainOf([[x * 0.4, 0, z * 0.4], [x, h * 0.6, z], [x * 1.5, h, z * 1.5]], 1, 0.5, '#4d6a35'), ball([x * 1.5, h + 1, z * 1.5], [2.8, 2, 2.8], HERBS[i].col, 1.6)]; }))]])),
  armorI: () => prop(robe([[7, 0], [8, 7], [9.5, 14], [5, 18]], IRON, 0.9, 1, 0), mirror(s => ball([0, 14, s * 9], [5, 4, 5], IRON, 0.9))),
  ringI: () => prop(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, b = (i + 1) / 14 * TAU; return limb([Math.cos(a) * 6, 6 + Math.sin(a) * 6, 0], [Math.cos(b) * 6, 6 + Math.sin(b) * 6, 0], 1.4, 1.4, GOLD, 1, 5); }), rock([0, 14, 0], 3, '#ff4a5e', 2)),
  relicI: () => prop(rock([0, 9, 0], [6, 9, 6], '#6a5a8a', 0.8), ball([0, 9, 4], 2.6, '#e0b0ff', 2), limb([0, 0, 0], [0, 2, 0], 6, 5, GOLD, 0.9)),
  anchor: () => prop(limb([-16, 0, 0], [12, 0, 0], 2.2, 2.2, IRON, 1), chainOf([[-2, 0, -15], [9, 0, -12], [13, 0, 0], [9, 0, 12], [-2, 0, 15]], 2.6, 2.6, '#c98a4e', 1), mirror(s => limb([-2, 0, s * 15], [-9, 0, s * 13], 4, 0.1, '#e0b080', 1, 4))),
  flaskI: () => prop(ball([0, 0, 0], 4.4, '#ffffff', 2), limb([0, 4, 0], [0, 8, 0], 1.6, 1.4, '#c9bd9c'))
};
function prop(...parts) { return { kind: 'prop', scale: 1, joints: [J('body', null, [0, 0, 0], parts)] }; }

const modelCache = {};
function modelDef(type) { let d = modelCache[type]; if (!d) { d = modelCache[type] = MODEL[type](); for (const j of d.joints) j.geo = weld([j.parts]); } return d; }

/** A posed instance of a model. */
class Rig {
  constructor(type) {
    const d = this.def = modelDef(type); this.type = type; this.kind = d.kind; this.j = {}; this.meshes = []; this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.root.add(this.tilt); this.tilt.scale.setScalar(d.scale * (d.kind === 'prop' ? 1.08 : 1.26)); this.wind = 0; this.strike = 0; this.mat = null;
    for (const q of d.joints) { const m = new THREE.Mesh(q.geo, Mat.std); m.position.set(...q.pos); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; (q.parent ? this.j[q.parent] : this.tilt).add(m); this.j[q.name] = m; this.meshes.push(m); }
  }
  material(m) { if (this.mat !== m) { this.mat = m; for (const q of this.meshes) { q.material = m; q.castShadow = m === Mat.std || m === Mat.flash || m === Mat.ice; } } }
  /** Sprites land on whole pixels so a figure looks the same wherever it stands. */
  place(x, y, h, ang) { if (PIX() && x) { const q = GPX / DPR / Cam.zoom, u = Math.round(IX(x, y) / q) * q, v = Math.round(IY(x, y) / q) * q * 2; x = (v + u) * R2; y = (v - u) * R2; } this.root.position.set(x, h, y); this.root.rotation.y = -ang; }
  /** a: { walk, move 0..1, wind 0..1, strike 0..1, t, cast } */
  pose(a) {
    if (PIX()) { a.t = Math.floor(a.t * 10) / 10; a.walk = Math.round(a.walk / (TAU / 10)) * (TAU / 10); a.move = Math.round(a.move * 3) / 3; a.wind = Math.round(a.wind * 4) / 4; a.strike = Math.round(a.strike * 4) / 4; } // a few drawn frames per move
    const j = this.j, s = Math.sin(a.walk), mv = a.move, br = Math.sin(a.t * 2.2) * 0.03, w = a.wind, k = a.strike;
    if (this.kind === 'human') {
      const d = this.def.dim, rob = !j.legR;
      if (!rob) { j.legR.rotation.z = s * 0.62 * mv; j.legL.rotation.z = -s * 0.62 * mv; j.shinR.rotation.z = -0.12 - Math.max(0, Math.cos(a.walk)) * 0.9 * mv; j.shinL.rotation.z = -0.12 - Math.max(0, -Math.cos(a.walk)) * 0.9 * mv; }
      j.body.position.y = d.hip + Math.abs(Math.cos(a.walk)) * 1.6 * mv + br * 10;
      j.body.rotation.set(rob ? Math.sin(a.walk) * 0.05 * mv : 0, (w * 0.5 - k * 0.8), -0.06 - mv * 0.1 + w * 0.12 - k * 0.32 + 0);
      j.head.rotation.set(0, -(w * 0.5 - k * 0.8) * 0.7, 0.05 + br + 0);
      const hold = a.hold === undefined ? 0.55 : a.hold;
      j.armR.rotation.set(-0.16 - w * 0.3, 0, hold * 0.35 - s * 0.35 * mv + w * 2.1 + k * 1.0); j.foreR.rotation.z = hold + 0.25 + w * 0.7 - k * 0.6;
      j.armL.rotation.set(0.16 + (a.cast || 0) * 0.3, 0, 0.12 + s * 0.35 * mv + (a.cast || 0) * 1.3 + (this.def.door ? 0.75 : a.both ? w * 1.9 + k * 0.9 + 0.3 : 0)); j.foreL.rotation.z = 0.45 + (this.def.door ? 0.4 : 0);
      if (this.type === 'archer') { j.armL.rotation.z = 0.5 + w * 1.05; j.foreL.rotation.z = 0.25 - w * 0.2; j.armR.rotation.set(0, w * 0.5, 0.2 + w * 1.2); j.foreR.rotation.z = 0.4 + w * 1.5; }
      if (j.halo) j.halo.rotation.x = a.t * 0.5; if (j.orbit) { j.orbit.rotation.y = a.t * (w > 0.3 ? 7 : 1.7); } if (j.bell) j.bell.rotation.z = -(hold + 0.25 + hold * 0.35) - w * 2.4 + Math.sin(a.t * 24) * 0.16 * w;
      if (this.type === 'bloat') j.body.scale.setScalar(1 + Math.sin(a.t * (w > 0 ? 32 : 4)) * (0.025 + w * 0.09) + w * 0.12);
    } else if (this.kind === 'bug') { for (let i = 0; i < 8; i++) if (j['leg' + i]) { const q = a.walk * (this.def.big ? 1 : 1.6) + (i % 2 ? 0 : Math.PI) + (i >> 1) * 1.3; j['leg' + i].rotation.set(Math.max(0, Math.cos(q)) * 0.35 * (i % 2 ? -1 : 1) * (mv * 0.8 + 0.2), Math.sin(q) * 0.36 * (mv * 0.8 + 0.2), 0); } j.body.rotation.z = w * 0.25 - k * 0.3; j.body.position.y = this.def.joints[0].pos[1] + br * 14 + Math.abs(s) * mv; }
    else if (this.kind === 'crab') {
      const big = this.def.big; for (let i = 0; i < 6; i++) { const q = a.walk * (big ? 1.1 : 1.7) + (i % 2 ? 0 : Math.PI) + (i >> 1) * 1.1; j['leg' + i].rotation.set(Math.max(0, Math.cos(q)) * 0.4 * (i % 2 ? -1 : 1) * mv, Math.sin(q) * 0.42 * mv, 0); }
      j.body.position.y = this.def.joints[0].pos[1] * (1 + w * 0.12 - k * 0.1) + br * (big ? 40 : 14) + Math.abs(s) * mv * (big ? 3 : 1); j.body.rotation.z = w * 0.2 - k * 0.16;
      j.clawR.rotation.set(0, -w * 0.5 + k * 0.3, 0.15 + w * 0.95 - k * 0.5 + Math.sin(a.t * 2.4) * 0.08); j.clawL.rotation.set(0, w * 0.5 - k * 0.3, 0.1 + w * 0.8 - k * 0.5 + Math.cos(a.t * 2.4) * 0.08);
    } else if (this.kind === 'jelly') {
      const p = Math.sin(a.t * 3 + a.walk * 0.4); j.body.position.y = this.def.y + Math.sin(a.t * 1.7) * this.def.y * 0.07 - k * 6; j.body.scale.set(1 + p * 0.06 + w * 0.12, 1 - p * 0.08 - w * 0.1, 1 + p * 0.06 + w * 0.12); j.body.rotation.z = -mv * 0.2 + w * 0.2 - k * 0.4;
      for (let i = 0; i < 8; i++) j['tent' + i].rotation.set(Math.sin(a.t * 2.4 + i * 0.9) * 0.24, 0, Math.cos(a.t * 2 + i * 1.3) * 0.2 - mv * 0.35 + k * 0.9);
    } else if (this.kind === 'pod') { j.stalk.rotation.z = Math.sin(a.t * 1.7) * 0.09 + w * 0.24 - k * 0.3; j.stalk.rotation.x = Math.sin(a.t * 1.3) * 0.08; j.eye.scale.setScalar(1 + w * 0.22); j.base.rotation.y = 0.3; }
    else if (this.kind === 'mass') { j.body.rotation.set(Math.sin(a.t * 1.1) * 0.04, 0, Math.sin(a.t * 1.6) * 0.04 + w * 0.14 - k * 0.15); j.body.scale.y = 1 + Math.sin(a.t * 2) * 0.02 + w * 0.05; for (let i = 0; i < 8; i++) j['tent' + i].rotation.set(Math.sin(a.t * 2 + i) * 0.16, Math.sin(a.t * 1.6 + i * 2) * 0.35, Math.cos(a.t * 2 + i) * 0.16); }
    else if (this.kind === 'eye') { j.body.position.y = 62 + Math.sin(a.t * 1.4) * 5; j.body.rotation.z = -0.12 + w * 0.12; j.iris.scale.setScalar(1 + w * 0.25); j.iris.rotation.set(0, Math.sin(a.t * 0.9) * 0.1, Math.cos(a.t * 1.2) * 0.08); for (let i = 0; i < 10; i++) j['tent' + i].rotation.set(Math.sin(a.t * 1.7 + i) * 0.22, Math.sin(a.t * 1.3 + i * 1.7) * 0.25, Math.cos(a.t * 1.5 + i * 2) * 0.14); }
  }
}
