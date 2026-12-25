/* =====================================================================
   2b. DEPTH DATA: skills, passive tree, support gems, crafting, tonics
   ===================================================================== */

/* ---------- Skills: 1 to 99, trained by doing, shared by every class ---------- */
const SKILLS = {
  onslaught: { n: 'Onslaught', g: 'Combat', col: '#ff8f6b', per: ['dmgM', 0.4], how: 'Deal damage', gives: v => `${v}% more damage` },
  precision: { n: 'Precision', g: 'Combat', col: '#ffd84a', per: ['crit', 0.12], how: 'Land critical hits', gives: v => `+${v}% crit chance` },
  vitality: { n: 'Vitality', g: 'Combat', col: '#ff5a6e', per: ['hpM', 0.6], how: 'Deal damage and drink draughts', gives: v => `${v}% more max health` },
  warding: { n: 'Warding', g: 'Combat', col: '#9fc4e8', per: ['armor', 0.12], how: 'Survive the hits you take', gives: v => `+${v}% armour` },
  agility: { n: 'Agility', g: 'Combat', col: '#8dffcf', per: ['move', 0.12], how: 'Dash and slip through attacks', gives: v => `+${v}% move speed` },
  slayer: { n: 'Slayer', g: 'Combat', col: '#d9d2c2', per: ['boss', 0.4], how: 'Finish Slayer tasks', gives: v => `${v}% more damage to elites and guardians` },
  chrono: { n: 'Chronomancy', g: 'Mastery', col: '#6fe0ff', per: ['mast', 0.3], how: 'Hit foes with Chronomancer abilities', gives: v => `${v}% more Chronomancer ability damage` },
  warden: { n: 'Riftcraft', g: 'Mastery', col: '#ff9d4d', per: ['mast', 0.3], how: 'Hit foes with Riftwarden abilities', gives: v => `${v}% more Riftwarden ability damage` },
  blight: { n: 'Blightlore', g: 'Mastery', col: '#a8f04a', per: ['mast', 0.3], how: 'Hit foes with Blightcaller abilities', gives: v => `${v}% more Blightcaller ability damage` },
  bell: { n: 'Bellcraft', g: 'Mastery', col: '#ffe07a', per: ['mast', 0.3], how: 'Hit foes with Bellwright abilities', gives: v => `${v}% more Bellwright ability damage` },
  lamp: { n: 'Lamplore', g: 'Mastery', col: '#5fe8b0', per: ['mast', 0.3], how: 'Hit foes with Lamplighter abilities', gives: v => `${v}% more Lamplighter ability damage` },
  scriv: { n: 'Penmanship', g: 'Mastery', col: '#b18cff', per: ['mast', 0.3], how: 'Hit foes with Scrivener abilities', gives: v => `${v}% more Scrivener ability damage` },
  cutter: { n: 'Needlework', g: 'Mastery', col: '#ff7fa8', per: ['mast', 0.3], how: 'Hit foes with Thread-Cutter abilities', gives: v => `${v}% more Thread-Cutter ability damage` },
  delving: { n: 'Delving', g: 'Gathering', col: '#e0c68a', per: ['luck', 0.8], how: 'Clear rooms, open chests, break urns', gives: v => `+${v}% loot rarity` },
  mining: { n: 'Mining', g: 'Gathering', col: '#c9b8a4', per: ['ore', 1], how: 'Work ore veins in the deep', gives: v => `${v}% chance of double ore` },
  herbalism: { n: 'Herbalism', g: 'Gathering', col: '#8fe07a', per: ['herb', 1], how: 'Pick herbs in the deep', gives: v => `${v}% chance of double herbs` },
  smithing: { n: 'Smithing', g: 'Craft', col: '#ffb35c', per: ['forge', 0.35], how: 'Craft at the Forge and salvage gear', gives: v => `Crafted affixes roll ${v}% higher in their range` },
  alchemy: { n: 'Alchemy', g: 'Craft', col: '#c4ff5e', per: ['brew', 0.6], how: 'Brew tonics', gives: v => `Tonics are ${v}% stronger` },
  runecutting: { n: 'Runecutting', g: 'Craft', col: '#c77bff', per: ['rune', 0.4], how: 'Find and fuse support gems', gives: v => `${v}% chance a fusion keeps one gem` }
};
/** Experience needed to reach a level: gentle at first, doubling about every ten levels. */
const XP_AT = (() => { const t = [0, 0]; let s = 0; for (let n = 1; n < 99; n++) { s += Math.floor((n + 130 * Math.pow(2, n / 9.5)) / 4); t.push(s); } return t; })();
const levelOf = xp => { let l = 1; while (l < 99 && xp >= XP_AT[l + 1]) l++; return l; };
/** Class mastery level that opens each support socket on an ability. */
const SOCKET_AT = [1, 12, 30, 55];

