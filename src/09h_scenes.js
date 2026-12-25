/* =====================================================================
   9h. SCENES: short films made from the game's own models, places and palette.
   A film is a list of shots. A shot is either a stage (a small built place with
   figures in it) or a painting (drawn flat, then put through the same pixel pass).
   Film.play(name, then) shows one over everything else; it can always be skipped.
   ===================================================================== */
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

/* ---------- Extra figures and furniture ---------- */
Object.assign(MODEL, {
  // Osmer before he sat down: a tired man in a good coat
  cs_king: () => human({
    dim: { sw: 8.6, ch: 21, hip: 28 }, noLegs: true, scale: 1.06,
    body: [robe([[14.4, -27], [11, -14], [7.6, -2], [7, 6], [8, 14], [6.4, 19], [3, 22]], '#5e2a30', 0, 8, 0.18), robe([[15, -27.4], [14.4, -24]], '#cfc6b2', 0, 8, 0.18), robe([[11.6, 12], [9.6, 17], [4.4, 22.6]], '#cfc6b2', 0, 7, 0.14), slab([7.2, -6, 0], [1.2, 34, 5], '#a8884e', 0.5, Q(0, 0, 0.17)), slab([8.6, 12, 0], [1.4, 5, 5], GOLD, 0.9)],
    head: [ball([0, 4.4, 0], [4.7, 5.6, 4.5], '#c4a288'), ball([-1.2, 5.4, 0], [5, 5, 5], '#8d8a84'), ball([2.6, 0.6, 0], [3.2, 4.4, 3.6], '#a5a19a'), ball([4.5, 5, 1.6], 0.7, '#1a1a22'), ball([4.5, 5, -1.6], 0.7, '#1a1a22'), limb([0, 8.4, 0], [0, 10.6, 0], 5.1, 5.4, GOLD, 0.9, 12), Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return limb([Math.cos(a) * 5, 10, Math.sin(a) * 5], [Math.cos(a) * 5.6, 14, Math.sin(a) * 5.6], 1.2, 0.2, GOLD, 0.9, 4); })],
    arm: (s, l) => [ball([0, 0.5, s], [4.4, 4, 4.4], '#cfc6b2'), limb([0, 1, 0], [0, -l, 0], 3.6, 3.4, '#5e2a30')], fore: (s, l) => [limb([0, 1, 0], [0, -l + 1, 0], 3.3, 4.6, '#5e2a30'), limb([0, -l + 1.6, 0], [0, -l + 0.2, 0], 4.9, 4.9, '#cfc6b2'), ball([0, -l - 1, 0], 2.1, '#c4a288')]
  }),
  // A man paid to forget: leather hood, scarf over the mouth, a long iron scraper
  cs_scraper: () => human({
    dim: { sw: 8.6 }, ...bootLeg('#3a352e', LEATH2, 3.2), body: [robe([[9.8, -12], [8.4, -2], [8.2, 9], [8.2, 15], [4, 20]], '#565049', 0, 5, 0.12), slab([7.2, -2, 0], [1.4, 20, 11], LEATH, 0, Q(0, 0, 0.1)), slab([7.8, 8, 0], [1, 5, 8], '#a84e38')],
    head: [hood(5.4, '#3d3830', 5), ball([2.6, 5, 0], [3.4, 4, 3.6], '#b39478'), ball([3.2, 2.2, 0], [3.6, 2.8, 4], '#8a8272'), ball([5.6, 5.8, 1.5], 0.6, '#1a1a22'), ball([5.6, 5.8, -1.5], 0.6, '#1a1a22')],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.5, 3.1, '#565049')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3, 2.8, '#565049'), ball([0, -l - 1, 0], 2.7, LEATH)], right: [limb([-14, -12, 0], [24, -12, 0], 1.2, 1.2, WOOD), slab([25.5, -12, 0], [2, 4, 14], IRON, 0.9), slab([27, -12, 0], [2, 2, 15], '#c4c8cf', 1)]
  }),
  // A kiln hand with a sack of dust across the shoulders
  cs_bearer: () => human({
    dim: { sw: 9 }, ...bootLeg('#5a5048', '#3a3029', 3.4), body: [robe([[9.8, -10], [8.4, -1], [8.6, 10], [8, 16], [4, 20]], '#7a6a5c', 0, 5, 0.12), ball([-4, 21, 0], [10, 7.6, 16], '#d8d0be'), ball([-6, 27, 3], [7, 4.6, 10], '#e6dfce'), limb([-4, 22, 15], [-4, 23, 20], 3, 4.4, '#c4b898')],
    head: [ball([3, 2, 0], [4.6, 5, 4.4], '#a08a76'), ball([1.6, 4.4, 0], [4.9, 3.6, 4.8], '#cfc9b9'), ball([5.6, 0.4, 0], [2.8, 2.6, 3.6], '#8a8272')],
    arm: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3.6, 3.2, '#7a6a5c')], fore: (s, l) => [limb([0, 1, 0], [0, -l, 0], 3, 2.8, '#a08a76'), ball([0, -l - 1, 0], 2.6, '#cfc9b9')]
  }),
  // The stone nobody was allowed to cut
  cs_stone: () => prop(slab([0, 5, 0], [44, 10, 74], '#34353d', 0.15), slab([0, 13, 0], [32, 7, 62], '#2a2b32', 0.2), slab([0, 72, 0], [15, 112, 50], '#17181e', 0.55), slab([7.9, 72, 0], [0.8, 100, 40], '#22242c', 0.9), mirror(s => slab([8, 72, s * 21.4], [1, 104, 1.2], '#a8884e', 1)), [122.6, 21.4].map(y => slab([8, y, 0], [1, 1.2, 44], '#a8884e', 1)), slab([0, 130, 0], [20, 5, 56], '#34353d', 0.2)),
  // A clerk's desk, a ledger and a light
  cs_desk: () => prop(slab([0, 13, 0], [22, 26, 40], '#4a3626'), slab([0, 27, 0], [28, 3, 46], '#6b4f34'), slab([1, 30, 0], [17, 3, 24], '#7a4a38'), slab([1, 32, -5.6], [15, 1.4, 10.4], BONE), slab([1, 32, 5.6], [15, 1.4, 10.4], '#e4dcc6'), limb([-6, 28, 18], [-6, 36, 18], 2.2, 2, BONE, 0, 7), ball([-6, 38.6, 18], [1.2, 2.6, 1.2], LAMP, 2), ball([8, 30, 17], [2.4, 2, 2.4], '#1a1622')),
  // The mouth of the great kiln
  cs_kiln: () => prop(limb([0, 0, 0], [0, 120, 0], 74, 58, '#7a4a38', 0, 14), limb([0, 120, 0], [0, 190, 0], 58, 34, '#6b4032', 0, 14), [6, 60, 116].map((y, i) => limb([0, y, 0], [0, y + 7, 0], 75 - i * 7.6, 74 - i * 7.6, IRON2, 0.8, 14)), slab([61, 34, 0], [26, 68, 66], '#5a372c'), slab([75, 30, 0], [2, 54, 48], '#ff9a4a', 1.9), slab([76, 22, 0], [2, 32, 36], '#ffd894', 2), [-2, -1, 0, 1, 2].map(i => slab([78, 30, i * 10], [2.4, 56, 2.4], IRON2, 0.8)), slab([74, 62, 0], [8, 7, 74], IRON2, 0.8)),
  cs_chisel: () => prop(limb([-7, 1.6, 0], [2, 1.6, 0], 1.5, 1.5, WOOD, 0, 6), limb([2, 1.6, 0], [11, 1.6, 0], 1.1, 1, '#c4c8cf', 1, 5)),
  cs_bier: () => prop(slab([0, 9, 0], [22, 5, 50], WOOD), [[-8, -20], [8, -20], [-8, 20], [8, 20]].map(p => limb([p[0], 0, p[1]], [p[0], 8, p[1]], 1.8, 1.8, WOOD, 0, 5)), ball([0, 14, 2], [8, 5.6, 19], '#d8d2c2'), ball([0, 15.6, -15], [5, 5, 5.4], '#e4dece'), slab([0, 13, 0], [17, 2, 44], '#c4bca8')),
  cs_sill: () => prop(slab([0, 2, 0], [8, 4, 8], IRON2))
});

