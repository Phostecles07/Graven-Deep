/* =====================================================================
   4b. DEPTH: characters, skill experience, gems, tree, crafting, gathering
   ===================================================================== */
let srcAb = -1;                     // ability index whose effect is resolving, or -1

/* ---------- Characters persist between runs ---------- */
function hero(cls = Save.d.cls) {
  if (run && run.lent && run.lent.cls === cls) return run.lent.h;
  const h = Save.d.ch[cls] || (Save.d.ch[cls] = { lvl: 1, xp: 0, tree: [], gear: {}, gems: [[], [], [], []] });
  if (!h.gift) { h.gift = 1; addGem('brutal', 1); addGem(/warden|scriv|cutter/.test(cls) ? 'wide' : 'fork', 1); }
  if (!h.sk) giveSkills(h, cls);
  if (cls === 'cutter' && !h.shears) { h.shears = 1; if (!h.gear.weapon) h.gear.weapon = ownShears(); }
  if (!Array.isArray(h.pack)) h.pack = [];
  return h;
}

/** The Thread-Cutter gets up with a pair of shears in hand. */
const ownShears = () => recalc({ slot: 'weapon', rar: 0, lvl: 1, pl: 0, base: 'shears', name: 'Shroud Shears', stats: [[BASES.shears.im[0], 1]] });

/* ---------- Learned skills ---------- */
/** Heroes from before skill points keep the three skills they had, as far as their level pays for them. */
function giveSkills(h, cls) {
  h.sk = {}; h.eq = [null, null, null]; skillsOf(cls).slice(0, Math.min(3, h.lvl - 1)).forEach((id, i) => { h.sk[id] = 1; h.eq[i] = id; });
  for (let i = 0; i < 3; i++) if (!h.eq[i]) for (let s = 0; s < 4; s++) { const q = h.gems[i + 1][s]; if (q) { addGem(q[0], q[1]); h.gems[i + 1][s] = null; } }
}
/** Ability id per slot: attack, three worn skills, dash, and the two that the Unused Page adds. */
const kitOf = (cls = Save.d.cls) => [POOL[cls][0], ...hero(cls).eq, POOL[cls][7], ...extraOf(hero(cls), cls)];
const innate = id => { const p = POOL[ABIL[id].cls]; return id === p[0] || id === p[7]; };
/** Skills belong to the hero who learned them, whichever class they come from. */
const rankOf = (id, h = hero()) => (h.sk[id] || 0) + (innate(id) ? 1 : 0);
const skillPoints = (h = hero()) => h.lvl - 1 - Object.values(h.sk).reduce((s, n) => s + n, 0);
const canLearn = (id, h = hero(), cls = Save.d.cls) => skillPoints(h) > 0 && rankOf(id, h) < RANK_MAX && h.lvl >= opensAt(id, cls) && id !== POOL[ABIL[id].cls][7] && (ABIL[id].cls === cls || !innate(id));
const borrowed = (id, cls = Save.d.cls) => ABIL[id].cls !== cls;
/** Wear a skill in slot 0 to 2, or clear the slot. Gems that no longer fit go back to the bag. */
function wear(cls, slot, id) {
  const h = hero(cls), was = h.eq.indexOf(id); if (id && !(h.sk[id] > 0)) return false;
  if (id && was >= 0 && was !== slot) h.eq[was] = h.eq[slot]; h.eq[slot] = id;
  for (let a = 1; a < 4; a++) for (let s = 0; s < 4; s++) { const q = h.gems[a][s]; if (q && !gemFits(cls, a, q[0])) unsocket(cls, a, s); }
  if (run && P && P.cls === cls) { computeStats(); for (const s of [slot, was]) if (s >= 0) P.cd[s + 1] = Math.max(P.cd[s + 1], 2), P.cdm[s + 1] = Math.max(P.cd[s + 1], P.cdm[s + 1]); if (!wornIds(h, cls).includes('rewind')) P.mark = null; }
  return true;
}
function learn(id) {
  const cls = Save.d.cls, h = hero(cls); if (!canLearn(id, h)) return false; h.sk[id] = (h.sk[id] || 0) + 1;
  if (!innate(id) && h.sk[id] === 1 && h.eq.includes(null)) wear(cls, h.eq.indexOf(null), id); return true;
}
function unlearn(cls) { const h = hero(cls); h.sk = {}; delete h.eqx; for (let i = 0; i < 3; i++) wear(cls, i, null); }
const skill = id => levelOf(Save.d.sk[id] || 0);
const totalLevel = () => Object.keys(SKILLS).reduce((s, k) => s + skill(k), 0);
/** Bonus a skill grants right now. Level 1 grants nothing. */
const skillVal = (id, l = skill(id)) => Math.round((l - 1) * SKILLS[id].per[1] * 10) / 10;
/** One passive point per level, and more from finished quests. */
const pointsLeft = (h = hero()) => h.lvl + (h.pp || 0) - h.tree.length;
const mat = k => Save.d.mat[k] || 0;
const addMat = (k, n = 1) => { Save.d.mat[k] = mat(k) + n; };

