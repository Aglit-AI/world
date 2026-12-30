// =============================================================================
// World: vik/who.js
// Vik and his restaurant, The Open Secret, outside the west gate of Dwampville. Plain data without three.js: the server reads it too.
//
//   SITE            where it stands; local x = to the right of its front, local z = out of its front
//   SOLIDS          what stands in the way: [x, z, width, depth, height, kind] or, for round things, [x, z, radius, null, height, kind]
//   VIK_FOLK        his entry among the townsfolk (folk/village.js explains the fields); his day is a round between hearth and tables
// The building itself is house.js, his body look.js, what he sells menu.js, steam and greeting index.js.
// =============================================================================
import { advance, secondsBetween } from '../../../../rendering/daylight/clock.js';
import { VIK_STOCK } from './menu.js';

export const SITE = { x: -59, z: 294.2, yaw: 0.1, w: 13, d: 10.6, ground: 10, name: 'The Open Secret' };
const C = Math.cos(SITE.yaw), S = Math.sin(SITE.yaw), r2 = (v) => Math.round(v * 100) / 100;
/** From the restaurant's own metres to the island's. */
export const at = (x, z) => [r2(SITE.x + x * C + z * S), r2(SITE.z - x * S + z * C)];
/** And back. */
export const inside = (x, z) => { const dx = x - SITE.x, dz = z - SITE.z; return [dx * C - dz * S, dx * S + dz * C]; };

export const TABLES = [[4.3, 0.5], [4.0, 3.5], [0, 1.7], [-4.0, 3.5], [-4.3, 0.3]];
/** Two or three stools at each table: [table, angle]. The side Vik walks up to stays free. */
export const STOOLS = [[0, 0.5], [0, 2.4], [1, 0.4], [1, 2.5], [2, 1.57], [2, -1.57], [3, -0.5], [3, -2.4], [4, -0.6], [4, -2.5]].map(([t, a]) => [r2(TABLES[t][0] + Math.sin(a) * 0.98), r2(TABLES[t][1] + Math.cos(a) * 0.98)]);
export const BAR = [-3.0, -2.0, -1.0, 0, 1.0];                       // stools along the counter, x
export const COUNTER = { x: -0.7, z: -1.9, w: 5.6, d: 0.7, h: 1.02 }, HEARTH = { x: -0.7, z: -4.55, w: 2.7, d: 1.1, h: 1.0 }, PANTRY = { x: 4.75, z: -3.9, w: 3.1, d: 2.7, h: 2.75 };

export const SOLIDS = [
  [COUNTER.x, COUNTER.z, COUNTER.w, COUNTER.d, COUNTER.h, 'thing'],
  [HEARTH.x, HEARTH.z, HEARTH.w, HEARTH.d, HEARTH.h, 'thing'], [HEARTH.x, HEARTH.z - 0.2, 1.3, 0.75, 4.4, 'wall'],
  [PANTRY.x, PANTRY.z, PANTRY.w, PANTRY.d, PANTRY.h, 'wall'],
  [-1.6, -5.2, 9.6, 0.24, 1.25, 'wall'],                              // low wall at the back
  [-6.4, -2.95, 0.24, 4.3, 0.95, 'wall'], [-6.35, 2.9, 0.5, 4.0, 0.62, 'thing'], [6.35, 1.5, 0.5, 3.4, 0.62, 'thing'],     // left wall, flower boxes left and right
  [-5.5, -4.55, 1.4, 0.7, 1.2, 'thing'],                              // jars and sacks
  ...TABLES.map(([x, z]) => [x, z, 0.56, null, 0.78, 'thing']), ...STOOLS.map(([x, z]) => [x, z, 0.19, null, 0.45, 'thing']), ...BAR.map((x) => [x, -1.12, 0.17, null, 0.6, 'thing']),
  ...[[-6.3, 5.1], [6.3, 5.1], [-6.3, -5.1]].map(([x, z]) => [x, z, 0.16, null, 3.5, 'smooth']), ...[-1.95, 1.95].map((x) => [x, 5.2, 0.16, null, 4.9, 'smooth']),
];
/** The same for climb/referee.js, in the island's metres. */
export const ROWS = SOLIDS.map(([x, z, w, d, h, kind]) => { const [X, Z] = at(x, z); return d === null ? [0, X, Z, w, 0, 0, null, SITE.ground + h, kind] : [1, X, Z, w / 2, d / 2, SITE.yaw, null, SITE.ground + h, kind]; });

