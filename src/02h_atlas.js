/* =====================================================================
   2h. ATLAS: one hundred names on a stone wall, and the lines between them
   ===================================================================== */
/** Ten names for each place in MAPS, shallowest first. */
const ATLAS_NAMES = [
  ['Tarrow\'s Landing', 'The Wet Stair', 'Gull Step', 'The Ferryman\'s Shelf', 'Rope End', 'The Long Drip', 'Low Water Door', 'The Mooring Stones', 'The Drowned Rail', 'Where the Rain Comes In'],
  ['The Shut Gate', 'The Mourners\' Queue', 'Hinge Yard', 'The Masons\' Rest', 'The Cold Lodge', 'Bread Window', 'The Barred Arch', 'Widow\'s Turn', 'The Key Drop', 'The Gatekeeper\'s Bed'],
  ['Lamplit Acre', 'Moth Row', 'The Wax Grove', 'Pruner\'s Walk', 'The Pale Hedge', 'Sexton\'s Lawn', 'The Leaning Trees', 'Candle Root', 'The Burying Field', 'Plum Corner'],
  ['The Old Graft', 'Splice Hollow', 'The Grey Nursery', 'Bark and Bone', 'The Sap Cellar', 'Knot Garden', 'The Hollow Trunk', 'Windfall', 'The Rootless Bed', 'The Last Pear'],
  ['Unread Shelves', 'The Damp Folios', 'Blotter Lane', 'The Missing Volume', 'Index Hall', 'The Sealed Stack', 'The Reading Dust', 'The Torn Catalogue', 'Unsent Letters', 'The Quiet Desk'],
  ['Clerks\' Gallery', 'The Red Margin', 'The Copying Floor', 'Inkwell Steps', 'The Struck Line', 'The Night Office', 'Tally Room', 'The Long Ledger', 'The Split Quill', 'Auditor\'s Walk'],
  ['White Yard', 'Sack Row', 'The Slaking Pits', 'Powder Stair', 'The Blind Cart', 'Chalk Throat', 'The Weighing House', 'Ash Market', 'The Burnt Shift', 'Bess Holloway\'s Bench'],
  ['Brannoc\'s Hearth', 'The Fourth Kiln', 'Clinker Bridge', 'The Banked Fire', 'Bellows Court', 'Cinder Chapel', 'The Cold Flue', 'The Cracked Crucible', 'Ember Stair', 'The Kiln Nobody Lit'],
  ['The Last Door', 'The Smooth Wall', 'The Blank Aisle', 'The Queen\'s Side', 'Echo Nave', 'The Unlit Choir', 'The Scraped Vault', 'The Kneeling Floor', 'King\'s Dust', 'The Empty Plinth'],
  ['The Green Boat', 'The Still Water', 'Reed Crypt', 'The Oarless Pier', 'Little Lamp\'s Tree', 'The Floating Stones', 'Sunk Cloister', 'The Slow Crossing', 'The Copper Bell', 'Nobody\'s Shore']
];
/** Which place each spot is (a digit into MAPS), and from tier 6 up which modifier it always has (a letter into MAP_MODS). Saves point at spots by number, so never reorder these. */
const ATLAS_PLACES = '8327150496658943271037061849529432170586564382910767453281092604537198837205619450312946781260974853';
const ATLAS_MODS = '........................................bkifajcdelhgdblgfikejahcckidhfelgajbifhgldcebjakhbifgaejldck';
/**
 * The spots, tier by tier from the edge inward, quarter by quarter: two a tier in each quarter up to tier 9, then one.
 * Each has a number i, tier t, quarter q, place b, name n, built-in modifier mod (or null), a position on the wall, and links in to.
 */
const ATLAS = (() => {
  const list = [], at = {}, mods = Object.keys(MAP_MODS), used = Array(10).fill(0), swing = [0, 14, 0, -14];
  for (let t = 1; t <= MAP_TIERS; t++) for (let q = 0; q < 4; q++) for (let k = 0; k < (t < 10 ? 2 : 1); k++) {
    const i = list.length, b = +ATLAS_PLACES[i], s = swing[(t - 1) % 4], deg = t < 10 ? (k ? 67.5 - s : 22.5 + s) : 45 + swing[(t - 10) % 4] * (q % 2 ? -1.8 : 1.8), a = (q * 90 + deg) * Math.PI / 180, r = 1430 - (t - 1) * 69;
    list.push({ i, t, q, b, n: ATLAS_NAMES[b][used[b]++], mod: t < 6 ? null : mods[ATLAS_MODS.charCodeAt(i) - 97], x: Math.round(Math.cos(a) * r), y: Math.round(Math.sin(a) * r), to: [] }); at[t + '.' + q + '.' + k] = i;
  }
  const link = (a, b) => { list[a].to.push(b); list[b].to.push(a); };
  for (let q = 0; q < 4; q++) {
    const on = (q + 1) % 4; for (const k of [0, 1]) for (let t = 1; t < 9; t++) link(at[`${t}.${q}.${k}`], at[`${t + 1}.${q}.${k}`]);
    for (const k of [0, 1]) link(at[`9.${q}.${k}`], at[`10.${q}.0`]); for (let t = 10; t < MAP_TIERS; t++) link(at[`${t}.${q}.0`], at[`${t + 1}.${q}.0`]);
    for (const t of [2, 6]) link(at[`${t}.${q}.0`], at[`${t}.${q}.1`]); for (const t of [4, 8]) link(at[`${t}.${q}.1`], at[`${t}.${on}.0`]); link(at[`${q % 2 ? 13 : 11}.${q}.0`], at[`${q % 2 ? 13 : 11}.${on}.0`]); link(at[`16.${q}.0`], at[`16.${on}.0`]);
  }
  return list;
})();