/* ---------- Experience ---------- */
/** What experience in a skill is multiplied by here. */
const skillRate = id => (atl('learn') && /Gath|Craft/.test(SKILLS[id].g) ? 2 : 1) * (1 + (run && P && P.st ? (P.st.xp || 0) + (epiOn('mother') && /Gath|Craft/.test(SKILLS[id].g) ? epiNum('mother', 'xp') : 0) : 0));
function gainSk(id, xp) {
  if (!(xp > 0)) return; xp *= skillRate(id);
  const a = skill(id); Save.d.sk[id] = (Save.d.sk[id] || 0) + xp; const b = skill(id);
  if (run) run.drops[id] = (run.drops[id] || 0) + xp;
  if (b > a) {
    Snd.play('level'); toast(`${SKILLS[id].n} level ${b}`, SKILLS[id].col, 2.4);
    if (run && P && !P.dead) { ringFx(P.x, P.y, 90, SKILLS[id].col, 0.6, 5); burst(P.x, P.y, SKILLS[id].col, 26, 220, 3, 0.9, -160); }
    if (run && P) { const m = P.st.maxHp; computeStats(); if (P.st.maxHp > m) P.hp += P.st.maxHp - m; }
  }
}
function gainXp(v) {
  const h = hero(run.cls); if (h.lvl >= CHAR_MAX) return; h.xp += v * (1 + (P.st.xp || 0));
  while (h.lvl < CHAR_MAX && h.xp >= charNeed(h.lvl)) {
    h.xp -= charNeed(h.lvl); h.lvl++; Snd.play('mythic'); toast(h.lvl === 2 ? 'Level 2: learn your first skill' : `Level ${h.lvl}: skill and passive point`, '#ffd66b', 2.6); flash(P.x, P.y, 320, '#ffd66b', 0.5); ringFx(P.x, P.y, 150, '#ffd66b', 0.7, 7);
    const m = P.st.maxHp; computeStats(); P.hp = Math.min(P.st.maxHp, P.hp + P.st.maxHp - m + P.st.maxHp * 0.25);
  }
}
/** Experience pop-ups gather for a moment so they read as one drop per skill. */
function tickDrops(dt) {
  if ((run.dropT = (run.dropT || 0) - dt) > 0) return; run.dropT = 0.9;
  for (const k in run.drops) if (run.drops[k] >= 1) { run.feed.push({ k, v: Math.round(run.drops[k]), t: 2.2 }); delete run.drops[k]; }
  if (run.feed.length > 7) run.feed.splice(0, run.feed.length - 7);
}

/* ---------- Support gems ---------- */
const socketsOpen = cls => SOCKET_AT.filter(l => skill(cls) >= l).length;
const gemFits = (cls, ab, id) => { const a = kitOf(cls)[ab]; return !!a && ABIL[a].tg.split(' ').includes(GEMS[id].tag); };
function addGem(id, r) { const b = Save.d.bag[id] || (Save.d.bag[id] = [0, 0, 0, 0, 0]); b[r - 1]++; }
/** Strength of a support gem on an ability, or 0 when it is not socketed there. */
function gem(id, ab = srcAb) { if (ab < 0 || ab > 3) return 0; const q = P.gemx[ab][id]; return q ? GEMS[id].v(q) : 0; }
function socketGem(cls, ab, slot, id, r) {
  const h = hero(cls); if (slot >= socketsOpen(cls) || !gemFits(cls, ab, id) || !(Save.d.bag[id] && Save.d.bag[id][r - 1] > 0)) return false;
  if (h.gems[ab].some((q, i) => q && i !== slot && q[0] === id)) return false;
  unsocket(cls, ab, slot); Save.d.bag[id][r - 1]--; h.gems[ab][slot] = [id, r]; return true;
}
function unsocket(cls, ab, slot) { const h = hero(cls), q = h.gems[ab][slot]; if (q) { addGem(q[0], q[1]); h.gems[ab][slot] = null; } }
function fuseGem(id, r) {
  const b = Save.d.bag[id]; if (!b || r > 4 || b[r - 1] < 3 || skill('runecutting') < FUSE_AT[r - 1]) return false;
  b[r - 1] -= chance(skillVal('runecutting') / 100) ? 2 : 3; addGem(id, r + 1); gainSk('runecutting', 45 * Math.pow(3, r - 1)); return true;
}
function dropGem(x, y, min = 1) {
  const p = run.floor + run.tier * 2, r = Math.max(min, chance(0.03 * p) ? (chance(0.02 * p) ? 3 : 2) : 1);
  orbs.push({ kind: 'gem', id: pick(Object.keys(GEMS)), r, x, y, vx: rand(-120, 120), vy: rand(-120, 120), t: 120, v: 1 });
}
/** Support gems by chance, helped along by the Atlas Tree. */
function findGem(x, y, p) { for (let n = share(p * (1 + atl('gem'))); n > 0; n--) dropGem(x, y); }
function dropMat(x, y, n = 1) {
  n = share(n * (1 + atl('mat')));
  const ks = Object.keys(MATS).filter(k => MATS[k].w), tot = ks.reduce((s, k) => s + MATS[k].w, 0);
  for (let i = 0; i < n; i++) { let q = rand(tot), k = ks[0]; for (const c of ks) if ((q -= MATS[c].w) <= 0) { k = c; break; } orbs.push({ kind: 'mat', id: k, x, y, vx: rand(-130, 130), vy: rand(-130, 130), t: 120, v: 1 }); }
}
/** A material by its id. Ores have a list of their own. */
const matOf = id => id.startsWith('rub_') ? { n: `Rubbing of ${EPIS[id.slice(4)].n}`, col: EPIS[id.slice(4)].col } : MATS[id] || ORES[+id.slice(3)];
function takeOrb(o) {
  if (o.kind === 'mat' && staked(o.id)) return takeChase(o.id);
  if (o.kind === 'twist') return takeTwist(o.id); if (o.id === 'chip') return takeChips(o.n); if (o.kind === 'letter') return takeLetter(); if (o.kind === 'map') { const kept = giveMap(o.m); num(P.x, P.y - 14, kept ? `${mapName(o.m)}, tier ${o.m.t}` : 'map case full, sold', '#ffd89a', 15); Snd.play('drop'); return; }
  if (o.kind === 'gem') { addGem(o.id, o.r); gainSk('runecutting', 14 * o.r); num(P.x, P.y - 14, `${GEMS[o.id].n} ${RANKS[o.r - 1]}`, GEMS[o.id].col, 15); Snd.play('drop'); }
  else if (o.kind === 'jewel') { addJewel(o.id, o.q); num(P.x, P.y - 14, `${JEWEL_Q[o.q]} ${JEWELS[o.id].n}`, JEWELS[o.id].col, 15); Snd.play('drop'); }
  else { const n = uq('wealth') && !/^(chisel|rub_|syl_)/.test(o.id) ? 2 : 1; addMat(o.id, n); if (MATS[o.id] && MATS[o.id].syl) teach('syl'); num(P.x, P.y - 14, (n > 1 ? n + ' ' : '') + matOf(o.id).n, matOf(o.id).col, 13); Snd.play('drop', 0.1); }
}

