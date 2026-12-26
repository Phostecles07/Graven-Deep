/* =====================================================================
   9zi. THE FRAYED SEAL UI: its question, what it did to an item, the switch for a stance, and the buffs on the display
   ===================================================================== */
/** It always asks: there is no going back from any of its ends. */
function askPull(q) {
  const id = 'pull' + q.key; if (Deep.sure === id) { Deep.sure = null; return false; } Deep.sure = id;
  Deep.msg = q.it.slate ? `The Slate shows it. ${slatePull(q.it).msg}. Pick the Seal again to go through with it` : `Sure? ${odds100(SEAL_ENDS.snag.p)} an affix drops, ${odds100(SEAL_ENDS.knot.p)} one rises, ${odds100(SEAL_ENDS.stitch.p)} it learns a buff. Pick again. Nothing can change it after`; redraw(); return true;
}
/** Questions that a chase currency asks before it is used. */
const CHASE_ASK = { mirror: askMirror, fray: askPull };
const impWhen = k => ({ cast: `Press ${Binds.tell('KeyH')}. Ready again after ${IMPRINTS[k].cd} seconds.`, stance: 'Can be switched on and off while you wear it.' })[IMPRINTS[k].as] || '';
/** The buff, wherever the item is described. */
const impHtml = it => { const I = IMPRINTS[it.imp]; return I ? `<p class="uq">${artHtml('mat.fray', 'sm')}<span><b style="color:${IMP_COL[I.q]}">${I.n}.</b> ${I.t}.${I.dn ? ` <i class="dn1">${I.dn}.</i>` : ''} ${Input.touch && I.as === 'cast' ? `Its button shows when it is ready, every ${I.cd} seconds.` : impWhen(it.imp)}${it.mute ? ' <i class="dn1">Switched off.</i>' : ''}</span></p>` : ''; };
/** After the affix that was pulled on. */
const pullNote = (it, a) => it.pulled === a[0] && isAff(a) ? it.pull === 'knot' ? ` <small class="up1">${a[2] > 1 ? 'knotted, past its limit' : 'knotted'}</small>` : ' <small class="dn1">snagged</small>' : '';
/** On the character sheet, for a worn stance. */
const impSwitch = (it, s) => it.imp && IMPRINTS[it.imp].as === 'stance' ? `<div class="acts2"><button class="alt" data-act="stance:${s}" aria-pressed="${!it.mute}">${it.mute ? 'Switch on' : 'Switch off'} ${IMPRINTS[it.imp].n}</button></div>` : '';
ACT.stance = s => { const it = hero().gear[s]; if (!it || !it.imp) return no(); if (it.mute) delete it.mute; else it.mute = 1; changed('ui'); };

/* ---------- On the display ---------- */
/** Buffs a key triggers, with how long until each is ready, and the timed ones while they last. Returns the height it took. */
function impRow(x, y, s) {
  const key = Input.touch ? '' : Binds.say('KeyH'), l = impCasts().map(k => { const w = impAt(k) - gameT, on = k === 'common' ? P.commonT - gameT : k === 'again' ? P.freeT - gameT : 0; return [k, on > 0 ? `${Math.ceil(on)} left` : w > 0 ? String(Math.ceil(w)) : key ? `[${key}]` : 'ready', on > 0 || w <= 0]; });
  for (const [k, until] of [['trophy', P.trophyT], ['rubble', P.rubbleT]]) if (until > gameT) l.push([k, `${Math.ceil(until - gameT)} left`, true]); const h = s + 4;
  l.forEach(([k, t, on], i) => { g.globalAlpha = on ? 1 : 0.45; artAt('mat.fray', x + s / 2, y + i * h, s); label(`${IMPRINTS[k].n} ${t}`, x + s + 6, y + 5 + i * h, 13, IMP_COL[IMPRINTS[k].q]); }); g.globalAlpha = 1; return l.length * h;
}
