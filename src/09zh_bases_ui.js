/* =====================================================================
   9zh. BASES UI: the rule under an item's stats, and how it is said elsewhere
   ===================================================================== */
const handsOf = it => BASES[it.base].two ? ', both hands' : it.slot === 'weapon' ? ', one hand' : '';
const baseHtml = it => { const B = it.base && BASES[it.base]; if (!B) return ''; const n = FAM_SLOTS.includes(it.slot) && hero().gear[it.slot] === it ? FAM_SLOTS.filter(s => isBase(hero().gear[s], it.base)).length : 0; return `<p class="basis"><b style="color:${B.col}">${it.old ? 'Counts as ' : ''}${B.n}${handsOf(it)}${n > 1 ? `, ${n} pieces worn` : ''}.</b> ${B.t}</p>`; };
/** What a weapon for both hands does to whatever is in the other one. */
const handNote = it => twoHanded(it) && hero().gear.offhand && hero().gear.weapon !== it ? `<p class="dn1">Needs both hands. ${shortName(hero().gear.offhand)} comes off.</p>` : handsFull(it) ? '<p class="dn1">Your weapon needs both hands.</p>' : '';
const slotWord = s => s === 'armor' ? 'armour' : s;
/** Where a True Word can wake: the places and, for some, the base. */
const wordPlace = W => W.base ? `${BASES[W.base].fam ? W.on.map(s => baseWord(W.base, s)).join(' or ') : BASES[W.base].n}` : W.on.map(slotWord).join(' or ');
