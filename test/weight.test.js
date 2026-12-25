// Carried shards, rests and Weight: nothing is lost, and names are fixed once a map is open.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const load = () => vm.runInNewContext(`const Save = { d: { cls: 'warden', shards: 100, way: null }, write() {} }, NAMES = { osmer: {}, molten: { el: 'molten' } }, LESSONS = {}, GO = {}, toast = () => {}, fmt = String, atl = () => 0, atlNow = () => 0;
  let run = null, P = { x: 0, y: 0 }, names = { g: 'osmer', l: 'molten', gd: 5, ld: 5 }; const carved = () => names;
  ${src('07f_weight.js').replace(/^function fallSpot\(x, y\) \{[\s\S]*?^\}/m, 'function fallSpot(x, y) { return { x, y }; }')}
  ({ d: Save.d, enter(left = 1) { Save.d.way = Save.d.way || {}; Save.d.way.left = left; run = { mode: 'map', cls: Save.d.cls, hand: takeHand(Save.d.way) }; }, name(n) { names = n; }, fallInMap, bankCarried, closeWay, handWeight, weightHere, loadHere, weightHaste, weightPay, stoneRests, restsLeft, stoneRoom, carrying })`, { console });

test('Weight: 2 a cut for small names, 5 for great ones', () => { const G = load(); assert.equal(G.handWeight({ g: 'osmer', l: 'molten', gd: 5, ld: 5 }), 35); assert.equal(G.handWeight({ g: null, l: 'molten', gd: 1, ld: 3 }), 6); assert.equal(G.handWeight({ g: null, l: null, gd: 1, ld: 1 }), 0); });
test('at 100: 25% faster, half as many shards again, six rests', () => { const G = load(); assert.equal(G.weightHaste(100), 1.25); assert.equal(G.weightPay(100, 0), 0.5); assert.equal(G.weightPay(100, 1), 0.625); assert.deepEqual([0, 24, 25, 100].map(G.stoneRests), [2, 2, 3, 6]); });
test('names are fixed when the way is first entered, for each hero', () => { const G = load(); G.enter(); G.name({ g: null, l: null, gd: 1, ld: 1 }); G.enter(); assert.equal(G.weightHere(), 35); G.d.cls = 'bell'; G.enter(); assert.equal(G.weightHere(), 0); });
test('falling leaves shards behind, and a second fall adds to them', () => {
  const G = load(); G.enter(2); G.d.way.carry = 30; G.fallInMap(); assert.equal(G.d.way.fell.v, 30); assert.equal(G.carrying(), 0); assert.equal(G.loadHere(), 55); assert.equal(G.weightHere(), 35); G.d.way.carry = 5; G.fallInMap(); assert.equal(G.d.way.fell.v, 35); assert.equal(G.d.shards, 100); G.closeWay(); assert.equal(G.d.shards, 135); assert.equal(G.d.way, null);
});
test('on the last entry shards come home at once', () => { const G = load(); G.enter(0); G.d.way.carry = 30; G.fallInMap(); assert.equal(G.d.shards, 130); assert.ok(!G.d.way.fell); });
test('the stone stands halfway, and never in the guardian\'s hall', () => {
  const G = load(); for (let n = 2; n < 14; n++) { const r = Array.from({ length: n }, (_, i) => ({ i, links: [] })); for (let i = 1; i < n; i++) { r[i].links.push(r[i - 1]); r[i - 1].links.push(r[i]); } const s = G.stoneRoom(r[0], r[n - 1]); assert.equal(s.i, Math.floor((n - 1) / 2)); }
});
