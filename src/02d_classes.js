/* =====================================================================
   2d. SKILL POOLS and the three later classes
   Every hero has a basic attack and a dash from birth. Skills are learned
   with points (one per level from level 2) and worn in three slots.
   ===================================================================== */
const KEYS = ['LMB', 'RMB', 'Q', 'E', 'SPACE', 'Z', 'V'];
const RANK_MAX = 10, RANK_DMG = 0.07, RANK_CD = 0.015;
/** id: { n name, cd, cost, l level needed, tg gem tags, t text } */
const ABIL = {
  /* Chronomancer */
  shard: { n: 'Shard Volley', cd: 0.3, tg: 'hit proj cool twin', t: 'Rapid time shards. Echoes 1s later.' },
  blink: { n: 'Blink', cd: 2.2, t: 'Instant step through danger.' },
  stasis: { n: 'Stasis Field', cd: 6, l: 2, tg: 'area cool twin', t: 'Zone that slows foes and their projectiles. Foes inside take 20% more damage.' },
  lance: { n: 'Paradox Lance', cd: 4, l: 2, tg: 'hit proj area cool twin', t: 'Piercing beam. Double damage to slowed foes. Echoes.' },
  rewind: { n: 'Rewind', cd: 8, l: 4, tg: 'hit area cool', t: 'Mark a spot; press again to snap back, blast both ends and turn Entropy into health.' },
  sand: { n: 'Falling Sand', cd: 7, l: 6, tg: 'hit area cool twin', t: 'A column of sand grinds one spot for 3s, then falls all at once. Slowed foes take double from the fall.' },
  clock: { n: 'Stopped Clock', cd: 9, l: 8, tg: 'hit area cool', t: 'Everything close to you stops for 1.4s, shots included.' },
  split: { n: 'Split Second', cd: 13, l: 11, tg: 'cool', t: 'For 6s a second you stands beside you and copies every volley and lance.' },
  /* Riftwarden */
  flail: { n: 'Chain Flail', cd: 0.42, tg: 'hit area cool twin', t: 'Three-hit combo. The third blow slams and refunds charge.' },
  rush: { n: 'Shoulder Rush', cd: 2, t: 'Charge that rams foes aside.' },
  anchor: { n: 'Rift Anchor', cd: 0.5, cost: 1, l: 2, tg: 'hit proj cool', t: 'Drags light foes to you. Zips you to walls and heavy foes with an impact.' },
  well: { n: 'Graviton Well', cd: 5, cost: 1, l: 2, tg: 'hit area cool twin', t: 'A well that drags mobs together and implodes. Stronger per foe caught.' },
  bulwark: { n: 'Bulwark', cd: 10, l: 4, tg: 'hit area cool', t: 'Halve damage and reflect shots for 3s, then burst with everything absorbed.' },
  crash: { n: 'Gate Crash', cd: 4, cost: 1, l: 6, tg: 'hit area cool twin', t: 'Swing the whole gate: a wide cone that stuns. Three or more struck refunds the charge.' },
  spin: { n: 'Chain Storm', cd: 8, cost: 1, l: 8, tg: 'hit area cool', t: 'Whirl the flail around you for 2.5s while you walk.' },
  stand: { n: 'Stand Fast', cd: 13, l: 11, tg: 'hit area cool', t: 'Haul in every foe nearby, heal for each one, and take 40% less damage for 4s.' },
  /* Blightcaller */
  acid: { n: 'Acid Flask', cd: 0.42, tg: 'hit proj area cool twin', t: 'Splash and a toxic puddle that stacks poison.' },
  vapour: { n: 'Vapour Step', cd: 2.1, t: 'Dash that trails acid.' },
  frost: { n: 'Frost Flask', cd: 3.2, l: 2, tg: 'hit proj area cool twin', t: 'Chills foes. Touching Acid: Armour Shatter, foes take 35% more damage.' },
  fire: { n: 'Fire Flask', cd: 3.8, l: 2, tg: 'hit proj area cool twin', t: 'Burns. Touching Acid: chain explosion. Touching Frost: stunning steam.' },
  raise: { n: 'Raise Volatile', cd: 5, l: 4, tg: 'hit area cool twin', t: 'Turns fallen foes near the cursor into clay-born that hunt and burst.' },
  spore: { n: 'Spore Cloud', cd: 7, l: 6, tg: 'hit area cool twin', t: 'A cloud drifts the way you throw it, stacking toxin on all it passes and dripping acid.' },
  vine: { n: 'Leech Vine', cd: 9, l: 8, tg: 'hit cool', t: 'Roots up to 4 foes near the cursor and drinks from them to heal you.' },
  bitter: { n: 'Bitter Tonic', cd: 15, l: 11, tg: 'cool', t: 'Heal 15% and gain 30 Volatility. For 6s your flasks splash 40% wider.' },
  /* Bellwright */
  toll: { n: 'Toll', cd: 0.4, tg: 'hit proj cool twin', t: 'A short wave of sound that passes through foes. On the beat, your planted bells ring too.' },
  halfstep: { n: 'Half Step', cd: 2.1, t: 'Quick dash. On the beat it comes back twice as fast.' },
  plant: { n: 'Planted Bell', cd: 2.5, l: 2, tg: 'hit area cool twin', t: 'Set down a bell, up to 3. Each one rings on every beat.' },
  peal: { n: 'Peal', cd: 3.6, l: 2, tg: 'hit area cool twin', t: 'A wide shout of bronze. Any bell it reaches answers with a peal of its own.' },
  note: { n: 'Long Note', cd: 8, l: 4, tg: 'hit cool', t: 'For 3s a humming line joins you to every bell and burns what crosses it. With no bells it runs ahead of you.' },
  hush: { n: 'Silence', cd: 9, l: 6, tg: 'hit area cool', t: 'Mutes everything around you: enemy shots vanish and foes stand stunned.' },
  round: { n: 'Round', cd: 10, l: 8, tg: 'hit area cool', t: 'Three notes circle you for 6s. Cast on the beat for five.' },
  cresc: { n: 'Crescendo', cd: 7, l: 11, tg: 'hit area cool', t: 'Spend all Tempo at once. Every point adds another, wider ring.' },
  /* Lamplighter */
  taper: { n: 'Taper', cd: 0.36, tg: 'hit proj cool twin', t: 'Throws a lit taper. Pass it through a lamp and it splits into three that ignite.' },
  smoke: { n: 'Smoke Step', cd: 2.2, t: 'Dash that leaves a line of fire.' },
  lamp: { n: 'Set Lamp', cd: 0.7, cost: 20, l: 2, tg: 'hit area cool', t: 'Hang a lamp, up to 4. Lamps in reach join with burning thread, and three make a burning floor.' },
  snuff: { n: 'Snuff', cd: 5, l: 2, tg: 'hit area cool twin', t: 'Burst every lamp at once and take back some Oil. More lamps, bigger bursts.' },
  drawn: { n: 'Drawn Flame', cd: 3.6, cost: 14, l: 4, tg: 'hit proj cool twin', t: 'You and every lamp throw a spear of flame at the same point.' },
  moths: { n: 'Moth Swarm', cd: 6, cost: 18, l: 6, tg: 'hit proj cool twin', t: 'Burning moths seek out foes. Each lamp sends two more.' },
  wick: { n: 'Walk the Wick', cd: 6, l: 8, tg: 'hit area cool', t: 'Step out of the lamp nearest your cursor. Both ends flare. With no lamp, you hang one where you stood.' },
  night: { n: 'Long Night', cd: 18, cost: 30, l: 11, tg: 'cool', t: 'For 7s threads burn twice as hard, reach half as far again, and lamps cost nothing.' },
  /* Scrivener */
  nib: { n: 'Nib', cd: 0.34, tg: 'hit area cool twin', t: 'A long stab that writes one letter on everyone it passes through. A full name is five.' },
  margin: { n: 'Margin Step', cd: 2, t: 'Sidestep that writes a letter on foes near where you stood.' },
  strike: { n: 'Strike Out', cd: 3.6, l: 2, tg: 'hit cool', t: 'Dash through a line of foes. Cashes their letters for heavy damage.' },
  print: { n: 'Fine Print', cd: 7, l: 2, tg: 'hit area cool twin', t: 'Lay a page on the floor. Foes who stand on it are written on twice a second.' },
  blot: { n: 'Blot', cd: 5, l: 4, tg: 'hit area cool twin', t: 'Spill ink at the cursor. It slows, and copies the longest name in the pool onto everyone else in it.' },
  carbon: { n: 'Carbon Copy', cd: 11, l: 6, tg: 'cool', t: 'For 6s, harm done to one lettered foe is copied at 50% to the others.' },
  redink: { n: 'Red Ink', cd: 12, l: 8, tg: 'cool', t: 'Pay 10% of your health. For 6s you write twice as fast and heal from what you hurt.' },
  final: { n: 'Final Draft', cd: 7, l: 11, tg: 'hit cool', t: 'Finish every name in sight at once. Full names burst and harm those beside them.' }
};
const POOL = {
  chrono: ['shard', 'stasis', 'lance', 'rewind', 'sand', 'clock', 'split', 'blink'],
  warden: ['flail', 'anchor', 'well', 'bulwark', 'crash', 'spin', 'stand', 'rush'],
  blight: ['acid', 'frost', 'fire', 'raise', 'spore', 'vine', 'bitter', 'vapour'],
  bell: ['toll', 'plant', 'peal', 'note', 'hush', 'round', 'cresc', 'halfstep'],
  lamp: ['taper', 'lamp', 'snuff', 'drawn', 'moths', 'wick', 'night', 'smoke'],
  scriv: ['nib', 'strike', 'print', 'blot', 'carbon', 'redink', 'final', 'margin']
};
for (const c in POOL) for (const id of POOL[c]) { const a = ABIL[id]; a.id = id; a.cls = c; a.tg = a.tg || ''; }
const skillsOf = cls => POOL[cls].slice(1, 7);
/** Any hero can learn from any class. Skills of another class open four levels later, and never before level 5. */
const BORROW_AT = 5;
const opensAt = (id, cls) => ABIL[id].cls === cls ? ABIL[id].l || 1 : Math.max(BORROW_AT, (ABIL[id].l || 1) + 4);

