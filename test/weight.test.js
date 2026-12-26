// Carried shards, rests, Weight and the Remnant: what a fall costs, and what the Remnant wears.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const load = () => vm.runInNewContext(`const Save = { d: { cls: 'warden', shards: 100, way: null, ch: {} }, write() {} }, NAMES = { osmer: {}, molten: { el: 'molten' } }, locked = it => !!(it.cor || it.crk), LESSONS = {}, GO = {}, toast = () => {}, fmt = String, atl = () => 0, atlNow = () => 0;
  let run = null, P = { x: 0, y: 0, cls: 'warden', st: {}, kit: ['flail', 'well', null, null, 'rush'], rank: [1, 2, 0, 0, 1], gemx: [{}, { wide: 3 }, {}, {}], nm: { g: 'osmer', l: 'molten' }, gear: {} }, names = { g: 'osmer', l: 'molten', gd: 5, ld: 5 }; const carved = () => names, hero = c => Save.d.ch[c] || (Save.d.ch[c] = {}), SLOTS = ['weapon', 'ring'], itemScore = it => it.v, isAff = a => a.length > 2, itemStats = it => it.stats, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), affixMax = () => 2, recalc = () => {}, gainSk = () => {}, CLASSES = { warden: {}, bell: {} }, FOES = {}, AI = {};
  const word = () => false, wordOn = () => false, isGilt = (it, a) => !!it.gilt && it.gilt.includes(a[0]), MATS = {}, matOf = id => id[0] === 'c' ? { n: id, chase: 1 } : null, rand = () => 0, teach = () => {}, addMat = (k, n = 1) => { bankd[k] = (bankd[k] || 0) + n; }, bankd = Save.d.bankd = {}; let orbs = [];
  ${src('04n_chase.js')}
  ${src('07f_weight.js').replace(/^function fallSpot\(x, y, away = 0\) \{[\s\S]*?^\}/m, 'function fallSpot(x, y) { return { x, y }; }')}
  ${src('02u_skins.js')}
  ${src('06b_remnant.js')}
  ({ d: Save.d, enter(left = 1, t = 4) { Save.d.way = Save.d.way || { m: { t } }; Save.d.way.left = left; P.cls = Save.d.cls; run = { mode: 'map', cls: Save.d.cls, hand: takeHand(Save.d.way) }; }, name(n) { names = n; }, P, seeLook, lookWorth, fragPlace, setFrag, PAST, fallInMap, gainChase, bankCarried, closeWay, handWeight, weightHere, loadHere, weightHaste, weightPay, stoneRests, restsLeft, stoneRoom, carrying })`, { console });

test('Weight: 2 a cut for small names, 5 for great ones', () => { const G = load(); assert.equal(G.handWeight({ g: 'osmer', l: 'molten', gd: 5, ld: 5 }), 35); assert.equal(G.handWeight({ g: null, l: 'molten', gd: 1, ld: 3 }), 6); assert.equal(G.handWeight({ g: null, l: null, gd: 1, ld: 1 }), 0); });
test('at 100: 25% faster, half as many shards again, six rests', () => { const G = load(); assert.equal(G.weightHaste(100), 1.25); assert.equal(G.weightPay(100, 0), 0.5); assert.equal(G.weightPay(100, 1), 0.625); assert.deepEqual([0, 24, 25, 100].map(G.stoneRests), [2, 2, 3, 6]); });
test('names are fixed when the way is first entered, for each hero', () => { const G = load(); G.enter(); G.name({ g: null, l: null, gd: 1, ld: 1 }); G.enter(); assert.equal(G.weightHere(), 35); G.d.cls = 'bell'; G.enter(); assert.equal(G.weightHere(), 0); });
test('a fall leaves carried shards with a Remnant, and a second fall loses them', () => {
  const G = load(); G.enter(2); G.d.way.carry = 30; G.fallInMap(); assert.equal(G.d.way.fell.v, 30); assert.equal(G.carrying(), 0); assert.equal(G.loadHere(), 55); assert.equal(G.weightHere(), 35); G.d.way.carry = 5; G.fallInMap(); assert.equal(G.d.way.fell.v, 5); assert.equal(G.d.shards, 100);
});
test('a Remnant left behind in a closed map waits for the next one', () => { const G = load(); G.enter(0); G.d.way.carry = 30; G.fallInMap(); G.closeWay(); assert.equal(G.d.way, null); assert.equal(G.d.shards, 100); assert.equal(G.d.past.v, 30); assert.equal(G.d.past.t, 4); assert.equal(G.d.ch.warden.top.length, 1); });
test('it wears the best of the map, whatever was worn at the end', () => {
  const G = load(), it = v => ({ v, stats: [['dmg', 1], ['crit', 2, 0.7]] }); G.P.gear = { weapon: it(300), ring: it(200) }; G.enter(2); G.seeLook(); const best = G.d.way.look.warden.s; G.P.gear = { weapon: it(5) }; G.P.kit = ['flail', null, null, null, 'rush']; G.P.gemx = [{}, {}, {}, {}]; G.fallInMap();
  assert.equal(G.d.way.fell.l.s, best); assert.equal(G.d.way.fell.l.kit[1], 'well'); assert.equal(G.d.way.fell.l.gems[1].wide, 3); assert.equal(G.d.way.fell.k, 1);
});
test('a whole map in rags makes a Remnant worth nothing extra', () => { const G = load(); G.d.ch.warden = { top: [900, 1000] }; assert.equal(G.lookWorth({ c: 'warden', s: 300 }), 0); assert.equal(G.lookWorth({ c: 'warden', s: 950 }), 1); });
test('erasing costs 50 and 15 a tier', () => { const G = load(); assert.equal(G.PAST.erase(16), 290); });
test('a fragment fills free room, betters its own affix, or takes the weakest place', () => {
  const G = load(), q = { slot: 'ring', a: ['hp', 9, 0.8] }, it = (...a) => ({ slot: 'ring', stats: [['crit', 4], ...a] }); assert.equal(G.fragPlace(q, it(['dmg', 1, 0.5])), 2); assert.equal(G.fragPlace(q, it(['hp', 1, 0.5])), 1); assert.equal(G.fragPlace(q, it(['hp', 1, 0.9])), -1); assert.equal(G.fragPlace(q, it(['dmg', 1, 0.5], ['area', 1, 0.2])), 2);
  assert.equal(G.fragPlace(q, { slot: 'weapon', stats: [] }), -1); assert.equal(G.fragPlace(q, Object.assign(it(), { cor: 1 })), -1); G.d.frags = [q]; const r = it(); assert.ok(G.setFrag(0, r)); assert.equal(r.stats[1][0], 'hp'); assert.equal(G.d.frags.length, 0);
});
test('the stone stands halfway, and never in the guardian\'s hall', () => {
  const G = load(); for (let n = 2; n < 14; n++) { const r = Array.from({ length: n }, (_, i) => ({ i, links: [] })); for (let i = 1; i < n; i++) { r[i].links.push(r[i - 1]); r[i - 1].links.push(r[i]); } const s = G.stoneRoom(r[0], r[n - 1]); assert.equal(s.i, Math.floor((n - 1) / 2)); }
});
test('what is rare is carried like shards: banked, taken by a Remnant, and lost with a second fall', () => {
  const G = load(); G.enter(3); G.gainChase('cA'); G.gainChase('cA'); G.gainChase('cB'); assert.deepEqual(plainly(G.d.bankd), {}); G.bankCarried(); assert.deepEqual(plainly(G.d.bankd), { cA: 2, cB: 1 }); assert.ok(!G.d.way.hold);
  G.gainChase('cA'); G.fallInMap(); assert.deepEqual(plainly(G.d.way.fell.hold), { cA: 1 }); assert.ok(!G.d.way.hold); G.closeWay(); assert.deepEqual(plainly(G.d.past.hold), { cA: 1 }, 'it goes along to the next map'); assert.equal(G.d.bankd.cA, 2);
  G.enter(1); G.fallInMap(); assert.ok(!G.d.way.fell.hold && !G.d.past); G.d.way.done = 1; G.gainChase('cB'); assert.equal(G.d.bankd.cB, 2, 'safe at once when the map is finished');
});
const plainly = v => JSON.parse(JSON.stringify(v));
