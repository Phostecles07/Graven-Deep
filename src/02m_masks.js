/* =====================================================================
   2m. SOUL-BINDING, MASKS AND SILENCE ZONES: their words and numbers
   ===================================================================== */
/** Deep-Touched lines, two made for each slot. Items hold these keys, so never rename one. */
const BINDS = {
  sight: { on: 'armor', t: 'You have 0.04 seconds longer to make a Perfect Dodge' },
  fist: { on: 'weapon', t: 'You deal 20% more poise damage' },
  first: { on: 'weapon', t: '+1 rank to your first worn skill' },
  debt: { on: 'relic', t: '+1 rank to all borrowed skills' },
  knees: { on: 'ring', t: 'Foes stay staggered half a second longer' },
  rinse: { on: 'helm', t: 'Healing draughts also clear burning, toxin and slows' },
  great: { on: 'relic', t: 'Your great name counts one depth deeper, up to 5' },
  nape: { on: 'armor', t: '10% less damage from anything you are not facing' },
  sip: { on: 'helm', t: 'Tonics last for two entries' },
  burden: { on: 'ring', t: '15% more damage while you carry 50 Weight or more' }
};
const BIND_KEYS = Object.keys(BINDS), BIND = { lv: 60, cost: 200, win: 0.04, poise: 1.2, down: 0.5, back: 0.9, load: 50, dmg: 1.15, col: '#b07bff' };

/** What a foe's face lets you do. a: the basic attack, d: the dash. rate and cd: seconds between them. Kinds of foe without a face have no Mask. */
const MASKS = {
  ghoul: { n: 'The Unnamed', col: '#d8cdb8', a: 'Claws, each hit quicker than the last', d: 'Leap at a foe and hold it', rate: 0.36, cd: 1.1 },
  archer: { n: 'The Wall Archer', col: '#c9d08a', a: 'Long arrows that go through everything', d: 'Leap back and loose three', rate: 0.5, cd: 1.3 },
  brute: { n: 'The Gravebearer', col: '#b9a18e', a: 'A slow slam that breaks poise', d: 'A stomp nothing can stop', rate: 0.95, cd: 1.7 },
  cultist: { n: 'The Scrivener', col: '#d58bff', a: 'Ink that seeks its reader', d: 'A short blink that leaves ink behind', rate: 0.48, cd: 1.2 },
  bloat: { n: 'The Limeburst', col: '#e8ff9a', a: 'Throw lumps of quicklime', d: 'Burst, and come together a step away', rate: 0.7, cd: 1.6 },
  shield: { n: 'The Doorward', col: '#c98a4e', a: 'Hit them with the door', d: 'Charge behind the door, which stops what it meets', rate: 0.6, cd: 1.5 },
  wraith: { n: 'The Shroud', col: '#bfe8f4', a: 'A cold touch that slows', d: 'Pass through whole rows of foes', rate: 0.4, cd: 1.1 },
  necro: { n: 'The Hired Mourner', col: '#6dffa6', a: 'A wail that raises small dead to help you', d: 'Change places with one you raised', rate: 0.75, cd: 1.3 }
};
/** cracks: how much a Mask can take. tick: lost each second, struck: lost at each blow. at: health share an elite must be under. shard, epi and top: what each kill banks, and how many count. hold: seconds the dash key is held to break it. slam: poise the Gravebearer's slam wears down. */
const MASK = { cracks: 100, tick: 0.5, struck: 10, at: 0.15, shard: 0.02, epi: 0.01, top: 50, hold: 0.9, slam: 6 };

/** full: Resonance a zone can give. least: less than this is not worth a wave. blow: poise the wave takes at full. keep: seconds it waits for you outside. */
const HUSH = { full: 100, least: 10, blow: 60, dmg: 60, r: 260, keep: 60, struck: 20, faint: 0.5, each: 9, elite: 22 };

Object.assign(LESSONS, {
  bind: { t: 'It wants to stay', art: 'npc_hessel', p: () => ['Hessel can bind an item to your soul with shards. It gains one Deep-Touched line and nothing can ever change it again.', 'Do your other work on the item first. A bound item cannot be tempered, socketed, carved or corrupted.'], go: ['Open the bench', 'bench'] },
  mask: { t: 'The Borrowed Face', art: 'facemirror', p: w => [`The mirror is awake. Wear an elite down below 15% health, then finish it with your basic attack to take its Mask.`, `A Mask replaces your basic attack and your dash. Your three skills stay. It cracks with time and with every blow you take, and each kill banks more Soul Shards and Epitaph rubbings for the rest of the map.`, `${{ touch: 'Hold the dash button', pad: 'Hold the dash button', keys: `Hold ${Binds.tell('Space', w)}` }[w]} to break it yourself. What you banked is kept.`] },
  hush: { t: 'A Silence Zone', art: 'husharch', p: () => ['Past the arch there is no sound, and nothing marks where a blow will land. Watch the foes themselves: each one moves in its own way before it strikes.', 'Damage you deal inside builds Resonance. Step out and it breaks loose as a wave that wears down poise. You can carry it for a minute, so it may be worth taking to the guardian.', 'If you want thin outlines inside, turn on Faint outlines in silence under Settings. Resonance then builds at half speed.'] }
});
