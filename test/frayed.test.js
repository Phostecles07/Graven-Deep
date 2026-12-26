// The Frayed Seal: three ends in their shares, gold that holds, a lock for good, a Slate that tells the truth, and buffs that are all there.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b)), plain = v => JSON.parse(JSON.stringify(v));
const items = cut(src('04b_depth.js'), 'const affixMax', '/* ---------- Tonics'), maps = src('07b_campaign.js');
const load = (fate = 12345) => vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1)), pick = l => l[Math.floor(Math.random() * l.length)], chance = p => Math.random() < p, SOUNDS = {}, STASH_MAX = 9, BAG_MAX = 9;
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02j_ultras.js', '02l_carve.js', '02m_masks.js', '02q_chase.js', '02t_frayed.js'].map(src).join('\n')}
  const kin = s => s, slotShare = () => 1, implicitOf = it => IMPLICIT[it.slot], isBase = () => false, carveUp = () => 1, epiNum = (k, w) => EPI[w];
  const h = { gear: {}, pack: [] }, hero = () => h, Save = { d: { fate: ${fate}, mat: { fray: 1e6, slate: 1e6, mirror: 9, stamp: 1e6, sigil: 9, ember: 9 }, stash: [], shards: 1e9 }, up: () => 0, write() {} }, P = null, run = null;
  const skill = () => 99, skillVal = () => 0, atl = () => 0, atlNow = () => 0, mat = k => Save.d.mat[k] || 0, addMat = (k, n = 1) => { Save.d.mat[k] = mat(k) + n; }, spareMats = () => {}, gainSk = () => {}, questEvent = () => {}, itemScore = () => 0, ON = { dodge: [] }, namesHeld = () => ['quill'], carved = () => ({}), teach = () => {}, matOf = id => MATS[id], onWay = () => null;
  const toStash = it => !!Save.d.stash.push(it), toBag = toStash;
  ${items}\n${cut(maps, 'function seeded', '/** A hero\'s place')}\n${src('04g_carve.js')}\n${src('04n_chase.js')}\n${src('04q_frayed.js')}
  ;({ Save, CRAFT, craft, recalc, itemStats, locked, mirrorItem, stampItem, slateItem, tierOf, affTier, sealItem, sealBar, slatePull, pickChase, IMPRINTS, IMP_KEYS, IMP_CAST, IMP_ODDS, SEAL_ENDS, PULL, CHASE_USE })`, { console });
const relic = (G, more) => G.recalc(Object.assign({ slot: 'relic', rar: 2, lvl: 5, pl: 10, name: 'x', stats: [['cdr', 1], ['dmg', 1, 0.35], ['hp', 1, 0.62], ['crit', 1, 0.95]] }, more));

test('each end does one thing, in its share, and locks the item', () => {
  const G = load(), n = { snag: 0, knot: 0, stitch: 0 }, grades = [0, 0, 0], N = 6000; let past = 0;
  for (let i = 0; i < N; i++) {
    const it = relic(G), was = plain(it), val = G.itemStats(it).map(a => a[1]); assert.equal(typeof G.sealItem(it), 'string'); n[it.pull]++; assert.ok(it.cor && G.locked(it)); const now = G.itemStats(it).map(a => a[1]), moved = it.stats.map((a, j) => a[2] === was.stats[j][2] ? -1 : j).filter(j => j >= 0);
    if (it.pull === 'stitch') { assert.equal(moved.length, 0); assert.ok(G.IMPRINTS[it.imp]); grades[G.IMPRINTS[it.imp].q]++; continue; } assert.ok(!it.imp); assert.equal(moved.length, 1); const j = moved[0], a = it.stats[j]; assert.equal(it.pulled, a[0]);
    if (it.pull === 'snag') { const d = G.tierOf(was.stats[j]) - G.tierOf(a); assert.ok(d === 1 || d === 2); assert.ok(now[j] < val[j]); } else { assert.ok(now[j] >= val[j]); assert.ok(a[2] === G.PULL.past || (G.tierOf(a) === G.tierOf(was.stats[j]) && a[2] % 0.2 > 0.199)); if (a[2] > 1) { past++; assert.equal(G.affTier(a), 'T1+'); } }
  }
  for (const k in n) assert.ok(Math.abs(n[k] / N - G.SEAL_ENDS[k].p) < 0.03, k); grades.forEach((q, i) => assert.ok(Math.abs(q / n.stitch - G.IMP_ODDS[i] / 100) < 0.05)); assert.ok(past > 0);
});
test('an affix at the very bottom falls no further and never breaks', () => {
  const G = load(); for (let i = 0; i < 300; i++) { const it = relic(G, { stats: [['cdr', 1], ['dmg', 1, 0.1]] }); G.sealItem(it); assert.ok(it.stats[1][2] >= 0 && Number.isFinite(it.stats[1][1]) && it.stats[1][1] > 0); if (it.pull === 'snag') assert.ok(it.stats[1][2] < 0.1); }
});
test('gold never drops, and may still rise', () => {
  const G = load(); let rose = 0; for (let i = 0; i < 600; i++) { const it = relic(G); while (G.stampItem(it)); assert.equal(it.gilt.length, 3); const was = it.stats.map(a => a[2]); G.sealItem(it); it.stats.forEach((a, j) => { assert.ok(!(a[2] < was[j])); if (a[2] > was[j]) rose++; }); } assert.ok(rose > 0);
});
test('what it refuses costs nothing, and nothing works after it', () => {
  const G = load(), n = () => G.Save.d.mat.fray, had = n(); for (const bad of [{ ult: 'cup' }, { cor: 1 }, { crk: 1 }, { mir: 1 }, { bind: 'nape' }, { word: 'hale' }, { rar: 0, stats: [['cdr', 1]] }]) { const it = relic(G, bad); assert.ok(G.sealBar(it)); assert.equal(G.sealItem(it), false); } assert.equal(n(), had);
  const it = relic(G); G.sealItem(it); assert.equal(n(), had - 1); assert.equal(G.sealItem(it), false); assert.equal(G.mirrorItem(it), false); assert.equal(G.stampItem(it), false); assert.equal(G.slateItem(it), false); for (const k in G.CRAFT) assert.equal(G.craft(k, it), false);
  const old = relic(G, { cor: 1, boost: 1.25 }), v = plain(G.itemStats(old)); assert.deepEqual(plain(G.itemStats(G.recalc(old))), v, 'items from the Nameless Seal are as they were');
});
test('a Slate shows exactly what will happen, and a reload changes nothing', () => {
  const ends = new Set(); for (let f = 1; f < 200; f++) { const G = load(f * 77), it = relic(G); G.slateItem(it); const before = JSON.stringify(it), S = G.slatePull(it); assert.deepEqual(plain(G.slatePull(it)), plain(S)); assert.equal(JSON.stringify(it), before); assert.equal(G.sealItem(it), S.msg); const want = plain(S.it); delete want.slate; assert.deepEqual(plain(it), want); ends.add(it.pull); const a = relic(load(f)), b = relic(load(f)); load(f).sealItem(a); load(f).sealItem(b); assert.deepEqual(plain(a), plain(b)); } assert.equal(ends.size, 3);
});
test('every buff says what it does, and the ones with a key do something', () => {
  const G = load(); for (const k of G.IMP_KEYS) { const I = G.IMPRINTS[k]; assert.ok(I.n && I.t && I.q >= 0 && I.q < 3); assert.equal(I.as === 'cast', !!G.IMP_CAST[k], k); assert.equal(I.as === 'cast', !!I.cd); assert.equal(I.as === 'stance', !!I.dn); } for (let i = 0; i < 20000; i++) assert.notEqual(G.pickChase(), 'fray', 'it has odds of its own');
});
test('all the source files still go together as one script', () => { const dir = path.join(__dirname, '..', 'src'); new vm.Script([...fs.readdirSync(dir).filter(f => /^0.*\.js$/.test(f)).sort(), '10_main.js'].map(src).join('\n')); });
