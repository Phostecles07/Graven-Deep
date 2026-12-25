/* =====================================================================
   2c. STORY: the campaign's places, people, epitaphs, and the endgame maps
   ===================================================================== */
/**
 * Every area is authored on the four by four room grid: 'x,y type options'.
 * Types: start, fight, elite, boss, treasure, shrine, quiet.
 * Options: r a namestone to rest at, e the epitaph, d the stone-cutter once it is cleared, n:who:talk a person, w:a+b|c the exact waves
 * (a foe name, *count, ! for an elite). Links join neighbours. A gate 'DS' is barred on S's side
 * until it is opened from D, which makes a shortcut back.
 */
const AREAS = [
  { n: 'The Rim', ch: 0, boss: 5, links: 'SA AB BC CD DE CF FG GI GX', gate: 'IA', rooms: {
    S: '0,0 start r n:hessel:hessel1', A: '1,0 fight w:ghoul*4|ghoul*3+mite*3', B: '2,0 fight w:mite*6|ghoul*3+archer', C: '2,1 quiet n:wren:wren1', D: '3,1 elite w:ghoul*3+archer*2|!ghoul+mite*4', E: '3,2 treasure', F: '2,2 fight w:archer*3+ghoul*2|ghoul*4+mite*3', G: '1,2 quiet r', I: '1,1 fight e w:brute|ghoul*4', X: '0,2 boss' } },
  { n: 'The Long Stair', ch: 0, boss: 0, links: 'SA AB BC BD DE EF DG GH HX EI', gate: 'IS', rooms: {
    S: '3,3 start r', A: '2,3 fight w:ghoul*4+archer|mite*6+ghoul*2', B: '2,2 fight', C: '1,2 shrine', D: '2,1 elite', E: '3,1 fight w:archer*4|brute+archer*2', F: '3,0 treasure', G: '1,1 fight', H: '0,1 quiet r n:hessel:hessel2', X: '0,0 boss', I: '3,2 quiet e' } },
  { n: 'The Lamp Rows', ch: 1, boss: 6, links: 'SA AB BE BC CI CD DF FG DH HX', gate: 'ES', rooms: {
    S: '0,3 start r', A: '0,2 fight w:mite*6|pod+mite*4', B: '1,2 fight', C: '1,1 quiet n:edrin:edrin1', D: '2,1 fight w:bloat*3+ghoul*2|pod*2+bloat*2', E: '1,3 quiet e', F: '3,1 elite', G: '3,2 treasure', H: '2,0 quiet r', I: '1,0 shrine', X: '3,0 boss' } },
  { n: 'The Grafting Floor', ch: 1, boss: 1, links: 'SA AB BC BE CD CF FG FH HI IX', gate: 'DE', rooms: {
    S: '3,0 start r', A: '3,1 fight', B: '2,1 fight w:pod*2+ghoul*3|brute+mite*6', C: '1,1 fight', D: '1,0 quiet e', E: '2,0 treasure', F: '1,2 elite', G: '2,2 shrine', H: '0,2 fight w:bloat*4|pod*2+archer*2+bloat*2', I: '0,3 quiet r n:wren:wren2', X: '1,3 boss' } },
  { n: 'The Reading Rooms', ch: 2, boss: 7, links: 'SA AB BC CD DE CF FG CH FI IJ JX', gate: 'GH', rooms: {
    S: '0,0 start r', A: '0,1 fight w:wraith*3|cultist*2+mite*3', B: '1,1 quiet n:pim:pim1', C: '2,1 fight', D: '2,0 fight w:shield*3|cultist*3+shield', E: '3,0 treasure', F: '2,2 elite', G: '3,2 quiet e', H: '3,1 shrine', I: '1,2 fight', J: '1,3 quiet r', X: '0,3 boss' } },
  { n: 'The Struck Line', ch: 2, boss: 2, links: 'SA AB BC BD DE DF FG FH HI IX HJ', gate: 'JA', rooms: {
    S: '3,3 start r', A: '3,2 fight', B: '2,2 fight w:wraith*4|shield*2+cultist*2', C: '2,3 treasure', D: '1,2 fight', E: '1,3 quiet e', F: '1,1 elite', G: '0,1 shrine', H: '2,1 fight', J: '3,1 quiet n:pim:pim2', I: '2,0 quiet r n:wren:wren3', X: '1,0 boss' } },
  { n: 'The Slaking Yard', ch: 3, boss: 8, links: 'SA AB BC AD DE DF FG FH HX', gate: 'GA', rooms: {
    S: '0,1 start r', A: '1,1 fight w:bloat*4|bloat*3+ghoul*4', B: '1,0 fight', C: '2,0 quiet e', D: '1,2 elite', E: '0,2 treasure', F: '2,2 fight d', G: '2,1 shrine', H: '3,2 quiet r n:hessel:hessel3', X: '3,3 boss' } },
  { n: 'Kiln Row', ch: 3, boss: 3, links: 'SA AB BC BD DE DF FG FH HI IX', gate: 'GS', rooms: {
    S: '3,0 start r', A: '2,0 fight w:brute*2|shield*3+bloat*2', B: '1,0 fight', C: '0,0 treasure', D: '1,1 fight w:necro+ghoul*4|cultist*2+bloat*4', E: '0,1 quiet e', F: '2,1 elite', G: '3,1 shrine', H: '2,2 fight', I: '2,3 quiet r n:wren:wren4', X: '1,3 boss' } },
  { n: 'The Black Stair', ch: 4, boss: 9, links: 'SA AB BC CD CE CF FG FH GI IX', gate: 'EA', rooms: {
    S: '0,0 start r', A: '1,0 fight w:wraith*4|wraith*3+shield*2', B: '2,0 fight', C: '2,1 elite', D: '3,1 treasure', E: '1,1 quiet e', F: '2,2 fight w:necro+brute|cultist*4+shield*2', G: '1,2 fight', H: '3,2 shrine', I: '0,2 quiet r n:hessel:hessel4', X: '0,3 boss' } },
  { n: 'The King\'s Vigil', ch: 4, boss: 4, links: 'SA AB AC CD DE EH CF FG GX', gate: 'GA', rooms: {
    S: '1,3 start r', A: '1,2 fight', B: '0,2 quiet e', C: '2,2 elite', D: '3,2 fight w:brute*2+cultist*2|necro+wraith*4', E: '3,1 shrine', H: '3,0 treasure', F: '2,1 fight w:shield*4|cultist*3+wraith*3', G: '1,1 quiet r n:wren:wren5', X: '1,0 boss' } }
];

