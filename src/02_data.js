/* =====================================================================
   2. DATA: classes, loot, boons, upgrades, biomes, enemies
   ===================================================================== */
const CLASSES = {
  chrono: {
    name: 'Chronomancer', title: 'Keeper of the Last Hour', col: '#6fe0ff', dark: '#14405a', hp: 92, move: 236, dmg: 1,
    res: 'Entropy', resCol: '#6fe0ff',
    pitch: 'A fragile ranged caster who fights in two moments at once. Every attack leaves an Afterimage that repeats it one second later.',
    resText: 'Casting builds Entropy. At 100% you enter Temporal Overdrive: faster casts and a slowed world. Slay 3 foes before it ends or suffer the Backlash.',
    loop: ['Drop a Stasis Field on the pack', 'Volley into it so your echoes overlap', 'Lance the slowed line for double damage', 'Rewind to cash Entropy into health, or ride it into Overdrive']
  },
  warden: {
    name: 'Riftwarden', title: 'Sworn of the Broken Gate', col: '#ff9d4d', dark: '#5a2c10', hp: 145, move: 218, dmg: 1,
    res: 'Tether Charges', resCol: '#ffb06b',
    pitch: 'An armoured brawler who wants to be surrounded. Each nearby foe hardens your armour and sharpens your reflected damage.',
    resText: 'Four Tether Charges fuel your anchor and gravity wells. They return over time, and at once whenever you land a heavy impact.',
    loop: ['Anchor a pack into your lap, or zip to a heavy foe', 'Collapse a Graviton Well on the cluster', 'Finish flail combos, whose third blow refunds charges', 'Raise Bulwark while swarmed, then release the stored damage']
  },
  blight: {
    name: 'Blightcaller', title: 'Grave Herbalist', col: '#a8f04a', dark: '#2c4a10', hp: 104, move: 228, dmg: 1,
    res: 'Volatility', resCol: '#c4ff5e',
    pitch: 'A battlefield chemist. Your flasks leave puddles, and puddles that touch react. The floor is your weapon.',
    resText: 'Toxic stacks on foes build Volatility, which strengthens reactions. At 100% the next reaction goes Critical: double size and damage.',
    loop: ['Paint the pack with Acid to stack toxin', 'Add Frost to shatter armour, or Fire to detonate', 'Hold reactions for Critical Mass at 100%', 'Raise the fallen to start the next chain']
  }
};

/* ---------- Loot ---------- */
const RARITY = [
  { name: 'Common', col: '#cfc8ba', aff: 1, mul: 1 },
  { name: 'Rare', col: '#5aa9ff', aff: 2, mul: 1.15 },
  { name: 'Epic', col: '#c77bff', aff: 3, mul: 1.35 },
  { name: 'Mythic', col: '#ffb52e', aff: 4, mul: 1.6 }
];
const SLOTS = ['weapon', 'helm', 'armor', 'ring', 'relic'];
const SLOT_NAMES = {
  weapon: { chrono: ['Hour Staff', 'Sundial Rod', 'Bell-Ringer\'s Pole'], warden: ['Gate Flail', 'Portcullis Chain', 'Plumb Weight'], blight: ['Flask Belt', 'Embalmer\'s Kit', 'Still'] },
  helm: ['Hood', 'Kettle Helm', 'Plaster Mask'], armor: ['Burial Coat', 'Gate Plate', 'Mason\'s Apron'], ring: ['Mourning Band', 'Signet', 'Coffin Ring'], relic: ['Hand Bell', 'Prayer Slate', 'Lock of Hair']
};
const ITEM_PRE = ['Rain-Worn', 'Lime-Burnt', 'Unclaimed', 'Rusted', 'Candle-Black', 'Chalk', 'Mourner\'s', 'Moth-Eaten', 'Ledgered', 'Exhumed', 'Quiet', 'Iron-Bound'];
const ITEM_SUF = ['of the Last Mason', 'of Wet Slate', 'of the Struck Line', 'of a Kept Promise', 'of the Long Stair', 'of No One in Particular', 'of the Cold Kiln', 'of Unread Letters'];
/** Stat table: [label, base min, base max, growth per floor, score weight, is percent] */
const STATS = {
  dmg: ['Damage', 5, 9, 2, 2.2, 1], aspd: ['Attack Speed', 4, 8, 0.6, 2.2, 1], crit: ['Crit Chance', 3, 6, 0.4, 2.8, 1],
  critDmg: ['Crit Damage', 10, 20, 2, 0.8, 1], hp: ['Max Health', 8, 14, 4, 1, 0], armor: ['Armour', 3, 5, 0.5, 2.6, 1],
  move: ['Move Speed', 3, 6, 0.2, 1.7, 1], cdr: ['Cooldown Reduction', 4, 7, 0.4, 2.3, 1], area: ['Area of Effect', 5, 9, 0.8, 1.7, 1],
  res: ['Resource Gain', 8, 15, 1, 0.9, 1], regen: ['Health per 5s', 2, 4, 0.8, 1.8, 0], luck: ['Loot Rarity', 5, 12, 1, 0.8, 1]
};
const IMPLICIT = { weapon: ['dmg', 8, 5], helm: ['hp', 10, 6], armor: ['armor', 5, 1], ring: ['crit', 4, 0.8], relic: ['area', 7, 1.6] };
const UNIQUES = {
  bounce: ['Stone\'s Throw', 'Hits have +1 Chain Bounce for 40% damage'],
  critRes: ['The Struck Bell', 'Crits restore 5% of your resource'],
  leech: ['Widow\'s Portion', 'Kills heal 2% of max health'],
  lastStand: ['Back to the Wall', 'Deal 45% more damage below 35% health'],
  dashKill: ['Next in Line', 'Kills shave 0.6s off your dash cooldown'],
  ward: ['Eighth Prayer', 'A ward negates one hit every 8 seconds'],
  nova: ['Slammed Door', 'Being hit releases a retaliating nova'],
  ignite: ['Kiln Tongue', 'Hits have a 20% chance to ignite foes'],
  execute: ['Full Stop', 'Instantly slay normal foes below 15% health'],
  giant: ['Statue Breaker', 'Deal 35% more damage to elites and bosses'],
  lance: ['Verdict', 'Every 10th hit calls down a bolt for 300% damage'],
  greed: ['Pauper\'s Purse', 'Foes drop 50% more Soul Shards']
};