/* ---------- Characters ---------- */
const CHAR_MAX = 80;
const charNeed = l => Math.round(26 * Math.pow(l, 1.5) + 40);

/* ---------- Support gems: placed in ability sockets ---------- */
const GEMS = {
  brutal: { n: 'Brutality', col: '#ff6b5a', tag: 'hit', v: r => 14 + r * 6, t: v => `${v}% more damage` },
  focus: { n: 'Focus', col: '#ff9d4d', tag: 'area', v: r => 25 + r * 7, t: v => `${v}% more damage, but 25% less area` },
  haste: { n: 'Haste', col: '#ffe45e', tag: 'cool', v: r => 9 + r * 4, t: v => `${v}% faster recovery` },
  wide: { n: 'Magnify', col: '#8dd0ff', tag: 'area', v: r => 14 + r * 6, t: v => `${v}% larger area` },
  fork: { n: 'Fork', col: '#6fe0ff', tag: 'proj', v: r => 47 - r * 4, t: v => `Fires 2 extra projectiles, each hit deals ${v}% less damage` },
  chain: { n: 'Arcing', col: '#bfe9ff', tag: 'hit', v: r => 22 + r * 6, t: v => `Hits arc to a nearby foe for ${v}% damage` },
  twin: { n: 'Twin Cast', col: '#c77bff', tag: 'twin', v: r => 12 + r * 5, t: v => `${v}% chance to cast again at once for free` },
  keen: { n: 'Keen Edge', col: '#ffd84a', tag: 'hit', v: r => 6 + r * 4, t: v => `+${v}% crit chance` },
  ignite: { n: 'Kindling', col: '#ffb03a', tag: 'hit', v: r => 20 + r * 8, t: v => `${v}% chance to ignite` },
  venom: { n: 'Venom', col: '#a8f04a', tag: 'hit', v: r => r + 1, t: v => `Hits add ${v} stacks of toxin` },
  rime: { n: 'Rime', col: '#8fe6ff', tag: 'hit', v: r => 25 + r * 10, t: v => `${v}% chance to chill, slowing the foe by half` },
  shackle: { n: 'Shackle', col: '#d9c7a0', tag: 'hit', v: r => 6 + r * 3, t: v => `${v}% chance to stun for 0.8s` },
  siphon: { n: 'Siphon', col: '#ff5a8a', tag: 'hit', v: r => 0.5 + r * 0.3, t: v => `Heal for ${v.toFixed(1)}% of damage dealt` },
  expose: { n: 'Exposure', col: '#d4f3ff', tag: 'hit', v: r => 8 + r * 4, t: v => `${v}% chance to shatter armour for 3s` },
  cull: { n: 'Culling', col: '#c0392b', tag: 'hit', v: r => 6 + r * 2, t: v => `Slays normal foes below ${v}% health` },
  reap: { n: 'Next Breath', col: '#b7a0ff', tag: 'cool', v: r => 0.2 + r * 0.12, t: v => `Kills cut ${v.toFixed(2)}s from this ability's cooldown` }
};
const RANKS = ['I', 'II', 'III', 'IV', 'V'];
const FUSE_AT = [1, 10, 25, 45];   // Runecutting level to fuse up from rank I, II, III, IV