/* ---------- Passive tree ---------- */
const treeStart = cls => 's_' + cls;
function canTake(id, h = hero()) { const o = new Set(h.tree); return !o.has(id) && TREE[id].kind !== 'start' && !spanBarred(id, h) && pointsLeft(h) > 0 && TREE[id].to.some(t => o.has(t) || t === treeStart(Save.d.cls)); }
/** A node can be refunded when everything else stays joined to the start. */
function canRefund(id, h = hero()) {
  if (!h.tree.includes(id)) return false; const o = new Set(h.tree.filter(k => k !== id)), q = [treeStart(Save.d.cls)], seen = new Set(q);
  while (q.length) for (const t of TREE[q.pop()].to) if (o.has(t) && !seen.has(t)) { seen.add(t); q.push(t); }
  return seen.size === o.size + 1;
}
/** Shortest unlit path from the lit part of the tree to a node, for one-click pathing. Empty for a node on a third bridge. */
function treePath(id, h = hero()) {
  const own = new Set(h.tree); own.add(treeStart(Save.d.cls)); if (own.has(id) || TREE[id].kind === 'start' || spanBarred(id, h)) return []; const from = {}, q = [id], seen = new Set(q);
  while (q.length) { const c = q.shift(); for (const t of TREE[c].to) { if (own.has(t)) { const p = [c]; let k = c; while (from[k]) { k = from[k]; p.push(k); } return p; } if (!seen.has(t) && TREE[t].kind !== 'start' && !spanBarred(t, h)) { seen.add(t); from[t] = c; q.push(t); } } }
  return [];
}

