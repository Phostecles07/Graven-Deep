// The Chisel Duel: how often it turns up, what may be done to a line, and that the story is no longer than it was.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const G = vm.runInNewContext(`const TAU = Math.PI * 2, T = 48, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), LESSONS = {}, GO = {}, STATS = {}, UNIQUES = {}, ZONE = {}, CLASSES = {}, UPGRADES = [], SLOT_NAMES = { weapon: {} }, ON = { dodge: [], stagger: [] }, AI = {}, FOES = {}, PEOPLE = {}, pick = a => a[0], isAff = a => a.length > 2, isGilt = (it, a) => !!it.gilt && it.gilt.includes(a[0]), locked = it => !!(it.cor || it.crk), recalc = () => {}, roll = () => 0.5, sm = () => 0; let x = 0; const Save = { d: { sk: {} } }, atl = () => 0, fated = () => x;
  ${src('02b_depth_data.js')}
  ${src('02d_classes.js')}
  ${src('05e_mirror.js')}
  ${src('07g_events.js')}
  ${src('07h_water.js')}
  ${src('07i_duel.js')}
  for (const k in STATS) delete STATS[k]; Object.assign(STATS, { a: 1, b: 1, c: 1, d: 1 });
  ;({ canRaise, canRecut, raiseLine, recutLine, duelAttacks, CROW, roll(n, t) { x = n; return rollEvents({ m: { t } }); } })`, { console });
const S = vm.runInNewContext(`${src('02c_story.js')}\n${src('02e_quests.js')}\n;({ AREAS, QUESTS })`, { console });
const share = (t, k) => { let n = 0; for (let i = 0; i < 1000; i++) { const l = G.roll((i + .5) / 1000, t); assert.ok(l.length <= 1); if (l.some(e => e.k === k)) n++; } return n / 1000; };
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

test('5% of maps from tier 7, and nothing taken from the other events', () => { assert.equal(share(6, 'duel'), 0); assert.equal(share(7, 'duel'), 0.05); for (const [k, n] of [['duel', 0.05], ['water', 0.05], ['walk', 0.1], ['shrine', 0.15]]) assert.equal(share(9, k), n); });
test('a line goes a quarter deeper, three times at most, and never past its best', () => {
  const it = { stats: [['a', 1], ['b', 1, 0.1], ['c', 1, 0.9]] }; assert.ok(!G.raiseLine(it, 0)); assert.ok(!G.recutLine(it, 0));
  for (let i = 0; i < 3; i++) assert.ok(G.raiseLine(it, 1)); assert.ok(Math.abs(it.stats[1][2] - 0.85) < 1e-9); assert.ok(!G.raiseLine(it, 1));
  assert.ok(G.raiseLine(it, 2)); assert.equal(it.stats[2][2], 1); assert.ok(!G.canRaise(it, 2));
});
test('another line is never one the item already has, and corrupted items are left alone', () => {
  const it = { stats: [['a', 1], ['b', 1, 0.1, 3], ['c', 1, 0.9]] }; assert.ok(G.recutLine(it, 1)); same(it.stats[1], ['d', 1, 0.5]); assert.ok(G.canRaise(it, 1));
  it.gilt = ['d']; assert.ok(!G.canRecut(it, 1), 'gold stays'); assert.ok(G.canRaise(it, 1));  it.cor = 1; assert.ok(!G.canRaise(it, 1)); assert.ok(!G.canRecut(it, 1));  it.cor = 0; it.crk = 1; assert.ok(!G.canRaise(it, 1), 'cracked');
});
test('eight letters, and one more attack for every two lost', () => { assert.equal(G.CROW.length, 8); same([8, 7, 6, 4, 2].map(n => G.duelAttacks(n).length), [2, 2, 3, 4, 5]); });
test('the story is as long as it was, with one duel in chapter four', () => {
  assert.equal(S.AREAS.length, 10); assert.equal(new Set(S.AREAS.map(a => a.ch)).size, 5); assert.equal(Object.keys(S.QUESTS).length, 13); const d = S.AREAS.filter(a => Object.values(a.rooms).some(r => r.split(' ').includes('d'))); assert.equal(d.length, 1); assert.equal(d[0].ch, 3);
});
