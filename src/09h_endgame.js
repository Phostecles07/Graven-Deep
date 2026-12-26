/* =====================================================================
   9h. ENDGAME START: a save file that begins after the story, for trying maps
   ===================================================================== */
const ENDGAME = { lvl: 40, skill: 50, mastery: 55, rar: 2, tier: 7, gem: 3, jewel: 2, from: 1, each: 2 };
/** A hero who has already been through most of the maps, for trying the hardest ones. */
const LATE = { lvl: 70, skill: 75, mastery: 80, rar: 3, tier: 17, gem: 5, jewel: 4, from: 11, each: 5, all: 1 };
/** What each hero fills passive points with: worth of one point of a stat. */
const TREE_WORTH = { dmg: 1, hpP: 1.6, armor: 2, crit: 1.3, aspd: 1.3, cdr: 1, own: 1, leech: 2, area: 0.6, boss: 0.6, regen: 0.5, hp: 0.25, critDmg: 0.25, dot: 0.2 };
const nodeWorth = (n, cls) => Object.keys(n.st).reduce((s, k) => s + n.st[k] * (k === 'dot' && cls === 'blight' ? 1 : TREE_WORTH[k] || 0), 0);
/** Spend every point on the notables that give the most for the walk. Keystones have a price, so they are left to the player. */
function growTree(h, cls) {
  for (;;) {
    let best = null, bw = 0; for (const id in TREE) { if (TREE[id].kind !== 'note' || h.tree.includes(id)) continue; const p = treePath(id, h); if (!p.length || p.length > pointsLeft(h) || p.some(q => TREE[q].kind === 'key')) continue; const w = p.reduce((s, q) => s + nodeWorth(TREE[q], cls), 0) / p.length; if (w > bw) { bw = w; best = p; } }
    if (!best) break; h.tree.push(...best);
  }
  while (pointsLeft(h) > 0) { const id = Object.keys(TREE).filter(q => TREE[q].kind !== 'key' && canTake(q, h)).sort((a, b) => nodeWorth(TREE[b], cls) - nodeWorth(TREE[a], cls))[0]; if (!id) break; h.tree.push(id); }
}
/** What each hero's gear is made of: weapon, armour material, and an offhand where the weapon leaves a hand free. */
const MADE_OF = { chrono: ['staff', 'linen'], warden: ['hammer', 'slate'], blight: ['chisel', 'linen', 'lantern'], bell: ['hammer', 'slate'], lamp: ['staff', 'shroud'], scriv: ['quill', 'wire', 'buckler'], cutter: ['shears', 'shroud'] };
/** One good piece of gear with chosen affixes. base: what it is made of, if its slot has that. */
function fitItem(set, slot, rar, affixes, uniq, jew, base) {
  const it = makeItem(rar, slot); if (uniq) it.uniq = uniq; else delete it.uniq; if (base) it.base = base; const word = base ? baseWord(base, slot) : pick(SLOT_NAMES[slot]);
  it.name = it.rar === 3 && uniq ? UNIQUES[uniq][0] + ', ' + word : pick(ITEM_PRE) + ' ' + word + ' ' + pick(ITEM_SUF);
  it.stats = [[base ? BASES[base].im[0] : IMPLICIT[slot][0], 1], ...affixes.map(k => [k, 1, 0.7])]; it.qual = 10; it.sock = 2; it.jew = [[jew, set.jewel], [jew, set.jewel]]; return recalc(it);
}
function endgameHero(cls, set) {
  Save.d.cls = cls; const h = hero(cls); P = { cls, gear: h.gear }; h.lvl = set.lvl; h.xp = 0;
  // Skills: the first three at full rank, one rank in the others, the rest in the basic attack
  const p = POOL[cls]; h.eq = [p[1], p[2], p[3]]; for (const id of h.eq) h.sk[id] = RANK_MAX; for (const id of p.slice(4, 7)) h.sk[id] = 1; h.sk[p[0]] = Math.min(RANK_MAX - 1, skillPoints(h)); for (const id of p.slice(4, 7)) h.sk[id] += Math.min(RANK_MAX - 1, skillPoints(h));
  growTree(h, cls);
  h.gems = [['brutal', 'chain', 'siphon', 'keen'], ...[1, 2, 3].map(() => ['brutal', 'haste', 'expose', 'cull', 'reap', 'wide'])].map((want, a) => want.filter(g => gemFits(cls, a, g)).slice(0, 4).map(g => [g, set.gem]));
  const [wb, fam, off] = MADE_OF[cls] || [OLD_BASES.weapon[cls][0], 'linen']; h.gear.gloves = fitItem(set, 'gloves', set.rar, ['aspd', 'crit', 'dmg'], null, 'topaz', fam); h.gear.boots = fitItem(set, 'boots', set.rar, ['move', 'hp', 'cdr'], null, 'jade', fam); if (off) h.gear.offhand = fitItem(set, 'offhand', set.rar, ['area', 'hp', 'crit'], null, 'ruby', off);
  h.gear.weapon = fitItem(set, 'weapon', 3, ['dmg', 'aspd', 'crit', 'critDmg'], 'lance', 'opal', wb); h.gear.helm = fitItem(set, 'helm', set.rar, ['hp', 'cdr', 'armor'], 'leech', 'ruby', fam); h.gear.armor = fitItem(set, 'armor', set.rar, ['hp', 'armor', 'regen'], 'ward', 'jade', fam);
  h.gear.ring = fitItem(set, 'ring', set.rar, ['dmg', 'crit', 'aspd'], 'giant', 'topaz'); h.gear.relic = fitItem(set, 'relic', set.rar, ['hp', 'dmg', 'cdr'], 'critRes', 'ruby');
  const c = camp(h); c.a = AREAS.length; c.began = 1; c.done = 1; c.f.truth = 1; c.end = { wren: 1 }; EPITAPHS.forEach((e, i) => { c.epi[i] = 1; });
}
/** Materials that are a find in themselves. An ordinary start has none of them. */
const PRIZE = k => !!MATS[k].chase || k === 'firstink' || k.startsWith('syl_');
/** What the last fights ask for: Scraps for two visits to every Lord, a key with the Fragments for another, wax, every name, every Depth, three of each rare material and one of each Ultra Unique and Unerased item. */
function openLastDoors() {
  const d = Save.d; for (const k of LORD_KEYS) { d.scraps[k] = SCRAP.need * 2; d.fragm[k] = 1; } d.key = []; d.vowed = d.vowed3 = 1; d.tor.top = TOR.max;
  for (const k in WAX) d.wax[k] = 5;
  for (const k in MATS) if (PRIZE(k)) d.mat[k] = 3;
  const b = nameBook(); for (const k in NAMES) b[k] = DEPTH_AT[3];
  for (const k in ULTRAS) { d.ultras[k] = 1; toStash(makeUltra(k)); }
  d.une = d.une || {}; for (const k of UNE_KEYS) { d.une[k] = 1; toStash(makeUnerased(k)); }
}
/** Begin file i after the story: every hero ready, maps, and materials to work with. */
function startEndgame(i, set = ENDGAME) {
  const cls = Save.live ? Save.d.cls : 'warden', wasP = P; Save.start(i); const d = Save.d;
  for (const k in SKILLS) d.sk[k] = XP_AT[CLASSES[k] ? set.mastery : set.skill]; Object.assign(d, { mapsOpen: 1, runs: 1, wins: 1, bestFloor: 5, shards: 3000 }); d.tut = { off: 1 };
  for (const u of UPGRADES) d.up[u.id] = Math.ceil(u.max / 2);
  run = { floor: 5, tier: set.tier, rar: 0 }; try { for (const k in CLASSES) endgameHero(k, set); d.cls = cls; P = { cls, gear: hero(cls).gear }; for (let n = 0; n < 12; n++) toStash(makeItem(n < 2 ? 3 : 2)); if (set.all) openLastDoors(); } finally { run = null; P = wasP; }
  for (const k in MATS) if (!PRIZE(k)) d.mat[k] = k === 'scrap' ? 300 : 25; for (let t = 0; t < 5; t++) { d.mat['ore' + t] = 20; d.mat['herb' + t] = 20; } for (const k in JEWELS) for (const q of [1, 2, 3]) for (let n = 0; n < 2; n++) addJewel(k, q);
  for (const g in GEMS) for (const r of [1, 1, 2, 2, 3]) addGem(g, r); for (const t in TONICS) d.tonics[t] = 3;
  // The wall is carved as far as the tier before these maps, and every map leads to its own spot while there are enough
  for (const a of ATLAS) if (a.t < set.from) d.wall[a.i] = 1;
  for (let t = set.from; t <= MAP_TIERS; t++) { const spots = shuffle(ATLAS.filter(a => a.t === t)); for (let k = 0; k < set.each; k++) giveMap(makeMap(t, k ? Math.min(3, 1 + Math.floor(t / 6)) : 0, spots[k % spots.length].i)); }
  placeMaps();
  Save.write();
}
/** The separate endgame copy of the Windows app fills two save files, once for each edition of them. A newer copy uses empty files, so nothing played in an older one is lost, and erased files stay erased.
    Raise PACK when a new copy is handed out with better files. */
const PACK = 2;
function packedSaves() {
  const key = SAVE_KEY + '.pack'; let had = 0; try { had = +localStorage.getItem(key) || 0; } catch (e) { /* blocked storage: nothing was kept, so fill them */ }
  if (had < PACK) {
    const free = Save.files.map((f, i) => i).filter(i => !Save.used(Save.file(i))); [ENDGAME, LATE].forEach((set, n) => { if (free[n] !== undefined) startEndgame(free[n], set); });
    try { localStorage.setItem(key, PACK); } catch (e) { /* as above */ }
  }
  if (!Save.live) Save.resume(0);
}
ACT.fileend = () => { leaveGame(); startEndgame(Files.on); Snd.play('mythic'); UI.show('hub'); };
