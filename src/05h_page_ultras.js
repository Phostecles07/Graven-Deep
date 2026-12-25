/* =====================================================================
   5h. THE UNUSED PAGE AND YOUR OWN NAME
   The Page adds slots 5 and 6 to P.kit, after the dash in slot 4, kept in hero().eqx. Your Own Name adds hero().oath2.
   Outside this file, a worn skill is any slot but 0 and 4.
   ===================================================================== */
const EXTRA = 2, OUTER = 530, isWorn = i => i > 0 && i !== 4;
/** Does this hero wear that Ultra Unique, whether they are playing now or not? */
const wearsUlt = (h, id) => SLOTS.some(s => h.gear && h.gear[s] && h.gear[s].ult === id);
/** The two extra skills. Only learned ones from other classes count, and none that is worn already. */
function extraOf(h, cls) { if (!wearsUlt(h, 'page')) return []; const l = h.eqx || [], on = new Set(h.eq); return Array.from({ length: EXTRA }, (_, i) => { const id = l[i]; if (!id || !ABIL[id] || !(h.sk[id] > 0) || !borrowed(id, cls) || on.has(id)) return null; on.add(id); return id; }); }
const wornIds = (h, cls = P ? P.cls : Save.d.cls) => [...h.eq, ...extraOf(h, cls)];
/** Slots with a worn skill in them. */
const wornSlots = () => P.kit.map((id, i) => id && isWorn(i) ? i : 0).filter(Boolean);
/** Put a borrowed skill in extra slot 0 or 1, or clear it. */
function wearExtra(cls, slot, id) {
  const h = hero(cls); if (id && (!(h.sk[id] > 0) || !borrowed(id, cls))) return false; const l = h.eqx = [0, 1].map(i => (h.eqx || [])[i] || null), was = l.indexOf(id), old = h.eq.indexOf(id); if (id && was >= 0 && was !== slot) l[was] = l[slot]; l[slot] = id; if (id && old >= 0) wear(cls, old, null);
  if (run && P && P.cls === cls) { computeStats(); for (const s of [5, 6]) if (P.kit[s]) P.cd[s] = P.cdm[s] = Math.max(P.cd[s], 2); if (!P.kit.includes('rewind')) P.mark = null; } return true;
}
/** Part of the passive tree the Page switches off. */
const farOut = n => hypot(n.x, n.y) > OUTER;
/** Does this node do nothing because of what the hero wears? */
const nodeSleeps = (n, h = hero()) => (farOut(n) && wearsUlt(h, 'page')) || (!!n.ks && wearsUlt(h, 'own'));

/** The second Oath. Until one is picked it is the first the hero has not sworn. */
function oathTwo(h = hero(), cls = Save.d.cls) { const a = oathOf(h); if (!a || !wearsUlt(h, 'own')) return null; const k = h.oath2; return OATHS[k] && OATHS[k].cls === cls && k !== a ? k : oathsOf(cls).map(o => o.id).find(q => q !== a); }
const canSecond = k => wearsUlt(hero(), 'own') && !!oathOf(hero()) && OATHS[k].cls === Save.d.cls && k !== oathOf(hero()) && k !== oathTwo() && oathHome();
function pickSecond(k) { if (!canSecond(k)) return false; hero().oath2 = k; oathReset(); return true; }
