/* =====================================================================
   9o. SKILL TWISTS UI: picking them on a skill's page, and Rare Twists among the gems
   ===================================================================== */
/** The twists of one skill, for its page under Abilities. */
function twistNote(id) {
  const T = TWISTS[id]; if (!T) return ''; const h = hero(), r = rankOf(id, h), home = !run || inHub(); if (!r && !ownsRare(id)) return `<p class="dim">Can be twisted at ranks ${TWIST_AT.join(' and ')}.</p>`;
  const part = TWIST_AT.map((at, row) => {
    const on = twistPicked(id, row, h), open = r >= at;
    const opt = n => { const q = T[n], can = canTwist(id, row, n, h); return `<button class="twist ${on === n ? 'on' : ''} ${n === 4 ? 'rare' : ''}" data-act="twist:${row}${n}_${id}" aria-pressed="${on === n}" ${can || on === n ? '' : 'disabled'}><b>${q[1]}${n === 4 ? '<em>Rare</em>' : ''}</b><span>${q[2]}</span></button>`; };
    return cap(`Twist at rank ${at}`, open && on === null ? '<b class="pts">Pick one</b>' : '') + `<div class="twists">${twistRow(id, row).map(opt).join('')}</div>`;
  }).join(''), w = wornCut(h), j = w && w.s === id ? T[w.k] : null;
  return part + (j ? cap('From your Mirror-Cut Jewel') + `<p><b>${j[1]}</b>. ${j[2]}</p>` : '') + (r >= TWIST_AT[0] && !home && twistsOf(id, h).some(n => n !== null && n !== undefined) ? '<p class="dim">You can change a twist for free in the Sanctuary.</p>' : '');
}
Object.assign(ACT, { twist(v) { const row = +v[0], n = +v[1], id = v.slice(3); if (setTwist(id, row, n)) changed('scratch'); else if (twistPicked(id, row) !== n) Snd.play('deny'); } });
{ const gems = PILES.gems; PILES.gems = () => [...Object.keys(TWISTS).filter(ownsRare).map(id => ({ n: TWISTS[id][4][1], t: `Rare Twist for ${ABIL[id].n}. ${TWISTS[id][4][2]}`, art: 'twist.' + id, col: '#ffb3e6', c: 1, one: 1 })), ...gems()]; }
