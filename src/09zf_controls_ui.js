/* =====================================================================
   9zf. CONTROLS: the page where keys and pad buttons are changed
   ===================================================================== */
const actName = a => Binds.list.find(q => q[0] === a)[1];
SCREENS.controls = () => {
  const W = Binds.wait, pad = !!Input.pad || Binds.changed('p'), s = Binds.now();
  const key = (way, a) => { const on = W && W.way === way && W.a === a, t = Binds.say(a, way === 'p' ? 'pad' : 'keys'); return `<button class="bindkey ${on ? 'on' : ''} ${t || (way === 'p' && Binds.list.find(q => q[0] === a)[2] === undefined) ? '' : 'none'} ${t ? '' : 'empty'}" data-act="bind:${way}_${a}" aria-label="${actName(a)}, ${t ? esc(t) : 'none'}">${on ? way === 'p' ? 'Press a button' : 'Press a key' : t ? esc(t) : 'None'}</button>`; };
  const part = n => cap(n) + `<table class="keys">${ACTIONS[n].map(([a, t]) => `<tr class="${W && W.a === a ? 'on' : ''}"><th>${t}</th><td>${key('k', a)}</td>${pad ? `<td>${n === 'Walk' ? '<span class="dim">Left stick</span>' : key('p', a)}</td>` : ''}</tr>`).join('')}</table>`;
  const say = Binds.note || (Input.usingPad ? 'Pick a button, then press the new one.' : 'Pick a key, then press the new one. Mouse buttons work too.');
  return page(`<div class="one bindpage"><div class="bindbar"><p class="${Binds.note ? 'up1' : 'dim'}" role="status">${esc(say)}</p>${Binds.past.length ? '<button class="alt" data-act="unbind">Undo</button>' : ''}${Binds.changed('k') ? '<button class="alt" data-act="rebind:k">Reset keys</button>' : ''}${Binds.changed('p') ? '<button class="alt" data-act="rebind:p">Reset controller</button>' : ''}</div>
    <div class="cols"><section>${part('Walk')}${part('Loot')}</section><section>${part('Fight')}</section><section>${part('Pages')}</section></div>
    <p class="dim">In menus these stay the same: arrows move, Enter picks, Esc or Backspace steps back, Page Up and Page Down turn pages, / searches, Shift click moves an item, right click uses it, Ctrl Z undoes.${s.k.by.KeyQ && s.k.by.KeyE && !['KeyQ', 'KeyE'].some(c => /^(KeyW|KeyA|KeyS|KeyD)$/.test(s.k.by[c])) ? ' Q and E turn pages too.' : ''}${pad ? ' On a controller, A picks, B steps back and Menu always pauses.' : ' Connect a controller to change its buttons here.'}</p></div>`);
};
Object.assign(ACT, {
  bind(v) { const [way, a] = v.split('_'); Binds.wait = { way, a }; Binds.note = way === 'p' ? `Press a button for ${actName(a)}. Menu or Esc keeps the old one.` : `Press a key for ${actName(a)}, or click its box with a mouse button. Esc keeps the old one.`; Snd.play('ui'); UI.refresh(); },
  unbind() { if (!Binds.past.length) return; Binds.wait = null; Binds.put(Binds.past.pop()); Binds.note = 'Put back.'; Snd.play('ui'); UI.refresh(); },
  rebind(way) { Binds.wait = null; Binds.keep({ ...Save.d.opt.binds, [way]: {} }); Binds.note = way === 'p' ? 'The controller is back to its first buttons.' : 'All keys are back to the first ones.'; Snd.play('ui'); UI.refresh(); }
});
/** Whether the next key or button is the answer to a question on this page. */
const bindWaits = () => { if (Binds.wait && UI.open !== 'controls') { Binds.wait = null; Binds.note = ''; } return Binds.wait; };
function bindStop(note = '') { Binds.wait = null; Binds.note = note; UI.refresh(); }
/** The answer: c is a key, a mouse button or a pad button. */
function bindTo(c) {
  if (Binds.wait.way === 'p' && c > 11) { Held.d = c - 12; Held.t = performance.now() + 600; } // still held: it must not move the focus as well
  const { way, a } = Binds.wait, w = way === 'p' ? 'pad' : 'keys', had = Binds.set(way, a, c), now = had && Binds.say(had, w);
  Snd.play('clank'); bindStop(`${actName(a)} is now ${Binds.say(a, w)}.${had ? ` ${actName(had)} ${now ? `took ${now}` : 'has none now'}.` : ''}`);
}
addEventListener('keydown', e => {
  if (!bindWaits()) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Escape') { UI.shut = performance.now(); return bindStop(); }
  if (Binds.wait.way === 'p') return; if (NO_KEY.test(e.code) || e.ctrlKey || e.altKey || e.metaKey) { Binds.note = 'That key is kept for the browser or Windows. Pick another.'; Snd.play('deny'); return UI.refresh(); } bindTo(e.code);
}, true);
/** A left click counts only on the box that waits, so clicking elsewhere is a way out. */
let bindEat = 0;
addEventListener('mousedown', e => {
  bindEat = 0; if (!bindWaits()) return; const box = e.target.closest && e.target.closest('.bindkey.on'); if (e.button === 0 && !(box && Binds.wait.way === 'k')) return bindStop();
  e.preventDefault(); e.stopImmediatePropagation(); bindEat = performance.now(); if (Binds.wait.way === 'k' && e.button < 5) bindTo('M' + e.button);
}, true);
for (const n of ['click', 'contextmenu', 'auxclick']) addEventListener(n, e => { if (bindEat && performance.now() - bindEat < 600) { bindEat = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
for (const n of ['gamepadconnected', 'gamepaddisconnected']) addEventListener(n, () => { if (UI.open === 'controls') { Input.pollPad(); UI.refresh(); } });
