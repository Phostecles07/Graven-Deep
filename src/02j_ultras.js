/* =====================================================================
   2j. ATLAS GUARDIANS AND ULTRA UNIQUES: who they are and what they say
   ===================================================================== */
/**
 * Guardians stand in for the usual keeper of an influenced map. They have the shape of BOSSES, but a list of their own because saves point into BOSSES by number.
 * An average keeper has 964 health here, so the Ink-Drinker has twice that, the Bell-Ringer 1.8 and the Ore-Golem 1.5. key: what it rules by. ult: what it drops.
 */
const GUARDS = {
  ink: { key: 'ink', n: 'The Ink-Drinker', art: 'ink', hp: 1928, r: 42, spd: 64, dmg: 13, ult: 'cup', atk: [['gulp', 'gulp', 'pools', 'cone', 'radial'], ['gulp', 'gulp', 'pools', 'spiral', 'cone'], ['gulp', 'gulp', 'spiral', 'blink', 'radial']] },
  ringer: { key: 'ringer', n: 'The Hollow Bell-Ringer', art: 'ringer', hp: 1735, r: 40, spd: 70, dmg: 12, ult: 'clapper', atk: [['toll', 'toll', 'toll', 'radial'], ['toll', 'toll', 'toll', 'ringgap'], ['toll', 'toll', 'toll', 'ringgap', 'radial']] },
  ore: { key: 'ore', n: 'The Ore-Golem', art: 'ore', hp: 1446, r: 48, spd: 56, dmg: 13, ult: 'vein', atk: [['slam', 'cone', 'charge'], ['slam', 'charge', 'meteors', 'cone'], ['slam', 'charge', 'meteors', 'lines']] }
};
/** Guardians can stand in maps of these tiers, once a name of the first of them is carved. */
const SWAY_FROM = 11, SWAY_TO = 15, SWAY_MAPS = 3, GUARD_ODDS = 1 / 3;

