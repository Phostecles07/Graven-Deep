'use strict';
/* =====================================================================
   1. CORE: maths helpers, save data, input, audio
   ===================================================================== */
const TAU = Math.PI * 2;
const T = 48;                      // tile size in world units
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const hypot = (x, y) => Math.sqrt(x * x + y * y);
const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const ease = t => 1 - (1 - t) * (1 - t) * (1 - t);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = randi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Cheap deterministic hash for baked tile textures. */
const hash2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Distance from point to the segment (x1,y1)-(x2,y2). */
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy;
  const t = l ? clamp(((px - x1) * dx + (py - y1) * dy) / l, 0, 1) : 0;
  return hypot(px - x1 - dx * t, py - y1 - dy * t);
}

/* ---------- Save files: each one holds a whole game of its own ---------- */
const SAVE_KEY = 'gravenDeep.v1', FILES = 5;
/** The first file keeps the key from when there was only one save. */
const fileKey = i => i ? `${SAVE_KEY}.${i + 1}` : SAVE_KEY;
const newGame = opt => ({
  ver: 3, era: 0, shards: 0, up: {}, cls: 'chrono', maps: [], atlas: {}, wall: {}, atree: [], way: null, mapsOpen: 0, runs: 0, wins: 0, kills: 0, bestFloor: 0,
  sk: {}, ch: {}, bag: {}, mat: {}, stash: [], golds: [], sway: null, luck: {}, ultras: {}, scraps: {}, fragm: {}, wax: {}, felled: [], vowed: 0, key: null, pot: null, last: { n: 0, u: 0 }, tor: { at: 0, top: 0, done: 0 }, vowed3: 0, tonics: {}, sip: null, task: null, pour: {}, fate: 1 + Math.floor(Math.random() * 1e9),
  opt: Object.assign({ sfx: 0.8, music: 0.5, shake: 1, numbers: true, crisp: false, wide: false }, opt)
});
const Save = {
  /** d: the game being played. i: its file. live: false until a file is open. files: every stored file, or null. */
  d: newGame(), i: 0, live: false, files: Array(FILES).fill(null), healed: new Set(), full: false,
  /** Skill experience only ever grows, so more of it means the save that is further along. */
  score(d) { let s = 0; for (const k in d.sk || {}) s += +d.sk[k] || 0; return s; },
  /** A stored file somebody has played, as opposed to an erased one or untouched defaults. */
  used(d) { return !!d && !d.gone && !!(d.made || d.runs > 0 || d.shards > 0 || this.score(d) > 0 || Object.values(d.ch || {}).some(h => h && h.lvl > 1)); },
  file(i) { return this.live && i === this.i ? this.d : this.files[i]; },
  any() { return this.files.some((f, i) => this.used(this.file(i))); },
  /** Whether copy a of a file replaces copy b. Starting over or erasing raises the era, so older progress never comes back. */
  beats(a, b) {
    if (!a || !b) return !!a; const e = (a.era || 0) - (b.era || 0); if (e) return e > 0; if (!a.gone !== !b.gone) return !a.gone;
    const s = this.score(a) - this.score(b); return s ? s > 0 : (a.at || 0) >= (b.at || 0);
  },
  /** Fill the current game from a stored one, tolerating old or partial ones. */
  take(s) {
    const d = this.d = Object.assign(newGame(), s, { opt: Object.assign({}, this.d.opt, s.opt) });
    for (const k of ['sk', 'ch', 'bag', 'mat', 'tonics', 'up', 'atlas', 'luck', 'ultras', 'pour', 'scraps', 'fragm', 'wax']) if (!d[k] || typeof d[k] !== 'object') d[k] = {}; for (const k of ['stash', 'maps', 'felled']) if (!Array.isArray(d[k])) d[k] = []; if (!Array.isArray(d.sway)) d.sway = null; if (!Array.isArray(d.key)) d.key = null; if (!d.last || typeof d.last !== 'object') d.last = { n: 0, u: 0 }; mendTorment(d);
    if (!Array.isArray(s.golds)) { d.golds = d.stash.filter(it => it.rar === 3).slice(0, GOLD_MAX); d.stash = d.stash.filter(it => !d.golds.includes(it)); } // before the stash had tabs
    this.last = this.body(); mendGear(); if (!(s.ver >= 2)) this.upgrade(s); else if (!(s.ver >= 3)) { d.ver = 3; if (d.way) Object.assign(d.way, { left: 3, st: blank(), done: 0 }); }
    if (!s.wall || typeof s.wall !== 'object') creditWall(); if (!Array.isArray(s.felled)) d.vowed = s.mapsOpen && carvedCount() >= 50 ? 1 : 0; if (!s.last) d.vowed3 = s.mapsOpen && carvedCount() >= 80 ? 1 : 0; mendMarks(); mendFacets(); mendNames(); rubStones(); placeMaps();
  },
  /** Saves from before the campaign: anyone who had already played gets maps at once, up to the Torment they had reached. */
  upgrade(s) { const d = this.d; d.ver = 3; d.way = null; if (s.runs > 0) { d.mapsOpen = 1; const top = Math.min(16, 1 + 2 * (s.tierMax || 0)); for (const t of [top, top, top, Math.max(1, top - 1), 1]) d.maps.push(makeMap(t, 0)); } delete d.tier; delete d.tierMax; this.write(); },
  load() {
    let cur = 0; try { cur = +localStorage.getItem(SAVE_KEY + '.file') || 0; } catch (e) { /* blocked storage: play with defaults */ }
    for (let i = 0; i < FILES; i++) { const s = this.stored(i); if (!s) continue; if (i === cur && s.opt) Object.assign(this.d.opt, s.opt); if (s.gone || this.used(s)) this.files[i] = s; }
    this.resume(cur);
  },
  /**
   * Read a file from the device. Every save is written twice, first to a second copy and then over the real one, so if the
   * power went in the middle of one of them the other is still whole. If neither can be read, what is there is kept as .bad.
   */
  stored(i) {
    const read = k => { try { const t = localStorage.getItem(k), s = t && JSON.parse(t); return s && typeof s === 'object' ? s : t ? 'bad' : null; } catch (e) { return 'bad'; } };
    const a = read(fileKey(i)), b = read(fileKey(i) + '.new'), ok = q => q && q !== 'bad'; if (!ok(b)) { if (a === 'bad') try { localStorage.setItem(fileKey(i) + '.bad', localStorage.getItem(fileKey(i))); } catch (e) { /* no room to keep it */ } return ok(a) ? a : null; } if (!ok(a)) { if (a === 'bad') this.healed.add(i); return b; }
    return (b.era || 0) === (a.era || 0) && (b.at || 0) > (a.at || 0) ? b : a;
  },
  /** Open the given file, or else the one played last. */
  resume(i = this.i) { if (!this.used(this.files[i])) { i = -1; this.files.forEach((f, n) => { if (this.used(f) && (i < 0 || (f.at || 0) > (this.files[i].at || 0))) i = n; }); } if (i >= 0) this.open(i, true); },
  /** Put the current game away and pick up another. Sound and picture settings carry over, unless the file's own are asked for. */
  open(i, own) {
    if (this.live) { this.write(); this.files[this.i] = this.d; } const s = this.files[i], opt = this.d.opt; this.i = i; this.live = true; this.take(own ? s : Object.assign({}, s, { opt }));
    try { localStorage.setItem(SAVE_KEY + '.file', i); } catch (e) { /* private mode */ }
  },
  /** Begin a file from nothing. What was in it is gone. */
  start(i) {
    if (this.live) this.write(); const old = this.file(i), off = this.d.tut && this.d.tut.off, d = Object.assign(newGame(this.d.opt), { era: ((old && old.era) || 0) + (this.used(old) ? 1 : 0), made: 1 }); if (off) d.tut = { off };
    if (this.live && this.i !== i) this.files[this.i] = this.d; this.live = false; this.files[i] = d; this.open(i); this.last = ''; this.write();
  },
  /** Empty a file. A small marker stays behind so other devices empty theirs too. */
  erase(i) {
    const old = this.file(i); this.files[i] = { gone: 1, era: ((old && old.era) || 0) + 1, at: Date.now(), opt: this.d.opt }; if (this.live && i === this.i) this.close(); this.keep(i); Cloud.dirty.add(i);
  },
  close() { this.live = false; this.d = newGame(this.d.opt); },
  /** Accept a copy of a file from another device or window. */
  adopt(i, s) { const on = this.live && i === this.i; if (on) this.live = false; this.files[i] = s; if (on) { if (this.used(s)) this.open(i, true); else this.close(); } this.keep(i); },
  body() { return JSON.stringify(this.d, (k, v) => k === 'at' ? undefined : v); },
  /** Store a file on the device, the second copy first. With no room for two, one has to do. */
  keep(i = this.i) {
    const s = JSON.stringify(this.file(i)), k = fileKey(i); try { localStorage.setItem(k + '.new', s); } catch (e) { try { localStorage.removeItem(k + '.new'); } catch (x) { /* private mode */ } }
    try { localStorage.setItem(k, s); this.full = false; } catch (e) { this.full = true; } return !this.full;
  },
  write() {
    if (!this.live || Cloud.outdated()) return; const b = this.body(); if (b === this.last) return; this.last = b; this.d.at = Date.now(); this.keep(); Cloud.dirty.add(this.i);
  },
  up(id) { return this.d.up[id] || 0; }
};
/* ---------- Input (keyboard, mouse, gamepad) with a short press buffer ---------- */
const Input = {
  down: {}, buf: {}, mx: 0, my: 0, pad: null, padAim: null, touch: false, stick: null, tAim: null, usingPad: false, keys: false, padPrev: [],
  press(code) { this.down[code] = true; this.buf[code] = 0.16; },
  release(code) { this.down[code] = false; if (code === 'KeyF') grabEnd(); },
  /** True once per press; presses stay valid for 160 ms so inputs never get eaten. */
  take(code) { if (this.buf[code] > 0) { this.buf[code] = 0; return true; } return false; },
  tick(dt) { if (this.tAim && (this.tAim.t -= dt) <= 0) this.tAim = null; for (const k in this.buf) if (this.buf[k] > 0) this.buf[k] -= dt; },
  clear() { Grab = null; this.down = {}; this.buf = {}; this.tAim = null; },
  /** Pad buttons stand for the same actions as the keys: see Binds. */
  pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let p = null; for (const q of pads) if (q && q.connected) { p = q; break; }
    this.pad = p; this.padAim = null;
    if (!p) return;
    p.buttons.forEach((b, i) => {
      const was = this.padPrev[i], now = b.pressed || b.value > 0.4;
      if (now !== !!was) {
        if (now) { Touch.set(false); this.usingPad = true; }
        const a = Binds.pad(i);
        if (now && bindWaits()) { if (i === 9 || Binds.wait.way !== 'p') bindStop(); else if (i < 16) bindTo(i); }
        else if (now && UI.open) { if (!menuPad(i)) onKeyAction(i === 9 ? 'Escape' : 'Tab'); }
        else if (a) { if (!now) this.release(a); else if (!onKeyAction(a)) this.press(a); }
      }
      this.padPrev[i] = now;
    });
    if (UI.open && !bindWaits()) menuStick(p); const rx = p.axes[2] || 0, ry = p.axes[3] || 0;
    if (hypot(rx, ry) > 0.3) { this.padAim = screenAng(rx, ry); this.usingPad = true; }
    if (hypot(p.axes[0] || 0, p.axes[1] || 0) > 0.3) this.usingPad = true;
  },
  move() {
    let x = 0, y = 0; const d = this.down;
    if (d.KeyA || d.ArrowLeft) x--; if (d.KeyD || d.ArrowRight) x++;
    if (d.KeyW || d.ArrowUp) y--; if (d.KeyS || d.ArrowDown) y++;
    if (this.pad) {
      const ax = this.pad.axes[0] || 0, ay = this.pad.axes[1] || 0;
      if (hypot(ax, ay) > 0.22) { x = ax; y = ay; }
    }
    if (this.stick) { x = this.stick.x; y = this.stick.y; }
    const l = Math.max(1, hypot(x, y)); x /= l; y /= l;
    return { x: (x + y) * Math.SQRT1_2, y: (y - x) * Math.SQRT1_2 }; // screen directions to floor directions
  }
};

