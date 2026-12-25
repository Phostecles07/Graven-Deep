/* =====================================================================
   1c. SOUNDTRACK: which recording plays where, and how it is fetched
   The recordings are game/music/*.mp3. They are not part of the game file: a page on the web loads
   them from beside itself, and the Windows app from the repository, once, keeping them for later.
   Until one has arrived, or if none can, the synthesised score in 01 plays instead.
   Raise MUSIC_V when a recording changes, so kept copies are fetched again.
   ===================================================================== */
const MUSIC_V = 1, MUSIC_HOME = 'https://raw.githubusercontent.com/Phostecles07/Graven-Deep/main/game/music/';
/** How long each loop lasts, in seconds. A file starts at its loop and runs half a second past it, so any LOOP_AT inside that half second joins without a seam. */
const LOOP_AT = 0.1, TUNES = {
  title: ['01-title', 160 / 3], hub: ['02-sanctuary', 76], atlas: ['03-atlas', 72],
  ruins: ['04-outer-ruins', 64, 1], ledgers: ['05-ledgers-and-kilns', 58.18181405895692, 1], hall: ['06-unmarked-hall', 160 / 3, 1],
  keeper: ['07-the-keeper', 73.84614512471656], duel: ['08-chisel-duel', 69.56521541950113], ringer: ['09-hollow-bell-ringer', 75.78947845804989],
  hale: ['10-lord-hale', 102.4], corvane: ['11-lady-corvane', 600 / 7], isham: ['12-lord-isham', 90], merrow: ['13-lady-merrow', 80],
  page1: ['14-the-unwritten-1', 50], page2: ['15-the-unwritten-2', 49.65517006802721], page3: ['16-the-unwritten-3', 58.18181405895692], reading: ['17-the-reading', 49.65517006802721]
};
/** The third value above marks a place with a second recording, "-fight", that runs along unheard until something wakes. */
const STINGS = { wake: 's1-pack-wakes', hush: 's2-silence-falls', unhush: 's3-silence-breaks', toll1: 's4-toll-one', toll2: 's5-toll-two', toll3: 's6-toll-three', letter: 's7-letter-chipped', name: 's8-name-carved', fallen: 's9-fallen' };
/** Places pick up where they left off. Fights begin at the beginning. */
const ROAMING = ['title', 'hub', 'atlas', 'ruins', 'ledgers', 'hall'], BOSS_TUNES = ['keeper', 'ringer', 'hale', 'corvane', 'isham', 'merrow', 'page1', 'page2', 'page3'];
/** From this map tier down, every place sounds like the bottom. */
const DEEP_TIER = 11, STING_VOL = 0.65;

/* ---------- What should be heard ---------- */
/** The recording for a keeper that is up and fighting. */
const tuneOf = e => e.lord === 'unwritten' ? 'page' + (Math.min(2, e.phase || 0) + 1) : e.lord || (e.guard === 'ringer' ? 'ringer' : 'keeper');
/** The recording for the place itself. */
const tuneHere = () => run.mode === 'pit' || (run.map && run.map.t >= DEEP_TIER) || L.bi === 4 ? 'hall' : L.bi > 1 ? 'ledgers' : 'ruins';
/** The recording that belongs to this moment, or null for none. was: the one playing now. */
function tuneNow(was) {
  if (Film.on) return null; const wall = ['atlas', 'maps', 'atree'].includes(UI.open);
  if (!run) return wall ? 'atlas' : 'title';
  if (UI.open === 'ending' || (UI.open === 'story' && Object.values(ENDINGS).some(E => E.n === Card.t))) return 'reading';
  if (!L || !P || P.dead) return null; if (inHub()) return wall ? 'atlas' : 'hub'; if (L.duel) return 'duel';
  if (L.locked) { const e = run.boss; if (e && !e.dead) return tuneOf(e); if (L.locked.type === 'boss') return BOSS_TUNES.includes(was) ? was : 'keeper'; }
  else if (run.map && run.map.lord === 'unwritten' && Save.d.way && Save.d.way.done) return 'reading';
  const s = Music.stone; if (s && s.lv === L && !inFight() && dist(s.p, P) < 240) return 'hub';
  return tuneHere();
}
/** The one likely to be needed after that: this place's keeper, or the next part of the last fight. */
function tuneNext() {
  if (!run || !L || inHub()) return null; const e = foes.find(q => q.boss && !q.dead); if (!e) return null;
  return e.wait || !L.locked ? tuneOf(e) : e.lord === 'unwritten' && e.phase < 2 ? 'page' + (e.phase + 2) : null;
}