/* ---------- Crafting materials ---------- */
const MATS = {
  scrap: { n: 'Scrap', col: '#a9adb8', t: 'From salvaged gear.' },
  ember: { n: 'Wet Clay', col: '#ff8a3d', w: 30, t: 'Rerolls every affix.' },
  graft: { n: 'Graft Wax', col: '#8fe07a', w: 22, t: 'Adds an affix if there is room.' },
  ash: { n: 'Scraping Knife', col: '#cfc8ba', w: 18, t: 'Scrapes away one affix you choose.' },
  kindle: { n: 'Gilder\'s Leaf', col: '#5aa9ff', w: 10, t: 'Raises rarity by one step.' },
  dust: { n: 'Bone Dust', col: '#ffe45e', w: 9, t: 'Rerolls how strong each affix is.' },
  drill: { n: 'Mason\'s Drill', col: '#d9c7a0', w: 7, t: 'Bores a jewel socket.' },
  chip: { n: 'Chisel Shard', col: '#d9b48a', t: '40 of them make a Name Chisel. Brannoc\'s Last Load turns gear into these.' },
  chisel: { n: 'Name Chisel', col: '#e8d6a0', t: 'For Epitaphs and Over-Carving, at the Chisel Bench.' },
  sigil: { n: 'Nameless Seal', col: '#d43b6a', w: 5, t: 'Corrupts an item: great, strange or ruinous. It can never be crafted again.' }
};
const TIER_REQ = [1, 15, 30, 48, 66];
const ORES = [{ n: 'Coffin Iron', col: '#9a8f86' }, { n: 'Bell Copper', col: '#d8cfae' }, { n: 'Mourning Silver', col: '#9fd6e8' }, { n: 'Kiln Gold', col: '#ffb24a' }, { n: 'Night Glass', col: '#c77bff' }];
const HERBS = [{ n: 'Pale Sorrel', col: '#e6dcc0' }, { n: 'Lamp Moss', col: '#b6e04a' }, { n: 'Rainwort', col: '#5fd0e0' }, { n: 'Kiln Poppy', col: '#ff8a4a' }, { n: 'Widow\'s Veil', col: '#e07bff' }];
const JEWELS = {
  ruby: { n: 'Ruby', col: '#ff4a5e', s: 'hp', v: 9 }, topaz: { n: 'Topaz', col: '#ffd24a', s: 'crit', v: 1.6 }, emerald: { n: 'Emerald', col: '#4fe08a', s: 'aspd', v: 2 },
  sapphire: { n: 'Sapphire', col: '#5a8cff', s: 'cdr', v: 1.6 }, opal: { n: 'Opal', col: '#ffe9d6', s: 'dmg', v: 4 }, jade: { n: 'Jade', col: '#8fd0a0', s: 'armor', v: 1.2 }
};
const JEWEL_Q = ['Chipped', 'Flawed', 'Clear', 'Bright', 'Perfect'];

/* ---------- Tonics: brewed from herbs, one is drunk at the start of each run ---------- */
const TONICS = {
  vigor: { n: 'Tonic of Vigour', h: 0, lv: 1, s: ['hpP', 12], t: v => `+${v}% max health` },
  wrath: { n: 'Tonic of Wrath', h: 0, lv: 5, s: ['dmg', 15], t: v => `+${v}% damage` },
  wind: { n: 'Tonic of the Wind', h: 1, lv: 15, s: ['move', 8], t: v => `+${v}% move speed` },
  fortune: { n: 'Tonic of Fortune', h: 1, lv: 20, s: ['luck', 35], t: v => `+${v}% loot rarity` },
  stone: { n: 'Tonic of Stone', h: 2, lv: 30, s: ['armor', 10], t: v => `+${v}% armour` },
  frenzy: { n: 'Tonic of Frenzy', h: 2, lv: 38, s: ['aspd', 18], t: v => `+${v}% attack speed` },
  insight: { n: 'Tonic of Insight', h: 3, lv: 48, s: ['xp', 25], t: v => `+${v}% experience of every kind` },
  ruin: { n: 'Tonic of Ruin', h: 4, lv: 66, s: ['dmgM', 25], t: v => `${v}% more damage` }
};

