// A small pen for 24 by 24 pictures. Shapes are lit from the upper left and outlined in their own dark shade.
// A colour is a ramp from PALETTE in src/08b_scene.js (by position there) and a shade from 0, dark, to 7, light.
const RAMPS = ['st', 'tn', 'sl', 'mg', 'ol', 'bo', 'pa', 'wd', 'br', 'ru', 'or', 'go', 'wi', 'pk', 'bl', 'cy', 'gr', 'vi', 'mv', 'te', 're', 'am', 'na', 'bz', 'gn'];
const INK = 0, colour = (r, s) => { const i = RAMPS.indexOf(r); if (i < 0) throw new Error('no ramp ' + r); return 3 + i * 8 + Math.max(0, Math.min(7, Math.round(s))); };

class Pic {
  constructor(n = 24) { this.n = n; this.px = new Int16Array(n * n).fill(-1); }
  put(x, y, c) { if (x >= 0 && y >= 0 && x < this.n && y < this.n) this.px[y * this.n + x] = c; }
  /** Fill where hit(x, y) is true. light(x, y) adds to the shade; edges catch light or fall into shadow. */
  shape(r, s, hit, light, o = {}) {
    const n = this.n, m = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m.push(!!hit(x + 0.5, y + 0.5)); const on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && m[y * n + x];
    if (!o.bare) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) this.put(x, y, colour(r, o.line === undefined ? 0 : o.line));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (on(x, y)) { let k = s + light(x + 0.5, y + 0.5); if (!o.bare && !o.round) { if (!on(x - 1, y) || !on(x, y - 1)) k += 0.9; else if (!on(x + 1, y) || !on(x, y + 1)) k -= 0.9; } this.put(x, y, colour(r, Math.max(o.line === undefined ? 1 : 0, k))); }
    return this;
  }
  /** Polygon. */
  P(r, p, s = 4, o) {
    const xs = p.filter((_, i) => !(i % 2)), ys = p.filter((_, i) => i % 2), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, d = Math.max(4, Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys));
    return this.shape(r, s, (x, y) => { let c = false; for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) if ((ys[i] > y) !== (ys[j] > y) && x < (xs[j] - xs[i]) * (y - ys[i]) / (ys[j] - ys[i]) + xs[i]) c = !c; return c; }, (x, y) => (cx - x + cy - y) / d * 1.8, o);
  }
  /** Ball or egg. */
  E(r, cx, cy, rx, ry, s = 4, o) { return this.shape(r, s, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b)); return (-0.5 * a - 0.62 * b + 0.6 * z) * 3 - 1.2; }, { round: 1, ...o }); }
  /** Rod through a list of points. */
  V(r, p, w = 2, s = 4, o) {
    const near = (x, y) => { let b = [1e9, 0, 0]; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / (dx * dx + dy * dy || 1))), ex = x - p[i] - dx * t, ey = y - p[i + 1] - dy * t, d = Math.hypot(ex, ey); if (d < b[0]) b = [d, ex, ey]; } return b; };
    return this.shape(r, s, (x, y) => near(x, y)[0] <= w / 2, (x, y) => { const q = near(x, y); return -(q[1] + q[2]) / w * 2.2; }, { round: 1, ...o });
  }
  L(r, a, b, c, d, w, s, o) { return this.V(r, [a, b, c, d], w, s, o); }
  /** Ring. */
  R(r, cx, cy, rx, ry, w = 2, s = 4, o) { return this.shape(r, s, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && ((x - cx) / (rx - w)) ** 2 + ((y - cy) / (ry - w)) ** 2 > 1, (x, y) => { const a = Math.atan2(y - cy, x - cx); return -Math.cos(a - Math.PI / 4) * 1.6; }, { round: 1, ...o }); }
  /** Plain block, and single dots: x, y, x, y. */
  B(r, s, x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, colour(r, s)); return this; }
  D(r, s, ...p) { for (let i = 0; i < p.length; i += 2) this.put(p[i], p[i + 1], colour(r, s)); return this; }
  /** A small sign written as rows: # is the shade, + one lighter, - two darker. */
  G(r, s, x, y, rows) { rows.split('/').forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') this.put(x + i, y + j, colour(r, c === '+' ? s + 1 : c === '-' ? s - 2 : s)); })); return this; }
  /** Near-black edge around everything, so a picture reads on any background. */
  edge() { const n = this.n, q = this.px.slice(), on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && q[y * n + x] >= 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) this.px[y * n + x] = INK; return this; }
}
module.exports = { Pic, RAMPS };