/* ---------- Audio: sounds are synthesised here, recorded music is in 01c ---------- */
const Snd = {
  ac: null, last: {}, next: 0, step: 0, mood: 0,
  init() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; comp.connect(ac.destination);
    this.sfx = ac.createGain(); this.sfx.connect(comp);
    this.mus = ac.createGain(); this.mus.connect(comp);
    // Reverb impulse: decaying noise
    const len = ac.sampleRate * 2.2, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); for (let i = 0; i < len; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rev = ac.createConvolver(); rev.buffer = ir;
    this.wet = ac.createGain(); this.wet.gain.value = 0.22; this.wet.connect(rev);
    rev.connect(comp); this.sfx.connect(this.wet);
    this.musWet = ac.createGain(); this.musWet.gain.value = 0.5; this.mus.connect(this.musWet); this.musWet.connect(rev);
    const nl = ac.sampleRate, nb = this.nbuf = ac.createBuffer(1, nl, ac.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
    // Ambient drone: detuned saws through a slowly breathing low-pass
    const f = this.dronF = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; f.Q.value = 3;
    const dg = this.dronG = ac.createGain(); dg.gain.value = 0.10; f.connect(dg); dg.connect(this.mus);
    this.dron = [36.7, 36.95, 55.1, 73.2].map((hz, i) => {
      const o = ac.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'triangle'; o.frequency.value = hz; o.connect(f); o.start(); return o;
    });
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.06; lg.gain.value = 80; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    Music.open(ac, comp); this.vol();
  },
  mute: false,
  vol() { if (!this.ac) return; const o = Save.d.opt, k = this.mute ? 0 : 0.9; this.sfx.gain.value = o.sfx * k; this.mus.gain.value = o.music * k; Music.vol(o, this.mute); },
  /** In a Silence Zone nothing is heard. The echo of what came before dies away by itself. */
  quiet(on) { if (this.mute === !!on) return; this.mute = !!on; this.vol(); },
  tone(f, f2, t, type = 'sine', g = 0.2, delay = 0, bus) {
    const ac = this.ac, s = ac.currentTime + delay, o = ac.createOscillator(), a = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(20, f), s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + t);
    a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + 0.006); a.gain.exponentialRampToValueAtTime(0.0004, s + t);
    o.connect(a); a.connect(bus || this.sfx); o.start(s); o.stop(s + t + 0.03);
  },
  noise(t, f, f2, g = 0.2, type = 'lowpass', q = 1, delay = 0, bus) {
    const ac = this.ac, s = ac.currentTime + delay, n = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain();
    n.buffer = this.nbuf; n.loop = true; b.type = type; b.Q.value = q;
    b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), s + t);
    a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(0.0004, s + t);
    n.connect(b); b.connect(a); a.connect(bus || this.sfx); n.start(s, Math.random() * 0.9); n.stop(s + t + 0.03);
  },
  play(name, gap = 0.035) {
    if (!this.ac || this.ac.state !== 'running') return;
    const now = this.ac.currentTime; if (now - (this.last[name] || -1) < gap) return;
    this.last[name] = now; const f = SOUNDS[name]; if (f) f(this, rand(0.92, 1.08));
  },
  /** A footstep. Heavier heroes land lower and louder; left and right differ a little. */
  step2(floor, left, weight) {
    if (!this.ac || this.ac.state !== 'running') return; const p = (left ? 0.93 : 1.07) * rand(0.94, 1.06) / Math.sqrt(weight), v = 0.55 * Math.sqrt(weight) * rand(0.8, 1.1), thud = (f, g, t) => this.tone(f * p, f * p * 0.5, t, 'sine', g * v);
    if (floor === 'stone') { thud(135, 0.2, 0.09); this.noise(0.05, 2300 * p, 700, 0.17 * v, 'bandpass', 1.1); this.noise(0.09, 5200 * p, 2600, 0.035 * v, 'bandpass', 1.5, 0.02); }
    else if (floor === 'earth') { thud(95, 0.22, 0.11); this.noise(0.1, 900 * p, 260, 0.2 * v, 'lowpass', 0.8); this.noise(0.07, 3400 * p, 1900, 0.05 * v, 'bandpass', 2, 0.03); }
    else if (floor === 'wood') { thud(165, 0.28, 0.12); this.tone(330 * p, 250 * p, 0.07, 'triangle', 0.09 * v); this.noise(0.04, 1500 * p, 500, 0.12 * v); }
    else if (floor === 'grit') { thud(115, 0.17, 0.08); this.noise(0.12, 3100 * p, 1300, 0.13 * v, 'bandpass', 0.8); this.noise(0.05, 1700 * p, 800, 0.1 * v, 'bandpass', 1, 0.045); }
    else if (floor === 'wet') { this.noise(0.17, 650 * p, 1900, 0.2 * v, 'bandpass', 1.4); this.tone(300 * p, 620 * p, 0.08, 'sine', 0.05 * v, 0.03); thud(90, 0.14, 0.1); }
    else { thud(120, 0.2, 0.1); this.tone(900 * p, 700 * p, 0.05, 'triangle', 0.05 * v); this.noise(0.04, 3600 * p, 1500, 0.14 * v, 'bandpass', 1.6); this.noise(0.05, 3000 * p, 1300, 0.04 * v, 'bandpass', 1.6, 0.13); }
  },
  /** Generative score, for when the recordings cannot be had: sparse bells while exploring, drums and bass in a fight. */
  music(mood) {
    if (!this.ac || this.ac.state !== 'running') return;
    const now = this.ac.currentTime; this.mood = mood;
    if (this.next < now - 0.5) this.next = now + 0.05;
    while (this.next < now + 0.12) {
      const s = this.step++, d = this.next - now, m = this.mus;
      const root = [36.7, 36.7, 43.65, 34.65][(s >> 5) % 4], sc = [1, 1.189, 1.335, 1.498, 1.782, 2];
      if (mood === 0) {
        if (s % 16 === 0 && chance(0.75)) { const f = root * 8 * pick(sc); this.tone(f, f * 0.998, 2.8, 'sine', 0.07, d, m); this.tone(f * 2.76, f * 2.7, 1.2, 'sine', 0.018, d, m); }
        if (s % 32 === 20 && chance(0.4)) this.noise(2, 300, 90, 0.05, 'bandpass', 4, d, m);
      } else {
        if (s % 8 === 0 || (mood > 1 && s % 8 === 5)) { this.tone(95, 34, 0.32, 'sine', 0.42, d, m); this.noise(0.05, 900, 200, 0.10, 'lowpass', 1, d, m); }
        if (s % 8 === 4) this.noise(0.17, 1500, 420, 0.13, 'bandpass', 1.4, d, m);
        if (s % 2 === 0) { const f = root * 2 * (s % 16 > 11 ? pick(sc) : 1); this.tone(f, f, 0.19, 'sawtooth', 0.045, d, m); }
        if (mood > 1 && s % 16 === 0) { const f = root * 4; [1, 1.189, 1.498].forEach(k => this.tone(f * k, f * k * 0.99, 1.5, 'triangle', 0.045, d, m)); }
        if (s % 4 === 2) this.noise(0.04, 7000, 5000, 0.03, 'highpass', 1, d, m);
      }
      this.next += mood > 1 ? 0.115 : mood ? 0.135 : 0.19;
    }
  }
};
const SOUNDS = {
  hit: (s, p) => { s.noise(0.08, 2200 * p, 400, 0.2); s.tone(190 * p, 70, 0.09, 'square', 0.07); },
  crit: (s, p) => { s.noise(0.14, 4500 * p, 500, 0.26); s.tone(520 * p, 110, 0.16, 'square', 0.1); s.tone(1500 * p, 900, 0.12, 'triangle', 0.09); },
  kill: (s, p) => { s.noise(0.22, 1300 * p, 110, 0.28); s.tone(130 * p, 38, 0.24, 'sine', 0.3); },
  bolt: (s, p) => { s.tone(980 * p, 420, 0.11, 'triangle', 0.11); s.tone(1960 * p, 1200, 0.05, 'sine', 0.05); },
  echo: (s, p) => { s.tone(620 * p, 300, 0.14, 'sine', 0.05); },
  lance: (s, p) => { s.tone(220 * p, 1500, 0.09, 'sawtooth', 0.08); s.tone(1500, 160, 0.35, 'triangle', 0.16, 0.07); s.noise(0.3, 5000, 600, 0.16, 'bandpass', 2, 0.06); },
  stasis: s => { s.tone(240, 80, 0.7, 'triangle', 0.2); s.tone(1200, 300, 0.6, 'sine', 0.08); },
  rewind: s => { s.tone(140, 1300, 0.32, 'sawtooth', 0.09); s.tone(280, 2200, 0.32, 'sine', 0.13); s.noise(0.3, 300, 6000, 0.12, 'bandpass', 3); },
  overdrive: s => { [220, 330, 440, 660].forEach((f, i) => s.tone(f, f * 1.5, 0.6, 'triangle', 0.13, i * 0.05)); s.noise(0.6, 200, 7000, 0.12, 'bandpass', 2); },
  backlash: s => { s.tone(500, 45, 0.6, 'sawtooth', 0.2); s.noise(0.5, 3000, 100, 0.25); },
  swing: (s, p) => { s.noise(0.15, 500 * p, 2200, 0.2, 'bandpass', 2); s.tone(1500 * p, 1100, 0.05, 'triangle', 0.04, 0.03); },
  slam: (s, p) => { s.tone(120 * p, 28, 0.42, 'sine', 0.5); s.noise(0.32, 900, 70, 0.36); },
  chain: (s, p) => { for (let i = 0; i < 4; i++) s.tone(1700 * p + i * 150, 900, 0.045, 'square', 0.035, i * 0.03); s.noise(0.18, 800, 3000, 0.12, 'bandpass', 3); },
  clank: (s, p) => { s.tone(820 * p, 510, 0.2, 'square', 0.08); s.tone(1430 * p, 1220, 0.24, 'triangle', 0.09); },
  well: s => { s.tone(75, 34, 1.1, 'sine', 0.42); s.tone(300, 45, 0.9, 'triangle', 0.13); },
  glass: (s, p) => { for (let i = 0; i < 4; i++) s.tone(rand(2200, 5200) * p, 1800, 0.07, 'triangle', 0.045, i * 0.014); s.noise(0.1, 6500, 2500, 0.13, 'highpass'); },
  toss: (s, p) => s.noise(0.09, 700 * p, 1700, 0.08, 'bandpass', 2),
  boom: (s, p) => { s.tone(150 * p, 24, 0.6, 'sine', 0.55); s.noise(0.55, 2600, 70, 0.45); },
  shatter: (s, p) => { s.noise(0.3, 8000, 1500, 0.2, 'highpass'); for (let i = 0; i < 6; i++) s.tone(rand(1500, 4200) * p, 900, 0.16, 'triangle', 0.055, i * 0.018); },
  steam: s => s.noise(0.8, 5500, 1100, 0.18, 'bandpass', 0.8),
  raise: s => { s.tone(70, 210, 0.45, 'sawtooth', 0.1); s.noise(0.4, 200, 950, 0.18, 'bandpass', 3); },
  dash: (s, p) => { s.noise(0.17, 600 * p, 3400, 0.2, 'bandpass', 1.4); },
  hurt: s => { s.tone(230, 65, 0.24, 'sawtooth', 0.2); s.noise(0.15, 1300, 200, 0.26); },
  ward: s => { s.tone(900, 1400, 0.2, 'triangle', 0.14); },
  rouse: (s, p) => { s.tone(150 * p, 95, 0.28, 'sawtooth', 0.06); s.noise(0.22, 700, 260, 0.08, 'bandpass', 2); },
  warn: s => s.tone(330, 300, 0.12, 'square', 0.035),
  eshot: (s, p) => s.tone(400 * p, 170, 0.13, 'square', 0.045),
  spike: s => { s.noise(0.09, 5000, 2000, 0.12, 'highpass'); s.tone(1200, 700, 0.07, 'square', 0.03); },
  crate: (s, p) => { s.noise(0.16, 1700 * p, 250, 0.22); s.tone(270 * p, 110, 0.08, 'square', 0.06); },
  shard: (s, p) => { s.tone(1320 * p, 1980, 0.09, 'sine', 0.07); },
  heal: s => { s.tone(520, 780, 0.2, 'sine', 0.13); s.tone(780, 1040, 0.25, 'sine', 0.1, 0.08); },
  drop: s => { s.tone(660, 660, 0.24, 'triangle', 0.1); s.tone(990, 990, 0.35, 'triangle', 0.08, 0.08); },
  level: s => [523, 659, 784, 1047].forEach((f, i) => { s.tone(f, f, 0.32, 'triangle', 0.12, i * 0.09); s.tone(f / 2, f / 2, 0.32, 'square', 0.03, i * 0.09); }),
  mythic: s => [523, 659, 784, 1047, 1319].forEach((f, i) => { s.tone(f, f, 0.8, 'triangle', 0.13, i * 0.08); s.tone(f * 2, f * 2, 0.5, 'sine', 0.05, i * 0.08); }),
  equip: s => { s.tone(420, 640, 0.09, 'square', 0.06); s.noise(0.07, 3500, 1500, 0.12, 'highpass', 1, 0.04); },
  seal: s => { s.tone(95, 42, 0.7, 'sawtooth', 0.2); s.noise(0.5, 500, 90, 0.26); },
  clear: s => [392, 494, 587].forEach((f, i) => s.tone(f, f, 0.6, 'triangle', 0.09, i * 0.09)),
  roar: s => { s.tone(125, 48, 1.1, 'sawtooth', 0.32); s.tone(92, 34, 1.2, 'square', 0.16); s.noise(1.1, 900, 140, 0.32, 'bandpass', 1.5); },
  laser: s => { s.tone(95, 85, 0.45, 'sawtooth', 0.1); s.tone(960, 900, 0.35, 'sawtooth', 0.03); },
  ui: s => s.tone(560, 700, 0.05, 'triangle', 0.09),
  buy: s => { s.tone(440, 440, 0.1, 'triangle', 0.13); s.tone(660, 660, 0.28, 'triangle', 0.13, 0.08); },
  deny: s => s.tone(170, 130, 0.14, 'square', 0.07),
  die: s => { s.tone(300, 28, 2, 'sawtooth', 0.24); s.noise(1.6, 1200, 50, 0.3); },
  zap: (s, p) => { s.noise(0.13, 7000 * p, 1500, 0.15, 'highpass'); s.tone(1800 * p, 200, 0.1, 'sawtooth', 0.06); }
};
