/* =====================================================================
   2o. THE UNWRITTEN: who it is, what its key costs, and what it leaves
   It is a keeper like the Lords (e.lord is 'unwritten'), but it stands outside LORDS and LORD_KEYS, so nothing that counts to four finds it.
   ===================================================================== */
const PAGE_COL = '#eee9dc';
/** Forms of the same thing. LAST opens with four Fragments. LAST_FULL opens when all four names are cut into the key: twice the health, a third harder, a fifth faster, two borrowed attacks at once. */
const LAST = { n: 'The Unwritten', full: 'The Unwritten', lord: 'unwritten', test: 'all of it', room: 'The Unused Page', place: 8, x: 0, y: 0, art: 'unwritten', hp: 420, r: 42, spd: 66, bite: 0.3, ult: 'page', atk: [['taken', 'cone', 'taken', 'radial'], ['borrow', 'borrow2'], ['borrow', 'blink', 'lines', 'borrow2', 'radial']], words: ['It has read the others', 'It has reached the edge of the page'] };
const LAST_FULL = Object.assign({}, LAST, { n: 'The Unwritten, Read Aloud', full: 'The Unwritten, Read Aloud', art: 'unwritten2', hp: LAST.hp * 2, bite: 0.4, uber: 1, ult: 'own' });
for (const [o, v] of [[LORDS, LAST], [LORD_BITS, { scrap: '', frag: '', col: PAGE_COL }]]) Object.defineProperty(o, 'unwritten', { value: v, enumerable: false });
/** depth: how deep a name must be cut before the key will take it. cost: Name Chisels a cut. pay: Soul Shards when it falls, plain and in full. */
const LAST_KEY = { depth: 3, cost: 1, entries: 3, pay: [300, 800] };
/** The fight. hold: seconds a skill is gone. rest: seconds between thefts. pace: how much faster in full. */
const PAGE = { hold: 12, rest: 2.2, pace: 1.2, mend: 0.2, fire: 150, frost: 2.7, close: 60, closeFull: 48, back: 0.45, eat: 0.03, least: 170 };
Object.assign(MATS, { firstink: { n: 'First Ink', col: '#7d8cff', t: 'One Over-Carving is sure to hold. Only the Unwritten, with all four names on its key, leaves this.' } });
Object.assign(ULTRAS, {
  page: { n: 'The Unused Page', slot: 'relic', lord: 'unwritten', up: 'You can wear 2 extra borrowed skills, for 5 worn skills in all', dn: 'The outer ring of your passive tree stops working', say: 'There was room for one more line. There always was.' },
  own: { n: 'Your Own Name', slot: 'ring', lord: 'unwritten', uber: 1, up: 'You keep two Oaths at once, each with all four of its notables', dn: 'Your keystones stop working, and you cannot carry a great name', say: 'It is spelled the way you thought.' }
});
Object.assign(LESSONS, {
  l_unwritten: { t: 'The Unwritten', art: 'boss_unwritten', p: () => ['It takes one of the skills you wear, uses it on you, and gives it back after a while. Staggering it gives the skill back at once.', 'Then it fights the way the four Lords did, in the order you beat them. When the frost comes, stand by the fire it leaves.', 'At the end it rubs out what you can see, from the edges in. Each stagger writes some of it back.'] },
  lastkey: { t: 'Four pieces', art: 'npc_tobin', p: () => ['You have a Fragment from each of the four. Tobin has turned them over all morning, and they only fit together one way. It is a key.', 'There is a smooth place in the middle of the wall where he always thought the masons had stopped. They had not stopped.'], go: ['To the Atlas', 'atlas'] }
});
/** Told once, when it first falls, and once when it falls with the names on the key. */
const LAST_SAID = [
  [['', 'It does not die the way the others did. It stops, like a sentence, and there is nobody there.'], ['tobin', 'I went to write down what you did. I had the date and everything. Then I could not think what to call it.'], ['tobin', 'So I left a line empty. You can fill it in, when you know.']],
  [['', 'You read the four names out before you turned the key. It had to stand still and listen.'], ['hessel', 'It left ink. Do you see? It never wrote a word in all that time, and it was carrying ink.'], ['hessel', 'Cut something with it. Something that will hold.']]
];
