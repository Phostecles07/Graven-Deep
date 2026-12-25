/* =====================================================================
   2l. CHISEL BENCH AND MAP DRAUGHTS: their words and numbers
   ===================================================================== */
/** One for each story stone, in the order of EPITAPHS. Cut into a helm, armour, a ring or a relic. on: where it goes, or anywhere but a weapon. Saves hold these keys, so never rename one. */
const EPIS = {
  joan: { n: 'Joan Tarrow, midwife', col: '#f0e0c8', t: 'The first hit you take in each room is halved' },
  masons: { n: 'Thirty-nine masons', on: ['armor'], col: '#a9b2c4', t: '1% armour for each foe close to you, up to 12%' },
  ansa: { n: 'Ansa', on: ['ring'], col: '#d58bff', t: 'A Perfect Dodge heals 4% of your health' },
  little: { n: 'Little Lamp', on: ['relic'], col: '#ffcf7a', t: 'Your light reaches 30% further, and foes at its edge are slowed by 15%' },
  corin: { n: 'Corin Aune, clerk', on: ['helm'], col: '#9d8cff', t: 'Elites are twice as likely to give up their name' },
  mother: { n: 'Mother of Pim', on: ['helm'], col: '#7fc6ff', t: '10% more gathering and crafting experience' },
  bess: { n: 'Bess Holloway', on: ['armor'], col: '#8dff9a', t: 'Carry one more healing draught' },
  kiln: { n: 'Whoever has the kiln after me', on: ['ring'], col: '#ff8a4a', t: 'Burning foes take 12% more damage from you' },
  queen: { n: 'The Queen', on: ['helm', 'relic'], col: '#ff8fb0', t: '25% more loot rarity while you carry no small name' },
  hand: { n: 'Your own hand', col: '#d9cdb8', t: 'One affix on this item, picked when you cut it, counts 50% more' }
};
const EPI_KEYS = Object.keys(EPIS); EPI_KEYS.forEach((k, i) => { EPIS[k].id = k; EPIS[k].i = i; });
const EPI = { ward: 0.5, foes: 12, sip: 0.04, light: 1.3, edge: 0.7, slow: 0.85, xp: 0.1, burn: 0.12, luck: 25, hand: 1.5 };
/** Over-Carving. hold, crack: chance at Smithing 1 and 99, and what is left goes blank. share: how much of its strength the extra name has. top: how many can work at once. */
const OVER = { cost: 3, hold: [0.45, 0.65], crack: [0.35, 0.2], steady: 0.08, share: 0.6, top: 2, base: 1.6, room: 3 };
/** Chances that a map's guardian and an elite leave a Name Chisel or a rubbing. The Atlas Tree adds to the guardian's. */
const CARVE_LOOT = { chisel: 0.25, rub: 0.15, spare: 0.08, table: 0.12, eChisel: 0.03, eRub: 0.02 };

/** Poured on a map before it is opened, one each. use: [herb, how many]. seal: also takes a Nameless Seal. Maps hold these keys. */
const DRAUGHTS = {
  iron: { n: 'Draught of Iron', lv: 10, use: [0, 4], col: '#b9a18e', t: 'Six more ore veins' },
  tea: { n: 'Gravedigger\'s Tea', lv: 20, use: [1, 4], col: '#b6e04a', t: '25% more foes' },
  greed: { n: 'Draught of Greed', lv: 35, use: [2, 4], col: '#5fd0e0', t: 'Common and Rare gear turns into Soul Shards as it drops, at double salvage value' },
  loud: { n: 'Loud Water', lv: 50, use: [3, 4], col: '#ff8a4a', t: 'Elites carry one more affix and drop one more item' },
  mourn: { n: 'Mourner\'s Cup', lv: 65, use: [4, 5], col: '#e07bff', t: 'The guardian has 30% more health and drops twice as many maps' },
  black: { n: 'Black Draught', lv: 80, use: [4, 6], seal: 1, col: '#d43b6a', t: 'Corrupts the map, which keeps every line it already had' }
};
Object.assign(LESSONS, {
  bench: { t: 'A Name Chisel', art: 'npc_hessel', p: () => ['This one is for cuts that last. Hessel can put an Epitaph on a helm, armour, a ring or a relic. You need a rubbing of its stone, and to have read it in the story.', 'Three chisels buy a try at Over-Carving: one more name on an item that already carries one. It can also crack the item or wipe it bare.'], go: ['To the bench', 'bench'] }
});
