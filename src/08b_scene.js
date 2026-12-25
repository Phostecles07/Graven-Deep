/* =====================================================================
   8b. SCENE: isometric renderer drawn as 800 x 600 pixel art: a small canvas, a fixed
   palette with ordered dither, sprite outlines and stepped animation
   The simulation stays on a flat x/y plane; x maps to X, y maps to Z.
   ===================================================================== */
THREE.ColorManagement.enabled = false;
const cv = document.getElementById('game'); let g = cv.getContext('2d'); const mainG = g;   // HUD and effects overlay
const glCv = document.getElementById('gl');
const groundCv = document.createElement('canvas'), groundG = groundCv.getContext('2d');       // decals painted onto the floor
const lightCv = document.createElement('canvas'), lg = lightCv.getContext('2d'); const LM = 352, LMW = 1900; lightCv.width = lightCv.height = LM;
let W = 1280, H = 720, DPR = 1, GPX = 1;
const R2 = Math.SQRT1_2, IX = (x, y) => (x - y) * R2, IY = (x, y, h = 0) => (x + y) * R2 * 0.5 - h * 0.8660254;
const SERIF = 'Tidemark,monospace', SANS = 'Tidemark,monospace'; if (document.fonts) document.fonts.load('16px Tidemark');
/* Effects and the HUD are painted at sprite resolution, then share the scene's palette. */
const fxCv = document.createElement('canvas'), fxG = fxCv.getContext('2d'); let KP = 1, LW = 2, LH = 2; const PIX = () => !Save.d.opt.crisp;
/** The picture is always 600 pixels on its short side. On a computer it is 800 x 600; phones keep the pixel size and fill the glass. */
const ART = 600, Frame = { x: 0, y: 0, s: 1, iw: 0, ih: 0, at(cx, cy) { return [(cx - this.x) / this.s, (cy - this.y) / this.s]; } };
let gl = null, glError = '';
try { gl = new THREE.WebGLRenderer({ canvas: glCv, antialias: !!Save.d.opt.crisp, alpha: true, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.autoClear = false; } catch (e) { glError = 'This game needs WebGL. Turn on hardware acceleration in your browser settings and reload.'; }
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000);

const screenToWorld = (px, py, h = 14) => { const u = (px - W / 2) / Cam.zoom + IX(Cam.x, Cam.y), v = (py - H / 2) / Cam.zoom + IY(Cam.x, Cam.y) + h * 0.8660254, s = v / (R2 * 0.5), d = u / R2; return { x: (s + d) / 2, y: (s - d) / 2 }; };
/** Turn a direction on screen into a direction on the dungeon floor. */
const screenAng = (dx, dy) => Math.atan2(dy * 2 - dx, dx + dy * 2);
/** Watches frame time and quietly lightens the picture on slow graphics. */
const Perf = {
  avg: 0.016, n: 0, lean: false, coarse: 0,
  frame(dt) { if (dt > 0.2 || !run || UI.open) { this.n = 0; return; } this.avg = lerp(this.avg, dt, 0.04); if (++this.n < 150 || this.avg < 0.027) return; this.n = 0; this.avg = 0.016; if (!this.lean) this.lean = true; else if (this.coarse < 1 && PIX()) { this.coarse = 1; resize(); } }
};
function resize() {
  const iw = Frame.iw = innerWidth, ih = Frame.ih = innerHeight, pr = window.devicePixelRatio || 1; W = iw; H = ih; Frame.s = 1;
  if (PIX() && !Input.touch) { H = ART; W = Save.d.opt.wide ? clamp(Math.round(ART * iw / ih / 2) * 2, 800, 1300) : 800; Frame.s = Math.min(iw / W, ih / H); }
  Frame.x = Math.round((iw - W * Frame.s) / 2); Frame.y = Math.round((ih - H * Frame.s) / 2); DPR = PIX() ? Math.min(3, pr) * Frame.s : Math.min(2, pr); document.body.classList.toggle('framed', Frame.x > 8 || Frame.y > 8);
  for (const c of [cv, glCv]) { c.style.left = Frame.x + 'px'; c.style.top = Frame.y + 'px'; c.style.width = W * Frame.s + 'px'; c.style.height = H * Frame.s + 'px'; }
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); const small = Input.touch && Math.min(W, H) < 600; Cam.zoom = H > W ? Math.max(W / 560, H / 1300) : small ? Math.max(H / 490, W / 1040) : PIX() ? H / 580 : Math.max(H / 530, W / 1130);
  // sprite pixels per layout unit; the final pass scales them up evenly at any window size
  const art = PIX() ? (Input.touch ? ART / Math.min(W, H) : 1) * (Perf.coarse ? 0.7 : 1) : DPR; GPX = DPR / art; KP = 1 / GPX; LW = Math.ceil(W * art / 2) * 2; LH = Math.ceil(H * art / 2) * 2; if (!PIX()) { LW = cv.width; LH = cv.height; }
  fxCv.width = PIX() ? LW : 2; fxCv.height = PIX() ? LH : 2; if (gl) { gl.setPixelRatio(1); gl.setSize(Math.max(LW, cv.width), Math.max(LH, cv.height), false); sizePost(); } document.body.classList.toggle('pix', PIX());
  const gs = PIX() ? KP * DPR : Math.min(1, 900 / H); groundCv.width = PIX() ? LW : Math.ceil(W * gs); groundCv.height = PIX() ? LH : Math.ceil(H * gs); if (groundTex) { groundTex.dispose(); } panelCv = null; Touch.size();
}
let groundTex = null, panelCv = null;

