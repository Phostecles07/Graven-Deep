// Soul-Binding, Masks and Silence Zones: what may be bound, what it costs, and that the numbers match the design.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const G = vm.runInNewContext(`const SLOTS = ['weapon', 'helm', 'armor', 'ring', 'relic'], LESSONS = {}, EVENTS = {}, GO = {}, ZONE = {}, ON = { dodge: [], stagger: [] }, T = 48, TAU = Math.PI * 2, L = null, run = null, P = null; let lv = 99, sched = [];
  const kin = s => s, famN = () => 0; const Save = { d: { shards: 5000, tonics: { wrath: 2 }, sip: 'wrath', opt: {} } }, me = { gear: {} }, hero = () => me, skill = () => lv, gainSk = () => {}, atl = () => 0, eventHere = () => null;
  ${src('02l_carve.js')}\n${src('02m_masks.js')}\n${src('04g_carve.js').split('/* ---------- Epitaphs')[0]}\n${src('04i_bind.js')}\n${src('07k_masks.js')}\n${src('07l_silence.js')}
  ;({ BINDS, BIND_KEYS, MASKS, MASK, MCAST, HUSH, EVENTS, Save, me, bindOffer, bindBar, bindCost, soulBind, pourTonic, locked, lockWord, doorways, wayTo, SLOTS, set lv(v) { lv = v; } })`, { Math, console, Set, Map });
const item = o => ({ name: 'Rusted Bell', slot: 'ring', rar: 2, lvl: 4, stats: [], ...o });

test('ten lines, two for each slot, and three different ones offered that never change', () => {
  assert.equal(G.BIND_KEYS.length, 10); for (const s of G.SLOTS) assert.equal(G.BIND_KEYS.filter(k => G.BINDS[k].on === s).length, 2, s);
  for (const s of G.SLOTS) for (let n = 0; n < 60; n++) { const it = item({ slot: s, name: 'Item ' + n }), o = [...G.bindOffer(it)]; assert.equal(new Set(o).size, 3); assert.equal(o.filter(k => G.BINDS[k].on === s).length, 2); it.stats.push(['hp', 1]); it.pl = 9; assert.deepEqual([...G.bindOffer(it)], o); }
});
test('binding needs Smithing 60, costs 200 shards a rarity step, and locks the item for good', () => {
  const it = item(); G.lv = 59; assert.match(G.bindBar(it), /Smithing 60/); G.lv = 60; assert.equal(G.bindBar(it), ''); assert.deepEqual([0, 1, 2, 3].map(rar => G.bindCost({ rar })), [200, 400, 600, 800]);
  assert.equal(G.soulBind(it, 'nonsense'), false); const k = G.bindOffer(it)[1], had = G.Save.d.shards; assert.ok(G.soulBind(it, k)); assert.equal(had - G.Save.d.shards, 600); assert.ok(G.locked(it)); assert.match(G.lockWord(it), /Soul-bound/); assert.equal(G.soulBind(it, G.bindOffer(it)[0]), false);
});
test('a corrupted, cracked or Ultra item cannot be bound, and nobody can bind on credit', () => {
  for (const o of [{ cor: 1 }, { crk: 1 }, { ult: 'cup' }]) assert.notEqual(G.bindBar(item(o)), ''); G.Save.d.shards = 599; assert.match(G.bindBar(item()), /enough/); G.Save.d.shards = 5000;
});
test('with the helm line one tonic is drunk on two entries', () => {
  const D = G.Save.d; assert.equal(G.pourTonic(), 'wrath'); assert.equal(D.tonics.wrath, 1); assert.equal(D.sipLeft, undefined); G.me.gear.helm = { bind: 'sip' };
  assert.equal(G.pourTonic(), 'wrath'); assert.equal(D.tonics.wrath, 0); assert.equal(G.pourTonic(), 'wrath'); assert.equal(D.tonics.wrath, 0); assert.equal(G.pourTonic(), null);
});
test('eight Masks, each with an attack and a dash, and the events keep their share of the odds', () => {
  assert.equal(Object.keys(G.MASKS).length, 8); for (const k in G.MASKS) { assert.equal(typeof G.MCAST[k].a, 'function', k); assert.equal(typeof G.MCAST[k].d, 'function', k); }
  assert.equal(G.EVENTS.mask.odds(), 0.08); assert.equal(G.EVENTS.mask.from, 3); assert.equal(G.EVENTS.hush.odds(), 0.1); assert.equal(G.EVENTS.hush.from, 5); assert.equal(G.HUSH.blow, 60); assert.equal(G.MASK.top, 50);
});
test('a room gets one arch for each opening', () => {
  const r = { x0: 10, x1: 20, y0: 10, y1: 20, doors: [[14, 9], [15, 9], [16, 9], [21, 12], [21, 13], [21, 14], [21, 18]] }, l = G.doorways(r);
  assert.equal(l.length, 3); assert.deepEqual([l[0].x, l[0].y], [15.5 * 48, 9.5 * 48]); assert.equal(l[1].x, 21.5 * 48);
});
