// Damage tallies: blows add up, packs share a number, bosses keep their own, and a number does not run for ever.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', '04k_tally.js'), 'utf8');
const make = () => vm.runInNewContext(`const hypot = Math.hypot, lerp = (a, b, k) => a + (b - a) * k, firm = e => e.boss, Save = { d: { opt: { numbers: true } } };
  ${src}\n;({ TALLY, Save, tally, stepTallies, tallyWord, all: () => tallies })`, { Math });
const foe = (x, o = {}) => ({ x, y: 0, ...o });

test('repeated blows on one foe make one number', () => {
  const G = make(), e = foe(0); for (let i = 0; i < 20; i++) { G.tally(e, 5, i < 5); G.stepTallies(0.05); }
  assert.equal(G.all().length, 1); assert.equal(G.all()[0].sum, 100); assert.equal(G.all()[0].crit, 25);
});
test('a pack shares a number, an elite and a boss keep their own', () => {
  const G = make(); for (let i = 0; i < 12; i++) G.tally(foe(i * 5), 10); G.tally(foe(5, { elite: ['swift'] }), 10); G.tally(foe(5, { boss: {} }), 10);
  assert.deepEqual(Array.from(G.all(), t => t.sum), [120, 10, 10]);
});
test('ordinary foes never show more than the limit, and no damage goes missing', () => {
  const G = make(); for (let i = 0; i < 40; i++) G.tally(foe(i * 500), 10);
  assert.equal(G.all().length, G.TALLY.most); assert.equal(G.all().reduce((a, t) => a + t.sum, 0), 400);
});
test('a number leaves after a pause, and a long fight starts a new one', () => {
  const G = make(), e = foe(0, { boss: {} }); G.tally(e, 10); for (let i = 0; i < 24; i++) G.stepTallies(0.05); assert.equal(G.all().length, 0);
  let most = 0; for (let i = 0; i < 200; i++) { G.tally(e, 10); G.stepTallies(0.05); most = Math.max(most, G.all().length); assert.ok(G.all().every(t => t.sum <= 620)); } assert.equal(most, 2);
});
test('the pack number passes on when its foe dies', () => {
  const G = make(), a = foe(0), b = foe(20); G.tally(a, 10); a.dead = true; G.tally(b, 10); assert.equal(G.all().length, 1); assert.equal(G.all()[0].e, b);
});
test('large numbers are shortened, and the option turns all of it off', () => {
  const G = make(); assert.deepEqual([999.6, 9999, 12345, 99960, 999600, 2.5e6].map(G.tallyWord), ['1000', '9999', '12.3k', '100k', '1.0M', '2.5M']);
  G.Save.d.opt.numbers = false; G.tally(foe(0), 5); assert.equal(G.all().length, 0);
});