/* ---------- Corrupted boons ---------- */
const BOONS = {
  split: { n: 'Splintered Rod', up: 'Your projectiles split into 3', dn: 'Projectiles deal 20% less damage', max: 1, ic: 'Ψ' },
  quake: { n: 'Heavy Tread', up: 'Dashing leaves a shockwave', dn: 'Dash cooldown is 20% longer', max: 2, ic: '◎' },
  volatile: { n: 'Shared Grave', up: 'Foes explode on death, harming their allies', dn: 'Foes move 15% faster', max: 2, ic: '✹' },
  glass: { n: 'Thin Plaster', up: 'Deal 50% more damage', dn: 'Lose 30% max health', max: 2, ic: '◇' },
  blood: { n: 'Red Tithe', up: 'Heal for 3% of damage dealt', dn: 'Health orbs no longer drop', max: 1, ic: '♆' },
  dark: { n: 'Snuffed Candle', up: '+25% crit chance', dn: 'Your light shrinks by 40%', max: 1, ic: '☾' },
  swarm: { n: 'Open House', up: '+70% loot and Soul Shards', dn: '40% more foes per room', max: 2, ic: '⁂' },
  elite: { n: 'Persons of Note', up: 'Elites always drop Epic or better', dn: 'Elites appear far more often', max: 1, ic: '♛' },
  frenzy: { n: 'Running Tally', up: 'Each kill grants 4% attack and move speed, up to 40%', dn: 'All stacks are lost when hit', max: 1, ic: '➶' },
  wounds: { n: 'Second Stroke', up: 'Crits strike again for 60% damage', dn: 'Non-crits deal 15% less', max: 1, ic: '≋' },
  lead: { n: 'Lead Lining', up: 'Take 35% less damage', dn: 'Move 12% slower', max: 1, ic: '▣' },
  storm: { n: 'Loud Weather', up: 'Lightning strikes a nearby foe every 1.4s', dn: 'Sometimes it aims at you', max: 2, ic: 'ϟ' },
  rush: { n: 'Borrowed Hours', up: '30% cooldown reduction', dn: 'Take 20% more damage', max: 2, ic: '↻' },
  titan: { n: "Monumental", up: '+35% area of effect and +25% max health', dn: 'You are a larger target', max: 1, ic: '⬢' },
  blades: { n: 'Three Swords', up: 'Three spectral blades circle you', dn: 'Foes have 12% more health', max: 2, ic: '✢' },
  vault: { n: 'Grave Goods', up: 'Two more chests on every floor', dn: 'Traps and terrain deal double damage', max: 1, ic: '⚿' }
};

