/* =====================================================================
   8y. THREAD-CUTTER ART: the hero, the Bobbin, Pins, Threads, needles and icons
   ===================================================================== */
const SHROUD = '#d8cdc4', ROSE = '#8a2f4c', ROSED = '#5e2036', SILK = '#ff7fa8';
/** One blade of a pair of shears, held like a long knife with its finger ring. */
const shearBlade = s => [limb([-9, -12, 0], [-4, -12, 0], 1.3, 1.2, ROSE, 0.2, 7), part(tube(0.24, 12), [-12, -12, 0], Q(1.57, 0, 0), [4.4, 4.4, 4.4], ROSE, 0.2), slab([-2, -12, 0], [3, 2.2, 5], GOLD, 0.9), slab([9, -12, s * 0.6], [20, 0.9, 4.4], '#c4c8d0', 1), limb([19, -12, s * 0.6], [29, -12, s * 1.6], 2.3, 0.1, '#c4c8d0', 1, 4), limb([0, -11.4, s * 2.6], [27, -11.4, s * 1.8], 0.45, 0.2, SILK, 1.8, 4)];
Object.assign(MODEL, {
  // Thread-Cutter: a shroud-maker in funeral cloth, hem pinned up for running, a pincushion on the arm and a spool on the back
  cutter: () => human({
    dim: { sw: 7.2, hw: 3.4 }, ...bootLeg('#4a2a34', '#2c1a20', 2.6),
    body: [robe([[9.6, -9], [7.6, -4], [5.8, 1], [6, 8], [7, 13], [5.4, 18], [2.6, 21]], ROSE, 0, 7, 0.16), tatter(9, -8, 9, SHROUD, 8), robe([[6.6, 0], [7, 2.4], [6.6, 4.6]], '#2c1a20', 0.1, 1, 0), slab([0, 9, 0], [12.6, 2, 13.6], SHROUD, 0, Q(0.55, 0, 0)), robe([[8.2, 12], [7.4, 16], [3.4, 20.6]], SHROUD, 0, 6, 0.14),
      limb([-9, 9, -7], [-9, 9, 7], 3.6, 3.6, SILK, 0.7, 10), limb([-9, 9, -8.4], [-9, 9, -7], 5.4, 5.4, WOOD, 0, 10), limb([-9, 9, 7], [-9, 9, 8.4], 5.4, 5.4, WOOD, 0, 10), chainOf([[-9, 5.6, 4], [-14, -3, 7], [-12, -14, 5]], 0.5, 0.3, SILK, 1.6), [-3, 0, 3].map(z => limb([6.8, 1, z], [8, -4.4, z * 1.1], 0.35, 0.2, '#c4c8d0', 1, 4))],
    head: [ball([0, 4.6, 0], [4.3, 5.5, 4.2], '#b08d7c'), ball([-1.2, 6, 0], [4.7, 5.2, 4.8], '#1f161a'), robe([[5.6, 5.2], [5.8, 8], [4, 11.2], [0.4, 12.4]], SHROUD, 0, 5, 0.1), slab([3.4, 2.4, 0], [2.6, 3.6, 6.4], ROSED), mirror(s => ball([4.1, 5.4, s * 1.7], [0.6, 0.7, 1], '#ffd3e0', 2)), chainOf([[-4, 6, 0], [-9, 3, 1], [-12, -5, 2]], 1.8, 0.6, '#1f161a'), limb([-7, 11, -6], [-2, 9, 7], 0.5, 0.3, '#c4c8d0', 1, 4)],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 2.8, 2.4, ROSE), ...(s > 0 ? [ball([0, -5, 2.6], [3, 2.6, 2.2], SILK, 0.3)] : [])], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 2.5, 2.4, SHROUD), [3, 6, 9].map(y => limb([0, -y, 0], [0, -y - 0.9, 0], 2.8, 2.8, ROSED, 0, 8)), ball([0, -l - 0.6, 0], 1.9, '#b08d7c')],
    right: shearBlade(1), left: shearBlade(-1)
  }),
  Zbobbin: () => prop(limb([0, 0, 0], [0, 4, 0], 13, 12, WOOD, 0, 12), limb([0, 4, 0], [0, 26, 0], 7.4, 7.4, SILK, 0.9, 12), [8, 13, 18, 23].map(y => limb([0, y - 1, 0], [0, y, 0], 7.9, 7.9, ROSE, 0.3, 12)), limb([0, 26, 0], [0, 30, 0], 12, 13, WOOD, 0, 12), limb([0, 30, 0], [0, 38, 0], 1.2, 0.8, IRON, 0.9, 6), slab([9, 31, 0], [3, 2, 3], GOLD, 0.8))
});
Object.assign(ZCOL, { hem: SILK, bobbin: SILK, sewn: SILK });
/** A line of running stitches round a circle. */
const stitched = (x, y, r, a, w, turn) => { g.setLineDash([15, 9]); g.lineDashOffset = turn; circle(x, y, r, rgba(SILK, a), w); g.setLineDash([]); };
Object.assign(ZDRAW, {
  hem(z, a, inn) { const r = z.r * inn; g.fillStyle = rgba(cb('hemfire') ? '#ff8a4a' : SILK, 0.1 * a); g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); g.fill(); circle(z.x, z.y, r, rgba(ROSED, 0.7 * a), 8); stitched(z.x, z.y, r, 0.95 * a, 4, gameT * 26); stitched(z.x, z.y, r * 0.93, 0.4 * a, 2, -gameT * 18); },
  bobbin(z, a) { stitched(z.x, z.y, z.reach, 0.32 * a, 2, gameT * 60); circle(z.x, z.y, 24, rgba(SILK, 0.7 * a), 3); },
  sewn(z, a) { stitched(z.x, z.y, 24, 0.9 * a, 3, gameT * 40); }
});
function tieGround() { for (const { a, b } of P.ties) { line([a.x, a.y, b.x, b.y], 'rgba(30,8,16,.45)', 5); for (const q of [a, b]) if (q.peg) circle(q.x, q.y, 9, rgba(SILK, 0.9), 2.5); } if (P.loose > gameT) stitched(P.x, P.y, 38, 0.95, 4, gameT * 120); }
/** Threads hang a little when slack and go straight when they are about to snap. Pins stick out of whoever holds them. */
function tieOver() {
  const far = Math.min(CUT.snap * 1.4, snapAt()); g.lineCap = 'round';
  for (const { a, b, at } of P.ties) {
    if (!inView(a.x, a.y) && !inView(b.x, b.y)) continue; const x1 = IX(a.x, a.y), y1 = IY(a.x, a.y, a.peg ? 12 : a.boss ? 50 : 26), x2 = IX(b.x, b.y), y2 = IY(b.x, b.y, b.peg ? 12 : b.boss ? 50 : 26), k = clamp(dist(a, b) / far, 0, 1), sag = 22 * (1 - k), new1 = clamp(1 - (gameT - at) * 3, 0, 1), big = isBig(a) || isBig(b);
    for (const [c, w] of [['rgba(94,20,44,.8)', 6], [k > 0.85 && Math.floor(gameT * 12) % 2 ? '#ffffff' : SILK, big ? 3.4 : 2.6], ['#ffe9f0', 1 + new1 * 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2); g.stroke(); }
    for (const n of [a, b]) if (n.peg) { const X = IX(n.x, n.y), Y = IY(n.x, n.y); line([X, Y, X, Y - 13], INK, 5); line([X, Y, X, Y - 13], '#c4c8d0', 2.6); oval(X, Y - 14, 4.4, 2.6, '#e6e9f0', 1.4, INK); }
    const q = (gameT * 0.9 + at) % 1, u = 1 - q, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2; glow(u * u * x1 + 2 * u * q * mx + q * q * x2, u * u * y1 + 2 * u * q * my + q * q * y2, 12, SILK, 0.8);
  }
  for (const e of foes) { if (!(e.pins > 0) || e.dead || !inView(e.x, e.y)) continue; const X = IX(e.x, e.y), Y = IY(e.x, e.y, e.boss ? 62 : 34), fade = e.pinT - gameT < 1.5 && Math.floor(gameT * 8) % 2; if (fade) continue; for (let i = 0; i < e.pins; i++) { const a = -2.3 + i * 0.72, r = 9 + e.r * 0.5, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r, x0 = X + Math.cos(a) * 3, y0 = Y + Math.sin(a) * 3; line([x0, y0, x, y], INK, 3.6); line([x0, y0, x, y], '#e6e9f0', 1.8); oval(x, y, 3.2, 3.2, SILK, 1.4, INK); } }
}
/** A needle with its tail of thread. */
function needleArt(s) {
  if (s.kind !== 'needle') return false; const v = hypot(s.vx, s.vy) || 1, px = s.x - s.vx / v * 44, py = s.y - s.vy / v * 44, mx = s.x - s.vx / v * 20, my = s.y - s.vy / v * 20, X = IX(s.x, s.y), Y = IY(s.x, s.y, 24); glow(X, Y, 14, SILK, 0.6);
  line([IX(px, py), IY(px, py, 24), IX(mx, my), IY(mx, my, 24)], SILK, 2); line([IX(mx, my), IY(mx, my, 24), X, Y], INK, s.r > 8 ? 6 : 4.4); line([IX(mx, my), IY(mx, my, 24), X, Y], '#f4f6fb', s.r > 8 ? 3.4 : 2.2); return true;
}
Object.assign(NEWICON, {
  snips: (L, A, c) => { L([-6, 4, 9, -13], 3.4); L([6, 4, -9, -13], 3.4); for (const x of [-8, 8]) oval(x, 9, 4.4, 4.4, 'rgba(0,0,0,0)', 2.8, c); },
  slipstitch: (L, A, c) => { for (const x of [-13, -4, 5]) L([x, 5, x + 5, 5], 3); poly([4, -11, 14, -4, 4, 3], c, 0); L([-10, -4, 5, -4], 3); },
  stitch: (L, A, c) => { L([-13, 12, 12, -12], 3.4); poly([14, -14, 12, -5, 5, -12], c, 0); for (const [x, y] of [[-8, 1], [-1, -6], [1, 8]]) oval(x, y, 2.4, 2.4, c, 0); },
  baste: (L, A, c) => { for (const a of [-0.6, -0.2, 0.2, 0.6]) { const x = Math.sin(a), y = -Math.cos(a); L([x * 6, 12 + y * 6, x * 26, 12 + y * 26], 2.6); } L([-9, 12, 9, 12], 3); },
  unravel: (L, A, c) => { L([-13, -9, -4, -9, 1, -2, -5, 4, 2, 10, 13, 10], 3); poly([9, 4, 15, 10, 9, 15], c, 0); oval(-12, 3, 2.4, 2.4, c, 0); oval(8, -9, 2.4, 2.4, c, 0); },
  hem: (L, A, c) => { g.setLineDash([6, 4]); oval(0, 0, 12, 12, 'rgba(0,0,0,0)', 3, c); g.setLineDash([]); oval(0, 0, 4, 4, c, 0); },
  mend: (L, A, c) => { L([-13, 7, 13, -7], 3); for (const x of [-8, -1, 6]) L([x - 2, -x * 0.54 - 6, x + 3, -x * 0.54 + 6], 2.4); },
  bobbin: (L, A, c) => { L([-10, -12, 10, -12], 4); L([-10, 12, 10, 12], 4); for (const y of [-6, -1, 4]) L([-7, y + 2, 7, y], 3); L([7, 6, 14, 3], 2); }
});