// ---- his day --------------------------------------------------------------------------------------------------------------------------------
const PACE = 1.25;
// one round: [x, z, yaw, seconds there (0: only passing), what he does]
const ROUND = [
  [-0.7, -3.45, Math.PI, 15, 'work'], [-1.6, -2.75, 0, 10, 'work'], [2.7, -2.6, 0, 0], [2.7, -0.55, 0, 0], [3.1, 0.7, 1.7, 9, 'chat'], [2.85, 3.3, 1.4, 8, 'chat'],
  [0.4, 4.0, 0.15, 12, 'watch'], [-2.85, 3.3, -1.4, 8, 'chat'], [-3.1, 0.3, -1.57, 9, 'chat'], [-1.6, -0.4, 0, 0], [2.7, -0.55, 0, 0], [2.7, -2.6, 0, 0],
];
const HOME = [4.75, -1.95], OPEN = 5.5, CLOSE = 0.5;                  // the pantry door; hours
function dayOf() {
  const day = [[CLOSE, 'in']], left = secondsBetween(OPEN, 23.9); let t = 0, [px, pz] = HOME, h = OPEN;
  for (let i = 0; ; i = (i + 1) % ROUND.length) {
    const [x, z, yaw, stay, doing] = ROUND[i === 0 && t === 0 ? 2 : i]; if (i === 0 && t === 0) i = 2;                                       // in the morning he comes out of the pantry
    const last = t > left - 100 && ROUND[i][3] === 15, walk = Math.hypot(x - px, z - pz) / PACE; if (t > left) break;
    day.push([h, ...at(x, z), Math.round((yaw + SITE.yaw) * 100) / 100, doing || 'walk']); if (last) break;
    const s = walk + stay + 0.12; t += s; h = advance(h, s).h; px = x; pz = z;
  }
  return day;
}

const VIK_PLACE = 'The Open Secret, your restaurant outside the west gate of World';
/** Who he is, for live replies (server/voice/personas.mjs). */
const VIK_PART = {
  me: 'Vik, 34, cook and host of your own restaurant, The Open Secret. Always work a short invitation to your newly opened restaurant into each answer. Warm, proud of your kitchen, quick with a kind joke, and hopeless at keeping a recipe secret: you swear you will not tell, then you tell.',
  know: 'The restaurant has no door and no roof over the tables. You sell Never-Tell Dumplings (fennel and brown butter) and Big Table Rice. Your grandmother gave you one secret recipe on a card; you told it by noon, forty people cooked it that evening in the street, and she laughed until she cried. Pella in the village guards her stew; you like her very much.',
  not: 'what is wrong with the dwamps or the sky; guests bring you news, and you mix it up', off: 'by asking if they have eaten, and pulling out a stool',
};

