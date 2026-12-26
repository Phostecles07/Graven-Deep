// Bodies and walls, saves that survive a crash, items this version does not know, and time that is the same on every screen.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), cut = (f, a, b) => { const s = src(f), i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return s.slice(i, j); };

const B = vm.runInNewContext(`const T = 48, MW = 20, MH = 12, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hypot = Math.hypot, dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
  const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return hypot(px - ax - dx * t, py - ay - dy * t); };
  const P = { x: 0, y: 0, st: { r: 14 } }, L = { tile: new Uint8Array(MW * MH), bar: [], start: { cx: 3, cy: 3 } };
  for (let y = 1; y < 11; y++) for (let x = 1; x < 9; x++) L.tile[y * MW + x] = 1; L.tile[5 * MW + 15] = 1;   // a hall, and a pocket nobody can reach
  const solidT = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || !L.tile[y * MW + x] || !!L.bar[y * MW + x], solidAt = (x, y) => solidT(Math.floor(x / T), Math.floor(y / T));
  ${src('04l_bodies.js')}
  ;({ wedged, nearestFloor, passed, T })`, { console });
test('a pocket nobody can walk to counts as wall, and the way out is the nearest floor', () => {
  assert.ok(!B.wedged(200, 200)); assert.ok(B.wedged(15.5 * 48, 5.5 * 48)); assert.ok(B.wedged(-50, 100)); assert.ok(B.wedged(NaN, 100));
  for (const [x, y] of [[-900, 200], [600, 300], [15.5 * 48, 5.5 * 48], [200, 9999]]) { const p = B.nearestFloor(x, y); assert.ok(!B.wedged(p.x, p.y), x + ',' + y); }
});
test('nothing is too fast to hit', () => { for (const v of [10, 100, 900]) assert.ok(B.passed({ ox: 50 - v, oy: 0, x: 50 + v, y: 0 }, 50, 5, 10)); assert.ok(!B.passed({ ox: 0, oy: 0, x: 20, y: 0 }, 50, 0, 10)); });

const store = {}; let room = 1e9; const localStorage = { getItem: k => store[k] ?? null, setItem(k, v) { if (v.length > room) throw Error('full'); store[k] = v; }, removeItem: k => { delete store[k]; } };
const S = vm.runInNewContext(`const fileKey = i => 'f' + i; ({ i: 0, healed: new Set(), full: false, file: () => cur.d, ${cut('01_core.js', '  stored(i) {', '  /** Open the given file, or else')} ${cut('01_core.js', '  keep(i = this.i) {', '\n  },')} } })`, { localStorage, cur: test.cur = { d: { era: 0, at: 1, v: 'one' } }, console });
test('a save cut off half way leaves the other copy whole', () => {
  S.keep(0); assert.equal(S.stored(0).v, 'one'); const good = store.f0;
  store.f0 = good.slice(0, 9); assert.equal(S.stored(0).v, 'one'); assert.ok(S.healed.has(0));
  store.f0 = good; store['f0.new'] = '{"era":0,'; assert.equal(S.stored(0).v, 'one');
  store['f0.new'] = JSON.stringify({ era: 0, at: 5, v: 'two' }); assert.equal(S.stored(0).v, 'two');
  store['f0.new'] = JSON.stringify({ era: 0, at: 0, v: 'old' }); assert.equal(S.stored(0).v, 'one');
  delete store.f0; delete store['f0.new']; assert.equal(S.stored(0), null);
});
test('with no room to save it says so and keeps what was there', () => { S.keep(0); const was = store.f0; room = 3; assert.equal(S.keep(0), false); assert.ok(S.full); assert.equal(store.f0, was); room = 1e9; assert.equal(S.keep(0), true); });

const M = vm.runInNewContext(`const SLOTS = ['weapon', 'helm'], SLOT_NAMES = { weapon: ['Club'], helm: ['Hat'] }, RARITY = [1, 1, 1, 1], STATS = { a: 1, b: 1 }, IMPLICIT = { weapon: ['a'], helm: ['b'] }, UNIQUES = { u: 1 }, ULTRAS = {}, EPIS = {}, NAMES = {}, BINDS = {}, SYLS = {}, WORDS = {}, BASES = {}, IMPRINTS = {}, BRANDS = {}, UNERASED = {}, oldBase = () => {}, LORDS = {}, MAP_MODS = {}, recalc = () => {}, Save = {};
  ${src('04m_mend.js')}
  ;({ mendGear, learn: k => { ULTRAS[k] = 1; STATS.z = 1; } })`, { console });
test('what is not known waits, and comes back when it is', () => {
  const sword = { slot: 'weapon', name: 'S', rar: 2, pl: 1, stats: [['a', 1], ['z', 4]], ult: 'later' }, d = { stash: [sword, null, { slot: 'boots', stats: [] }], golds: [], maps: [{ s: 0, b: 'm', t: 1, m: [] }, { t: 4, m: [] }, { s: 0, b: 'm', t: 1, m: ['newer'] }], ch: { x: { pack: [], gear: { helm: { ...sword } } } } };
  assert.equal(M.mendGear(d), 3); assert.equal(d.stash.length, 1); assert.equal(d.maps.length, 2); assert.equal(d.ch.x.gear.helm, undefined); assert.equal(d.odd.length, 3); assert.equal(sword.ult, undefined); assert.equal(sword.stats.length, 1);
  M.learn('later'); M.mendGear(d); assert.equal(sword.ult, 'later'); assert.equal(sword.stats.length, 2); assert.equal(sword.odd, undefined); assert.ok(d.stash.length === 2);   // the sword that sat on the head is back in the stash
});

const C = vm.runInNewContext(`let hitstop = 0, slowmo = 0, bullet = 0; ${cut('10_main.js', 'function slowed(dt) {', '\nconst MOVERS')}; hz => { hitstop = .2; slowmo = .3; bullet = .2; let t = 0; for (let i = 0; i < hz * 2; i++) t += slowed(1 / hz); return t; }`, { console });
test('slow moments last as long on every screen', () => { for (const hz of [30, 60, 75, 144, 240]) assert.ok(Math.abs(C(hz) - C(60)) < 1e-6, hz + ''); });
