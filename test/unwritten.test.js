// The Unwritten: the key, who can turn it, what comes of it, and the rules of its two Ultra Uniques.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), all = () => fs.readdirSync(path.join(__dirname, '..', 'src')).filter(f => f.endsWith('.js')).map(src).join('\n');
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2, torAt = () => 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hypot = Math.hypot, T = 48; let hub = true, run = null, P = null; const pick = a => a[0], randi = a => a, rand = a => a, chance = () => false, after = (t, fn) => fn(), soon = () => {}, book = {}, nameBook = () => book, blank = () => ({}), takeHand = () => {}, openDoor = () => {}, closeWay = () => { Save.d.way = null; }, bankCarried = () => {}, questEvent = () => {}, dropShards = () => {}, flash = () => {}, ringFx = () => {}, burst = () => {}, toast = () => {}, teach = () => {}, say = () => {}, Snd = { play() {} }, atl = () => 0, inHub = () => hub, oathOpen = () => false, oathHome = () => true, oathReset = () => {}, oathOf = h => h.oath, computeStats = () => {}, wear = (c, i) => { h.eq[i] = null; };
  const h = { gear: {}, sk: {}, eq: [null, null, null], tree: {} }, hero = () => h, mat = k => Save.d.mat[k] || 0, addMat = (k, n = 1) => { Save.d.mat[k] = mat(k) + n; }, spareMats = () => {}, nameDepth = k => DEPTH_AT.filter(n => (book[k] || 0) >= n).length, borrowed = (id, cls) => ABIL[id].cls !== cls, LESSONS = {};
  const Save = { write() {}, d: { cls: 'chrono', mapsOpen: 1, mat: {}, scraps: {}, fragm: {}, felled: [], atree: ['deep', 'heavy'], runs: 0, key: null, last: { n: 0, u: 0 } } };
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02h_atlas.js', '02i_atree.js', '02j_ultras.js', '02k_oaths.js', '02n_lords.js', '02o_unwritten.js', '05h_page_ultras.js', '07m_lords.js', '07n_key.js'].map(src).join('\n').replace(/^const LESSONS = /m, 'const LESSONS_ = ')}
  ;({ h, book, Save, LORDS, LORD_KEYS, LAST, LAST_FULL, LAST_KEY, ULTRAS, OATHS, TREE, DEPTH_AT, ABIL, ultraOdds, canJoin, joinKey, keyBar, cutKey, keyFull, openLast, lastDown, lastWins, lordMap, lordDown, mat, addMat, wearsUlt, extraOf, wornIds, wearExtra, farOut, nodeSleeps, oathTwo, pickSecond, set: o => { if ('hub' in o) hub = o.hub; if ('run' in o) run = o.run; } })`, { Math, console });
const deep = (G, n = 2) => { for (const k of G.LORD_KEYS) G.book[k] = G.DEPTH_AT[n]; };

test('it stands outside the four, and every attack it uses exists', () => {
  const G = load(), code = all(); assert.equal(Object.keys(G.LORDS).join(), 'hale,corvane,isham,merrow'); assert.equal(G.LORDS.unwritten, G.LAST); assert.equal(G.LAST_FULL.hp, G.LAST.hp * 2);
  for (const a of G.LAST.atk.flat()) assert.ok(code.includes(`ATK.${a} =`) || new RegExp(`^  ${a}\\(e\\)`, 'm').test(code), a); for (const k of ['page', 'own']) assert.ok(code.includes(`ul('${k}')`), k);
});
test('a key takes one Fragment of each kind, and only one key is held', () => {
  const G = load(), f = G.Save.d.fragm; Object.assign(f, { hale: 5, corvane: 5, isham: 5 }); assert.equal(G.joinKey(), false); f.merrow = 2; assert.equal(G.joinKey(), true); assert.equal([f.hale, f.corvane, f.isham, f.merrow].join(), '4,4,4,1'); assert.equal(G.joinKey(), false);
});
test('a name goes on the key at depth 3 for one chisel, once, and stays with the hero', () => {
  const G = load(); G.Save.d.key = []; G.addMat('chisel', 2); assert.equal(G.cutKey('hale'), false); deep(G, 1); assert.equal(G.cutKey('hale'), false); deep(G); assert.equal(G.cutKey('hale'), true); assert.equal(G.cutKey('hale'), false); assert.equal(G.mat('chisel'), 1); assert.equal(G.book.hale, G.DEPTH_AT[2]); assert.equal(G.cutKey('marrec'), false); assert.equal(G.cutKey('isham'), true); assert.equal(G.cutKey('merrow'), false, 'no chisel left');
});
test('only four names at depth 3 open the full form, with one entry', () => {
  for (const [n, d, full] of [[0, 2, 0], [3, 2, 0], [4, 1, 0], [4, 2, 1]]) { const G = load(); deep(G, d); G.Save.d.key = G.LORD_KEYS.slice(0, n); assert.equal(G.openLast(), true); const w = G.Save.d.way; assert.equal(!!w.m.uber, !!full, `${n} names, depth ${d + 1}`); assert.equal(w.left, full ? 1 : 3); assert.equal(G.Save.d.key, null); G.set({ run: { map: w.m } }); assert.equal(G.lordMap(), full ? G.LAST_FULL : G.LAST); }
  const G = load(); assert.equal(G.openLast(), false, 'no key'); G.Save.d.key = []; G.set({ hub: false, run: {} }); assert.equal(G.openLast(), false, 'out in a map');
});
test('First Ink comes from the full form only, every time, and the first win is counted', () => {
  const G = load(), w = {}; G.lordDown({ lord: 'unwritten', boss: G.LAST, x: 0, y: 0 }, w); assert.equal(G.mat('firstink'), 0); assert.equal(G.lastWins(), 1); assert.equal(w.done, 1); G.lordDown({ lord: 'unwritten', uber: true, boss: G.LAST_FULL, x: 0, y: 0 }, w); G.lordDown({ lord: 'unwritten', uber: true, boss: G.LAST_FULL, x: 0, y: 0 }, w); assert.equal(G.mat('firstink'), 2); assert.equal(JSON.stringify(G.Save.d.last), '{"n":3,"u":2}'); assert.equal(G.Save.d.felled.length, 0);
  assert.equal(G.ultraOdds(G.ULTRAS.page), 0.05); assert.equal(G.ultraOdds(G.ULTRAS.own), 0.1);
});
test('the Unused Page: two more borrowed skills, never twice the same, and the outer ring sleeps', () => {
  const G = load(), h = G.h, other = Object.keys(G.ABIL).filter(id => G.ABIL[id].cls === 'bell').slice(1, 5), mine = Object.keys(G.ABIL).filter(id => G.ABIL[id].cls === 'chrono')[1]; for (const id of [...other, mine]) h.sk[id] = 1;
  G.wearExtra('chrono', 0, other[0]); assert.equal(G.extraOf(h, 'chrono').length, 0, 'not worn'); h.gear.relic = { ult: 'page' }; assert.equal(G.extraOf(h, 'chrono')[0], other[0]); assert.equal(G.wearExtra('chrono', 1, mine), false); G.wearExtra('chrono', 1, other[0]); assert.equal(G.extraOf(h, 'chrono').filter(Boolean).length, 1); G.wearExtra('chrono', 0, other[1]); assert.equal(G.wornIds(h, 'chrono').filter(Boolean).length, 2); h.eq[0] = other[1]; assert.equal(G.wornIds(h, 'chrono').filter(id => id === other[1]).length, 1);
  assert.equal(Object.values(G.TREE).filter(n => G.farOut(n)).length, 300); assert.ok(Object.values(G.TREE).filter(n => G.farOut(n)).every(n => G.nodeSleeps(n, h)));
});
test('Your Own Name: a second Oath of the same hero, never the first again, for every pair', () => {
  const G = load(), h = G.h; let pairs = 0; for (const c of ['chrono', 'warden', 'blight', 'bell', 'lamp', 'scriv', 'cutter']) { G.Save.d.cls = c; const l = Object.values(G.OATHS).filter(o => o.cls === c).map(o => o.id); for (const a of l) for (const b of l) if (a !== b) { h.oath = a; h.oath2 = null; h.gear = {}; assert.equal(G.oathTwo(h, c), null); h.gear = { ring: { ult: 'own' } }; assert.ok(l.includes(G.oathTwo(h, c)) && G.oathTwo(h, c) !== a); G.pickSecond(b); assert.equal(G.oathTwo(h, c), b); h.oath2 = a; assert.notEqual(G.oathTwo(h, c), a); pairs++; } } assert.equal(pairs, 42);
  assert.ok(Object.values(G.TREE).filter(n => n.ks).every(n => G.nodeSleeps(n, h)));
});
