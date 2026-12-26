// Depth, which the code calls tor: how levels open, what they do to foes and gear, and that a Brand counts once for each blow.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), cut = (f, a, b) => { const s = src(f), i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return s.slice(i, j); };
const load = () => vm.runInNewContext(`const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.floor(Math.random() * l.length)], ON = { dodge: [] }, MATS = {}, CHASE_KEYS = [], LESSONS = {}, SOUNDS = {}, CHASE_USE = {}, SLOTS = ['weapon', 'helm', 'ring'];
  const UND = { lit: { part: 0.5 } }, UNE = { stat: 1.2 }, un = () => false, unMult = () => 1; let lucky = true, gameT = 10, srcAb = 0, phantom = false, said = []; const chance = p => p >= 1 || (p > 0 && lucky), firm = e => !!e.boss, isWorn = i => i > 0, borrowed = (a, c) => a !== c, isCarved = () => false, ATLAS = [], Snd = { play() {} }, toast = t => said.push(t), teach = () => {}, recalc = it => it, addMat = (k, n) => { Save.d.mat[k] += n; }, gainSk = () => {}, chaseLeft = k => Save.d.mat[k] > 0;
  const Save = { d: { atlas: {}, mat: { brand: 0 }, tor: { at: 0, top: 0, done: 0 } } }, run = { tor: 0 }, P = { cls: 'a', kit: ['a', 'a', 'b'], gear: {}, hp: 100, moveT: 0, close: 0, st: { maxHp: 100, crit: 1, aspd: 1 } };
  ${src('02v_torment.js')}\n${src('04r_torment.js')}\n${cut('04k_tally.js', 'const tallyWord', '\n')}\n${cut('04m_mend.js', 'function mendTorment', '\n')}
  ;({ TOR, BRANDS, BRAND_KEYS, BRAND, Save, run, P, torTop, torFor, torNeed, torHp, torDone, tormented, brandVal, brandMult, brandItem, canBrand, readBrands, mendTorment, tallyWord, said, set: o => { if ('ab' in o) srcAb = o.ab; if ('lucky' in o) lucky = o.lucky; } })`, { Math, console });

test('Depth opens at a tier 10 map and then one level at a time, up to the last', () => {
  const G = load(); assert.equal(G.torTop(), 0); G.Save.d.atlas.x = 9; assert.equal(G.torTop(), 0);
  G.Save.d.atlas.x = 10; G.torDone({ m: { t: 10 } }, 0); assert.equal(G.Save.d.tor.top, 1); assert.equal(G.said.length, 1); G.torDone({ m: { t: 10 } }, 1); assert.equal(G.said.length, 1);
  G.torDone({ m: { t: 10 }, tor: 1 }, 1); assert.equal(G.Save.d.tor.top, 1, 'tier 10 is too shallow'); assert.equal(G.Save.d.tor.done, 1);
  for (let l = 1; l <= G.TOR.max; l++) G.torDone({ m: { t: G.torNeed(l) }, tor: l }, l); assert.equal(G.Save.d.tor.top, G.TOR.max); assert.equal(G.Save.d.tor.done, G.TOR.max); assert.ok(G.torNeed(G.TOR.max) <= 16);
  G.Save.d.tor.at = 7; assert.equal(G.torFor({ t: 9 }), 0); assert.equal(G.torFor({ t: 10 }), 7);
});
test('an old or broken file gets sound Depth numbers', () => { const G = load(), d = {}; G.mendTorment(d); assert.equal(JSON.stringify(d.tor), '{"at":0,"top":0,"done":0}'); d.tor = { at: 'x', top: 99, done: -3 }; G.mendTorment(d); assert.equal(JSON.stringify(d.tor), '{"at":0,"top":15,"done":0}'); });
test('gear made there keeps its level, and a Mythic always has a Brand', () => { const G = load(); G.run.tor = 6; G.set({ lucky: false }); const m = { rar: 3 }, c = { rar: 0 }; G.tormented(m); G.tormented(c); assert.equal(m.tor, 6); assert.ok(G.BRANDS[m.brand]); assert.equal(c.tor, 6); assert.equal(c.brand, undefined); });
test('two of one Brand count once, different ones multiply, and each waits for its condition', () => {
  const G = load(), it = (brand, brandR, tor = 10) => ({ brand, brandR, tor }); G.P.gear = { weapon: it('plain', 1), helm: it('plain', 0.2), ring: it('fallen', 1) }; G.readBrands();
  assert.equal(G.P.brand.plain, 3); assert.equal(G.P.brand.fallen, 4); assert.equal(G.brandMult({ stagger: 1 }, {}, false), 12); assert.equal(G.brandMult({ stagger: 0 }, {}, false), 3); G.set({ ab: 1 }); assert.equal(G.brandMult({ stagger: 0 }, {}, false), 1);
  G.P.gear = { ring: it('flesh', 1) }; G.readBrands(); G.P.st.maxHp = 1e6; assert.ok(Math.abs(G.brandMult({}, {}, false) - (1 + 1.4 * G.BRAND.cap)) < 1e-9, 'one that grows stops at the cap');
});
test('the iron raises an item, always changes its Brand, and leaves a mirrored one alone', () => {
  const G = load(), it = { rar: 3, cor: 1 }; assert.ok(!G.canBrand(it)); G.Save.d.mat.brand = 40; G.Save.d.tor.done = 4; assert.ok(!G.canBrand({ mir: 1 }));
  for (let i = 0; i < 30; i++) { const was = it.brand; assert.ok(G.brandItem(it)); assert.notEqual(it.brand, was); } assert.equal(it.tor, 4); assert.equal(G.Save.d.mat.brand, 10); it.tor = 9; G.brandItem(it); assert.equal(it.tor, 9, 'never lowers');
});
test('what a blow sets off is worked out without its Brands', () => {
  const s = src('04_combat.js'), h = s.slice(s.indexOf('function hitFoe'), s.indexOf('function killFoe')); assert.ok(h.indexOf('d *= brand') > 0 && h.includes('own = d / brand'));
  for (const f of ['procs', 'kitHit', 'nameHit', 'wordHit', 'oathHit']) assert.ok(h.includes(f + '(e, own'), f); assert.ok(src('04b_depth.js').includes('raw = d / P.st.dmg / brand'));
});
test('large numbers read as thousands, millions, billions and trillions', () => { const G = load(); assert.deepEqual([2.5e6, 1.5e8, 3.25e9, 4.2e11, 2e12].map(G.tallyWord).join(), '2.5M,150M,3.25B,420B,2.00T'); });
