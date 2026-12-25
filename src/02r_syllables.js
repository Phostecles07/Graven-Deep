/* =====================================================================
   2r. FORGOTTEN SYLLABLES AND TRUE WORDS: letters off the scraped walls
   A Syllable is a material, Save.d.mat.syl_<key>, and does something alone in a socket. The right ones in the right order,
   filling every socket of a clean Common item, are a True Word. Tiers 3 and 4 have chase: 1, so they are only carried until banked.
   See 04o_syllables.js. Saves hold these keys, so never rename one.
   ===================================================================== */
/** say: the letters. t: tier. st: [stat, value], adding up. up: a rule, which does not. to: what three of it are forged into. */
const SYLS = {
  r: { say: 'R', t: 1, to: 'in', st: ['dmg', 12] }, le: { say: 'LE', t: 1, to: 'ha', st: ['hp', 30] }, m: { say: 'M', t: 1, to: 'is', st: ['armor', 4] },
  in: { say: 'IN', t: 2, to: 'mar', st: ['cdr', 6] }, ha: { say: 'HA', t: 2, to: 'ed', st: ['regen', 14] }, is: { say: 'IS', t: 2, to: 'er', st: ['area', 11] },
  mar: { say: 'MAR', t: 3, to: 'va', up: 'For 3 seconds after a Perfect Dodge, 6% of the damage you deal heals you' },
  ed: { say: 'ED', t: 3, to: 'row', up: 'Nothing can stun or slow you, and being hit does not stop you mining or gathering' },
  er: { say: 'ER', t: 3, to: 'os', up: 'Slaying an elite makes your skills ready at once' },
  va: { say: 'VA', t: 4, up: '+1 to all skill ranks' },
  row: { say: 'ROW', t: 4, up: 'Your skills have a 20% chance to be cast twice' },
  os: { say: 'OS', t: 4, up: 'No single blow can take more than 35% of your health' }
};
const SYL_KEYS = Object.keys(SYLS), SYL_TIER = ['', 'I', 'II', 'III', 'IV'], SYL_COL = ['', '#b9b4aa', '#8fd6d0', '#ff9f5a', '#ffd84a'];
/** Numbers behind the rules above and the Words below. */
const SYL = { leech: 0.06, leechFor: 3, twin: 20, blow: 0.35 };
/** What one forging takes besides three alike, by the tier it starts from: which ore and how many, and how much Bone Dust. */
const SYL_FORGE = [null, { ore: 1, n: 5, dust: 1 }, { ore: 2, n: 5, dust: 2 }, { ore: 3, n: 5, dust: 3 }];
/** How much likelier than a chase currency one is, twice that in the Pit, and how they share it: the weight of each tier at map tier 1 and at 16. */
const SYL_RATE = 6, SYL_ODDS = [null, [88, 68], [12, 24], [0, 6.5], [0, 1.5]];
for (const k of SYL_KEYS) { const S = SYLS[k]; MATS['syl_' + k] = { n: `Syllable ${S.say}`, col: SYL_COL[S.t], syl: k, ...(S.t > 2 ? { chase: 1 } : {}), t: S.up ? S.up + '.' : `+${S.st[1]}${STATS[S.st[0]][5] ? '%' : ''} ${STATS[S.st[0]][0]}.` }; }

