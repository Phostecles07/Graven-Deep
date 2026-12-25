/* =====================================================================
   9zg. SYLLABLES AND TRUE WORDS UI: their shelf, their page in Craft, their rows at the Forge, their words on an item
   ===================================================================== */
const sylArt = (k, c = '') => artHtml('mat.syl_' + k, c), sylText = k => SYLS[k].up ? SYLS[k].up : MATS['syl_' + k].t.slice(0, -1);
PILES.syl = () => [...SYL_KEYS.map(k => { const M = MATS['syl_' + k]; return { n: `${M.n}, tier ${SYL_TIER[SYLS[k].t]}`, t: M.t, art: 'mat.syl_' + k, col: M.col, c: sylMat(k) }; }), ...heldRows(k => !!MATS[k] && !!MATS[k].syl)];
NONE_YET.syl = 'Nothing yet. They turn up in maps and in the Bottomless Pit, and deeper ones hold rarer letters.';
{ const page0 = ACT.page; ACT.page = k => { if (k !== 'syl') return page0(k); Deep.pocket = Deep.shelf = 'syl'; Deep.leaf = 0; page0(atStash() ? 'stash' : 'bag'); }; }

/* ---------- On an item ---------- */
const wordStats = (w, pl) => WORDS[w].st.map(k => `+${wordVal(k, pl)}${STATS[k][5] ? '%' : ''} ${STATS[k][0]}`).join(', ');
const sylHtml = it => (it.word ? `<p class="trueword"><b>${spelt(WORDS[it.word].of)}</b> ${WORDS[it.word].up}.</p>${WORDS[it.word].dn ? `<p class="dn1">${WORDS[it.word].dn}.</p>` : ''}` : '') + [...new Set((it.syl || []).filter(k => SYLS[k].up))].map(k => `<p class="uq">${sylArt(k, 'sm')}<span>${SYLS[k].up}</span></p>`).join('');
/** What setting this one leads to, before it is set. */
function sylHint(it, k) {
  const l = [...(it.syl || []), k], w = wordOf(it, l); if (w) return `<i class="up1">Wakes ${WORDS[w].n}</i>`; const n = wordsLeft(it, l); return n.length ? `<i class="up1">On the way to ${n.map(q => WORDS[q].n).join(' or ')}</i>` : '';
}
/** Asks once more before a rare one goes where it spells nothing. */
function askSyl(k, q) { const id = 'syl' + k + q.key; if (SYLS[k].t < 3 || Deep.sure === id || sylHint(q.it, k)) { Deep.sure = null; return false; } Deep.sure = id; Deep.msg = `Sure? Pick again to set ${SYLS[k].say}. It never comes out, and it spells nothing in there`; redraw(); return true; }
const sylRows = it => SYL_KEYS.filter(k => sylMat(k) > 0).map(k => { const bar = sylBar(it, k), h = sylHint(it, k); return craftRow('mat.syl_' + k, 'setsyl:' + k, SYL_COL[SYLS[k].t], MATS['syl_' + k].n, `${sylText(k)}.${bar ? ` <i class="dn1">${bar}</i>` : h ? ' ' + h : ''}`, sylMat(k), !bar); }).join('');
const sylUse = k => ({ n: MATS['syl_' + k].n, t: `${sylText(k)}. Goes in an empty socket and never comes out.`, left: () => sylMat(k), snd: 'c_syl_' + k, gear: it => !sylBar(it, k), run: it => setSyl(it, k), ask: q => askSyl(k, q) });

