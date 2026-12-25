/* =====================================================================
   9b. DEPTH UI: skills, passive tree, gems, forge and stash, alchemy
   ===================================================================== */
const DEEP = ['sheet', 'stats', 'options', 'learn', 'skills', 'tree', 'gems', 'forge', 'brew', 'maps'];
const Deep = { sel: null, gear: 'weapon', look: null, tonic: null, mode: 'item', mmode: 'map', basin: null, more: false, map: 0, ab: 0, slot: 0, school: null, node: null, view: null, msg: '', aff: 1, skill: 'onslaught' };
/** Line icons for skills, drawn on a 24 unit grid. */
const ICON = {
  onslaught: 'M4 20 18 6M14 4h6v6M4 14l6 6', precision: 'M12 3v6M12 15v6M3 12h6M15 12h6M12 5a7 7 0 1 0 .01 0', vitality: 'M12 20C4 14 3 10 5 7c2-3 6-2 7 1 1-3 5-4 7-1 2 3 1 7-7 13', warding: 'M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z',
  agility: 'M4 8h9M2 12h9M4 16h9M13 5l7 7-7 7', slayer: 'M5 11a7 7 0 0 1 14 0v4l-3 1v4H8v-4l-3-1zM9 11h.01M15 11h.01', chrono: 'M6 3h12M6 21h12M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18', warden: 'M12 8a4 4 0 1 0 .01 0M4 12a8 8 0 0 1 5-7M20 12a8 8 0 0 1-5 7',
  blight: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10', delving: 'M5 21V10a7 7 0 0 1 14 0v11M9 21v-8h6v8', mining: 'M4 9c5-6 11-6 16 0M12 5v16', herbalism: 'M12 21V9M12 13C6 13 4 9 4 5c5 0 8 3 8 8M12 11c0-4 3-7 8-7 0 5-3 7-8 7',
  smithing: 'M3 8h13c0 3 2 4 5 4v2h-7v3h3v3H7v-3h3v-3C6 14 3 12 3 8', alchemy: 'M5 9h14l-2 9a3 3 0 0 1-3 2h-4a3 3 0 0 1-3-2zM9 5c0-2 3 0 3-2M14 6c0-2 2 0 2-2', bell: 'M10 4h4M12 4c-5 0-6 4-6 8 0 3-2 4-2 5h16c0-1-2-2-2-5 0-4-1-8-6-8M10 20h4', lamp: 'M8 8h8l-1 11H9zM7 8l5-5 5 5M12 11v5M7 21h10', scriv: 'M20 4 9 15l-2 5 5-2L20 7zM4 21h7M14 6l4 4',
  runecutting: 'M12 3 4 9l8 12 8-12zM4 9h16M12 3l-3 6 3 12 3-12z'
};
const icon = (k, col) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="stroke:${col}"><path d="${ICON[k]}"/></svg>`;
const fmt = n => Math.round(n).toLocaleString('en-US');
/* ---------- One layout for every menu: tabs, a short list, and details for what is picked ---------- */
const TABS = [['hero', 'Hero', 'warding', [['sheet', 'Gear'], ['stats', 'Stats'], ['skills', 'Levels'], ['options', 'Options']]], ['skill', 'Skills', 'onslaught', [['learn', 'Abilities'], ['gems', 'Gems']]], ['tree', 'Passives', 'herbalism', [['tree', 'Passives']]], ['craft', 'Craft', 'smithing', [['forge', 'Forge'], ['brew', 'Alchemy']]], ['maps', 'Maps', 'delving', [['maps', 'Maps']]]];
const Tab = {};
/** Tabs that make sense here: crafting needs the Sanctuary, stats need a hero on their feet. */
const tabsNow = () => TABS.filter(t => t[0] === 'craft' ? !run || inHub() : t[0] === 'maps' ? inHub() : true).map(t => [t[0], t[1], t[2], t[3].filter(s => s[0] !== 'stats' || run)]);
const shell = (cls, tabs, bar, body, close) => `<div class="page ${cls}">${tabs}<div class="bar">${bar}</div><button class="x" data-act="${close}" aria-label="Close"></button><div class="body">${body}</div></div>`;
const chips = (act, on, list) => `<div class="seg">${list.map(q => `<button class="${q[0] === on ? 'on' : ''}" data-act="${act}:${q[0]}" aria-pressed="${q[0] === on}">${q[1]}</button>`).join('')}</div>`;
const page = body => {
  const on = UI.open, tabs = tabsNow(), cur = tabs.find(t => t[3].some(s => s[0] === on)) || tabs[0], n = { skill: skillPoints(), tree: pointsLeft(), quest: questsToClaim() }; Tab[cur[0]] = on;
  return shell(cur[3].length > 1 ? '' : 'single', `<nav class="tabs">${tabs.map(t => `<button class="${t === cur ? 'on' : ''}" data-act="page:${t[3].some(s => s[0] === Tab[t[0]]) ? Tab[t[0]] : t[3][0][0]}">${icon(t[2], 'currentColor')}<span>${t[1]}</span>${n[t[0]] > 0 ? `<b>${n[t[0]]}</b>` : ''}</button>`).join('')}</nav>`, cur[3].length > 1 ? chips('page', on, cur[3]) : `<h2>${cur[1]}</h2>`, body, 'back');
};
/** A list on one side, the picked thing on the other. On an upright phone the details dock at the bottom. */
const split = (list, pane, key, col = '#c3b8a7') => `<div class="split" style="--c:${col}"><div class="list">${list}</div><div class="pane" data-k="${key}">${pane}</div></div>`;
const row = (act, on, col, name, right = '', pre = '', cls = '') => `<button class="r ${on ? 'sel' : ''} ${cls}" style="--c:${col}" data-act="${act}">${pre}<span>${name}</span><em>${right}</em></button>`;
const cap = (t, right = '') => `<div class="cap"><span>${t}</span>${right}</div>`;
const ptsTxt = n => `<b class="pts">${n} ${n === 1 ? 'point' : 'points'} to spend</b>`;
const sockHtml = it => it.sock ? `<li class="socks">${Array.from({ length: it.sock }, (_, i) => { const j = (it.jew || [])[i]; return j ? `<i style="--c:${JEWELS[j[0]].col}" class="full" title="${JEWEL_Q[j[1]]} ${JEWELS[j[0]].n}"></i>` : '<i></i>'; }).join('')}${(it.jew || []).map(j => { const J = JEWELS[j[0]]; return `+${Math.round(J.v * (j[1] + 1))}${STATS[J.s][5] ? '%' : ''} ${STATS[J.s][0]}`; }).join(', ') || 'Empty socket'}</li>` : '';
const shortName = it => esc(it.name.replace(/ of .*/, ''));
/** What changes if this replaces that: [stat, text, better]. */
function deltas(it, old) { const sum = (q, k) => q ? itemStats(q).filter(a => a[0] === k).reduce((s, a) => s + a[1], 0) : 0; return [...new Set([...itemStats(it), ...(old ? itemStats(old) : [])].map(a => a[0]))].map(k => [k, sum(it, k) - sum(old, k)]).filter(q => q[1]).sort((a, b) => b[1] - a[1]).map(([k, d]) => [STATS[k][0], (d > 0 ? '+' : '−') + Math.abs(d) + (STATS[k][5] ? '%' : ''), d > 0]); }

SCREENS.sheet = () => {
  const h = hero(), s = SLOTS.includes(Deep.gear) ? Deep.gear : SLOTS[0], it = h.gear[s], held = run && run.boons ? Object.keys(run.boons) : [], b = !SLOTS.includes(Deep.gear) && held.includes(Deep.gear) ? BOONS[Deep.gear] : null, map = run && run.mode === 'map' && !inHub();
  const list = SLOTS.map(k => { const q = h.gear[k]; return row('gear:' + k, !b && k === s, q ? RARITY[q.rar].col : '#6f6a62', q ? shortName(q) : 'Empty', k); }).join('') + (held.length ? cap('Bargains') + held.map(k => row('gear:' + k, b === BOONS[k], '#ff9ab0', BOONS[k].n, bn(k) > 1 ? '×' + bn(k) : '')).join('') : '');
  const pane = b ? `<h3>${b.n}</h3><p class="up1">${b.up}.</p><p class="dn1">${b.dn}.</p>` : it ? itemHtml(it, s) + (s === 'weapon' ? carvedNote() : '') : `<h3>No ${s}</h3><p class="dim">Equip one from loot${!run || inHub() ? ' or your stash' : ''}.</p>`;
  return page(split(list + (!run ? '' : `<div class="foot">${inHub() ? '<button class="quiet" data-act="hub">Change hero</button>' : `<button class="quiet" data-act="abandon">Leave for the Sanctuary</button>${map && !Save.d.way.done ? `<small>${Save.d.way.left} ${Save.d.way.left === 1 ? 'entry' : 'entries'} left</small>` : ''}`}</div>`), pane, b ? Deep.gear : s, b ? '#ff9ab0' : it ? RARITY[it.rar].col : undefined));
};
SCREENS.stats = () => {
  const s = P.st, C = CLASSES[P.cls], h = hero(), pc = v => Math.round(v * 100) + '%', at = whereAmI().filter(Boolean);
  const cols = [['Attack', [['Damage', pc(s.dmg)], ['Attack speed', pc(s.aspd)], ['Crit chance', pc(s.crit)], ['Crit damage', pc(s.critDmg)], ['Damage over time', '+' + pc(s.dot)], ['Elite damage', '+' + pc(s.boss)]]], ['Defence', [['Health', Math.ceil(P.hp) + ' / ' + s.maxHp], ['Armour', pc(s.armor)], ['Health per 5s', (s.regen * 5).toFixed(0)], ['Health per kill', s.leech.toFixed(0)], ['Thorns', Math.round(s.thorns)]]], ['Other', [['Move speed', pc(s.move / C.move)], ['Cooldowns', pc(s.cdr)], ['Area of effect', pc(s.area)], ['Resource gain', pc(s.res)], ['Loot rarity', '+' + pc(s.luck)]]]];
  return page(`<div class="one" style="--c:${C.col}"><div class="who"><h3>${C.name}, level ${h.lvl}</h3>${h.lvl < CHAR_MAX ? `<u class="meter"><i style="width:${(h.xp / charNeed(h.lvl) * 100).toFixed(1)}%"></i></u>` : ''}<p class="dim">${at[0]}. ${fmtTime(run.time)}, ${run.kills} slain.</p></div><div class="cols">${cols.map(c => `<section>${cap(c[0])}<table>${c[1].map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table></section>`).join('')}</div></div>`);
};
SCREENS.options = () => {
  const C = CLASSES[Save.d.cls], keys = [['WASD', 'Move'], ['Mouse', 'Aim'], [KEYS.slice(0, 4).join(' '), 'Abilities'], ['Space', 'Dash'], ['R', 'Healing draught'], ['F', 'Use, equip, mine, gather'], ['X  G', 'Salvage or stash loot'], ['Tab', 'This menu'], ['J  U', 'Abilities, gems'], ['C  N', 'Combos, names'], ['P  K', 'Passives, levels'], ['L', 'Quests']];
  return page(`<div class="one"><div class="cols two"><section>${cap('Settings')}${optionsHtml()}${Cloud.note() ? `<p class="dim">${Cloud.note()}</p>` : ''}<div class="acts2"><button class="alt" data-act="files">Save files</button><button class="quiet" data-act="tutorial">Show the tips again</button></div>${Updates.link()}</section><section style="--c:${C.col}">${cap('How to play the ' + C.name)}<ol>${C.loop.map(l => `<li>${l}</li>`).join('')}</ol>${cap('Controls')}${Input.touch ? '<table><tr><th>Left thumb</th><td>Move</td></tr><tr><th>Tap an ability</th><td>Hits the nearest foe</td></tr><tr><th>Slide off a button</th><td>Aim by hand</td></tr></table>' : `<table>${keys.map(k => `<tr><th>${k[1]}</th><td>${k[0]}</td></tr>`).join('')}</table>`}</section></div></div>`);
};

SCREENS.skills = () => {
  const id = Deep.skill, S = SKILLS[id], l = skill(id), xp = Save.d.sk[id] || 0, nx = l < 99 ? XP_AT[l + 1] : xp, part = k => { const lv = skill(k), x = Save.d.sk[k] || 0; return lv >= 99 ? 100 : (x - XP_AT[lv]) / (XP_AT[lv + 1] - XP_AT[lv]) * 100; };
  const unlocks = { mining: TIER_REQ.map((q, i) => [q, 'Mine ' + ORES[i].n]), herbalism: TIER_REQ.map((q, i) => [q, 'Pick ' + HERBS[i].n]), smithing: TIER_REQ.map((q, i) => [q, 'Temper with ' + ORES[i].n]), alchemy: Object.values(TONICS).map(t => [t.lv, t.n]), runecutting: FUSE_AT.map((q, i) => [q, `Fuse rank ${RANKS[i]} gems`]) }[id] || (CLASSES[id] ? SOCKET_AT.map((q, i) => [q, `Gem socket ${i + 1} on every ability`]) : null), T0 = Save.d.task, next = unlocks && unlocks.find(u => u[0] > l);
  return page(split(['Combat', 'Mastery', 'Gathering', 'Craft'].map(gr => cap(gr) + `<div class="pair">${Object.keys(SKILLS).filter(k => SKILLS[k].g === gr).map(k => row('skill:' + k, k === id, SKILLS[k].col, SKILLS[k].n, skill(k), icon(k, SKILLS[k].col))).join('')}</div>`).join(''),
    `<h3>${S.n} <small>level ${l}</small></h3><u class="meter"><i style="width:${part(id).toFixed(1)}%"></i></u><p class="dim">${l < 99 ? `${fmt(nx - xp)} experience to level ${l + 1}` : 'Mastered'}</p><p>${S.how}.</p><p class="up1">${S.gives(skillVal(id))}</p>${next ? `<p class="dim">Level ${next[0]}: ${next[1]}</p>` : ''}
    ${id === 'slayer' && T0 ? `<p>Task: slay ${T0.need} of ${FOES[T0.k].n}. ${T0.n} down.</p>${run && !inHub() ? '' : '<button class="alt" data-act="task">New task for 25 shards</button>'}` : ''}<div class="acts2"><button class="quiet" data-act="relearn">How skill levels work</button></div>`, id, S.col));
};

/* ---------- Passive tree ---------- */
const nodeText = n => n.ks ? `<p class="up1">${n.up}.</p><p class="dn1">${n.dn}.</p>` : `<p>${Object.keys(n.st).map(k => STAT_TXT[k](n.st[k])).join('<br>')}</p>`;
SCREENS.tree = () => {
  const h = hero(), own = new Set(h.tree), st = treeStart(Save.d.cls); own.add(st); const path = new Set(Deep.node ? treePath(Deep.node) : []), n = Deep.node && TREE[Deep.node], C = CLASSES[Save.d.cls]; let lines = '', dots = '';
  for (const id in TREE) for (const t of TREE[id].to) if (id < t) { const a = TREE[id], b = TREE[t], on = own.has(id) && own.has(t), pt = (path.has(id) || own.has(id)) && (path.has(t) || own.has(t)) && (path.has(id) || path.has(t)); lines += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" class="${on ? 'on' : pt ? 'pt' : ''}"/>`; }
  for (const id in TREE) { const q = TREE[id], r = { small: 8.5, note: 15, key: 20, start: 21 }[q.kind], on = own.has(id), can = !on && q.to.some(t => own.has(t)); dots += `<g data-node="${id}" ${q.kind === 'start' ? '' : 'tabindex="0" role="button"'} aria-label="${q.kind === 'start' ? CLASSES[q.cls].name : q.n}" class="nd ${q.kind} ${on ? 'on' : ''} ${can ? 'can' : ''} ${path.has(id) ? 'pt' : ''} ${Deep.node === id ? 'sel' : ''}" style="--c:${q.kind === 'start' ? CLASSES[q.cls].col : q.col}" transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})">${q.kind === 'key' ? `<path d="M0-${r}L${r} 0 0 ${r}-${r} 0z"/>` : `<circle r="${r}"/>`}<circle class="in" r="${r * 0.45}"/></g>`; }
  const names = THEMES.map((t, i) => { const a = (i * 30 - 90) * Math.PI / 180; return `<text x="${(Math.cos(a) * 1055).toFixed(0)}" y="${(Math.sin(a) * 1030 + 10).toFixed(0)}" fill="${t.col}">${t.n}</text>`; }).join('');
  const left = pointsLeft(h), act = !n || n.kind === 'start' ? '' : own.has(n.id) ? (canRefund(n.id) ? '<button class="alt" data-act="unnode">Refund this point</button>' : '<p class="dim">Other points depend on this one.</p>') : path.size && path.size <= left ? `<button class="go" data-act="node">Take for ${path.size} ${path.size > 1 ? 'points' : 'point'}</button>` : `<p class="dim">Needs ${path.size} ${path.size > 1 ? 'points' : 'point'}. You have ${left}.</p>`;
  return page(`<div class="split wide" style="--c:${n ? n.col || C.col : C.col}"><svg id="tree" viewBox="${(Deep.view = Deep.view || treeView()).join(' ')}">${lines}${names}${dots}</svg><div class="pane">${cap(left > 0 ? ptsTxt(left) : 'Next point at level ' + (h.lvl + 1), h.tree.length ? '<button class="quiet" data-act="untree">Refund all</button>' : '')}${n && n.kind !== 'start' ? `<h3>${n.n}${n.kind === 'key' ? ' <small>keystone</small>' : ''}</h3>${nodeText(n)}<div class="acts2">${act}</div>` : `<p class="dim">Pick a node. ${Input.touch ? 'Pinch' : 'Scroll'} to zoom, drag to move.</p><p class="dim">${Object.keys(TREE).length - 6} nodes. ${h.tree.length} taken.</p>`}<div class="treego"><button class="alt" data-act="treeview:all">Whole tree</button><button class="alt" data-act="treeview:home">My start</button></div></div></div>`);
};
/** Zoom with the wheel, pan by dragging, select with a click. */
/** Whole tree on a big screen; on a phone, the part around the hero's start. */
function treeView() { const s = TREE[treeStart(Save.d.cls)], w = Math.min(innerWidth, innerHeight) >= 600 ? 1150 : 760; return [s.x * 2.4 - w / 2, s.y * 2.4 - w * 0.44, w, w * 0.88]; }
/** Step back to see all of it, or return to the hero's own corner. */
const treeAll = () => [-1200, -1130, 2400, 2260];
function bindTree() {
  const svg = document.getElementById('tree'); if (!svg) return; const V = Deep.view || (Deep.view = treeView()); let drag = null; const put = () => svg.setAttribute('viewBox', V.join(' '));
  svg.addEventListener('wheel', e => { e.preventDefault(); const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), k = clamp(e.deltaY > 0 ? 1.15 : 1 / 1.15, 380 / V[2], 2900 / V[2]); V[0] = p.x - (p.x - V[0]) * k; V[1] = p.y - (p.y - V[1]) * k; V[2] *= k; V[3] *= k; put(); }, { passive: false });
  // One finger or the mouse pans, two fingers pinch
  const pts = new Map(), zoomAt = (cx, cy, k0) => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(cx, cy).matrixTransform(m), k = clamp(k0, 300 / V[2], 2900 / V[2]); V[0] = p.x - (p.x - V[0]) * k; V[1] = p.y - (p.y - V[1]) * k; V[2] *= k; V[3] *= k; put(); }; let gap = 0;
  const grab = e => { drag = { x: e.clientX, y: e.clientY, v: V.slice(), k: 1 / svg.getScreenCTM().a, far: !!(drag && drag.far && pts.size > 1) }; };
  svg.addEventListener('pointerdown', e => { if (!pts.size) drag = null; pts.set(e.pointerId, e); grab(e); if (pts.size === 2) { const [a, b] = [...pts.values()]; gap = hypot(a.clientX - b.clientX, a.clientY - b.clientY); drag.far = true; } });
  svg.addEventListener('pointermove', e => { if (!drag || !pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()], d = hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (d > 10 && gap > 10) zoomAt((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2, gap / d); gap = d; return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (hypot(dx, dy) > (Input.touch ? 10 : 5)) { if (!drag.far) try { svg.setPointerCapture(e.pointerId); } catch (x) { /* released */ } drag.far = true; } if (drag.far) { V[0] = clamp(drag.v[0] - dx * drag.k, -1150 - V[2] / 2, 1150 - V[2] / 2); V[1] = clamp(drag.v[1] - dy * drag.k, -1150 - V[3] / 2, 1150 - V[3] / 2); put(); } });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, e => { pts.delete(e.pointerId); if (pts.size) { const q = [...pts.values()][0]; grab(q); drag.far = true; } });
  /** Fingers are wider than nodes: take the closest one within reach. */
  const nearNode = e => { const hit = e.target.closest('[data-node]'); if (hit || !Input.touch) return hit; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), reach = 26 / svg.getScreenCTM().a; let b = null, bd = reach; for (const id in TREE) { const d = hypot(TREE[id].x - p.x, TREE[id].y - p.y); if (d < bd) { bd = d; b = id; } } return b && svg.querySelector(`[data-node="${b}"]`); };
  const choose = g0 => { const id = g0.dataset.node; if (Deep.node === id && !hero().tree.includes(id)) ACT.node(); else { Deep.node = id; Snd.play('ui'); UI.refresh(); } const f = uiEl.querySelector(`[data-node="${id}"]`); if (f && Input.usingPad) f.focus(); };
  svg.addEventListener('click', e => { const far = drag && drag.far; drag = null; const q = nearNode(e); if (q && !far) choose(q); });
  svg.addEventListener('keydown', e => { const q = e.target.closest('[data-node]'); if (q && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); choose(q); } });
}

