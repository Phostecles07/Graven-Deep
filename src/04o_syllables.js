/* =====================================================================
   4o. FORGOTTEN SYLLABLES AND TRUE WORDS: finding, setting, spelling, forging, and what they do
   On an item: syl, the Syllables in its sockets in the order they were set. word, a key of WORDS, once it has woken.
   On the hero: P.syl, { key: how many are worn }, and P.word, set in computeStats.
   ===================================================================== */
const syl = k => !!P && !!P.syl && P.syl[k] > 0, word = k => !!P && P.word === k;
/** Worn by a hero, for things worked out before or without the hero's stats. */
const wordOn = (h, k) => SLOTS.some(s => h.gear[s] && h.gear[s].word === k), sylOn = (h, k) => SLOTS.some(s => h.gear[s] && (h.gear[s].syl || []).includes(k));
const sylMat = k => mat('syl_' + k);

/* ---------- Finding them, in maps and the Pit ---------- */
function pickSyl(t = run.map.t) {
  const q = clamp((t - 1) / 15, 0, 1), w = [1, 2, 3, 4].map(i => lerp(...SYL_ODDS[i], q)); let r = rand(w.reduce((a, b) => a + b)), T1 = 1; for (let i = 0; i < 4; i++) if ((r -= w[i]) <= 0) { T1 = i + 1; break; }
  return 'syl_' + pick(SYL_KEYS.filter(k => SYLS[k].t === T1));
}
function dropSyl(x, y, id = pickSyl()) {
  if (staked(id)) return dropChase(x, y, id); const a = rand(TAU); orbs.push({ kind: 'mat', id, x, y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, t: 120, v: 1 }); Snd.play('c_' + id); ringFx(x, y, 70, MATS[id].col, 0.6, 5);
}
/** Beside every roll for a chase currency. */
function sylRoll(x, y, p) { if (chaseHit(p * SYL_RATE)) dropSyl(x, y); }

/* ---------- In an item ---------- */
/** Sockets with nothing in them. */
const holes = it => (it.sock || 0) - (it.jew || []).length - (it.syl || []).length;
/** Never held by anything: Common, and nothing cut into it. */
const cleanBase = it => it.rar === 0 && !it.ult && !it.epi && !it.over && !it.blk && !locked(it);
/** The Word that these Syllables, as all there is in the item's sockets, would spell in it. */
const wordOf = (it, l = it.syl || []) => l.length && l.length === (it.sock || 0) && !(it.jew || []).length && cleanBase(it) ? Object.keys(WORDS).find(k => WORDS[k].of.join() === l.join() && WORDS[k].on.includes(it.slot) && baseFits(it, k)) || null : null;
/** Words this item could still become, when one more is set. */
const wordsLeft = (it, l) => cleanBase(it) && !(it.jew || []).length ? Object.keys(WORDS).filter(k => WORDS[k].of.length === it.sock && WORDS[k].on.includes(it.slot) && baseFits(it, k) && l.every((s, i) => WORDS[k].of[i] === s)) : [];
/** One True Word at a time, wherever it is. */
const wordClash = (it, k = it.word) => !!k && SLOTS.some(s => { const o = hero().gear[s]; return o && o !== it && s !== it.slot && o.word; });
/** Why this one cannot go in there. Empty when it can. */
function sylBar(it, k) {
  if (!it) return 'Pick an item.'; if (locked(it)) return lockWord(it); if (holes(it) < 1) return it.sock ? 'Its sockets are full.' : 'It has no sockets. A Mason\'s Drill bores them.'; if (sylMat(k) < 1) return 'You have none.';
  const w = wordOf(it, [...(it.syl || []), k]); return w && hero().gear[it.slot] === it && wordClash(it, w) ? 'It would wake a True Word, and you already wear one.' : '';
}
/** Set one. Returns what to say. */
function setSyl(it, k) {
  if (sylBar(it, k)) return false; addMat('syl_' + k, -1); const w = wordOf(it, [...(it.syl || []), k]); (it.syl || (it.syl = [])).push(k); gainSk('smithing', 40 * Math.pow(2, SYLS[k].t));
  if (w) { it.word = w; it.name = `${WORDS[w].n}, ${it.name.replace(/ of .*/, '')}`; delete it.slate; } recalc(it); return w ? `${WORDS[w].n}. It has not been said out loud in years` : 'Set, and it holds';
}
/** What a Word's stats are worth on an item: a perfect Epic affix of the same power. */
const wordVal = (k, pl) => Math.round((STATS[k][2] * 1.2 + STATS[k][3] * pl * 1.15) * RARITY[2].mul);
/** Stats from Syllables and their Word, as [stat, value]. */
const sylStats = it => [...(it.syl || []).filter(k => SYLS[k].st).map(k => SYLS[k].st), ...(it.word ? WORDS[it.word].st.map(k => [k, wordVal(k, it.pl || 0)]) : [])];
/** For the score that better and worse are judged by. */
const sylScore = it => (it.syl || []).filter(k => SYLS[k].up).length * 38 + (it.word ? 38 * (WORDS[it.word].of.length + 1) : 0);

