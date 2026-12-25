// The last Ultra Uniques, Class-Twisted Jewels, and the numbers behind the Pit and the Rifts.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), all = fs.readdirSync(path.join(__dirname, '..', 'src')).filter(f => f.endsWith('.js'));
const data = () => vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const pick = l => l[0];
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02h_atlas.js', '02i_atree.js', '02j_ultras.js', '02p_pit.js'].map(src).join('\n')}
  ;({ BOSSES, ULTRAS, PIT, RIFT, RIFT_ASK, TWISTED_T, CLASSES, MATS, LESSONS })`, {});
const art = src('08h_item_art.js');

test('every story boss holds exactly one Ultra Unique, and each has a picture', () => {
  const G = data(), held = Object.values(G.ULTRAS).filter(u => u.boss !== undefined).map(u => u.boss).sort((a, b) => a - b); assert.equal(held.join(), G.BOSSES.map((b, i) => i).join());
  for (const k in G.ULTRAS) { const U = G.ULTRAS[k]; assert.ok(U.up && U.dn && U.say, k); assert.ok(art.includes(`"ultra.${k}"`) || art.includes(`'ultra.${k}'`), `no picture for ${k}`); }
});
test('nineteen Ultra Uniques in all', () => { const n = Object.keys(data().ULTRAS).length + all.filter(f => /^02[no]_/.test(f)).reduce((s, f) => s + (src(f).match(/\bup: '/g) || []).length, 0); assert.equal(n, 19); });
test('one Class-Twisted Jewel for each class, each with a picture', () => { const G = data(); assert.equal(Object.keys(G.TWISTED_T).sort().join(), Object.keys(G.CLASSES).sort().join()); for (const k in G.TWISTED_T) assert.ok(art.includes(`ct.${k}`), k); });
test('the Pit: 90 seconds, at most 60 carried over, a third of a tier a floor, a keeper every fifth', () => { const { PIT, RIFT } = data(); assert.equal(PIT.t, 90); assert.equal(PIT.keep, 60); assert.ok(Math.abs(PIT.deep - 0.72 / 3) < 1e-9); assert.equal(PIT.every, 5); assert.equal(RIFT.t, 90); assert.equal(RIFT.odds, 0.03); assert.equal(RIFT.from, 6); });
test('no two top level functions share a name, because all files share one scope', () => { const names = all.flatMap(f => (src(f).match(/^function \w+/gm) || [])); assert.equal(names.filter((n, i) => names.indexOf(n) !== i).join(), ''); });
