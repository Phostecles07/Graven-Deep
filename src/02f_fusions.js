/* =====================================================================
   2f. COMBOS AND CARVED NAMES: their words and numbers
   ===================================================================== */
/**
 * Two worn skills that become something new together. Every skill is in at least two combos,
 * and every pair of classes has two. What they do is in 05c_fusions.js.
 */
const COMBOS = {
  horizon: { n: 'Falling Hour', of: ['stasis', 'well'], t: 'A Graviton Well that touches a Stasis Field collapses three times instead of once.' },
  drag: { n: 'Dragged Through Time', of: ['rewind', 'anchor'], t: 'When Rewind snaps you back, foes near you are dragged along, struck and stunned.' },
  gravesand: { n: 'Grave Sand', of: ['sand', 'raise'], t: 'Three clay-born climb out where Falling Sand lands.' },
  winter: { n: 'Dead of Winter', of: ['clock', 'frost'], t: 'Stopped Clock leaves ice around you, and everyone it stopped cracks open when time starts again.' },
  canon: { n: 'Canon', of: ['split', 'plant'], t: 'While your second self stands, your bells ring twice as often.' },
  dacapo: { n: 'From the Top', of: ['rewind', 'cresc'], t: 'Rewind plays four rings of a Crescendo where you left and where you land, for no Tempo.' },
  inferno: { n: 'Frozen Inferno', of: ['stasis', 'drawn'], t: 'Drawn Flame that enters a Stasis Field hangs there. The field burns everyone inside, lasts longer, and bursts when it ends.' },
  lighthouse: { n: 'Lighthouse', of: ['lance', 'lamp'], t: 'A Paradox Lance that passes a lamp breaks into two more, each aimed at a foe near that lamp.' },
  pressed: { n: 'Pressed Through', of: ['lance', 'carbon'], t: 'Paradox Lance writes two letters on everyone it hits. During Carbon Copy its harm is copied in full, not by half.' },
  counter: { n: 'Countersigned', of: ['split', 'strike'], t: 'Your second self follows every Strike Out along the same line, cutting and writing two letters.' },
  hour: { n: 'The Hour Strikes', of: ['sand', 'clock'], t: 'Stopped Clock brings all your Falling Sand down at once, for double damage and whatever was left to fall.' },
  wheel: { n: 'Wheel of Fire', of: ['spin', 'fire'], t: 'Chain Storm burns whoever it hits and leaves a ring of fire on the ground.' },
  sinkhole: { n: 'Sinkhole', of: ['well', 'spore'], t: 'When a Graviton Well collapses, all toxin on the foes in it goes off at once and a new cloud rises there.' },
  alarm: { n: 'Alarm Bell', of: ['bulwark', 'peal'], t: 'Every blow you take behind Bulwark answers with a Peal.' },
  carillon: { n: 'Carillon', of: ['spin', 'round'], t: 'Chain Storm flings ringing notes that seek foes. Twice as many while notes circle you.' },
  watch: { n: 'Last Watch', of: ['stand', 'lamp'], t: 'Stand Fast hangs three lamps around you, joined into a burning floor.' },
  lantern: { n: 'Broken Lantern', of: ['crash', 'snuff'], t: 'Gate Crash hurls a lantern that bursts where it lands and stays lit. Lamps it reaches are thrown too.' },
  contract: { n: 'Binding Contract', of: ['stand', 'print'], t: 'Stand Fast lays a page under you. Each foe held on it heals you.' },
  paid: { n: 'Paid in Full', of: ['bulwark', 'redink'], t: 'Red Ink raises Bulwark for a moment, and the Bulwark burst grows with the health you are missing.' },
  shut: { n: 'Open and Shut', of: ['anchor', 'crash'], t: 'Foes your anchor has touched burst when Gate Crash strikes them.' },
  brittle: { n: 'Brittle Air', of: ['frost', 'peal'], t: 'Peal shatters chilled foes, and the pieces hurt everyone beside them.' },
  harp: { n: 'Harp Strings', of: ['vine', 'note'], t: 'Long Note is strung to every foe your vines hold, and heals you for each one it crosses.' },
  nursery: { n: 'Nursery', of: ['spore', 'moths'], t: 'Spore Clouds hatch burning moths as they drift.' },
  road: { n: 'Bonfire Road', of: ['fire', 'wick'], t: 'Walk the Wick leaves a road of fire between where you were and where you are.' },
  blackroot: { n: 'Black Root', of: ['vine', 'blot'], t: 'Leech Vines grow out of a Blot and hold up to five foes standing in it.' },
  pen: { n: 'Poison Pen', of: ['bitter', 'final'], t: 'Every letter you cash becomes three stacks of toxin, and the ink spills as acid.' },
  clay: { n: 'Strong Clay', of: ['raise', 'bitter'], t: 'While Bitter Tonic lasts, a clay-born climbs up beside you every second, and so does everyone you kill.' },
  vespers: { n: 'Vespers', of: ['plant', 'night'], t: 'During Long Night your bells join the burning thread as if they were lamps.' },
  dance: { n: 'Candle Dance', of: ['round', 'moths'], t: 'Each time a circling note strikes, a burning moth flies off it.' },
  litany: { n: 'Litany', of: ['note', 'print'], t: 'Long Note writes letters on everyone it crosses.' },
  rites: { n: 'Last Rites', of: ['hush', 'final'], t: 'Silence writes three letters on everyone it stuns.' },
  pause: { n: 'Grand Pause', of: ['hush', 'cresc'], t: 'For 5s after Silence, Crescendo plays at full strength and spends nothing.' },
  burnt: { n: 'Burnt Copies', of: ['snuff', 'carbon'], t: 'Snuff needs no lamp. It writes two letters on everyone it burns, and bursts again on anyone who already had some.' },
  ink: { n: 'Burning Ink', of: ['drawn', 'blot'], t: 'Drawn Flame that crosses a Blot sets it off.' },
  nightwalk: { n: 'Night Walk', of: ['wick', 'night'], t: 'During Long Night you can Walk the Wick again almost at once.' },
  redline: { n: 'Red Line', of: ['strike', 'redink'], t: 'During Red Ink, a Strike Out that cashes a full name is ready again at once.' },
  drawstring: { n: 'Drawstring', of: ['hem', 'unravel'], t: 'Unravel pulls your Hem shut. Everyone in it is dragged to the middle and cut.' },
  intime: { n: 'A Stitch in Time', of: ['stasis', 'stitch'], t: 'Foes you Stitch inside a Stasis Field stop dead for a moment.' },
  hands: { n: 'Four Hands', of: ['split', 'unravel'], t: 'While your second self stands, it pulls after you: everyone you Unravel is cut again.' },
  eye: { n: 'Hook and Eye', of: ['anchor', 'baste'], t: 'Foes your anchor catches are pinned twice and tied together.' },
  gather: { n: 'Drawn Together', of: ['well', 'bobbin'], t: 'When a Graviton Well collapses, everyone in it is pinned and tied.' },
  hemfire: { n: 'Scorched Hem', of: ['fire', 'hem'], t: 'The floor inside your Hem burns, and harms half as much again.' },
  thistle: { n: 'Thistledown', of: ['spore', 'baste'], t: 'Every needle carries three stacks of toxin, and Threads spread it.' },
  rope: { n: 'Bell Rope', of: ['plant', 'bobbin'], t: 'Your bells are strung to the Bobbin. They ring whenever it pins.' },
  chord: { n: 'Final Chord', of: ['cresc', 'unravel'], t: 'Unravel plays a ring of Crescendo for every two Threads, up to four, for no Tempo.' },
  candlewick: { n: 'Candlewick', of: ['lamp', 'stitch'], t: 'Stitch past a lamp and the thread catches: everyone you tie burns.' },
  motheaten: { n: 'Moth-Eaten', of: ['moths', 'mend'], t: 'Mend shakes a burning moth out of each Thread, up to six.' },
  sewn: { n: 'Sewn Letters', of: ['print', 'hem'], t: 'Your Hem writes a letter on everyone inside each time it pins them.' },
  signature: { n: 'Signature', of: ['carbon', 'mend'], t: 'Mend writes two letters on everyone who is tied.' }
};
for (const id in COMBOS) COMBOS[id].id = id;
const combosOf = id => Object.values(COMBOS).filter(c => c.of.includes(id));