Object.assign(CLASSES, {
  bell: {
    name: 'Bellwright', title: 'Ringer Without a Tower', col: '#ffe07a', dark: '#5a4712', hp: 122, move: 224, dmg: 1,
    res: 'Tempo', resCol: '#ffe07a',
    pitch: 'A fighter who keeps time. A ring closes on you with every beat, and whatever you do as it lands hits far harder.',
    resText: 'Anything cast on the beat hits 60% harder and adds Tempo, up to 8. Each Tempo is 3% more damage and speed. Stop playing and it slips away.',
    loop: ['Watch the ring close, and act as it touches you', 'Plant bells so the beat hits for you', 'Peal through your bells to ring them all', 'Hold eight Tempo, or spend it in one Crescendo']
  },
  lamp: {
    name: 'Lamplighter', title: 'Last of the Night Watch', col: '#5fe8b0', dark: '#0f4a38', hp: 108, move: 236, dmg: 1,
    res: 'Oil', resCol: '#5fe8b0',
    pitch: 'A trapper who fights with shapes. Lamps join with burning thread, and the ground between three of them burns too.',
    resText: 'Lamps and flames cost Oil. It seeps back over time, faster for each foe that is on fire.',
    loop: ['Hang lamps around the pack, not on it', 'Close a triangle so the floor burns', 'Throw tapers through a lamp to split them', 'Snuff the shape, then hang the next one']
  },
  scriv: {
    name: 'Scrivener', title: 'Clerk of the Wrong Ledger', col: '#b18cff', dark: '#3a2470', hp: 114, move: 240, dmg: 1,
    res: 'Ink', resCol: '#c9adff',
    pitch: 'A duellist who writes a name on the living, letter by letter, then strikes it out. Every letter is a debt.',
    resText: 'Hits write letters on foes, up to five. Skills that cash letters fill your Ink. At 100% your next skill is Signed: double damage and half the wait.',
    loop: ['Stab to write letters on the whole pack', 'Blot to copy the longest name to the rest', 'Strike Out or Final Draft to cash them', 'Save the Signed skill for the biggest debt']
  }
});
Object.assign(SLOT_NAMES.weapon, { bell: ['Bell Hammer', 'Clapper', 'Sexton\'s Maul'], lamp: ['Wick Pole', 'Snuffer', 'Link-Boy\'s Torch'], scriv: ['Long Pen', 'Graver', 'Erasing Knife'] });
UPGRADES.push(
  { id: 'bell1', g: 'Bellwright', n: 'Patient Hand', t: 'The beat is a third wider', max: 1, c: 200 },
  { id: 'bell2', g: 'Bellwright', n: 'Fourth Bell', t: 'Plant 1 more bell', max: 1, c: 160 },
  { id: 'bell3', g: 'Bellwright', n: 'Held Breath', t: 'Tempo lasts twice as long', max: 1, c: 120 },
  { id: 'lamp1', g: 'Lamplighter', n: 'Fifth Lamp', t: 'Hang 1 more lamp', max: 1, c: 200 },
  { id: 'lamp2', g: 'Lamplighter', n: 'Long Thread', t: 'Thread reaches 30% further', max: 1, c: 140 },
  { id: 'lamp3', g: 'Lamplighter', n: 'Deep Reservoir', t: 'Oil returns 30% faster', max: 1, c: 120 },
  { id: 'scriv1', g: 'Scrivener', n: 'Middle Name', t: 'Names can run to six letters', max: 1, c: 200 },
  { id: 'scriv2', g: 'Scrivener', n: 'Good Hand', t: 'One letter in five is written twice', max: 1, c: 140 },
  { id: 'scriv3', g: 'Scrivener', n: 'Bottomless Well', t: 'Cashed letters give 40% more Ink', max: 1, c: 120 }
);