/* ---------- Stages: one room, seen from the corner. (0, 0) is where its two tall walls meet. ---------- */
const STAGES = {
  wall: { b: 0, w: 30, h: 13, torch: [3, 9, 15, 21, 27] },
  rim: { b: 0, w: 26, h: 18, torch: [], pillars: [[3, 3], [10, 2], [17, 3]] },
  graves: { b: 0, w: 26, h: 18, torch: [5, 20] },
  hall: { b: 4, w: 24, h: 18, torch: [], pillars: [[4, 3], [4, 10], [18, 3], [18, 10]] },
  orchard: { b: 1, w: 28, h: 20, torch: [], pillars: [[3, 3], [8, 2], [13, 4], [19, 3], [24, 5], [5, 9], [11, 11], [17, 9], [22, 12], [8, 16], [15, 16]] },
  ledgers: { b: 2, w: 26, h: 18, torch: [3, 10, 17, 23] },
  kiln: { b: 3, w: 26, h: 18, torch: [3, 22] }
};
const stageCache = {};
function stageOf(k) {
  if (stageCache[k]) return stageCache[k]; const S = STAGES[k], x0 = 30, y0 = 30, keep = L;
  const r = { id: 0, x0, y0, x1: x0 + S.w - 1, y1: y0 + S.h - 1, w: S.w, h: S.h, px: (x0 + S.w / 2) * T, py: (y0 + S.h / 2) * T, cx: x0 + (S.w >> 1), cy: y0 + (S.h >> 1), type: 'start', state: 'clear', links: [], doors: [], shape: S.pillars ? 'pillars' : undefined };
  const lv = { floor: S.b + 1, biome: BIOMES[S.b], bi: S.b, spec: {}, name: '', gates: [], ally: null, tile: new Uint8Array(MW * MH), bar: new Uint8Array(MW * MH), seen: new Uint8Array(MW * MH), rooms: [r], halls: [], props: [], traps: [], torches: [], chunks: {}, locked: null, flow: new Int16Array(MW * MH), start: r, boss: null, ox: x0 * T, oy: y0 * T };
  for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) lv.tile[y * MW + x] = 1; for (const [x, y] of S.pillars || []) lv.tile[(y0 + y) * MW + x0 + x] = 0;
  L = lv; for (const x of S.torch) { const X = (x0 + x + 0.5) * T; lv.torches.push({ x: X, y: y0 * T - 14, lx: X, ly: y0 * T + 20, seed: x, poly: castLight(X, y0 * T + 20, 330, 72) }); } L = keep;
  return stageCache[k] = lv;
}

