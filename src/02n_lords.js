/* =====================================================================
   2n. THE FOUR ERASED LORDS: who they are, what they leave, and their names
   ===================================================================== */
/**
 * Each rules a quarter q of the wall, and stands behind a door in its corner. They have the shape of BOSSES, but saves know them by key, so never rename one.
 * n is a blank until that Lord has been beaten once. hp: beside the 964 of an average keeper. bite: a plain hit, as a share of a normal hero's health.
 * test: the one thing the fight asks for. words: said as the second and third part begin.
 */
const LORDS = {
  hale: { full: 'Hale, the Unhorsed', test: 'dodging', room: 'The Riding School', place: 0, art: 'hale', hp: 520, r: 40, spd: 95, bite: 0.25, ult: 'saddle', atk: [['ride', 'ride', 'cone'], ['riders', 'ride', 'riders', 'cone'], ['ride']], words: ['The others are still riding', 'He will not get down. Make him'] },
  corvane: { full: 'Lady Corvane, the Late Hour', test: 'timing', room: 'The Late Hour', place: 8, art: 'corvane', hp: 260, r: 38, spd: 70, bite: 0.24, ult: 'late', atk: [['cone', 'radial', 'meteors'], ['radial', 'spiral'], ['radial', 'ringgap', 'lines']], words: ['Everything lands on the hour', 'There is another hand'] },
  isham: { full: 'Lord Isham, Who Drew the Map', test: 'positioning', room: 'The Drawing Room', place: 4, art: 'isham', hp: 480, r: 40, spd: 66, bite: 0.25, ult: 'blank', atk: [['drawn', 'cone', 'radial'], ['drawn', 'drawn', 'cone'], ['drawn', 'radial', 'cone']], words: ['He is drawing the walls again', 'Nine squares. He is counting them down'] },
  merrow: { full: 'Lady Merrow, the Long Winter', test: 'attrition', room: 'The Long Winter', place: 2, art: 'merrow', hp: 370, r: 42, spd: 60, bite: 0.2, ult: 'company', atk: [['cone', 'meteors', 'radial'], ['ringgap', 'meteors', 'cone'], ['ringgap', 'meteors', 'spiral']], words: ['Dead fires warm her', 'Your draughts have frozen'] }
};
const LORD_BLANK = '________', LORD_KEYS = Object.keys(LORDS);
/** Beaten at least once. Save.d.felled lists them in the order of the first time. */
const lordKnown = k => (Save.d.felled || []).includes(k);
LORD_KEYS.forEach((k, q) => { const a = (q * 90 + 45) * Math.PI / 180; Object.assign(LORDS[k], { lord: k, q, x: Math.round(Math.cos(a) * 1620), y: Math.round(Math.sin(a) * 1620) }); Object.defineProperty(LORDS[k], 'n', { get() { return lordKnown(k) ? this.full : LORD_BLANK; } }); });
/** Keepers of these tiers can leave a Scrap. need: Scraps for one door. seal: chance of a second Fragment with the mark called Broken Seal. */
const SCRAP = { from: 12, to: 16, odds: 0.4, loose: 0.1, kings: 1.6, need: 3, seal: 0.15 };
/** What each one's pieces look like in words: a Scrap of the name, and the Fragment that makes part of a key. */
const LORD_BITS = {
  hale: { scrap: 'Scrap with a horseshoe', frag: 'Bent Stirrup', col: '#8fc4ee' }, corvane: { scrap: 'Scrap with a clock hand', frag: 'Stopped Escapement', col: '#ff9ab0' },
  isham: { scrap: 'Scrap with a compass rose', frag: 'Torn Meridian', col: '#8fe0a0' }, merrow: { scrap: 'Scrap with frost on it', frag: 'Cold Ember', col: '#d3f0fa' }
};
Object.assign(ULTRAS, {
  saddle: { n: 'The Empty Saddle', slot: 'armor', lord: 'hale', up: 'You gather speed as you run, up to twice as fast. Running, you pass through foes and strike each one with your basic attack', dn: 'You cannot use your basic attack while standing still', say: 'The horse came home. It would not say from where.' },
  late: { n: 'The Late Hour', slot: 'relic', lord: 'corvane', up: 'Your worn skills land 1.5 seconds late for 2.5 times the damage. Blows on you also land 1.5 seconds late, and a Perfect Dodge in between cancels them', dn: 'Nothing you do with a skill is instant', say: 'It is always going to have been now.' },
  blank: { n: 'The Blank Map', slot: 'helm', lord: 'isham', up: 'Maps start fully uncovered, and outside a fight you can step to any room at any time, with M or from the Hero menu', dn: 'A pack from every room you skip waits in the keeper\'s hall', say: 'Every road is short if nobody has drawn it yet.' },
  company: { n: 'The Long Company', slot: 'ring', lord: 'merrow', up: 'Your Remnant fights beside you as a shade, with the skills you wear', dn: 'It turns on you while you are below 25% health', say: 'She kept everyone who came in from the snow.' }
});
/** Names weigh more when a Lord had them. */
const LORD_WEIGHT = 8;
const nameToll = d => 0.08 + 0.03 * d, nameFar = d => 0.12 + 0.04 * d;
Object.assign(NAMES, {
  hale: { n: 'Hale', lord: 'hale', col: '#8fc4ee', by: 'He was the best rider in Varrow. Ask anyone. Nobody will know who you mean.', t: () => 'Your dash leaves a line of rain behind you for 3s. It cuts whoever stands in it.' },
  corvane: { n: 'Lady Corvane', lord: 'corvane', col: '#ff9ab0', by: 'She was late once.', t: d => `In a fight, every 10s the toughest foe near you takes ${pct(nameToll(d) * 100)} of the damage you did since the last time, all at once.` },
  isham: { n: 'Lord Isham', lord: 'isham', col: '#8fe0a0', by: 'He drew every road but the one out.', t: d => `Foes more than a few steps away take ${pct(nameFar(d) * 100)} more damage from you.` },
  merrow: { n: 'Lady Merrow', lord: 'merrow', col: '#d3f0fa', by: 'She burned the chairs last.', t: () => 'In a fight, a cold breath goes out from you every 5s, harming and slowing everyone near.' }
});
for (const k of LORD_KEYS) NAMES[k].id = k;
Object.assign(LESSONS, {
  scrap: { t: 'A Scrap', art: 'npc_tobin', p: () => ['Somebody chiselled this off the wall and could not bring themselves to throw it away. It belongs to one of the four names scraped out of the corners.', `Three of the same kind open that corner's door. Keepers of tier ${SCRAP.from} and above leave them, each quarter of the wall its own.`], go: ['To the Atlas', 'atlas'] },
  l_hale: { t: LORD_BLANK, art: 'boss_hale', p: () => ['He crosses the whole hall, and the rain he leaves stays up like a wall. Each wall has one gap.', 'Near the end he will not stop. Only a Perfect Dodge as he passes puts him on the ground.'] },
  l_corvane: { t: LORD_BLANK, art: 'boss_corvane', p: () => ['The hand of the clock goes round the floor. While it points at her, everything you do counts. Otherwise less than a third does.', 'Later your blows wait and land together when the hour strikes. So do hers.'] },
  l_isham: { t: LORD_BLANK, art: 'boss_isham', p: () => ['He rubs out the floor, always the part farthest from him. Blank floor hurts to stand on.', 'His lines come back off the walls he draws, and so do your shots. At the end, standing on the lit square brings another one back.'] },
  l_merrow: { t: LORD_BLANK, art: 'boss_merrow', p: () => ['The cold takes your health wherever no fire is near. There are four. Stand by one to light it. Each burns forty seconds, and only once.', 'She heals from fires that have gone out. Do not light them all at once, and do not take too long.'] },
  fragment: { t: 'A Fragment', art: 'npc_tobin', p: () => ['Every one of the four leaves a Fragment when they fall. Four different ones fit together, and Tobin would like to know what they open.', 'One of them will also pay for changing your Oath. And now you know a name nobody else does. You can carve it.'], go: ['To the Atlas', 'atlas'] }
});
