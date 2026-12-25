// Menus: undoing points, the names between here and a spot on the wall, and what a search finds.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), cut = (f, a, b) => { const s = src(f), i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return s.slice(i, j); };

test('a search needs every word, in any order', () => {
  const matches = vm.runInNewContext(`${cut('09n_bag_ui.js', 'const matches', '\n')};matches`);
  assert.ok(matches('', 'anything')); assert.ok(matches(' crit  HELM ', 'Old Helm +4% Crit chance')); assert.ok(!matches('crit ring', 'Old Helm +4% Crit chance'));
});
test('the way to a spot goes through the fewest names', () => {
  const way = vm.runInNewContext(`const ATLAS = [[1], [0, 2, 4], [1, 3], [2, 4], [1, 3, 5], [4], []].map(to => ({ to })), spotOpen = i => i < 2; ${cut('09zd_nav_ui.js', 'function wallWay', '\n')};wallWay`);
  assert.deepEqual([...way(0)], []); assert.equal([...way(2)].join(), '1'); assert.equal([...way(5)].join(), '1,4'); assert.equal([...way(6)].join(), '');
});
test('undo puts points, jewels and shards back, and only for the hero they came from', () => {
  const G = vm.runInNewContext(`let H = { tree: ['a', 'b'], inset: {} }, d = { atree: ['x'], shards: 50, facets: [] }, denied = 0; const Save = { get d() { return d; } }, hero = () => H, insets = h => h.inset, facets = () => d.facets, LONE = new Set(['cut']), changed = () => {}, no = () => { denied++; };
    const freeFacets = h => { for (const n in h.inset) if (!h.tree.includes(n)) { d.facets.push(h.inset[n]); delete h.inset[n]; } }, vow = () => false, redraw = changed;
    const ACT = { node() { H.tree.push('c'); }, unnode() { H.tree = H.tree.filter(k => k !== 'b'); freeFacets(H); }, untree() { H.tree = []; freeFacets(H); }, mark() {}, unmark() { d.atree = []; d.shards -= 20; }, unmarks() {}, vow() {} };
    ${cut('09zd_nav_ui.js', 'const Undo = {', '\nconst undoBtn')} ${cut('09zd_nav_ui.js', 'for (const [k, kind] of', '\nACT.undo')}
    ({ ACT, Undo, get H() { return H; }, set H(v) { H = v; }, d })`);
  const j = { c: 'cut' }; G.H.inset.b = j; G.ACT.untree(); assert.equal(G.d.facets.length, 1); assert.ok(G.Undo.back()); assert.equal(G.H.tree.join(), 'a,b'); assert.equal(G.H.inset.b, j); assert.equal(G.d.facets.length, 0);
  G.ACT.unmark(); assert.equal(G.d.shards, 30); G.Undo.back(); assert.equal(G.d.shards, 50); assert.equal(G.d.atree.join(), 'x');
  G.ACT.mark(); assert.ok(!G.Undo.ready(), 'nothing happened, so nothing to undo');
  G.ACT.node(); const was = G.H; G.H = { tree: [], inset: {} }; assert.ok(!G.Undo.back()); assert.equal(was.tree.length, 3);
});
