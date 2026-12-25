// Map events: how often they turn up, never two by chance, and the tables they rest on.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const load = (marks = {}) => vm.runInNewContext(`const TAU = Math.PI * 2, T = 48, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), STATS = {}, UNIQUES = {}, LESSONS = {}, GO = {}, MW = 1, MH = 1; let x = 0, run = { floor: 5, tier: 3 }, P = null, L = null; const Save = { d: { sk: {} } };
  ${src('02b_depth_data.js')}
  const atl = k => (${JSON.stringify(marks)})[k] || 0, fated = () => x, skill = id => levelOf(Save.d.sk[id] || 0), skillRate = () => 1, onWay = () => null, gainSk = (id, n) => { Save.d.sk[id] = (Save.d.sk[id] || 0) + n; };
  ${src('07g_events.js')}
  ;({ roll(n, t, w = {}) { x = n; return rollEvents(Object.assign({ m: { t } }, w)); }, addEvent, EVENTS, BORNE, TREE, LIFE, FIGHT, TRAIN, training, giveSkill, PILGRIMS, skill, d: Save.d, XP_AT })`, { console });
const share = (G, t, k) => { let n = 0; for (let i = 0; i < 1000; i++) { const l = G.roll((i + .5) / 1000, t); assert.ok(l.length <= 1); if (l.some(e => e.k === k)) n++; } return n / 1000; };

test('15% of maps have a shrine and 10% the procession, from tier 3, and never both', () => { const G = load(); assert.equal(share(G, 8, 'shrine'), 0.15); assert.equal(share(G, 8, 'walk'), 0.1); assert.equal(share(G, 2, 'walk'), 0); assert.equal(share(G, 1, 'shrine'), 0.15); });
test('Shrine Keeper adds 20 points and takes nothing from the procession', () => { const G = load({ shrine: 1 }); assert.equal(share(G, 8, 'shrine'), 0.35); assert.equal(share(G, 8, 'walk'), 0.1); });
test('a map that is only a hall has none, and a finished one gains none', () => { assert.equal(load({ kings: 1 }).roll(0, 8).length, 0); assert.equal(load().roll(0, 8, { done: 1 }).length, 0); });
test('what a map holds is decided once', () => { const G = load(), w = { m: { t: 8 } }; G.roll(0, 8); const ev = [{ k: 'walk', on: 1 }]; assert.equal(G.roll(0, 8, { ev }), ev); });
test('wax can put a second one in, but not the same twice', () => { const G = load(), w = { m: { t: 8 }, ev: [{ k: 'shrine' }] }; G.addEvent(w, 'walk'); G.addEvent(w, 'walk'); assert.equal(w.ev.map(e => e.k).join(), 'shrine,walk'); });
test('twenty marks for a fallen pilgrim, all real notables or keystones', () => { const G = load(), k = Object.keys(G.BORNE); assert.equal(k.length, 20); for (const id of k) assert.match(G.TREE[id].kind, /note|key/, id); });
test('every life and combat skill has a rate, and a cache stops at three levels', () => {
  const G = load(); for (const id of [...G.LIFE, ...G.FIGHT]) assert.ok(G.training(id, 5) > 50, id); assert.equal(G.LIFE.length, 6);
  G.giveSkill('mining', 1e6, 3); assert.equal(G.skill('mining'), 4); G.d.sk.mining = G.XP_AT[98]; G.giveSkill('mining', 1e9, 3); assert.equal(G.skill('mining'), 99);
});