/* ---------- Class skills: learn, rank up, wear ---------- */
SCREENS.learn = () => {
  const cls = Save.d.cls, h = hero(), left = skillPoints(h), k = kitOf(cls), touch = Input.touch, sch = POOL[Deep.school] ? Deep.school : cls, own = sch === cls, S = CLASSES[sch], C = CLASSES[cls], all = own ? [k[0], ...skillsOf(cls), k[4]] : skillsOf(sch);
  const id = all.includes(Deep.look) ? Deep.look : all.find(q => canLearn(q, h) && !rankOf(q, h)) || all[0]; Deep.look = id;
  const a = ABIL[id], r = rankOf(id, h), born = own && innate(id), step = id === k[4], slot = h.eq.indexOf(id), at = opensAt(id, cls), open = h.lvl >= at;
  const key = q => { const i = q === k[0] ? 0 : q === k[4] ? 4 : h.eq.indexOf(q) + 1; return i || q === k[0] ? touch ? (i === 0 ? 'Attack' : i === 4 ? 'Dash' : 'Button ' + i) : KEYS[i] : ''; };
  const line = q => { const n = rankOf(q, h), A = ABIL[q], w = key(q), lv = opensAt(q, cls); return row('look:' + q, q === id, CLASSES[A.cls].col, A.n, n ? (w ? touch ? w : `<kbd>${w}</kbd>` : 'Rank ' + n) : h.lvl >= lv ? 'New' : 'Level ' + lv, `<canvas data-ab="${q}" ${n ? '' : 'data-off="1"'} width="72" height="72"></canvas>`, n ? '' : 'low'); };
  const cost = !a.cost ? '' : a.cls === cls ? (cls === 'warden' ? '1 charge' : `${a.cost} ${C.res}`) : `a ${a.cls === 'warden' ? 'quarter' : a.cost < 16 ? 'seventh' : a.cost < 25 ? 'fifth' : 'third'} of your ${C.res}`;
  const facts = [cost, a.cd >= 1 ? `${a.cd}s cooldown` : '', step ? '' : r ? `rank ${r} of ${RANK_MAX}` : ''].filter(Boolean).join(', ');
  const schools = `<div class="schools" role="group" aria-label="Class">${[cls, ...Object.keys(CLASSES).filter(q => q !== cls)].map(q => `<button class="${q === sch ? 'on' : ''}" style="--c:${CLASSES[q].col}" data-act="school:${q}" aria-pressed="${q === sch}" aria-label="${CLASSES[q].name}" title="${CLASSES[q].name}">${icon(q, 'currentColor')}</button>`).join('')}</div>`;
  const pane = `<h3>${a.n}${own ? '' : ` <small>${S.name}</small>`}</h3><p>${a.t}</p>${facts ? `<p class="dim">${facts[0].toUpperCase() + facts.slice(1)}</p>` : ''}${!step && r < RANK_MAX ? `<div class="acts2"><button class="go" data-act="learn:${id}" ${canLearn(id, h) ? '' : 'disabled'}>${r ? 'Rank up' : open ? 'Learn' : `Opens at level ${at}`}</button>${r ? `<small>+${Math.round(RANK_DMG * 100)}% damage, ${Math.round(RANK_CD * 100)}% faster</small>` : ''}</div>` : ''}${r && !born ? `<div class="wearon"><span>${touch ? 'Put on button' : 'Put on key'}</span>${[0, 1, 2].map(i => `<button class="slot ${slot === i ? 'on' : ''}" data-act="slotTo:${i}_${id}" aria-pressed="${slot === i}">${touch ? i + 1 : KEYS[i + 1]}</button>`).join('')}</div>` : ''}${born || step ? '' : comboNote(id)}`;
  const note = own ? '' : `<p class="dim note">${h.lvl < BORROW_AT ? `From level ${BORROW_AT} you can learn from any class.` : `Any ${C.name} can learn these. ${{ chrono: 'Slowed foes still take double from them.', warden: 'Charges they would give back become ' + C.res + '.', blight: 'Pools still react with each other.', bell: 'A beat rings while you wear one. Cast on it for 60% more.', lamp: 'Lamps still join with burning thread.', scriv: 'Letters stay on foes for any of these to cash.' }[sch]}`}</p>`;
  return page(split(cap(h.lvl < 2 ? 'Reach level 2 to learn a skill' : left > 0 ? ptsTxt(left) : 'Next point at level ' + (h.lvl + 1), Object.keys(h.sk).length ? '<button class="quiet" data-act="unlearn">Refund all</button>' : '') + schools + cap(own ? S.name + ', your class' : S.name) + all.map(line).join('') + note, pane, id, CLASSES[a.cls].col));
};

