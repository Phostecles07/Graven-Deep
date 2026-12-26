/* =====================================================================
   9zj. TORMENT UI: choosing a level before a map is opened, and the Brand on an item
   ===================================================================== */
const times = v => v < 10 ? v.toFixed(1) : fmt(v);
/** Beside the button that opens a map, or a door. */
function torPane(m) {
  const top = torTop(), l = torFor(m); if (m.t < TOR.from) return top ? `<p class="dim">Torment needs a map of tier ${TOR.from} or deeper.</p>` : '';
  if (!top) return m.lord ? '' : '<p class="dim">Finish this map to open Torment, where better gear drops.</p>';
  const next = top < TOR.max && !m.lord ? `<p class="dim">${l === top ? m.t >= torNeed(top) ? `Finish it to open Torment ${top + 1}.` : `A tier ${torNeed(top)} map here opens Torment ${top + 1}.` : `Torment ${top + 1} opens at Torment ${top}, tier ${torNeed(top)}.`}</p>` : '';
  return `<div class="torment"><button class="alt zm" data-act="tor:-1" aria-label="Lower Torment" ${l > 0 ? '' : 'disabled'}>-</button><b>${l ? `Torment ${l}` : 'No Torment'}</b><button class="alt zm" data-act="tor:1" aria-label="Higher Torment" ${l < top ? '' : 'disabled'}>+</button></div>${l ? `<p class="dn1">Foes have ${times(torHp(l))} times the health and hit ${Math.round((torHurt(l) - 1) * 100)}% harder.</p><p class="up1">Torment ${l} gear, ${Math.round(TOR.loot * l * 100)}% more loot, better rarity and more currencies.</p>` : ''}${next}`;
}
ACT.tor = d => { Save.d.tor.at = clamp(torAt() + +d, 0, torTop()); changed('ui'); };
const brandHtml = it => it.brand ? `<p class="uq brand">${artHtml('mat.brand', 'sm')}<span><b style="color:${BRAND_COL}">${BRANDS[it.brand].n}.</b> ${brandSay(it)}.${BRANDS[it.brand].grows ? ` At most ${(1 + (brandVal(it) - 1) * BRAND.cap).toFixed(2)} times.` : ''}</span></p>` : '';
/** For the character sheet: each Brand worn, and all of them together. */
const brandRows = () => { const l = Object.keys(P.brand || {}); return l.length ? cap('Brands') + `<table>${l.map(k => `<tr><th>${BRANDS[k].n}</th><td>×${P.brand[k].toFixed(2)}</td></tr>`).join('')}<tr><th>All at once</th><td>×${times(l.reduce((m, k) => m * P.brand[k], 1))}</td></tr></table>` : ''; };