/* ---------- Generated textures: height field, then baked relief ---------- */
const NS = 256, noiseT = (() => { // tileable fractal noise
  const o = new Float32Array(NS * NS); let amp = 0.5, tot = 0; for (const f of [4, 8, 16, 32, 64]) { const lat = new Float32Array(f * f).map(() => Math.random()); for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const u = x / NS * f, v = y / NS * f, i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i2 = (i + 1) % f, j2 = (j + 1) % f; o[y * NS + x] += amp * lerp(lerp(lat[j * f + i], lat[j * f + i2], s), lerp(lat[j2 * f + i], lat[j2 * f + i2], s), t); } tot += amp; amp *= 0.62; } return o.map(v => v / tot);
})();
const nz = (x, y) => noiseT[((y | 0) & 255) * NS + ((x | 0) & 255)];
/** cells: function(x,y) -> [height 0..1, tone]. Produces a canvas with colour, grime and embossed light. */
function relief(size, base, cell, k = 2.4, grime = 0.5, tint = null) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), im = x.createImageData(size, size), h = new Float32Array(size * size), tn = new Float32Array(size * size), mx = new Float32Array(size * size), b2 = tint || base;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const q = cell(i, j), n = nz(i * 2, j * 2), n2 = nz(i * 0.5 + 40, j * 0.5 + 90); h[j * size + i] = q[0] + (n - 0.5) * 0.42 + (n2 - 0.5) * 0.25; mx[j * size + i] = q[2] || 0; tn[j * size + i] = q[1] * (1 - grime * 0.5 + (n2 - 0.35) * grime * 1.5) * (0.86 + n * 0.28); }
  const at = (i, j) => h[((j + size) % size) * size + (i + size) % size];
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const o = j * size + i, e = clamp(1 + (at(i, j) - at(i - 1, j - 1)) * k + (at(i, j) - at(i - 2, j - 1)) * k * 0.4, 0.35, 1.75), dk = 0.5 + 0.5 * clamp(h[o] * 1.6, 0, 1), t = tn[o] * e * dk; for (let q = 0; q < 3; q++) im.data[o * 4 + q] = lerp(base[q], b2[q], mx[o]) * t; im.data[o * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
function toTex(c) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
/** Smooth, tileable noise lookup. */
const nzs = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = (x - i) * (x - i) * (3 - 2 * (x - i)), b = (y - j) * (y - j) * (3 - 2 * (y - j)); return lerp(lerp(nz(i + 256, j + 256), nz(i + 257, j + 256), a), lerp(nz(i + 256, j + 257), nz(i + 257, j + 257), a), b); };
/** Tileable scattered cells. Returns nearest distance, gap to the next cell and a stable id. */
function cells(size, n, jit = 0.8, seed = 0) {
  const w = size / n, P2 = Array.from({ length: n * n }, (_, i) => [hash2(i + seed, 3) * jit + (1 - jit) / 2, hash2(i + seed, 7) * jit + (1 - jit) / 2]);
  return (x, y) => { const cx = Math.floor(x / w), cy = Math.floor(y / w); let d1 = 1e9, d2 = 1e9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((cy + j + n) % n) * n + (cx + i + n) % n, dx = (cx + i + P2[k][0]) * w - x, dy = (cy + j + P2[k][1]) * w - y, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; id = k; } else if (d < d2) d2 = d; } d1 = Math.sqrt(d1); d2 = Math.sqrt(d2); return [d1 / w, (d2 - d1) / w, id]; };
}
/** Six-sided tiles, stretched very slightly so they repeat cleanly. */
function hexes(size, n, rows) {
  const w = size / n, h = size / rows; return (x, y) => { let d1 = 1e9, d2 = 1e9, id = 0; const r0 = Math.floor(y / h); for (let r = r0 - 1; r <= r0 + 2; r++) { const off = (r & 1) * 0.5, c0 = Math.round(x / w - off); for (let c = c0 - 1; c <= c0 + 1; c++) { const dx = (c + off) * w - x, dy = r * h - y, d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; id = ((r + rows) % rows) * 97 + (c + n) % n; } else if (d < d2) d2 = d; } } return [d1 / w, (d2 - d1) / w, id]; };
}
const FLOOR_CELL = [
  // The Weeping Steps: broken flagstones with moss in the joints
  () => { const c = cells(1024, 11, 0.75, 5); return (x, y) => { const k = c(x, y), t = hash2(k[2], 2), wet = nzs(x / 5, y / 5 + 60) > 0.6; return k[1] < 0.07 ? [0.05, 0.42, 0.9] : [0.62 + t * 0.35 - (nzs(x / 3, y / 3) > 0.7 ? 0.14 : 0), 0.66 + t * 0.4, wet ? 0.55 : t > 0.86 ? 0.35 : 0]; }; },
  // The Pallid Orchard: packed earth, leaf litter and shallow roots
  () => { const c = cells(1024, 26, 0.95, 5); return (x, y) => { const k = c(x, y), t = hash2(k[2], 4), rt = Math.abs(Math.sin((x / 1024 * 5 + nzs(x / 7, y / 7) * 2.6) * TAU) - Math.sin(y / 1024 * 3 * TAU) * 0.6); if (rt < 0.05) return [1.25, 1.35, 0.9]; return t > 0.6 && k[0] < 0.2 + t * 0.12 ? [0.85, 0.9 + t * 0.35, t > 0.85 ? 1 : 0.45] : [0.42 + nzs(x / 3, y / 3) * 0.3, 0.72, 0]; }; },
  // The House of Ledgers: worn boards laid in a herringbone
  () => (x, y) => { const w = 32, u = Math.floor((x + y) / 128) & 1, a = u ? x : y, b = u ? y : x, r = Math.floor(a / w), off = (r & 1) * 64, q = Math.floor((b + off) / 128), f = ((a % w) + w) % w, e = (((b + off) % 128) + 128) % 128, t = hash2((r & 31) + 3, (q & 7) + u * 9); if (f < 2.5 || e < 2.5) return [0.05, 0.32, 0]; return [0.65 + t * 0.2 + Math.sin(f * 0.9 + t * 9) * 0.05, 0.6 + t * 0.5, t > 0.9 ? 0.5 : 0]; },
  // The Lime Kilns: brick pavers under white dust
  () => (x, y) => { const r = Math.floor(y / 32), u = (((x + (r & 1) * 32) % 1024) + 1024) % 1024, c = Math.floor(u / 64), f = u % 64, v = y % 32, t = hash2(c + 2, (r & 31) + 7), dust = clamp((nzs(x / 7, y / 7) - 0.5) * 6, 0, 1); if (f < 3 || v < 3) return [0.05, 0.42, dust * 0.6]; return [0.7 + t * 0.2, 0.62 + t * 0.45 + dust * 0.5, dust]; },
  // The Unmarked Hall: vast polished slabs, cracked and mended with gold
  () => { const v = cells(1024, 4, 0.95, 9); return (x, y) => { const f = Math.min(x % 256, y % 256), t = hash2(Math.floor(x / 256), Math.floor(y / 256) + 5), k = v(x, y); if (k[1] < 0.012) return [1.1, 1.5, 1]; if (f < 4) return [0.05, 0.4, 0]; return [0.82, 0.78 + t * 0.35 + (f < 10 ? 0.2 : 0), 0]; }; }
];
/** Lines of cut names. Some have been scraped out. */
const names = (x, y, pw, lh, seed) => { const r = Math.floor(y / lh), v = y % lh, p = Math.floor(x / pw), u = x % pw, id = hash2(p + seed, r + seed * 3), gone = hash2(p * 5 + seed, (r >> 1) + 11) > 0.62; if (u < pw * 0.12 || u > pw * (0.62 + id * 0.26) || v < lh * 0.3 || v > lh * 0.72) return 0; if (gone) return nz(x * 3, y) > 0.55 ? 2 : 1; const g2 = Math.floor(u / 4); return hash2(g2 + r * 17, p + seed) > 0.42 && (Math.floor(v / 3) + g2) % 3 !== 0 ? 3 : 0; };
const WALL_CELL = [
  // fieldstone courses with a carved band
  () => (x, y) => { const r = Math.floor(y / 64), u = (((x + (r & 1) * 50 + hash2(r, 3) * 40) % 512) + 512) % 512, q = Math.floor(u / 102.4), f = u % 102.4, v = y % 64, t = hash2(q + 1, r + 4), d = Math.min(f, v, 102.4 - f, 64 - v); if (d < 4) return [0.05, 0.4, 0.7]; const n = r % 3 === 1 ? names(f, v, 102, 21, q + r * 3) : 0; return [n ? 0.2 : 0.72 + t * 0.25, (0.66 + t * 0.4) * (n === 1 || n === 2 ? 1.25 : n ? 0.6 : 1), nzs(x / 4, y / 4) > 0.62 ? 0.8 : 0]; },
  // woven roots
  () => (x, y) => { const u = (x + Math.sin(y / 512 * TAU * 2) * 18 + Math.sin(y / 512 * TAU * 5) * 5 + 512) / 512 * 8, i = Math.floor(u) % 8, f = u - Math.floor(u), t = hash2(i, 5), u2 = (y + Math.sin(x / 512 * TAU * 3) * 22 + 512) / 512 * 4, f2 = u2 - Math.floor(u2); if (f2 < 0.16) return [1.2, 1.05, 0.3]; return f < 0.12 || f > 0.88 ? [0, 0.3, 0] : [Math.sin(f * Math.PI) * 0.9, 0.62 + t * 0.4, t > 0.7 ? 0.5 : 0]; },
  // shelves of ledgers
  () => (x, y) => { const v = y % 128, r = Math.floor(y / 128); if (v < 14) return [1, 0.62, 0]; let q = x, i = 0; for (; i < 40; i++) { const w = 12 + Math.floor(hash2(i, r + 3) * 5) * 4; if (q < w) { const top = 20 + hash2(i, r + 9) * 30; if (v < top) return [0, 0.2, 0]; const t = hash2(i, r + 17); return q < 2 || q > w - 3 ? [0.2, 0.42, 0] : [0.8, 0.62 + t * 0.6 + ((v > top + 10 && v < top + 15) || v > 112 ? 0.4 : 0), t > 0.74 ? 1 : t > 0.5 ? 0.4 : 0]; } q -= w; } return [0, 0.25, 0]; },
  // burnt brick
  () => (x, y) => { const r = Math.floor(y / 32), u = (((x + (r & 1) * 32) % 512) + 512) % 512, c = Math.floor(u / 64), f = u % 64, v = y % 32, t = hash2(c + 3, r + 5); if (f < 3.5 || v < 3.5) return [0.05, 0.5, 0.8]; return [0.75 + t * 0.2, 0.55 + t * 0.6, nzs(x / 5, y / 5) > 0.66 ? 0.9 : 0]; },
  // black tablets, wiped clean
  () => (x, y) => { const u = x % 128, v = y % 256, d = Math.min(u, v, 128 - u, 256 - v), c = Math.floor(x / 128), r = Math.floor(y / 256), t = hash2(c + 2, r + 6); if (d < 6) return [0.05, 0.35, 0]; if (d < 11) return [1.15, 1.1, 0.35]; const n = names(u - 12, v, 104, 20, c + r * 7); return [n ? 0.35 : 0.6, (n > 2 ? 0.95 : n ? 1.5 : 0.8 + t * 0.2), n > 2 ? 0.4 : 0]; }
];
const texCache = {};
function biomeTex(i) {
  if (texCache[i]) return texCache[i]; const B = BIOMES[i], up = (c, k) => c.map(v => v * k);
  return texCache[i] = { floor: toTex(relief(1024, up(B.floor, 3), FLOOR_CELL[i](), 1.9, 0.42, up(B.tint, 2.7))), wall: toTex(relief(512, up(B.face, 2.3), WALL_CELL[i](), 2.2, 0.35, up(B.tint, 2.3))) };
}
/** Trim for one wall edge. Along runs parallel to the wall, out points into the room. */
function wallTrim(out, b, x, z, dx, dz, h, post, col, tint, seed) {
  const nx = dz ? 1 : 0, nz2 = dx ? 1 : 0, at = (a, o, y) => [x + dx * a + nx * o, y, z + dz * a + nz2 * o], r = k => hash2(seed + k, seed * 3 + k * 7), half = T / 2, box = (a, o, y, la, lo, hh, c, m = 0, q) => slab(at(a, o, y), dz ? [lo, hh, la] : [la, hh, lo], c, m, q);
  if (b === 0) { // buttressed terrace, gravestones leaning on it, ivy
    out.push(box(0, 2, h - 3, T + 1, 9, 6, col)); if (r(1) > 0.5) out.push(rock(at((r(2) - 0.5) * 30, 3, 3), [10 + r(3) * 5, 6, 9], col, 0, Q(r(3), r(4) * 5, 0)));
    if (r(5) > 0.7) { const a = (r(6) - 0.5) * 22, hh = 18 + r(7) * 12; out.push(box(a, 10, hh / 2, 17, 4, hh, '#6a6f78', 0, Q(dz ? 0 : 0.2, 0, dz ? -0.2 : 0)), box(a, 12.8, hh * 0.72, 10, 1, 1.4, '#3f434b', 0, Q(dz ? 0 : 0.2, 0, dz ? -0.2 : 0)), box(a, 12, hh * 0.52, 12, 1, 1.4, '#3f434b', 0, Q(dz ? 0 : 0.2, 0, dz ? -0.2 : 0))); }
    if (r(8) > 0.55) for (let i = 0; i < 5; i++) { const a = (r(9 + i) - 0.5) * 40, l = 12 + r(14 + i) * 32; out.push(limb(at(a, 6, h), at(a + (r(i) - 0.5) * 9, 6, h - l), 2.6, 0.6, i % 2 ? '#5f6b42' : '#4a5536', 0, 4)); }
    if (post) out.push(box(0, 7, h * 0.4, 20, 13, h * 0.8, col), box(0, 6, h * 0.84, 24, 15, 6, tint), box(0, 5, h + 8, 15, 11, 18, col), rock(at(0, 5, h + 20), [6, 8, 6], '#6a6f78'));
  } else if (b === 1) { // pale trunks and hanging lantern-fruit
    out.push(limb(at(-half, 2, h - 2), at(half, 2, h - 2 + (r(1) - 0.5) * 8), 5.4, 5, '#8a8272', 0, 6)); if (r(2) > 0.4) out.push(chainOf([at((r(3) - 0.5) * 30, 4, 12), at((r(4) - 0.5) * 40, 13, 5), at((r(5) - 0.5) * 60, 24, 0)], 4.6, 1, '#7a7364'));
    if (post) { const top = h + 40 + r(6) * 40, lean = (r(7) - 0.5) * 24; out.push(chainOf([at(0, 7, 0), at(lean * 0.4, 10, top * 0.4), at(lean, 7, top)], 9, 4.6, '#b0a792'), branch(at(lean, 7, top * 0.8), 40, '#b0a792', r(8) * 6, 3.4), chainOf([at(0, 8, 9), at(12, 17, 4), at(24, 24, 0)], 5, 1, '#8a8272'), chainOf([at(0, 8, 9), at(-12, 16, 4), at(-22, 25, 0)], 5, 1, '#8a8272')); if (r(9) > 0.4) { const p = at(lean + 14, 22, top * 0.62); out.push(limb([p[0], p[1] + 20, p[2]], p, 0.6, 0.6, '#5e5648', 0, 4), ball(p, 4.4, '#ffc46a', 1.9)); } }
  } else if (b === 2) { // case ends, loose pages, candles
    out.push(box(0, 3, 4, T + 1, 7, 8, '#4a3626'), box(0, 3, h - 3, T + 1, 8, 6, '#5a4430')); if (r(1) > 0.6) for (let i = 0; i < 4; i++) out.push(box((r(2 + i) - 0.5) * 30, 9 + i * 2, 1.4 + i * 1.6, 12, 9, 1.6, i % 2 ? '#c4b898' : '#7a5a40', 0, Q(0, r(6 + i), 0)));
    if (r(3) > 0.68) { const a = (r(4) - 0.5) * 26, l = 20 + r(5) * 26; out.push(box(a, 8, h - l / 2 - 2, 10, 0.8, l, '#c4b898')); }
    if (post) out.push(box(0, 6, h * 0.5 + 4, 13, 10, h + 8, '#46331f'), box(0, 6, h + 10, 18, 14, 5, '#5a4430'), [-4, 1, 5].map((a, i) => [limb(at(a, 6, h + 12), at(a, 6, h + 17 + i * 3), 1.8, 1.6, BONE, 0, 6), ball(at(a, 6, h + 19 + i * 3), [1, 2, 1], LAMP, 2)]));
  } else if (b === 3) { // kiln arches, iron bands
    out.push(box(0, 3, h - 4, T + 1, 8, 7, '#8a7a6c'), box(0, 2, 4, T + 1, 7, 8, '#6d6056')); if (r(1) > 0.72 && h > 60) out.push(part(tube(1, 14), at(0, 4, 30), dz ? Q(0, 0, Math.PI / 2) : Q(Math.PI / 2, 0, 0), [19, 5, 19], '#6b4032'), part(tube(1, 14), at(0, 6, 30), dz ? Q(0, 0, Math.PI / 2) : Q(Math.PI / 2, 0, 0), [14, 3.4, 14], '#ff9a4a', 1.75), [-1, 0, 1].map(i => box(i * 7, 9, 30, 1.6, 1.6, 30, IRON2, 0.8)));
    else if (r(2) > 0.55) out.push(rock(at((r(3) - 0.5) * 20, 12, 3), [14, 8, 11], '#c8c2b2'), rock(at((r(4) - 0.5) * 30, 18, 1), [8, 5, 7], '#d8d2c2'));
    if (post) out.push(limb(at(0, 7, 0), at(0, 7, h + 30), 11, 7, '#7a4a38', 0, 8), [0.25, 0.7, 1.05].map(k => limb(at(0, 7, h * k), at(0, 7, h * k + 4), 11.4 - k * 2, 11.2 - k * 2, IRON2, 0.8, 8)), limb(at(0, 7, h + 30), at(0, 7, h + 34), 9, 9, '#5a372c', 0, 8));
  } else { // pilasters around blank tablets
    out.push(box(0, 3, 5, T + 1, 9, 10, '#2f3037'), box(0, 3, h - 4, T + 1, 9, 8, '#3a3b43')); if (r(1) > 0.6) out.push(box(0, 5, h * 0.5, 0.0 + 1.6, 1.4, h * 0.6, '#d8b05a', 1.5, Q(dz ? r(2) - 0.5 : 0, 0, dz ? 0 : r(2) - 0.5)));
    if (post) out.push(box(0, 8, h * 0.55, 18, 14, h * 1.1, '#2a2b32', 0.15), box(0, 9, 7, 24, 18, 14, '#3a3b43', 0.1), box(0, 9, h * 1.1 + 4, 24, 18, 9, '#3a3b43', 0.1), box(0, 15.4, h * 0.6, 9, 1, h * 0.6, '#565860', 0.1), box(0, 16, h * 0.86, 6, 0.8, 1.6, '#e0b85a', 1.8));
  }
}
/** Carved stone for the HUD and menus. */
const stoneCv = relief(256, [74, 72, 74], () => [0.8, 0.62], 2.4, 0.6);
document.documentElement.style.setProperty('--stone', `url(${stoneCv.toDataURL()})`);