/* ---------- The page: every Syllable, every Word, and three into one ---------- */
TABS.find(t => t[0] === 'craft')[3].push(['words', 'Syllables']); DEEP.push('words'); Deep.rune = null;
/** Is there anything here that could become this Word, and what is short. */
function wordNeeds(w) {
  const W = WORDS[w], all = forgeItems().filter(f => f.it && W.on.includes(f.it.slot) && !wrongClass(f.it) && cleanBase(f.it) && f.it.sock === W.of.length && !(f.it.jew || []).length && wordsLeft(f.it, f.it.syl || []).includes(w)); return all.length ? `You have ${all.length} ${all.length === 1 ? 'item' : 'items'} ready for it.` : 'You have nothing ready for it. A Mason\'s Drill bores sockets.';
}
function wordPane(w) {
  const W = WORDS[w], n = W.of.length; return `<h3 style="color:${WORD_COL}">${W.n}</h3><div class="spell">${W.of.map(k => `<button data-act="rune:${k}" class="${sylMat(k) ? '' : 'low'}" style="--c:${SYL_COL[SYLS[k].t]}">${sylArt(k)}<b>${SYLS[k].say}</b><small>${sylMat(k) ? 'You have ' + sylMat(k) : 'None'}</small></button>`).join('')}</div>
    <p class="up1">${W.up}.</p>${W.dn ? `<p class="dn1">${W.dn}.</p>` : ''}<p>${W.st.map(k => STATS[k][0]).join(', ')}, more on a stronger item. The Syllables keep their own powers.</p>
    <p class="dim">Set them in this order in a Common ${wordPlace(W)} with exactly ${n} sockets, no jewels and nothing carved in it. ${wordNeeds(w)}${W.base ? ' Gear from before bases had names can take it in any.' : ''}</p><p class="dim">Once it wakes, nothing can change the item. You can wear one True Word at a time, beside an Ultra Unique if you have one.</p>`;
}
function runePane(k) {
  const S = SYLS[k], bar = forgeBar(k), F = SYL_FORGE[S.t], w = Object.keys(WORDS).filter(q => WORDS[q].of.includes(k)), from = SYL_KEYS.find(q => SYLS[q].to === k);
  return `<div class="ihead">${sylArt(k)}<div><h3>Syllable ${S.say}</h3><p class="dim">Tier ${SYL_TIER[S.t]}, you have ${sylMat(k)}</p></div></div><p class="up1">${sylText(k)}.</p>${S.up ? '<p class="dim">Two of them do no more than one.</p>' : ''}
    ${sylMat(k) ? `<div class="acts2"><button class="go" data-act="placesyl:${k}">Set it in an item</button></div>` : ''}${cap('Chisel Bench')}
    ${S.to ? `<p class="dim has">${sylArt(S.to, 'sm')}<span>Three of these, ${F.n} ${ORES[F.ore].n} and ${F.dust} Bone Dust make one ${SYLS[S.to].say}.</span></p><div class="acts2"><button class="alt" data-act="forgesyl:${k}" ${bar ? 'disabled' : ''}>Forge ${SYLS[S.to].say}</button></div>${bar ? `<p class="dn1">${bar}</p>` : ''}` : '<p class="dim">Nothing is higher than this.</p>'}${from ? `<p class="dim">Made from three ${SYLS[from].say}.</p>` : ''}
    ${cap('Spells')}<div class="affs">${w.map(q => `<button data-act="rune:w_${q}">${WORDS[q].n}</button>`).join('')}</div>`;
}
SCREENS.words = () => {
  const on = Deep.rune || (Deep.rune = SYL_KEYS.find(k => sylMat(k)) || 'w_varrow'), w = on.startsWith('w_') ? on.slice(2) : null, full = q => WORDS[q].of.every(k => sylMat(k) >= WORDS[q].of.filter(s => s === k).length);
  const runes = [4, 3, 2, 1].map(t => cap(`Tier ${SYL_TIER[t]}${t > 2 ? ', not safe until banked' : ''}`) + `<div class="runes">${SYL_KEYS.filter(k => SYLS[k].t === t).map(k => row('rune:' + k, on === k, SYL_COL[t], SYLS[k].say, sylMat(k) ? '×' + sylMat(k) : '', sylArt(k), sylMat(k) ? '' : 'low')).join('')}</div>`).join('');
  return page(split(cap('True Words') + Object.keys(WORDS).map(q => row('rune:w_' + q, w === q, WORD_COL, WORDS[q].n, full(q) ? '<b class="pts">All found</b>' : spelt(WORDS[q].of), '', full(q) ? '' : 'low')).join('') + runes, `${Deep.msg ? `<p class="up1 msg">${esc(Deep.msg)}</p>` : ''}${w ? wordPane(w) : runePane(on)}`, on, w ? WORD_COL : SYL_COL[SYLS[on].t]));
};
Object.assign(ACT, {
  rune(k) { Deep.rune = k; Deep.msg = ''; redraw(); },
  forgesyl(k) { if (!atStash() || !handsFree()) return no(); const r = atWork(() => forgeSyl(k)); if (!r) return no(); Deep.msg = `${SYLS[k].say} went in three times. ${SYLS[r].say} came out`; changed('c_syl_' + r); },
  placesyl(k) { ACT.page('syl'); ACT.use('mat.syl_' + k); },
  setsyl(k) { const q = selItem(); if (!q || !atStash() || !handsFree() || sylBar(q.it, k)) return no(); if (askSyl(k, q)) return; const r = atWork(() => setSyl(q.it, k)); if (!r) return no(); Deep.msg = r; if (holes(q.it) < 1) Deep.mode = 'item'; changed(q.it.word ? 'word' : 'c_syl_' + k); }
});
