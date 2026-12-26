/* =====================================================================
   8k. BLACK WATER ART: the room, the reflection, and everything a mirrored caster leaves lying about
   Whatever can hurt the hero keeps a red edge, with the colour of its skill inside.
   ===================================================================== */
MODEL.waterstone = () => prop(limb([0, 0, 0], [0, 6, 0], 25, 23, '#5a5e66', 0, 9), limb([0, 6, 0], [0, 7, 0], 19, 19, '#0e1c2a', 0.5, 9), slab([-17, 24, 0], [6, 42, 20], '#3f434b', 0.1, Q(0, 0, 0.12)), slab([-13.2, 25, 0], [1, 32, 14], '#9fc4e8', 1.1, Q(0, 0, 0.12)));
const inWater = (x, y) => { const r = L.water && L.water.room; return r && x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1; };
/** Slow dark water with thin light on it. */
const waterMat = () => new THREE.ShaderMaterial({ uniforms: { time: U.time }, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 v; uniform float time; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 x){ vec2 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); } void main(){ vec2 p = v * 0.016; float a = n(p + time * 0.10), b = n(p * 2.1 - time * 0.13 + a * 1.6), k = a * 0.55 + b * 0.5; float line = smoothstep(0.045, 0.0, abs(k - 0.5)); gl_FragColor = vec4(vec3(0.030, 0.052, 0.085) + vec3(0.05, 0.08, 0.12) * k + vec3(0.20, 0.32, 0.42) * line * 0.55, 1.0); }` });
const DARKGLASS = lamb({ vertexColors: true }, { tint: '#2c5a80', tintA: 0.68 });
/** Anyone who casts mirrored skills but is not a foe with a figure of its own. */
function syncMirror(dt) {
  const w = L.water; if (w && w.on && w.M) { const M = w.M, r = rigFor(M, lookOf()), k = M.castT > 0 ? 1 : 0, a = motion(r, M.x, M.y, M.face, dt); r.material(DARKGLASS); r.place(M.x, M.y, 0, a); r.pose({ walk: r.walk, move: r.vel, wind: 0, strike: k, t: gameT, cast: P.cls === 'blight' ? 0.2 : k, hold: 0.5 }); }
  for (const z of zones) if (z.type === 'mbell' || z.type === 'mlamp') { const r = rigFor(z, z.type === 'mbell' ? 'Zbell' : 'Zlamp'); r.place(z.x, z.y, 0, 0.785); r.material(z.rung > 0.2 ? Mat.flash : Mat.tint('#ff5a6e')); r.root.scale.setScalar(Math.min(1, z.age * 6 + 0.2)); }
  for (const s of shots) if (s.kind === 'mclay') { const r = rigFor(s, 'pet'); r.place(s.x, s.y, Math.abs(Math.sin(gameT * 9 + s.r)) * 6, s.a); r.pose({ walk: gameT * 12, move: 1, wind: 0, strike: 0, t: gameT }); r.material(Mat.tint('#ff5a6e')); }
}
function lightWater() { const w = L.water; if (!w) return; const r = w.room, n = w.on ? 0.75 : 0.45; for (const x of [0.25, 0.75]) for (const y of [0.25, 0.75]) light(lerp(r.x0, r.x1, x) * T, lerp(r.y0, r.y1, y) * T, 430, '#5a86b0', n); if (w.on) light(w.M.x, w.M.y, 170, '#9fd4ff', 0.9); }
ZDRAW.mfloor = (z, a, inn) => {
  const c = MCOL[z.el], r = z.r * inn, ring = () => { if (z.wet || z.el === 'ink') blob(z.x, z.y, r, z.seed); else { g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); } }; ring(); g.fillStyle = rgba(c, 0.22 * a); g.fill(); ring(); g.strokeStyle = rgba('#0a0908', 0.7 * a); g.lineWidth = 6; g.stroke(); g.strokeStyle = rgba('#ff5a6e', 0.95 * a); g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = rgba(c, 0.8 * a); g.lineWidth = 2; if (z.pull) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(z.x, z.y, r * (1 - (z.age * 1.3 + i / 3) % 1), 0, TAU); g.stroke(); } else if (z.pen) for (let i = -3; i <= 3; i++) { const h = Math.sqrt(Math.max(0, r * r - i * i * 625)) * 0.8; line([z.x - h, z.y + i * 25, z.x + h * (hash2(i + 9, 3) * 0.6 + 0.3), z.y + i * 25], rgba(c, 0.75 * a), 4); } else { g.beginPath(); g.arc(z.x, z.y, r * (0.45 + 0.12 * Math.sin(gameT * 4 + z.seed)), 0, TAU); g.stroke(); }
};
ZDRAW.mbell = ZDRAW.mlamp = (z, a) => { g.strokeStyle = rgba('#ff5a6e', 0.9 * a); g.lineWidth = 2.5; g.beginPath(); g.arc(z.x, z.y, 24, 0, TAU); g.stroke(); if (z.type === 'mlamp' && mOwn(z.by, 'mlamp')[0] === z) for (const [p, q] of mWeb(z.by)) { const ok = Math.min(p.age, q.age) > 0.7; line([p.x, p.y, q.x, q.y], rgba('#0a0908', 0.7), ok ? 11 : 3); line([p.x, p.y, q.x, q.y], rgba('#ff5a6e', ok ? 0.9 : 0.5), ok ? 7 : 2); if (ok) line([p.x, p.y, q.x, q.y], '#c8ffe6', 2.5); } };
Object.assign(ZCOL, { mfloor: '#ff5a6e', mbell: '#ffe07a', mlamp: '#5fe8b0' });
/** Shots of a mirrored caster that are more than a red ball. */
function mirrorShot(s) {
  if (s.mine) return false; if (s.wave) { planeAt(20, () => { g.lineCap = 'butt'; for (const [c, w] of [[INK, 9], ['#ff3b3a', 6], ['#ffd6c0', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(s.x - Math.cos(s.a) * s.r, s.y - Math.sin(s.a) * s.r, s.r * 1.5, s.a - 0.8, s.a + 0.8); g.stroke(); } }); return true; }
  if (s.kind === 'mclay') return true; if (!/^m(hook|moth|note)$/.test(s.kind)) return false; const X = IX(s.x, s.y), Y = IY(s.x, s.y, 24); glow(X, Y, 24, '#ff3a2a', 0.8);
  if (s.kind === 'mhook') { line([IX(s.by.x, s.by.y), IY(s.by.x, s.by.y, 28), X, Y], INK, 6); line([IX(s.by.x, s.by.y), IY(s.by.x, s.by.y, 28), X, Y], '#ff8a7a', 2.5); oval(X, Y, 10, 9, '#ff3b2e', 2, INK); return true; }
  if (s.kind === 'mnote') { oval(X, Y, 9, 8, '#ff3b2e', 2, INK); oval(X, Y, 4.5, 4, '#ffe07a', 0); return true; }
  const f = Math.abs(Math.sin(gameT * 26 + s.x)) * 5 + 2; poly([X, Y, X - 9, Y - f, X - 8, Y + 3], '#ff7a5a', 1.4, INK); poly([X, Y, X + 9, Y - f, X + 8, Y + 3], '#ff7a5a', 1.4, INK); return true;
}
/** Over the reflection: how much of your timing it still holds. */
function waterOver() {
  const w = L.water; if (!w || !w.on || !inView(w.M.x, w.M.y)) return; const X = IX(w.M.x, w.M.y), Y = IY(w.M.x, w.M.y, 78);
  for (const q of w.seen) { const k = 1 - q.t / ECHO_LATE, big = ABIL[q.id].cd >= 1; oval(X - 30 + 60 * k, Y, big ? 5 : 2.6, big ? 5 : 2.6, big ? '#d9f3ff' : '#7fa8cc', 1.2, INK); } g.fillStyle = '#ff5a6e'; g.fillRect(X + 30, Y - 7, 2.5, 14);
}
/** Rings and wakes on the water, under everyone's feet. */
function paintWater() {
  const w = L.water; if (!w || !inView(w.room.px, w.room.py, 900)) return; const l = [P, ...(w.on ? [w.M] : []), ...waterFoes()].filter(o => inRoom(w.room, o.x, o.y));
  g.lineWidth = 2; for (const o of l) for (let i = 0; i < 2; i++) { const k = (gameT * 0.7 + i / 2 + (o.x + o.y) * 0.0007) % 1; g.strokeStyle = rgba('#9fc4e8', (1 - k) * 0.5); g.beginPath(); g.arc(o.x, o.y, 14 + k * 38, 0, TAU); g.stroke(); }
}