/* ---------- Passive tree: twelve themes around a shared ring ---------- */
/** Each theme: small-node stat, second stat, notable, keystone. Angle 0 is the top. */
const THEMES = [
  { n: 'Hours', col: '#6fe0ff', a: ['cdr', 2], b: ['res', 5], note: ['Keeper of Hours', { cdr: 6, res: 15 }], key: ['paradox', 'Paradox Engine', 'A quarter of your hits strike again for half damage', 'Take 15% more damage'] },
  { n: 'Precision', col: '#ffd84a', a: ['crit', 2], b: ['critDmg', 8], note: ['Cold Appraisal', { crit: 5, critDmg: 25 }], key: ['doom', 'Certain Doom', 'Crits deal 40% more damage', 'Other hits deal 30% less'] },
  { n: 'Quicksilver', col: '#fff2a8', a: ['aspd', 3], b: ['move', 1.5], note: ['Quicksilver Step', { aspd: 9, move: 4 }], key: ['motion', 'Perpetual Motion', 'Deal 30% more damage while moving', 'Deal 20% less while standing still'] },
  { n: 'Force', col: '#ff8f6b', a: ['dmg', 6], b: ['critDmg', 7], note: ['Heavy Hand', { dmg: 18 }], key: ['colossus', 'Colossus', 'Deal 45% more damage', 'Attack 25% slower'] },
  { n: 'Iron', col: '#ff9d4d', a: ['armor', 1.5], b: ['hp', 6], note: ['Iron Back', { armor: 5, hpP: 6 }], key: ['bastion', 'Living Bastion', 'Armour can reach 75% instead of 60%, and you gain 8%', 'Deal 15% less damage'] },
  { n: 'Roots', col: '#ff5a6e', a: ['hpP', 3], b: ['regen', 2], note: ['Deep Roots', { hpP: 10, regen: 6 }], key: ['blood', 'Blood Price', 'Deal 35% more damage', 'Every ability but your basic attack costs 3% of your health'] },
  { n: 'Thorns', col: '#d9a07a', a: ['thorns', 6], b: ['armor', 1], note: ['Briar Skin', { thorns: 20, armor: 3 }], key: ['eye', 'Short Temper', 'Being hit answers with a nova of your thorns, tripled', 'Lose 15% attack speed'] },
  { n: 'Decay', col: '#b5ef5c', a: ['dot', 7], b: ['dmg', 3], note: ['Slow Rust', { dot: 25 }], key: ['decay', 'Rot and Rust', 'Toxin, burning and pools deal double damage', 'Hits deal 25% less'] },
  { n: 'Vessels', col: '#a8f04a', a: ['area', 3], b: ['dot', 5], note: ['Wide Vessel', { area: 10, dmg: 6 }], key: ['sprawl', 'Boundless', '35% larger area for everything', 'Deal 12% less damage'] },
  { n: 'Harvest', col: '#d58bff', a: ['leech', 1], b: ['hp', 6], note: ['Fair Share', { leech: 3, hpP: 5 }], key: ['under', 'Grave Robber', 'Kills restore 2% health and 4% of your resource', 'Healing draughts do nothing'] },
  { n: 'Fortune', col: '#e0c68a', a: ['luck', 6], b: ['shard', 5], note: ['Tomb Diver', { luck: 20, shard: 15 }], key: ['gambler', "Gambler's Hands", 'Every hit deals between 40% and 200% damage', 'You never know which'] },
  { n: 'Storm', col: '#bfe9ff', a: ['boss', 3], b: ['aspd', 2], note: ['Stormtouched', { boss: 8, dmg: 8 }], key: ['conduit', 'Conduit', 'Every 5th hit arcs lightning into 3 foes for 70% damage', 'Lose 15% max health'] }
];
/** Notables at the heart of the outer wheels: one per theme, then one between each pair of neighbours. */
const FAR = [['Borrowed Hour', { cdr: 8, res: 12 }], ['The Fine Point', { crit: 7, critDmg: 20 }], ['Never Still', { aspd: 9, move: 5 }], ['Quarry Arm', { dmg: 16, boss: 8 }], ['Gatehouse', { armor: 7, hp: 35 }], ['Old Wood', { hpP: 9, regen: 10 }], ['Hedge of Knives', { thorns: 35, hpP: 4 }], ['Wet Season', { dot: 24, area: 5 }], ['Flood Stage', { area: 12, dot: 10 }], ['Gleaner', { leech: 4, shard: 15 }], ['Loose Earth', { luck: 25, xp: 6 }], ['Weather Eye', { boss: 14, aspd: 5 }]];
const BETWEEN = [["Clockmaker's Eye", { cdr: 5, crit: 5 }], ['Quick Study', { crit: 5, aspd: 6 }], ['Running Start', { move: 4, dmg: 12 }], ['Shield Arm', { dmg: 10, armor: 4 }], ['Bedrock', { armor: 4, hpP: 7 }], ['Bramble Heart', { regen: 8, thorns: 25 }], ['Rusty Nail', { thorns: 20, dot: 15 }], ['Spilled Cup', { dot: 15, area: 7 }], ['Wide Scythe', { area: 8, leech: 2 }], ['Grave Goods', { leech: 2, luck: 18 }], ['Lucky Strike', { luck: 12, boss: 8 }], ['Storm Clock', { aspd: 5, cdr: 5 }]];
/** The outermost notables, for heroes who mix trades and heroes who do not. */
const TRADE = [['Two Trades', { bor: 25 }], ['True to the Trade', { own: 20 }], ['Odd Jobs', { bor: 15, cdr: 5 }], ['Master Mason', { own: 14, dmg: 8 }], ['Lent Armour', { bor: 14, armor: 4 }], ['Deep Habit', { own: 14, hpP: 6 }], ['Picked Up on the Way', { bor: 14, regen: 8 }], ['Slow Craft', { own: 13, dot: 14 }], ['Other People\'s Tools', { bor: 16, area: 6 }], ['Family Business', { own: 14, leech: 2 }], ['Jack of All', { bor: 15, luck: 15 }], ['Last of the Line', { own: 14, boss: 9 }]];
/** Keystones on the outer edge. */
const FARKEY = [
  ['breath', 'Long Breath', 'Abilities recover 25% faster', 'Your basic attack deals 30% less damage'], ['first', 'First Word', 'Hits on a foe at full health deal 120% more damage', 'Hits on a foe below half health deal 15% less'],
  ['host', 'Among Many', '5% more damage for each foe close to you, up to 8', 'Deal 20% less damage to a foe that stands alone'], ['thin', 'Thin Skin', 'Deal 40% more damage', 'Have 30% less health'],
  ['stone', 'Weight of Stone', 'Take 20% less damage', 'Attack 10% slower and move 5% slower'], ['tread', 'Heavy Tread', 'Have 30% more health', 'Move 15% slower'],
  ['vows', 'Old Vows', 'Skills of your own class deal 25% more damage', 'Borrowed skills deal 40% less'], ['last', 'Last Word', 'Hits on a foe below a third of its health deal 60% more damage', 'Other hits deal 10% less'],
  ['open', 'Open Hand', 'Borrowed skills deal 30% more damage', 'Skills of your own class deal 15% less'], ['tide', 'Slow Tide', 'Health regeneration is tripled', 'You gain no health from kills'],
  ['purse', 'Deep Pockets', '60% more Soul Shards and 40% more loot rarity', 'Deal 10% less damage'], ['lone', 'Single Combat', 'Deal 35% more damage while only one foe is close', 'Deal 15% less while more than three are']
];
/** Bridges across the middle, from a theme to the one opposite: [theme, name, first node, second node]. */
const BRIDGES = [[1, 'The Slow Knife', { crit: 3 }, { dot: 10 }], [2, 'The Running Tap', { move: 2.5 }, { area: 5 }], [3, "The Reaper's Arm", { dmg: 9 }, { leech: 2 }], [4, 'The Paid Guard', { armor: 2.5 }, { luck: 10 }]];
const TREE_START = { chrono: 0, bell: 2, warden: 4, lamp: 6, blight: 8, scriv: 10, cutter: 11 };
/** Build nodes and links once. Coordinates are in tree units with the centre at 0,0. */
const TREE = (() => {
  const N = {}, add = (id, r, deg, o) => { const a = (deg - 90) * Math.PI / 180; N[id] = Object.assign({ id, x: Math.cos(a) * r, y: Math.sin(a) * r, to: [], st: {} }, o); return id; };
  const link = (a, b) => { N[a].to.push(b); N[b].to.push(a); }, S = (k, m = 1) => ({ [k[0]]: Math.round(k[1] * m * 10) / 10 });
  for (const c in TREE_START) add('s_' + c, TREE_START[c] % 2 ? 130 : 92, TREE_START[c] * 30, { kind: 'start', cls: c, n: c });
  THEMES.forEach((t, i) => {
    const d = i * 30, base = { col: t.col, th: i }, sm = (id, r, deg, k) => add(id, r, deg, Object.assign({ kind: 'small', n: t.n, st: S(k) }, base));
    sm(i + 'i', 165, d, t.a); sm(i + 'j', 165, d + 15, i % 2 ? t.b : ['hpP', 2]);                       // inner ring
    sm(i + 'p', 225, d, t.a); sm(i + 'q', 278, d - 5.5, t.b); sm(i + 'r', 278, d + 5.5, t.a);          // path that splits
    sm(i + 's', 338, d - 6.5, t.a); sm(i + 't', 338, d + 6.5, t.b);
    add(i + 'n', 316, d, Object.assign({ kind: 'note', n: t.note[0], st: t.note[1] }, base));
    sm(i + 'o', 395, d, t.a); sm(i + 'u', 415, d + 15, t.b);                                            // outer ring
    sm(i + 'v', 450, d, t.b);
    add(i + 'k', 512, d, Object.assign({ kind: 'key', n: t.key[1], ks: t.key[0], up: t.key[2], dn: t.key[3] }, base));
  });
  for (let i = 0; i < 12; i++) {
    const n = (i + 1) % 12; for (const [a, b] of [['i', 'p'], ['p', 'q'], ['p', 'r'], ['q', 's'], ['r', 't'], ['s', 'n'], ['t', 'n'], ['s', 'o'], ['t', 'o'], ['o', 'v'], ['v', 'k'], ['i', 'j'], ['o', 'u']]) link(i + a, i + b);
    link(i + 'j', n + 'i'); link(i + 'u', n + 'o');
  }
  for (const c in TREE_START) link('s_' + c, TREE_START[c] + 'i');
  // --- The far country: a second ring, twenty-four wheels, and what lies past them ---
  const mix = (r, deg, id, i, st, n) => add(id, r, deg, { kind: 'small', n: n || THEMES[i].n, col: THEMES[i].col, th: i, st });
  for (let i = 0; i < 12; i++) {
    const t = THEMES[i], u = THEMES[(i + 1) % 12], d = i * 30, half = k => S(k, 1);
    mix(478, d + 15, i + 'b1', i, half(t.b)); mix(545, d + 15, i + 'b2', i, half(u.a)); link(i + 'u', i + 'b1'); link(i + 'b1', i + 'b2');
    mix(620, d, i + 'ga', i, S(t.a, 1.2)); mix(612, d + 7.5, i + 'gb', i, { own: 4 }, 'Own trade'); mix(620, d + 15, i + 'gc', i, { hp: 8 }, 'Long road'); mix(612, d + 22.5, i + 'gd', i, { bor: 5 }, 'Borrowed trade');
    link(i + 'b2', i + 'gc'); link(i + 'ga', i + 'gb'); link(i + 'gb', i + 'gc'); link(i + 'gc', i + 'gd');
    // wheels: enter at the hub side, circle round, take the notable in the middle
    [[d, 'x', FAR[i], t, t], [d + 15, 'y', BETWEEN[i], t, u]].forEach(([deg, w, note, p, q]) => {
      const W0 = i + w, a0 = deg * Math.PI / 180, cx = Math.sin(a0) * 795, cy = -Math.cos(a0) * 795; mix(690, deg, W0 + 'e', i, S(p.b)); link(i + (w === 'x' ? 'ga' : 'gc'), W0 + 'e');
      for (let k = 0; k < 6; k++) { const a = a0 + Math.PI + k * Math.PI / 3, th = k % 2 ? q : p; N[W0 + k] = { id: W0 + k, kind: 'small', n: th.n, col: th.col, th: i, x: cx + Math.sin(a) * 58, y: cy - Math.cos(a) * 58, to: [], st: S(k % 3 ? th.a : th.b, 1.2) }; if (k) link(W0 + (k - 1), W0 + k); } link(W0 + '5', W0 + '0'); link(W0 + 'e', W0 + '0');
      N[W0 + 'n'] = { id: W0 + 'n', kind: 'note', n: note[0], st: note[1], col: p.col, th: i, x: cx, y: cy, to: [] }; link(W0 + '2', W0 + 'n'); link(W0 + '4', W0 + 'n');
      mix(905, deg, W0 + 'o', i, S(q.a, 1.3)); link(W0 + '3', W0 + 'o');
    });
    const K = FARKEY[i]; add(i + 'K', 972, d, { kind: 'key', n: K[1], ks: K[0], up: K[2], dn: K[3], col: t.col, th: i }); link(i + 'xo', i + 'K');
    add(i + 'N', 972, d + 15, { kind: 'note', n: TRADE[i][0], st: TRADE[i][1], col: u.col, th: i }); link(i + 'yo', i + 'N');
  }
  for (let i = 0; i < 12; i++) link(i + 'gd', (i + 1) % 12 + 'ga');
  // Six sockets on the middle ring, each a step inward between two themes. The bridges pass between the heroes' starts.
  for (let i = 0; i < 12; i += 2) { add(i + 'J', 348, i * 30 + 15, { kind: 'sock', n: 'Jewel socket', col: '#cfe3ea', th: i }); link(i + 'u', i + 'J'); }
  BRIDGES.forEach(([i, n, a, b], z) => { const f = i + 6, deg = [38, 82, 98, 142][z], o = { kind: 'small', n, br: i }; add(i + 'B', 100, deg, Object.assign({ st: a, col: THEMES[i].col, th: i }, o)); add(f + 'B', 100, deg + 180, Object.assign({ st: b, col: THEMES[f].col, th: f }, o)); link(i + 'j', i + 'B'); link(i + 'B', f + 'B'); link(f + 'B', f + 'j'); });
  return N;
})();
const STAT_TXT = {
  dmg: v => `+${v}% damage`, aspd: v => `+${v}% attack speed`, crit: v => `+${v}% crit chance`, critDmg: v => `+${v}% crit damage`, hp: v => `+${v} max health`, hpP: v => `+${v}% max health`,
  armor: v => `+${v}% armour`, move: v => `+${v}% move speed`, cdr: v => `+${v}% cooldown reduction`, area: v => `+${v}% area of effect`, res: v => `+${v}% resource gain`, regen: v => `+${v} health per 5s`,
  luck: v => `+${v}% loot rarity`, thorns: v => `+${v} thorns`, dot: v => `+${v}% damage over time`, leech: v => `+${v} health per kill`, boss: v => `+${v}% damage to elites and guardians`, shard: v => `+${v}% Soul Shards`,
  own: v => `+${v}% damage with skills of your own class`, bor: v => `+${v}% damage with borrowed skills`, xp: v => `+${v}% experience`
};

/* ---------- Additions to the existing tables ---------- */
Object.assign(STATS, {
  dot: ['Damage over Time', 7, 12, 2, 1.1, 1], thorns: ['Thorns', 6, 11, 4, 0.7, 0], leech: ['Health per Kill', 1, 2, 0.35, 5, 0],
  boss: ['Elite Damage', 5, 9, 1, 1.4, 1], shard: ['Soul Shards', 8, 14, 1, 0.5, 1]
});
Object.assign(UNIQUES, {
  sage: ["Scholar's Ruin", '1% more damage for every 20 total skill levels'],
  gemmed: ['Socketed Heart', 'All your support gems act one rank higher'],
  wealth: ['Full Cart', 'Double ore, herbs and crafting materials'],
  barbs: ['Living Hedge', 'Your thorns also strike on every 4th hit you land'],
  mirror: ['Second Hand', '12% chance for any ability to cost no cooldown']
});
