// The four chase currencies: exact copies, values that stay in their tier, gold that nothing touches, and a Slate that tells the truth.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b)), plain = v => JSON.parse(JSON.stringify(v));
const items = cut(src('04b_depth.js'), 'const affixMax', '/* ---------- Tonics'), maps = src('07b_campaign.js');
const load = (fate = 12345, stain = false) => vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1)), pick = l => l[Math.floor(Math.random() * l.length)], chance = p => Math.random() < p, SOUNDS = {}, STASH_MAX = 3, BAG_MAX = 1;
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02j_ultras.js', '02l_carve.js', '02m_masks.js', '02q_chase.js'].map(src).join('\n')}
  const kin = s => s, slotShare = () => 1, implicitOf = it => IMPLICIT[it.slot], isBase = () => false, carveUp = () => 1, epiNum = (k, w) => EPI[w];
  const h = { gear: {}, pack: [] }, hero = () => h, Save = { d: { fate: ${fate}, mat: {}, stash: [], shards: 1e9 }, up: () => 0, write() {} }, P = null, run = null, ORESOK = 1;
  const skill = () => 99, skillVal = () => 0, atl = () => 0, atlNow = k => k === 'stain' && ${stain}, mat = k => Save.d.mat[k] || 0, addMat = (k, n = 1) => { Save.d.mat[k] = mat(k) + n; }, spareMats = () => {}, gainSk = () => {}, questEvent = () => {}, itemScore = () => 0, ON = { dodge: [] }, namesHeld = () => ['quill'], carved = () => ({}), jewelsGot = [], teach = () => {}, matOf = id => MATS[id], onWay = () => null;
  const toStash = it => Save.d.stash.length < STASH_MAX && !!Save.d.stash.push(it), toBag = it => h.pack.length < BAG_MAX && !!h.pack.push(it);
  ${items}\n${cut(maps, 'function seeded', '/** A hero\'s place')}\n${src('04g_carve.js')}\n${src('04i_bind.js')}\n${src('04n_chase.js')}
  ;({ h, Save, CRAFT, craft, recalc, itemStats, overCarve, isGilt, loose, locked, bindOffer, soulBind, scrapItem, mirrorItem, masterItem, stampItem, slateItem, slateSeal, slateOver, tierOf, pickChase, CHASE_KEYS, MATS, affTier })`, { console });
const relic = (G, more) => G.recalc(Object.assign({ slot: 'relic', rar: 2, lvl: 5, pl: 10, name: 'x', epi: 'joan', stats: [['cdr', 1], ['dmg', 1, 0.35], ['hp', 1, 0.6], ['crit', 1, 0.95]] }, more)), rich = G => { for (const k of [...G.CHASE_KEYS, ...Object.keys(G.CRAFT), 'chisel']) G.Save.d.mat[k] = 1e6; return G; };

test('the Mirror copies everything and the copy is locked for good', () => {
  const G = rich(load()), it = relic(G, { over: 'quill', qual: 12, sock: 2, jew: [['ruby', 3]], gilt: ['hp'], fav: 1 }); assert.ok(G.mirrorItem(it)); const c = G.Save.d.stash[0]; assert.notEqual(c, it); assert.ok(!it.mir);
  const a = plain(it), b = plain(c); delete a.fav; delete b.mir; assert.deepEqual(a, b); for (const k in G.CRAFT) assert.equal(G.craft(k, c), false); assert.equal(G.masterItem(c), false); assert.equal(G.stampItem(c), false); assert.equal(G.slateItem(c), false); assert.equal(G.mirrorItem(c), false);
  for (const bad of [{ rar: 3 }, { ult: 'cup' }, { cor: 1 }]) assert.equal(G.mirrorItem(relic(G, bad)), false); G.scrapItem(c); assert.ok(!G.Save.d.mat.jew, 'a broken copy gives no jewels'); G.mirrorItem(it); G.mirrorItem(it); assert.ok(G.mirrorItem(it), 'the bag when the stash is full'); const n = G.Save.d.mat.mirror; assert.equal(G.mirrorItem(it), false); assert.equal(G.Save.d.mat.mirror, n, 'no room costs nothing');
});
test('the Master\'s Chisel never leaves a tier or changes an affix', () => {
  const G = rich(load()), it = relic(G), was = it.stats.map(a => a[0]).join(), tiers = it.stats.slice(1).map(G.affTier).join(), seen = new Set(); for (let i = 0; i < 3000; i++) { G.masterItem(it); assert.equal(it.stats.slice(1).map(G.affTier).join(), tiers); seen.add(it.stats[1][2]); } assert.equal(it.stats.map(a => a[0]).join(), was); assert.ok(Math.max(...seen) > 0.395 && Math.min(...seen) < 0.205);
});
test('gold survives every craft, a warped Seal and a blank', () => {
  for (const stain of [false, true]) for (let f = 1; f < 150; f++) {
    const G = rich(load(f * 77, stain)), it = relic(G); G.stampItem(it); const k = it.gilt[0], roll = it.stats.find(a => a[0] === k)[2], keep = m => { const a = it.stats.find(q => q[0] === k); assert.ok(a, m); assert.ok(a[2] >= roll, m); };
    for (const c of ['ember', 'dust', 'graft', 'ember', 'kindle', 'ember']) { G.craft(c, it); keep(c); } for (let i = 1; i < 6; i++) { G.craft('ash', it, i); keep('ash'); } const v = G.itemStats(it).find(a => a[0] === k)[1];
    if (f % 2) { G.craft('sigil', it); keep('seal'); assert.ok(G.itemStats(it).find(a => a[0] === k)[1] >= v, 'never weaker'); } else { G.overCarve(it, 'quill'); keep('over'); }
  }
  const G = rich(load()), it = relic(G); for (let i = 0; i < 3; i++) assert.ok(G.stampItem(it)); assert.equal(new Set(it.gilt).size, 3); assert.equal(G.stampItem(it), false); assert.equal(G.craft('ember', it), false, 'nothing loose, nothing spent'); assert.equal(G.stampItem(relic(G, { rar: 0 })), false);
});
test('what the Slate shows is what happens, and a reroll draws again', () => {
  const ends = new Set(), msgs = new Set();
  for (const stain of [false, true]) for (let f = 1; f < 120; f++) {
    const G = rich(load(f * 991, stain)), it = relic(G); assert.ok(G.slateItem(it)); assert.equal(G.slateItem(it), false); const before = JSON.stringify(it), S = G.slateSeal(it), o = G.slateOver(it), b = plain(G.bindOffer(it)); assert.deepEqual(plain(G.slateSeal(it)), plain(S)); assert.equal(JSON.stringify(it), before, 'looking changes nothing');
    const pickd = f % 3; if (pickd === 0) { assert.equal(G.craft('sigil', it), S.msg); const want = plain(S.it); delete want.slate; assert.deepEqual(plain(it), want); msgs.add(S.msg); } else if (pickd === 1) { assert.equal(G.overCarve(it, 'quill'), o); ends.add(o); } else { assert.ok(G.soulBind(it, b[2])); } assert.ok(!it.slate, 'used up');
  }
  assert.equal(ends.size, 3); assert.ok(msgs.size >= 5);
  const G = rich(load()), it = relic(G); G.slateItem(it); const s = it.slate; G.craft('graft', it); assert.equal(it.slate, s); G.craft('dust', it); assert.notEqual(it.slate, s); const t = it.slate; G.craft('ember', it); assert.notEqual(it.slate, t);
});
test('the Mirror is the rarest, and none of the four is in the ordinary list', () => { const G = load(), n = {}; for (let i = 0; i < 20000; i++) { const k = G.pickChase(); n[k] = (n[k] || 0) + 1; } assert.equal(Object.keys(n).length, 4); assert.ok(n.mirror > 600 && n.mirror < 1000); assert.ok(G.CHASE_KEYS.every(k => !G.MATS[k].w && G.MATS[k].n && G.MATS[k].col)); });