/* ---------- Helpers a shot uses while it is being drawn ---------- */
const Set3 = {
  keys: {}, fx: [], floor: [],
  /** Stand a figure somewhere. o.lie lays it on its back, o.h lifts or sinks it. */
  put(id, type, x, y, face = 0.785, o = {}) {
    const r = rigFor(this.keys[id] || (this.keys[id] = {}), type), hs = r.kind === 'human' ? r.def.dim.hip * r.def.scale : 0, lie = o.lie || 0; r.material(o.mat || Mat.std);
    r.place(L.ox + x, L.oy + y, o.h || 0, PIX() ? Math.round(face / (TAU / 32)) * (TAU / 32) : face); r.root.scale.setScalar(o.scale || 1);
    if (r.kind !== 'prop') r.pose({ walk: o.walk || 0, move: o.move || 0, wind: o.wind || 0, strike: o.strike || 0, t: (o.still ? 0 : Film.now) + x * 0.13, cast: o.cast || 0, hold: o.hold === undefined ? 0.4 : o.hold, both: o.both });
    r.tilt.rotation.z = 1.46 * lie + (o.lean || 0); r.tilt.position.set(hs * lie, 7 * r.def.scale * lie, 0); if (r.j.head && o.look) r.j.head.rotation.y += o.look; if (r.j.head && o.nod) r.j.head.rotation.z -= o.nod; return r;
  },
  /** Walk a figure along [time, x, y] points. It stands still before the first and after the last. */
  walk(id, type, t, pts, o = {}) {
    let i = 0, d = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) { d += hypot(pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); i++; }
    const a = pts[i], b = pts[i + 1], k = span(t, a[0], b[0]), l = hypot(b[1] - a[1], b[2] - a[2]), v = l / (b[0] - a[0]), on = t > a[0] && t < b[0] && l > 1; d += l * k;
    const f = l > 1 ? Math.atan2(b[2] - a[2], b[1] - a[1]) : o.face || 0; return this.put(id, type, lerp(a[1], b[1], k), lerp(a[2], b[2], k), !on && o.face !== undefined && t >= b[0] ? o.face : f, Object.assign({}, o, { walk: d * 0.105, move: on ? clamp(v / 80, 0.4, 1) : 0 }));
  },
  light(x, y, r, col, a) { light(L.ox + x, L.oy + y, r, col, a); },
  /** Add something to the air over the stage. fn(X, Y) gets a screen point for x, y and height h. */
  air(x, y, h, fn) { this.fx.push(() => fn(IX(L.ox + x, L.oy + y), IY(L.ox + x, L.oy + y, h))); },
  /** Flecks thrown from a point, worked out from the time alone so a film can be stepped or scrubbed. */
  spray(x, y, h, age, col, n = 10, sp = 60, life = 0.6, size = 2.4, up = 60) {
    if (age < 0 || age > life) return; this.air(x, y, h, (X, Y) => { g.fillStyle = col; for (let i = 0; i < n; i++) { const a = hash2(i, 7) * TAU, v = sp * (0.4 + hash2(i, 11)); g.globalAlpha = 1 - age / life; g.fillRect(X + Math.cos(a) * v * age, Y - up * (0.5 + hash2(i, 5)) * age + 190 * age * age + Math.sin(a) * v * 0.4 * age, size, size); } g.globalAlpha = 1; });
  },
  /** A slow cloud of dust. */
  puff(x, y, h, age, col = '#d8d2c2', life = 2.2, r = 26) { if (age < 0 || age > life) return; const k = age / life; this.air(x, y, h, (X, Y) => { for (let i = 0; i < 5; i++) { g.globalAlpha = (1 - k) * 0.26; g.fillStyle = col; g.beginPath(); g.arc(X + (hash2(i, 3) - 0.5) * r * 2 * (0.4 + k), Y - k * 26 * hash2(i, 9) + (hash2(i, 5) - 0.5) * r, r * (0.35 + k * 0.7), 0, TAU); g.fill(); } g.globalAlpha = 1; }); }
};

