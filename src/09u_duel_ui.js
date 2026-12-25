/* =====================================================================
   9u. DUEL UI: which line Crowther should cut
   ===================================================================== */
SCREENS.chisel = () => {
  const G = hero().gear, worn = SLOTS.filter(s => G[s]); if (!worn.includes(Deep.cutAt)) Deep.cutAt = worn.find(s => cuttable(G[s]) && G[s].stats.some(isAff)) || worn[0]; const it = G[Deep.cutAt], val = a => `+${a[1]}${STATS[a[0]][5] ? '%' : ''} ${STATS[a[0]][0]}`;
  const lines = !it ? '<p class="dim">You are not wearing anything he can cut.</p>' : !cuttable(it) ? `<p class="dn1">${lockWord(it)}</p>` : it.stats.map((a, i) => !isAff(a) ? '' : `<div class="line" style="--c:${hue(it)}"><div><b>${val(a)}, ${affTier(a)}${isGilt(it, a) ? ', gilded' : ''}</b><span>${canRaise(it, i) ? `Deeper: ${val(raised(it, i))}` : a[2] >= 1 ? 'As deep as it goes' : 'Already cut deeper three times'}</span></div><button class="alt" data-act="deeper:${i}" ${canRaise(it, i) ? '' : 'disabled'}>Deeper</button><button class="alt" data-act="another:${i}" ${canRecut(it, i) ? '' : 'disabled'}>Another</button></div>`).join('') || '<p class="dim">This has no affix to cut. Pick something else.</p>';
  return `<div class="wrap narrow chisel"><h2>Pick one line</h2><p class="lead">Deeper raises it by a quarter of its range. Another replaces it with a different affix, picked by chance.</p>${chips('cutAt', Deep.cutAt, worn.map(s => [s, s[0].toUpperCase() + s.slice(1)]))}${it ? `<div class="ihead">${itemArt(it)}<div><h3 style="color:${hue(it)}">${esc(it.name)}</h3></div></div>` : ''}${lines}<footer><button class="quiet" data-act="resume" data-main>Later</button></footer></div>`;
};
{
  const cutWith = fn => i => { const it = hero().gear[Deep.cutAt], st = duelBook(); if (!st || !st.prize || !fn(it, +i)) return Snd.play('deny'); const a = it.stats[+i]; spendDuel(); UI.hide(); Snd.play('scratch'); Snd.play('mythic', 0.2); burst(P.x, P.y - 10, '#ffe9c0', 40, 260, 3, 1, -120); toast(`${it.name}: +${a[1]}${STATS[a[0]][5] ? '%' : ''} ${STATS[a[0]][0]}`, '#ffe9c0', 4); };
  ACT.deeper = cutWith(raiseLine); ACT.another = cutWith(recutLine);
}
