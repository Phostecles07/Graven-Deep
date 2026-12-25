// The wall: its shape, that nobody gets stuck on it, and that saves from before it are credited.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const maps = src('07b_campaign.js'), part = maps.slice(maps.indexOf('const MAPS_MAX'), maps.indexOf('function openMap'));
const load = seed => { const M = Object.create(Math); M.random = seeded(seed); return vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p, shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = randi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const Save = { d: { maps: [], atlas: {}, wall: {}, way: null, shards: 0, mapsOpen: 1 } }, Wall = {}, toast = () => {}, bank = n => { Save.d.shards += n; }; const orbs = [];
  ${src('02c_story.js')}\n${src('02h_atlas.js')}\n${src('07d_atlas.js')}\n${part}
  ;({ ATLAS, MAPS, MAP_MODS, Save, orbs, spotOpen, isCarved, openSpot, placeMaps, creditWall, carveSpot, carvedCount, atlasPoints, buyMap, makeMap, mapMods, tradeUp, craftMap: MAP_CRAFT, dropMap, giveMap })`, { Math: M, console }); };
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

test('a hundred spots, each place ten times, every tier the right size', () => {
  const { ATLAS, MAP_MODS } = load(1); assert.equal(ATLAS.length, 100); assert.equal(new Set(ATLAS.map(a => a.n)).size, 100);
  for (let b = 0; b < 10; b++) assert.equal(ATLAS.filter(a => a.b === b).length, 10); for (let t = 1; t <= 16; t++) assert.equal(ATLAS.filter(a => a.t === t).length, t < 10 ? 8 : 4);
  for (const a of ATLAS) { assert.equal(!!a.mod, a.t >= 6); if (a.mod) assert.ok(MAP_MODS[a.mod]); assert.ok(a.to.every(n => ATLAS[n].b !== a.b && ATLAS[n].to.includes(a.i))); if (a.t < 16) assert.ok(a.to.some(n => ATLAS[n].t === a.t + 1)); }
});
test('spot numbers never change, because saves use them', () => { const h = require('crypto').createHash('sha1').update(JSON.stringify(load(1).ATLAS.map(a => [a.i, a.t, a.b, a.mod]))).digest('hex'); assert.equal(h, 'dc5d53e3f9b265802aa2d1e7c0a64bb09f95675f'); });
test('a new wall has the eight tier 1 spots open, and clearing opens what is linked', () => {
  const G = load(2); same(G.ATLAS.filter(a => G.spotOpen(a.i)).map(a => a.t), Array(8).fill(1)); const n = G.carveSpot(0); assert.ok(n.length); assert.ok(G.ATLAS[0].to.every(G.spotOpen)); assert.equal(G.atlasPoints(), 1); assert.equal(G.carveSpot(0), null); assert.equal(G.atlasPoints(), 1);
});
test('a clear at every tier in turn reaches tier 16, and drops are always for an open spot', () => {
  for (let s = 0; s < 20; s++) { const G = load(s); for (let n = 0; n < 100; n++) { const i = G.openSpot(16); assert.ok(G.spotOpen(i)); G.carveSpot(i); G.dropMap(0, 0, 1 + n % 16); assert.ok(G.spotOpen(G.orbs.pop().m.s)); } assert.ok([...G.ATLAS].some(a => a.t === 16 && G.isCarved(a.i))); }
});
test('old progress is credited down to the best tier of each place', () => {
  const G = load(3); G.Save.d.atlas = { 0: 9, 4: 16, 7: 1 }; G.creditWall(); for (const a of G.ATLAS) assert.equal(G.isCarved(a.i), a.b === 0 ? a.t <= 9 : a.b === 4 ? true : a.b === 7 ? a.t <= 1 : false, a.n); assert.equal(G.atlasPoints(), G.carvedCount());
});
test('old maps keep their tier and number of lines, and can be used', () => {
  const G = load(4), old = []; for (let t = 1; t <= 16; t++) for (let b = 0; b < 10; b++) old.push({ b, t, r: 2, m: ['thick', 'dim', 'proud'], x: 0 });
  G.Save.d.maps = old.map(m => ({ ...m, m: [...m.m] })); G.Save.d.way = { m: { b: 3, t: 12, r: 1, m: ['dry'], x: 0 } }; G.placeMaps();
  G.Save.d.maps.forEach((m, i) => { const a = G.ATLAS[m.s]; assert.equal(m.t, old[i].t); assert.equal(m.m.length, 3); assert.equal(a.t, m.t); assert.equal(a.b, m.b); assert.ok(G.spotOpen(m.s)); assert.equal(new Set(G.mapMods(m)).size, G.mapMods(m).length); });
  assert.equal(G.Save.d.way.m.b, 3); assert.equal(G.ATLAS[G.Save.d.way.m.s].t, 12); assert.ok(G.spotOpen(G.Save.d.way.m.s)); const was = JSON.stringify(G.Save.d); G.placeMaps(); assert.equal(JSON.stringify(G.Save.d), was);
});
test('Tobin sells and trades only for open spots', () => {
  const G = load(5), shut = G.ATLAS.find(a => a.t === 2).i; G.Save.d.shards = 100; assert.equal(G.buyMap(shut), null); assert.equal(G.buyMap(0).s, 0); assert.equal(G.Save.d.shards, 82); G.buyMap(1); G.buyMap(2); assert.equal(G.tradeUp(1), null); assert.equal(G.Save.d.maps.length, 3);
  G.carveSpot(0); const m = G.tradeUp(1); assert.equal(m.t, 2); assert.ok(G.spotOpen(m.s)); assert.equal(G.Save.d.maps.length, 1);
});
