/* =====================================================================
   2q. CHASE CURRENCIES: four things so rare that finding one is an event
   They are materials like any other, in Save.d.mat, with chase: 1 on their entry. Whatever has that mark is only carried
   until it is banked, can be lost with a Remnant, and never drops from the ordinary list. See 04n_chase.js.
   ===================================================================== */
Object.assign(MATS, {
  mirror: { n: 'Unbroken Mirror', col: '#cfefff', chase: 1, w4: 4, t: 'Makes a perfect copy of an item, names and Epitaph included. Not Mythic, Ultra or corrupted ones. The copy can never be changed.' },
  master: { n: 'Master\'s Chisel', col: '#ffab6b', chase: 1, w4: 28, t: 'Rolls the value of every affix again, each one inside the tier it already has.' },
  stamp: { n: 'Gilded Stamp', col: '#ffd84a', chase: 1, w4: 30, t: 'Turns one affix to gold, picked by chance. Nothing can reroll, scrape away or weaken it after. For Rare items and better.' },
  slate: { n: 'Uncarved Slate', col: '#a9bdd6', chase: 1, w4: 38, t: 'Lay it on an item to see what a Nameless Seal, a Frayed Seal, Over-Carving or Soul-Binding will do before you do it.' }
});
const CHASE_KEYS = Object.keys(MATS).filter(k => MATS[k].chase);
/** Chance of any of the four from one source at tier 1. tier: how much each tier above adds. w4 on the entries above: how they share it. A Lord counts as two guardians. */
const CHASE = { foe: 0.0003, elite: 0.002, boss: 0.02, chest: 0.004, event: 0.012, pit: 0.004, tier: 0.1 };
/** Each has its own sound, longer than any other drop. The Mirror's tune is the same backwards. */
Object.assign(SOUNDS, {
  c_mirror: s => { [784, 1175, 1568, 2093, 1568, 1175, 784].forEach((f, i) => { s.tone(f, f, 1.1, 'sine', 0.17, i * 0.13); s.tone(f * 2.01, f * 2, 0.8, 'triangle', 0.05, i * 0.13); }); s.noise(1.5, 9000, 5200, 0.05, 'highpass', 1); s.tone(98, 98, 1.9, 'sine', 0.2); },
  c_master: s => { [0, 0.24, 0.48].forEach((d, i) => { const f = [740, 880, 1320][i]; s.noise(0.05, 6500, 2200, 0.26, 'bandpass', 1.5, d); s.tone(f, f * 0.985, i === 2 ? 1.5 : 0.35, 'triangle', 0.18, d); s.tone(f * 2.76, f * 2.7, i === 2 ? 1 : 0.25, 'sine', 0.07, d); }); },
  c_stamp: s => { s.tone(120, 40, 0.45, 'sine', 0.5); s.noise(0.2, 1400, 180, 0.3); [523, 659, 784, 1047].forEach(f => { s.tone(f, f, 1.5, 'triangle', 0.085, 0.2); s.tone(f * 1.004, f, 1.4, 'sine', 0.05, 0.22); }); },
  c_slate: s => { s.noise(0.34, 2600, 4400, 0.17, 'bandpass', 5); s.noise(0.26, 4200, 2400, 0.15, 'bandpass', 5, 0.38); s.tone(294, 294, 0.7, 'triangle', 0.2, 0.68); s.tone(440, 440, 1.5, 'triangle', 0.2, 0.96); s.tone(880, 880, 1.2, 'sine', 0.06, 0.98); }
});
Object.assign(LESSONS, {
  chase: { t: 'Hardly anyone finds one of these', art: 'npc_hessel', p: () => ['You only carry it for now, like Soul Shards. The Namestone will keep it safe, and so will finishing the map or going home.', 'If you fall first, your Remnant has it. Fall again before you put that down and it is gone for good. Once it is safe, it waits under Currencies in the stash.'], go: ['See the currencies', 'chase'] }
});
