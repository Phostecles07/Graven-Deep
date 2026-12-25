/* =====================================================================
   9x. TREE JEWELS UI: sockets and bridges on the Passives page, and the Jewels page in Craft
   ===================================================================== */
const facetLine = (j, btn, on) => `<div class="line ${on ? 'on' : ''}" style="--c:${facetCol(j)}">${artHtml(facetArt(j))}<div><b>${esc(facetName(j))}</b><span>${facetText(j)}${facetWorks(j) ? '' : ' You are not wearing this skill.'}</span></div>${btn}</div>`;
/** What the picked node offers besides being taken: the jewel in a socket, or the rule for bridges. */
function facetPane(n, h) {
  if (n.br) { const c = bridgesOf(h.tree).size; return `<p class="dim">A bridge between ${THEMES[n.th].n} and ${THEMES[(n.th + 6) % 12].n}. A hero can hold ${BRIDGE_MAX}${c ? `, and you hold ${c}` : ''}.</p>`; }
  if (n.kind !== 'sock' || !h.tree.includes(n.id)) return ''; const j = insets(h)[n.id], l = facets(), off = canSwap() ? '' : 'disabled';
  return `<div class="mirs">${j ? facetLine(j, `<button class="alt" data-act="facetoff" ${off}>Remove</button>`, 1) : ''}${off ? '<p class="dn1">Not in a fight.</p>' : ''}${l.length ? cap('Loose jewels') + l.map((q, i) => [q, i]).sort((a, b) => facetWorks(b[0]) - facetWorks(a[0])).map(([q, i]) => facetLine(q, `<button class="alt" data-act="faceton:${i}" ${off}>${j ? 'Swap' : 'Set'}</button>`)).join('') + (l.some(q => LONE.has(q.c)) ? '<p class="dim">A hero can wear one Mirror-Cut Jewel and one Class-Twisted Jewel. Setting another takes the first one out.</p>' : '') : j ? '' : '<p class="dim">You have no jewels for it yet. Fracture two plain ones under Craft, or beat your reflection on the Weightless Floor.</p>'}</div>`;
}
/** The socket that takes the fewest points from here, an empty one the hero already has first of all. */
function nearSocket(h = hero()) { const all = Object.keys(TREE).filter(id => TREE[id].kind === 'sock' && !insets(h)[id]), cost = id => h.tree.includes(id) ? 0 : treePath(id, h).length; return all.sort((a, b) => cost(a) - cost(b))[0]; }
/** With nothing picked: what is set, and what waits for a socket. */
function facetNote(h) {
  const on = Object.keys(insets(h)), l = facets().length; if (!on.length && !l) return '';
  return `<div class="mirs">${on.length ? cap('Set jewels') + on.map(n => facetLine(h.inset[n], `<button class="alt" data-act="tosock:${n}">Show</button>`)).join('') : ''}${l ? `<p class="dim">${l} loose ${l === 1 ? 'jewel' : 'jewels'} for the sockets of this tree.</p>${nearSocket(h) ? '<div class="acts2"><button class="alt" data-act="tosock">Go to a socket</button></div>' : ''}` : ''}</div>`;
}
const artUrls = {}, artUrl = key => artUrls[key] || (artUrls[key] = artPic(key).toDataURL());
/** How a socket is drawn on the tree: six-sided, with a hole, or with its jewel. */
const sockShape = (r, j) => { const hex = q => `M${[0, 1, 2, 3, 4, 5].map(i => `${(Math.sin(i * Math.PI / 3) * q).toFixed(1)} ${(-Math.cos(i * Math.PI / 3) * q).toFixed(1)}`).join('L')}z`; return `<path class="halo" d="${hex(r + 8)}"/><path d="${hex(r)}"/>${j ? `<image href="${artUrl(facetArt(j))}" x="-15" y="-15" width="30" height="30"/>` : `<path class="hole" d="${hex(r * 0.5)}"/>`}`; };

