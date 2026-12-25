// The Chisel Bench and the Map Draughts: fair odds, the same result after a reload, and items that keep to their rules.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const items = cut(src('04b_depth.js'), 'const affixMax', '/* ---------- Tonics'), maps = src('07b_campaign.js'), names = cut(src('05c_fusions.js'), 'const has = k', '/** What the ward takes');
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1)), pick = l => l[Math.floor(Math.random() * l.length)], chance = p => Math.random() < p, shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = randi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02j_ultras.js', '02l_carve.js', '02h_atlas.js'].map(src).join('\n')}
  const kin = s => s, slotShare = () => 1, implicitOf = it => IMPLICIT[it.slot], isBase = () => false, carveUp = () => 1, epiNum = (k, w) => EPI[w];
  let lv = 1, steady = false, P = null, run = null; const h = { gear: {}, camp: { epi: {} } }, hero = () => h, Save = { d: { fate: 12345, mat: {}, ch: { chrono: h }, maps: [], wall: {}, way: null, atree: [] }, up: () => 0 }, book = { marrec: 1, quill: 4, hasted: 2, vampiric: 1 };
  const skill = () => lv, skillVal = () => 0, atl = () => 0, atlNow = k => k === 'steady' && steady, mat = k => Save.d.mat[k] || 0, addMat = (k, n = 1) => { Save.d.mat[k] = mat(k) + n; }, spareMats = () => {}, gainSk = () => {}, questEvent = () => {}, itemScore = () => 0, nameBook = () => book, word = () => false, wordOn = () => false, wordFlasks = () => 0, namesHeld = () => Object.keys(book), nameDepth = k => DEPTH_AT.filter(n => (book[k] || 0) >= n).length, ON = { dodge: [] }, cupHas = () => false, carved = () => ({ g: 'marrec', l: null, gd: 1, ld: 1, x: overNames(h, 'marrec', null) }), Snd = { play() {} }, mm = () => 0, bank = () => {}, orbs = [];
  ${items}\n${cut(maps, 'function seeded', '/** A hero\'s place')}\n${src('04g_carve.js')}\n${src('04h_draughts.js')}\n${names}\n${src('07d_atlas.js')}\n${cut(maps, 'const MAPS_MAX', '/** The way keeps the Atlas Tree')}
  ;({ h, Save, EPIS, EPI_KEYS, DRAUGHTS, OVER, CRAFT, craft, recalc, itemStats, overOdds, overCarve, overBar, overNames, overPicks, cutEpi, epiBar, rubStones, epiFits, locked, canTemper, has, nameK, nameShare, makeMap, mapMods, pour, canPour, mix, canMix, ATLAS, set: o => { if ('lv' in o) lv = o.lv; if ('steady' in o) steady = o.steady; if ('P' in o) P = o.P; } })`, { console });
const plain = v => JSON.parse(JSON.stringify(v)), relic = (G, more) => G.recalc(Object.assign({ slot: 'relic', rar: 2, pl: 10, name: 'x', epi: 'joan', stats: [['cdr', 1], ['dmg', 1, 0.5], ['hp', 1, 0.5], ['crit', 1, 0.5]] }, more));

test('ten Epitaphs, one for each stone', () => { const G = load(); assert.equal(G.EPI_KEYS.length, 10); for (const s of ['helm', 'armor', 'ring', 'relic']) assert.ok(G.EPI_KEYS.filter(k => G.epiFits(k, s)).length >= 3, s); assert.ok(!G.EPI_KEYS.some(k => G.epiFits(k, 'weapon'))); });
test('Over-Carving: the shown odds are the real ones over 10,000 tries', () => {
  for (const [lv, steady, want] of [[1, false, [0.45, 0.35, 0.2]], [99, false, [0.65, 0.2, 0.15]], [99, true, [0.73, 0.12, 0.15]]]) {
    const G = load(); G.set({ lv, steady }); const o = G.overOdds(), got = { hold: 0, crack: 0, blank: 0 }; [o.hold, o.crack, o.blank].forEach((v, i) => assert.ok(Math.abs(v - want[i]) < 1e-9)); G.Save.d.mat.chisel = 30000;
    for (let i = 0; i < 10000; i++) got[G.overCarve(relic(G), 'quill')]++; assert.equal(G.Save.d.mat.chisel, 0); ['hold', 'crack', 'blank'].forEach((k, i) => assert.ok(Math.abs(got[k] / 10000 - want[i]) < 0.015, `${k} ${got[k]}`));
  }
});
test('loading the save again gives the same results in the same order', () => { const go = () => { const G = load(); G.Save.d.mat.chisel = 300; return Array.from({ length: 100 }, () => G.overCarve(relic(G), 'quill')).join(); }, a = go(); assert.equal(a, go()); assert.ok(/hold/.test(a) && /crack/.test(a) && /blank/.test(a)); });
test('each end does what it says', () => {
  const G = load(), seen = {}; G.Save.d.mat = { chisel: 999, graft: 9, ember: 9, dust: 9, kindle: 9, ore0: 9, scrap: 9 }; while (Object.keys(seen).length < 3) { const it = relic(G), base = it.stats[0][1], r = G.overCarve(it, 'quill'); seen[r] = [it, base]; }
  const [held] = seen.hold, [bad] = seen.crack, [bare, was] = seen.blank; assert.equal(held.over, 'quill'); assert.equal(held.stats.length, 4); assert.ok(G.craft('dust', held)); assert.ok(G.overBar(held));
  assert.ok(!bad.over && bad.epi === 'joan' && G.locked(bad)); for (const k in G.CRAFT) assert.equal(G.craft(k, bad), false); assert.equal(G.canTemper(bad, 0), false); assert.ok(G.epiBar(bad, 'joan')); assert.ok(G.overBar(bad));
  assert.equal(bare.stats.length, 1); assert.ok(!bare.epi && !bare.over); assert.ok(Math.abs(bare.stats[0][1] / was - 1.6) < 0.12); assert.ok(G.overBar(bare)); for (let i = 0; i < 3; i++) assert.ok(G.craft('graft', bare)); assert.equal(G.craft('graft', bare), false); G.craft('ember', bare); G.craft('kindle', bare); assert.equal(bare.stats.length, 4, 'never more than three affixes');
  assert.equal(G.overCarve(relic(G, { epi: undefined }), 'quill'), null, 'needs an Epitaph'); assert.equal(G.overCarve(relic(G, { ult: 'cup' }), 'quill'), null); assert.equal(G.overCarve(relic(G), 'marrec'), null, 'already on the weapon'); assert.equal(G.overCarve(relic(G), 'osmer'), null, 'not held'); G.Save.d.mat.chisel = 2; assert.equal(G.overCarve(relic(G), 'quill'), null);
});
test('two extra names work at once, at 60%, and never one twice', () => {
  const G = load(); G.h.gear = { weapon: { over: 'marrec' }, helm: { over: 'quill' }, armor: { over: 'quill' }, ring: { over: 'hasted' }, relic: { over: 'vampiric' } }; const x = plain(G.overNames(G.h, 'marrec', null)); assert.deepEqual(x, { quill: 3, hasted: 2 });
  G.set({ P: { nm: { g: 'marrec', l: null, gd: 1, ld: 1, x } } }); assert.equal(G.nameK('marrec'), 1); assert.ok(Math.abs(G.nameK('quill') - 1.5 * 0.6) < 1e-9); assert.ok(G.has('hasted') && !G.has('vampiric')); assert.deepEqual(plain(G.overPicks()), []);
});
test('Epitaphs need the stone read, a rubbing and a chisel', () => {
  const G = load(), M = G.Save.d.mat, it = relic(G, { epi: undefined }); M.chisel = 5; assert.ok(!G.cutEpi(it, 'little')); G.h.camp.epi = { 0: 1, 3: 1, 9: 1 }; assert.equal(G.rubStones().length, 3); assert.equal(G.rubStones().length, 0, 'once each'); assert.ok(G.cutEpi(it, 'little')); assert.deepEqual([M.chisel, M.rub_little, it.epi], [4, 0, 'little']); assert.ok(!G.cutEpi(it, 'masons'));
  const v = plain(G.itemStats(it)); assert.ok(!G.cutEpi(it, 'hand', 'luck')); assert.ok(G.cutEpi(it, 'hand', 'dmg')); assert.equal(G.itemStats(it)[1][1], Math.round(it.stats[1][1] * 1.5)); assert.equal(G.itemStats(it)[2][1], v[2][1]);
});
test('draughts: one for each map, and the Black Draught keeps every line', () => {
  const G = load(), d = G.Save.d; G.set({ lv: 79 }); d.mat = { herb4: 600, sigil: 60 }; assert.ok(!G.mix('black')); G.set({ lv: 80 }); for (let i = 0; i < 60; i++) assert.ok(G.mix('black')); assert.deepEqual([d.mat.herb4, d.mat.sigil], [240, 0]); assert.ok(!G.canMix('black'));
  for (let i = 0; i < 60; i++) { const m = G.makeMap(8, 2), had = m.m.slice(); assert.ok(G.pour('black', m)); assert.ok(m.cor); const now = G.mapMods(m); for (const k of had) assert.ok(now.includes(k)); assert.equal(new Set(now).size, now.length); }
  d.pour = { tea: 2, black: 1 }; const m = G.makeMap(3, 0); assert.ok(G.pour('tea', m)); assert.ok(!G.pour('tea', m)); m.d = null; m.cor = 1; assert.ok(!G.pour('black', m)); assert.ok(G.canPour('tea', m));
});
test('First Ink makes the next cut hold, whatever the odds, and is used up', () => {
  for (let f = 1; f < 40; f++) { const G = load(); G.Save.d.fate = f * 991; G.set({ lv: 1 }); const it = relic(G); G.h.gear = { weapon: { slot: 'weapon' }, relic: it }; Object.assign(G.Save.d.mat, { chisel: 9, firstink: 1 }); assert.equal(G.overCarve(it, 'quill', true), 'hold'); assert.equal(G.Save.d.mat.firstink, 0); assert.equal(it.over, 'quill'); assert.equal(G.Save.d.mat.chisel, 9 - G.OVER.cost); const b = relic(G); assert.equal(G.overCarve(b, 'quill', true), null, 'no ink left'); }
});