/* ---------- Items: values are derived from rolls so crafting can recompute them ---------- */
const affixMax = it => it.blk ? OVER.room : RARITY[it.rar].aff + 1;
const isAff = a => a.length > 2;
/** An affix a Gilded Stamp has turned to gold. Nothing rerolls, scrapes away or weakens it. */
const isGilt = (it, a) => !!it.gilt && isAff(a) && it.gilt.includes(a[0]);
/** The affixes that can still change. */
const loose = it => it.stats.filter(a => isAff(a) && !isGilt(it, a));
/** Take away every affix that is not gold. */
const strip = it => { it.stats = it.stats.filter(a => !isAff(a) || isGilt(it, a)); };
function recalc(it) {
  const R = RARITY[it.rar], part = slotShare(it);
  for (const a of it.stats) if (!isAff(a)) { const [, ib, ig] = implicitOf(it, a[0]); a[1] = Math.max(1, Math.round((ib + ig * it.pl) * R.mul * part * (it.tor ? torStat(it, a[0]) : 1) * (it.blk ? OVER.base : 1))); } else { const S = STATS[a[0]]; a[1] = Math.max(1, Math.round((lerp(S[1] * 0.75, S[2] * 1.2, a[2]) + S[3] * it.pl * (0.75 + a[2] * 0.4)) * R.mul * part * (it.tor ? torStat(it, a[0]) : 1))); }
  it.score = itemScore(it); return it;
}
/** Crafted rolls lean upward with Smithing. */
const roll = (craft = 0) => Math.min(1, Math.random() * (1 - craft) + craft);
function addAffix(it, craft = 0) {
  if (it.blk && it.stats.length > OVER.room) return false;
  const has = it.stats.map(a => a[0]), k = pick(Object.keys(STATS).filter(q => !has.includes(q))); if (!k) return false; it.stats.push([k, 1, roll(craft)]); return true;
}
const affTier = a => 'T' + (5 - Math.min(4, Math.floor(a[2] * 5))) + (a[2] > 1 ? '+' : '');
/** Final item stats with quality and jewels included. */
function itemStats(it) {
  const o = it.stats.map(a => [a[0], Math.round(a[1] * (1 + (it.qual || 0) / 100) * (isGilt(it, a) ? Math.max(1, it.boost || 1) : it.boost || 1) * (it.epa === a[0] && isAff(a) ? isBase(it, 'wire') ? EPI2.hand : EPI.hand : 1))]);
  for (const j of it.jew || []) { const J = JEWELS[j[0]]; o.push([J.s, Math.round(J.v * (j[1] + 1))]); } if (it.syl) o.push(...sylStats(it)); return o;
}
const jewels = () => Save.d.mat.jew || (Save.d.mat.jew = {});
function addJewel(k, q) { const j = jewels(); (j[k] || (j[k] = [0, 0, 0, 0, 0]))[q]++; }
const salvageValue = it => [2, 5, 12, 30][it.rar] + Math.round(it.pl || 0);
function scrapItem(it) { const v = salvageValue(it); addMat('scrap', [1, 2, 5, 12][it.rar]); if (!it.mir) for (const j of it.jew || []) addJewel(j[0], j[1]); if (it.syl && !it.mir && !it.word) for (const k of it.syl) addMat('syl_' + k); gainSk('smithing', (3 + (it.pl || 0) * 0.8) * [1, 2, 4, 9][it.rar]); return v; }

/** Forge actions. Each returns true when it changed the item. */
const CRAFT = {
  ember: { can: it => loose(it).length > 0, fn(it) { const n = Math.max(it.stats.length - 1, RARITY[it.rar].aff); strip(it); for (let i = it.stats.length - 1; i < n; i++) addAffix(it, sm()); } },
  graft: { can: it => it.stats.length - 1 < affixMax(it), fn(it) { addAffix(it, sm()); } },
  ash: { can: it => loose(it).length > 0, fn(it, i) { it.stats.splice(clamp(i || 1, 1, it.stats.length - 1), 1); } },
  kindle: { can: it => it.rar < 3, fn(it) { it.rar++; addAffix(it, sm()); if (it.rar === 3 && !it.uniq) it.uniq = pick(Object.keys(UNIQUES)); } },
  dust: { can: it => loose(it).length > 0, fn(it) { for (const a of loose(it)) a[2] = roll(sm()); } },
  drill: { can: it => (it.sock || 0) < 3, need: it => (it.sock || 0) + 1, fn(it) { it.sock = (it.sock || 0) + 1; } },
  sigil: { can: it => !it.ult, fn(it) {
    it.cor = 1; const r = Math.random();
    if (atlNow('stain')) return stainSeal(it, r);
    if (r < 0.28) { it.boost = 1.25; return 'Every value rose by a quarter'; }
    if (r < 0.55) { const o = it.uniq; it.uniq = pick(Object.keys(UNIQUES).filter(k => k !== o)); return o ? 'Its power became another' : 'A power woke inside it'; }
    if (r < 0.75) { addAffix(it, 0.5); addAffix(it, 0.5); return 'Two strange affixes grew'; }
    if (r < 0.88) return 'The dark took no interest'; const n = it.stats.length - 1; strip(it); for (let i = it.stats.length - 1; i < n; i++) addAffix(it); it.boost = 0.9; return 'The item warped and weakened'; } }
};
/** The two special powers an item can have. */
const powersOf = it => [it.uniq, it.uniq2].filter(Boolean);
/** The Nameless Seal with Deep Stain: two more things it can do, and ruin a little more often. */
function stainSeal(it, r) {
  if (r < 0.22) { it.boost = 1.25; return 'Every value rose by a quarter'; } const power = () => pick(Object.keys(UNIQUES).filter(k => !powersOf(it).includes(k)));
  if (r < 0.41) { const o = it.uniq; it.uniq = power(); return o ? 'Its power became another' : 'A power woke inside it'; }
  if (r < 0.57) { addAffix(it, 0.5); addAffix(it, 0.5); return 'Two strange affixes grew'; }
  if (r < 0.65) { if (!it.uniq) it.uniq = power(); it.uniq2 = power(); return 'Two powers share it now'; }
  if (r < 0.73) { for (const a of it.stats) if (isAff(a)) a[2] = 1; return 'Every affix is as strong as it can be'; }
  if (r < 0.83) return 'The dark took no interest'; const n = it.stats.length - 1; strip(it); for (let i = it.stats.length - 1; i < n; i++) addAffix(it); it.boost = 0.9; return 'The item warped and weakened';
}
const sm = () => skillVal('smithing') / 100;
const craftCost = (k, it) => CRAFT[k].need ? CRAFT[k].need(it) : 1;
function craft(k, it, i) {
  if (locked(it) || !CRAFT[k].can(it) || mat(k) < craftCost(k, it) || (k === 'ash' && isGilt(it, it.stats[clamp(i || 1, 1, it.stats.length - 1)]))) return false; addMat(k, -craftCost(k, it));
  const msg = k === 'sigil' && it.slate ? slateRun(it, 'seal', () => CRAFT.sigil.fn(it)) : CRAFT[k].fn(it, i); if (k === 'sigil') delete it.slate; else if (it.slate && (k === 'ember' || k === 'dust')) it.slate = freshSlate(); recalc(it); spareMats([[k, craftCost(k, it)]]);
  gainSk('smithing', { ember: 30, graft: 40, ash: 30, kindle: 90, dust: 80, drill: 90, sigil: 140 }[k] * (1 + (it.pl || 0) * 0.08)); return msg || true;
}
/** Temper with ore: better ore adds more quality. Five scrap per blow. */
const temperGain = t => 1 + t;
const canTemper = (it, t) => !locked(it) && (it.qual || 0) < 20 && mat('ore' + t) >= 2 && mat('scrap') >= 3 && skill('smithing') >= TIER_REQ[t];
function temper(it, t) { if (!canTemper(it, t)) return false; addMat('ore' + t, -2); addMat('scrap', -3); spareMats([['ore' + t, 2], ['scrap', 3]]); it.qual = Math.min(20, (it.qual || 0) + temperGain(t)); recalc(it); gainSk('smithing', 35 * Math.pow(1.9, t)); questEvent('temper'); return true; }
function setJewel(it, k, q) { it.jew = it.jew || []; if (locked(it) || it.jew.length + (it.syl || []).length >= (it.sock || 0) || !(jewels()[k] && jewels()[k][q] > 0)) return false; jewels()[k][q]--; it.jew.push([k, q]); recalc(it); gainSk('smithing', 30 * (q + 1)); return true; }

