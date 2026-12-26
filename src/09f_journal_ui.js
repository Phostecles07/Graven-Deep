/* =====================================================================
   9f. JOURNAL UI: quests and pop-up lessons
   ===================================================================== */
DEEP.push('quests'); ICON.quest = 'M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2zM6 19a2 2 0 0 1 2-2h11M10 7h5M10 11h5';
TABS.splice(3, 0, ['quest', 'Quests', 'quest', [['quests', 'Quests']]]);
SCREENS.quests = () => {
  const h = questBook(), c = camp(), open = questsOpen(h), done = Object.keys(QUESTS).filter(id => h.qd[id]), T0 = Save.d.task, all = ['story', ...open, ...(T0 ? ['slayer'] : []), ...done], id = all.includes(Deep.quest) ? Deep.quest : open.find(q => questReady(q, h)) || 'story', follow = h.follow && open.includes(h.follow) ? h.follow : 'story';
  const pin = q => q === follow ? '<i class="pin" title="Shown while you play"></i>' : '';
  const list = cap('Story') + row('quest:story', id === 'story', '#ffd89a', c.a >= AREAS.length ? 'The story is told' : c.began ? `Chapter ${AREAS[c.a].ch + 1}: ${CHAPTERS[AREAS[c.a].ch].t}` : 'Not yet begun', pin('story'))
    + (open.length ? cap('Asked of you') + open.map(q => row('quest:' + q, id === q, questReady(q, h) ? '#ffd66b' : '#c3b8a7', QUESTS[q].n, pin(q) + (questReady(q, h) ? '<b class="pts">Collect</b>' : `${questCount(q, h)} / ${QUESTS[q].need}`))).join('') : '')
    + (T0 ? cap('Slayer') + row('quest:slayer', id === 'slayer', SKILLS.slayer.col, FOES[T0.k].n, `${T0.n} / ${T0.need}`) : '')
    + (done.length ? cap('Done') + done.map(q => row('quest:' + q, id === q, '#8b857b', QUESTS[q].n, '', '', 'low')).join('') : '');
  const meter = (n, m) => `<u class="meter"><i style="width:${n / m * 100}%"></i></u>`, trackBtn = id === follow ? '<span class="dim">Shown while you play</span>' : `<button class="alt" data-act="follow:${id}">Show while playing</button>`; let pane;
  if (id === 'story') {
    const past = AREAS.slice(0, c.a), e = epiCount(c); pane = `<h3>${c.a < AREAS.length ? (c.began ? AREAS[c.a].n : 'Graven Deep') : 'The last stone'}</h3><p>${esc(storyGoal())}.</p><p class="dim">${esc(!c.began ? 'You have just stood up, and you do not know your name.' : c.a < AREAS.length ? CHAPTERS[AREAS[c.a].ch].p[0] : 'You came to the bottom, and you chose.')}</p><div class="acts2">${trackBtn}</div>${cap('On the way down', `${e} of ${EPITAPHS.length} epitaphs`)}<ol class="path">${AREAS.map((A, i) => `<li class="${i < c.a ? 'did' : i === c.a && c.began ? 'here' : 'low'}">${i <= c.a || c.done ? A.n : 'Further down'}</li>`).join('')}</ol>`;
  } else if (id === 'slayer') pane = `${face(T0.k)}<h3>Slay ${T0.need} of ${FOES[T0.k].n}</h3>${meter(T0.n, T0.need)}<p>${T0.n} down so far.</p><p class="dim">Every task raises Slayer and pays shards, a gem and materials. A new one follows at once.</p>`;
  else {
    const Q = QUESTS[id], n = h.qd[id] ? Q.need : questCount(id, h), ready = questReady(id, h);
    pane = `<div class="asker">${face('npc_' + Q.who)}<div><h3>${Q.n}</h3><p class="dim">${PEOPLE[Q.who]}</p></div></div><p class="ask">${esc(Q.ask)}</p><p>${Q.goal}${Q.need > 1 ? `: ${n} of ${Q.need}` : ''}</p>${meter(n, Q.need)}${h.qd[id] ? '' : `<p class="dim">${Q.where}</p>`}<p class="${h.qd[id] ? 'dim' : 'up1'}">${h.qd[id] ? 'Collected: ' : 'Reward: '}${payText(Q.pay).join(', ')}</p>${h.qd[id] ? '' : `<div class="acts2">${ready ? `<button class="go" data-act="claim:${id}" data-main>Collect</button>` : trackBtn}</div>`}`;
  }
  return page(split(list, pane, id, id === 'story' ? '#ffd89a' : id === 'slayer' ? SKILLS.slayer.col : '#c3b8a7'));
};