/* ---------- Music and weather for films ---------- */
const Score = {
  bus: null, live: [],
  open() { const ac = Snd.ac; if (!ac) return; this.bus = ac.createGain(); this.bus.gain.value = 1.7; this.bus.connect(Snd.mus); this.live = []; Snd.dronG.gain.setTargetAtTime(0.012, ac.currentTime, 0.4); },
  close() { const ac = Snd.ac; if (!ac || !this.bus) return; const b = this.bus; Snd.dronG.gain.setTargetAtTime(0.1, ac.currentTime, 0.8); b.gain.setTargetAtTime(0, ac.currentTime, 0.25); setTimeout(() => { for (const n of this.live) try { n.stop(); } catch (e) { /* already over */ } b.disconnect(); }, 1500); this.bus = null; },
  ok() { return this.bus && Snd.ac && Snd.ac.state === 'running'; },
  hz: n => 146.83 * Math.pow(2, n / 12),
  /** One held voice with a slow swell. */
  pad(n, dur, v = 0.05, type = 'triangle', cut = 900) {
    if (!this.ok()) return; const ac = Snd.ac, s = ac.currentTime, a = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(v, s + dur * 0.35); a.gain.linearRampToValueAtTime(v * 0.7, s + dur * 0.7); a.gain.linearRampToValueAtTime(0, s + dur * 1.15); f.connect(a); a.connect(this.bus);
    for (const c of [-5, 5]) { const o = ac.createOscillator(); o.type = type; o.frequency.value = this.hz(n); o.detune.value = c; o.connect(f); o.start(s); o.stop(s + dur * 1.2); this.live.push(o); }
  },
  bell(n, v = 0.09, dur = 3) { if (!this.ok()) return; v *= 2; const f = this.hz(n); Snd.tone(f, f * 0.999, dur, 'sine', v, 0, this.bus); Snd.tone(f * 2.76, f * 2.75, dur * 0.4, 'sine', v * 0.22, 0, this.bus); Snd.tone(f * 5.4, f * 5.38, dur * 0.15, 'sine', v * 0.1, 0, this.bus); },
  /** A bowed, singing line for the tune. */
  bow(n, dur, v = 0.05) { if (!this.ok()) return; this.pad(n, dur, v, 'sawtooth', 700); },
  /** Weather: filtered noise that lasts a while. */
  wind(dur, f, v, type = 'bandpass', q = 0.8, f2 = f) {
    if (!this.ok()) return; const ac = Snd.ac, s = ac.currentTime, n = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); n.buffer = Snd.nbuf; n.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, s); b.frequency.linearRampToValueAtTime(f2, s + dur * 0.5); b.frequency.linearRampToValueAtTime(f, s + dur);
    a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(v, s + Math.min(1.2, dur * 0.2)); a.gain.setValueAtTime(v, s + dur * 0.85); a.gain.linearRampToValueAtTime(0, s + dur + 0.8); n.connect(b); b.connect(a); a.connect(this.bus); n.start(s); n.stop(s + dur + 0.9); this.live.push(n);
  },
  rain(dur, v = 0.05) { this.wind(dur, 3800, v, 'bandpass', 0.4); this.wind(dur, 420, v * 0.8, 'lowpass', 0.5); },
  chisel(v = 1) { if (!this.ok()) return; const p = rand(0.95, 1.06); Snd.tone(2350 * p, 2280, 0.16, 'triangle', 0.13 * v, 0, this.bus); Snd.tone(4100 * p, 3900, 0.07, 'sine', 0.04 * v, 0, this.bus); Snd.noise(0.03, 5200, 2600, 0.1 * v, 'bandpass', 1.4, 0, this.bus); },
  scrape(v = 1) { if (this.ok()) Snd.noise(0.42, 2100, 3300, 0.26 * v, 'bandpass', 3, 0, this.bus); },
  thunder(v = 1) { if (!this.ok()) return; Snd.noise(2.8, 520, 45, 0.42 * v, 'lowpass', 0.8, 0.1, this.bus); Snd.tone(62, 26, 2.2, 'sine', 0.36 * v, 0.15, this.bus); Snd.noise(0.2, 3800, 500, 0.14 * v, 'bandpass', 0.7, 0.03, this.bus); },
  toll(v = 1) { if (!this.ok()) return; for (const [k, a, d] of [[0.5, 0.2, 5], [1, 0.16, 4], [1.19, 0.08, 3], [1.5, 0.05, 2.4], [2, 0.07, 2], [2.74, 0.03, 1.2]]) Snd.tone(110 * k, 109.6 * k, d, 'sine', a * v, 0, this.bus); },
  step(v = 0.6) { if (this.ok()) Snd.step2(Film.floor || 'stone', Film.foot = !Film.foot, v); }
};
/** The girl's tune: [beat, semitones above D]. It turns up in every film, in a different coat. */
const TUNE = [[0, 12], [1, 19], [2, 17], [3, 15], [4.5, 14], [6, 12], [7, 10], [8, 12]], TUNE_SPRING = [[0, 12], [1, 19], [2, 17], [3, 16], [4.5, 14], [6, 12], [7, 14], [8, 16]];
/** Play a tune from time t0 of a film. */
const tuneAt = (t0, beat, how, notes = TUNE, up = 0) => notes.map(([b, n]) => [t0 + b * beat, () => how(n + up)]);
/** Held chords, one after another. */
const chords = (t0, dur, list, v = 0.035) => list.map((c, i) => [t0 + i * dur, () => c.forEach((n, j) => Score.pad(n, dur, v * (j ? 1.25 : 0.8), j ? 'triangle' : 'sawtooth', j ? 1400 : 320))]);
const DM = [-24, -12, -5, 3], BB = [-28, -16, -4, 2], GM = [-19, -7, -2, 3], AM = [-29, -17, -5, 0], FM = [-21, -9, 0, 7], DOPEN = [-24, -12, -5, 2];
/** Repeat something at a steady pace. */
const every = (a, b, gap, fn) => { const o = []; for (let t = a; t < b; t += gap) o.push([t, fn]); return o; };

