/* =====================================================================
   7c. QUESTS AND LESSONS: counting, paying out, and deciding when to speak
   ===================================================================== */
/** Quest progress of a hero: q counts events, qd marks what has been paid. */
const questBook = (h = hero()) => { if (!h.q) h.q = {}; if (!h.qd) h.qd = {}; return h; };
const questCount = (id, h = questBook()) => { const Q = QUESTS[id]; return Math.min(Q.need, Q.now ? Q.now(h, Save.d.cls, camp(h)) : h.q[id] || 0); };
const questReady = (id, h = questBook()) => !h.qd[id] && questCount(id, h) >= QUESTS[id].need;
/** Quests this hero has been asked for and not been paid for: finished ones first. */
const questsOpen = (h = questBook()) => Object.keys(QUESTS).filter(id => !h.qd[id] && (!QUESTS[id].when || QUESTS[id].when(h, camp(h)))).sort((a, b) => questReady(b, h) - questReady(a, h));
const questsToClaim = () => questsOpen().filter(id => questReady(id)).length;
/** Something happened that a quest may be counting. */
function questEvent(ev) {
  const h = questBook(); for (const id of questsOpen(h)) { const Q = QUESTS[id]; if (Q.on === ev && (h.q[id] || 0) < Q.need) h.q[id] = (h.q[id] || 0) + 1; } questWatch();
}
/** Announce quests that have just been finished, once each. */
function questWatch() {
  const h = questBook(), told = h.qt || (h.qt = {}); for (const id of questsOpen(h)) if (!told[id] && questReady(id, h)) { told[id] = 1; toast(`Quest done: ${QUESTS[id].n}`, '#ffd66b', 3.2); Snd.play('mythic'); teach('quest'); }
}
function claimQuest(id) {
  const h = questBook(), p = QUESTS[id].pay; if (!questReady(id, h)) return false; h.qd[id] = 1;
  if (p.sh) Save.d.shards += p.sh; if (p.pp) h.pp = (h.pp || 0) + p.pp; if (p.gem) addGem(...p.gem); for (const k in p.mat || {}) addMat(k, p.mat[k]); return true;
}
const payText = p => [p.pp && `${p.pp} passive ${p.pp > 1 ? 'points' : 'point'}`, p.gem && `${GEMS[p.gem[0]].n} ${RANKS[p.gem[1] - 1]}`, ...Object.keys(p.mat || {}).map(k => `${p.mat[k]} ${MATS[k].n}`), p.sh && `${p.sh} Soul Shards`].filter(Boolean);
/** What the story wants next, in one line. */
function storyGoal(c = camp()) {
  if (c.a >= AREAS.length) return c.done && Save.d.mapsOpen ? 'Run maps from the Sanctuary' : 'The story is told'; if (!c.began) return 'Speak to Hessel on the Rim';
  if (!run || run.mode !== 'story') return `Go back to ${AREAS[c.a].n}`; const k = BOSSES[AREAS[c.a].boss].n.replace(/,.*/, ''); return L.boss && L.boss.state === 'clear' ? c.a === AREAS.length - 1 ? 'Stand before the last stone' : 'Go down' : L.ally || (c.a === 6 && c.f.truth) ? 'Hold the yard with Edrin' : `Find ${k.replace(/^The /, 'the ')}`;
}
/** The quest shown on screen: the one the player follows, or the story. */
function followed() {
  const h = questBook(), id = h.follow; if (id && QUESTS[id] && !h.qd[id]) { const Q = QUESTS[id], n = questCount(id, h); return [Q.n, n >= Q.need ? 'Done. Collect it in Quests' : Q.need > 1 ? `${Q.goal}, ${n} of ${Q.need}` : Q.goal]; }
  if (inPit()) return [L.name, run.hole ? 'Drop down, or climb out' : 'Slay what lives here']; if (inRift()) return ['An Echoing Rift', RIFT_ASK[run.ask]];
  if (run.mode === 'map') { const ev = eventGoal(); if (ev) return [mapName(run.map), ev]; const M = MAPS[run.map.b]; return [mapName(run.map), openFloor(Save.d.way) ? 'Find the hole in the last hall' : L.boss && L.boss.state === 'clear' ? 'Return to the Sanctuary' : `Find ${BOSSES[M.boss].n.replace(/,.*/, '').replace(/^The /, 'the ')}`]; } return ['Story', storyGoal()];
}

/* ---------- Lessons ---------- */
const Tips = { q: [], id: null, page: 0, at: 0, t: 0 };
/** Queue a lesson the first time it matters. */
function teach(id) { const s = Save.d.tut || (Save.d.tut = {}); if (s[id] || s.off || Tips.q.includes(id)) return; Tips.q.push(id); }
/** Look for moments worth a lesson, a few times a second, and show the next one when nothing else is on screen. */
function tickTips(dt) {
  if ((Tips.t -= dt) > 0 || !P || P.dead || run.state !== 'play') return; Tips.t = 0.25; const s = Save.d.tut || (Save.d.tut = {}), h = hero(run.cls); questWatch();
  if (!s.off) {
    if (inHub()) { if (run.intro < 1) teach('hub'); if (Save.d.mapsOpen && handWeight(carved())) teach('weight'); if (mat('chisel')) teach('bench'); if (skill('smithing') >= BIND.lv && Save.d.mapsOpen) teach('bind'); }
    else {
      if (run.intro < 1.4) teach('move'); if (P.hp < P.st.maxHp * 0.5 && P.potions > 0) teach('hurt');
      if (!inFight()) { if (items.some(i => dist(i, P) < 150)) teach('loot'); if (L.props.some(p => p.node && dist(p, P) < 230)) teach('levels'); if (L.props.some(p => p.kind === 'npc_crowther' && !p.sealed && dist(p, P) < 300)) teach('duel'); if (run.mode === 'map' && L.props.some(p => p.kind === 'rest' && !p.sealed && dist(p, P) < 260)) teach('stone'); }
    }
    if (!inFight()) { if (run.kills >= 12) teach('keen'); if (h.lvl >= 2 && skillPoints(h) > 0) teach('skill'); if (h.lvl >= 3 && pointsLeft(h) > 0) teach('passive'); if (h.lvl >= BORROW_AT) teach('borrow'); if (h.lvl > BORROW_AT) teach('combo'); if (twistsWaiting(h).length) teach('twist'); if (oathWaiting(h)) teach('oath'); }
  }
  // Being hurt or seen for the first time is worth stopping for; the rest waits for a quiet moment
  const i = Tips.q.findIndex(id => /^(fight|hurt|move|poise)$/.test(id) || !inFight()); if (i < 0 || UI.open || P.dash || P.zip) return; const [id] = Tips.q.splice(i, 1); if (s[id] || s.off) return; openLesson(id);
}
function openLesson(id, page = 0) { Tips.id = id; Tips.page = page; Tips.at = performance.now(); Snd.play('drop'); UI.show('tip'); }
