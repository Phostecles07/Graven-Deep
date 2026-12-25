/* =====================================================================
   9s. MIRROR-CUT JEWELS UI: one place on the Passives page, and the loose ones among the gems
   ===================================================================== */
/** Shown once there is a jewel to show. */
function mirrorNote() {
  const h = hero(), l = mirrors(), j = h.mir; if (!j && !l.length) return ''; const fits = q => h.eq.includes(q.s), line = (q, btn) => `<div class="line ${q === j ? 'on' : ''}" style="--c:#9fc4e8">${artHtml('mirror')}<div><b>${ABIL[q.s].n}</b><span>${mirrorText(q)}${fits(q) ? '' : ' You are not wearing this skill.'}</span></div>${btn}</div>`;
  const busy = !canSwap(), off = busy ? 'disabled' : '';
  return `<div class="mirs">${cap('Mirror-Cut Jewel', l.length ? `<button class="quiet" data-act="mirlist">${Deep.mirs ? 'Hide' : `${l.length} loose`}</button>` : '')}${j ? line(j, `<button class="alt" data-act="miroff" ${off}>Remove</button>`) : Deep.mirs ? '' : '<p class="dim">None worn. A hero can wear one.</p>'}${Deep.mirs ? l.map((q, i) => [q, i]).sort((a, b) => fits(b[0]) - fits(a[0])).map(([q, i]) => line(q, `<button class="alt" data-act="miron:${i}" ${off}>${j ? 'Swap' : 'Set'}</button>`)).join('') : ''}${busy ? '<p class="dn1">Not in a fight.</p>' : ''}</div>`;
}
Object.assign(ACT, { mirlist() { Deep.mirs = !Deep.mirs; redraw(); }, miron(i) { if (!wearMirror(+i)) return no(); Deep.mirs = false; changed(); }, miroff() { if (!wearMirror(null)) return no(); changed(); } });
{ const gems = PILES.gems; PILES.gems = () => [...mirrors().map(j => ({ n: `Mirror-Cut Jewel, ${ABIL[j.s].n}`, t: mirrorText(j) + ' Set it on the Passives page.', art: 'mirror', col: '#9fc4e8', c: 1, one: 1 })), ...gems()]; }