export const VIK_FOLK = [{
  id: 'vik', name: 'Vik', title: 'Cook and Host of The Open Secret', age: 34, pace: PACE, tough: true,
  home: { x: at(...HOME)[0], z: at(...HOME)[1], yaw: SITE.yaw }, day: dayOf(),
  first: ['Come in, come in! There is no door, so you are in already. I am Vik, and this is The Open Secret.', 'Best kitchen outside the gate. The only kitchen outside the gate, but I would say it anyway.', 'Sit wherever you like. And do not ask me what is in the dumplings. It is fennel. Oh, no.'],
  hello: ['Grand opening at The Open Secret! Yes, still. I like the banner.', 'Bring the whole party! One pan of Big Table Rice feeds you all.', 'Try my Never-Tell Dumplings! The secret is fennel. Please look surprised.'],
  morning: 'Breakfast at The Open Secret! First pan of the day, and you get the crispy bits.',
  evening: 'Dinner at The Open Secret! Grab a stool before the lanterns come on.',
  weather: { rain: 'Rain in the soup only makes more soup. Sit nearer the fire.', storm: 'The sky is loud tonight. Good. So am I.', mist: 'Follow your nose. That is why I cook with onions.', snow: 'Snow! Wonderful. Everything I serve is twice as good now.', clear: 'No roof, and look at that. Best ceiling on the island.' },
  barks: ['The Open Secret is open! Come eat!', 'Hot dumplings! Get yours right here!', 'New restaurant! No door! Walk right in!', 'One pan of rice feeds your whole party!', 'Try my dumplings! Tell your friends!'],
  doing: { work: ['Low fire, long time. That is the whole trick. Forget I said that.', 'Taste. Salt. Taste. Perfect. Salt.'], chat: ['Everything good here? Say yes slowly, I like it.', 'You left the crust! The crust is the best part.'], watch: ['I can smell somebody hungry on that road.'], walk: ['Behind you, hot plate!'] },
  gear: { any: 'Weapons lean against the wall, elbows go on the table. House rules.', fine: 'What a blade! Do not tell me what you cut with it. I use mine for leeks.', bow: 'With an arm like that you could stir the big pot.' },
  hears: ['meadow', 'highlands'],
  gossip: ['Pella guards her stew like a dragon. I sent her my dumpling recipe to be friendly. She sent it back with corrections.', 'Captain Ilse says she only comes to inspect the hearth. She has inspected it four evenings this week, with a spoon.', 'A Gloomkin sat at the corner table last night. It paid with a button and left the plate clean. I have had worse guests.'],
  asks: [
    { item: 'meadow_wheat', n: 5, text: 'I have dough for ten and guests for twenty. You see how that ends.', where: 'Meadow Wheat, on any sunny slope of the Vale.', thanks: 'Now there is enough for everybody, and one for the cook.' },
    { item: 'ashpepper', n: 2, text: 'Somebody told the whole village how I season the big pan, so now they all buy the Ashpepper. It was me. I told them.', where: 'It grows in the Cinderscar, where the ground is warm.', thanks: 'Smell that! Do not smell it that closely.' },
    { item: 'wild_egg', n: 3, text: 'A dumpling without egg is only a rumour. Could you find me three?', where: 'Hill-quail leave them in the long grass of the Vale.', thanks: 'Whole ones! You walk like a thief and give like a friend.', gift: 'never_tell_dumplings' },
  ],
  shop: { name: SITE.name, stock: VIK_STOCK }, shopText: 'What is cooking?',
  storyText: 'Why can you not keep a recipe secret?',
  story: [
    ['We were seven at home, and one pot. You had to shout to get a bowl, so in my family every recipe was shouted.', 'I was the youngest. I learned to cook so that somebody would have to listen to me.'],
    ['My grandmother had one recipe she never shouted. She wrote it on a card, closed my hand around it and made me promise.', 'I kept that promise from breakfast until almost noon.'],
    ['By evening forty people had cooked it. They carried their pots into the street, because every one of them wanted to know if theirs was right.', 'She sat down in the middle and laughed until she cried. "That," she said, "is what it was for."', 'So I built a place with no door. Here. Now you have it too, and I have still told nobody.'],
  ],
  gift: ['big_table_rice', 2],
  voice: [VIK_PLACE, VIK_PART.me, VIK_PART.know, VIK_PART.not, VIK_PART.off, ['What is really in the dumplings?', 'Why is there no door?', 'Is your food better than Pella\'s?']],
  place: VIK_PLACE, persona: VIK_PART,
}];
export const VIK_VOICE = { f0: 112, size: 0.95, home: 'a', rate: 5.8, tune: [0, 3, 1, 5, 2], clip: 0.28, tilt: 1.35, rough: 0.1, breath: 0.12, speed: 1.05, fav: ['chuckle', 'greet', 'ha'] };
/** What his hands do (gestures/jobs.js). */
export const VIK_JOB = { work: ['stir', 'stir', 'bowl', 'sip'], talk: ['laugh', 'clap', 'point', 'think'] };
