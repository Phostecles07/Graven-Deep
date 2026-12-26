/* =====================================================================
   9zj. DEPTH UI: choosing a level before a map is opened, and the Brand on an item
   ===================================================================== */
const times = v => v < 10 ? v.toFixed(1) : v < 1e4 ? fmt(Math.round(v)) : tallyWord(v), harder = v => v < 2 ? `${Math.round((v - 1) * 100)}% harder` : `${times(v)} times as hard`;
/** Beside the button that opens a map, or a door. */
function torPane(m) {
  const top = torTop(), l = torFor(m); if (m.t < TOR.from) return top ? `<p class="dim">Depths need a map of tier ${TOR.from} or deeper.</p>` : '';
  if (!top) return m.lord ? '' : '<p class="dim">Finish this map to open Depth 1, where better gear drops.</p>';
  const next = top < TOR.max && !m.lord ? `<p class="dim">${l === top ? m.t >= torNeed(top) ? `Finish it to open Depth ${top + 1}.` : `A tier ${torNeed(top)} map here opens Depth ${top + 1}.` : `Depth ${top + 1} opens at Depth ${top}, tier ${torNeed(top)}.`}</p>` : '';
  return `<div class="torment"><button class="alt zm" data-act="tor:-1" aria-label="Lower Depth" ${l > 0 ? '' : 'disabled'}>-</button><b>${l ? `Depth ${l}` : 'Depth 0'}</b><button class="alt zm" data-act="tor:1" aria-label="Higher Depth" ${l < top ? '' : 'disabled'}>+</button></div>${l ? `<p class="dn1">Foes have ${times(torHp(l))} times the health and hit ${harder(torHurt(l))}. Keepers last at least ${Math.round(torLast(l))} seconds.</p><p class="up1">Depth ${l} gear, ${Math.round(TOR.loot * l * 100)}% more loot, better rarity and more currencies.${l >= UNE.from ? ' Unerased items drop here.' : ''}</p>` : ''}${next}`;
}
ACT.tor = d => { Save.d.tor.at = clamp(torAt() + +d, 0, torTop()); changed('ui'); };
const brandHtml = it => it.brand ? `<p class="uq brand">${artHtml('mat.brand', 'sm')}<span><b style="color:${BRAND_COL}">${BRANDS[it.brand].n}.</b> ${brandSay(it)}.${BRANDS[it.brand].grows ? ` At most ${(1 + (brandVal(it) - 1) * BRAND.cap).toFixed(2)} times.` : ''}</span></p>` : '';
/** For the character sheet: each Brand worn, and all of them together. */
const brandRows = () => { const l = Object.keys(P.brand || {}); return l.length ? cap('Brands') + `<table>${l.map(k => `<tr><th>${BRANDS[k].n}</th><td>×${P.brand[k].toFixed(2)}</td></tr>`).join('')}<tr><th>All at once</th><td>×${times(l.reduce((m, k) => m * P.brand[k], 1))}</td></tr></table>` : ''; };