/* ---------- Support gems ---------- */
SCREENS.gems = () => {
  const cls = Save.d.cls, C = CLASSES[cls], h = hero(), open = socketsOpen(cls), kit = kitOf(cls).slice(0, 4); if (!kit[Deep.ab]) Deep.ab = 0; const ab = Deep.ab, slot = Math.min(Deep.slot, open - 1), cur = h.gems[ab][slot];
  const bag = Object.keys(GEMS).flatMap(id => (Save.d.bag[id] || []).map((n, i) => [id, i + 1, n]).filter(q => q[2] > 0)).sort((a, b) => b[1] - a[1]), fits = bag.filter(q => gemFits(cls, ab, q[0]) && !h.gems[ab].some((g0, i) => g0 && i !== slot && g0[0] === q[0])), rest = bag.filter(q => !fits.includes(q));
  const fuse = (id, r, n) => r < 5 && n >= 3 ? skill('runecutting') >= FUSE_AT[r - 1] ? `<button class="alt" data-act="gfuse:${id}_${r}">Fuse 3</button>` : `<small>Fuse at Runecutting ${FUSE_AT[r - 1]}</small>` : '';
  const gem = ([id, r, n], ok) => { const G = GEMS[id]; return `<div class="line" style="--c:${G.col}"><div><b><i class="gm"></i>${G.n} ${RANKS[r - 1]}${n > 1 ? ` ×${n}` : ''}</b><span>${G.t(G.v(r))}</span></div>${fuse(id, r, n)}${ok ? `<button class="alt" data-act="gput:${id}_${r}">Set</button>` : ''}</div>`; };
  const list = kit.map((q, i) => !q ? `<div class="abl low"><span>Empty ${Input.touch ? 'button' : KEYS[i]}</span><button class="quiet" data-act="page:learn">Choose a skill</button></div>` : `<div class="abl ${i === ab ? 'sel' : ''}"><canvas data-ab="${q}" width="72" height="72"></canvas><span>${ABIL[q].n}</span><p>${SOCKET_AT.map((lv, s) => { const g0 = h.gems[i][s]; return s >= open ? '' : `<button class="sock ${i === ab && s === slot ? 'sel' : ''}" style="--c:${g0 ? GEMS[g0[0]].col : 'transparent'}" data-act="gsock:${i}_${s}" aria-label="${g0 ? GEMS[g0[0]].n : 'Empty socket'}"><i class="gm"></i></button>`; }).join('')}</p></div>`).join('') + (open < SOCKET_AT.length ? `<p class="dim note">Next socket at ${SKILLS[cls].n} ${SOCKET_AT[open]}</p>` : '');
  const pane = `<h3>${ABIL[kit[ab]].n} <small>socket ${slot + 1}</small></h3>${cur ? `<div class="line on" style="--c:${GEMS[cur[0]].col}"><div><b><i class="gm"></i>${GEMS[cur[0]].n} ${RANKS[cur[1] - 1]}</b><span>${GEMS[cur[0]].t(GEMS[cur[0]].v(cur[1]))}</span></div><button class="alt" data-act="gout">Remove</button></div>` : ''}${fits.length ? cap(cur ? 'Swap for' : 'Gems that fit') + fits.map(q => gem(q, true)).join('') : `<p class="dim">${bag.length ? 'None of your loose gems fit here.' : 'No loose gems. Elites, chests and guardians drop them.'}</p>`}${rest.length ? `<button class="quiet more" data-act="more">${Deep.more ? 'Hide' : 'Show'} ${rest.length} other ${rest.length > 1 ? 'gems' : 'gem'}</button>${Deep.more ? rest.map(q => gem(q, false)).join('') : ''}` : ''}`;
  return page(split(list, pane, ab + '_' + slot, C.col));
};

