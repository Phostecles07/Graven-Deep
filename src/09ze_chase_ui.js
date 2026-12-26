/* =====================================================================
   9ze. CHASE CURRENCIES UI: their shelf, their rows at the Forge, and what a Slate shows
   ===================================================================== */
/** What is still carried or held by a Remnant, for the bottom of a shelf. want: which ids belong there. */
const heldRows = want => {
  const w = Save.d.way, all = (h, t) => heldList(h).filter(q => want(q[0])).map(([k, c]) => ({ n: matOf(k).n, t, art: orbArt({ kind: 'mat', id: k }), col: matOf(k).col, c, away: 1 }));
  return [...all(w && w.hold, '<b class="dn1">Not safe yet.</b> Bank it at the Namestone, finish the map, or go home.'), ...all(w && w.fell && w.fell.hold, '<b class="dn1">Your Remnant has it.</b> It stands where you fell, in the map you have open.'), ...all(Save.d.past && Save.d.past.hold, `<b class="dn1">Your Remnant has it.</b> It waits in the next map you open at tier ${Save.d.past && Save.d.past.t} or above.`)];
};
PILES.chase = () => [...CHASE_KEYS.map(k => ({ n: MATS[k].n, t: MATS[k].t, art: 'mat.' + k, col: MATS[k].col, c: mat(k) })), ...heldRows(k => !MATS[k] || !MATS[k].syl)];
NONE_YET.chase = 'Nothing yet. Anyone and anything in a map can leave one of these, and deeper maps more often. You will hear it.';
{ const page0 = ACT.page; ACT.page = k => { if (k !== 'chase') return page0(k); Deep.pocket = Deep.shelf = 'chase'; Deep.leaf = 0; page0(atStash() ? 'stash' : 'bag'); }; }
/** A copy made in the Mirror can never be changed again, and there may never be another Mirror. */
function askMirror(q) { if (Deep.sure === 'mirror' + q.key) { Deep.sure = null; return false; } Deep.sure = 'mirror' + q.key; Deep.msg = `Sure? Pick ${q.it.name} again to copy it as it is now. The copy can never be changed`; redraw(); return true; }

/* ---------- At the Forge ---------- */
const chaseRow = (k, it) => craftRow('mat.' + k, 'chase:' + k, MATS[k].col, MATS[k].n, MATS[k].t, mat(k), CHASE_USE[k].can(it)), chaseRows = it => CHASE_KEYS.filter(k => mat(k) > 0).map(k => chaseRow(k, it)).join('');
ACT.chase = k => {
  const q = selItem(), C = CHASE_USE[k]; if (!q || !C || !atStash() || !handsFree() || !C.can(q.it)) return no(); if (CHASE_ASK[k] && CHASE_ASK[k](q)) return;
  const it = q.it, r = atWork(() => C.run(it)); if (!r) return no(); Deep.sel = q.w ? 'g' + q.w : keyOf(it); Deep.msg = r; changed(C.snd ? C.snd(it) : 'c_' + k);
};

/* ---------- What a Slate shows ---------- */
const OVER_SAYS = { hold: 'it holds, whichever name you pick', crack: 'it cracks, and can never be changed again', blank: 'it goes blank and loses its affixes' };
/** Which of the three it has something to say about. */
const slateFor = it => ['seal', sealBar(it) ? '' : 'pull', !it.blk && !it.over ? 'over' : '', 'bind'].filter(Boolean);
const slateShort = it => `Nameless Seal: ${slateSeal(it).msg}.${sealBar(it) ? '' : ` Frayed Seal: ${slatePull(it).msg}.`}${slateFor(it).includes('over') ? ` Over-Carving: ${OVER_SAYS[slateOver(it)]}.` : ''}`;
/** One outcome in full: a picture of the thing that does it, how it ends, and every number that changes. */
function slateLine(k, it) {
  const line = (art, t, more, bad) => `<div class="line slated" style="--c:${bad ? '#ff9a90' : '#a6e8b0'}">${artHtml(art)}<div><b>${t}</b><span>${more}</span></div></div>`;
  if (k === 'over') { const r = slateOver(it); return line('mat.chisel', `Over-Carving: ${OVER_SAYS[r]}`, r === 'hold' ? 'It is certain.' : r === 'blank' && it.gilt ? 'Gold affixes stay.' : 'It is certain, unless you use First Ink.', r !== 'hold'); }
  if (k === 'bind') return line('mat.slate', 'Soul-Binding: the third line', BINDS[bindOffer(it)[2]].t);
  if (k === 'pull') { const S = slatePull(it), I = IMPRINTS[S.it.imp]; return line('mat.fray', S.msg, I ? `${I.t}.${I.dn ? ` ${I.dn}.` : ''}` : deltas(S.it, it).map(x => `<i class="${x[2] ? 'up1' : 'dn1'}">${x[1]} ${x[0]}</i>`).join(', ') || 'Nothing changes, but it is corrupted.', S.it.pull === 'snag'); }
  const S = slateSeal(it), now = powersOf(S.it).filter(u => !powersOf(it).includes(u)).map(u => UNIQUES[u][1]), d = deltas(S.it, it); return line('mat.sigil', `Nameless Seal: ${S.msg}`, [d.map(x => `<i class="${x[2] ? 'up1' : 'dn1'}">${x[1]} ${x[0]}</i>`).join(', '), ...now].filter(Boolean).join('. ') || 'Nothing changes, but it is corrupted.', S.it.boost < 1);
}
const slatePane = it => cap('What the Slate shows') + slateFor(it).map(k => slateLine(k, it)).join('') + '<p class="dim">The first of these you do uses up the Slate. Wet Clay or Bone Dust rerolls the item, and the Slate with it.</p>';
