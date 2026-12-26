// Forgotten Syllables and True Words: what spells what, what a woken item refuses, and what three alike become.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b)), plain = v => JSON.parse(JSON.stringify(v));
const items = cut(src('04b_depth.js'), 'const affixMax', '/* ---------- Tonics'), maps = src('07b_campaign.js');
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), randi = (a, b) => Math.floor(rand(a, b + 1)), pick = l => l[Math.floor(Math.random() * l.length)], chance = p => Math.random() < p, SOUNDS = {}, ZONE = {}, BRANDS = {}, UNERASED = {}, ON = { dodge: [] };
  ${['02_data.js', '02b_depth_data.js', '02c_story.js', '02d_classes.js', '02e_quests.js', '02f_fusions.js', '02j_ultras.js', '02l_carve.js', '02m_masks.js', '02q_chase.js', '02r_syllables.js', '02s_bases.js', '02t_frayed.js'].map(src).join('\n')}
  const h = { gear: {}, pack: [] }, hero = () => h, Save = { d: { fate: 1, mat: {}, stash: [], shards: 1e9 }, up: () => 0, write() {} }, P = null, run = { map: { t: 1 } };
  const skill = () => 99, skillVal = () => 0, atl = () => 0, atlNow = () => 0, mat = k => Save.d.mat[k] || 0, addMat = (k, n = 1) => { Save.d.mat[k] = mat(k) + n; }, spareMats = () => {}, gainSk = () => {}, questEvent = () => {}, itemScore = () => 0, namesHeld = () => ['quill'], carved = () => ({}), teach = () => {}, matOf = id => MATS[id], onWay = () => null, ul = () => false, toStash = it => !!Save.d.stash.push(it), toBag = toStash;
  ${items}\n${cut(maps, 'function seeded', '/** A hero\'s place')}\n${src('04g_carve.js')}\n${src('04i_bind.js')}\n${src('04m_mend.js')}\n${src('04n_chase.js')}\n${src('04o_syllables.js')}\n${src('04p_bases.js')}\n${cut(src('08h_item_art.js'), 'function kindOf', 'const artOf')}
  ;({ h, Save, run, SYLS, SYL_KEYS, WORDS, MATS, CRAFT, STATS, craft, recalc, itemStats, locked, scrapItem, mirrorItem, setSyl, sylBar, BASES, twoHanded, wordOf, wordsLeft, wordClash, holes, forgeSyl, forgeBar, pickSyl, mendGear })`, { console });
const rich = G => { for (const k of Object.keys(G.MATS)) G.Save.d.mat[k] = 99; for (const k of ['ore1', 'ore2', 'ore3', 'dust']) G.Save.d.mat[k] = 99; return G; };
const fits = { helm: 'shroud', armor: 'shroud', weapon: 'shears' }, base = (G, slot, sock, more) => G.recalc(Object.assign({ slot, base: fits[slot], rar: 0, lvl: 5, pl: 10, name: 'Plain Thing of Rust', stats: [['hp', 1]], sock }, more));

test('every Word is spelt by its Syllables, and every Syllable is in one', () => {
  const G = load(), used = new Set(), seen = new Set(), art = src('08h_item_art.js');
  for (const k in G.WORDS) { const W = G.WORDS[k]; assert.equal(W.of.map(s => G.SYLS[s].say).join(''), W.n.toUpperCase()); assert.ok(W.of.length === 2 || W.of.length === 3); W.of.forEach(s => used.add(s)); assert.ok(!seen.has(W.of.join())); seen.add(W.of.join()); for (const s of W.st) assert.ok(G.STATS[s], s); }
  assert.equal(used.size, G.SYL_KEYS.length); for (const k of G.SYL_KEYS) { assert.ok(art.includes('syl_' + k), 'a picture for ' + k); const to = G.SYLS[k].to; if (to) assert.equal(G.SYLS[to].t, G.SYLS[k].t + 1); else assert.equal(G.SYLS[k].t, 4); assert.equal(!!G.MATS['syl_' + k].chase, G.SYLS[k].t > 2); }
});
test('the right order in a clean base wakes the Word, and then nothing can touch it', () => {
  for (const k in load().WORDS) { const G = rich(load()), W = G.WORDS[k]; for (const slot of W.on) { const it = base(G, slot, W.of.length, W.base ? { base: W.base } : {}); W.of.forEach((s, i) => { assert.deepEqual(G.wordsLeft(it, plain(it.syl || [])).includes(k), true); assert.ok(G.setSyl(it, s)); assert.equal(!!it.word, i === W.of.length - 1); }); assert.equal(it.word, k); assert.ok(it.name.startsWith(W.n + ', ')); assert.ok(G.locked(it)); for (const c in G.CRAFT) assert.equal(G.craft(c, it), false, c); assert.equal(G.setSyl(it, 'r'), false); } }
});
test('wrong order, wrong gear, a rarer base, a spare socket or a jewel stay silent', () => {
  const G = rich(load()), spell = (it, l) => { for (const s of l) G.setSyl(it, s); return it.word; };
  assert.equal(spell(base(G, 'helm', 3), ['va', 'r', 'row']), 'varrow'); assert.ok(!spell(base(G, 'helm', 3), ['r', 'va', 'row'])); assert.ok(!spell(base(G, 'weapon', 3), ['va', 'r', 'row'])); assert.ok(!spell(base(G, 'helm', 3, { rar: 2 }), ['va', 'r', 'row'])); assert.ok(!spell(base(G, 'helm', 4), ['va', 'r', 'row'])); assert.ok(!spell(base(G, 'helm', 3, { jew: [['ruby', 3]] }), ['va', 'r', 'row'])); assert.ok(!spell(base(G, 'helm', 3, { epi: 'joan' }), ['va', 'r', 'row']));
});
test('one Syllable alone counts, and comes back out of broken gear unless a Word woke', () => {
  const G = rich(load()), it = base(G, 'ring', 2, { rar: 2 }), was = plain(G.itemStats(it)), sum = (l, s) => l.filter(a => a[0] === s).reduce((a, b) => a + b[1], 0); G.setSyl(it, 'r'); assert.equal(sum(plain(G.itemStats(it)), 'dmg') - sum(was, 'dmg'), 12); assert.equal(G.Save.d.mat.syl_r, 98); assert.equal(G.holes(it), 1); G.scrapItem(it); assert.equal(G.Save.d.mat.syl_r, 99);
  const w = base(G, 'helm', 2); G.setSyl(w, 'ha'); G.setSyl(w, 'le'); const n = G.Save.d.mat.syl_ha; G.scrapItem(w); assert.equal(G.Save.d.mat.syl_ha, n);
});
test('only one Word is worn', () => {
  const G = rich(load()), a = base(G, 'helm', 2), b = base(G, 'armor', 2); for (const s of ['ha', 'le']) { G.setSyl(a, s); G.setSyl(b, s); } G.h.gear.helm = a; assert.equal(G.wordClash(b), true); assert.equal(G.wordClash(a), false);
  const c = base(G, 'armor', 2); G.h.gear.armor = c; G.setSyl(c, 'ha'); assert.ok(G.sylBar(c, 'le')); assert.equal(G.setSyl(c, 'le'), false); assert.equal(c.syl.length, 1);
});
test('three alike and the ore make the next, and short of anything nothing is spent', () => {
  const G = load(); G.Save.d.mat = { syl_r: 3, ore1: 4, dust: 9 }; const was = plain(G.Save.d.mat); assert.ok(G.forgeBar('r')); assert.equal(G.forgeSyl('r'), false); assert.deepEqual(plain(G.Save.d.mat), was); G.Save.d.mat.ore1 = 5; assert.equal(G.forgeSyl('r'), 'in'); assert.deepEqual(plain(G.Save.d.mat), { syl_r: 0, ore1: 0, dust: 8, syl_in: 1 }); rich(G); assert.equal(G.forgeSyl('va'), false);
});
test('the deep gives higher Syllables, the first maps never give tier III', () => {
  const G = load(), count = t => { const n = [0, 0, 0, 0, 0]; for (let i = 0; i < 20000; i++) n[G.SYLS[G.pickSyl(t).slice(4)].t]++; return n; }, a = count(1), b = count(16); assert.equal(a[3] + a[4], 0); assert.ok(b[1] > b[2] && b[2] > b[3] && b[3] > b[4] && b[4] > 100);
});
test('some Words want one base, and gear from before bases can take any', () => {
  const spell = (more, slot, l) => { const G = rich(load()), it = base(G, slot, l.length, more); for (const k of l) G.setSyl(it, k); return it.word || null; };
  assert.equal(spell({ base: 'shears' }, 'weapon', ['ed', 'r', 'in']), 'edrin'); assert.equal(spell({ base: 'chisel' }, 'weapon', ['ed', 'r', 'in']), null); assert.equal(spell({ base: 'chisel' }, 'weapon', ['os', 'm', 'er']), 'osmer');
  assert.equal(spell({ base: 'slate' }, 'helm', ['va', 'r', 'row']), null); assert.equal(spell({ base: 'slate' }, 'helm', ['ha', 'le']), 'hale'); assert.equal(spell({ base: 'hammer', old: 1 }, 'weapon', ['ed', 'r', 'in']), 'edrin');
});
test('older gear gets a base by its name and keeps its first stat, its Word and its numbers for armour', () => {
  const G = load(), mk = (slot, name, more) => ({ slot, name, rar: 1, pl: 8, stats: [[slot === 'weapon' ? 'dmg' : slot === 'helm' ? 'hp' : 'armor', 1], ['cdr', 1, 0.5]], ...more });
  const l = [mk('weapon', 'Rusted Snuffer of Wet Slate', { cls: 'lamp' }), mk('helm', 'Osmer, Kettle Helm'), mk('armor', 'Chalk Burial Coat'), mk('ring', 'Chalk Signet'), mk('weapon', 'Edrin, Gate Flail', { cls: 'warden', rar: 0, syl: ['ed', 'r', 'in'], sock: 3, word: 'edrin' }), mk('weapon', 'Quiet Glass Thing', { base: 'glass' })]; l.forEach(it => { it.was = it.stats.map(a => a[0]).join(); });
  const d = { stash: l, golds: [], maps: [], ch: {} }; assert.equal(G.mendGear(d), 0); assert.deepEqual(l.map(it => it.base || null), ['shears', 'slate', 'shroud', null, 'hammer', null]); assert.equal(l[4].word, 'edrin'); assert.equal(l[5].odd.base, 'glass');
  for (const it of l) assert.equal(it.stats.map(a => a[0]).join(), it.was); assert.equal(l[2].stats[0][1], Math.round((5 + 8) * 1.15)); const once = JSON.stringify(l); G.mendGear(d); assert.equal(JSON.stringify(l), once, 'only once');
});