/* ---------- Forge and stash ---------- */
const forgeItems = () => { const h = hero(); return [...SLOTS.map(s => ({ it: h.gear[s], w: s, key: 'g' + s })), ...Save.d.stash.map((it, i) => ({ it, key: 's' + i }))]; };
const selItem = () => { const q = forgeItems().find(f => f.key === Deep.sel); return q && q.it ? q : null; };
/** One crafting material as a line: what it does, how many are left. */
const craftRow = (act, col, name, text, have, ok) => `<button class="line" style="--c:${col}" data-act="${act}" ${ok ? '' : 'disabled'}><div><b>${name}</b><span>${text}</span></div><em>${have}</em></button>`;
SCREENS.forge = () => {
  const list = forgeItems(), h = hero(); if (!selItem()) { const f = list.find(q => q.it); Deep.sel = f ? f.key : null; }
  const q = selItem(), it = q && q.it; if (it && Deep.aff >= it.stats.length) Deep.aff = 1; const notMine = i => i.cls && i.cls !== Save.d.cls, jw = jewels(), roomy = it && (it.sock || 0) > (it.jew || []).length, mode = !it || (Deep.mode === 'jewel' && !roomy) ? 'item' : Deep.mode;
  const line = f => f.it ? row('item:' + f.key, Deep.sel === f.key, RARITY[f.it.rar].col, shortName(f.it), notMine(f.it) ? CLASSES[f.it.cls].name : f.it.slot + (!f.w && f.it.score > itemScore(h.gear[f.it.slot]) ? ' <i class="up1">▲</i>' : '')) : '';
  let act = '';
  if (it) {
    if (mode === 'item') { const old = !q.w && h.gear[it.slot], d = q.w || notMine(it) ? [] : deltas(it, old); act = `<div class="acts2">${q.w ? '<button class="alt" data-act="unequip">Move to stash</button>' : `<button class="go" data-act="wear" ${notMine(it) ? 'disabled' : ''}>${notMine(it) ? 'Wrong class' : 'Equip'}</button><button class="alt" data-act="scrapit">Salvage</button>`}</div>${d.length ? cap('Compared with what you wear') + `<ul class="delta">${d.map(x => `<li class="${x[2] ? 'up1' : 'dn1'}"><span>${x[0]}</span>${x[1]}</li>`).join('')}</ul>` : ''}`; }
    else if (it.cor) act = '<p class="dn1">Corrupted items cannot be changed.</p>';
    else if (mode === 'craft') act = Object.keys(CRAFT).map(k => { const M = MATS[k], c = craftCost(k, it), ok = mat(k) >= c && CRAFT[k].can(it); return craftRow('craft:' + k, M.col, M.n, k === 'ash' ? 'Scrapes away the affix picked below.' : M.t, c > 1 ? `${mat(k)} of ${c}` : mat(k), ok) + (k === 'ash' && it.stats.length > 1 ? `<div class="affs">${it.stats.slice(1).map((a, i) => `<button class="${Deep.aff === i + 1 ? 'on' : ''}" data-act="aff:${i + 1}">${STATS[a[0]][0]}</button>`).join('')}</div>` : ''); }).join('');
    else if (mode === 'temper') act = `<p class="dim">Tempering raises an item up to +20%. Each blow uses 2 ore and 3 scrap. You have ${mat('scrap')} scrap.</p>` + ORES.map((o, t) => craftRow('temper:' + t, o.col, o.n, skill('smithing') < TIER_REQ[t] ? `Needs Smithing ${TIER_REQ[t]}` : `+${temperGain(t)}%`, mat('ore' + t), canTemper(it, t))).join('');
    else act = Object.keys(JEWELS).flatMap(k => (jw[k] || []).map((n, z) => n ? craftRow(`jewel:${k}_${z}`, JEWELS[k].col, `${JEWEL_Q[z]} ${JEWELS[k].n}`, `+${Math.round(JEWELS[k].v * (z + 1))}${STATS[JEWELS[k].s][5] ? '%' : ''} ${STATS[JEWELS[k].s][0]}`, n, true) : '')).join('') || '<p class="dim">No jewels. Ore veins sometimes hold them.</p>';
  }
  const pane = it ? `${itemHtml(it, it.slot, mode === 'craft')}${Deep.msg ? `<p class="up1 msg">${esc(Deep.msg)}</p>` : ''}${chips('mode', mode, [['item', 'Item'], ['craft', 'Craft'], ['temper', 'Temper'], ...(roomy ? [['jewel', 'Jewels']] : [])])}${act}` : '<p class="dim">Nothing to work on yet. Gear you find can be sent here from the field.</p>';
  return page(split(cap('Worn') + list.slice(0, 5).map(line).join('') + cap(`Stash ${Save.d.stash.length} / ${STASH_MAX}`, Save.d.stash.some(s => s.rar < 2) ? '<button class="quiet" data-act="junk">Salvage common and rare</button>' : '') + (list.slice(5).map(line).join('') || '<p class="dim note">Empty</p>'), pane, Deep.sel + mode, it ? RARITY[it.rar].col : undefined));
};