const CHAPTERS = [
  { n: 'Chapter one', t: 'The Weeping Steps', p: ['The Deep goes down in steps, and every step is a wall of names. Masons cut them for nine hundred years. It rains here because it has always rained here.', 'Most of the names are gone now. Where each one was, there is a pale scratched patch the size of a hand.', 'Something with a blank face is climbing up to meet you.'] },
  { n: 'Chapter two', t: 'The Pallid Orchard', p: ['When the walls were full, they buried people under trees instead, and hung a lamp in the branches for each one.', 'Nobody has trimmed the lamps in years. They still burn. The trees have grown around the people, and the people have not stopped growing either.'] },
  { n: 'Chapter three', t: 'The House of Ledgers', p: ['Before a name could be cut, it had to be written. Before it could be scraped out, someone had to strike the line.', 'The clerks of Varrow were careful people. They kept a record of everything they were told to destroy.'] },
  { n: 'Chapter four', t: 'The Lime Kilns', p: ['Scraped stone makes dust. Dust, burned, makes lime. Lime makes plaster, and plaster makes a wall smooth again, or a face.', 'All those names had to go somewhere. They went up the chimney, and came down on the city like snow.'] },
  { n: 'Chapter five', t: 'The Unmarked Hall', p: ['At the bottom there is new stone, black and polished, with nothing on it at all.', 'King Osmer had it laid for his daughter. He has been sitting beside it ever since, talking, so that it will never be quiet enough to cut.'] }
];
const PROLOGUE = ['In Varrow, dying was only half of it. When someone was gone, a mason climbed down into the Graven Deep and cut their name into the wall, and then they could stop.', 'King Osmer had a daughter. When she died he would not give the mason her name. He sent men down with scrapers instead, and they began to take the wall back, one name at a time.', 'The dead have been getting up ever since.', 'You wake on the rim, in the rain. There is a chisel in your hand. You do not know what you are called.'];

