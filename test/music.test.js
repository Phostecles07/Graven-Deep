// The soundtrack: every recording is there and long enough for its loop, and every moment asks for the right one.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const code = fs.readFileSync(path.join(__dirname, '..', 'src', '01c_music.js'), 'utf8'), dir = path.join(__dirname, '..', 'game', 'music');
const load = () => vm.runInNewContext(`let run = null, L = null, P = { x: 0, y: 0 }, foes = [], fighting = false; const UI = { open: null }, Film = { on: null }, Card = { t: '' }, Save = { d: {} }, ENDINGS = { all: { n: 'The Reading' } }, location = { protocol: 'https:' }, performance = { now: () => 0 };
  const inHub = () => !!run && run.mode === 'hub', inFight = () => !!L.locked || fighting, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); ${code}
  ;({ TUNES, STINGS, Music, UI, Film, Card, Save, now: tuneNow, next: tuneNext, set: o => { if ('run' in o) run = o.run; if ('L' in o) L = o.L; if ('foes' in o) foes = o.foes; if ('dead' in o) P.dead = o.dead; if ('fight' in o) fighting = o.fight; } })`, { Math });
const seconds = f => { const b = fs.readFileSync(path.join(dir, f + '.mp3')); return b.length * 8 / 160000; }; // all are 160 kbit/s

test('every recording is there, and runs at least 0.4 s past its loop', () => {
  const G = load(), want = Object.values(G.STINGS); for (const [f, d, two] of Object.values(G.TUNES)) for (const n of two ? [f, f + '-fight'] : [f]) { want.push(n); assert.ok(seconds(n) > d + 0.4, n); }
  assert.deepEqual(fs.readdirSync(dir).sort(), want.map(n => n + '.mp3').sort());
});
test('menus, the Sanctuary and the Atlas', () => {
  const G = load(); for (const s of ['title', 'files', 'hub']) { G.UI.open = s; assert.equal(G.now(), 'title'); } G.UI.open = 'maps'; assert.equal(G.now(), 'atlas');
  G.set({ run: { mode: 'hub' }, L: {} }); assert.equal(G.now(), 'atlas'); G.UI.open = 'bag'; assert.equal(G.now(), 'hub'); G.Film.on = 'intro'; assert.equal(G.now(), null);
});
test('places by chapter, and the bottom from tier 11 down', () => {
  const G = load(); ['ruins', 'ruins', 'ledgers', 'ledgers', 'hall'].forEach((k, bi) => { G.set({ run: { mode: 'story' }, L: { bi } }); assert.equal(G.now(), k); });
  G.set({ run: { mode: 'map', map: { t: 10 } }, L: { bi: 0 } }); assert.equal(G.now(), 'ruins'); G.set({ run: { mode: 'map', map: { t: 11 } } }); assert.equal(G.now(), 'hall'); G.set({ run: { mode: 'pit', map: { t: 2 } } }); assert.equal(G.now(), 'hall');
  G.set({ dead: true }); assert.equal(G.now(), null);
});
test('named fights', () => {
  const G = load(), L = { bi: 0, locked: { type: 'boss' } }, at = boss => { G.set({ run: { mode: 'map', map: { t: 16 }, boss }, L }); return G.now('hale'); };
  assert.equal(at({}), 'keeper'); assert.equal(at({ guard: 'ore' }), 'keeper'); assert.equal(at({ guard: 'ringer' }), 'ringer'); for (const k of ['hale', 'corvane', 'isham', 'merrow']) assert.equal(at({ lord: k }), k);
  [0, 1, 2].forEach(p => assert.equal(at({ lord: 'unwritten', phase: p }), 'page' + (p + 1))); assert.equal(at(null), 'hale'); // it plays on until the doors open
  G.set({ L: { bi: 0, locked: { type: 'fight' } } }); assert.equal(G.now(), 'hall'); G.set({ L: { bi: 0, locked: null, duel: {} } }); assert.equal(G.now(), 'duel');
  G.set({ foes: [{ boss: {}, wait: true, lord: 'isham' }] }); assert.equal(G.next(), 'isham');
});
test('The Reading: endings, and the hall once the Unwritten has fallen', () => {
  const G = load(); G.set({ run: { mode: 'story' }, L: { bi: 4 } }); G.UI.open = 'story'; assert.equal(G.now(), 'hall'); G.Card.t = 'The Reading'; assert.equal(G.now(), 'reading'); G.UI.open = null;
  G.set({ run: { mode: 'map', map: { t: 16, lord: 'unwritten' } } }); assert.equal(G.now(), 'hall'); G.Save.d.way = { done: 1 }; assert.equal(G.now(), 'reading');
});
test('beside a namestone where the hero has rested, the Sanctuary is heard', () => {
  const G = load(), L = { bi: 0 }; G.set({ run: { mode: 'story' }, L }); G.Music.rest({ x: 50, y: 0 }); assert.equal(G.now(), 'hub'); G.set({ fight: true }); assert.equal(G.now(), 'ruins'); G.set({ fight: false, L: { bi: 0 } }); assert.equal(G.now(), 'ruins');
});
