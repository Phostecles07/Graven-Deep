/* =====================================================================
   9r. EVENTS UI: what a shrine offers to teach
   ===================================================================== */
SCREENS.lesson = () => {
  const ev = eventHere('shrine'); return `<div class="wrap narrow"><h2>The stone will teach you one thing</h2><p class="lead">You earned ${Math.round(ev.share * 100)}% of what it knows.</p><div class="boons">${ev.offer.map((id, i) => {
    const S = SKILLS[id], xp = lessonXp(ev, id), a = skill(id), b = levelOf((Save.d.sk[id] || 0) + xp); return `<button class="boon" data-act="lesson:${id}" ${i ? '' : 'data-main'}><span class="ic">${icon(id, S.col)}</span><strong>${S.n}</strong><p class="up1">${fmt(xp)} experience</p><p>${b > a ? `Level ${a} to ${b}` : `Level ${a}`}</p>${Input.touch ? '' : `<kbd>${i + 1}</kbd>`}</button>`; }).join('')}</div></div>`;
};
ACT.lesson = id => {
  const ev = eventHere('shrine'); if (!ev || !ev.offer || !ev.offer.includes(id)) return; giveSkill(id, training(id, 5) * ev.share); delete ev.offer; ev.done = 1; UI.hide();
  const p = L.props.find(q => q.go === 'ring'); if (p) { p.kind = 'ringdone'; p.use = null; burst(p.x, p.y, SKILLS[id].col, 40, 260, 3, 1, -120); } Snd.play('mythic'); Save.write();
};