/* ---------- Materials: Lambert plus light-map, relief from light direction, grit and metal ---------- */
const U = { lm: { value: null }, lmO: { value: new THREE.Vector2() }, lmOn: { value: 1 }, time: { value: 0 }, pix: { value: 1 } };
function patch(mat, o = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tint: { value: new THREE.Color(o.tint || '#000000') }, tintA: { value: o.tint ? o.tintA || 0.3 : 0 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; varying vec3 vWN; varying vec3 vOP; varying float vM; ${o.tex ? '' : 'attribute float aM;'}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vOP = position; vM = ${o.tex ? '0.0' : 'aM'}; vWP = (modelMatrix * vec4(position, 1.0)).xyz; vWN = mat3(modelMatrix) * objectNormal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; varying vec3 vWN; varying vec3 vOP; varying float vM; uniform sampler2D lm; uniform vec2 lmO; uniform float lmOn, tintA, time, pix; uniform vec3 tint;
      float h3(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float lum(vec3 c){ return dot(c, vec3(0.3, 0.55, 0.15)); }`).replace('#include <color_fragment>', `#include <color_fragment>
      ${o.tex ? 'diffuseColor.rgb *= 0.8 + 0.4 * n3(vWP * 0.009) + 0.25 * (n3(vWP * 0.031) - 0.5);' : 'float gr = n3(vOP * 0.3) * 0.6 + n3(vOP * 0.9) * 0.4, gc = h3(floor(vOP * 0.5 + 0.37)); if (vM < 1.5) diffuseColor.rgb *= 0.62 + gr * 0.76 + (gc - 0.5) * 0.16 * pix;'}`).replace('#include <opaque_fragment>', `
      vec3 N = normalize(vWN); vec2 p = (vWP.xz + N.xz * ${o.tex ? '16.0' : '7.0'} - lmO) / ${LMW}.0 + 0.5; vec3 l0 = mix(vec3(0.95, 0.9, 0.82), texture2D(lm, p).rgb, lmOn);
      float e = 0.016; vec2 gd = lmOn * vec2(lum(texture2D(lm, p + vec2(e, 0.0)).rgb) - lum(texture2D(lm, p - vec2(e, 0.0)).rgb), lum(texture2D(lm, p + vec2(0.0, e)).rgb) - lum(texture2D(lm, p - vec2(0.0, e)).rgb));
      vec3 Lp = normalize(vec3(gd.x * 5.0, 0.55, gd.y * 5.0)); float nd = dot(N, Lp) * 0.5 + 0.5;
      vec3 lit = outgoingLight * l0 * ${o.tex ? '(0.2 + 0.86 * nd * nd)' : '(0.62 + 0.95 * nd * nd + 0.25 * max(dot(N, vec3(0.6124, 0.5, 0.6124)), 0.0))'};
      float mt = clamp(vM, 0.0, 1.0); vec3 Vd = vec3(0.6124, 0.5, 0.6124); float sp = pow(max(dot(N, normalize(Lp + Vd)), 0.0), 18.0) + 0.9 * pow(max(dot(N, normalize(vec3(-0.35, 0.8, 0.6) + Vd)), 0.0), 26.0);
      lit += sp * mt * l0 * (0.35 + diffuseColor.rgb) * 1.15;
      lit += pow(1.0 - max(dot(N, Vd), 0.0), 3.0) * l0 * ${o.tex ? '0.0' : '0.16'};
      if (vM > 1.05) lit = mix(lit, diffuseColor.rgb * 1.25, clamp((vM - 1.0) * 1.0, 0.0, 1.0));
      lit = mix(lit, tint * (0.4 + lum(lit) * 1.6), tintA);
      lit = mix(vec3(lum(lit)), lit, 0.8); lit = 1.0 - exp(-lit * 1.45); lit = pow(lit, vec3(1.22, 1.25, 1.3)) * 1.12;
      ${o.tex ? '' : `if (vM < 1.05 && pix > 0.5) { // a few flat shades per colour, cool in shadow and warm in light, as a sprite artist would paint it
        float l = lum(lit), st = max(floor(l * 8.0 + 0.5 + (h3(floor(vOP * 0.5 + 0.37)) - 0.5) * 0.3), 0.4) / 8.0; lit *= st / max(l, 0.02); lit *= mix(vec3(0.84, 0.92, 1.2), vec3(1.07, 1.0, 0.9), smoothstep(0.08, 0.55, st)); }`}
      outgoingLight = lit;
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (o.tex ? 'tex' : 'std'); return mat;
}
const lamb = (p, o) => patch(new THREE.MeshLambertMaterial(p), o), basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c, transparent: true, depthWrite: false }, o));
const Mat = {
  std: lamb({ vertexColors: true }), flash: new THREE.MeshBasicMaterial({ color: '#ffffff' }), ice: lamb({ vertexColors: true }, { tint: '#a8e8ff', tintA: 0.72 }), fade: lamb({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false }), dead: lamb({ vertexColors: true }, { tint: '#2a1614', tintA: 0.45 }), hidden: new THREE.MeshBasicMaterial({ color: '#ffffff', opacity: 0.3, depthFunc: THREE.GreaterDepth, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
  ghosts: {}, tints: {},
  ghost(c, a) { a = Math.max(0.1, Math.round(a * 8) / 8); const k = c + a; return this.ghosts[k] || (this.ghosts[k] = basic(c, { opacity: a, blending: THREE.AdditiveBlending })); },
  tint(c) { return this.tints[c] || (this.tints[c] = Object.assign(lamb({ vertexColors: true }, { tint: c, tintA: 0.3 }), { customProgramCacheKey: () => 'std' })); }
};

/* ---------- Scene graph ---------- */
const scene = new THREE.Scene(), staticG = new THREE.Group(), actorG = new THREE.Group(); scene.add(staticG, actorG);
const sun = new THREE.DirectionalLight('#fff4e2', 2.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); { const c = sun.shadow.camera; c.left = c.bottom = -900; c.right = c.top = 900; c.near = 10; c.far = 2400; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 1.2; }
scene.add(sun, sun.target, new THREE.HemisphereLight('#cdd0d8', '#54483c', 1.5));
const pScene = new THREE.Scene(), pCam = new THREE.OrthographicCamera(-48, 48, 38, -38, 1, 1000); { const k = new THREE.DirectionalLight('#ffe2b8', 3.1); k.position.set(60, 90, 70); pScene.add(k, new THREE.HemisphereLight('#8fa0d0', '#3a2a20', 1.3)); pCam.position.set(200, 95, 120); pCam.lookAt(0, 37, 0); }
if (gl) { U.lm.value = new THREE.CanvasTexture(lightCv); U.lm.value.flipY = false; U.lm.value.generateMipmaps = false; U.lm.value.minFilter = THREE.LinearFilter; U.lm.value.colorSpace = THREE.NoColorSpace; }
groundTex = new THREE.CanvasTexture(groundCv); groundTex.premultiplyAlpha = true; groundTex.generateMipmaps = false; groundTex.minFilter = THREE.LinearFilter; groundTex.colorSpace = THREE.NoColorSpace;
/* Floor decals sit between the floor and everything standing on it, so figures occlude them. */
const groundQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: groundTex } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 v; uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, v); }', depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
groundQuad.frustumCulled = false; groundQuad.renderOrder = 1; scene.add(groundQuad); actorG.renderOrder = 2;

