/* =====================================================================
   9h. ENDGAME START: a save file that begins after the story, for trying maps
   ===================================================================== */
const ENDGAME = { lvl: 40, skill: 50, mastery: 55 };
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
/** One good piece of gear with chosen affixes. */
function fitItem(slot, rar, affixes, uniq, jew) {
  const it = makeItem(rar, slot); it.uniq = uniq; if (rar === 3) it.name = UNIQUES[uniq][0] + ', ' + pick(slot === 'weapon' ? SLOT_NAMES.weapon[P.cls] : SLOT_NAMES[slot]);
  it.stats = [[IMPLICIT[slot][0], 1], ...affixes.map(k => [k, 1, 0.7])]; it.qual = 10; it.sock = 2; it.jew = [[jew, 2], [jew, 2]]; return recalc(it);
}
function endgameHero(cls) {
  Save.d.cls = cls; const h = hero(cls); P = { cls, gear: h.gear }; h.lvl = ENDGAME.lvl; h.xp = 0;
  // Skills: the first three at full rank, one rank in the others, the rest in the basic attack
  const p = POOL[cls]; h.eq = [p[1], p[2], p[3]]; for (const id of h.eq) h.sk[id] = RANK_MAX; for (const id of p.slice(4, 7)) h.sk[id] = 1; h.sk[p[0]] = skillPoints(h);
  growTree(h, cls);
  h.gems = [['brutal', 'chain', 'siphon', 'keen'], ...[1, 2, 3].map(() => ['brutal', 'haste', 'expose', 'cull', 'reap', 'wide'])].map((want, a) => want.filter(g => gemFits(cls, a, g)).slice(0, 4).map(g => [g, 3]));
  h.gear.weapon = fitItem('weapon', 3, ['dmg', 'aspd', 'crit', 'critDmg'], 'lance', 'opal'); h.gear.helm = fitItem('helm', 2, ['hp', 'cdr', 'armor'], 'leech', 'ruby'); h.gear.armor = fitItem('armor', 2, ['hp', 'armor', 'regen'], 'ward', 'jade');
  h.gear.ring = fitItem('ring', 2, ['dmg', 'crit', 'aspd'], 'giant', 'topaz'); h.gear.relic = fitItem('relic', 2, ['hp', 'dmg', 'cdr'], 'critRes', 'ruby');
  const c = camp(h); c.a = AREAS.length; c.began = 1; c.done = 1; c.f.truth = 1; c.end = { wren: 1 }; EPITAPHS.forEach((e, i) => { c.epi[i] = 1; });
}
/** Begin file i after the story: every hero ready, maps of every tier, and materials to work with. */
function startEndgame(i) {
  const cls = Save.live ? Save.d.cls : 'warden', wasP = P; Save.start(i); const d = Save.d;
  for (const k in SKILLS) d.sk[k] = XP_AT[CLASSES[k] ? ENDGAME.mastery : ENDGAME.skill]; Object.assign(d, { mapsOpen: 1, runs: 1, wins: 1, bestFloor: 5, shards: 3000 }); d.tut = { off: 1 };
  for (const u of UPGRADES) d.up[u.id] = Math.ceil(u.max / 2);
  run = { floor: 5, tier: 7, rar: 0 }; try { for (const k in CLASSES) endgameHero(k); d.cls = cls; P = { cls, gear: hero(cls).gear }; for (let n = 0; n < 12; n++) toStash(makeItem(n < 2 ? 3 : 2)); } finally { run = null; P = wasP; }
  for (const k in MATS) d.mat[k] = k === 'scrap' ? 300 : 25; for (let t = 0; t < 5; t++) { d.mat['ore' + t] = 20; d.mat['herb' + t] = 20; } for (const k in JEWELS) for (const q of [1, 2, 3]) for (let n = 0; n < 2; n++) addJewel(k, q);
  for (const g in GEMS) for (const r of [1, 1, 2, 2, 3]) addGem(g, r); for (const t in TONICS) d.tonics[t] = 3;
  const bases = shuffle(MAPS.map((m, n) => n)); let n = 0; for (let t = 1; t <= MAP_TIERS; t++) for (let k = 0; k < 2; k++) { const m = makeMap(t, k ? Math.min(3, 1 + Math.floor(t / 6)) : 0); m.b = bases[n++ % bases.length]; giveMap(m); }
  Save.write();
}
ACT.fileend = () => { leaveGame(); startEndgame(Files.on); Snd.play('mythic'); UI.show('hub'); };