/**
 * Names taken from the fallen. A weapon carries one great name (a keeper's) and one small one (an elite's).
 * t(d): what it does at depth d. boss: index in BOSSES. el: key in ELITE.
 */
const pct = v => Math.round(v) + '%';
const NAMES = {
  marrec: { n: 'Marrec', boss: 0, col: '#d9cdb8', by: 'He built the gate, and he could not stop closing it.', t: () => 'Every 6th basic attack drops a gate in front of you, harming and stunning.' },
  graft: { n: 'Mother Graft', boss: 1, col: '#c8d06a', by: 'She only ever wanted things to grow.', t: () => 'Three in ten foes you kill take root and spit seeds at the others for 6s.' },
  clerks: { n: 'The Six Clerks', boss: 2, col: '#b18cff', by: 'Six hands, one line.', t: () => 'Dashing rules six lines out from where you stood, cutting everyone on them.' },
  brannoc: { n: 'Brannoc', boss: 3, col: '#ff8a4a', by: 'He banked the fire and went home.', t: () => 'Critical hits bring down burning slag on the foe, at most every 1.4s.' },
  osmer: { n: 'King Osmer', boss: 4, col: '#ffe0a0', by: 'He talked so that it would never be quiet.', t: () => 'In a fight, two beams of cold light turn around you for 4s out of every 9.' },
  buried: { n: 'The Twice-Buried', boss: 5, col: '#a9b6a0', by: 'Two stones, and neither one took.', t: d => `Once in each place, a killing blow buries you instead. You climb out with ${pct(nameHeal(d) * 100)} of your health, and the ground breaks around you.` },
  ysolde: { n: 'Ysolde', boss: 6, col: '#ffcf8a', by: 'One lamp for each of them.', t: () => 'Each kill lights a small flame that circles you, up to 6. Your next skill sends them all at your foes.' },
  quill: { n: 'Aldous Quill', boss: 7, col: '#c9adff', by: 'Everyone is on the list.', t: d => `The toughest foe near you is next on the list and takes ${pct(nameList(d) * 100)} more damage. When it falls, your skills come back 1.5s sooner.` },
  edrin: { n: 'Edrin', boss: 8, col: '#ffe0a8', by: 'His sword still knows the way.', t: () => 'Your first basic attack after a dash runs a spectral charge through everyone ahead.' },
  halloran: { n: 'Halloran', boss: 9, col: '#9fc4e8', by: 'No one passes.', t: d => `Stand still for a moment and a door stands with you. You take ${pct(nameDoor(d) * 100)} less damage, shots from the front fly back, and blows are answered.` },
  molten: { n: 'Ashby the Kiln-Hot', el: 'molten', col: '#ff7a2b', by: 'She worked too near the door.', t: () => 'The ground burns behind you when you dash.' },
  vampiric: { n: 'Orla Leech', el: 'vampiric', col: '#ff3f6e', by: 'It was her family name. People assumed.', t: d => `Your hits heal you for ${(nameSip(d) * 100).toFixed(1)}% of the damage.` },
  hasted: { n: 'Quick Nell', el: 'hasted', col: '#ffe45e', by: 'Never late for anything but this.', t: d => `Each kill makes you ${pct(nameHaste(d) * 100)} faster for 3s.` },
  shielding: { n: 'Piers Ward', el: 'shielding', col: '#7fc6ff', by: 'He kept his coat buttoned.', t: d => `After 6s without a scratch, a ward worth ${pct(nameWard(d) * 100)} of your health forms.` },
  splitting: { n: 'Both of the Hobbs', el: 'splitting', col: '#8dff9a', by: 'They shared a stone to save money.', t: () => 'Four in ten foes you kill break into three seeking splinters.' },
  mortar: { n: 'Old Rumble', el: 'mortar', col: '#d58bff', by: 'You heard him before you saw him.', t: () => 'In a fight, three blasts land on foes near you every 4s.' }
};
for (const id in NAMES) NAMES[id].id = id;
/** How often a name must be taken to be cut deeper, and what a deeper cut is worth. */
const DEPTH_AT = [1, 2, 4, 7, 11];
const nameForce = d => 1 + 0.25 * (d - 1), nameHeal = d => 0.3 + 0.07 * d, nameList = d => 0.16 + 0.04 * d, nameDoor = d => 0.3 + 0.04 * d, nameSip = d => 0.01 + 0.004 * d, nameHaste = d => 0.12 + 0.03 * d, nameWard = d => 0.08 + 0.03 * d;