/* ---------- Three into one, at the Chisel Bench ---------- */
function forgeBar(k) {
  const S = SYLS[k], F = SYL_FORGE[S.t]; if (!S.to) return 'Nothing is higher than this.'; if (sylMat(k) < 3) return `Needs three of it. You have ${sylMat(k)}.`;
  return mat('ore' + F.ore) < F.n ? `Needs ${F.n} ${ORES[F.ore].n}. You have ${mat('ore' + F.ore)}.` : mat('dust') < F.dust ? `Needs ${F.dust} Bone Dust. You have ${mat('dust')}.` : '';
}
function forgeSyl(k) {
  if (forgeBar(k)) return false; const S = SYLS[k], F = SYL_FORGE[S.t], u = [['ore' + F.ore, F.n], ['dust', F.dust]]; addMat('syl_' + k, -3); for (const [m, n] of u) addMat(m, -n); spareMats(u); addMat('syl_' + S.to); gainSk('smithing', 80 * Math.pow(2, S.t)); return S.to;
}

/* ---------- What Syllables do ---------- */
const sylRank = (h, i, id) => id && i !== 4 && sylOn(h, 'va') ? 1 : 0;
const readySkills = () => { if (ul('clapper')) return; for (let i = 1; i < P.cd.length; i++) if (isWorn(i)) P.cd[i] = 0; };
const sylTwin = i => isWorn(i) && syl('row') ? SYL.twin : 0;
const sylBlow = (d, dot) => !dot && syl('os') ? Math.min(d, P.st.maxHp * SYL.blow) : d;
ON.dodge.push(() => { if (syl('mar')) P.drinkT = gameT + SYL.leechFor; });

/* ---------- What Words do ---------- */
/** On top of everything else, for a hit from the slot in srcAb. */
const wordMult = () => (word('marrow') && isWorn(srcAb) ? WORD.bone : 1) * (word('edrin') && srcAb === 0 ? WORD.basic : 1) * (word('isham') && P.drunkT > gameT ? WORD.drunk : 1);
/** Any hit that is not a side effect of another. */
function wordHit(e, d, crit) {
  if (P.drinkT > gameT && syl('mar')) heal(Math.min(d * SYL.leech, P.st.maxHp * 0.05), true);
  if (word('merrow') && !e.dead) e.chill = Math.max(e.chill || 0, 2);
  if (word('edrin') && crit && srcAb === 0 && !ul('clapper') && offCd('edrin', 0.15)) for (let i = 1; i < P.cd.length; i++) if (isWorn(i) && P.cd[i] > 0) P.cd[i] = Math.max(0, P.cd[i] - WORD.cut);
}
function wordKill(e) {
  if (e.elite && syl('er')) { readySkills(); num(P.x, P.y - 24, 'ready', SYL_COL[3], 15); }
  if (word('merrow') && !e.boss && (e.chill > 0 || e.freeze > 0)) { const x = e.x, y = e.y, keep = srcAb; srcAb = -1; after(0.1, () => { Snd.play('shatter', 0.1); pop(x, y, 105 * P.st.area, WORD.burst, '#d3f0fa', { fn: q => { q.chill = Math.max(q.chill || 0, 2); } }); }); srcAb = keep; }
}
/** After a blow has landed and not killed. */
function wordHurt(dot) {
  if (dot || !word('vale') || P.hp <= 0 || P.hp >= P.st.maxHp * WORD.low || P.valeT > gameT) return; P.valeT = gameT + WORD.rest; heal(P.st.maxHp * WORD.heal); Snd.play('stasis'); Snd.play('gong', 0.2); flash(P.x, P.y, 520, WORD_COL, 0.5); ringFx(P.x, P.y, 420, WORD_COL, 0.7, 9);
  num(P.x, P.y - 24, 'Vale', WORD_COL, 20); for (const e of near(P.x, P.y, 420)) stunFoe(e, WORD.hold);
}
/** Healing that found no room. */
function wordOver(v) { if (word('hale') && v > 0) { const top = P.st.maxHp * WORD.ward; if (!(P.nward >= top)) P.nward = Math.min(top, (P.nward || 0) + v * WORD.over); } }
function wordDrink() { if (!word('isham')) return; P.drunkT = gameT + WORD.drunkFor; readySkills(); ringFx(P.x, P.y, 90, WORD_COL, 0.5, 6); }
const wordFlasks = () => word('isham') ? WORD.sips : 0;

/** Varrow: P.spareT is how long until both charges are back. The first dash leaves one; the second waits for whichever is nearer. */
function spareDash() { if (!word('varrow')) return; const c = P.cdm[4]; if (P.spareT > 0) { P.cd[4] = Math.max(0.2, P.spareT); P.spareT += c; } else { P.spareT = c; P.cd[4] = 0.2; } }
const dashesLeft = () => P.cd[4] > 0.2 ? 0 : P.spareT > 0 ? 1 : 2;
/** Any dash with it: through walls, with a thread from where it began. */
function varrowDash() {
  if (!word('varrow')) return; const D = P.dash, from = { x: P.castAt.x, y: P.castAt.y }, lay = () => { const d = dist(from, P); if (d > 30) zones.push({ type: 'thread', ab: 4, x: (from.x + P.x) / 2, y: (from.y + P.y) / 2, x1: from.x, y1: from.y, x2: P.x, y2: P.y, r: d / 2, t: WORD.threadFor, m: WORD.threadFor, age: 0, tick: 0, seed: rand(99) }); };
  if (!D) return after(0.05, lay); D.phase = 1; const end = D.end; D.end = () => { if (end) end(); lay(); };
}
function tickWords(dt) {
  if (P.spareT > 0) P.spareT -= dt; if (syl('ed')) { P.slow = 0; if (P.daze > 0 && !ul('vein')) P.daze = 0; }
}
