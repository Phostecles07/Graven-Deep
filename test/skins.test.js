// Skins: every hero has two, each has a model, and a pick is kept per hero and changes nothing else.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const names = { chrono: 1, warden: 1, blight: 1, bell: 1, lamp: 1, scriv: 1, cutter: 1 };
const load = () => vm.runInNewContext(`const CLASSES = {}; for (const k of ${JSON.stringify(Object.keys(names))}) CLASSES[k] = { name: k }; const P = { cls: 'lamp' }, Save = { d: { cls: 'lamp', ch: {} }, write() {} }, hero = c => Save.d.ch[c] || (Save.d.ch[c] = { lvl: 3 });
  ${src('02u_skins.js')}
  ;({ SKINS, skinOf, lookOf, looksOf, wearSkin, Save })`);

test('every hero has two more looks, and every look has a model', () => {
  const G = load(), art = src('08z_skins_art.js'); assert.deepEqual(Object.keys(G.SKINS).sort(), Object.keys(names).sort());
  for (const c in G.SKINS) { assert.equal(G.SKINS[c].length, 2); assert.equal(G.looksOf(c).length, 3); for (const [id, n, t] of G.SKINS[c]) { assert.ok(n && t); assert.ok(art.includes(`'${c}.${id}': () => human(`), c + '.' + id); } }
});
test('a hero starts in the first look, keeps a pick of their own, and can go back', () => {
  const G = load(); assert.equal(G.lookOf('bell'), 'bell'); G.wearSkin('bell', 'tower'); assert.equal(G.lookOf('bell'), 'bell.tower'); assert.equal(G.lookOf(), 'lamp');
  assert.deepEqual(Object.keys(G.Save.d.ch.bell).sort(), ['lvl', 'skin']); G.wearSkin('bell', ''); assert.equal(G.lookOf('bell'), 'bell'); assert.ok(!('skin' in G.Save.d.ch.bell));
});
test('an unknown look in a save falls back to the first one', () => {
  const G = load(); G.Save.d.ch.warden = { lvl: 9, skin: 'gone' }; assert.equal(G.lookOf('warden'), 'warden'); G.wearSkin('warden', 'nonsense'); assert.equal(G.lookOf('warden'), 'warden');
});