const WORD_COL = '#9ff0d0';
/** of: the Syllables in order. on: the gear it can wake in. st: stats it brings, as strong as a perfect Epic affix. up, dn: what it does and what it costs. */
const WORDS = {
  hale: { n: 'Hale', of: ['ha', 'le'], on: ['helm', 'armor'], st: ['hp', 'armor'], up: 'Half of any healing past your full health becomes a ward, up to 30% of your health' },
  vale: { n: 'Vale', of: ['va', 'le'], on: ['armor', 'ring'], st: ['hp', 'cdr'], up: 'A blow that leaves you below 35% health heals you for 25% of it and holds every foe nearby for 3 seconds. Once in 40 seconds' },
  marrow: { n: 'Marrow', of: ['mar', 'row'], on: ['ring', 'relic'], st: ['dmg', 'hp'], up: 'Your skills cost no resource and deal 35% more damage', dn: 'Each one costs 4% of your health' },
  isham: { n: 'Isham', of: ['is', 'ha', 'm'], on: ['helm', 'relic'], st: ['hp', 'regen', 'cdr'], up: 'You carry 2 more Healing Draughts. Drinking one makes your skills ready and gives 40% more damage for 6 seconds' },
  edrin: { n: 'Edrin', of: ['ed', 'r', 'in'], on: ['weapon'], st: ['dmg', 'aspd', 'crit'], up: 'Your basic attacks deal 60% more damage, and their crits take half a second off every skill cooldown' },
  merrow: { n: 'Merrow', of: ['m', 'er', 'row'], on: ['ring', 'relic'], st: ['dmg', 'crit', 'area'], up: 'Your hits chill. A chilled foe bursts when it dies, and the burst chills everyone it reaches' },
  varrow: { n: 'Varrow', of: ['va', 'r', 'row'], on: ['helm', 'armor'], st: ['hp', 'move', 'area'], up: 'Your dash has a second charge, passes through walls, and leaves a burning thread behind it' },
  osmer: { n: 'Osmer', of: ['os', 'm', 'er'], on: ['weapon'], st: ['dmg', 'crit', 'critDmg'], up: 'Every skill you use also sets off your carved names, as if it were an attack and a dash. Over-Carved names work at full strength', dn: 'The Weight of Names is always 100' }
};
const WORD = { ward: 0.3, over: 0.5, low: 0.35, heal: 0.25, hold: 3, rest: 40, blood: 0.04, bone: 1.35, sips: 2, drunk: 1.4, drunkFor: 6, basic: 1.6, cut: 0.5, burst: 38, thread: 14, threadFor: 3 };
const spelt = l => l.map(k => SYLS[k].say).join(' ');

/** Each Syllable is a stone scraped twice and a voice: lower and longer the higher its tier. */
SYL_KEYS.forEach((k, i) => { const t = SYLS[k].t, f = [196, 220, 262][i % 3] * (t > 2 ? 1 : 1.5); SOUNDS['c_syl_' + k] = s => { s.noise(0.2, 1700, 3000, 0.16, 'bandpass', 4); s.noise(0.16, 2900, 1500, 0.13, 'bandpass', 4, 0.2); s.tone(f, f * 0.98, 0.35 + t * 0.3, 'triangle', 0.2, 0.34); s.tone(f * 1.5, f * 1.49, 0.3 + t * 0.25, 'sine', 0.1, 0.4); if (t > 2) { s.tone(f / 2, f / 2, 1.6, 'sine', 0.24, 0.34); s.tone(f * 3, f * 3, 1.1, 'sine', 0.06, 0.6); } }; });
SOUNDS.word = s => { s.tone(65, 65, 2.4, 'sine', 0.4); [196, 294, 392, 587, 784].forEach((f, i) => { s.tone(f, f, 1.9 - i * 0.2, 'triangle', 0.13, i * 0.17); s.tone(f * 1.005, f, 1.6, 'sine', 0.06, i * 0.17); }); s.noise(1.4, 500, 5200, 0.1, 'bandpass', 1.5); };
Object.assign(LESSONS, {
  syl: { t: 'A letter off the wall', art: 'npc_hessel', p: () => ['Somebody scraped it out and it did not stay gone. Set it in a socket at the Forge and it does something by itself. It does not come out again.', 'Two or three in the right order, filling every socket of a Common item with nothing carved in it, spell a True Word. The Syllables page under Craft lists them all.', 'Syllables of tier III and IV are not safe until you bank them.'], go: ['See the Syllables', 'syl'] }
});
