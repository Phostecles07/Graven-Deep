/* =====================================================================
   1e. KEYS THE PLAYER CHOSE: every key, mouse button and pad button stands for an action.
   The rest of the game knows actions only, by the name of the key each one had first ('KeyF' is
   always "use", whatever key does it now). Touch gives actions directly.
   ===================================================================== */
/** Everything that can be moved: [action, what it does, its pad button]. Its first key is its name. */
const ACTIONS = {
  Walk: [['KeyW', 'Walk up'], ['KeyS', 'Walk down'], ['KeyA', 'Walk left'], ['KeyD', 'Walk right']],
  Fight: [['M0', 'Attack', 7], ['M2', 'First skill', 6], ['KeyQ', 'Second skill', 2], ['KeyE', 'Third skill', 1], ['Space', 'Dash', 0], ['KeyZ', 'Fourth skill', 10], ['KeyV', 'Fifth skill', 11], ['KeyR', 'Healing draught', 4], ['KeyH', 'Trigger item buffs', 13]],
  Loot: [['KeyF', 'Use and pick up', 3], ['KeyX', 'Salvage loot', 5]],
  Pages: [['Tab', 'Map overlay', 8], ['KeyI', 'Gear and pause'], ['KeyB', 'Bag'], ['KeyT', 'Stash'], ['KeyJ', 'Abilities'], ['KeyU', 'Gems'], ['KeyC', 'Combos'], ['KeyN', 'Names'], ['KeyK', 'Skill levels'], ['KeyP', 'Passives'], ['KeyO', 'Oath'], ['KeyM', 'Atlas'], ['KeyL', 'Quests']]
};
const PAD_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'];
const KEY_NAMES = { M0: 'Left mouse', M1: 'Middle mouse', M2: 'Right mouse', M3: 'Mouse 4', M4: 'Mouse 5', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', IntlBackslash: '<', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', PageUp: 'Page Up', PageDown: 'Page Down', NumpadEnter: 'Num Enter', NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num .' };
/** The same, where there is room for four letters: under a skill, or on a small button. */
const SHORT_NAMES = { M0: 'LMB', M1: 'MMB', M2: 'RMB', M3: 'MB4', M4: 'MB5', Space: 'SPC', ShiftLeft: 'SHFT', ShiftRight: 'SHFT', Backspace: 'BKSP', Enter: 'ENT', NumpadEnter: 'ENT', Insert: 'INS', Delete: 'DEL', PageUp: 'PGUP', PageDown: 'PGDN', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
/** Keys the browser, Windows or stepping back need for themselves. */
const NO_KEY = /^(Escape|F\d+|Control.*|Alt.*|Meta.*|OS.*|ContextMenu|CapsLock|NumLock|ScrollLock|PrintScreen|Pause|Unidentified|)$/;
/** In menus these keep their meaning whatever they do in a fight. */
const MENU_KEYS = /^(Arrow.*|Enter|NumpadEnter|Escape|Backspace|Slash|Home|PageUp|PageDown)$/;
/** These too, unless the player gave them to walking or to a page. */
const MENU_SOFT = /^(Space|Tab|Key[QEFXI]|Digit[1-3])$/;

const Binds = {
  made: null, from: undefined, wait: null, note: '', past: [], lay: null,
  list: Object.values(ACTIONS).flat(),
  /** Who does what now, both ways round. Read from the save, where only what was changed is kept: { k: { action: key }, p: { action: button } }. */
  now() {
    const o = Save.d.opt.binds; if (this.made && this.from === o) return this.made; this.from = o;
    const side = (own, first, good) => {
      const of = {}, by = {}, put = (a, c) => { of[a] = c; if (c !== null) by[c] = a; }; own = own && typeof own === 'object' ? own : {};
      for (const [a] of this.list) if (a in own && (own[a] === null || (good(own[a]) && !(own[a] in by)))) put(a, own[a]);
      for (const q of this.list) if (!(q[0] in of)) { const c = first(q); put(q[0], c === undefined || c in by ? null : c); } return { of, by };
    };
    return this.made = { k: side(o && o.k, q => q[0], c => typeof c === 'string' && c.length < 24 && !NO_KEY.test(c)), p: side(o && o.p, q => q[2], c => Number.isInteger(c) && c >= 0 && c < 16 && c !== 9) };
  },
  /** The action of a key or mouse button in play. A key whose first job moved elsewhere does nothing. */
  key(c) { const k = this.now().k; return k.by[c] || (c in k.of ? 'None' : c); },
  /** The same while a menu is open. */
  menu(c, page) {
    const a = this.now().k.by[c], asks = /^(boon|lesson|talk)$/.test(page); if (MENU_KEYS.test(c)) return c; if (a === 'KeyF' && /^(talk|tip|film)$/.test(page)) return a;
    if (asks && /^Digit[1-3]$/.test(c)) return c; if (a && (ACTIONS.Walk.some(q => q[0] === a) || ACTIONS.Pages.some(q => q[0] === a))) return a; return c === 'Tab' && !a ? 'None' : MENU_SOFT.test(c) ? c : this.key(c);
  },
  pad(i) { return i === 9 ? 'Escape' : this.now().p.by[i]; },
  way: () => Input.usingPad ? 'pad' : 'keys',
  /** What to call the key or button for an action, or '' when it has none. */
  say(a, way = this.way(), short = false) {
    if (way === 'pad') { const i = this.now().p.of[a]; return i === null || i === undefined ? '' : short && i > 11 ? 'D' + '↑↓←→'[i - 12] : PAD_NAMES[i]; }
    const c = this.now().k.of[a]; if (!c) return ''; if (short && SHORT_NAMES[c]) return SHORT_NAMES[c]; const l = this.lay && !/^(Num|Digit)/.test(c) && this.lay.get(c); if (l && l.length === 1 && l.trim()) return l.toUpperCase();
    return KEY_NAMES[c] || (short ? c.replace(/^(Key|Digit|Numpad)/, '').slice(0, 4) : c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num '));
  },
  /** For the middle of a sentence. */
  tell(a, way) { return this.say(a, way) || (way === 'pad' ? 'a button you choose in Controls' : 'a key you choose in Controls'); },
  keep(b) { this.past.push(Save.d.opt.binds); if (this.past.length > 30) this.past.shift(); this.put(b); },
  put(b) { Save.d.opt.binds = b; Input.clear(); Save.write(); },
  /** Give an action a key or button. Whatever had it takes the old one in exchange, so no key does two things. */
  set(way, a, c) {
    const s = this.now()[way], had = s.by[c], old = s.of[a]; if (old === c) return null; const of = { ...s.of, [a]: c }; if (had) of[had] = old;
    this.keep({ ...Save.d.opt.binds, [way]: this.trim(of, way) }); return had || null;
  },
  /** Only what differs from the first keys, so an action added later still finds its own. */
  trim(of, way) { const out = {}; for (const q of this.list) { const c = way === 'k' ? q[0] : q[2] === undefined ? null : q[2]; if (of[q[0]] !== c) out[q[0]] = of[q[0]]; } return out; },
  changed(way) { const b = Save.d.opt.binds; return !!(b && b[way] && Object.keys(b[way]).length); }
};
/** The key under a place on the skill bar. */
const BAR = ['M0', 'M2', 'KeyQ', 'KeyE', 'Space', 'KeyZ', 'KeyV'], barKey = i => Binds.say(BAR[i], undefined, true) || '-';
if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { Binds.lay = m; }).catch(() => { /* not allowed in this frame: the usual names do */ });
