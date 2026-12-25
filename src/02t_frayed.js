/* =====================================================================
   2t. THE FRAYED SEAL: a second way to corrupt an item, and the innate buffs it can leave behind
   The Nameless Seal rolls an item's power as a whole. This one pulls on a single thread of it, with one of three ends.
   On an item: cor as with any corruption, pull, how it ended (a key of SEAL_ENDS), pulled, the stat it pulled on,
   imp, a key of IMPRINTS, and mute, for a stance that is switched off. Saves hold these keys, so never rename one.
   It is a chase currency with odds of its own: w4 is 0, so pickChase never gives it. See 04q_frayed.js.
   ===================================================================== */
MATS.fray = { n: 'Frayed Seal', col: '#e2503c', chase: 1, w4: 0, lesson: 'fray', t: 'Corrupts an item for good by pulling one thread of it. One affix drops, or one affix rises, or the item learns a buff of its own.' };
CHASE_KEYS.push('fray');
/** The ends and their chances. top: how often The Knot goes past the normal limit. past: the roll it then has, where 1 is the best there is. deep: how often The Snag takes two tiers and not one. */
const SEAL_ENDS = { snag: { n: 'The Snag', p: 0.4 }, knot: { n: 'The Knot', p: 0.35 }, stitch: { n: 'The Echoing Stitch', p: 0.25 } };
const PULL = { top: 0.4, past: 1.15, deep: 0.5 };
/** Chance of one from each source. Elites and keepers have it at map tier 1, and it grows as chase odds do. The rest are the same at any tier. */
const PULL_DROP = { elite: 0.004, boss: 0.06, guard: 0.25, duel: 0.2, lord: 0.5, last: 1 };

/** Numbers behind the buffs. r: a reach. t: how long. cd: seconds of rest, on the entries below for the ones you trigger. */
const IMP = {
  rubble: { move: 1.08, t: 4 }, dust: { light: 0.1, rest: 20 }, reach: 1.4, crumb: 0.01, wick: 1.12, still: 0.06,
  loose: { haste: 1.12, takes: 1.08 }, tight: { takes: 0.88, move: 0.92 }, patch: { ward: 0.15, t: 8 }, taut: { r: 280, blow: 10 }, trophy: { dmg: 1.2, t: 8 },
  pulse: { rest: 4, r: 130, blow: 6, dmg: 10 }, common: { t: 10, r: 260, share: 0.5 }, soul: { cut: 0.1, top: 0.5 }, again: { t: 4 }, bare: { dmg: 1.35, heal: 0.5 }
};
/** q: 0 plain, 1 good, 2 the ones worth chasing. as: none for what works by itself, 'stance' for what can be switched on its item, 'cast' for what a key triggers. */
const IMPRINTS = {
  rubble: { n: 'Kicked Rubble', q: 0, t: 'Breaking an urn, a crate or a barrel makes you 8% faster for 4 seconds' },
  dust: { n: 'Dust Coat', q: 0, t: 'Every 20 seconds, dust takes one light hit for you. A light hit is one worth up to 10% of your health' },
  reach: { n: 'Long Fingers', q: 0, t: 'Soul Shards come to you from 40% further away' },
  crumb: { n: 'Crumbs', q: 0, t: 'Breaking an urn, a crate or a barrel heals 1% of your health' },
  wick: { n: 'Spare Wick', q: 0, t: 'Your light reaches 12% further' },
  still: { n: 'Planted Feet', q: 0, t: '6% armour while you stand still' },
  loose: { n: 'Loose Weave', q: 1, as: 'stance', t: 'You attack and cast 12% faster', dn: 'You take 8% more damage' },
  tight: { n: 'Tight Weave', q: 1, as: 'stance', t: 'You take 12% less damage', dn: 'You move 8% slower' },
  patch: { n: 'Quick Patch', q: 1, as: 'cast', cd: 30, t: 'A ward worth 15% of your health for 8 seconds' },
  taut: { n: 'Pull Taut', q: 1, as: 'cast', cd: 18, t: 'Drags every lesser foe nearby to you, and wears down the poise of the rest' },
  trophy: { n: 'Trophy Thread', q: 1, t: 'Slaying an elite makes you deal 20% more damage for 8 seconds' },
  pulse: { n: 'Phantom Step', q: 2, t: 'A crit sets off everything your Perfect Dodge does, with a pulse that wears down poise. Once in 4 seconds' },
  common: { n: 'Common Thread', q: 2, as: 'cast', cd: 26, t: 'For 10 seconds, half of the stagger damage you deal to a foe also reaches everyone near it' },
  soul: { n: 'Borrowed Hours', q: 2, t: 'Each Soul Shard you pick up takes a tenth of a second off all your skill cooldowns' },
  again: { n: 'Unpicked', q: 2, as: 'cast', cd: 60, t: 'All your skills are ready at once, and cost nothing for 4 seconds' },
  bare: { n: 'Threadbare', q: 2, as: 'stance', t: 'You deal 35% more damage', dn: 'Healing works half as well' }
};
const IMP_KEYS = Object.keys(IMPRINTS), IMP_COL = ['#b9b4aa', '#8fd6d0', '#ff8a5c'], IMP_WORD = ['plain', 'good', 'rare'];
/** How the three grades share the buffs, and what one is worth to an item's score. */
const IMP_ODDS = [60, 28, 12], IMP_SCORE = [10, 38, 90];

Object.assign(LESSONS, {
  fray: { t: 'It is already coming apart', art: 'npc_hessel', p: () => ['Press this on an item and one thread of it comes loose. An affix can drop, an affix can rise, or the item can learn something of its own. Nothing can change it after that.', 'An Uncarved Slate shows which it will be. Gold affixes do not drop.', 'You only carry it for now. Bank it at the Namestone, finish the map, or go home to keep it.'], go: ['See the currencies', 'chase'] }
});
Object.assign(SOUNDS, {
  c_fray: s => { s.noise(0.5, 900, 4200, 0.2, 'bandpass', 3); [622, 587, 466, 311].forEach((f, i) => { s.tone(f, f * 0.97, 1.2, 'triangle', 0.14, 0.2 + i * 0.16); s.tone(f * 1.5, f * 1.42, 0.8, 'sine', 0.05, 0.22 + i * 0.16); }); s.tone(78, 52, 1.8, 'sine', 0.3, 0.2); },
  p_snag: s => { s.noise(0.3, 3800, 500, 0.32, 'bandpass', 2); s.tone(330, 140, 0.6, 'triangle', 0.18, 0.06); s.tone(90, 45, 0.6, 'sine', 0.3, 0.06); },
  p_knot: s => { s.noise(0.12, 1800, 3600, 0.2, 'bandpass', 3); [392, 587, 784].forEach((f, i) => s.tone(f, f, 1 - i * 0.15, 'triangle', 0.14, 0.08 + i * 0.09)); s.tone(98, 98, 0.8, 'sine', 0.25, 0.08); },
  p_stitch: s => { [0, 0.16, 0.32, 0.48, 0.64].forEach((d, i) => { s.noise(0.05, 5200, 7600, 0.12, 'bandpass', 4, d); const f = [523, 659, 784, 988, 1319][i]; s.tone(f, f, 1.3, 'triangle', 0.1, d); s.tone(f * 1.006, f, 1.1, 'sine', 0.05, d + 0.02); }); s.tone(131, 131, 1.9, 'sine', 0.22, 0.1); }
});
