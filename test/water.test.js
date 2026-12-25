// The Weightless Floor: how often it turns up, and that every skill of every hero has a mirrored version.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const G = vm.runInNewContext(`const TAU = Math.PI * 2, T = 48, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), LESSONS = {}, GO = {}, STATS = {}, UNIQUES = {}, ZONE = {}, CLASSES = {}, UPGRADES = [], SLOT_NAMES = { weapon: {} }; let x = 0; const Save = { d: { sk: {} } }, atl = () => 0, fated = () => x;
  ${src('02b_depth_data.js')}
  ${src('02d_classes.js')}
  ${src('05e_mirror.js')}
  ${src('07g_events.js')}
  ${src('07h_water.js')}
  ;({ POOL, MIRROR, roll(n, t) { x = n; return rollEvents({ m: { t } }); } })`, { console });
const share = (t, k) => { let n = 0; for (let i = 0; i < 1000; i++) { const l = G.roll((i + .5) / 1000, t); assert.ok(l.length <= 1); if (l.some(e => e.k === k)) n++; } return n / 1000; };
test('5% of maps from tier 9, and nothing taken from the other events', () => { assert.equal(share(8, 'water'), 0); assert.equal(share(9, 'water'), 0.05); assert.equal(share(9, 'walk'), 0.1); assert.equal(share(9, 'shrine'), 0.15); });
test('all forty-eight skills can be mirrored, and nothing else is listed', () => { const all = Object.keys(G.POOL).flatMap(c => [...G.POOL[c]]); assert.equal(all.length, 48); assert.deepEqual(Object.keys(G.MIRROR).sort(), all.sort()); });
