// Changing keys: exchanges, damaged saves, and what a key means inside a menu.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const make = binds => { const c = { Save: { d: { opt: { binds } }, write() {} }, Input: { clear() {} }, navigator: {} }; return Object.assign(vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', '01e_binds.js'), 'utf8') + ';({ Binds, barKey })', c), c); };

test('a taken key is exchanged, so nothing does two things and nothing is lost', () => {
  const { Binds, Save } = make(); assert.equal(Binds.set('k', 'Space', 'KeyF'), 'KeyF');
  assert.equal(Binds.key('KeyF'), 'Space'); assert.equal(Binds.key('Space'), 'KeyF'); assert.equal(JSON.stringify(Save.d.opt.binds.k), '{"Space":"KeyF","KeyF":"Space"}');
  Binds.set('k', 'Space', 'Space'); assert.ok(!Binds.changed('k'), 'back to the first keys leaves nothing in the save');
});
test('a key whose job moved away does nothing, and other keys pass through', () => {
  const { Binds } = make(); Binds.set('k', 'KeyR', 'ShiftLeft'); assert.equal(Binds.key('ShiftLeft'), 'KeyR'); assert.equal(Binds.key('KeyR'), 'None'); assert.equal(Binds.key('ArrowUp'), 'ArrowUp'); assert.equal(Binds.key('KeyI'), 'KeyI');
});
test('menus keep their own keys unless walking or a page took them', () => {
  const { Binds } = make(); Binds.set('k', 'KeyF', 'KeyE'); assert.equal(Binds.menu('KeyE', 'bag'), 'KeyE'); assert.equal(Binds.menu('KeyF', 'bag'), 'KeyF'); assert.equal(Binds.menu('KeyE', 'talk'), 'KeyF');
  Binds.set('k', 'KeyA', 'KeyQ'); assert.equal(Binds.menu('KeyQ', 'bag'), 'KeyA'); assert.equal(Binds.menu('PageUp', 'bag'), 'PageUp');
  Binds.set('k', 'KeyB', 'Digit1'); assert.equal(Binds.menu('Digit1', 'bag'), 'KeyB'); assert.equal(Binds.menu('Digit1', 'boon'), 'Digit1'); assert.equal(Binds.menu('KeyB', 'bag'), 'None');
});
test('damaged or strange bindings fall back instead of breaking the keys', () => {
  for (const b of [5, 'x', { k: 3, p: 'no' }, { k: { Space: {}, KeyF: 'Escape', Nope: 'KeyY' }, p: { M0: 99, KeyF: 9, KeyR: '4' } }]) { const { Binds } = make(b), s = Binds.now(); assert.equal(s.k.of.Space, 'Space'); assert.equal(s.k.of.KeyF, 'KeyF'); assert.equal(s.p.of.M0, 7); assert.equal(s.p.of.KeyF, 3); assert.ok(!('Nope' in s.k.of)); }
  const s = make({ k: { Space: 'KeyY', KeyF: 'KeyY' } }).Binds.now().k; assert.equal(Object.values(s.of).filter(c => c === 'KeyY').length, 1);
});
test('pad buttons exchange too, and the name follows', () => {
  const { Binds, Input, barKey } = make(); Input.usingPad = true; assert.equal(barKey(4), 'A'); assert.equal(Binds.set('p', 'KeyB', 12), null); assert.equal(Binds.say('KeyB', 'pad'), 'D-pad up');
  Binds.set('p', 'KeyT', 0); assert.equal(Binds.say('Space', 'pad'), ''); assert.equal(barKey(4), '-'); assert.equal(Binds.pad(9), 'Escape'); assert.equal(Binds.pad(0), 'KeyT');
  Input.usingPad = false; assert.equal(barKey(4), 'SPC'); assert.equal(barKey(0), 'LMB');
});
