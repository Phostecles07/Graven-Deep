/* =====================================================================
   4f. TREE JEWELS: sockets and bridges on the passive tree, fracturing, Mirror-Cut Jewels
   A tree jewel is a thing of its own, unlike the plain ones, which are only counted by kind and quality.
     { c: 'frac', q: quality, l: [kind, kind], x: a third kind at half strength, or nothing }
     { c: 'cut', s: the skill, k: which of its twists, a place in TWISTS[s] }
     { c: 'twist', k: the class it was twisted by }, see 04j
   Loose ones are in Save.d.facets, for any hero of the save file. Set ones are in hero().inset, by the id of their socket.
   ===================================================================== */
const BRIDGE_MAX = 2, MIRROR_CUT = 0.15, FRAC = { ore: 5, skill: 40, third: 0.15 };
const facets = () => Save.d.facets || (Save.d.facets = []);
const insets = (h = hero()) => h.inset || (h.inset = {});
/** Kinds a hero can wear only one of. */
const LONE = new Set(['cut', 'twist']);

/* ---------- Bridges ---------- */
const bridgesOf = list => new Set(list.map(id => TREE[id] && TREE[id].br).filter(Boolean));
/** A node on a third bridge can never be taken. */
function spanBarred(id, h = hero()) { const b = TREE[id].br; if (!b) return false; const o = bridgesOf(h.tree); return !o.has(b) && o.size >= BRIDGE_MAX; }

/* ---------- Sockets ---------- */
/** The hero's Mirror-Cut Jewel, if one is set. */
const wornCut = (h = hero()) => Object.values(h.inset || {}).find(j => j.c === 'cut') || null;
/** Set loose jewel i in a socket the hero has taken. What it replaces becomes loose. Not in a fight. */
function setFacet(node, i, h = hero()) {
  const j = facets()[i], on = insets(h); if (!canSwap() || !j || !TREE[node] || TREE[node].kind !== 'sock' || !h.tree.includes(node)) return false; facets().splice(i, 1);
  for (const n in on) if (n === node || (LONE.has(j.c) && on[n].c === j.c)) { facets().push(on[n]); delete on[n]; }
  on[node] = j; return true;
}
function takeFacet(node, h = hero()) { const on = insets(h); if (!canSwap() || !on[node]) return false; facets().push(on[node]); delete on[node]; return true; }
/** Jewels whose socket is no longer taken come loose. */
function freeFacets(h, loose = facets()) { for (const n in h.inset || {}) if (!h.tree.includes(n) || !TREE[n] || TREE[n].kind !== 'sock') { loose.push(h.inset[n]); delete h.inset[n]; } }
/** Saves from before sockets: loose Mirror-Cut Jewels had a list of their own, and a worn one needed no socket. */
function mendFacets() {
  const d = Save.d, l = Array.isArray(d.facets) ? d.facets : [], cut = j => l.push({ c: 'cut', s: j.s, k: j.k }); d.facets = l; if (Array.isArray(d.mirrors)) d.mirrors.forEach(cut); delete d.mirrors;
  for (const c in d.ch) { const h = d.ch[c]; if (!h) continue; if (h.mir) cut(h.mir); delete h.mir; if (Array.isArray(h.tree)) freeFacets(h, l); }
}

/* ---------- Fracturing ---------- */
const jewelVal = (k, q, part = 1) => Math.max(1, Math.round(JEWELS[k].v * (q + 1) * part));
/** What a fractured jewel gives: [stat, value] for each line. */
const fracLines = j => [...j.l.map(k => [JEWELS[k].s, jewelVal(k, j.q)]), ...(j.x ? [[JEWELS[j.x].s, jewelVal(j.x, j.q, 0.5)]] : [])];
const fracReady = () => skill('mining') >= FRAC.skill && skill('delving') >= FRAC.skill;
/** Why two jewels, each [kind, quality], cannot be fractured now. Empty when they can. */
function fracBar(a, b) {
  const own = q => !!q && !!jewels()[q[0]] && jewels()[q[0]][q[1]] > 0; if (!own(a) || !own(b)) return 'Pick two jewels.'; if (a[0] === b[0]) return 'Pick two different kinds.';
  if (!fracReady()) return `Needs Mining ${FRAC.skill} and Delving ${FRAC.skill}.`; const t = Math.min(a[1], b[1]); return mat('ore' + t) < FRAC.ore ? `Needs ${FRAC.ore} ${ORES[t].n}. You have ${mat('ore' + t)}.` : '';
}
/** Break two jewels into one. It keeps the line of each, at the lower quality. */
function breakJewels(a, b) {
  if (fracBar(a, b)) return null; const q = Math.min(a[1], b[1]), j = { c: 'frac', q, l: [a[0], b[0]] }; for (const p of [a, b]) jewels()[p[0]][p[1]]--; addMat('ore' + q, -FRAC.ore); spareMats([['ore' + q, FRAC.ore]]);
  if (chance(FRAC.third)) j.x = pick(Object.keys(JEWELS).filter(k => !j.l.includes(k))); facets().push(j); gainSk('smithing', 60 * (q + 1)); return j;
}

/* ---------- Mirror-Cut Jewels ---------- */
/** The skill used most in this map. Attacks and dashes are left out: a jewel can do nothing for them. */
function favourite() { const c = (onWay() || {}).cast || {}, l = Object.keys(c).filter(id => TWISTS[id]).sort((a, b) => c[b] - c[a]); return l[0] || P.kit.slice(1, 4).find(Boolean) || skillsOf(P.cls)[0]; }
/** Cut a jewel for it, with a twist the hero does not have on it now. A Rare Twist only if the save file has found it. */
function cutMirror(s = favourite()) { const on = twistsOn(s), l = [0, 1, 2, 3].concat(ownsRare(s) ? [4] : []).filter(k => !on.includes(k)), j = { c: 'cut', s, k: pick(l) }; facets().push(j); return j; }

/* ---------- Words ---------- */
const lineTxt = ([s, v]) => `+${v}${STATS[s][5] ? '%' : ''} ${STATS[s][0]}`;
const facetName = j => j.c === 'twist' ? `Class-Twisted Jewel, ${CLASSES[j.k].name}` : j.c === 'cut' ? `Mirror-Cut Jewel, ${ABIL[j.s].n}` : `Fractured ${j.l.map(k => JEWELS[k].n).join(' and ')}`;
const facetText = j => j.c === 'twist' ? `${TWISTED_T[j.k]}.` : j.c === 'cut' ? `${ABIL[j.s].n} deals ${Math.round(MIRROR_CUT * 100)}% more damage and has ${TWISTS[j.s][j.k][1]}: ${TWISTS[j.s][j.k][2]}` : `${JEWEL_Q[j.q]}. ${fracLines(j).map(lineTxt).join(', ')}`;
const facetArt = j => j.c === 'twist' ? 'ct.' + j.k : j.c === 'cut' ? 'mirror' : 'frac.' + j.l.join('.');
const facetCol = j => j.c === 'twist' ? CLASSES[j.k].col : j.c === 'cut' ? '#9fc4e8' : JEWELS[j.l[0]].col;
/** A Mirror-Cut Jewel does nothing unless its skill is worn. */
const facetWorks = (j, h = hero()) => j.c !== 'cut' || wornIds(h).includes(j.s);