SCREENS.brew = () => {
  const id = TONICS[Deep.tonic] ? Deep.tonic : Object.keys(TONICS)[0], t = TONICS[id], own = Save.d.tonics[id] || 0, low = skill('alchemy') < t.lv, have = mat('herb' + t.h), col = k => HERBS[TONICS[k].h].col;
  return page(split(cap('Alchemy ' + skill('alchemy')) + Object.keys(TONICS).map(k => { const T1 = TONICS[k], n = Save.d.tonics[k] || 0, lo = skill('alchemy') < T1.lv; return row('tonic:' + k, k === id, col(k), T1.n, Save.d.sip === k && n ? 'Ready' : lo ? 'Level ' + T1.lv : n ? '×' + n : '', '', lo ? 'low' : ''); }).join(''),
    `<h3>${t.n}</h3><p class="up1">${t.t(tonicVal(id))}</p><p class="dim">${low ? `Needs Alchemy ${t.lv}.` : `Uses 3 ${HERBS[t.h].n}. You have ${have}.`}</p><div class="acts2"><button class="go" data-act="brewit:${id}" ${canBrew(id) ? '' : 'disabled'}>Brew</button>${own ? `<button class="alt" data-act="sip:${id}">${Save.d.sip === id ? 'Put back' : 'Pack for the road'}</button>` : ''}</div>${own ? `<p class="dim">You have ${own}.${Save.d.sip === id ? ' You will drink it when you next set out.' : ''}</p>` : ''}`, id, col(id)));
};

