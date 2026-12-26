// Unerased items: two for each slot, each with a picture and a rule, found only at the last Depth, and a keeper that cannot fall at once.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), all = () => fs.readdirSync(path.join(__dirname, '..', 'src')).filter(f => f.endsWith('.js')).map(src);
const load = () => vm.runInNewContext(`const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hypot = Math.hypot, rand = (a, b) => a + (b - a) * 0.5, pick = l => l[0], ON = { dodge: [], stagger: [] }, MATS = {}, CHASE_KEYS = [], LESSONS = {}, SOUNDS = {}, CHASE_USE = {}, SLOTS = ['weapon'];
  let gameT = 100, srcAb = 1, phantom = false, roll = 0; const chance = p => roll < p, firm = e => !!e.boss, isWorn = i => i > 0 && i < 4, isAff = a => a.length > 2, atl = () => 0, onWay = () => ({}), inFight = () => true, ul = () => false, heal = v => { P.hp += v; }, num = () => {}, ringFx = num, flash = num, shake = num, toast = num, teach = num, recalc = it => it, NAMES = { a: {}, b: {}, c: { el: 'x' } }, nameBook = () => ({ a: 1, b: 2, c: 9 }), Snd = { play() {} };
  const addAffix = it => it.stats.push(['q' + it.stats.length, 1, 0.1]), makeItem = (rar, slot) => ({ rar, slot, tor: run.tor, brand: 'crack', brandR: 0, stats: [['dmg', 1]], uniq: 'ward' }), items = [];
  const Save = { d: { tor: { at: 0, top: 0, done: 0 }, atlas: {} } }, run = { tor: 0 }, P = { kit: ['a', 'b', 'c', 'd', 'e'], castN: [1, 1, 0, 1, 1], castT0: [99, 99, 0, 80, 99], cd: [0, 5, 5, 5, 5], hp: 100, vx: 100, vy: 0, st: { maxHp: 100, crit: 2 }, un: {}, brand: {} };
  ${src('02v_torment.js')}\n${src('02w_unerased.js')}\n${src('04r_torment.js')}\n${src('04s_unerased.js')}
  ;({ TOR, UNE, UND, UNERASED, UNE_KEYS, Save, run, P, items, makeUnerased, unDrop, unMult, unHit, unStops, unDeath, torTakes, torLast, tickUnerased, torHp, set: o => { if ('t' in o) gameT = o.t; if ('roll' in o) roll = o.roll; if ('ab' in o) srcAb = o.ab; } })`, { Math, console });
const wear = (G, ...k) => { G.P.un = Object.fromEntries(k.map(q => [q, 1])); return G; };

test('two for each slot, and each has words, a picture and a rule', () => {
  const G = load(), n = {}, art = src('08h_item_art.js'), rules = src('04s_unerased.js') + src('04r_torment.js'); for (const k of G.UNE_KEYS) { const U = G.UNERASED[k]; n[U.slot] = (n[U.slot] || 0) + 1; assert.ok(U.up && U.say && !/undefined|NaN/.test(U.up), k); assert.ok(art.includes(`'une.${k}'`), 'no picture for ' + k); assert.ok(rules.includes(`un('${k}')`), k + ' does nothing'); }
  assert.equal(Object.keys(n).length, 8); assert.ok(Object.values(n).every(v => v === 2));
});
test('they drop at the last Depth and nowhere above it', () => {
  const G = load(), e = { boss: {}, x: 0, y: 0 }; assert.equal(G.UNE.from, G.TOR.max); G.run.tor = G.UNE.from - 1; G.unDrop(e); assert.equal(G.items.length, 0); G.run.tor = G.UNE.from; G.unDrop(e); G.unDrop({ x: 0, y: 0 }); assert.equal(G.items.length, 1); assert.ok(G.Save.d.une[G.items[0].it.une]);
  G.set({ roll: 0.99 }); G.unDrop(e); assert.equal(G.items.length, 1); G.unDrop({ boss: {}, lord: 'unwritten', uber: 1, x: 0, y: 0 }); assert.equal(G.items.length, 2, 'the full reading always leaves one');
});
test('one is as good as gear gets: every affix, high rolls and a Brand', () => { const G = load(), it = G.makeUnerased('page'); assert.equal(it.name, 'The Page With Every Name'); assert.equal(it.tor, 15); assert.equal(it.stats.filter(a => a.length > 2).length, G.UNE.aff); assert.ok(it.stats.slice(1).every(a => a[2] >= G.UNE.roll) && it.brandR >= G.UNE.roll); assert.equal(G.run.tor, 0); });
test('a keeper can only lose health so fast, however hard the blow', () => {
  const G = load(); G.run.tor = 15; const e = { max: 1e6 }, each = 1e6 / G.torLast(); assert.ok(Math.abs(G.torTakes(e, 1e12) - each) < 1); assert.equal(G.torTakes(e, 1e12), 0); G.set({ t: 100.5 }); assert.ok(Math.abs(G.torTakes(e, 1e12) - each / 2) < 1); G.set({ t: 200 }); assert.ok(Math.abs(G.torTakes(e, 1e12) - each) < 1, 'it does not save up'); G.set({ t: 201 }); assert.equal(G.torTakes(e, 5), 5);
});
test('every Depth is harder than the one before', () => { const G = load(), T = G.TOR; for (const l of [T.hp, T.hurt]) { assert.equal(l.length, T.max + 1); assert.equal(l[0], 1); assert.ok(l.every((v, i) => !i || v > l[i - 1])); } });
test('damage rules count only when they should', () => {
  const G = load(), D = G.UND, e = { hp: 10, max: 10, boss: 1 }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ' + b);
  near(wear(G, 'full').unMult(e, {}, true), 1 + D.full.more); near(G.unMult({ hp: 4, max: 10 }, {}, true), 1); near(wear(G, 'page').unMult(e, {}, true), 1 + 2 * D.page.each); near(wear(G, 'roll').unMult(e, {}, true), 1 + 2 * D.roll.each); near(wear(G, 'face').unMult(e, {}, true), 1 + D.face.each); near(G.unMult(e, {}, false), 1); near(wear(G, 'band', 'full').unMult(e, {}, true), (1 + D.band.more) * (1 + D.full.more));
  wear(G, 'first'); for (let i = 0; i < 30; i++) G.unHit(e); near(G.unMult(e, {}, true), 1 + D.first.cut * D.first.top); wear(G, 'signed'); G.set({ ab: 0 }); G.unHit(e); near(G.P.cd[1], 5 - D.signed.cut); near(G.P.cd[4], 5);
});
test('the coat saves once until it is ready again, and the door turns every third blow', () => {
  const G = wear(load(), 'sewn', 'door'); G.P.hp = -5; assert.ok(G.unDeath()); assert.equal(G.P.hp, 35); assert.ok(!G.unDeath()); G.set({ t: 100 + G.UND.sewn.rest + 1 }); assert.ok(G.unDeath()); assert.deepEqual([1, 2, 3, 4].map(() => G.unStops(5, false)).join(), 'false,false,true,false'); assert.ok(!G.unStops(5, true));
});
test('players read Depth and never Torment', () => { for (const s of all()) for (const m of s.replace(/\/\*[\s\S]*?\*\//g, '').match(/\bTorment/g) || []) assert.fail(m); });