const PEOPLE = { hessel: 'Hessel', wren: 'The girl in the rain', edrin: 'Edrin', pim: 'Pim', tobin: 'Tobin', you: 'You', osmer: 'King Osmer' };
/** Each talk: lines of [who, words], an optional choice, and what they say if asked again. */
const TALK = {
  hessel1: { l: [['hessel', 'Oh, good. You stood up facing the right way. Most of them walk straight off the edge.'], ['hessel', 'I am Hessel. I cut names. There were forty of us once, and now there is me, and I have a bad hip.'], ['hessel', 'The king had the wall scraped. You will have noticed. Every name he took off it is somebody walking about down there with no face, wondering what they were in the middle of.'], ['hessel', 'At the very bottom there is a stone he never let anyone cut. It started with that one. I think it has to end with it.'], ['hessel', 'You have a chisel. I have the hip. So.']], again: 'Down is the only way it goes. Rest at the namestones. They are the last honest rock in the place.' },
  wren1: { l: [['wren', 'You are the first one with a face in a long while.'], ['wren', 'Are you going to the bottom? My father is there. He talks all the time. You can hear him if you put your ear to the floor.'], ['wren', 'I do not go down any more. He looks straight at me and keeps on talking.']], again: 'It only stops raining when nobody is looking. I have tried to catch it.' },
  hessel2: { l: [['hessel', 'I took the short way. There is a short way, but it only goes up and down for people who have been fired.'], ['hessel', 'That is Marrec through there. He built the gate on this stair, and a fine gate it was. The night the scrapers came the king told him to shut it.'], ['hessel', 'There were thirty-nine masons below. Marrec held it open as long as he could. Then he could not, and he has been carrying it ever since.'], ['you', 'And you?'], ['hessel', 'I had gone up for my lunch.']], again: 'Be quick with him, if you can manage it. He was always kind to the apprentices.' },
  edrin1: { l: [['edrin', 'Stop there. Say something. ...All right. The ones with no faces never say anything.'], ['edrin', 'Edrin. Third company. I write that down each morning, because one morning I did not know it.'], ['edrin', 'I keep everyone in this book. My sergeant. My street. The dog. There is one on the last page, underlined twice. Ansa. I wrote "going home to Ansa," and I do not remember a face.'], ['edrin', 'You came through the lower rows. Did you see that name? Is she waiting for me?']],
    choice: [{ t: 'Tell him she is buried here.', flag: 'truth', l: [['you', 'She has a stone, near the gate. Someone cut it by hand. Badly. I think it was you.'], ['edrin', '...'], ['edrin', 'Yes. I could not get the S right.'], ['edrin', 'Give me a moment. Then I am going to write it down properly, all of it, so that it stays.'], ['edrin', 'Thank you. That was a rotten thing to have to say.']] }, { t: 'Tell him she is waiting at home.', flag: 'lie', l: [['you', 'She is waiting. She asked after you.'], ['edrin', 'Ha! I knew it. I knew I would not have underlined it for nothing.'], ['edrin', 'Then I will not be needing the book, will I? Here, look, I am putting it down. I feel lighter already.'], ['edrin', 'Which way is home, did she say?']] }],
    again: { truth: 'Ansa. Two brothers, a crooked tooth, hated plums. See? Still here.', lie: 'I am just resting. Then I will head home to... I will head home.' } },
  wren2: { l: [['wren', 'They planted this tree the day I was born. It was only as high as my knee when... it was small for a long time.'], ['wren', 'She takes people in. She thinks she is helping. Everybody down here thinks they are helping.'], ['wren', 'Do you know what you are called yet?'], ['you', 'No.'], ['wren', 'I know mine. I am not supposed to say it. He says that if anyone says it, someone will write it down.']], again: 'She will not mind you. She will just want to keep you.' },
  pim1: { l: [['pim', 'Four thousand and eleven. Four thousand and twelve. Do not talk to me, I will lose my place.'], ['pim', 'Four thousand and... oh, you have done it now.'], ['pim', 'I am Pim. I am the ledger boy. I count the struck lines, so that when somebody puts it right they will know how many. It will need doing properly. There are four lords on page nine that I cannot count. That is not Mister Quill\'s hand, and nobody will tell me whose it is.'], ['pim', 'Mister Quill used to read them out to us, all the names, before the clerks struck them. He got so he could not stop. He is still going. He does not leave gaps any more.']], again: 'One. Two. Three. It is quite all right. I like starting.' },
  pim2: { l: [['pim', 'I found the first page. The very first one they struck. I thought it would be the princess.'], ['pim', 'It is not. Her line is not struck at all, there is only a blot, as if someone had put the pen down and could not.'], ['pim', 'The first one says, "Apprentice mason. Refused the king\'s instruction. Struck at once." And the name is scratched right through the paper.'], ['pim', 'It has your chisel in the margin. The same mark, look. By the handle.']], again: 'You could ask Hessel. I would ask Hessel.' },
  wren3: { l: [['wren', 'The six of them wrote me down when I was born, and they were very proud, because they got to use the gold.'], ['wren', 'When I died they had to sit and wait with the pen wet. They waited for days. He never came.'], ['you', 'You are the king\'s daughter.'], ['wren', 'I am a girl who has been wet for eleven years.']], again: 'They used to give me the ends of the sealing wax.' },
  hessel3: { l: [['hessel', 'You have been reading. It is all over your face. That is the trouble with having one.'], ['you', 'I was your apprentice.'], ['hessel', 'You were a dreadful apprentice. You argued.'], ['hessel', 'He came down himself, in his good coat, and told us to leave her stone blank. And you, nineteen years old, said, "Then she will never get to rest." To the king.'], ['hessel', 'Yours was the first name they scraped. I watched them do it. I have been standing on that rim ever since, waiting to see if you would get up.'], ['you', 'What was it? My name.'], ['hessel', 'I do not know any more. That is how it works. I am so sorry.']], again: 'Go on. I will be here. I am always just here.' },
  wren4: { l: [['wren', 'I can hear Brannoc from here. He used to let me warm my hands.'], ['wren', 'They told him to burn the dust, and he burned it, and when his men would not go near it any longer he did it alone. After a while you could not see where he stopped and the kiln started.'], ['wren', 'It is not that I am sad. I was sad for a bit. Now I am just very tired, and he will not let me go to bed.']], again: 'Mind the white patches. They only look like snow.' },
  hessel4: { l: [['hessel', 'This is as far as I go. After this it is not my stone.'], ['hessel', 'Halloran has the door. He was told to let no one through until the king said otherwise, and nobody ever told the king that he had to say it.'], ['hessel', 'When you get to her stone, you will have a chisel and nobody shouting at you. It is a rare thing. Take your time and get the spacing right.']], again: 'Measure first. Always measure first.' },
  wren5: { l: [['wren', 'He is just through there. Listen.'], ['osmer', '...and in the spring we shall have the boats out, and you shall have the green one, and in the spring...'], ['wren', 'He has been saying that one since I was eight.'], ['wren', 'My name is Wren. There. I said it. Nothing fell down.'], ['wren', 'Would you make him stop? You do not have to be nice about it. Only, afterwards, do not leave him by himself.']], again: 'I will wait here. I am good at it.' },
  last: { l: [['wren', 'It is so quiet.'], ['wren', 'He never asked me, you know. In eleven years. He told me about the boats.'], ['wren', 'That is my stone. It is still blank. You are the last mason who has been down here, so I think it is up to you.']] }
};
/** What the keepers say, once each, when you walk in. Indexed like BOSSES. */
const BOSS_WORDS = [
  [['', 'He has a gate on his back, and his hands have grown around the bars.'], ['Marrec', 'Not yet. Not yet. There are still men on the stair.']],
  [['', 'The tree turns to look at you with every face it has.'], ['Mother Graft', 'You are cold. You are all so cold when you come to me. Put down your roots, little one.']],
  [['The Six Clerks', 'Name?'], ['You', 'I do not have one.'], ['The Six Clerks', 'Then there has been an error, and the error will be corrected.']],
  [['', 'The kiln opens its mouth, and there is a man in there, or there was.'], ['Brannoc', 'More. They said there would be more. Bring it here and let us be done with it.']],
  [['King Osmer', '...and in the spring we shall have the boats out... Who is that? Who let a mason in here?'], ['King Osmer', 'I know what you are for. You want to finish her. She is not finished. As long as nobody writes it down she is only late for supper!']],
  [['', 'They scraped his first stone, so his family bought him another. They scraped that one too.']],
  [['Ysolde', 'Hush. You will put them out. There is one lamp for each of them, and I have not slept since the first one flickered.']],
  [['Aldous Quill', 'Adler, Amsel, Ashby, Aune... you are out of order. You are not on the list. Everyone is on the list.']],
  [['', 'He has no book any more, and no face. His sword knows you.'], ['', 'He is still trying to go home, and you are in the road.']],
  [['Halloran', 'No one passes until the king gives the word.'], ['You', 'He is never going to give it.'], ['Halloran', 'Then we are both going to be here for some time.']]
];
const EDRIN_STAND = [['Edrin', 'You took your time. They come through here every night, and every night I read them the book until they go quiet.'], ['Edrin', 'There are more than usual. Stand on my left. I am a bit slow on my left.']];
const EDRIN_AFTER = [['edrin', 'That is all of them. I got their names, most of them. I asked.'], ['edrin', 'I will stay at the top of the steps from now on, if Hessel will have me. Somebody ought to be there when people wake up.']];
const EPITAPHS = [
  ['Joan Tarrow, midwife', 'She was there at the start of most of you. Be civil.'],
  ['Thirty-nine masons', 'We cut each other\'s, by candle, with the gate shut. If the spacing is poor, you try it.'],
  ['ANSA', 'Loved plums. No: hated plums. Married a soldier anyhow. (The S is backwards.)'],
  ['Unknown child, found under a tree', 'We called you Little Lamp, so that you would have something.'],
  ['Corin Aune, clerk', 'Struck out four thousand names, and wrote every one of them on the inside of his coat.'],
  ['Mother of Pim', 'He can count to ten already. I thought somebody ought to know.'],
  ['Bess Holloway, who carried the sacks', 'It got in our eyes. We knew what it was. We carried it.'],
  ['To whoever has the kiln after me', 'It is not your fault. It is a little bit your fault. Bank the fire and go home. Brannoc.'],
  ['The Queen', 'She asked to be cut plainly and near the others, and she was, and then he had it scraped.'],
  ['(Your own hand. You know it at once.)', 'Practice piece. Too deep on the left. H. says do it again.']
];
const ENDINGS = {
  wren: { n: 'The Name', t: 'You cut four letters.', p: ['You measure first. Then you cut it: WREN. It takes most of the night, and nobody speaks. The spacing is very good.', 'When you blow the dust out of the last stroke she reads it twice, and says, "Oh. That is me," in the voice of somebody finding their coat.', 'All the way up the Deep, blank faces turn toward the wall. They do not get their names back. But it is quiet now, and quiet, it turns out, will do. One by one they sit down.', 'It has stopped raining. You are nearly sure of it. Your own hands are getting very light.'] },
  self: { n: 'The Apprentice', t: 'You cut your own.', p: ['You do not remember it. Your hands do. They cut it without asking you, a little too deep on the left, and when it is done you read it aloud and the whole of your life comes back at once, like a dropped tray.', 'You are alive. You are twenty years old, or thirty-one. You are extremely hungry.', '"That is all right," says the girl. "I would have, too." She sits down against the stone, which has a name on it now that is not hers.', 'You climb. Behind you, all the way up, they are still walking. You will come back for them. You said so out loud. You are almost sure you meant it.'] },
  all: { n: 'The Reading', t: 'You put down the chisel, and read.', p: ['You leave the stone alone. You stand up straight, the way they taught you, and you say them. Joan Tarrow. Ansa. Corin Aune. Little Lamp. Thirty-nine masons, and Bess Holloway, and the Queen, cut plainly.', 'A blank face lifts its head. You ask it. It thinks for a long time, and then, very quietly, it tells you.', 'It was never the stone. The stone was only so that people would remember to come down and say it.', 'It takes nine days. Hessel comes down for it, hip and all. Pim does the counting. At the end there is only one left, and she says, "I would like to go last, please. I want to hear all of them." So she does. Then you say hers. Then somebody, you never do find out who, says yours.'] }
};