/* ---------- Actions ---------- */
/** Apply a change: save it, refresh live stats if a run is on, and redraw. */
function changed(snd = 'equip') { if (run && P && P.st) { const m = P.st.maxHp; computeStats(); if (P.st.maxHp > m) P.hp += P.st.maxHp - m; } Save.write(); Snd.play(snd); UI.refresh(); }
const pair = v => { const i = v.lastIndexOf('_'); return [v.slice(0, i), +v.slice(i + 1)]; };
Object.assign(ACT, {
  page(p) { Deep.msg = ''; Deep.more = false; Snd.play('ui'); UI.show(p); },
  back() { Snd.play('ui'); if (run) UI.hide(); else UI.show('hub'); },
  gear(k) { Deep.gear = k; Snd.play('ui'); UI.refresh(); }, look(k) { Deep.look = k; Snd.play('ui'); UI.refresh(); }, tonic(k) { Deep.tonic = k; Snd.play('ui'); UI.refresh(); }, mode(k) { Deep.mode = k; Deep.msg = ''; Snd.play('ui'); UI.refresh(); }, mmode(k) { Deep.mmode = k; Deep.msg = ''; Snd.play('ui'); UI.refresh(); }, basin(k) { Deep.basin = k; Snd.play('ui'); UI.refresh(); }, more() { Deep.more = !Deep.more; Snd.play('ui'); UI.refresh(); },
  skill(k) { Deep.skill = k; Snd.play('ui'); UI.refresh(); },
  task() { if (Save.d.shards < 25) { Snd.play('deny'); return; } Save.d.shards -= 25; newTask(); changed('buy'); },
  treeview(k) { Deep.view = k === 'all' ? treeAll() : treeView(); Snd.play('ui'); UI.refresh(); },
  node() { const p = treePath(Deep.node); if (!p.length || p.length > pointsLeft()) { Snd.play('deny'); return; } hero().tree.push(...p); changed('buy'); },
  unnode() { if (!canRefund(Deep.node)) return; const h = hero(); h.tree = h.tree.filter(k => k !== Deep.node); changed('ui'); },
  untree() { hero().tree = []; changed('ui'); },
  school(k) { Deep.school = k; Deep.look = null; Snd.play('ui'); UI.refresh(); const b = uiEl.querySelector(`[data-act="school:${k}"]`); if (b && Input.usingPad) b.focus(); },
  learn(id) { if (learn(id)) changed('level'); else Snd.play('deny'); },
  slotTo(v) { const i = +v[0], id = v.slice(2), h = hero(); if (wear(Save.d.cls, i, h.eq[i] === id ? null : id)) changed('ui'); },
  unlearn() { unlearn(Save.d.cls); changed('ui'); },
  gsock(v) { const [a, s] = pair(v); Deep.ab = +a; Deep.slot = s; Snd.play('ui'); UI.refresh(); },
  gput(v) { const [id, r] = pair(v); if (socketGem(Save.d.cls, Deep.ab, Math.min(Deep.slot, socketsOpen(Save.d.cls) - 1), id, r)) changed(); },
  gout() { unsocket(Save.d.cls, Deep.ab, Math.min(Deep.slot, socketsOpen(Save.d.cls) - 1)); changed('ui'); },
  gfuse(v) { const [id, r] = pair(v); if (fuseGem(id, r)) changed('mythic'); },
  item(k) { Deep.sel = k; Deep.msg = ''; Deep.aff = 1; Snd.play('ui'); UI.refresh(); },
  aff(i) { Deep.aff = +i; Snd.play('ui'); UI.refresh(); },
  craft(k) { const q = selItem(); if (!q) return; const r = craft(k, q.it, Deep.aff); if (!r) return; Deep.msg = r === true ? '' : r; changed(k === 'sigil' ? 'boom' : 'clank'); },
  temper(t) { const q = selItem(); if (q && temper(q.it, +t)) changed('clank'); },
  jewel(v) { const [k, z] = pair(v), q = selItem(); if (q && setJewel(q.it, k, z)) changed('drop'); },
  wear() { const q = selItem(), h = hero(); if (!q || q.w || (q.it.cls && q.it.cls !== Save.d.cls)) return; const i = +q.key.slice(1), old = h.gear[q.it.slot]; h.gear[q.it.slot] = q.it; if (old) Save.d.stash[i] = old; else Save.d.stash.splice(i, 1); Deep.sel = 'g' + q.it.slot; changed(); },
  unequip() { const q = selItem(); if (!q || !q.w) return; if (!toStash(q.it)) { Snd.play('deny'); return; } delete hero().gear[q.w]; Deep.sel = 's' + (Save.d.stash.length - 1); changed(); },
  scrapit() { const q = selItem(); if (!q || q.w) return; Save.d.stash.splice(+q.key.slice(1), 1); Save.d.shards += scrapItem(q.it); Deep.sel = null; changed('crate'); },
  junk() { const keep = []; for (const s of Save.d.stash) if (s.rar < 2) Save.d.shards += scrapItem(s); else keep.push(s); Save.d.stash = keep; Deep.sel = null; changed('crate'); },
  brewit(id) { if (brew(id)) { if (!Save.d.sip) Save.d.sip = id; changed('glass'); } },
  sip(id) { Save.d.sip = Save.d.sip === id ? null : id; changed('ui'); }
});
{ const cls = ACT.cls; ACT.cls = k => { Deep.sel = Deep.node = Deep.look = Deep.school = null; Deep.view = null; Deep.quest = null; if (k !== Save.d.cls) Snd.play('raise'); Deep.more = false; Deep.ab = Deep.slot = 0; cls(k); }; }