/* ---------- Tonics ---------- */
const tonicVal = id => Math.round(TONICS[id].s[1] * (1 + skillVal('alchemy') / 100) * (1 + famN('linen') * BASE.linen.tonic));
const canBrew = id => skill('alchemy') >= TONICS[id].lv && (freeBrew() || mat('herb' + TONICS[id].h) >= 3);
function brew(id) { if (!canBrew(id)) return false; if (freeBrew()) camp().f.still = 2; else { addMat('herb' + TONICS[id].h, -3); spareMats([['herb' + TONICS[id].h, 3]]); } Save.d.tonics[id] = (Save.d.tonics[id] || 0) + 1; gainSk('alchemy', 40 * Math.pow(1.9, TONICS[id].h) + TONICS[id].lv * 3); questEvent('brew'); return true; }

/* ---------- Slayer tasks ---------- */
function newTask() {
  const top = clamp(Save.d.bestFloor + 1, 1, 5), pool = [...new Set(BIOMES.slice(0, top).flatMap(b => Object.keys(b.foes)))].filter(k => !Save.d.task || k !== Save.d.task.k), k = pick(pool);
  Save.d.task = { k, n: 0, need: Math.round(rand(9, 15) * (k === 'mite' ? 2.4 : FOES[k].cost > 4 ? 0.5 : 1) * (1 + skill('slayer') / 60)) };
}
function taskKill(e) {
  const t = Save.d.task; if (!t || t.k !== e.type) return; t.n++; gainSk('slayer', 2 * FOES[e.type].cost * (1 + run.tier * 0.35));
  if (t.n < t.need) return; const lv = skill('slayer'), prize = Math.round(30 + lv * 2 + run.tier * 15); gainSk('slayer', (60 + t.need * FOES[t.k].cost * 3) * (1 + run.tier * 0.35)); bank(prize); dropMat(e.x, e.y, 2 + (lv > 40 ? 1 : 0)); dropGem(e.x, e.y);
  toast(`Slayer task done: +${prize} shards`, SKILLS.slayer.col, 3); newTask();
}

