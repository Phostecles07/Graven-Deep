// The passive tree's sockets and bridges, fractured and Mirror-Cut Jewels, and saves from before them.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const treeRules = src('04b_depth.js').split('/* ---------- Passive tree ---------- */')[1].split('/* ---------- Items:')[0];
const load = () => vm.runInNewContext(`const TAU = Math.PI * 2; let luck = 1, busy = false; const chance = p => luck < p, pick = l => l[0], h = { lvl: 80, tree: [], eq: ['well', null, null] }, hero = () => h, pointsLeft = q => q.lvl - q.tree.length, Save = { d: { cls: 'chrono', mat: {}, ch: { chrono: h } } }, STATS = {}, UNIQUES = {}, levels = { mining: 40, delving: 40 }, skill = k => levels[k], mat = k => Save.d.mat[k] || 0, addMat = (k, n) => { Save.d.mat[k] = mat(k) + n; }, jewels = () => Save.d.mat.jew || (Save.d.mat.jew = {}), spareMats = () => {}, gainSk = () => {}, canSwap = () => !busy;
  ${src('02b_depth_data.js')}\n${treeRules}\n${src('04f_jewels.js')}
  ;({ TREE, JEWELS, h, Save, levels, canTake, canRefund, treePath, bridgesOf, spanBarred, setFacet, takeFacet, freeFacets, mendFacets, wornCut, breakJewels, fracBar, fracLines, facets, set: o => { if ('luck' in o) luck = o.luck; if ('busy' in o) busy = o.busy; } })`, {});
const plain = v => JSON.parse(JSON.stringify(v));

test('fourteen new nodes: six sockets and four bridges of two', () => {
  const { TREE } = load(), all = Object.values(TREE), socks = all.filter(n => n.kind === 'sock'), br = all.filter(n => n.br); assert.equal(all.length, 477); assert.equal(socks.length, 6); assert.equal(br.length, 8); assert.equal(new Set(br.map(n => n.br)).size, 4);
  for (const n of all) for (const m of all) if (n.id < m.id) assert.ok(Math.hypot(n.x - m.x, n.y - m.y) > 24, `${n.id} and ${m.id} overlap`);
});
test('a bridge is crossed for three points', () => { const G = load(); G.h.tree = ['0i', '0j', '1i', '1j']; assert.deepEqual(plain(G.treePath('7j')), ['1B', '7B', '7j']); });
test('no hero can own three bridges, however the points are spent', () => {
  for (let run = 0; run < 60; run++) {
    const G = load(); G.h.lvl = 480; G.Save.d.cls = Object.values(G.TREE).filter(n => n.cls)[run % 6].cls; const ids = Object.keys(G.TREE); let x = run * 7919 + 1; const rnd = n => (x = (x * 48271) % 2147483647) % n;
    for (let i = 0; i < 300; i++) { const id = i % 3 ? ids[rnd(ids.length)] : ids.filter(k => G.TREE[k].br)[rnd(8)]; if (G.h.tree.includes(id)) { if (rnd(3) === 0 && G.canRefund(id)) G.h.tree = G.h.tree.filter(k => k !== id); } else G.h.tree.push(...G.treePath(id)); assert.ok(G.bridgesOf(G.h.tree).size <= 2); }
    for (const id of ids) if (!G.h.tree.includes(id) && G.TREE[id].br && G.spanBarred(id)) { assert.equal(G.treePath(id).length, 0); assert.equal(G.canTake(id), false); }
  }
});
test('a fractured jewel keeps a line of each, at the lower quality', () => {
  const G = load(), S = G.Save.d; S.mat = { ore1: 9, jew: { ruby: [0, 1, 0, 0, 0], opal: [0, 0, 0, 2, 0] } }; assert.equal(G.fracBar(['ruby', 1], ['opal', 3]), ''); assert.deepEqual(plain(G.breakJewels(['ruby', 1], ['opal', 3])), { c: 'frac', q: 1, l: ['ruby', 'opal'] });
  assert.deepEqual(plain(S.mat), { ore1: 4, jew: { ruby: [0, 0, 0, 0, 0], opal: [0, 0, 0, 1, 0] } }); assert.deepEqual(plain(G.fracLines(S.facets[0])), [['hp', 18], ['dmg', 8]]);
  assert.equal(G.breakJewels(['ruby', 1], ['opal', 3]), null, 'the ruby is gone'); S.mat.jew.jade = [0, 1, 0, 0, 0]; assert.equal(G.breakJewels(['jade', 1], ['opal', 3]), null, 'not enough ore'); S.mat.ore1 = 5; G.levels.delving = 39; assert.equal(G.breakJewels(['jade', 1], ['opal', 3]), null); G.levels.delving = 40; S.mat.jew.opal[1] = 1; assert.equal(G.breakJewels(['opal', 1], ['opal', 3]), null, 'two of a kind');
  G.set({ luck: 0 }); const j = G.breakJewels(['jade', 1], ['opal', 3]); assert.ok(j.x && !j.l.includes(j.x)); assert.equal(G.fracLines(j).length, 3); assert.equal(G.fracLines(j)[2][1], Math.round(G.JEWELS[j.x].v)); assert.equal(S.facets.length, 2);
});
test('sockets: only taken ones, one Mirror-Cut Jewel, nothing lost', () => {
  const G = load(), h = G.h, cut = { c: 'cut', s: 'well', k: 0 }, cut2 = { c: 'cut', s: 'well', k: 1 }, fr = { c: 'frac', q: 0, l: ['ruby', 'jade'] }; G.Save.d.facets = [cut, cut2, fr]; const n = () => G.facets().length + Object.keys(h.inset || {}).length;
  assert.equal(G.setFacet('0J', 0), false); h.tree = ['0J', '2J', '4i']; assert.equal(G.setFacet('4i', 0), false, 'not a socket'); assert.equal(G.setFacet('0J', 0), true); assert.equal(G.wornCut().k, 0); assert.equal(G.setFacet('2J', G.facets().indexOf(cut2)), true); assert.deepEqual(Object.keys(h.inset), ['2J'], 'the first one comes out'); assert.equal(G.wornCut().k, 1); assert.equal(n(), 3);
  assert.equal(G.setFacet('2J', G.facets().indexOf(fr)), true, 'swapped'); assert.equal(G.wornCut(), null); assert.equal(n(), 3); G.set({ busy: true }); assert.equal(G.takeFacet('2J'), false, 'not in a fight'); h.tree = []; G.freeFacets(h); assert.equal(G.facets().length, 3); assert.deepEqual(plain(h.inset), {});
});
test('an older save keeps every Mirror-Cut Jewel, worn ones included', () => {
  const G = load(), d = G.Save.d; d.mirrors = [{ s: 'lance', k: 2 }]; G.h.mir = { s: 'well', k: 4 }; G.h.tree = ['0i', '0p']; d.ch.bell = { tree: [], mir: { s: 'peal', k: 1 } }; G.mendFacets(); G.mendFacets();
  assert.deepEqual(plain(d.facets), [{ c: 'cut', s: 'lance', k: 2 }, { c: 'cut', s: 'well', k: 4 }, { c: 'cut', s: 'peal', k: 1 }]); assert.ok(!('mirrors' in d) && !('mir' in G.h)); assert.deepEqual(plain(G.h.tree), ['0i', '0p']);
});
