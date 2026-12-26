/* =====================================================================
   2s. WEAPON AND ARMOUR BASES: what a piece is made as, and the rule that comes with it
   On an item: base, a key of BASES. Saves hold these keys, so never rename one. old: 1 for gear from before there were bases,
   which keeps its name, picture and first stat, gains the rule, and can still take any True Word.
   Rings, relics and Ultra Uniques have no base. See 04p_bases.js for what the rules do.
   ===================================================================== */
SLOTS.push('gloves', 'boots', 'offhand');
Object.assign(IMPLICIT, { gloves: ['aspd', 4, 0.6], boots: ['move', 5, 0.25], offhand: ['area', 14, 3.2] });
/** Gloves, boots and offhands count for about a third, so eight pieces are worth what six would be. */
const SLOT_SHARE = { gloves: 0.35, boots: 0.35, offhand: 0.35 }, slotShare = it => SLOT_SHARE[it.slot] || 1;
/** The older place a new one borrows its Epitaphs and Deep-Touched lines from. */
const KIN = { gloves: 'ring', boots: 'armor', offhand: 'relic' }, kin = slot => KIN[slot] || slot;

/** Numbers behind the rules below. */
const BASE = {
  chisel: { poise: 1.25, name: 1.1 }, shears: { part: 0.55, gap: 0.07 }, hammer: { hit: 1.3, slow: 1.25, every: 3, r: 115, dmg: 15, blow: 10 },
  staff: { reach: 1.2, len: 300, w: 26, t: 1.6, slow: 0.6, firm: 0.85, top: 4 }, quill: { dash: 0.15, twice: 0.3 }, lantern: { r: 1.45, half: 0.42, burn: 1.12, tick: 1.3, light: 1.1 }, buckler: { heavy: 0.12, takes: 0.5, rest: 6, blow: 15, r: 190 },
  slate: { armor: 1, shake: 0.2, r: 110, step: 25, kb: 420 }, shroud: { dash: 0.06, win: 0.012, speed: 0.03 }, linen: { shard: 4, tonic: 0.08, hush: 0.1 }, wire: { crit: 1.5, spare: 0.2 }
};
/** two: needs both hands. im: the stat it is made with, as in IMPLICIT, and body: the same for body armour, where that differs. fam: an armour material, worn on any of FAM_SLOTS, whose rule adds up with each piece. */
const BASES = {
  chisel: { n: 'Stone Chisel', slot: 'weapon', col: '#b9c0cc', im: ['dmg', 8, 5], t: '25% more stagger damage. Names carved into it are 10% stronger.' },
  shears: { n: 'Twin Shears', slot: 'weapon', two: 1, col: '#ff8fb0', im: ['dmg', 10, 6], t: 'Basic attacks hit twice, for 55% each, and both hits set off whatever your hits set off.' },
  hammer: { n: 'Bell-Hammer', slot: 'weapon', two: 1, col: '#e0b45a', im: ['dmg', 10, 6], t: 'Basic attacks are 20% slower and hit 30% harder. Every third one sends out a shockwave that wears down poise.' },
  staff: { n: 'Surveyor\'s Staff', slot: 'weapon', two: 1, col: '#7fc6ff', im: ['dmg', 10, 6], t: 'Your skills reach 20% further, and each leaves a line on the ground that slows foes for a moment.' },
  quill: { n: 'Quill-Blade', slot: 'weapon', col: '#c9adff', im: ['dmg', 8, 5], t: 'Slaying a marked or named foe takes 15% off your dash cooldown. Names you take have a 30% chance to count twice.' },
  lantern: { n: 'Glass Lantern', slot: 'offhand', col: '#ffcf7a', im: ['area', 14, 3.2], t: 'A cone of light goes ahead of you, through any gloom. Burning foes take 12% more damage, burns bite 30% harder, and Lamplighter skills deal 10% more.' },
  buckler: { n: 'Blank Buckler', slot: 'offhand', col: '#d9cdb8', im: ['armor', 10, 2], t: 'Every 6 seconds it blocks half of a heavy blow and answers with a pulse that wears down poise.' },
  slate: { n: 'Carved Slate', fam: ['Slate Helm', 'Slate Plate', 'Slate Gauntlets', 'Slate Sabatons'], col: '#9aa6b8', im: ['armor', 3, 0.5], body: ['armor', 5, 1], t: 'Each piece: 1% armour, and slows and stuns on you end 20% sooner. A Perfect Dodge throws back lesser foes nearby.' },
  shroud: { n: 'Woven Shroud', fam: ['Shroud Hood', 'Shroud Coat', 'Shroud Wraps', 'Shroud Treads'], col: '#e59aa6', im: ['move', 5, 0.25], t: 'Each piece: your dash is 6% faster, you have a little longer to make a Perfect Dodge, and you attack and cast 3% faster while moving or tethered.' },
  linen: { n: 'Ash-Stained Linen', fam: ['Linen Cowl', 'Linen Robe', 'Linen Gloves', 'Linen Shoes'], col: '#c4a48a', im: ['res', 12, 1.6], t: 'Each piece: 4% more Soul Shards, 8% stronger tonics and 10% more Resonance in Silence Zones.' },
  wire: { n: 'Gilded Wire', fam: ['Wire Circlet', 'Wire Mail', 'Wire Gloves', 'Wire Greaves'], col: '#ffd84a', im: ['crit', 2, 0.3], t: 'Each piece: 1.5% crit chance. An Epitaph cut into it is one tier higher, and Over-Carving it has a 20% chance to use no chisels.' }
};
const FAM_SLOTS = ['helm', 'armor', 'gloves', 'boots'], BASE_KEYS = Object.keys(BASES);
const basesFor = slot => BASE_KEYS.filter(k => BASES[k].fam ? FAM_SLOTS.includes(slot) : BASES[k].slot === slot);
/** What an item of this base is called before its name is made up. */
const baseWord = (k, slot) => BASES[k].fam ? BASES[k].fam[FAM_SLOTS.indexOf(slot)] : BASES[k].n;
/** Which base each kind of older gear turned out to be, in the order of SLOT_NAMES. */
const OLD_BASES = {
  weapon: { chrono: ['staff', 'staff', 'hammer'], warden: ['hammer', 'shears', 'hammer'], blight: ['chisel', 'shears', 'chisel'], bell: ['hammer', 'chisel', 'hammer'], lamp: ['staff', 'shears', 'staff'], scriv: ['quill', 'chisel', 'quill'], cutter: ['shears', 'shears', 'shears'] },
  helm: ['shroud', 'slate', 'wire'], armor: ['shroud', 'slate', 'linen']
};