/* ---------- Maps: rubbings taken from scraped stones ---------- */
/** b is the place, boss an index into BOSSES. */
const MAPS = [
  { n: 'Tarrow\'s Landing', b: 0, boss: 5 }, { n: 'The Shut Gate', b: 0, boss: 0 }, { n: 'Lamplit Acre', b: 1, boss: 6 }, { n: 'The Old Graft', b: 1, boss: 1 }, { n: 'Unread Shelves', b: 2, boss: 7 },
  { n: 'Clerks\' Gallery', b: 2, boss: 2 }, { n: 'White Yard', b: 3, boss: 8 }, { n: 'Brannoc\'s Hearth', b: 3, boss: 3 }, { n: 'The Last Door', b: 4, boss: 9 }, { n: 'The Green Boat', b: 4, boss: 4 }
];
const MAP_TIERS = 16;
/** Map modifiers: name, text, extra quantity, extra rarity. */
const MAP_MODS = {
  thick: ['Stubborn', 'Foes have 30% more health', 14, 8], cruel: ['Cruel', 'Foes hit 25% harder', 16, 10], proud: ['Proud', 'Elites are twice as common', 12, 14], swift: ['Hurried', 'Foes move and act 15% faster', 14, 8],
  jagged: ['Jagged', 'Traps and terrain hurt 60% more', 8, 6], warder: ['Watchful', 'The guardian has 35% more health and attacks 25% faster', 14, 14], dry: ['Parched', 'Healing is reduced by 40%', 16, 10], twice: ['Storied', 'Elites carry two affixes', 14, 16],
  crowd: ['Crowded', '40% more foes', 18, 6], dim: ['Lightless', 'Your light shrinks by 35%', 10, 10], burst: ['Limed', 'Foes burst into quicklime when they die', 14, 8], thirst: ['Thirsty', 'You carry two fewer healing draughts', 10, 8]
};
const MAP_MAXMODS = [0, 2, 4, 6];
