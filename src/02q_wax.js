/* =====================================================================
   2q. ATLAS WAX: three kinds pressed onto a map before it is opened, and the names of the three Guardians
   ===================================================================== */
/** from: the shallowest keeper that can leave it. w: its share among those that can. t: what it does. */
const WAX = {
  blue: { n: 'Blue Wax', col: '#7fb4ff', from: 1, w: 5, t: 'The map holds one more event, and you pick which' },
  black: { n: 'Black Wax', col: '#b3a6c4', from: 6, w: 4, t: 'The line this place always has becomes another one, at random' },
  red: { n: 'Red Wax', col: '#ff6a5e', from: 11, w: 3, t: `An Atlas Guardian is sure to keep this map, at tier ${SWAY_FROM} to ${SWAY_TO}` }
};
/** Chance that a map's keeper leaves some, before the Atlas Tree, and what Wax Merchant adds. */
const WAX_ODDS = 0.08, WAX_MERCHANT = 0.1;
/** What each event asks for and gives, for whoever is choosing one. */
const EVENT_TELL = {
  shrine: 'Thirty seconds in a closed ring, for skill experience', walk: 'Three pilgrims to bring safely to the last hall, for a Memory Cache', mask: 'A mirror that lets you fight with an elite\'s own blows', hush: 'Rooms without sound or warnings, and a blow that grows in them',
  water: 'A fight against your own reflection, for a Mirror-Cut Jewel', duel: 'The stone-cutter\'s circle, for one better line on your gear', rift: 'A timed room with another class\'s skills, for a Class-Twisted Jewel'
};
Object.assign(LESSONS, {
  wax: { t: 'Atlas wax', art: 'npc_tobin', p: () => ['Tobin keeps wax for the stones worth sealing. Press it onto a map before you open the way, and the place changes.', 'Red calls a Guardian. Blue adds an event of your choice. Black turns the line a place always has into another. The keepers of maps leave it now and then.'], go: ['To the maps', 'maps'] }
});

/* ---------- The Guardians' names. guard: a key of GUARDS ---------- */
const nameBell = d => 0.12 + 0.04 * d, namePlate = d => 0.05 + 0.01 * d, PLATE_MOST = 3, PLATE_REST = 5;
Object.assign(NAMES, {
  ink: { n: 'The Ink-Drinker', guard: 'ink', col: '#a193f0', by: 'It drank the names first. The ink was only what was left.', t: () => 'Every third skill you cast spits four drops of ink that hunt down foes.' },
  ringer: { n: 'The Bell-Ringer', guard: 'ringer', col: '#e8dcc0', by: 'Nobody had told him everyone was dead.', t: d => `A Perfect Dodge rings a bell that harms and stuns everyone near. They take ${pct(nameBell(d) * 100)} more damage from you for 5s.` },
  ore: { n: 'The Ore-Golem', guard: 'ore', col: '#ffb45a', by: 'They dug until something dug back.', t: d => `Up to ${PLATE_MOST} plates grow on you, one every ${PLATE_REST}s. Each turns away ${pct(namePlate(d) * 100)} of the harm done to you. A blow breaks one, and the pieces hit everyone near.` }
});
for (const k in GUARDS) NAMES[k].id = k;