/** A framed picture of someone: a model name, drawn live by drawFaces. */
const face = (who, cls = '') => `<canvas class="face ${cls}" data-face="${who}" width="224" height="224" aria-hidden="true"></canvas>`;

/* ---------- Lessons: they stay until they are answered ---------- */
SCREENS.tip = () => {
  const D = LESSONS[Tips.id], pages = D.pages, S = pages ? pages[Tips.page] : D, last = !pages || Tips.page === pages.length - 1, way = Input.touch ? 'touch' : Input.usingPad ? 'pad' : 'keys', sk = S.sk && SKILLS[S.sk];
  return `<div class="tip" role="dialog" aria-modal="true" aria-label="${S.t}" style="--c:${sk ? sk.col : '#ffd89a'}">${face(S.art === 'hero' ? lookOf(Save.d.cls) : S.art)}<div class="tiptext">${pages ? `<p class="count">${D.t}, ${Tips.page + 1} of ${pages.length}</p>` : ''}<h2>${S.t}${sk ? ` <small>level ${skill(S.sk)}</small>` : ''}</h2>${S.p(way).map(q => `<p>${q}</p>`).join('')}</div>
    <footer>${pages && Tips.page ? '<button class="quiet" data-act="tipback">Back</button>' : `<button class="quiet" data-act="tipoff">${pages ? 'Skip this' : 'Turn off tips'}</button>`}<i></i>${last && S.go ? `<button class="alt" data-act="tipok">Later</button><button class="go" data-act="tipgo" data-main>${S.go[0]}</button>` : `<button class="go" data-act="tipok" data-main>${last ? 'Got it' : 'Next'}</button>`}</footer></div>`;
};
/** Ignore presses that were already on their way when the lesson appeared. */
const tipFresh = () => performance.now() - Tips.at < 350;
function tipDone(then) { Save.d.tut[Tips.id] = 1; Save.write(); Snd.play('ui'); if (then) UI.show(then); else if (run) UI.hide(); else UI.show('skills'); }
Object.assign(ACT, {
  quest(k) { Deep.quest = k; Snd.play('ui'); UI.refresh(); }, follow(k) { questBook().follow = k === 'story' ? null : k; changed('ui'); },
  claim(k) { if (claimQuest(k)) changed('level'); },
  tipok() { if (tipFresh()) return; const D = LESSONS[Tips.id]; if (D.pages && Tips.page < D.pages.length - 1) { openLesson(Tips.id, Tips.page + 1); Tips.at = 0; return; } tipDone(); },
  tipback() { openLesson(Tips.id, Tips.page - 1); Tips.at = 0; },
  tipgo() { if (tipFresh()) return; const D = LESSONS[Tips.id], S = D.pages ? D.pages[Tips.page] : D; Deep.school = null; tipDone(S.go[1]); },
  tipoff() { if (tipFresh()) return; if (!LESSONS[Tips.id].pages) { Save.d.tut.off = 1; Tips.q.length = 0; } tipDone(); },
  relearn() { openLesson('levels'); Tips.at = 0; },
  tutorial() { Save.d.tut = {}; Tips.q.length = 0; Save.write(); Snd.play('ui'); toast('Tips will appear again as you play', '#ffd89a', 3); UI.refresh(); }
});
