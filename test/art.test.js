// Every item in the game's own tables has a picture, and no two pictures are the same.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), data = ['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02g_twists.js', '02j_ultras.js', '02l_carve.js', '02n_lords.js', '02q_chase.js', '02q_wax.js', '02r_syllables.js', '02s_bases.js', '02t_frayed.js', '02v_torment.js', '08h_item_art.js'];
const G = vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SOUNDS = {};\n${data.map(src).join('\n')}\n;({ ITEM_ART, artMissing, artNeeded, artOf, SLOT_NAMES })`, {});
test('nothing is missing a picture', () => { assert.ok(G.artNeeded().length >= 141); assert.equal(G.artMissing().join(), ''); });
test('every picture is its own, and the right size', () => {
  const all = Object.entries(G.ITEM_ART); assert.equal(new Set(all.map(q => q[1])).size, all.length);
  for (const [k, s] of all) { let n = 0; for (const m of s.split('|')[1].matchAll(/[.a-zA-Z](\d*)/g)) n += +m[1] || 1; assert.equal(n, k.startsWith('power.') ? 121 : 576, k); }
});
test('the pictures match art/items.js', () => { assert.equal(Object.keys(require('../art/items.js')).join(), Object.keys(G.ITEM_ART).join()); });
test('an item finds its picture by name, and an unknown name always gets the same one', () => {
  assert.equal(G.artOf({ slot: 'weapon', cls: 'lamp', name: 'Rusted Snuffer of Wet Slate' }), 'lamp.1'); assert.equal(G.artOf({ slot: 'relic', name: 'The Struck Bell, Prayer Slate' }), 'relic.1');
  const odd = { slot: 'ring', name: 'Something Older' }; assert.equal(G.artOf(odd), G.artOf(odd)); assert.ok(G.ITEM_ART[G.artOf(odd)]);
});