/* ---------- Combat hooks ---------- */
const ks = id => P.ks[id] || 0;
/** Multiplier from skills, tree and gems, applied inside hitFoe. */
function deepMult(e, o) {
  const S = P.st; let m = 1;
  if (o.dot) { m *= 1 + S.dot; if (ks('decay')) m *= 2; } else if (ks('decay')) m *= 0.75;
  if (e.elite || firm(e)) m *= 1 + S.boss; if (ks('motion')) m *= P.moveT > 0 ? 1.3 : 0.8; if (ks('gambler') && !o.dot) m *= rand(0.4, 2);
  if (srcAb >= 0) {
    const from = ABIL[P.kit[srcAb]].cls, own = from === P.cls; m *= (1 + skillVal(from) / 100) * (1 + (own ? S.own : S.bor)) * (srcAb && P.boost[srcAb] || 1); if (ks('open')) m *= own ? 0.85 : 1.3; if (ks('vows')) m *= own ? 1.25 : 0.6; if (ks('breath') && !srcAb) m *= 0.7;
    m *= (1 + RANK_DMG * ((P.rank[srcAb] || 1) - 1)); if (P.mir && P.mir === P.kit[srcAb]) m *= 1 + MIRROR_CUT; const b = gem('brutal'), f = gem('focus'), k = gem('fork'); if (b) m *= 1 + b / 100; if (f) m *= 1 + f / 100; if (k) m *= 1 - k / 100; }
  if (P.word) m *= wordMult(); const hp = e.hp / e.max; if (ks('first') && !o.dot) m *= hp > 0.99 ? 2.2 : hp < 0.5 ? 0.85 : 1; if (ks('last')) m *= hp < 0.34 ? 1.6 : 0.9;
  if (ks('host')) m *= P.close > 1 ? 1 + 0.05 * Math.min(8, P.close) : 0.8; if (ks('lone')) m *= P.close <= 1 ? 1.35 : P.close > 3 ? 0.85 : 1;
  return m;
}
/** Everything that happens because a foe was struck by an ability. */
function deepHit(e, d, crit, o, brand = 1) {
  const worth = d / hpScale() * (1 + run.floor * 0.12 + run.tier * 0.3); if (!(worth > 0)) return;
  gainSk('onslaught', worth * 0.055); gainSk('vitality', worth * 0.03); if (crit) gainSk('precision', worth * 0.08);
  if (o.dot || o.proc) return; const raw = d / P.st.dmg / brand;
  if (srcAb >= 0) {
    gainSk(ABIL[P.kit[srcAb]].cls, worth * 0.065); let v; if (!srcAb && P.sips) gainRes(0.022);
    if ((v = gem('chain'))) { const n = nearFoe(e.x, e.y, 200, [e]); if (n) { bolt(e.x, e.y - 10, n.x, n.y - 10, '#bfe9ff'); hitFoe(n, raw * v / 100, { proc: true, col: '#bfe9ff' }); } }
    if ((v = gem('ignite')) && chance(v / 100)) e.burn = Math.max(e.burn, 3); if ((v = gem('rime')) && chance(v / 100)) e.chill = Math.max(e.chill, 2);
    if ((v = gem('venom'))) { e.poison = Math.min(25, e.poison + v); e.poisonT = 4; } if ((v = gem('shackle')) && chance(v / 100)) stunFoe(e, 0.8);
    if ((v = gem('siphon'))) heal(Math.min(d * v / 100, P.st.maxHp * 0.04), true); if ((v = gem('expose')) && chance(v / 100)) e.vuln = Math.max(e.vuln, 3);
    if ((v = gem('cull')) && !firm(e) && e.hp > 0 && e.hp < e.max * v / 100) { e.hp = 0; num(e.x, e.y - 14, 'culled', '#ff9d6b', 13); }
  }
  if (ks('paradox') && chance(0.25)) after(0.3, () => { if (!e.dead) hitFoe(e, raw * 0.5, { proc: true, col: '#6fe0ff' }); });
  P.deepN = (P.deepN || 0) + 1;
  if (ks('conduit') && P.deepN % 5 === 0) { let from = e; const done = [e]; for (let i = 0; i < 3; i++) { const n = nearFoe(from.x, from.y, 230, done) || (i === 0 ? e : null); if (!n) break; bolt(from.x, from.y - 14, n.x, n.y - 10, '#d8f0ff'); hitFoe(n, raw * 0.7, { proc: true, col: '#d8f0ff' }); done.push(n); from = n; } Snd.play('zap', 0.1); }
  if (uq('barbs') && P.deepN % 4 === 0 && P.st.thorns) hitFoe(e, P.st.thorns, { proc: true, col: '#d9a07a' });
}
function deepHurt(d, src, dot) {
  const f = d / P.st.maxHp; gainSk('warding', f * 75 * (1 + run.floor * 0.12 + run.tier * 0.3)); if (dot) return;
  if (P.st.thorns && src && !src.dead && src.hp) hitFoe(src, P.st.thorns, { proc: true, col: '#d9a07a' });
  if (ks('eye') && P.st.thorns) { ringFx(P.x, P.y, 170, '#d9a07a'); blast(P.x, P.y, 170, P.st.thorns * 3, { proc: true, kb: 200, col: '#d9a07a' }); }
}
function deepKill(e) {
  if (P.st.leech) heal(P.st.leech, true); if (ks('under')) { heal(P.st.maxHp * 0.02, true); gainRes(0.04); }
  if (srcAb >= 0 && gem('reap')) P.cd[srcAb] = Math.max(0, P.cd[srcAb] - gem('reap'));
  if (e.minion) return; const F = e.boss ? null : FOES[e.type], k = (1 + (run.floor - 1) * 0.3) * (1 + run.tier * 0.4) * (1 + (run.tor || 0) * TOR.xp);
  if (!atl('learn')) gainXp((e.boss ? 90 : F.cost * 3 * (e.elite ? 4 : 1)) * k);
  if (e.boss) { if (atl('flood') || away()) return; const more = 1 + atl('keep'); dropMat(e.x, e.y, 4 * more * foeMats()); findGem(e.x, e.y, 1.5 * more); if (chance(0.3 + run.tier * 0.08)) for (let n = share(more * foeMats() * (1 + atl('mat'))); n > 0; n--) orbs.push({ kind: 'mat', id: 'sigil', x: e.x, y: e.y, vx: 60, vy: 60, t: 120, v: 1 }); return; }
  if (e.bare) return; taskKill(e); if (e.elite) { questEvent('elite'); dropMat(e.x, e.y, (1 + (chance(0.5) ? 1 : 0)) * foeMats()); findGem(e.x, e.y, 0.4); } else { if (chance(0.03 + F.cost * 0.006)) dropMat(e.x, e.y, foeMats()); findGem(e.x, e.y, 0.012); }
}

