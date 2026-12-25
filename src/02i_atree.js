/* =====================================================================
   2i. ATLAS TREE: four branches of 45 marks, bought with Atlas Points
   ===================================================================== */
const MARK_KEYS = 2, MARK_REFUND = 25, SHARD_CAP = 4;
/**
 * Marks that wait for a part of the game that is not built yet. They are left out of the tree until their word is taken off this list.
 * over: Over-Carving. chisel: Name Chisels. epitaph: Epitaph rubbings. shrine: Namestone Shrines. stone: Namestones in maps. weight: Weight of Names.
 * rift: Echoing Rifts. pit: the Bottomless Pit. remnant: your Remnant. wax: Atlas currency. scrap: Lords' Scraps and Fragments. ultra: Ultra Uniques.
 */
const ATLAS_SOON = new Set(['over', 'chisel', 'epitaph', 'shrine', 'stone', 'weight', 'rift', 'pit', 'remnant', 'wax', 'scrap', 'ultra']);
/**
 * Each branch has three limbs. A limb is twelve small marks of one kind (add: what one gives, k: which sum it goes to), up to four notables
 * (three around the limb and one near its foot) and up to two keystones at its tip. need: a word in ATLAS_SOON.
 */
const ATLAS_BRANCHES = {
  c: { n: 'Chisel', t: 'crafting', col: '#d9a066', ic: 'smithing', deg: -45, limbs: [
    { n: 'Offcuts', k: 'mat', add: 2, t: v => `+${v}% crafting materials`, notes: [
      ['waste', 'Nothing Wasted', 'Crafting, tempering, brewing and rewriting maps have a 15% chance to return the material'],
      ['steady', 'Steady Hand', 'Over-Carving is 8 points less likely to Crack', 'over']], keys: [['uncarved', 'The Uncarved', 'Crafting materials and Soul Shards from foes are tripled', 'No gear drops except Mythic']] },
    { n: 'Seams', k: 'node', add: 2, t: v => `+${v}% chance of an extra ore vein or herb patch`, notes: [
      ['quarry', 'Quarryman\'s Eye', 'Every map has 1 more ore vein, always the best kind you can work'], ['seed', 'Seed Drawer', 'Every map has 1 more herb patch, and 15% of patches give double']],
      keys: [['learn', 'The Long Apprenticeship', 'Experience in gathering and crafting skills is doubled in maps', 'Foes in maps give no character experience']] },
    { n: 'Rough Cuts', k: 'pre', add: 1, t: v => `+${v}% chance that a map drops pre-carved`, more: 'A pre-carved map has one line more than it should hold, and 10% more loot.', notes: [
      ['first', 'First Cut', '15% more of your map drops are pre-carved'], ['spare', 'Spare Chisels', 'Map guardians have an 8% chance to drop a Name Chisel', 'chisel'], ['rubbing', 'Rubbing Table', 'Map guardians have a 12% chance to drop an Epitaph rubbing', 'epitaph']] }] },
  l: { n: 'Lantern', t: 'crowds', col: '#ffd66b', ic: 'lamp', deg: 45, limbs: [
    { n: 'Company', k: 'foe', add: 1.5, t: v => `+${v}% foes`, notes: [['stair', 'Crowded Stair', 'Each room has a 40% chance of one more pack'], ['wick', 'Long Wick', '40 kills in 20 seconds call an elite pack, up to 3 times a map']],
      keys: [['flood', 'The Overflowing Stair', 'Twice as many packs', 'Map guardians drop nothing except maps and names']] },
    { n: 'Titles', k: 'elite', add: 2, t: v => `+${v}% more elites`, notes: [['two', 'Two Names Each', '20% of elites carry two affixes'], ['odd', 'Odd Habits', 'Elites have a 2% higher chance to drop a Rare Twist'], ['last', 'Last One Standing', 'The last elite in a map always drops a Support Gem of rank II or better']],
      keys: [['rank', 'Persons of Rank', 'Every pack is led by an elite with two affixes', 'Half as many packs']] },
    { n: 'Facets', k: 'gem', add: 2, t: v => `+${v}% Support Gems found`, notes: [['cutter', 'Gem Cutter\'s Lamp', 'Elites have a further 10% chance to drop a Support Gem'], ['shrine', 'Shrine Keeper', '+20% chance of a Namestone Shrine', 'shrine']] }] },
  r: { n: 'Relic', t: 'guardians', col: '#e8707c', ic: 'slayer', deg: 135, limbs: [
    { n: 'The Keeper\'s Share', k: 'keep', add: 2, t: v => `+${v}% loot from map guardians`, notes: [['second', 'Second Keeper', '10% chance that a map has two guardians at once'], ['grudge', 'Old Grudge', 'A guardian whose name you hold at depth 5 drops one more item']],
      keys: [['deep', 'The Overcrowded Deep', 'Each map guardian drops a jewel or a rare crafting material', 'Map guardians have 50% more health and poise'], ['kings', 'Nothing but Kings', 'Maps are only the guardian\'s hall', 'A map gives one entry']] },
    { n: 'Scraps', k: 'scrap', add: 1, need: 'scrap', t: v => `+${v}% chance of a Lord's Scrap`, notes: [['loose', 'Loose Scraps', '+10% chance of a Lord\'s Scrap'], ['marked', 'Marked Stones', '4 maps are influenced at a time instead of 3'], ['seal', 'Broken Seal', 'Erased Lords have a 15% chance to drop a second Fragment']] },
    { n: 'Wax', k: 'wax', add: 1, need: 'wax', t: v => `+${v}% chance of Atlas currency`, notes: [['merchant', 'Wax Merchant', 'Map guardians have a 10% chance to drop Atlas currency'], ['trophy', 'Trophy Shelf', 'Ultra Uniques are 25% more likely', 'ultra']] }] },
  h: { n: 'Hollow', t: 'risk', col: '#b18cff', ic: 'delving', deg: 225, limbs: [
    { n: 'Small Print', k: 'boon', add: 2, t: v => `+${v}% loot while you hold a bargain`, notes: [['bad', 'Bad Bargain', 'Start every map with a random bargain, drawback included'], ['stain', 'Deep Stain', 'A Nameless Seal can also give an item a second special power, or every affix at its maximum. Ruin is 5 points more likely'],
      ['toss', 'Double or Nothing', 'Once per map, toss a coin for what is in a coffer: double or empty'], ['heavy', 'Heavy Hand on the Stone', 'Weight of Names gives 25% more reward', 'weight']], keys: [['dark', 'The Dark Road', 'All loot is increased by 60%', 'Maps have no Namestones', 'stone']] },
    { n: 'Loose Boards', k: 'pit', add: 1, need: 'pit', t: v => `+${v}% chance of a hidden Pit entrance`, notes: [['floor', 'Loose Floor', '+4% chance of a hidden Pit entrance']], keys: [['open', 'The Open Floor', 'Every map has a Pit entrance', 'Maps have no guardian, so no Scraps, maps or Atlas Points']] },
    { n: 'Thin Walls', k: 'rift', add: 1, need: 'rift', t: v => `+${v}% chance of an Echoing Rift`, notes: [['thin', 'Thin Places', '+4% chance of an Echoing Rift'], ['reckon', 'Dead Reckoning', 'Your Remnant gives 50% more bonus shards', 'remnant']] }] }
};
/** Every mark by id: small ones are branch, limb and number, the others their own word. Saves hold these ids, so never rename one. */
const ATREE = (() => {
  const N = { seat: { id: 'seat', kind: 'start', n: 'The Atlas Tree', x: 0, y: 0, to: [], col: '#d9ccb4' } }, link = (a, b) => { N[a].to.push(b); N[b].to.push(a); };
  // How far out along its limb each small mark is, and how far to the side
  const at = [[150, 0], [205, 0], [262, 0], [322, -40], [385, -58], [448, -40], [322, 40], [385, 58], [448, 40], [510, 0], [570, 0], [632, 0]];
  for (const b in ATLAS_BRANCHES) ATLAS_BRANCHES[b].limbs.forEach((M, i) => {
    const B = ATLAS_BRANCHES[b], a = (B.deg - 29 + i * 29 - 90) * Math.PI / 180, add = (id, [r, s], o) => { N[id] = Object.assign({ id, b, limb: i, col: B.col, need: M.need, x: Math.cos(a) * r - Math.sin(a) * s, y: Math.sin(a) * r + Math.cos(a) * s, to: [] }, o); }, s = n => `${b}${i}.${n}`;
    at.forEach((p, n) => add(s(n + 1), p, { kind: 'small', n: M.n, k: M.k, add: M.add, t: M.t, more: M.more }));
    link('seat', s(1)); for (const [p, q] of [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 7], [7, 8], [8, 9], [6, 10], [9, 10], [10, 11], [11, 12]]) link(s(p), s(q));
    M.notes.forEach(([id, n, up, need], j) => { add(id, [[385, 0], [585, 76], [585, -76], [250, -62]][j], { kind: 'note', n, up, need: need || M.need }); for (const q of [[5, 8], [11], [11], [3]][j]) link(id, s(q)); });
    (M.keys || []).forEach(([id, n, up, dn, need], j, all) => { add(id, [710, all.length > 1 ? j * 100 - 50 : 0], { kind: 'key', n, up, dn, need: need || M.need }); link(id, s(12)); });
  });
  return N;
})();
/** The marks that can be seen and bought. */
const markShown = id => !!ATREE[id] && !ATLAS_SOON.has(ATREE[id].need);