/* ---------- Pixel art pass: outline, dither, palette ---------- */
/** Colour ramps of Varrow: stone, bone, rust and moss, with a few clear hues kept for magic and danger. */
const PALETTE = (() => {
  const base = ['#8e9094', '#9c958a', '#77838f', '#6f7568', '#84904f', '#bcae92', '#dcd2b8', '#a88a62', '#86604a', '#a84e38', '#e0903e', '#ecca78', '#8a3f46', '#e8566e', '#5aa6d8', '#8fdff0', '#a8e04a', '#9a7cd0', '#776c86', '#54a890', '#d0262c', '#ffb45a', '#3f6fc0', '#b8863a', '#4f7a3a'], out = [[5, 5, 9], [255, 255, 255], [246, 242, 232]];
  for (const h of base) { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255]; for (const k of [0.13, 0.25, 0.39, 0.55, 0.73, 0.92]) out.push(c.map((v, i) => v * k + [15, 14, 24][i] * (1 - k) * 0.75)); for (const k of [0.3, 0.62]) out.push(c.map((v, i) => lerp(v * 1.06, [255, 250, 236][i], k))); } return out.map(c => c.map(v => clamp(Math.round(v), 0, 255)));
})();
const LUTN = 32, lutTex = (() => { const N = LUTN, d = new Uint8Array(N * N * N * 4); for (let b = 0; b < N; b++) for (let gg = 0; gg < N; gg++) for (let r = 0; r < N; r++) { const R = r * 255 / (N - 1), G = gg * 255 / (N - 1), B = b * 255 / (N - 1); let bd = 1e9, bi = 0; for (let i = 0; i < PALETTE.length; i++) { const p = PALETTE[i], m = (R + p[0]) / 2, x = R - p[0], y = G - p[1], z = B - p[2], q = (2 + m / 256) * x * x + 4 * y * y + (2 + (255 - m) / 256) * z * z; if (q < bd) { bd = q; bi = i; } } const o = (gg * N * N + b * N + r) * 4; d.set([...PALETTE[bi], 255], o); } const t = new THREE.DataTexture(d, N * N, N); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; })();
const fxTex = new THREE.CanvasTexture(fxCv); fxTex.premultiplyAlpha = true; fxTex.generateMipmaps = false; fxTex.minFilter = fxTex.magFilter = THREE.NearestFilter; fxTex.colorSpace = THREE.NoColorSpace;
/* Film paintings get their own sheet, so they take the same contrast, dither and palette as the scene, and words laid on top stay clean. */
const ptCv = document.createElement('canvas'), ptG = ptCv.getContext('2d'), ptTex = new THREE.CanvasTexture(ptCv); ptTex.generateMipmaps = false; ptTex.minFilter = ptTex.magFilter = THREE.NearestFilter; ptTex.colorSpace = THREE.NoColorSpace;
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), postScene = new THREE.Scene(), postMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, dp: { value: null }, fx: { value: fxTex }, lut: { value: lutTex }, pt: { value: ptTex }, ptOn: { value: 0 }, gr: { value: V3(1, 1, 1) }, gw: { value: V3(0.06, 0.1, 0.5) }, dim: { value: 1 }, rip: { value: V3(0, 0, 0) }, px: { value: new THREE.Vector2(1, 1) }, fxOn: { value: 1 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.NoBlending,
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `varying vec2 v; uniform sampler2D t, dp, fx, lut, pt; uniform vec2 px; uniform float fxOn, ptOn, dim; uniform vec3 gr, gw, rip;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    // gr: gain, gamma, saturation. gw: stone texture, worn edges, vignette. The texture is fixed to the picture, or the palette would flicker
    vec3 plate(vec2 u){
      vec3 a = texture2D(pt, u).rgb, m = (texture2D(pt, u + vec2(px.x, 0.0)).rgb + texture2D(pt, u - vec2(px.x, 0.0)).rgb + texture2D(pt, u + vec2(0.0, px.y)).rgb + texture2D(pt, u - vec2(0.0, px.y)).rgb) * 0.25;
      vec2 q = floor(u / px); float n = h2(floor(q / 2.0)) * 0.6 + h2(floor(q / 7.0)) * 0.4 - 0.5, e = smoothstep(0.04, 0.16, length(a - m));
      a = gr.x * pow(max(a + (a - m) * 0.45, 0.0), vec3(gr.y)); float l = dot(a, vec3(0.2126, 0.7152, 0.0722)); a = mix(vec3(l), a, gr.z);
      a += n * gw.x * (0.35 + l); a *= 1.0 - e * gw.y * step(0.0, n) * 4.0; a *= 1.0 - gw.z * smoothstep(0.18, 0.62, length((u - 0.5) * vec2(1.0, 1.15))); return max(a, 0.0);
    }
    float bayer(vec2 p){ p = mod(floor(p), 4.0); vec2 a = mod(p, 2.0), b = floor(p / 2.0); float m = mod(a.x * 2.0 + a.y * 3.0, 4.0), n = mod(b.x * 2.0 + b.y * 3.0, 4.0); return (m * 4.0 + n + 0.5) / 16.0 - 0.5; }
    void main(){
      vec2 w = v + vec2(sin(v.y * rip.y + rip.z) * rip.x * px.x, 0.0); vec4 c = texture2D(t, w); float d = texture2D(dp, w).r, gap = 0.0;
      for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0); gap = max(gap, d - texture2D(dp, w + o * px).r); }
      float un = fxOn < 0.5 ? 1000.0 : 6000.0; gap *= un;
      // hand-drawn contrast: each pixel is pushed away from its neighbours before it picks a palette colour
      vec3 av = (texture2D(t, w + vec2(px.x, 0.0)).rgb + texture2D(t, w - vec2(px.x, 0.0)).rgb + texture2D(t, w + vec2(0.0, px.y)).rgb + texture2D(t, w - vec2(0.0, px.y)).rgb) * 0.25; if (fxOn > 0.5) c.rgb = max(c.rgb + (c.rgb - av) * 0.45, 0.0);
      // lit edge up and to the left, thin seams between limbs, dark outline around the whole sprite
      float up = (max(texture2D(dp, w + vec2(0.0, px.y)).r, texture2D(dp, w - vec2(px.x, 0.0)).r) - d) * un, edge = step(15.0, gap), seam = step(4.5, gap) * (1.0 - edge); if (fxOn < 0.5) c.a = max(c.a, edge);
      c.rgb = mix(c.rgb, c.rgb * 1.32 + 0.035 * step(0.03, c.r + c.g), step(15.0, up) * (1.0 - edge)); c.rgb *= 1.0 - seam * 0.42;
      c.rgb = mix(c.rgb, c.rgb * 0.16 + vec3(0.012, 0.012, 0.03), edge);
      if (ptOn > 0.0) { c.rgb = mix(c.rgb, plate(v), ptOn); c.a = 1.0; } c.rgb *= dim;
      vec4 f = texture2D(fx, v) * fxOn; c.rgb = c.rgb * (1.0 - f.a) + f.rgb;
      vec3 q = clamp(c.rgb + bayer(gl_FragCoord.xy) * mix(0.042, 0.075, ptOn) * (1.0 - f.a), 0.0, 1.0); q = floor(q * 31.0 + 0.5);
      gl_FragColor = vec4(texture2D(lut, vec2((q.b * 32.0 + q.r + 0.5) / 1024.0, (q.g + 0.5) / 32.0)).rgb, 1.0) * step(0.5, c.a);
    }` });
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); q.frustumCulled = false; postScene.add(q); }
let postRT = null, outRT = null;
/* Last step: enlarge the finished 800 x 600 picture to the window with even, hard-edged pixels. */
const outScene = new THREE.Scene(), outMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, sz: { value: new THREE.Vector2(1, 1) }, k: { value: 1 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 sz; uniform float k; void main(){ vec2 p = v * sz - 0.5, i = floor(p), f = clamp((p - i - 0.5) * max(k, 1.0) + 0.5, 0.0, 1.0); gl_FragColor = vec4(texture2D(t, (i + f + 0.5) / sz).rgb, 1.0); }' });
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), outMat); q.frustumCulled = false; outScene.add(q); }
function sizePost() {
  if (postRT) { postRT.depthTexture.dispose(); postRT.dispose(); } if (outRT) outRT.dispose(); outRT = new THREE.WebGLRenderTarget(LW, LH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false }); outMat.uniforms.t.value = outRT.texture; outMat.uniforms.sz.value.set(LW, LH); outMat.uniforms.k.value = GPX; fxTex.dispose(); postRT = new THREE.WebGLRenderTarget(LW, LH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); postRT.depthTexture = new THREE.DepthTexture(LW, LH, THREE.UnsignedIntType);
  postMat.uniforms.t.value = postRT.texture; postMat.uniforms.dp.value = postRT.depthTexture; postMat.uniforms.px.value.set(1 / LW, 1 / LH);
}

