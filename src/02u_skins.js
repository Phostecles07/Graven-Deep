/* =====================================================================
   2u. SKINS: other looks for each hero. Looks only: nothing here touches a number in play.
   A skin's model is MODEL['<class>.<id>'] in 08z_skins_art.js. The first look of every hero is the plain class model.
   ===================================================================== */
const SKINS = {
  chrono: [['clock', 'The Stopped Clock', 'Walled into a longcase clock, and still keeping time.'], ['moon', 'Moonless Sexton', 'Dug graves by night, until the night ran out of moon.']],
  warden: [['kiln', 'Kiln-Sworn', 'Fired in the Lime Kilns with the armour on.'], ['saint', 'Lychgate Saint', 'Plaster and gilt, taken down from over a church gate.']],
  blight: [['rook', 'Plague Rook', 'Feathers, a beak, and pockets full of other people\'s cures.'], ['orchard', 'Orchard Graft', 'The Pallid Orchard took, and it came into flower.']],
  bell: [['tower', 'Tower-Born', 'Slept under the great bell until it came down.'], ['feast', 'Feast-Day Ringer', 'Dressed for a feast that nobody was left to hold.']],
  lamp: [['wax', 'Wax Penitent', 'One candle for every name let go out.'], ['lantern', 'Lantern-Head', 'Nobody looks for a face behind the light.']],
  scriv: [['judge', 'Hanging Clerk', 'Signed the orders, and wore the wig to do it.'], ['ember', 'Burned Archive', 'What was left on the shelves after the fire.']],
  cutter: [['widow', 'Widow of Needles', 'Eight arms make short work of a shroud.'], ['rag', 'Rag Saint', 'Sewn from what the dead had on.']]
};
/** Which look a hero has picked, or null for the first one. */
const skinOf = (cls = Save.d.cls) => { const h = (Save.d.ch || {})[cls], s = h && h.skin; return (s && (SKINS[cls] || []).find(q => q[0] === s)) || null; };
/** The model a hero is drawn with, everywhere they are drawn. */
const lookOf = (cls = P.cls) => { const s = skinOf(cls); return s ? cls + '.' + s[0] : cls; };
const skinName = cls => (skinOf(cls) || [0, CLASSES[cls].name])[1];
/** Every look of a hero in order: [id or '', name, line]. */
const looksOf = cls => [['', CLASSES[cls].name, 'As first buried.'], ...(SKINS[cls] || [])];
function wearSkin(cls, id) { hero(cls); const h = Save.d.ch[cls]; if (id && SKINS[cls].some(q => q[0] === id)) h.skin = id; else delete h.skin; Save.write(); }
