/* =====================================================================
   9q. ATLAS TREE UI: four branches cut into the same stone as the wall
   It moves and zooms with the passive tree's own code, through CHART.
   ===================================================================== */
const Marks = { on: null, view: null, slab: '' };
const marksAll = () => roomy() ? [-880, -850, 2060, 1700] : [-850, -850, 1700, 1700]; // on a wide window, clear of the details card
/** The stone behind the tree, painted once: dressed courses, with the four branches chalked in and the edges lost in the dark. */
function markSlab() {
  if (Marks.slab) return Marks.slab; const n = 480, c = document.createElement('canvas'), x = c.getContext('2d'), S = 3, bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; c.width = c.height = n;
  seeded(311, () => {
    courses(x, n, n); const tint = Object.values(ATLAS_BRANCHES).map(B => { const a = (B.deg - 90) * Math.PI / 180, m = parseInt(B.col.slice(1), 16); return [Math.cos(a), Math.sin(a), `rgba(${m >> 16},${m >> 8 & 255},${m & 255},.13)`]; });
    for (let y = 0; y < n; y += S) for (let u = 0; u < n; u += S) {
      const th = (bay[(y / S & 3) * 4 + (u / S & 3)] + 0.5) / 16, p = u - n / 2, q = y - n / 2, d = Math.hypot(p, q);
      for (const [a, b, col] of tint) if ((p * a + q * b) / (d || 1) > 0.76 && 1 - Math.abs(d - 125) / 110 > th) { x.fillStyle = col; x.fillRect(u, y, S, S); }
      x.fillStyle = '#0b0a08'; if ((d - 175) / 62 > th) x.fillRect(u, y, S, S); else if (d < 230) { x.globalAlpha = 0.5; x.fillRect(u, y, S, S); x.globalAlpha = 1; }
    }
  });
  return Marks.slab = c.toDataURL();
}
const markText = n => n.kind === 'small' ? `<p>${n.t(n.add)}</p>${n.more ? `<p class="dim">${n.more}</p>` : ''}` : `<p class="up1">${n.up}.</p>${n.dn ? `<p class="dn1">${n.dn}.</p>` : ''}`;
/** What the bought marks come to, a line for each kind. */
function marksTotal() {
  const s = markSums(Save.d.atree), l = []; for (const b in ATLAS_BRANCHES) for (const M of ATLAS_BRANCHES[b].limbs) if (s[M.k]) l.push(`<li style="color:${ATLAS_BRANCHES[b].col}">${M.t(Math.round(s[M.k] * 1000) / 10)}</li>`);
  return l.length ? cap('In every map') + `<ul>${l.join('')}</ul>` : '';
}
SCREENS.atree = () => {
  if (!Save.d.mapsOpen) return notYet();
  const d = Save.d, own = new Set(d.atree), left = marksLeft(), n = Marks.on && ATREE[Marks.on], path = new Set(Marks.on ? markPath(Marks.on) : []), shown = Object.keys(ATREE).filter(markShown); own.add('seat'); let lines = '', dots = '';
  for (const id of shown) for (const t of ATREE[id].to) if (id < t && markShown(t)) { const a = ATREE[id], b = ATREE[t], in1 = q => path.has(q) || own.has(q), on = own.has(id) && own.has(t); lines += `<line data-l="${id}|${t}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="${on ? 'on' : in1(id) && in1(t) ? 'pt' : ''}"/>`; }
  for (const id of shown) {
    const q = ATREE[id], r = { small: 13, note: 24, key: 32, start: 34 }[q.kind], on = own.has(id), can = !on && q.to.some(t => own.has(t)), sign = q.kind === 'small' ? '' : q.kind === 'start' ? 'delving' : ATLAS_BRANCHES[q.b].ic;
    dots += `<g data-node="${id}" ${q.kind === 'start' ? '' : 'tabindex="0" role="button"'} aria-label="${esc(q.n)}${on ? ', taken' : ''}" class="nd ${q.kind} ${on ? 'on' : ''} ${can ? 'can' : ''} ${path.has(id) ? 'pt' : ''} ${Marks.on === id ? 'sel' : ''}" style="--c:${q.col}" transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})">${q.kind === 'key' ? `<path class="halo" d="M0-${r + 9}L${r + 9} 0 0 ${r + 9}-${r + 9} 0z"/><path d="M0-${r}L${r} 0 0 ${r}-${r} 0z"/>` : `<circle class="halo" r="${r + 6}"/><circle r="${r}"/>`}${sign ? `<path class="sign" transform="scale(${(r / 17).toFixed(2)}) translate(-12 -12)" d="${ICON[sign]}"/>` : `<circle class="in" r="${r * 0.45}"/>`}</g>`;
  }
  const names = Object.values(ATLAS_BRANCHES).map(B => { const a = (B.deg - 90) * Math.PI / 180; return `<text x="${(Math.cos(a) * 1010).toFixed(0)}" y="${(Math.sin(a) * 790 + 14).toFixed(0)}" fill="${B.col}">${B.n}</text>`; }).join('');
  const act = !n ? '' : own.has(n.id) ? canReturn(n.id) ? `<button class="alt" data-act="unmark" ${d.shards < MARK_REFUND ? 'disabled' : ''}>Refund for ${MARK_REFUND} shards</button>` : '<p class="dim">Other marks depend on this one.</p>' : keyBarred(n.id) ? `<p class="dim">You can hold ${MARK_KEYS} keystones. Refund one first.</p>` : path.size <= left ? `<button class="go" data-act="mark">Take for ${path.size} ${path.size === 1 ? 'point' : 'points'}</button>` : `<p class="dim">Needs ${path.size} ${path.size === 1 ? 'point' : 'points'}. You have ${left}.</p>`;
  const all = d.atree.length * MARK_REFUND, head = left > 0 ? `<b class="pts">${left} Atlas ${left === 1 ? 'Point' : 'Points'} to spend</b>` : 'Carve a new name for a point';
  return page(`<div class="split wide treemap" style="--c:${n ? n.col : '#d9ccb4'}"><svg id="tree" data-seekable class="marks" viewBox="${CHART.atree.view().join(' ')}"><image href="${markSlab()}" x="-1200" y="-1200" width="2400" height="2400"/>${lines}${names}${dots}</svg><div class="pane" data-k="${Marks.on}">${cap(head)}${n ? `<h3>${esc(n.n)}${n.kind === 'key' ? ' <small>keystone</small>' : ''}</h3>${markText(n)}<div class="acts2">${act}</div>` : `<p class="dim">The tree changes every map you open. Pick a mark to see what it does.</p>`}${d.way ? '<p class="dim">The way that is open now keeps the tree it was opened with.</p>' : ''}${marksTotal()}${all ? `<div class="acts2"><button class="quiet" data-act="unmarks" ${d.shards < all ? 'disabled' : ''}>Refund all for ${fmt(all)} shards</button></div><p class="dim">You have ${fmt(d.shards)} shards.</p>` : ''}<div class="treego"><button class="alt zm" data-act="treezoom:out" aria-label="Zoom out">-</button><button class="alt zm" data-act="treezoom:in" aria-label="Zoom in">+</button><button class="alt" data-act="markview">Recenter</button>${undoBtn()}</div>${seekBox()}</div><div id="nodetip" hidden></div></div>`);
};
CHART.atree = { nodes: Object.fromEntries(Object.entries(ATREE).filter(([id]) => markShown(id))), view: () => Marks.view || (Marks.view = marksAll()), on: id => id ? Marks.on = id === 'seat' ? null : id : Marks.on, has: id => id === 'seat' || Save.d.atree.includes(id), path: markPath, take: () => ACT.mark(), text: markText };
Object.assign(ACT, {
  mark() { if (Marks.on && buyMark(Marks.on)) changed('buy'); else Snd.play('deny'); },
  unmark() { if (returnMark(Marks.on)) changed('ui'); }, unmarks() { if (returnMarks()) changed('ui'); },
  markview() { Marks.view = marksAll(); Snd.play('ui'); UI.refresh(); }
});