/* ---------- Static dungeon geometry ---------- */
const isFloor = (x, y) => tl(x, y) !== 0; const tl = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? 0 : L.tile[y * MW + x];
/** Walls facing the camera stand tall; walls between camera and floor are cut low so nothing hides the fight. */
function wallH(x, y) {
  const near = isFloor(x + 1, y) || isFloor(x, y + 1) || isFloor(x + 1, y + 1); if (!near) return isFloor(x - 1, y) || isFloor(x, y - 1) || isFloor(x - 1, y - 1) ? 13 : 0;
  let k = 5; for (let i = 1; i <= 4; i++) if (isFloor(x - i, y - i) || isFloor(x - i + 1, y - i) || isFloor(x - i, y - i + 1)) { k = i; break; } return [0, 13, 38, 74, 104, 124][k];
}
function disposeStatic() { for (const m of staticG.children.slice()) { staticG.remove(m); m.geometry.dispose(); if (m.userData.own) m.material.dispose(); } }
let builtFor = null, hazMat = null;
function buildLevel() {
  disposeStatic(); builtFor = L; const tx = biomeTex(L.bi), fl = { p: [], n: [], u: [], c: [] }, hz = { p: [], n: [], u: [], c: [] }, wl = { p: [], n: [], u: [], c: [] };
  const quad = (o, a, b, c, d, n, uv, col) => { for (const i of [0, 1, 2, 0, 2, 3]) { const v = [a, b, c, d][i]; o.p.push(...v); o.n.push(...n); o.u.push(...uv[i]); o.c.push(col[i], col[i], col[i]); } };
  const trims = [], C = '#8d867c', S = T, F8 = 1 / (T * 8), WU = 1 / (T * 2);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const t = tl(x, y), X = x * T, Z = y * T;
    if (t) {
      const o = t === 2 ? hz : fl, h = t === 2 ? -10 : 0, ao = (a, b) => { let n = 0; for (const [i, j] of [[a - 1, b - 1], [a, b - 1], [a - 1, b], [a, b]]) if (!isFloor(i, j)) n++; return n ? 0.62 - n * 0.09 : 1; };
      quad(o, [X, h, Z], [X, h, Z + S], [X + S, h, Z + S], [X + S, h, Z], [0, 1, 0], [[X * F8, Z * F8], [X * F8, (Z + S) * F8], [(X + S) * F8, (Z + S) * F8], [(X + S) * F8, Z * F8]], [ao(x, y), ao(x, y + 1), ao(x + 1, y + 1), ao(x + 1, y)]);
      if (t === 2) { if (tl(x, y - 1) !== 2) quad(fl, [X, 0, Z], [X, -10, Z], [X + S, -10, Z], [X + S, 0, Z], [0, 0, 1], [[0, 0], [0, .05], [.1, .05], [.1, 0]], [.8, .3, .3, .8]); if (tl(x - 1, y) !== 2) quad(fl, [X, 0, Z + S], [X, -10, Z + S], [X, -10, Z], [X, 0, Z], [1, 0, 0], [[0, 0], [0, .05], [.1, .05], [.1, 0]], [.8, .3, .3, .8]); }
      continue;
    }
    const room = L.rooms.find(r => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1), pillar = room && room.shape && room.shape !== 'cut'; let h = pillar ? 9 : wallH(x, y); if (!h) continue; if (h > 60) h += Math.round(hash2(x, y) * 3) * 5;
    const H1 = (a, b) => { if (isFloor(a, b)) return 0; const q = L.rooms.find(r => a >= r.x0 && a <= r.x1 && b >= r.y0 && b <= r.y1); return q && q.shape && q.shape !== 'cut' ? 9 : wallH(a, b); };
    const side = (a, b, c, d, n, u0, u1) => { const m = Math.min(h, 26); quad(wl, [a, 0, b], [c, 0, d], [c, m, d], [a, m, b], n, [[u0 * WU, 1], [u1 * WU, 1], [u1 * WU, 1 - m * WU], [u0 * WU, 1 - m * WU]], [.42, .42, .95, .95]); if (h > m) quad(wl, [a, m, b], [c, m, d], [c, h, d], [a, h, b], n, [[u0 * WU, 1 - m * WU], [u1 * WU, 1 - m * WU], [u1 * WU, 1 - h * WU], [u0 * WU, 1 - h * WU]], [.95, .95, 1.1, 1.1]); };
    if (H1(x, y + 1) < h) side(X, Z + S, X + S, Z + S, [0, 0, 1], X, X + S); if (H1(x + 1, y) < h) side(X + S, Z + S, X + S, Z, [1, 0, 0], Z + S, Z);
    const tc = h > 30 ? 0.34 : 0.7; quad(wl, [X, h, Z], [X, h, Z + S], [X + S, h, Z + S], [X + S, h, Z], [0, 1, 0], [[X * WU, Z * WU], [X * WU, (Z + S) * WU], [(X + S) * WU, (Z + S) * WU], [(X + S) * WU, Z * WU]], [tc, tc, tc, tc]);
    const hex6 = (c, k) => '#' + c.map(v => clamp(v * k | 0, 0, 255).toString(16).padStart(2, '0')).join(''), bi = L.bi, col = hex6(L.biome.face, 1.75), tint = hex6(L.biome.tint, 1.75), cx = X + 24, cz = Z + 24;
    if (pillar) { const top = 46 + hash2(x, y) * 22, r = k => hash2(x + k, y * 3 + k); if (bi === 0) trims.push(slab([cx, 5, cz], [38, 10, 38], col), slab([cx, 10 + top * 0.4, cz], [25, top * 0.8, 25], col), slab([cx, 12 + top * 0.8, cz], [31, 6, 31], tint), slate([cx, 15 + top * 0.8 + 13, cz], [7, 24, 19], '#6a6f78', Q(0, -0.785, (r(2) - 0.5) * 0.24)));
      else if (bi === 1) trims.push(chainOf([[cx, 0, cz], [cx + (r(1) - 0.5) * 12, 36, cz + (r(2) - 0.5) * 12], [cx + (r(3) - 0.5) * 20, 78, cz + (r(4) - 0.5) * 20]], 13, 7, '#b0a792'), branch([cx + (r(3) - 0.5) * 20, 74, cz + (r(4) - 0.5) * 20], 46, '#b0a792', r(5) * 6, 5), [0, 1, 2, 3, 4].map(i => { const a = i * 1.26 + r(6), c = Math.cos(a), q = Math.sin(a); return chainOf([[cx + c * 6, 12, cz + q * 6], [cx + c * 17, 4, cz + q * 17], [cx + c * 27, 0, cz + q * 27]], 5.6, 1, '#8a8272'); }), limb([cx + 16, 78, cz + 9], [cx + 16, 58, cz + 9], 0.6, 0.6, '#5e5648', 0, 4), ball([cx + 16, 56, cz + 9], 5, '#ffc46a', 1.9));
      else if (bi === 2) trims.push(slab([cx, top * 0.5, cz], [34, top, 34], '#46331f'), [0, 1, 2].map(q => slab([cx, 6 + q * top / 3.2, cz], [37, 3, 37], '#5f4830')), Array.from({ length: 24 }, (_, i) => { const f = i % 2, q = (i >> 1) % 4, l = i >> 3, c = ['#7a4a38', '#6b6a4c', '#b8a888', '#54424a', '#4f5a68'][(i * 7 + (r(1) * 5 | 0)) % 5], hh = 9 + hash2(i, 4) * 4; return slab([cx + (f ? 17.4 : (q - 1.5) * 7.6), 8 + l * top / 3.2 + hh / 2, cz + (f ? (q - 1.5) * 7.6 : 17.4)], [f ? 2 : 6, hh, f ? 6 : 2], c); }), slab([cx, top + 1, cz], [38, 3, 38], '#5f4830'), [0, 1, 2].map(i => [limb([cx + 6 - i * 7, top + 2, cz + i * 5 - 4], [cx + 6 - i * 7, top + 8 + i * 3, cz + i * 5 - 4], 2.2, 2, BONE, 0, 7), ball([cx + 6 - i * 7, top + 11 + i * 3, cz + i * 5 - 4], [1.2, 2.4, 1.2], LAMP, 2)]));
      else if (bi === 3) trims.push(limb([cx, 0, cz], [cx, top + 16, cz], 21, 15, '#8a5642', 0, 10), [4, top * 0.5, top + 10].map((h2, i) => limb([cx, h2, cz], [cx, h2 + 4, cz], 21.4 - i * 2.6, 21.2 - i * 2.6, IRON2, 0.8, 10)), limb([cx, top + 16, cz], [cx, top + 17, cz], 12, 12, '#ff9a4a', 1.8, 10), slab([cx + 15, 14, cz + 15], [12, 17, 12], '#2a1c17', 0, Q(0, 0.785, 0)), slab([cx + 18, 14, cz + 18], [9, 12, 9], '#ff9a4a', 1.8, Q(0, 0.785, 0)));
      else trims.push(slab([cx, 6, cz], [42, 12, 42], '#3a3b43', 0.1), slab([cx, 34 + top * 0.5, cz], [23, top + 56, 23], '#2a2b32', 0.15), [[12, 0, 1.6, 9], [0, 12, 9, 1.6]].map(q => slab([cx + q[0], 40, cz + q[1]], [q[2], 44, q[3]], '#565860', 0.1)), [[12.6, 0, 1.4, 6], [0, 12.6, 6, 1.4]].map(q => slab([cx + q[0], 54, cz + q[1]], [q[2], 1.6, q[3]], '#e0b85a', 1.8)), slab([cx, top + 64, cz], [32, 6, 32], '#3a3b43', 0.1)); }
    else if (h > 30) { if (isFloor(x, y + 1)) wallTrim(trims, bi, cx, Z + S, 1, 0, h, x % 4 === 0 && h > 60, col, tint, x * 31 + y * 7); if (isFloor(x + 1, y)) wallTrim(trims, bi, X + S, cz, 0, 1, h, y % 4 === 0 && h > 60, col, tint, x * 17 + y * 41); }
    for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (isFloor(x + i, y + j) && hash2(x * 7 + i, y * 5 + j) > 0.8) { const bx = cx + i * 36 + (hash2(x, y) - .5) * 26, bz = cz + j * 36 + (hash2(y, x) - .5) * 26, v = hash2(x * 3, y * 5 + 2); for (let q = 0; q < 3; q++) { const r = 2 + hash2(x + q, y) * 4.5; trims.push(rock([bx + (hash2(q, x) - .5) * 24, r * 0.4, bz + (hash2(q, y) - .5) * 24], [r, r * 0.7, r], col, 0, Q(q, q * 2, 0))); }
      if (bi === 0) { if (v > 0.5) trims.push([0, 1, 2, 3].map(k => limb([bx + (k - 1.5) * 3, 0, bz + (k % 2) * 4], [bx + (k - 1.5) * 5, 8 + v * 8, bz + (k % 2) * 6], 1.2, 0.1, '#7a8450', 0, 3))); else if (v > 0.28) trims.push(slate([bx, 9, bz], [4, 18 + v * 14, 14], '#666b73', Q(v - 0.4, v * 9, 0.25))); }
      else if (bi === 1) { if (v > 0.55) trims.push([0, 1, 2].map(k => [limb([bx + (k - 1) * 6, 0, bz + (k % 2) * 7], [bx + (k - 1) * 6, 6 + k * 2, bz + (k % 2) * 7], 1, 0.9, BONE, 0, 5), ball([bx + (k - 1) * 6, 7 + k * 2, bz + (k % 2) * 7], [3.6, 2, 3.6], k ? '#a8604a' : '#c4b48e', 0.1)])); else if (v > 0.3) trims.push(branch([bx, 0, bz], 24, '#8a8272', v * 20, 1.8)); }
      else if (bi === 2) { if (v > 0.45) trims.push([0, 1, 2, 3].map(k => slab([bx + (hash2(k, x) - 0.5) * 18, 1 + k * 1.7, bz + (hash2(k, y) - 0.5) * 12], [13, 2, 10], ['#7a4a38', '#c4b898', '#4f5a68', '#6b6a4c'][k], 0, Q(0, k * 1.3 + v * 5, 0)))); else if (v > 0.22) trims.push([0, 1, 2].map(k => [limb([bx + k * 4 - 4, 0, bz + (k % 2) * 5], [bx + k * 4 - 4, 5 + (k * 5) % 7, bz + (k % 2) * 5], 1.8, 1.6, BONE, 0, 6), ball([bx + k * 4 - 4, 7 + (k * 5) % 7, bz + (k % 2) * 5], [1, 2, 1], LAMP, 2)])); }
      else if (bi === 3) { if (v > 0.5) trims.push(rock([bx, 2, bz], [13, 6 + v * 4, 11], '#cfc9b9'), rock([bx + 9, 1, bz + 6], [7, 3, 6], '#dcd6c6')); else if (v > 0.25) trims.push(limb([bx, 0, bz], [bx, 13, bz], 7, 6, WOOD, 0, 9), limb([bx, 9, bz], [bx, 11, bz], 7, 7, IRON2, 0.8, 9), ball([bx, 13, bz], [5.6, 2.6, 5.6], '#dcd6c6')); }
      else if (v > 0.6) trims.push(slab([bx, 3, bz], [17, 5, 24], '#45464e', 0.1, Q(v * 0.5, v * 9, 0.2)), slab([bx + 4, 6, bz + 5], [10, 4, 13], '#565860', 0.1, Q(0.2, v * 5, 0))); else if (v > 0.35) trims.push([0, 1, 2].map(k => rock([bx + k * 6 - 6, 2, bz + (k % 2) * 7], [4, 3, 4], '#a8884e', 0.7))); }
  }
  const mk = (o, mat, own) => { if (!o.p.length) return null; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); const m = new THREE.Mesh(q, mat); m.receiveShadow = true; m.frustumCulled = false; m.userData.own = own; staticG.add(m); return m; };
  mk(fl, lamb({ map: tx.floor, vertexColors: true }, { tex: true }), true).renderOrder = 0; hazMat = null;
  if (hz.p.length) { hazMat = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(L.biome.haz) }, time: U.time }, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 v; uniform vec3 c; uniform float time; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 x){ vec2 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); } void main(){ vec2 p = v * 0.05; float a = n(p + time * 0.25), b = n(p * 2.3 - time * 0.35 + a * 2.0); float k = a * 0.6 + b * 0.5; float vein = smoothstep(0.10, 0.0, abs(k - 0.52)); gl_FragColor = vec4(c * (0.16 + k * 0.42) + c * vein * 0.75 + vein * 0.12, 1.0); }` }); mk(hz, hazMat, true).renderOrder = 0; }
  const w = mk(wl, lamb({ map: tx.wall, vertexColors: true }, { tex: true }), true); w.castShadow = true; w.renderOrder = 2;
  if (trims.length) { const m = new THREE.Mesh(weld(trims), Mat.std); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 2; staticG.add(m); }
  for (const t of L.torches) { const ty = Math.floor(t.ly / T) - 1, tx2 = Math.floor(t.x / T), hh = wallH(tx2, ty); t.wall = hh >= 74; if (t.wall) { t.fx = t.x; t.fy = (ty + 1) * T + 11; t.fh = 72; } else { t.fx = t.x; t.fy = t.ly + 6; t.fh = 36; } }
}

/* ---------- Live figures: rigs are pooled and matched to game objects each frame ---------- */
const live = new Map(), poolR = {}; let frameNo = 0;
function rigFor(key, type) {
  let r = live.get(key); if (r && r.type !== type) { retire(key, r); r = null; }
  if (!r) { r = (poolR[type] && poolR[type].pop()) || new Rig(type); live.set(key, r); actorG.add(r.root); r.wind = r.strike = r.vel = r.walk = 0; r.lx = null; r.ang = null; r.material(Mat.std); r.root.scale.setScalar(1); r.tilt.rotation.set(0, 0, 0); r.tilt.position.set(0, 0, 0); r.root.traverse(o => { o.renderOrder = 3; }); }
  r.seen = frameNo; return r;
}
function retire(key, r) { live.delete(key); actorG.remove(r.root); (poolR[r.type] = poolR[r.type] || []).push(r); }
function sweep() { for (const [k, r] of live) if (r.seen !== frameNo) retire(k, r); }
/** Track speed for the walk cycle and snap facing to 16 directions, as sprite-based games did. */
function motion(r, x, y, face, dt) {
  if (r.lx === null) { r.lx = x; r.ly = y; } const d = hypot(x - r.lx, y - r.ly); r.lx = x; r.ly = y; if (dt > 0) { if (d < 60) { r.vel = lerp(r.vel, clamp(d / dt / 95, 0, 1), 0.25); r.walk += Math.min(d, 9) * 0.105; } }
  if (r.ang === null) r.ang = face; r.ang += angDiff(r.ang, face) * Math.min(1, dt * 16); return Save.d.opt.crisp ? r.ang : Math.round(r.ang / (TAU / 16)) * (TAU / 16);
}
function snapStrike(r, winding, dt, speed = 5) { if (winding) r.wind = Math.min(1, r.wind + dt * 6); else { if (r.wind > 0.6) r.strike = 1; r.wind = Math.max(0, r.wind - dt * 14); } r.strike = Math.max(0, r.strike - dt * speed); }
let lastG = 0;
function syncActors(dt) {
  for (const e of foes) {
    if ((e.spawn > 0 && !e.shown) || (!e.boss && !inView(e.x, e.y, 240))) continue; const r = rigFor(e, e.boss ? 'boss_' + e.boss.art : e.type), a = motion(r, e.x, e.y, e.face, dt * e.tm); snapStrike(r, e.st === 'wind', dt * e.tm); const lunge = e.st === 'lunge' || e.st === 'rush';
    r.material(e.flash > 0 ? Mat.flash : e.freeze > 0 ? Mat.ice : e.fade !== undefined && e.fade < 0.75 ? Mat.fade : e.elite ? Mat.tint(ELITE[e.elite[0]].col) : Mat.std); r.place(e.x, e.y, 0, a); r.root.scale.setScalar((e.elite ? 1.28 : 1) * (e.born === undefined ? 1 : 1));
    r.pose({ walk: r.walk, move: r.vel, wind: r.wind, strike: lunge ? 0.8 : r.strike, t: gameT * (e.freeze > 0 ? 0 : 1) + e.seed, both: e.boss && e.boss.art === 'cinder' }); r.tilt.rotation.z = lunge ? -0.22 : 0; if (e.pull) r.tilt.rotation.z = 0.3;
  }
  // corpses keep their model, topple over, then darken
  const cs = corpses.slice(-16); for (const c of cs) if (c.type) { const r = rigFor(c, c.type), k = ease(clamp((22 - c.t) / 0.38, 0, 1)); r.material(c.t < 21.4 ? Mat.dead : Mat.std); r.place(c.x, c.y, 0, c.rot); r.root.scale.setScalar(c.elite ? 1.28 : 1); r.pose({ walk: c.rot * 3, move: 0.5, wind: k * 0.6, strike: 0, t: c.rot }); const hs = r.kind === 'human' ? r.def.dim.hip * r.def.scale : 0; r.tilt.rotation.z = (r.kind === 'human' ? 1.46 : 0.5) * k; r.tilt.position.set(hs * k, (r.kind === 'human' ? 7 * r.def.scale : -5) * k - (c.t < 2 ? (2 - c.t) * 12 : 0), 0); }
  if (!P.dead) {
    const r = rigFor(P, P.cls), sw = P.swing, a = motion(r, P.x, P.y, P.aim, dt); r.vel = P.dash ? 0.9 : clamp(hypot(P.vx, P.vy) / 170, 0, 1);
    if (P.castT > 0.1) r.strike = 1; else r.strike = Math.max(0, r.strike - dt * 5); let spin = 0, w = 0, k = r.strike; if (sw) { const q = 1 - sw.t / sw.m; if (sw.third) spin = q * TAU; w = Math.max(0, 0.7 - q * 2.4); k = Math.min(1, q * 2); }
    r.material(P.flash > 0 ? Mat.flash : Mat.std); r.place(P.x, P.y, 0, a + spin); r.root.scale.setScalar(bn('titan') ? 1.22 : 1); r.pose({ walk: r.walk, move: r.vel, wind: w, strike: k, t: gameT, cast: P.cls === 'blight' ? 0.2 : k, hold: P.cls === 'chrono' ? 0.35 : 0.5 }); r.root.visible = !(P.hitInv > 0 && !(P.flash > 0) && Math.floor(gameT * 24) % 3 === 0); r.tilt.rotation.z = P.dash ? -0.3 : 0;
    const x = rigFor(HID, P.cls); if (r.j.flail) r.j.flail.visible = x.j.flail.visible = !sw && !shots.some(s => s.kind === 'anchor'); Mat.hidden.color.set(CLASSES[P.cls].col); x.material(Mat.hidden); x.place(P.x, P.y, 0, a + spin); x.root.scale.copy(r.root.scale); x.pose({ walk: r.walk, move: r.vel, wind: w, strike: k, t: gameT, cast: P.cls === 'blight' ? 0.2 : k, hold: P.cls === 'chrono' ? 0.35 : 0.5 }); x.root.traverse(o => { o.renderOrder = 2.5; });
  }
  for (const p of pets) { const r = rigFor(p, 'pet'), a = motion(r, p.x, p.y, p.a, dt); r.place(p.x, p.y, Math.abs(Math.sin(p.wob)) * 6, a); r.pose({ walk: p.wob, move: 1, wind: 0, strike: 0, t: gameT }); r.material(Mat.std); }
  const gh = (o, x, y, ang, col, a) => { const r = rigFor(o, P.cls); r.material(Mat.ghost(col, a)); r.place(x, y, 0, ang); r.pose({ walk: 0.8, move: 0.6, wind: 0, strike: 0.5, t: 0 }); };
  let n = 0; for (const e of echoes) if (e.t < 1 && n++ < 8) gh(e, e.x, e.y, e.ang, '#3f8fd0', 0.12 + (1 - e.t) * 0.45); n = 0; for (const q of ghosts) if (n++ < 9) gh(q, q.x, q.y, q.face, q.col, q.t / q.m * 0.5); if (P.mark) gh(P.mark, P.mark.x, P.mark.y, P.aim, '#d8b46a', 0.4);
  for (const z of zones) if (z.type === 'bell' || z.type === 'lamp') { const r = rigFor(z, z.type === 'bell' ? 'Zbell' : 'Zlamp'); r.place(z.x, z.y, 0, 0.785); r.material(z.rung > 0.2 ? Mat.flash : Mat.std); r.root.scale.setScalar(Math.min(1, z.age * 6 + 0.2)); r.root.rotation.z = z.type === 'bell' ? Math.sin(gameT * 22) * 0.12 * (z.rung || 0) * 3 : 0; }
  if (P.split > 0 && !P.dead) { const s = splitSpot(); P.splitRig = P.splitRig || {}; gh(P.splitRig, s.x, s.y, Math.atan2(P.ay - s.y, P.ax - s.x), '#b9a5ff', 0.55); }
  syncProps();
  for (const i of items) { const r = rigFor(i, i.it.slot + 'I'); r.place(i.x, i.y, 5 + i.z + Math.sin(gameT * 3 + i.seed) * 2, gameT * 1.4 + i.seed); r.material(i.it.rar ? Mat.tint(RARITY[i.it.rar].col) : Mat.std); r.root.scale.setScalar(1.15); }
  for (const s of shots) if (s.kind === 'anchor') { const r = rigFor(s, 'anchor'); r.place(s.x, s.y, 24, s.a); r.root.scale.setScalar(1.1); }
  sweep();
}
const HID = {};
const inView = (x, y, m = 160) => { const u = (IX(x, y) - IX(Cam.x, Cam.y)) * Cam.zoom, v = (IY(x, y) - IY(Cam.x, Cam.y)) * Cam.zoom; return Math.abs(u) < W / 2 + m && Math.abs(v) < H / 2 + m; };
function syncProps() {
  for (const p of L.props) if (p.kind !== 'stairs' && p.kind !== 'door' && inView(p.x, p.y)) { const r = rigFor(p, p.kind); if (p.npc || p.kind === 'npc_wren') { const near = hypot(P.x - p.x, P.y - p.y) < 420; r.material(Mat.std); r.place(p.x, p.y, 0, p.vel ? motion(r, p.x, p.y, p.face, 1 / 60) : p === L.ally ? p.face : near ? angTo(p, P) : 0.785); r.pose({ walk: gameT * 9, move: p.vel || 0, wind: 0, strike: p.hit || 0, t: gameT + p.x, hold: 0.3 }); continue; } r.place(p.x, p.y, 0, p.kind === 'chest' || p.kind === 'openchest' || p.kind === 'rest' || p.kind === 'epi' || p.kind === 'epiread' || p.kind === 'bargain' ? Math.PI / 4 : p.rot !== undefined ? p.rot : (p.seed || 0) * 6); if (p.kind === 'shrine' && !p.spent) { const w = p.w || (p.w = {}); rigFor(w, 'shrinewater').place(p.x, p.y, 0, 0); } }
  for (const t of L.torches) if (inView(t.x, t.y, 240)) { const r = rigFor(t, t.wall ? 'torch' : 'brazier'); if (t.wall) r.place(t.fx, t.fy - 11, 62, Math.PI / 2); else r.place(t.fx, t.fy, 0, 0); }
  for (const t of L.traps) if (inView(t.x, t.y)) { if (t.kind === 'vent') rigFor(t, 'vent').place(t.x, t.y, 0, t.ang); else if (t.k > 0.02) rigFor(t, 'spikes').place(t.x, t.y, -28 * (1 - t.k), 0); }
}

/* ---------- Light map: a top-down picture of all light, sampled by every material ---------- */
const glowCache = {};
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function glowOf(col) { let c = glowCache[col]; if (!c) { c = glowCache[col] = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, rgba(col, 1)); r.addColorStop(0.35, rgba(col, 0.42)); r.addColorStop(0.7, rgba(col, 0.1)); r.addColorStop(1, rgba(col, 0)); x.fillStyle = r; x.fillRect(0, 0, 128, 128); } return c; }
const LS = LM / LMW;
function light(x, y, r, col, a = 1) { const lx = (x - Cam.x) * LS + LM / 2, ly = (y - Cam.y) * LS + LM / 2, q = r * LS; if (lx < -q || ly < -q || lx > LM + q || ly > LM + q) return; lg.globalAlpha = Math.min(1, a); lg.drawImage(glowOf(col), lx - q, ly - q, q * 2, q * 2); }
function polyLight(p, x, y, r, col, a) { lg.save(); lg.beginPath(); for (let i = 0; i < p.length; i += 2) lg.lineTo((p[i] - Cam.x) * LS + LM / 2, (p[i + 1] - Cam.y) * LS + LM / 2); lg.closePath(); lg.clip(); light(x, y, r, col, a); lg.restore(); }
function beginLights(amb) { lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; lg.fillStyle = amb; lg.fillRect(0, 0, LM, LM); lg.globalCompositeOperation = 'lighter'; }
function torchLights(t0) { for (const t of L.torches) if (Math.abs(t.lx - Cam.x) < LMW / 2 + 330 && Math.abs(t.ly - Cam.y) < LMW / 2 + 330) polyLight(t.poly, t.lx, t.ly, 330 * (0.95 + Math.sin(t0 * 9 + t.seed) * 0.03 + Math.sin(t0 * 23 + t.seed) * 0.02), L.biome.torch, 0.9); }
function paintLights() {
  const C = CLASSES[P.cls], A = parseInt(L.biome.amb.slice(1), 16), am = `rgb(${(A >> 16) * 0.62 | 0},${(A >> 8 & 255) * 0.62 | 0},${(A & 255) * 0.62 | 0})`; beginLights(am);
  const lr = (bn('dark') ? 380 : 620) * (mm('dim') ? 0.65 : 1) * (1 + Math.sin(gameT * 3) * 0.012), poly1 = castLight(P.x, P.y, lr, 150, true); polyLight(poly1, P.x, P.y, lr, '#fff0d8', 1); polyLight(poly1, P.x, P.y, lr, '#ffe8c8', 0.3); polyLight(poly1, P.x, P.y, lr * 0.55, C.col, 0.13);
  torchLights(gameT);
  for (let ty = Math.max(0, Math.floor((Cam.y - 800) / T)); ty <= Math.min(MH - 1, (Cam.y + 800) / T); ty++) for (let tx = Math.max(0, Math.floor((Cam.x - 800) / T)); tx <= Math.min(MW - 1, (Cam.x + 800) / T); tx++) if (L.tile[ty * MW + tx] === 2) light((tx + .5) * T, (ty + .5) * T, 95, L.biome.haz, 0.3);
  for (const e of foes) if (inView(e.x, e.y)) { light(e.x, e.y, e.r * 4 + 40, e.elite ? ELITE[e.elite[0]].col : '#b9b2a8', e.boss ? 0.8 : 0.55); if (e.boss) light(e.x, e.y, 220, '#fff0e0', 0.7); }
  for (const s of shots) light(s.x, s.y, 95, s.mine ? s.col : '#ff4a66', 0.6); for (const q of zones) light(q.x, q.y, q.r * 1.7, q.type === 'puddle' ? FLASK[q.el].col : q.type === 'stasis' ? '#6fe0ff' : q.type === 'well' ? '#ff9d4d' : q.type === 'hot' ? '#ff3b4e' : ZCOL[q.type] || '#8a94a0', 0.45);
  for (const f of flashes) if (!f.line) light(f.x, f.y, f.r * 1.5, f.col, f.t / f.m); for (const i of items) light(i.x, i.y, 90, RARITY[i.it.rar].col, 0.5);
  for (const p of L.props) if (p.node) light(p.x, p.y, 85, (p.node === 'ore' ? ORES : HERBS)[p.t].col, 0.55);
  for (const p of L.props) if (p.kind === 'shrine' && !p.spent) light(p.x, p.y, 220, '#7dff9a', 0.7); else if (p.kind === 'chest') light(p.x, p.y, 150, '#ffe9c0', 0.55); else if (p.kind === 'stairs' || p.kind === 'door') light(p.x, p.y, 270, '#ffd89a', 1); else if (p.kind === 'rest') light(p.x + 20, p.y + 20, 230, '#ffd89a', 0.85); else if (p.npc || p.kind === 'epi' || p.kind === 'bargain') light(p.x, p.y, 130, '#ffe9c0', 0.6);
  for (const b of beams) { const x2 = b.fx ? b.x2 : b.x + Math.cos(b.a) * b.len, y2 = b.fx ? b.y2 : b.y + Math.sin(b.a) * b.len; for (let i = 0; i <= 5; i++) light(lerp(b.x || 0, x2 || 0, i / 5), lerp(b.y || 0, y2 || 0, i / 5), 130, b.fx ? b.col : '#ff3b5c', 0.4); }
}
function draw3D(t) {
  if (!gl) return; if (builtFor !== L) buildLevel();
  const z = Cam.zoom, hw = LW * GPX / DPR / 2 / z, hh = LH * GPX / DPR / 2 / z; camera.left = -hw; camera.right = hw; camera.top = hh; camera.bottom = -hh; camera.updateProjectionMatrix();
  const ox = Cam.sx || 0, oy = Cam.sy || 0, cx = Cam.x + (ox + oy * 2) * R2, cz = Cam.y + (oy * 2 - ox) * R2; camera.position.set(cx + 1837, 1500, cz + 1837); camera.lookAt(cx, 0, cz);
  const q = 1800 / 2048, sx = Math.round(Cam.x / q) * q, sz = Math.round(Cam.y / q) * q; sun.position.set(sx - 420, 1000, sz + 700); sun.target.position.set(sx, 0, sz);
  gl.shadowMap.autoUpdate = !Perf.lean || (frameNo & 1) === 0; U.lmO.value.set(Cam.x, Cam.y); U.lmOn.value = 1; U.time.value = t; U.pix.value = PIX() ? 1 : 0; U.lm.value.needsUpdate = true; groundTex.needsUpdate = true; gl.setClearColor('#000000', 1); gl.setViewport(0, 0, LW, LH); if (PIX()) { fxTex.needsUpdate = true; gl.setRenderTarget(postRT); gl.clear(); gl.render(scene, camera); gl.setRenderTarget(outRT); gl.render(postScene, postCam); gl.setRenderTarget(null); gl.setViewport(0, 0, glCv.width, glCv.height); gl.clear(); gl.render(outScene, postCam); } else { gl.clear(); gl.render(scene, camera); }
}
/** Ground context: world units map straight onto the tilted floor. */
function beginGround() { const s = PIX() ? KP * DPR : groundCv.width / W, z = Cam.zoom * s; groundG.setTransform(1, 0, 0, 1, 0, 0); groundG.clearRect(0, 0, groundCv.width, groundCv.height); const ox = Cam.sx || 0, oy = Cam.sy || 0; groundG.setTransform(z * R2, z * R2 * 0.5, -z * R2, z * R2 * 0.5, groundCv.width / 2 - (IX(Cam.x, Cam.y) + ox) * z, groundCv.height / 2 - (IY(Cam.x, Cam.y) + oy) * z); g = groundG; }
function overlayT() { const z = Cam.zoom * DPR * KP, w = PIX() ? LW : cv.width, h = PIX() ? LH : cv.height; g = PIX() ? fxG : mainG; g.setTransform(z, 0, 0, z, w / 2 - (IX(Cam.x, Cam.y) + (Cam.sx || 0)) * z, h / 2 - (IY(Cam.x, Cam.y) + (Cam.sy || 0)) * z); }
/** Move the camera onto whole sprite pixels for one frame so nothing shimmers. */
function snapCam(fn) {
  const x = Cam.x, y = Cam.y; if (PIX()) { const q = GPX / DPR / Cam.zoom, u = Math.round(IX(x, y) / q) * q, v = Math.round(IY(x, y) / q) * q / 0.5; Cam.x = (v + u) * R2; Cam.y = (v - u) * R2; Cam.sx = Math.round((Cam.sx || 0) / q) * q; Cam.sy = Math.round((Cam.sy || 0) / q) * q; }
  fn(); Cam.x = x; Cam.y = y;
}
function clearOverlay() { mainG.setTransform(1, 0, 0, 1, 0, 0); mainG.clearRect(0, 0, cv.width, cv.height); fxG.setTransform(1, 0, 0, 1, 0, 0); fxG.clearRect(0, 0, fxCv.width, fxCv.height); }

/* ---------- Menu scene: three heroes around a stand of candles, rendered live ---------- */
let menuL = null; const menuKeys = { chrono: {}, warden: {}, blight: {}, bell: {}, lamp: {}, scriv: {}, fire: {} };
function drawMenu(t) {
  if (!gl) { mainG.setTransform(DPR, 0, 0, DPR, 0, 0); mainG.clearRect(0, 0, W, H); g = mainG; label(glError, W / 2, H * 0.2, 18, '#ffb0a0', 'center'); return; }
  if (!menuL) { const keep = L; genLevel(1); menuL = L; L = keep; } L = menuL; frameNo++; const r = L.start, zoom = Cam.zoom; Cam.shake = Cam.sx = Cam.sy = 0;
  const title = UI.open !== 'hub'; if (!title) { if (builtFor !== L) buildLevel(); drawWake(t, r, zoom); } else { Wake.x = null; Cam.zoom = zoom * (title ? 1.75 : 1.2); Cam.x = r.px + (title ? 62 : 0); Cam.y = r.py + (title ? 62 : 0);
  if (builtFor !== L) buildLevel(); beginLights('#23242c'); const f = 1 + Math.sin(t * 11) * 0.03 + Math.sin(t * 27) * 0.02; light(r.px, r.py, 340 * f, '#ffc878', 1); light(r.px, r.py, 190 * f, '#fff0d8', 0.8); torchLights(t);
  const at = (sx, d, a) => [(d + sx) / 2, (d - sx) / 2, a], spots = { bell: at(-176, 26, 1.1), chrono: at(-108, -30, 0.95), warden: at(-38, -58, 0.82), scriv: at(38, -58, 0.74), blight: at(108, -30, 0.6), lamp: at(176, 26, 0.45) }; rigFor(menuKeys.fire, 'brazier').place(r.px + 34, r.py + 34, 0, 0);
  for (const k in spots) { const s = spots[k], q = rigFor(menuKeys[k], k); q.material(Mat.std); q.place(r.px + s[0], r.py + s[1], 0, s[2]); q.tilt.rotation.z = 0; q.tilt.position.set(0, 0, 0); q.pose({ walk: 0, move: 0, wind: 0, strike: 0, t: t + s[0], cast: k === 'blight' ? 0.3 : 0, hold: 0.45 }); } }
  const fx = title ? 34 : 0;
  syncProps(); sweep(); clearOverlay(); snapCam(() => { overlayT(); motes(t); if (!title) for (const p of parts) { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = p.col; g.fillRect(IX(p.x, p.y), IY(p.x, p.y, 10 + (p.m - p.t) * 60), 3, 3); } g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; flame(r.px + fx, r.py + fx, 36, t, 1.7); for (const q of L.torches) flame(q.fx, q.fy, q.fh, t + q.seed, 1); g.globalCompositeOperation = 'source-over'; beginGround(); draw3D(t); }); Cam.zoom = zoom;
}
