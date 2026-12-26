// Atlas wax: how often it is found, what it does to a map, and the names of the Guardians.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), maps = src('07b_campaign.js'), part = maps.slice(maps.indexOf('const MAPS_MAX'), maps.indexOf('/** The way keeps the Atlas Tree'));
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2, T = 48, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p, shuffle = a => a.sort(() => Math.random() - 0.5);
  const Save = { d: { maps: [], atlas: {}, wall: {}, atree: [], way: null, shards: 0, mapsOpen: 1, wax: {}, ultras: {}, luck: {}, names: {}, ch: {} } }, Wall = {}, said = [], toast = t => said.push(t), bank = () => {}, teach = () => {}, burst = () => {}, ringFx = () => {}, Snd = { play() {} }, byFate = f => f(), orbs = [], run = null, seeded = (s, f) => f(), addTo = (field, k, n) => { const o = Save.d[field]; o[k] = (o[k] || 0) + n; };
  const ON = { dodge: [] }, nameBook = () => Save.d.names; const EVENTS = Object.fromEntries([['shrine', 1], ['walk', 3], ['mask', 3], ['hush', 5], ['water', 9], ['duel', 7], ['rift', 6]].map(([k, from]) => [k, { from, words: k }]));
  const rollEvents = w => w.ev, addEvent = (w, k) => { w.ev.push({ k }); };
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02h_atlas.js', '02i_atree.js', '02j_ultras.js', '02n_lords.js', '02q_wax.js', '05j_guard_names.js', '07d_atlas.js', '07e_atree.js', '07j_sway.js'].map(src).join('\n')}\n${part}\n${src('07p_wax.js')}
  ;({ WAX, NAMES, GUARDS, LORDS, BOSSES, ATLAS, MAP_MODS, EVENT_TELL, EVENTS, Save, said, waxKind, waxOdds, pressWax, waxBar, waxBack, waxEvents, mapMods, makeMap, rollGuard, nameFrom, mendNames, craftMap: MAP_CRAFT, worked })`, { Math, console });
const held = (G, t, r = 1) => { G.Save.d.wax = { red: 9, blue: 9, black: 9 }; return G.makeMap(t, r); };

test('8% at first, 30% with every mark for it', () => { const G = load(); assert.equal(G.waxOdds(0, 0), 0.08); assert.ok(Math.abs(G.waxOdds(0.12, 1) - 0.3) < 1e-9); });
test('keepers leave only wax of use at their depth', () => {
  const G = load(), kinds = t => [...new Set(Array.from({ length: 200 }, (_, i) => G.waxKind(t, i / 200)))].sort().join(); assert.equal(kinds(1), 'blue'); assert.equal(kinds(6), 'black,blue'); assert.equal(kinds(11), 'black,blue,red');
});
test('Red Wax: tier 11 to 15 only, once, and then a Guardian is certain', () => {
  const G = load(); for (const t of [1, 10, 16]) assert.equal(G.pressWax('red', held(G, t)), false); const m = held(G, 11); assert.ok(G.pressWax('red', m)); assert.equal(G.pressWax('red', m), false); assert.equal(G.Save.d.wax.red, 8);
  for (let i = 0; i < 50; i++) { const w = { m }; G.rollGuard(w); assert.ok(G.GUARDS[w.guard]); } G.Save.d.wax.red = 0; assert.equal(G.pressWax('red', G.makeMap(12, 0)), false);
});
test('Blue Wax: an event from its own tier up, beside the one chance gave', () => {
  const G = load(), m = held(G, 5); assert.equal(G.pressWax('blue', m, 'water'), false); assert.equal(G.pressWax('blue', m), false); assert.equal(G.pressWax('blue', m, 'nothing'), false); assert.ok(G.pressWax('blue', m, 'walk')); assert.equal(G.pressWax('blue', m, 'hush'), false);
  const w = { m, ev: [{ k: 'shrine' }] }; assert.equal(G.waxEvents(w).map(e => e.k).join(), 'shrine,walk'); G.waxEvents(w); assert.equal(w.ev.length, 2); assert.equal(G.Save.d.wax.blue, 8);
  const v = { m, ev: [{ k: 'walk' }] }; assert.equal(G.waxEvents(v).length, 1); assert.equal(G.Save.d.wax.blue, 9); G.waxEvents(v); assert.equal(G.Save.d.wax.blue, 9); assert.equal(Object.keys(G.EVENT_TELL).sort().join(), Object.keys(G.EVENTS).sort().join());
});
test('Black Wax: another line in place of the one the spot has, never one that is there already', () => {
  const G = load(); assert.equal(G.pressWax('black', held(G, 5)), false);
  for (let i = 0; i < 300; i++) { const m = held(G, 6 + i % 11, i % 4), n = G.mapMods(m).length, own = G.ATLAS[m.s].mod; assert.ok(G.pressWax('black', m)); const l = G.mapMods(m); assert.equal(l.length, n); assert.equal(new Set(l).size, n); assert.ok(!l.includes(own)); assert.ok(G.MAP_MODS[l[0]]); if (m.t < 16) { G.craftMap.sigil.fn(m); assert.equal(new Set(G.mapMods(m)).size, G.mapMods(m).length); assert.equal(G.pressWax('black', m), false); } }
});
test('wax that the Atlas Tree makes useless is refused, or comes back when the way opens', () => {
  const G = load(), m = held(G, 11); assert.ok(G.pressWax('red', m)); assert.ok(G.pressWax('blue', m, 'duel')); assert.equal(G.worked(m), 2); G.Save.d.atree = ['open', 'kings']; assert.ok(G.waxBar('red', G.makeMap(11, 0))); assert.ok(G.waxBar('blue', G.makeMap(11, 0))); G.waxBack(m); assert.ok(!m.red && !m.blue); assert.equal(G.Save.d.wax.red, 9); assert.equal(G.Save.d.wax.blue, 9);
});
test('each keeper gives up its own name, Guardians and Lords too', () => {
  const G = load(); G.BOSSES.forEach((B, i) => assert.equal(G.NAMES[G.nameFrom({ boss: B })].boss, i)); for (const k in G.GUARDS) { assert.equal(G.nameFrom({ boss: G.GUARDS[k], guard: k }), k); assert.equal(G.NAMES[k].id, k); assert.ok(!G.NAMES[k].el); } assert.equal(G.nameFrom({ boss: {}, lord: 'hale' }), 'hale'); assert.equal(G.nameFrom({ boss: {}, lord: 'unwritten' }), undefined);
});
test('a save that has beaten a Guardian before gets its name once', () => { const G = load(), d = G.Save.d; d.luck.cup = 0.01; d.ultras.vein = 1; d.names.ore = 4; G.mendNames(); G.mendNames(); assert.equal(JSON.stringify(d.names), '{"ore":4,"ink":1}'); });