/** Paintings skip the scene's own dither, so they get a stronger one here: it breaks up bands in skies and glows. */
let grainP = null;
function grain(w, h) {
  if (!grainP) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { const q = Math.round(v * 1.15); x.fillStyle = `rgb(${q},${q},${q})`; x.fillRect(i % 4, i >> 2, 1, 1); }); grainP = g.createPattern(c, 'repeat'); }
  g.globalCompositeOperation = 'lighter'; g.fillStyle = grainP; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}

/** Everything a film needs from the menus: a way out. */
SCREENS.film = () => '<button class="quiet skip" data-act="skip" data-main>Skip</button>';
/** Presses in the first moment are left over from the menu before, so they do not count. */
ACT.skip = () => { if (Film.on && Film.now > 0.6) { Snd.play('ui'); Film.stop(); } };

/* ---------- The projector ---------- */
const Film = {
  on: null, now: 0, shot: 0, then: null, fired: 0, shots: null, ev: null, len: 0, floor: 'stone', foot: false,
  /** Lay a film's shots, captions and sounds out on one clock. */
  load(id) {
    const F = typeof FILMS[id] === 'function' ? FILMS[id]() : FILMS[id]; let t = 0; this.shots = []; this.ev = [...(F.score || [])]; this.lines = [];
    for (const s of F.shots) { this.shots.push(Object.assign({ at: t }, s)); for (const [a, fn] of s.ev || []) this.ev.push([t + a, fn]); for (const [a, b, words, who] of s.say || []) this.lines.push([t + a, t + b, words, who]); t += s.d; }
    this.ev.sort((a, b) => a[0] - b[0]); this.len = t; this.title = F.title; return this;
  },
  play(id, then) {
    this.load(id); this.on = id; this.then = then || null; this.now = 0; this.fired = 0; Set3.keys = {}; if (run) run.state = 'over'; UI.show('film'); Score.open();
    // bake the textures and slow layers now, behind black, so no cut stutters
    for (const s of this.shots) if (s.stage) biomeTex(STAGES[s.stage].b); else { g = PIX() ? fxG : mainG; g.save(); s.paint(0, 0); g.restore(); }
  },
  /** The film is over, or the player has seen enough. */
  stop() { const f = this.then; this.on = this.then = null; Score.close(); L = null; for (const k in sheets) delete sheets[k]; if (f) f(); else UI.hide(); },
  step(dt) { this.now += dt; while (this.fired < this.ev.length && this.ev[this.fired][0] <= this.now) this.ev[this.fired++][1](); if (this.now >= this.len) this.stop(); },
  draw() {
    const now = this.now, s = this.shots.findLast(q => q.at <= now) || this.shots[0], t = now - s.at, k = clamp(t / s.d, 0, 1), base = Cam.zoom, fit = Math.min(H / 600, W / 640); frameNo++; Set3.fx = []; Set3.floor = []; Cam.shake = 0; Cam.sx = Cam.sy = 0;
    if (s.stage) {
      L = stageOf(s.stage); const c = s.cam(t, k); Cam.x = L.ox + c[0]; Cam.y = L.oy + c[1]; Cam.zoom = fit * c[2]; const j = s.jolt ? s.jolt(t) : 0; if (j) { Cam.sx = (Math.round(Math.sin(now * 61)) * j); Cam.sy = Math.round(Math.cos(now * 47)) * j; }
      if (builtFor !== L) buildLevel(); beginLights(typeof s.amb === 'function' ? s.amb(t) : s.amb || '#2a2c34'); torchLights(now); s.act(t, k, Set3); syncProps();
    } else { L = L || stageOf('wall'); if (builtFor !== L) buildLevel(); beginLights('#000000'); }
    sweep(); clearOverlay();
    snapCam(() => {
      if (s.stage) { overlayT(); if (!s.dry) motes(now); g.globalCompositeOperation = 'lighter'; for (const q of L.torches) flame(q.fx, q.fy, q.fh, now + q.seed, 1); g.globalCompositeOperation = 'source-over'; for (const f of Set3.fx) f(); }
      const cw = PIX() ? LW : cv.width, ch = PIX() ? LH : cv.height; g = PIX() ? fxG : mainG;
      if (s.paint) { const q = Math.max(cw / 800, Math.min(ch, cw) / 600); g.setTransform(q, 0, 0, q, (cw - 800 * q) / 2, (ch - 600 * q) / 2); g.imageSmoothingEnabled = false; s.paint(t, k); g.setTransform(1, 0, 0, 1, 0, 0); if (PIX()) grain(cw, ch); }
      g.setTransform(1, 0, 0, 1, 0, 0); this.frame(s, t, now, cw, ch); beginGround(); for (const f of Set3.floor) f(); draw3D(now);
    });
    Cam.zoom = base;
  },
  /** Fades, the black bars and the words. Held upright, the picture is a square in the middle. */
  frame(s, t, now, w, h) {
    const m = Math.min(w, h) / 600, inn = s.inn === undefined ? 0.5 : s.inn, out = s.out === undefined ? 0.5 : s.out, dark = Math.max(inn ? 1 - t / inn : 0, out ? 1 - (s.d - t) / out : 0);
    if (dark > 0) { g.globalAlpha = clamp(dark, 0, 1); g.fillStyle = s.tint || '#050509'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    const tall = h > w, top = Math.round(tall ? (h - w) / 2 : 48 * m), bot = Math.round(tall ? (h - w) / 2 : 96 * m); g.fillStyle = '#050509'; g.fillRect(0, 0, w, top); g.fillRect(0, h - bot, w, bot);
    if (s.title) this.card(s.title, t, s.d, w, h, m);
    const l = this.lines.find(q => now >= q[0] && now < q[1]); if (!l) return; const p = Math.max(2, Math.round(3 * m)), a = Math.min(span(now, l[0], l[0] + 0.4), 1 - span(now, l[1] - 0.4, l[1])); g.font = `${8 * p}px Tidemark`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    let rows = wrap(l[2], w * 0.92); for (let q = 0.88; q > 0.4 && rows.length > 1; q -= 0.04) { const r = wrap(l[2], w * q); if (r.length > rows.length) break; rows = r; } const lh = 11 * p, y0 = tall ? h - bot + 18 * p : h - bot / 2 - (rows.length - 1) * lh / 2 + 3 * p; g.globalAlpha = Math.round(a * 4) / 4; g.fillStyle = l[3] || '#f6f2e8'; rows.forEach((q, i) => g.fillText(q, Math.round((w - g.measureText(q).width) / 2), Math.round(y0 + i * lh))); g.globalAlpha = 1;
  },
  card([small, big], t, d, w, h, m) {
    const a = Math.min(span(t, 0.7, 1.5), 1 - span(t, d - 0.9, d - 0.3)); if (a <= 0) return; g.globalAlpha = Math.round(a * 5) / 5; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; let p = Math.round((small ? 5 : 8) * m); g.font = `${8 * p}px Tidemark`; while (p > 2 && g.measureText(big).width > w * 0.9) g.font = `${8 * --p}px Tidemark`;
    const bw = g.measureText(big).width, x = Math.round((w - bw) / 2), y = Math.round(h * 0.47); g.fillStyle = '#050509'; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 2], [1, 1], [-1, 1]]) g.fillText(big, x + i * p, y + j * p); g.fillStyle = '#594e3e'; g.fillText(big, x, y + p); g.fillStyle = '#f0e8d8'; g.fillText(big, x, y);
    // the title is cut into the dark by a line that draws itself
    const lw = Math.round(bw * 0.5 * smooth(span(t, 0.9, 2.1))); g.fillStyle = '#ffb45a'; g.fillRect(Math.round(w / 2 - lw), y + 5 * p, lw * 2, Math.max(2, Math.round(2 * m))); if (small) { const q = Math.max(2, Math.round(2 * m)); g.font = `${8 * q}px Tidemark`; const sw = g.measureText(small).width; g.fillStyle = '#050509'; g.fillText(small, Math.round((w - sw) / 2) + q, y - 11 * p + q); g.fillStyle = '#dcd2b8'; g.fillText(small, Math.round((w - sw) / 2), y - 11 * p); } g.globalAlpha = 1;
  }
};
