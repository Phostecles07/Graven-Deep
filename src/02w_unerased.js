/* =====================================================================
   2w. UNERASED ITEMS: the highest kind of gear, found only at the last Depth
   Things whose names were never scraped away. Each is a Mythic in every other way: it has a base, affixes, a Mythic power and a Brand, and can be crafted.
   On an item: une, a key of UNERASED. Save.d.une holds the keys ever found. Saves hold these keys, so never rename one. Rules are in 04s_unerased.js.
   ===================================================================== */
const UNE_COL = '#4fe8b0';
/**
 * from: the Depth they drop at. stat: what every number on one is multiplied by. roll: the worst an affix or a Brand on one can be, of 1.
 * boss, elite, lord, last: chance from an ordinary keeper, an elite, an Erased Lord and the Unwritten. The Unwritten read in full always leaves one.
 */
const UNE = { from: 15, stat: 1.1, roll: 0.7, aff: 5, sock: 2, boss: 0.25, elite: 0.006, lord: 0.5, last: 0.75 };
/** What each one does, in numbers. */
const UND = {
  first: { cut: 0.04, top: 10 }, blade: { each: 0.02, top: 0.5 }, face: { each: 0.3, top: 0.4 }, roll: { each: 0.1, t: 8 },
  sewn: { ready: 0.35, rest: 90, left: 0.35 }, stone: { after: 3, more: 0.35, less: 0.25 }, signed: { cut: 0.25, more: 0.3 }, full: { above: 0.5, more: 0.6 },
  road: { t: 6, more: 0.6 }, soles: { step: 90, each: 0.04, top: 10, fade: 1.2, move: 0.2 }, promise: { each: 0.02, top: 25, t: 12, big: 10 }, band: { more: 0.4, hurt: 0.15 },
  bell: { every: 6, t: 1, more: 2 }, page: { each: 0.025 }, lit: { part: 0.25 }, door: { every: 3, heal: 0.08 }
};
const inFull = v => Math.round(v * 100) + '%';
/** Two for each slot. up is what it does, say is what is written under it. */
const UNERASED = {
  first: { n: 'The First Chisel', slot: 'weapon', up: `Every hit cuts a line into a foe, up to ${UND.first.top}. It takes ${inFull(UND.first.cut)} more damage from you for each`, say: 'Everything else was carved with a copy of it.' },
  blade: { n: 'The Blade He Handed Down', slot: 'weapon', up: `Each second of a fight adds ${inFull(UND.blade.each)} damage, up to ${inFull(UND.blade.top)}. Being hit takes half of it away`, say: 'His name is on the tang. So is his father\'s.' },
  face: { n: 'The Face They Remembered', slot: 'helm', up: `Every 1% of crit chance above 100% makes critical hits deal ${UND.face.each}% more damage, up to ${inFull(UND.face.top)}`, say: 'Nobody had to be told who it was.' },
  roll: { n: 'Roll Call', slot: 'helm', up: `Every different skill you used in the last ${UND.roll.t} seconds adds ${inFull(UND.roll.each)} damage`, say: 'All present.' },
  sewn: { n: 'The Coat With a Name Sewn In', slot: 'armor', up: `A blow that would kill you leaves you at ${inFull(UND.sewn.left)} health instead, once every ${UND.sewn.rest} seconds. While that is ready you deal ${inFull(UND.sewn.ready)} more damage`, say: 'So that somebody would bring him home.' },
  stone: { n: 'The Headstone Nobody Moved', slot: 'armor', up: `You take ${inFull(UND.stone.less)} less damage. After ${UND.stone.after} seconds without being hit you deal ${inFull(UND.stone.more)} more`, say: 'They tried. It is still there.' },
  signed: { n: 'Hands That Signed', slot: 'gloves', up: `Worn skills deal ${inFull(UND.signed.more)} more damage, and each basic attack that hits takes ${UND.signed.cut} seconds off their cooldowns`, say: 'In ink, in full, in front of witnesses.' },
  full: { n: 'Both Hands, Full', slot: 'gloves', up: `You deal ${inFull(UND.full.more)} more damage to foes above half health`, say: 'She would not put either of them down.' },
  road: { n: 'The Road Back', slot: 'boots', up: `A Perfect Dodge adds ${inFull(UND.road.more)} damage for ${UND.road.t} seconds`, say: 'It was always there. Somebody had to walk it.' },
  soles: { n: 'Soles Without a Scratch', slot: 'boots', up: `You move ${inFull(UND.soles.move)} faster. Walking stores up to ${UND.soles.top} steps, each worth ${inFull(UND.soles.each)} damage, and standing still spends them`, say: 'Buried in them. Got up in them.' },
  promise: { n: 'A Promise, Kept', slot: 'ring', up: `Every foe you slay adds ${inFull(UND.promise.each)} damage for ${UND.promise.t} seconds, up to ${inFull(UND.promise.each * UND.promise.top)}. Staggering a keeper counts as ${UND.promise.big}`, say: 'Late, but kept.' },
  band: { n: 'Band for Two', slot: 'ring', up: `You deal ${inFull(UND.band.more)} more damage to elites and keepers, and they deal ${inFull(UND.band.hurt)} more to you`, say: 'Two names inside. Both still legible.' },
  bell: { n: 'The Unstruck Bell', slot: 'relic', up: `Every ${UND.bell.every} seconds it rings, and for ${UND.bell.t} second you deal ${1 + UND.bell.more} times the damage`, say: 'It was saving it.' },
  page: { n: 'The Page With Every Name', slot: 'relic', up: `Each great name you hold adds ${UND.page.each * 100}% damage`, say: 'Read it out loud. Take your time.' },
  lit: { n: 'The Lantern That Stayed Lit', slot: 'offhand', up: 'Your Brands count for a quarter when their condition is not met', say: 'Eleven years. Nobody came to fill it.' },
  door: { n: 'Every Door, Open', slot: 'offhand', up: `Every ${UND.door.every === 3 ? 'third' : UND.door.every + 'th'} hit on you is turned aside and heals you for ${inFull(UND.door.heal)} of your health`, say: 'He took them off the hinges so they could not be shut again.' }
};
const UNE_KEYS = Object.keys(UNERASED);
Object.assign(LESSONS, {
  unerased: { t: 'It still has its name', art: 'npc_hessel', p: () => ['This one was never scraped. It is an Unerased item, and there is nothing above it. All its numbers are higher, its rolls are good, and it does something no other item does.', `You can wear as many as you like, one for each slot. There are ${UNE_KEYS.length}, and they only drop at Depth ${UNE.from}.`], go: ['To the stash', 'stash'] }
});