Object.assign(QUESTS, {
  carry: { n: 'Somebody Should Carry It', who: 'hessel', when: () => namesHeld().length > 0, ask: 'You have a name on your hands. It came away when they fell, did it not? They do that. Cut it into your weapon. A name wants somewhere to be. There is a stone on the Steps that was blank before the king ever touched it, and I have never liked standing next to it.', goal: 'Carve a name into your weapon', where: 'Open Hero, then Names. Keepers always give up their name, and elites sometimes do.', now: h => h.carve && (h.carve.g || h.carve.l) ? 1 : 0, need: 1, pay: { pp: 1, sh: 40 } },
  pairs: { n: 'Two Tools at Once', who: 'tobin', when: h => h.lvl >= BORROW_AT + 1, ask: 'A shovel is a shovel and a rope is a rope. But a shovel on a rope, now. You try that with what you know.', goal: 'Wear two skills that make a combo', where: 'Open Skills, then Combos, and pick one.', now: h => Object.values(COMBOS).some(c => c.of.every(id => (h.eq || []).includes(id))) ? 1 : 0, need: 1, pay: { pp: 1, gem: ['brutal', 2] } },
  roll: { n: 'Roll Call', who: 'edrin', when: h => questReady('carry', h) || !!h.qd.carry, ask: 'If you are collecting them, I would like to hear ten. Read them out. It does not matter in what order.', goal: 'Take different names', where: 'Ten keepers and six kinds of elite each have one.', now: () => namesHeld().length, need: 10, pay: { pp: 2, mat: { kindle: 2 } } }
});
Object.assign(LESSONS, {
  combo: { t: 'Two skills, one trick', art: 'npc_tobin', p: () => [`Some skills change when you wear them together. There are ${Object.keys(COMBOS).length} of these combos, most of them between two classes.`, 'You do nothing special to use one. Wear both skills and use them as you like.'], go: ['See the combos', 'combos'] },
  name: { t: 'A name in your hand', art: 'npc_hessel', p: () => ['When a keeper falls, their name comes away with you. Elites sometimes give theirs up too.', 'Carve one great name and one small name into your weapon. Each lends you something its owner could do. Taking the same name again cuts it deeper.'], go: ['Carve a name', 'names'] }
});
