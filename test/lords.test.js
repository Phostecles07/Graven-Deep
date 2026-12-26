// Erased Lords: the tables, what Scraps cost and how often they come, and the door.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2, torAt = () => 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), T = 48; let marks = {}, hub = true, lucky = false; const pick = a => a[0], randi = a => a, rand = a => a, chance = p => lucky || p >= 1, after = (t, fn) => fn(), book = {}, nameBook = () => book, blank = () => ({}), takeHand = () => {}, openDoor = () => {}, closeWay = () => { Save.d.way = null; }, bankCarried = () => {}, questEvent = () => {}, dropShards = () => {}, flash = () => {}, ringFx = () => {}, burst = () => {}, toast = () => {}, teach = () => {}, Snd = { play() {} }, atl = k => marks[k] || 0, inHub = () => hub, canJoin = () => false;
  const Save = { write() {}, d: { mapsOpen: 1, scraps: {}, fragm: {}, felled: [], atree: ['deep', 'seal'], runs: 0 } }, run = {};
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02h_atlas.js', '02i_atree.js', '02j_ultras.js', '02n_lords.js', '07m_lords.js'].map(src).join('\n')}
  ;({ LORDS, LORD_KEYS, LORD_BITS, LORD_BLANK, ULTRAS, NAMES, ATLAS, MAPS, SCRAP, Save, scraps, scrapOdds, rollScrap, canOpen, openLord, lordDown, set: o => { if ('marks' in o) marks = o.marks; if ('hub' in o) hub = o.hub; if ('lucky' in o) lucky = o.lucky; } })`, { Math, console });

test('four Lords, one to a corner, each with a hall, an Ultra Unique, a name and three parts', () => {
  const G = load(); assert.equal(G.LORD_KEYS.join(), 'hale,corvane,isham,merrow'); assert.equal(new Set(G.LORD_KEYS.map(k => [G.LORDS[k].x, G.LORDS[k].y].join())).size, 4);
  const all = fs.readdirSync(path.join(__dirname, '..', 'src')).filter(f => f.endsWith('.js')).map(src).join('\n');
  for (const k of G.LORD_KEYS) { const L = G.LORDS[k]; assert.equal(G.ULTRAS[L.ult].lord, k); assert.equal(G.NAMES[k].lord, k); assert.ok(G.MAPS[L.place]); assert.equal(L.atk.length, 3); assert.equal(L.words.length, 2); assert.ok(all.includes(`ul('${L.ult}')`), `${L.ult} does nothing`); assert.ok(all.includes(`'${k}'`), k); }
});
test('a name stays scraped out until its Lord has fallen', () => { const G = load(); assert.equal(G.LORDS.hale.n, G.LORD_BLANK); G.Save.d.felled = ['hale']; assert.equal(G.LORDS.hale.n, G.LORDS.hale.full); assert.equal(G.LORDS.isham.n, G.LORD_BLANK); });
test('Scraps: tier 12 to 16 only, of the quarter the map lies in, more often with the marks for it', () => {
  const G = load(), at = (t, q) => ({ t, s: G.ATLAS.find(a => a.t === t && a.q === q).i }); assert.equal(G.scrapOdds({ t: 11 }), 0); assert.equal(G.scrapOdds({ t: 12 }), 0.4); assert.equal(G.scrapOdds({ t: 16 }), 0.4);
  G.set({ marks: { scrap: 0.1, kings: 1 } }); assert.ok(Math.abs(G.scrapOdds({ t: 12 }) - 0.8) < 1e-9); G.set({ marks: { scrap: 5 } }); assert.equal(G.scrapOdds({ t: 12 }), 1); G.set({ marks: {}, lucky: true });
  for (let q = 0; q < 4; q++) { G.rollScrap({ x: 0, y: 0 }, at(13, q)); assert.equal(G.scraps(G.LORD_KEYS[q]), 1); }
});
test('a door takes three Scraps, opens only from the Sanctuary, and has no map marks but those about Lords', () => {
  const G = load(), d = G.Save.d; d.scraps = { isham: 2 }; assert.equal(G.openLord('isham'), false); d.scraps.isham = 4; G.set({ hub: false }); assert.equal(G.openLord('isham'), false); assert.equal(d.scraps.isham, 4); G.set({ hub: true }); assert.equal(G.openLord('isham'), true); assert.equal(d.scraps.isham, 1);
  assert.equal(d.way.m.lord, 'isham'); assert.equal(d.way.m.t, 16); assert.equal(d.way.left, 3); assert.equal(d.way.tree.join(), 'seal'); assert.equal(G.openLord('nobody'), false);
});
test('a fallen Lord leaves a Fragment every time and is written down once, in order', () => {
  const G = load(), d = G.Save.d, w = {}; for (const k of ['merrow', 'hale', 'merrow']) G.lordDown({ lord: k, x: 0, y: 0 }, w); assert.equal(d.felled.join(), 'merrow,hale'); assert.equal(d.fragm.merrow, 2); assert.equal(d.fragm.hale, 1); assert.equal(w.done, 1);
  G.set({ marks: { seal: 1 }, lucky: true }); G.lordDown({ lord: 'hale', x: 0, y: 0 }, w); assert.equal(d.fragm.hale, 3);
});