/** True Words that only wake in one base. */
Object.assign(WORDS.edrin, { base: 'shears' }); Object.assign(WORDS.osmer, { base: 'chisel' }); Object.assign(WORDS.varrow, { base: 'shroud' });

/** Epitaphs one tier up, for Gilded Wire. */
const EPI2 = { ward: 0.35, foes: 16, sip: 0.06, light: 1.45, xp: 0.15, burn: 0.18, luck: 35, hand: 1.7, corin: 0.5, bess: 2 };
Object.assign(EPI, { corin: 0.36, bess: 1 });
const EPI_UP = {
  joan: 'The first hit you take in each room does 65% less', masons: '1% armour for each foe close to you, up to 16%', ansa: 'A Perfect Dodge heals 6% of your health', little: 'Your light reaches 45% further, and foes at its edge are slowed by 15%', corin: 'Elites are almost three times as likely to give up their name',
  mother: '15% more gathering and crafting experience', bess: 'Carry two more healing draughts', kiln: 'Burning foes take 18% more damage from you', queen: '35% more loot rarity while you carry no small name', hand: 'One affix on this item, picked when you cut it, counts 70% more'
};
Object.assign(LESSONS, {
  base: { t: 'What it is made of', art: 'npc_hessel', p: () => ['Weapons, armour and offhands each have a base with a rule of its own. It is written under the stats.', 'Shears, hammers and staves need both hands, so they leave no room for a lantern or a buckler. Armour rules add up: four pieces of one material do four times as much.'], go: ['See your gear', 'sheet'] }
});
Object.assign(SOUNDS, {
  toll: s => { s.tone(147, 145, 1.1, 'triangle', 0.22); s.tone(392, 388, 0.7, 'sine', 0.09); s.noise(0.3, 900, 90, 0.3); },
  snip: (s, p) => { s.noise(0.05, 5200 * p, 7000, 0.12, 'bandpass', 3); s.tone(2400 * p, 1500, 0.05, 'square', 0.02); },
  buckle: s => { s.tone(520, 180, 0.35, 'triangle', 0.2); s.noise(0.25, 2600, 300, 0.3, 'bandpass', 1.5); }
});
