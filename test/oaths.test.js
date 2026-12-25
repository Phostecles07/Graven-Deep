// Oaths: the data is complete, and when they and their notables open.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)); let run = null, P = null, carved = 0, wins = 0, lastWins = () => wins, wearsUlt = () => false, oathTwo = () => null, isWorn = i => i > 0 && i !== 4, epiOn = () => false, hub = true, castShare = 1, gameT = 0; const h = { lvl: 60 }, hero = () => h, Save = { d: { cls: 'chrono', mapsOpen: 1, shards: 1000, felled: [], fragm: {} } }, ON = { dodge: [], stagger: [] }, ZONE = {}, CAST = {}, ELITE = {}, BEAT = 1, inHub = () => hub, carvedCount = () => carved, computeStats = () => {};
  ${['02k_oaths.js', '05f_oaths.js'].map(src).join('\n')}
  ;({ OATHS, OATH_COST, ELITE, h, Save, oathsOf, oathOpen, oathPlaces, oathWaiting, oathPrice, vowsOf, swear, vow, oathBag, oathMore, set: o => { if ('carved' in o) carved = o.carved; if ('wins' in o) wins = o.wins; if ('P' in o) P = o.P; if ('out' in o) { hub = !o.out; run = o.out ? {} : null; } } })`, { Math, console });

test('three Oaths for each hero, each with a rule, a sign and four notables', () => {
  const G = load(); for (const c of ['chrono', 'warden', 'blight', 'bell', 'lamp', 'scriv', 'cutter']) assert.equal(G.oathsOf(c).length, 3, c); assert.equal(Object.keys(G.OATHS).length, 21);
  for (const O of Object.values(G.OATHS)) { assert.ok(O.n && O.core && O.ic, O.id); assert.equal(Object.keys(O.nt).length, 4, O.id); for (const k in O.nt) assert.ok(O.nt[k][0] && O.nt[k][1], `${O.id}.${k}`); }
});
test('every notable has a rule, and every rule asks for a notable that exists', () => {
  const G = load(), dir = path.join(__dirname, '..', 'src'), all = fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== '02k_oaths.js').map(src).join('\n'), asked = new Set([...all.matchAll(/\boa\('([a-z.]+)'\)/g)].map(m => m[1]));
  for (const k in G.OATHS) for (const n in G.OATHS[k].nt) assert.ok(asked.has(`${k}.${n}`), `${k}.${n} does nothing`); for (const q of asked) { const [k, n] = q.split('.'); assert.ok(G.OATHS[k] && (!n || G.OATHS[k].nt[n]), q); }
  const past = src('06b_remnant.js').split('const PAST_OATH')[1]; for (const k in G.OATHS) assert.match(past, new RegExp(`\\n  ${k}: \\{`), `a Remnant ignores ${k}`);
});
test('it opens at level 40 once the Atlas is open, for your own hero only', () => {
  const G = load(); G.h.lvl = 39; assert.equal(G.swear('sundial'), false); G.h.lvl = 40; G.Save.d.mapsOpen = 0; assert.equal(G.swear('sundial'), false); G.Save.d.mapsOpen = 1; assert.equal(G.swear('maw'), false); assert.equal(G.oathWaiting(), true); assert.equal(G.swear('sundial'), true); assert.equal(G.oathWaiting(), false);
});
test('notables open at 20 names, with the first Lord beaten and with the Unwritten beaten, and never a fourth', () => {
  const G = load(); G.swear('sundial'); for (const [n, felled, vowed, want, wins = 0, vowed3 = 0] of [[19, [], 0, 0], [20, [], 0, 1], [100, [], 0, 1], [20, ['hale'], 0, 2], [20, ['hale', 'isham'], 0, 2], [50, [], 1, 2], [20, ['hale'], 0, 3, 1], [80, ['hale'], 0, 3, 0, 1], [100, ['hale', 'isham'], 1, 3, 4, 1]]) { G.set({ carved: n, wins }); Object.assign(G.Save.d, { felled, vowed, vowed3 }); assert.equal(G.oathPlaces(), want, `${n} ${felled} ${vowed}`); }
  assert.ok(G.vow('noon') && G.vow('shadow') && G.vow('gnomon')); assert.equal(G.vow('equinox'), false); assert.equal(G.vow('late'), false, 'not from another Oath'); assert.deepEqual(Object.keys(G.oathBag(G.h)), ['sundial', 'sundial.noon', 'sundial.shadow', 'sundial.gnomon']);
});
test('the first change is free, later ones cost shards and a Fragment, and picks are kept for each Oath', () => {
  const G = load(); G.Save.d.felled = ['hale']; G.set({ carved: 80, wins: 1 }); G.swear('sundial'); G.vow('noon'); assert.equal(G.swear('second'), true); assert.equal(G.Save.d.shards, 1000); assert.equal(G.vowsOf('second').length, 0); assert.equal(G.oathPrice(), G.OATH_COST); assert.equal(G.swear('sundial'), false, 'no Fragment'); G.Save.d.fragm = { hale: 1, isham: 2 }; assert.equal(G.swear('sundial'), true); assert.equal(JSON.stringify(G.Save.d.fragm), '{"hale":1,"isham":1}', 'the kind held most'); assert.equal(G.Save.d.shards, 1000 - G.OATH_COST); assert.equal(G.vowsOf('sundial')[0], 'noon');
  G.Save.d.shards = G.OATH_COST - 1; assert.equal(G.swear('rewind'), false); assert.equal(G.h.oath, 'sundial');
});
test('out in a map an Oath cannot be changed and a pick cannot be dropped, but an empty place can be filled', () => {
  const G = load(); G.Save.d.felled = ['hale']; G.set({ carved: 50, out: true }); assert.equal(G.swear('sundial'), true, 'a first Oath can be sworn anywhere'); assert.equal(G.swear('second'), false); assert.equal(G.vow('noon'), true); assert.equal(G.vow('noon'), false); assert.equal(G.vow('gnomon'), true);
});
test('bonuses to damage add up instead of multiplying, and no Oath means no change', () => {
  const G = load(); G.set({ P: { oath: null } }); assert.equal(G.oathMore({}, {}), 1); G.set({ P: { oath: { mire: 1, 'moth.dust': 1 } } }); assert.ok(Math.abs(G.oathMore({ mire: 10, blind: 1 }, {}) - 1.85) < 1e-9);
  assert.ok(G.ELITE.struck && !Object.keys(G.ELITE).includes('struck'), 'an elite never rolls Struck');
});
