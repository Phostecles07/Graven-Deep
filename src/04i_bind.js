/* =====================================================================
   4i. SOUL-BINDING: one Deep-Touched line, and nothing can change the item again
   On an item: bind, a key of BINDS. In the save: sipLeft, a tonic that still has one entry in it.
   ===================================================================== */
const bound = k => !!P && !!P.bind && !!P.bind[k];
/** Worn by a hero, for things worked out before or without the hero's stats. */
const boundOn = (h, k) => SLOTS.some(s => h.gear[s] && h.gear[s].bind === k);
const bindCost = it => BIND.cost * (it.rar + 1);
/** Three lines for an item: the two made for its slot and one that belongs somewhere else. They hang on what the item was made as, so asking again never changes them. Under a Slate the third is drawn anew each time the item is rerolled. */
function bindOffer(it) {
  const own = BIND_KEYS.filter(k => BINDS[k].on === kin(it.slot)), rest = BIND_KEYS.filter(k => BINDS[k].on !== kin(it.slot)); let h = 2166136261;
  for (const c of `${it.name}|${it.slot}|${it.lvl}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); if (it.slate) h = slateRun(it, 'bind', () => randi(0, 2e9)); return [...own, rest[(h >>> 0) % rest.length]];
}
/** Why this item cannot be bound now. Empty when it can. */
function bindBar(it) {
  if (!it) return 'Pick an item.'; if (it.ult) return 'An Ultra Unique has no room for your soul.'; if (it.bind) return 'It is bound already.'; if (locked(it)) return lockWord(it);
  return skill('smithing') < BIND.lv ? `Needs Smithing ${BIND.lv}.` : Save.d.shards < bindCost(it) ? 'You do not have enough Soul Shards.' : '';
}
function soulBind(it, k) { if (bindBar(it) || !bindOffer(it).includes(k)) return false; Save.d.shards -= bindCost(it); it.bind = k; delete it.slate; gainSk('smithing', 200); return true; }

/* ---------- What the lines do ---------- */
const bindWin = () => bound('sight') ? BIND.win : 0;
const bindDmg = () => bound('burden') && loadHere() >= BIND.load ? BIND.dmg : 1;
const bindPoise = () => bound('fist') ? BIND.poise : 1;
/** Ranks on top of what was learned: slot 1 to 3 of the worn skills. */
const bindRank = (h, i, id) => id && isWorn(i) ? (i === 1 && boundOn(h, 'first') ? 1 : 0) + (borrowed(id, P.cls) && boundOn(h, 'debt') ? 1 : 0) : 0;
const bindTakes = by => bound('nape') && by && by.x !== undefined && Math.abs(angDiff(P.aim, angTo(P, by))) > Math.PI / 2 ? BIND.back : 1;
function bindRinse() { if (!bound('rinse')) return; sched = sched.filter(s => !s.sore); P.slow = 0; }
/** The tonic for this entry, or null. One with a second entry in it is finished first, and costs nothing. */
function pourTonic() {
  const d = Save.d, left = d.sipLeft; if (left) { delete d.sipLeft; if (d.sip === left) return left; }
  const sip = d.sip; if (!sip || !(d.tonics[sip] > 0)) return null; d.tonics[sip]--; if (boundOn(hero(), 'sip')) d.sipLeft = sip; return sip;
}