/* ---------- Fetching ---------- */
/** Recordings already downloaded, kept in the browser's database. Every call copes with there being none. */
const Shelf = {
  db: null,
  open() {
    return this.db || (this.db = new Promise(ok => {
      try { const q = indexedDB.open('graven-music', MUSIC_V); q.onupgradeneeded = () => { const d = q.result; if (d.objectStoreNames.contains('f')) d.deleteObjectStore('f'); d.createObjectStore('f'); }; q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (e) { ok(null); }
    }));
  },
  async ask(mode, fn) { const d = await this.open(); if (!d) return null; return new Promise(ok => { try { const t = d.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } }); },
  get(f) { return this.ask('readonly', s => s.get(f)); }, has(f) { return this.ask('readonly', s => s.count(f)); }, put(f, b) { return this.ask('readwrite', s => s.put(b, f)); }, drop(f) { return this.ask('readwrite', s => s.delete(f)); }
};
/** Opened from a disk, a page may not read the files beside it, so it asks the repository. */
const onDisk = !/^https?:$/.test(location.protocol);
async function recording(f) {
  if (onDisk) { const b = await Shelf.get(f); if (b) return b; }
  const r = await fetch((onDisk ? MUSIC_HOME : 'music/') + f + '.mp3' + (onDisk ? '?v=' + MUSIC_V : '')); if (!r.ok) throw new Error(`${f}: ${r.status}`); const b = await r.arrayBuffer(); if (onDisk) await Shelf.put(f, b); return b;
}

const Music = {
  bus: null, still: null, voice: null, stone: null, hushOn: false, ready: {}, left: {}, fight: false, wokeAt: -99, stings: [], filling: false,
  /** Called once, when sound becomes possible. */
  open(ac, out) {
    this.bus = ac.createGain(); this.still = ac.createGain(); this.still.connect(this.bus); this.bus.connect(out);
    this.near = ac.createGain(); this.near.connect(out); this.clear = ac.createGain(); this.clear.connect(out);   // near falls silent with everything else, clear never does
    for (const k in STINGS) this.load(k);
  },
  vol(o, mute) { if (!this.bus) return; this.bus.gain.value = o.music * 0.9; this.near.gain.value = mute ? 0 : o.sfx * 0.9 * STING_VOL; this.clear.gain.value = o.sfx * 0.9 * STING_VOL; },
  ramp(p, v, t) { const s = Snd.ac.currentTime; p.cancelScheduledValues(s); p.setValueAtTime(p.value, s); p.linearRampToValueAtTime(v, s + t); },

  /** Fetch and unpack a recording. Its entry is { at, bufs, bad }: bufs once it can be played, bad for a minute after it could not. */
  load(k) {
    const now = performance.now(), had = this.ready[k]; if (had && !(had.bad && now > had.bad)) { had.used = now; return had; }
    const q = this.ready[k] = { at: now, used: now, bufs: null, bad: 0 }, T = TUNES[k], l = T ? T[2] ? [T[0], T[0] + '-fight'] : [T[0]] : [STINGS[k]];
    const one = async f => { const b = await recording(f); try { return await Snd.ac.decodeAudioData(b.slice(0)); } catch (e) { Shelf.drop(f); throw e; } };
    Promise.all(l.map(one)).then(b => { q.bufs = b; }).catch(() => { q.bad = performance.now() + 60000; }); return q;
  },
  /** Unpacked music is large, so only the last few pieces stay in memory. */
  trim() { const l = Object.keys(this.ready).filter(k => TUNES[k] && this.ready[k].bufs && !(this.voice && this.voice.k === k)).sort((a, b) => this.ready[b].used - this.ready[a].used); for (const k of l.slice(Input.touch ? 1 : 3)) delete this.ready[k]; },

  start(k, bufs) {
    const ac = Snd.ac, d = TUNES[k][1], s = ac.currentTime + 0.03, from = ROAMING.includes(k) && this.left[k] || 0, was = this.voice; this.stop(was ? was.k.startsWith('page') ? 0.6 : 1.6 : 0);
    const v = this.voice = { k, s, from, d, g: ac.createGain(), over: null, src: [] }; v.g.connect(this.still); v.g.gain.setValueAtTime(from || was ? 0 : 1, s); if (from || was) v.g.gain.linearRampToValueAtTime(1, s + (ROAMING.includes(k) ? 1.6 : 0.25));
    bufs.forEach((b, i) => { const n = ac.createBufferSource(); n.buffer = b; n.loop = true; n.loopStart = LOOP_AT; n.loopEnd = LOOP_AT + d; if (i) { v.over = ac.createGain(); v.over.gain.value = 0; n.connect(v.over); v.over.connect(v.g); } else n.connect(v.g); n.start(s, from); v.src.push(n); });
    this.fight = false; this.trim();
  },
  stop(t) {
    const v = this.voice; if (!v) return; this.voice = null; const on = v.from + Math.max(0, Snd.ac.currentTime - v.s); this.left[v.k] = on < LOOP_AT ? on : LOOP_AT + (on - LOOP_AT) % v.d;
    this.ramp(v.g.gain, 0, t); for (const n of v.src) n.stop(Snd.ac.currentTime + t + 0.05); v.src[0].onended = () => v.g.disconnect();
  },
  /** Is the soundtrack in charge? If not, the synthesised score plays. A slow download gets a few seconds of quiet first. */
  live(k) { const q = k && this.ready[k]; return !!this.voice || !!(q && !q.bad && performance.now() - q.at < 4000); },

  /** Once a frame. Returns true while the synthesised score should keep quiet. */
  tick() {
    const ac = Snd.ac; if (!ac || ac.state !== 'running') return false; const v = this.voice, k = tuneNow(v && v.k);
    if (!k) this.stop(1.5); else if (!v || v.k !== k) { const q = this.load(k); if (q.bufs) this.start(k, q.bufs); else if (q.bad) this.stop(1.5); } else this.ready[k].used = performance.now();
    if (this.voice && this.voice.k === k) { const n = tuneNext(); if (n) this.load(n); this.fill(); }
    const w = this.voice && this.voice.over, f = !!w && !!run && !!L && !!P && !P.dead && inFight(); if (w && f !== this.fight) { this.fight = f; this.ramp(w.gain, f ? 1 : 0, f ? 0.6 : 2.5); }
    this.silence(!!run && !!L && !!P && hushed()); this.stings = this.stings.filter(s => { if (s.done || !s.own) return false; if (!s.own.dead && !(s.own.stagger > 0) && L) return true; this.ramp(s.g.gain, 0, 0.3); s.n.stop(ac.currentTime + 0.35); return false; });
    const on = !!k && this.live(k), rest = on ? 0 : 0.1; if (!Score.bus && this.drone !== rest) { this.drone = rest; Snd.dronG.gain.setTargetAtTime(rest, ac.currentTime, 0.8); } if (Score.bus) this.drone = -1;
    return on;
  },
  /** A Silence Zone: the music goes on, unheard, and comes back all at once. */
  silence(on) {
    if (on === this.hushOn) return; this.hushOn = on; if (on) this.inL = L; const here = L && L === this.inL && P && !P.dead;
    if (on) { this.ramp(this.still.gain, 0, 1.1); this.sting('hush', { bus: this.clear }); } else { this.ramp(this.still.gain, 1, 0.03); if (here) this.sting('unhush', { bus: this.clear }); }
  },
  /** Play a short recording. Returns false when it cannot be heard yet, so the caller can fall back on an old sound. own: the foe it stops with. */
  sting(k, o = {}) {
    const ac = Snd.ac; if (!ac || ac.state !== 'running') return false; const q = this.load(k); if (!q.bufs) return false;
    const n = ac.createBufferSource(), g = ac.createGain(), s = { n, g, own: o.own, done: false }; n.buffer = q.bufs[0]; n.connect(g); g.connect(o.bus || this.near); n.start(ac.currentTime + (o.wait || 0)); n.onended = () => { s.done = true; g.disconnect(); }; if (o.own) this.stings.push(s); return true;
  },
  /** A pack has woken. Only the first of a fight is announced; the rest make the small sound they always did. */
  wake() { const t = Snd.ac ? Snd.ac.currentTime : 0; if (inFight() || t - this.wokeAt < 6 || !this.sting('wake')) return Snd.play('rouse', 0.4); this.wokeAt = t; },
  /** The hero has rested at a namestone, and hears the Sanctuary while staying beside it. */
  rest(p) { this.stone = { p, lv: L }; },
  /** The Windows app collects every recording once, one at a time, so later evenings need no connection. */
  async fill() {
    if (this.filling || !onDisk || !window.isDesktop) return; this.filling = true;
    for (const T of Object.values(TUNES)) for (const f of T[2] ? [T[0], T[0] + '-fight'] : [T[0]]) { try { if (!await Shelf.has(f)) await recording(f); } catch (e) { return; } await new Promise(r => setTimeout(r, 500)); }
  }
};
