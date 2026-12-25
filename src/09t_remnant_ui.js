/* =====================================================================
   9t. ECHOING FRAGMENTS UI: on the Forge's Craft page, and among the gems in the stash
   ===================================================================== */
/** Fragments that could go into this item, at the top of the Craft page. */
const fragRows = it => frags().map((q, i) => { if (q.slot !== it.slot) return ''; const at = fragPlace(q, it), was = it.stats[at]; return craftRow('echo', 'frag:' + i, '#9fe8ff', 'Echoing Fragment', `${fragText(q)}. ${at < 0 ? 'This item already has it as strong.' : was ? `Takes the place of ${STATS[was[0]][0]}, ${affTier(was)}.` : 'Added as a new affix.'}`, '', at >= 0); }).join('');
ACT.frag = i => { const q = selItem(); if (!q || !setFrag(+i, q.it)) return Snd.play('deny'); Deep.msg = 'The fragment has taken'; changed('mythic'); };
{ const gems = PILES.gems; PILES.gems = () => [...frags().map(q => ({ n: `Echoing Fragment, ${q.slot}`, t: `${fragText(q)}. Set it into any ${q.slot} at the Forge.`, art: 'echo', col: '#9fe8ff', c: 1, one: 1 })), ...gems()]; }
