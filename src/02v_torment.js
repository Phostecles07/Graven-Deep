/* =====================================================================
   2v. DEPTH: levels above the map tiers, the gear that only drops there, and the Brands on it
   It was called Torment at first, so the code still says tor. Players only ever read Depth.
   In the save: tor, { at: the level the next map opens at, top: the deepest one open, done: the deepest one finished }.
   On a way: tor, the level it was opened at. On an item: tor, the level it dropped at, brand, a key of BRANDS, and brandR,
   how good the roll was, from 0 to 1. Saves hold these keys, so never rename one. See 04r_torment.js.
   ===================================================================== */
/**
 * max: levels. from: lowest map tier it can be used on. hp, hurt: what foes' health and blows are multiplied by at each level, from 0. last: the least seconds a keeper stands, and more per level.
 * loot, rar, chase, xp: added to each kind of find per level. more: chance per level of a second item from an elite.
 * stat: how much each level adds to these stats of an item. mark: chance of a Brand by rarity. stone: chance of a Branding Iron from a keeper, and more per level.
 */
const TOR = { max: 15, from: 10, last: [10, 3], hp: [1, 1.6, 3, 6, 15, 45, 300, 2.2e3, 1.6e4, 1.3e5, 1e6, 2.6e6, 7e6, 1.8e7, 6e7, 2e8], hurt: [1, 1.1, 1.2, 1.4, 1.7, 2.2, 3, 4.4, 6.5, 10, 15, 20, 26, 34, 44, 55], loot: 0.12, rar: 0.25, chase: 0.15, xp: 0.2, more: 0.08, stat: { dmg: 0.2, hp: 0.15, regen: 0.15, critDmg: 0.06 }, mark: [0.1, 0.3, 0.65, 1], stone: [0.25, 0.05] };
/** The map tier that has to be finished at a level to open the next. 0 is no Depth at all. */
const torNeed = l => Math.min(16, TOR.from + l);
/**
 * Brands multiply damage, each on its own condition, and different ones multiply each other. Two of the same count once.
 * s: what a perfect one adds at level BRAND.full, 1 being +100%. on: whether it counts for this blow, or how far, up to CAP for the ones that grow.
 */
const BRAND = { cap: 1.5, full: 10, near: 260, keen: 4 };
const BRANDS = {
  crack: { n: 'Cracked Bell', s: 1.3, t: 'with critical hits', on: (e, o, crit) => crit },
  rot: { n: 'Slow Rot', s: 3, t: 'over time', on: (e, o) => !!o.dot },
  plain: { n: 'Plain Speech', s: 2, t: 'with your basic attack', on: () => srcAb === 0 },
  craft: { n: 'Trade Secret', s: 1.5, t: 'with the skills you wear', on: () => isWorn(srcAb) },
  lent: { n: 'Lent Hands', s: 2.2, t: 'with skills of another class', on: () => isWorn(srcAb) && borrowed(P.kit[srcAb], P.cls) },
  keen: { n: 'Near Miss', s: 2.4, t: `for ${BRAND.keen} seconds after a Perfect Dodge`, on: () => P.brandT > gameT },
  fallen: { n: 'Kneeling Stone', s: 3, t: 'to staggered foes', on: e => e.stagger > 0 },
  whole: { n: 'Unbroken', s: 1.5, t: 'while you are above 80% health', on: () => P.hp > P.st.maxHp * 0.8 },
  brink: { n: 'Last Candle', s: 3, t: 'while you are below 40% health', on: () => P.hp < P.st.maxHp * 0.4 },
  rooted: { n: 'Deep Footing', s: 1.8, t: 'while you stand still', on: () => !(P.moveT > 0) },
  stride: { n: 'Long Road', s: 1.4, t: 'while you move', on: () => P.moveT > 0 },
  crowd: { n: 'Full House', s: 1.8, t: 'with three or more foes close to you', on: () => P.close > 2 },
  alone: { n: 'One Chair', s: 1.8, t: 'with one foe or none close to you', on: () => !(P.close > 1) },
  tall: { n: 'Named Grudge', s: 1.6, t: 'to elites and keepers', on: e => !!e.elite || firm(e) },
  sick: { n: 'Salted Wound', s: 1.4, t: 'to foes that are burning, poisoned, chilled or stunned', on: e => e.burn > 0 || e.poison > 0 || e.chill > 0 || e.freeze > 0 || e.stun > 0 },
  over: { n: 'Past Counting', s: 1.8, grows: 1, t: 'at 200% crit chance, and more or less with every point above 100%', on: () => P.st.crit - 1 },
  haste: { n: 'Hurried Hand', s: 1.6, grows: 1, t: 'at 200% attack speed, and more or less with every point above 100%', on: () => P.st.aspd - 1 },
  flesh: { n: 'Heavy Bones', s: 1.4, grows: 1, t: 'at 5,000 health, and more or less with every point you have', on: () => P.st.maxHp / 5000 }
};
const BRAND_KEYS = Object.keys(BRANDS), BRAND_COL = '#ff7a4a';
MATS.brand = { n: 'Branding Iron', col: BRAND_COL, chase: 1, w4: 0, lesson: 'brand', t: 'Raises an item to the deepest Depth you have finished and burns a new Brand into it. Works on Ultra Uniques and corrupted items too.' };
CHASE_KEYS.push('brand');
Object.assign(LESSONS, {
  torment: { t: 'It can get worse', art: 'npc_tobin', p: () => [`The Atlas goes deeper. Before you open a map of tier ${TOR.from} or deeper, choose a Depth beside it. Each one gives foes far more health than the last and makes them hit harder.`, 'Gear that drops there is stronger the deeper you are, and can carry a Brand. Brands multiply your damage, and they multiply each other. The best builds wear eight different ones that all fit.'], go: ['See the Atlas', 'atlas'] },
  brand: { t: 'Still hot', art: 'npc_hessel', p: () => ['A Branding Iron raises an item to the deepest Depth you have finished, and gives it a new Brand in place of any it has. It works on things nothing else can change.', 'You only carry it for now. Bank it at the Namestone, finish the map, or go home to keep it.'], go: ['See the currencies', 'chase'] }
});
SOUNDS.c_brand = s => { s.noise(1.1, 6200, 900, 0.22, 'bandpass', 1.4); [196, 294, 392, 587].forEach((f, i) => { s.tone(f, f, 1.3, 'triangle', 0.14, 0.12 + i * 0.12); s.tone(f * 2, f * 1.98, 0.9, 'sine', 0.05, 0.14 + i * 0.12); }); s.tone(65, 49, 1.6, 'sine', 0.35); };