/** One for each great keeper; the Erased Lords add theirs in 02n. boss: a place in BOSSES. guard: a key of GUARDS. lord: a key of LORDS. up is what it does and dn what it costs. Saves hold these keys, so never rename one. */
const ULTRAS = {
  sword: { n: 'The Sword That Knows the Way', slot: 'weapon', boss: 8, up: 'Your dash has no cooldown and casts your second worn skill where it ends', dn: 'Each dash costs 6% of your health, and that cast deals 60% damage', say: 'It was never lost. He was.' },
  record: { n: 'Struck From the Record', slot: 'helm', boss: 4, up: 'Packs never notice you until you strike, and your first hit on a foe that has not noticed you deals four times the damage', dn: 'You have no healing draughts', say: 'There was a king. There was not a king.' },
  gate: { n: 'Gate Without a Wall', slot: 'armor', boss: 0, up: 'Your dash leaves a real gate behind for 4 seconds, up to three at once. Foes and their shots cannot pass it, and you can', dn: 'Your dash no longer protects you from hits', say: 'He never said what it was keeping out.' },
  hand: { n: 'The Grafted Hand', slot: 'ring', boss: 1, up: 'The Support Gems in your first worn skill work on all three, whether they would fit or not', dn: 'The sockets of the other two are sealed', say: 'It fits. It fits everyone.' },
  order: { n: 'Standing Order', slot: 'relic', boss: 2, up: 'Every third basic attack casts your next worn skill for nothing, in order. A skill comes round again once half its cooldown is over', dn: 'You cannot cast those skills yourself. Their keys only choose which one is next', say: 'Signed six times, in six hands.' },
  load: { n: 'Brannoc\'s Last Load', slot: 'relic', boss: 3, up: 'Normal gear drops become Chisel Shards and Soul Shards. 40 Chisel Shards make a Name Chisel', dn: 'No normal gear drops for you. The Uncarved and the Draught of Greed add nothing to it', say: 'Forty to the cart. Always forty.' },
  second: { n: 'The Second Stone', slot: 'armor', boss: 5, up: 'Instead of dying you fight on as a shade for 8 seconds. Slay an elite, a guardian or 8 foes in that time and you climb back out', dn: 'Each time costs 20% of your maximum health until the map ends, four times at most. Nothing else can save you from death', say: 'They only checked the first one.' },
  lamp: { n: 'Someone Else\'s Lamp', slot: 'relic', boss: 6, up: 'Every foe in your light burns, and your worn skills start wherever you point inside it', dn: 'The light shrinks as you lose health', say: 'She would like it back.' },
  list: { n: 'The Open List', slot: 'helm', boss: 7, up: 'Elites and guardians are numbered. Slain in order, each one drops an extra item, and each item is one rarity higher than the last', dn: 'Slay one out of order and elites drop nothing for the rest of the map', say: 'There is a space at the bottom.' },
  pass: { n: 'No One Passes', slot: 'armor', boss: 9, up: 'Hold dash to brace, and everything from the front is blocked. A brace timed to the hit counts as a Perfect Dodge', dn: 'You cannot dash. While braced you walk slowly and cannot attack', say: 'He held it for eleven years. Then he put it down.' },
  cup: { n: 'The Drunk Cup', slot: 'relic', guard: 'ink', up: 'Slaying an elite gives you its affix as a small name for 20 seconds, up to three at once', dn: 'Bargains and tonics do nothing for you', say: 'Somebody else\'s name, still warm.' },
  clapper: { n: 'The Silent Clapper', slot: 'ring', guard: 'ringer', up: 'Your skills have no cooldowns of their own. A Perfect Dodge makes them all ready at once', dn: 'Without one, they only come back together, 10 seconds after the first', say: 'You will know when. That is the whole trick.' },
  vein: { n: 'Heart of the Vein', slot: 'armor', guard: 'ore', up: 'A shell as strong as your health takes every hit first, and is whole again 4 seconds after the last one', dn: 'When it breaks you are stunned for 1.5 seconds. Only draughts and Namestones heal you', say: 'Still warm. Still digging.' }
};
const ULTRA_COL = '#ff4256';
const ultraBoss = u => u.uber ? LAST_FULL : u.lord ? LORDS[u.lord] : u.guard ? GUARDS[u.guard] : BOSSES[u.boss];
/** The colour an item is shown in, and the word for how rare it is. */
const hue = it => it.ult ? ULTRA_COL : it.une ? UNE_COL : it.word ? WORD_COL : RARITY[it.rar].col, rareName = it => it.ult ? 'Ultra' : it.une ? 'Unerased' : it.word ? 'True Word' : RARITY[it.rar].name;
/** Chance from one kill: 10% from the Unwritten read in full, 5% from it otherwise, 4% from an Erased Lord, 3% from a Guardian, and from a story boss 0.5% at tier 11 rising to 1% at tier 16. */
const ultraOdds = (u, t) => u.uber ? 0.1 : u.lord === 'unwritten' ? 0.05 : u.lord ? 0.04 : u.guard ? 0.03 : t < 11 ? 0 : 0.005 * (1 + Math.min(1, (t - 11) / 5));
/** Chance of this kill when x is how far bad luck has come, from 0 to 1. It creeps up first and climbs steeply at the end. */
const ultraNow = (p, x) => x >= 1 ? 1 : p + (1 - p) * Math.pow(x, 6);
Object.assign(LESSONS, {
  sway: { t: 'Something leans on the wall', art: 'boss_ink', p: () => ['Three places between tier 11 and 15 now answer to someone whose name has been struck out. They are marked in red on the Atlas.', 'Each has a one in three chance that something older stands where the usual keeper should. When you clear one, the mark moves elsewhere.'], go: ['To the Atlas', 'atlas'] },
  g_ink: { t: 'The Ink-Drinker', art: 'boss_ink', p: () => ['It drinks whatever your skills have put on you, and spits each thing back as a slow shot.', 'Step out of its reach, or give it something you do not need. A Perfect Dodge as it swallows makes it choke.'] },
  g_ringer: { t: 'The Hollow Bell-Ringer', art: 'boss_ringer', p: () => ['It puts out the lights. Count the bell instead: one toll is a sweep around it, two is a blow where you stand, three is a charge. Pale rings show each toll.', 'Three Perfect Dodges in a row light the hall for ten seconds, and it takes half as much again while they last. Being hit starts the count again.'] },
  g_ore: { t: 'The Ore-Golem', art: 'boss_ore', p: () => ['Four plates turn most of your damage away. Stagger it to knock one off. It gets quicker each time.', 'A broken plate can be mined where it lies, even in the middle of the fight, if you can find the time.'] },
  ultra: { t: 'An Ultra Unique', art: 'npc_hessel', p: () => ['It changes a rule of the game, and asks something for it. You can wear only one at a time. It cannot be corrupted.', 'Each great keeper holds one. Every kill without it brings it closer. The Uniques tab of your stash keeps a place for each.'], go: ['To the stash', 'stash'] }
});