/* ---------- Gathering: ore veins and herbs, a few in every place ---------- */
function placeNodes(st) {
  const rooms = L.rooms.filter(r => !calm(r) && r.type !== 'boss'), n = 4, luck = atl('node') && fated(3) < atl('node') ? fated(4) < 0.5 ? 'ore' : 'herb' : '';
  for (const kind of ['ore', 'herb']) { const lv = skill(kind === 'ore' ? 'mining' : 'herbalism'), usable = TIER_REQ.filter(q => q <= lv).length - 1, deep = Math.min(4, Math.floor((run.floor + 1) / 2) + Math.floor(run.tier / 3));
    const own = atl(kind === 'ore' ? 'quarry' : 'seed'), all = n + own + (luck === kind ? 1 : 0) + (kind === 'ore' && poured('iron') ? 6 : 0); let tries = 0;
    for (let i = 0; i < all; i++) { const pid = 'node_' + kind + i; if (st && st.used.includes(pid)) continue; const r = !i && run.mode === 'story' && !run.area ? L.rooms[1] : pick(rooms); if (!r) return; const p = roomPoint(r, 90); if (L.props.some(q => dist(q, p) < 60) || L.traps.some(q => dist(q, p) < 60) || hypot(p.x - r.px, p.y - r.py) < 60) { if (i >= n && ++tries < 60) i--; continue; } const t = clamp(chance(0.2) ? deep : Math.min(deep, usable), 0, 4) - (chance(0.25) ? 1 : 0), k = own && kind === 'ore' && i === n ? Math.max(0, usable) : Math.max(0, t), twice = own && kind === 'herb' && fated(10 + i) < 0.15 ? 1 : 0, D = (kind === 'ore' ? ORES : HERBS)[k];
      L.props.push({ kind: kind + (k + 1), node: kind, t: k, x: p.x, y: p.y, r: kind === 'ore' ? 17 : 11, hp: 1e9, room: r, seed: Math.random(), pid, twice, use: (kind === 'ore' ? 'Mine ' : 'Pick ') + D.n + (twice ? ', a thick patch' : '') + (lv < TIER_REQ[k] ? `: needs ${kind === 'ore' ? 'Mining' : 'Herbalism'} ${TIER_REQ[k]}` : '') }); } }
}
const nodeSkill = p => p.node === 'ore' ? 'mining' : 'herbalism';
function startWork(p) {
  if (skill(nodeSkill(p)) < TIER_REQ[p.t]) { Snd.play('deny', 0.3); return; }
  P.work = { p, t: 0, m: (p.node === 'ore' ? 1.5 : 0.9) * (1 - skill(nodeSkill(p)) * 0.005), k: 0 };
}
function tickWork(dt) {
  const w = P.work, m = Input.move(); if (!w) return; if (m.x || m.y || P.dash || P.castT > 0 || (P.hitInv > 0 && !syl('ed'))) { P.work = null; return; } const ore = w.p.node === 'ore', D = (ore ? ORES : HERBS)[w.p.t];
  w.t += dt; if ((w.k -= dt) <= 0) { w.k = 0.36; Snd.play(ore ? 'clank' : 'toss', 0.1); burst(w.p.x, w.p.y - 8, D.col, 7, 150, 3, 0.4, 300); }
  if (w.t < w.m) return; const s = nodeSkill(w.p), n = (1 + (chance(skillVal(s) / 100) ? 1 : 0)) * (uq('wealth') ? 2 : 1) * (w.p.twice ? 2 : 1); P.work = null; mark(w.p); w.p.use = null; questEvent(ore ? 'ore' : 'herb'); L.props.splice(L.props.indexOf(w.p), 1);
  addMat((ore ? 'ore' : 'herb') + w.p.t, n * 2); num(w.p.x, w.p.y, `+${n * 2} ${D.n}`, D.col, 16); if (!ore) firstHerb(); gainSk(s, 45 * Math.pow(1.85, w.p.t)); Snd.play('clear', 0.1); burst(w.p.x, w.p.y, D.col, 24, 240, 4, 0.6, 300);
  if (ore && chance(0.3 + skill('mining') * 0.003)) { const k = pick(Object.keys(JEWELS)), q = clamp(w.p.t - (chance(0.5) ? 1 : 0), 0, 4); addJewel(k, q); num(w.p.x, w.p.y - 20, `${JEWEL_Q[q]} ${JEWELS[k].n}`, JEWELS[k].col, 16); }
}

