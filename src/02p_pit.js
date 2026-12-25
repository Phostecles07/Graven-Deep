/* =====================================================================
   2p. THE BOTTOMLESS PIT AND ECHOING RIFTS: numbers and words
   ===================================================================== */
/** t: seconds a floor starts with. keep: the most that carries over. deep: how much harder each floor is, a third of a map tier. need: share of a floor's strength that has to fall. every: floors between keepers. odds: chance of a way in. packs: groups in a room. sip: share of health a floor gives back. keeper: health beside one that keeps a map. */
const PIT = { t: 90, keep: 60, deep: 0.24, need: 0.6, every: 5, odds: 0.04, rooms: 3, packs: 2, sip: 0.25, keeper: 0.4 };
/** t: seconds. more: combos to land. from: lowest tier. */
const RIFT = { t: 90, combos: 5, from: 6, odds: 0.03, packs: 3 };
/** What a jewel of each class does. */
const TWISTED_T = {
  chrono: 'Your basic attack echoes once, at 30% damage', warden: 'Each foe close to you gives 2% armour, up to 10%', blight: 'Your worn skills leave a small puddle of acid where they land',
  bell: 'You hear the beat. Whatever you do on it deals 25% more damage', lamp: 'Every sixth foe you slay leaves a burning lamp for 10 seconds', scriv: 'Critical hits write a letter on a foe. Five letters burst',
  cutter: 'Your basic attacks plant Pins. Hit two pinned foes and a Thread ties them'
};
/** What a Rift asks for beyond being cleared. */
const RIFT_ASK = { clean: 'Do not get hit', combo: `Land ${RIFT.combos} combos` };
Object.assign(LESSONS, {
  hole: { t: 'Loose boards', art: 'pithole', p: () => [`There is a Pit under this map. Each floor gives you ${PIT.t} seconds, and up to ${PIT.keep} that you do not use go with you to the next. Slay most of what lives on a floor and the way down opens.`, `Every floor is harder, and every fifth has a keeper. What you find is paid out when you come back up, even if you fall. Nothing is lost by falling, and no Remnant is left behind.`] },
  rift: { t: 'An Echoing Rift', art: 'riftdoor', p: () => ['Someone else is still fighting in there, and they will lend you their hands. Your own skills stay outside. Your level, gear and passives come with you.', `Clear the room within ${RIFT.t} seconds and you keep a piece of them: a Class-Twisted Jewel. Do what the Rift asks as well, and you choose between two. Failing costs nothing, but the Rift closes.`] },
  classjewel: { t: 'A piece of somebody else', art: 'hero', p: () => ['A Class-Twisted Jewel gives you one habit of another class. Set it in a six-sided socket on the passive tree. A hero can wear one.'], go: ['Set it', 'tree'] }
});
