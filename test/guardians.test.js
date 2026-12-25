// Ultra Unique odds and bad luck protection, and which places are influenced.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const load = seed => { const M = Object.create(Math); M.random = seeded(seed); return vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p, shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = randi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wordClash = () => false, handsFull = () => false, dropBase = () => {}, tickWords = () => {}, Save = { d: { wall: {}, atree: [], sway: null, luck: {}, ultras: {} } }, Wall = {}, toast = () => {}, teach = () => {}, seeded = (s, f) => f(), run = { mode: 'map', map: { t: 11 }, at: {} }, ON = { dodge: [], stagger: [] }, Snd = { play() {} }, shake = () => {}, flash = () => {}, ringFx = () => {}, items = [], makeItem = (rar, slot) => ({ rar, slot, cls: 'lamp', uniq: 'x', stats: [] }), recalc = it => it, me = { gear: {} }, hero = () => me; let P = null;
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02h_atlas.js', '02i_atree.js', '02j_ultras.js', '04e_ultras.js', '07d_atlas.js', '07e_atree.js', '07j_sway.js'].map(src).join('\n')}
  ;({ ATLAS, Save, run, items, me, BOSSES, GUARDS, ULTRAS, ultraOdds, rollUltra, makeUltra, ultraClash, tendSway, swayMoves, rollGuard, swayed, spotOpen, carveSpot, ultraOf, RARITY, hue })`, { Math: M, console }); };

test('each of the thirteen belongs to a keeper that exists, in a slot that exists', () => {
  const G = load(1); assert.equal(Object.keys(G.ULTRAS).length, 13); for (const k in G.ULTRAS) { const U = G.ULTRAS[k]; assert.ok(U.guard ? G.GUARDS[U.guard].ult === k : G.BOSSES[U.boss], k); }
  assert.match(G.BOSSES[G.ULTRAS.sword.boss].n, /Edrin/); assert.match(G.BOSSES[G.ULTRAS.record.boss].n, /Osmer/);
});
test('odds: 3% from a Guardian, 0.5% at tier 11 to 1% at tier 16 from a story boss, never before tier 11', () => {
  const G = load(1), o = (k, t) => G.ultraOdds(G.ULTRAS[k], t); assert.equal(o('cup', 11), 0.03); assert.equal(o('sword', 11), 0.005); assert.equal(o('sword', 16), 0.01); assert.equal(o('sword', 10), 0);
  G.run.map.t = 10; assert.equal(G.ultraOf({ boss: G.BOSSES[8] }), null); G.run.map.t = 11; assert.equal(G.ultraOf({ boss: G.BOSSES[8] }), 'sword'); assert.equal(G.ultraOf({ boss: G.BOSSES[0] }), 'gate'); G.run.mode = 'story'; assert.equal(G.ultraOf({ boss: G.BOSSES[8] }), null);
});
for (const [name, k, at, sure, first] of [['a Guardian', 'cup', {}, 100, 0.03], ['a Guardian with Trophy Shelf', 'cup', { trophy: 1 }, 80, 0.0375], ['Edrin at tier 11', 'sword', {}, 600, 0.005]]) test(`measured: ${name} always pays by kill ${sure}, and the first kill is no luckier than it says`, () => {
  const G = load(7); G.run.at = at; const e = { guard: G.ULTRAS[k].guard, boss: G.ULTRAS[k].guard ? G.GUARDS[G.ULTRAS[k].guard] : G.BOSSES[G.ULTRAS[k].boss], x: 0, y: 0 }; let max = 0, sum = 0, one = 0; const runs = 12000;
  for (let n = 0; n < runs; n++) { G.items.length = 0; let kills = 0; while (!G.items.length) { G.rollUltra(e); kills++; } max = Math.max(max, kills); sum += kills; one += kills === 1; assert.equal(G.Save.d.luck[k], 0); }
  assert.ok(max <= sure + 1, `longest wait ${max}`); assert.ok(Math.abs(one / runs - first) < first * 0.35, `first kill ${one / runs}`); assert.ok(sum / runs < 1 / first && sum / runs > 0.6 / first, `average ${sum / runs}`);
});
test('an Ultra Unique is worn alone, by anyone, and says what it is', () => {
  const G = load(2), a = G.makeUltra('sword'), b = G.makeUltra('cup'); assert.equal(a.cls, undefined); assert.equal(a.uniq, undefined); assert.equal(a.fav, 1); assert.notEqual(G.hue(a), G.RARITY[3].col);
  assert.equal(G.ultraClash(b), false); G.me.gear.weapon = a; assert.equal(G.ultraClash(b), true); assert.equal(G.ultraClash(G.makeUltra('sword')), false, 'one can replace another in the same slot');
});
test('influence: none before a tier 11 name, then three places in tiers 11 to 15 that move on when cleared', () => {
  const G = load(3); G.tendSway(); assert.equal(G.Save.d.sway.length, 0); for (const a of G.ATLAS) if (a.t <= 11) G.carveSpot(a.i); G.tendSway(); const l = G.Save.d.sway.slice(); assert.equal(l.length, 3); assert.equal(new Set(l).size, 3);
  for (const i of l) { assert.ok(G.ATLAS[i].t >= 11 && G.ATLAS[i].t <= 15); assert.ok(G.spotOpen(i)); } assert.equal(new Set(l.map(i => G.ATLAS[i].q)).size, 3);
  G.swayMoves(l[0]); assert.equal(G.Save.d.sway.length, 3); assert.ok(!G.swayed(l[0])); G.Save.d.atree.push('marked'); G.tendSway(); assert.equal(G.Save.d.sway.length, 4);
});
test('one influenced map in three has a Guardian, and others never do', () => {
  const G = load(4); for (const a of G.ATLAS) if (a.t <= 11) G.carveSpot(a.i); G.tendSway(); const s = G.Save.d.sway[0], off = G.ATLAS.find(a => !G.swayed(a.i)).i, n = {}; let got = 0; for (let i = 0; i < 6000; i++) { const w = { m: { s } }; G.rollGuard(w); if (w.guard) { got++; n[w.guard] = 1; } const o = { m: { s: off } }; G.rollGuard(o); assert.equal(o.guard, undefined); }
  assert.ok(Math.abs(got / 6000 - 1 / 3) < 0.03); assert.equal(Object.keys(n).length, 3);
});