/* ---------- Stats folded into computeStats ---------- */
/** Add gear, tree and tonic values into the shared stat bag. */
function deepBag(s) {
  P.ks = {}; const h = hero(P.cls); P.nm = Object.assign({}, carved(P.cls)); if (ul('own')) P.nm.g = null; for (const id of h.tree) { const n = TREE[id]; if (!n || (ul('page') && farOut(n))) continue; if (n.ks && !ul('own')) P.ks[n.ks] = 1; for (const k in n.st) s[k] += n.st[k]; }
  for (const j of Object.values(h.inset || {})) if (j.c === 'frac') for (const [k, v] of fracLines(j)) s[k] += v;
  if (P.tonic && !ul('cup')) s[TONICS[P.tonic].s[0]] += tonicVal(P.tonic); s.armor += skillVal('warding'); s.crit += skillVal('precision'); s.move += skillVal('agility'); s.luck += skillVal('delving');
  if (ks('bastion')) s.armor += 8; if (ks('eye')) s.aspd -= 15;
  if (epiOn('queen') && !P.nm.l && !Object.keys(P.nm.x || {}).some(k => NAMES[k].el)) s.luck += epiNum('queen', 'luck');
  P.kit = kitOf(P.cls); P.rank = P.kit.map((id, i) => id ? rankOf(id, h) + bindRank(h, i, id) + sylRank(h, i, id) : 0);
  P.sips = !/chrono|warden|lamp/.test(P.cls) && P.kit.some(id => id && borrowed(id, P.cls) && ABIL[id].cost); P.cb = {}; for (const c of wornCombos(wornIds(h))) P.cb[c.id] = 1; P.tw = twistBag(h); P.mir = (wornCut(h) || {}).s || null; P.oath = oathBag(h);
  P.keeps = P.cls === 'bell' || P.kit.some(id => id && ABIL[id].cls === 'bell'); P.ct = (wornTwist(h) || {}).k || null; if (P.ct === 'bell') P.keeps = true;
  P.gemx = h.gems.map(a => { const o = {}; for (const q of a) if (q) o[q[0]] = q[1] + (uq('gemmed') ? 1 : 0); return o; }); if (ul('hand')) P.gemx[2] = P.gemx[3] = P.gemx[1];
}
function deepStats(st, s) {
  let d = (1 + skillVal('onslaught') / 100) * (1 + s.dmgM / 100) * (1 + 0.02 * Math.min(14, hero(P.cls).lvl - 1)); if (uq('sage')) d *= 1 + totalLevel() / 2000;
  if (ks('colossus')) d *= 1.45; if (ks('blood')) d *= 1.35; if (ks('bastion')) d *= 0.85; if (ks('sprawl')) d *= 0.88; if (ks('thin')) d *= 1.4; if (ks('purse')) d *= 0.9; st.dmg *= d;
  if (ks('colossus')) st.aspd *= 0.75; if (ks('sprawl')) st.area *= 1.35; if (ks('breath')) st.cdr *= 0.75; if (ks('stone')) { st.aspd *= 0.9; st.move *= 0.95; } if (ks('tread')) st.move *= 0.85; if (ks('tide')) st.regen *= 3;
  st.maxHp = Math.round(st.maxHp * (1 + s.hpP / 100) * (1 + skillVal('vitality') / 100) * (ks('conduit') ? 0.85 : 1) * (ks('thin') ? 0.7 : 1) * (ks('tread') ? 1.3 : 1));
  if (ul('second')) st.maxHp = Math.max(1, Math.round(st.maxHp * (1 - GRAVE.cost * graves())));
  st.armor = clamp(s.armor / 100, 0, ks('bastion') ? 0.75 : 0.6);
  st.dot = s.dot / 100; st.thorns = s.thorns; st.leech = ks('tide') ? 0 : s.leech; st.own = s.own / 100; st.bor = s.bor / 100; st.boss = s.boss / 100 + skillVal('slayer') / 100; st.shard = s.shard / 100 + (ks('purse') ? 0.6 : 0); if (ks('purse')) st.luck += 0.4; st.xp = s.xp / 100;
}
/** Area multiplier for the ability being cast. */
const AR = () => P.st.area * (srcAb >= 0 ? (1 + gem('wide') / 100) * (gem('focus') ? 0.75 : 1) : 1);
/** Projectile angles: Splintered Fate and Fork each add a pair. */
function fan(w) { const n = (bn('split') ? 1 : 0) + (gem('fork') ? 1 : 0); const o = [0]; for (let i = 1; i <= n; i++) o.push(-w * i, w * i); return o; }