/* ---------- Craft: fracturing ---------- */
TABS.find(t => t[0] === 'craft')[3].push(['fracture', 'Jewels']); DEEP.push('fracture'); Deep.frac = [];
SCREENS.fracture = () => {
  const own = jewels(), has = q => own[q[0]] && own[q[0]][q[1]] > 0, p = Deep.frac = Deep.frac.filter(has), all = Object.keys(JEWELS).flatMap(k => (own[k] || []).map((n, z) => [k, z, n]).filter(q => q[2] > 0)), bar = fracBar(p[0], p[1]), pair2 = p.length === 2 && p[0][0] !== p[1][0], q = pair2 ? Math.min(p[0][1], p[1][1]) : 0, j = pair2 && { c: 'frac', q, l: [p[0][0], p[1][0]] }, l = facets();
  const line = ([k, z, n]) => row(`fpick:${k}_${z}`, p.some(o => o[0] === k && o[1] === z), JEWELS[k].col, `${JEWEL_Q[z]} ${JEWELS[k].n}`, `${lineTxt([JEWELS[k].s, jewelVal(k, z)])}${n > 1 ? ` ×${n}` : ''}`, artHtml('jewel.' + k));
  const pane = `${j ? `<div class="ihead">${artHtml(facetArt(j))}<div><h3>${facetName(j)}</h3><p class="up1">${fracLines(j).map(lineTxt).join('<br>')}</p></div></div><p class="dim">${JEWEL_Q[q]}, the lower of the two. ${Math.round(FRAC.third * 100)}% chance of a third line at half strength.</p><p class="dim has">${artHtml('ore.' + q, 'sm')}Uses both jewels and ${FRAC.ore} ${ORES[q].n}. You have ${mat('ore' + q)}.</p>` : '<h3>Fracture two jewels</h3><p>Pick two of different kinds. They break into one that keeps a line from each and fits a socket on the passive tree.</p>'}
    <div class="acts2"><button class="go" data-act="dofrac" ${bar ? 'disabled' : ''}>Fracture</button></div>${bar && (p.length === 2 || !fracReady()) ? `<p class="dn1">${fracReady() ? bar : `Needs Mining ${FRAC.skill} and Delving ${FRAC.skill}. You have ${skill('mining')} and ${skill('delving')}.`}</p>` : ''}${Deep.cutNew ? `<p class="up1 msg">${esc(Deep.cutNew)}</p>` : ''}<p class="dim">A fractured jewel cannot be broken again, and does not fit gear.</p>
    ${l.length ? cap('For the passive tree') + l.map(o => facetLine(o, '')).join('') + '<div class="acts2"><button class="alt" data-act="tosock">Set them</button></div>' : ''}`;
  return page(split(cap('Plain jewels') + (all.map(line).join('') || '<p class="dim note">No jewels. Ore veins sometimes hold them.</p>'), pane, p.join() + l.length, j ? JEWELS[j.l[0]].col : undefined));
};
Object.assign(ACT, {
  faceton(i) { if (!setFacet(Deep.node, +i)) return no(); changed(); }, facetoff() { if (!takeFacet(Deep.node)) return no(); changed('ui'); },
  tosock(n) { const id = n || nearSocket(); if (!id) return no(); const s = TREE[id]; Deep.node = id; Deep.view = [s.x - 500, s.y - 400, 1000, 800]; Snd.play('ui'); UI.show('tree'); },
  fpick(v) { const q = pair(v), same = Deep.frac.some(o => o[0] === q[0] && o[1] === q[1]); Deep.frac = same ? Deep.frac.filter(o => o[0] !== q[0]) : [...Deep.frac.filter(o => o[0] !== q[0]).slice(-1), q]; Deep.cutNew = ''; redraw(); },
  dofrac() { const j = breakJewels(...Deep.frac); if (!j) return no(); Deep.cutNew = j.x ? 'It split along a third line' : ''; changed('clank'); }
});
{ const gems = PILES.gems; PILES.gems = () => [...facets().map(j => ({ n: facetName(j), t: facetText(j) + (j.c !== 'frac' ? ' Goes in a socket on the passive tree.' : '. Goes in a socket on the passive tree.'), art: facetArt(j), col: facetCol(j), c: 1, one: 1 })), ...gems()]; }