/* ---------- Sanctuary upgrades ---------- */
const UPGRADES = [
  { id: 'vit', g: 'Body', n: 'Stubborn Heart', t: '+8% max health', max: 5, c: 30 },
  { id: 'might', g: 'Body', n: 'Strong Arms', t: '+5% damage', max: 5, c: 35 },
  { id: 'swift', g: 'Body', n: 'Sure Feet', t: '+3% move speed', max: 3, c: 40 },
  { id: 'prec', g: 'Body', n: 'Sharp Eyes', t: '+3% crit chance', max: 5, c: 40 },
  { id: 'flask', g: 'Body', n: 'Deeper Flask', t: '+1 healing draught', max: 2, c: 90 },
  { id: 'wind', g: 'Body', n: 'Second Breath', t: 'Survive death once per run', max: 1, c: 260 },
  { id: 'luck', g: 'Fortune', n: 'Keen Eye', t: '+12% loot rarity chance', max: 5, c: 45 },
  { id: 'greed', g: 'Fortune', n: 'Deep Pockets', t: '+12% Soul Shards', max: 4, c: 50 },
  { id: 'cache', g: 'Fortune', n: 'Buried Cache', t: 'Begin with a find; each rank raises its rarity', max: 3, c: 70 },
  { id: 'reroll', g: 'Fortune', n: 'Second Cast', t: '+1 boon reroll per run', max: 3, c: 60 },
  { id: 'chrono1', g: 'Chronomancer', n: 'Second Echo', t: 'Attacks echo a second time', max: 1, c: 200 },
  { id: 'chrono2', g: 'Chronomancer', n: 'Borrowed Time', t: 'Overdrive lasts 2s longer', max: 1, c: 140 },
  { id: 'chrono3', g: 'Chronomancer', n: 'Safe Return', t: 'Rewind heals twice as much', max: 1, c: 120 },
  { id: 'warden1', g: 'Riftwarden', n: 'Fifth Link', t: '+1 Tether Charge', max: 1, c: 140 },
  { id: 'warden2', g: 'Riftwarden', n: 'Heavier Stone', t: 'Wells are 35% larger and stronger', max: 1, c: 200 },
  { id: 'warden3', g: 'Riftwarden', n: 'Iron Back', t: 'Reflected damage is doubled', max: 1, c: 120 },
  { id: 'blight1', g: 'Blightcaller', n: 'Unstable Reagents', t: 'Reactions are 30% larger', max: 1, c: 200 },
  { id: 'blight2', g: 'Blightcaller', n: 'Rich Harvest', t: 'Raise 2 more clay-born', max: 1, c: 140 },
  { id: 'blight3', g: 'Blightcaller', n: 'Slow Drying', t: 'Puddles last 50% longer', max: 1, c: 120 }
];
const upCost = u => Math.round(u.c * Math.pow(1.6, Save.up(u.id)));

/* ---------- Biomes ---------- */
const BIOMES = [
  { name: 'The Weeping Steps', floor: [58, 60, 62], wall: [30, 31, 34], face: [70, 72, 74], tint: [52, 62, 38], torch: '#ffd08a', haz: '#5a7a86', hazName: 'Cold Water', amb: '#5a6474', air: 'rain', foes: { ghoul: 5, mite: 4, archer: 3, brute: 1 } },
  { name: 'The Pallid Orchard', floor: [58, 50, 40], wall: [34, 30, 26], face: [74, 68, 58], tint: [104, 66, 38], torch: '#ffc46a', haz: '#c8963a', hazName: 'Bitter Sap', amb: '#6a6258', air: 'moth', foes: { ghoul: 3, mite: 4, bloat: 2, pod: 3, archer: 2, brute: 1 } },
  { name: 'The House of Ledgers', floor: [66, 48, 34], wall: [30, 22, 18], face: [64, 48, 38], tint: [96, 84, 62], torch: '#ffcf7a', haz: '#4a3a5e', hazName: 'Spilled Ink', amb: '#524a48', air: 'page', foes: { wraith: 3, shield: 3, archer: 2, cultist: 4, mite: 2, brute: 1 } },
  { name: 'The Lime Kilns', floor: [66, 46, 38], wall: [36, 24, 20], face: [72, 46, 36], tint: [108, 102, 92], torch: '#ffa04e', haz: '#e4e8b0', hazName: 'Quicklime', amb: '#665850', air: 'dust', foes: { brute: 2, bloat: 4, shield: 3, cultist: 2, ghoul: 3, necro: 1 } },
  { name: 'The Unmarked Hall', floor: [42, 43, 50], wall: [18, 18, 22], face: [46, 47, 54], tint: [112, 90, 48], torch: '#ffe0a0', haz: '#20222c', hazName: 'Still Water', amb: '#4c4e5e', air: 'gold', foes: { wraith: 3, cultist: 3, necro: 2, shield: 3, brute: 2, pod: 1, mite: 3 } }
];

/* ---------- Enemies ---------- */
const FOES = {
  ghoul: { n: 'Unnamed', hp: 34, dmg: 10, spd: 128, r: 15, cost: 2, sh: 1 },
  mite: { n: 'Deathwatch Beetle', hp: 14, dmg: 6, spd: 182, r: 10, cost: 1, sh: 1 },
  archer: { n: 'Wall Archer', hp: 26, dmg: 11, spd: 96, r: 14, cost: 2, sh: 1 },
  brute: { n: 'Gravebearer', hp: 120, dmg: 20, spd: 74, r: 27, cost: 5, sh: 3, heavy: true },
  cultist: { n: 'Scrivener', hp: 40, dmg: 9, spd: 90, r: 15, cost: 3, sh: 2 },
  bloat: { n: 'Limeburst', hp: 40, dmg: 20, spd: 104, r: 19, cost: 2, sh: 1 },
  shield: { n: 'Doorward', hp: 62, dmg: 14, spd: 88, r: 18, cost: 3, sh: 2 },
  pod: { n: 'Weeping Root', hp: 52, dmg: 9, spd: 0, r: 18, cost: 3, sh: 2, heavy: true },
  wraith: { n: 'Shroud', hp: 38, dmg: 14, spd: 120, r: 15, cost: 3, sh: 2 },
  necro: { n: 'Hired Mourner', hp: 64, dmg: 10, spd: 80, r: 17, cost: 5, sh: 3 }
};
const ELITE = {
  molten: { n: 'Kiln-Hot', col: '#ff7a2b' }, vampiric: { n: 'Leeching', col: '#ff3f6e' }, hasted: { n: 'Quickened', col: '#ffe45e' },
  shielding: { n: 'Warded', col: '#7fc6ff' }, splitting: { n: 'Splitting', col: '#8dff9a' }, mortar: { n: 'Erupting', col: '#d58bff' }
};
const BOSSES = [
  { n: 'Marrec the Gatewright', art: 'bone', hp: 850, r: 44, spd: 74, dmg: 16, atk: [['slam', 'cone', 'radial'], ['slam', 'charge', 'radial', 'cone'], ['charge', 'ringgap', 'slam', 'meteors']] },
  { n: 'Mother Graft', art: 'brood', hp: 960, r: 46, spd: 62, dmg: 16, atk: [['radial', 'broodcall', 'pools'], ['spiral', 'pools', 'charge', 'broodcall'], ['spiral', 'meteors', 'pools', 'ringgap']] },
  { n: 'The Six Clerks', art: 'choir', hp: 1080, r: 42, spd: 66, dmg: 17, atk: [['lines', 'radial', 'blink'], ['lines', 'spiral', 'blink', 'ringgap'], ['blink', 'lines', 'spiral', 'beams']] },
  { n: 'Brannoc, the Kiln', art: 'cinder', hp: 1220, r: 48, spd: 80, dmg: 19, atk: [['cone', 'meteors', 'charge'], ['charge', 'meteors', 'slam', 'radial'], ['meteors', 'ringgap', 'charge', 'beams']] },
  { n: 'King Osmer', art: 'eye', hp: 1550, r: 50, spd: 58, dmg: 21, atk: [['beams', 'radial', 'lines'], ['beams', 'spiral', 'meteors', 'blink'], ['beams', 'ringgap', 'spiral', 'lines', 'meteors']] },
  { n: 'The Twice-Buried', art: 'buried', hp: 620, r: 38, spd: 66, dmg: 15, atk: [['slam', 'cone'], ['slam', 'charge', 'cone'], ['charge', 'slam', 'radial']] },
  { n: 'Ysolde, Who Kept the Lamps', art: 'moth', hp: 700, r: 36, spd: 84, dmg: 15, atk: [['radial', 'broodcall'], ['spiral', 'blink', 'broodcall'], ['spiral', 'blink', 'radial']] },
  { n: 'Aldous Quill, Reader of the Dead', art: 'quill', hp: 800, r: 34, spd: 78, dmg: 16, atk: [['lines', 'blink'], ['lines', 'radial', 'blink'], ['lines', 'spiral', 'blink', 'pools']] },
  { n: 'Edrin, Who Forgot', art: 'edrin', hp: 900, r: 30, spd: 108, dmg: 17, atk: [['charge', 'cone'], ['charge', 'cone', 'blink'], ['charge', 'slam', 'blink', 'cone']] },
  { n: 'Halloran, the Last Doorward', art: 'door', hp: 960, r: 38, spd: 76, dmg: 16, atk: [['cone', 'charge'], ['cone', 'ringgap', 'charge'], ['charge', 'ringgap', 'slam', 'cone']] }
];
