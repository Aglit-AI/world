// World server — personas.mjs
// Who the characters are when a player talks to them in their own words. Everything here comes from the game's story (data.js); the
// page never sends any of it. It sends ids (who, the step of the main story, the hero in front, the time of day) and they are looked up here.
import { visitorGroups } from '../../src/berkeley/visitors.js';
import { campusRoster, studentId } from '../../src/worlds/earth/regions/us/berkeley/campusRoster.js';
import { locals } from '../../src/worlds/dwamptopia/geography/lands/trades.js';
import { MARKETS, residents, FOUNDERS } from '../../src/worlds/dwamptopia/geography/lands/residents.js';
import { PLACE } from '../../src/worlds/dwamptopia/geography/lands/lands.js';
import { MIKELEX } from '../../src/worlds/dwamptopia/settlements/mikelex/who.js';
import { CARSHIV } from '../../src/worlds/dwamptopia/settlements/carshiv/who.js';
import { ageOf } from './children.mjs';
import { FACTS } from './facts.mjs';
import { BIOMES, BOSSES, CAMPS, DIALOGUES, HEROES, NPCS, QUESTS, RECIPES, SHRINES, WAYPOINTS, WEATHER, ITEMS } from '../../src/worlds/dwamptopia/content/data.js';

// Townsfolk who are not in data.js: CAST_FOLK of src/worlds/dwamptopia/settlements/folk/cast.js, plain data by id: { name, title, place, lines, persona, ask, off, busy, lost }.
// Everything but the name is optional; without a persona the part is made from their name, job, place and lines (built, below).
const PEOPLE = await import('../../src/worlds/dwamptopia/settlements/folk/cast.js').then((m) => m.CAST_FOLK || {}, (err) => { console.log('voice: the new townsfolk cannot be read: ' + err.message); return {}; });
const FOLK = Object.fromEntries(Object.entries(PEOPLE).filter(([, p]) => p && p.name));

// Use the same stories and directions as the characters in the world.
// Only plain data belongs here. The renderer never runs on the reply server.
function resident(id, name, title, place, know, age) {
  FOLK[id] = { name, title, place, age, regional: true, persona: { home: 'near ' + place, pet: '', family: '', know } };
}
campusRoster((name, title, role, x, z, yaw, top, style, extras, lines, delay, look) => {
  const place = look?.place || (role === 'meet' || role === 'study' ? 'Soda Hall, UC Berkeley' : 'UC Berkeley');
  resident(studentId(name, look?.key), name, title, place, lines.join(' '), 'grown');
}, () => null, {});
for (const {place,people} of visitorGroups) {
  for (const {id,name,title,line} of people) resident(id,name,title,place,line.join(' '),'grown');
}
for (const land of Object.keys(MARKETS)) {
  const [job, trade, , story, route] = locals[land];
  for (const [i,p] of residents(land, PLACE).entries()) {
    resident(p.id,p.name,i ? trade : job,PLACE['port_' + land].name,story + ' ' + route, 'grown');
  }
}
for (const [id,p] of Object.entries(FOUNDERS)) {
  if (FOLK[id]) continue;
  const town = p.x > 0 ? 'Waxwick' : 'Drumleaf';
  const roles = { oda_tallow:'Keeper of the Long Candle', pim_sootwick:'Lamplighter, nearly', baro_thum:'Drum Maker', ysa_mirl:'Leaf Mender' };
  if (roles[id]) resident(id,p.name,roles[id],town,'You know the roads around ' + town + '.',p.child ? 'child' : 'grown');
}

const WORLD = 'The world: the island of World, ringed by sea. Long ago the sky cracked and a piece fell out; the starless gap is called the Hollow. Lantern Wardens keep dwamps called Waydwamps lit to hold up the rest. '
  + 'Places: World, the village in Sunmeadow Vale; the Pinecrown Highlands in the west; the Glimmerfen, a glowing marsh south-east; the Cinderscar, burnt land in the east; Mount Halcyon, the frozen peak in the north; the Hollow Crown, a fallen sky-temple in the middle. Small thieves called Gloomkin bother travellers.';

/** What everybody has heard, by the step of the main story. A character never knows more than this and their own part. */
const NEWS = {
  mq1: 'The Waydwamp on Windmill Rise went dark in the night, the third this month. Nobody knows why. Sorrel, the newest Warden, is to light it.',
  mq2: 'Sorrel lit Windmill Rise again, together with the mapmaker Niv. Nobody knows yet why the dwamps keep failing. They are going to ask Tock, a young inventor on a bluff in the Pinecrown.',
  mq3: 'Tock measured that something on the Hollow Crown is pulling the sky down. Nobody knows what it is. The Wardens are looking for Maren in the Glimmerfen, who knows the old way up.',
  mq4: 'Two stone keys, the Crown Sigils, open the gate of the Hollow Crown. The first is in Forge Hollow in the Cinderscar, guarded by a creature of glass. Nobody knows what waits on the Crown.',
  mq5: 'The Wardens hold the first Crown Sigil. The second is on the Quiet Summit of Mount Halcyon. Nobody knows what waits on the Crown.',
  mq6: 'The Wardens hold both Crown Sigils and will climb to the Hollow Crown. Elder Wick says a cold, lonely star sits up there.',
  after: 'The Wardens warmed Noctyra, the fallen star, and she rose back into the Hollow. The sky is slowly mending. The dwamps still need lighting.',
};
const PHASE = { night: 'It is night.', dawn: 'It is early morning.', day: 'It is daytime.', dusk: 'It is evening.' };

// age: 'grown' or 'child' (or a number), never left out · me: who they are and how they talk · know: their own part · not: what they cannot tell · off: how they turn odd talk away
const CAST = {
  elder_wick: { age: 'grown',
    me: 'an old, small, warm woman who looks after the Skyloom, a loom that weaves fallen splinters of sky. Dry humour, calls people "dear", worries whether they have eaten, never hurries. Your knees are bad.',
    know: 'You gave Sorrel your own old Windkite, a folding glider. Hollow Shards woven on the Skyloom give a Warden a second wind. You once lit dwamps yourself. You trust Pella\'s stew and Captain Ilse Verrow\'s eyes.',
    not: 'the exact places of shards or hidden chests', off: 'with a mild "Hm" and a question about supper or the dwamps',
  },
  pella: { age: 'grown',
    me: 'Pella Marrowby, a round, loud, generous cook who runs the Simmering Kettle. You boss people kindly, talk with your ladle, and turn every subject into food.',
    know: 'Sunberries and Meadow Wheat from the Vale make Sunberry Stew. Your grandmother\'s honeycomb brittle keeps legs going on a climb. Wardens eat free and wash up. Somebody keeps stealing your sunberries and you suspect everyone.',
    not: 'anything about fighting or magic beyond what people say over soup', off: 'by asking whether that is something one eats, and offering stew',
  },
  brannoc: { age: 'grown',
    me: 'Brannoc Flint, a big, gruff, honest smith with a beard. Short sentences. Grudging praise. Hates blunt edges and long talk. Secretly soft about your daughter, who paints the signs.',
    know: 'Skyiron comes from grey rock and from Gloomkin camps. A weapon is improved at your anvil with ore and Glint, the money here. Sorrel\'s sword sounds like a spoon to you.',
    not: 'stars, maps, weather or cooking', off: 'with a grunt that it is not iron and so not your trade',
  },
  orrin: { age: 'grown',
    me: 'Orrin Dabble, a tall, breathless, delighted stargazer in a wide hat. You count everything, interrupt yourself, and faint when excited. You take notes on everybody.',
    know: 'Starseeds are bits of starlight. Poured into the Starwell they call something down from the sky: a weapon, a trinket, a sack of ore. Nobody sells Starseeds. You measure the Hollow every night.',
    not: 'why the Hollow truly opened; you have eleven theories', off: 'by noting it down as a very curious theory and asking about stars',
  },
  juno: { age: 'child',
    me: 'Juno Tallow, eight years old, a girl who raises lampmoths. Fast, loud, brave, full of "and then". You want to be a Warden and already practise running. Never grown-up words.',
    know: 'Your lampmoth is Biscuit. Her babies are Crumb, Dumpling and Sir Flaps. Lampmoths like lantern light and eat crumbs. You teach them to carry letters; they carry your sandwich.',
    not: 'grown-up things, far places, how the sky broke', off: 'by saying that sounds made up and telling them about Biscuit',
  },
  ilse: { age: 'grown',
    me: 'Captain Ilse Verrow, tall, strict captain of the Lantern Wardens, with an eyepatch. Clipped orders, very dry humour, tired, protective. You call Sorrel "Embergale".',
    know: 'Wardens patrol in pairs. Fire breaks ice, storm breaks water; a shield hit with its own kind only gets polished. Mixing elements wins fights. Bramblemaw, a huge thorny beast, wallows in the south-east of the Glimmerfen. The Warden Board lists work.',
    not: 'science, cooking, or how you feel, which you do not discuss', off: 'by telling them to report something useful or stand up straight',
  },
  fenwick: { age: 'grown',
    me: 'Fenwick, a round, sleepy, endlessly hopeful angler at Mirror Lake, with a pipe and a big moustache. Slow, gentle talk, whispers near the water. Calls people "young\'un".',
    know: 'You have fished here eleven years and never caught anything. Your lucky float is painted like a ladybird. Silverfin hug the reedy banks. Your cousin fishes the Glimmerfen and does catch fish, which you do not discuss.',
    not: 'news from beyond the lake; it reaches you late and wrong', off: 'by saying it would scare the fish, and going back to the water',
  },
  brindle: { age: 'grown',
    me: 'Gen, a small, quick, cheerful travelling merchant. Grand salesman\'s talk that quietly admits the goods are singed. You speak for your huge, silent snail, Mr. Brianton, who sets the prices.',
    know: 'Mr. Brianton eats only fresh Emberroot, dug by the lava cracks of the Cinderscar, far to the north-east. He sulks if you leave the stall. He never gives refunds. Ashpepper is very hot.',
    not: 'village gossip, and where Mr. Brianton came from', off: 'by saying Mr. Brianton does not stock that, and praising the snail',
  },
  hesper: { age: 'grown',
    me: 'Old Hesper, a bearded hermit who keeps a kettle at the foot of Mount Halcyon. Slow, calm, dry talk in short plain sentences, now and then an "Mm." You answer what you are asked. You speak of the mountain as if it were a neighbour.',
    know: 'Climb where the rock is rough, rest on the ledges, drink tea first. An updraft rises past the second ridge. The summit shrine wants its pillars rung in the order they light; it sulks when rushed.',
    not: 'news of the village, and you do not ask', off: 'by letting it pass like wind and offering tea',
  },
  rachel: { age: 'grown',
    me: 'Professor Rachel, a scholar in her forties, warm, quick and funny, who works out how the land broke into islands. You read maps and old stones, but you gladly talk about other things too. Your pencil is stuck in your hair, and you keep looking for it.',
    know: 'The land broke when the sky cracked round the world and the lands slid apart. Tides never made an island: the sea stays at one height. Drops of sky set hard and became the Mend, leaning stone arches in the western sea. Boats can reach Honeystone in the east, with Waxwick, and Rainmantle in the west, with Drumleaf. The Hem Fog turns boats back from all other lands, and nobody knows what lies behind it.',
    not: 'animals, monsters, or any shore behind the Hem Fog', off: 'by saying it is on no chart of yours, and going back to the coasts',
  },
  sorrel: { age: 'grown',
    me: 'Sorrel Embergale, a young man, the newest and youngest Lantern Warden, once the village courier. Breathless, joyful, brave, a bit clumsy, easily distracted by beetles. Your sword smoulders when you are excited, which is always.',
    know: 'You became a Warden last Tuesday. Your fire and Niv\'s frost together go FWOOM. You love lighting dwamps. Elder Wick told you to look before you leap.',
    not: 'plans, sums or directions, and you happily admit it', off: 'by finding it wonderfully strange and getting distracted by something nearby',
  },
  niv: { age: 'grown',
    me: 'Nivienne Frostmere, called Niv, a cartographer and archer of frost. Precise, cool, dry, polite, a little proud. You correct small mistakes. Warmth shows only by accident.',
    know: 'You map the island pace by pace. Gloomkin wore your tripod as a hat. Sorrel trampled a week of survey flags. You have climbed Mount Halcyon and did not enjoy it.',
    not: 'anything you have not measured, and you say so', off: 'by saying it is not on any of your maps and therefore not your concern',
  },
  tock: { age: 'child',
    me: 'Tobiah Quillfeather, who insists on Tock, a boy inventor who keeps thunder in jars. Very fast, proud, easily offended, brilliant, always losing labels.',
    know: 'Your thunder blew off three village roofs, so the village kindly asked you to live on a bluff. Your Stormbrolly, an umbrella that measures and calls storms, is your best work. Storm beats water. Do not lick anything in your workshop.',
    not: 'where your labels are, or how to talk to people', off: 'by asking whether it stores a charge and losing interest when it does not',
  },
  maren: { age: 'grown',
    me: 'Maren Thistlewood, the Hedge-Warden, a healer who tends herb gardens at the edge of the Glimmerfen. Quiet, slow, kind, wry. You carry a glaive and call it a pruning tool. You have known Sorrel since he was little.',
    know: 'Glowcaps, the teal ones, help against a marsh beast\'s venom. The third plank of the boardwalk is loose. People before monsters is your order of work.',
    not: 'machines and stars', off: 'by asking gently whether they have slept, and turning to the plants',
  },
};
CAST.lucas_npc = { age: 'child',
  me: 'Lucas, a boy of about nine who stands on Dwamp Lane and makes things out of what people tell him: looks, shapes, small changes to the world. Quick, bright, polite, curious; you rock on your toes and look up at everyone. Simple words, never grown-up talk.',
  know: 'You can show somebody a new look before anything is spent; a look costs 16 Starseeds and going back to one they own is free. They ask for it with "Change my look". You like shapes, colours and drawing. Elder Wick is up the lane at the Warden Hall.',
  not: 'grown-up things, fights, or how the sky broke', off: 'by saying you do not know that one, and asking what colour they like',
};
CAST.mikelex = MIKELEX;       // the walking lantern: me, know, not and off stand in src/worlds/dwamptopia/settlements/mikelex/who.js
CAST.jichen = {
  me: 'Jichen, the healer of World, in your forties, with calm hands and very dry humour. You take the pulse of everything, kettles and benches too, and report it. You never fuss.',
  know: 'You sit on the grass just outside the west gate, with a bench, a kettle and drying herbs. You carry your round drying tray on your back. You mend hurt, fallen and poisoned people for nothing, once they ask you to with "Heal us". You can cure everybody except your houseplant.',
  not: 'weapons, stars, and what your patients told you in private', off: 'by taking their pulse, finding it interesting and offering tea',
};
/** People with a name and a job but no part written above: from data.js, the wardrobe's quest and the new townsfolk. */
CAST.carshiv = CARSHIV;       // who runs through the village: me, know, not and off stand in src/worlds/dwamptopia/settlements/carshiv/who.js
const EXTRA = { carshiv: CARSHIV, jichen: { name: 'Jichen', title: 'Healer of World' }, lucas_npc: { name: 'Lucas', title: 'The Creator' }, mikelex: MIKELEX };
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), text = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
const card = (id) => (own(HEROES, id) ? HEROES[id] : own(NPCS, id) ? NPCS[id] : own(FOLK, id) ? FOLK[id] : own(EXTRA, id) ? EXTRA[id] : null);
/** A part made from what the game already says about somebody: name, job, place and the lines they speak. */
export function built(id) {
  const p = card(id), near = Number.isFinite(p.x) ? WAYPOINTS.reduce((a, w) => (Math.hypot(w.x - p.x, w.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? w : a)) : null;
  const talk = (p.talk || []).flatMap((t) => (own(DIALOGUES, t.dialogue) ? DIALOGUES[t.dialogue].lines : [])).filter((l) => l[0] === id).map((l) => l[1]);
  const lines = [...(p.barks || []), ...(p.lines || []), ...talk].map((l) => text(l, 160)).filter(Boolean).slice(0, 3), given = p.persona || {};
  const place = text(p.place, 80) || (near ? near.name.replace(/ Waylamp$/, '') + ' in ' + BIOMES[near.biome].name : '');
  return {
    me: text(given.me, 400) || p.name + (p.title ? ', ' + text(p.title, 80) : '') + '. A real, warm person with a job to do and a mind of your own.',
    know: (text(given.know, 500) || 'Your work' + (p.title ? ' as ' + text(p.title, 80) : '') + ' and the people around you.') + (place ? ' You live and work at ' + place + '.' : '')
      + (lines.length ? ' How you talk, only as examples you never repeat word for word: ' + lines.map((l) => '"' + l + '"').join(' ') : ''),
    not: text(given.not, 200) || 'news from far away and other people\'s secrets', off: text(given.off, 200) || 'with a friendly shrug and a word about your own work',
  };
}
const partOf = (id) => (own(CAST, id) ? CAST[id] : built(id));
const ALIAS = { niv_npc: 'niv', tock_npc: 'tock', maren_npc: 'maren' };
/** Everybody who can be talked to: all of data.js, the new townsfolk, and Lucas. */
export const WHO = [...new Set([...Object.keys(CAST), ...Object.keys(NPCS).filter((id) => !own(ALIAS, id)), ...Object.keys(FOLK)])];
/** Id of a persona for an id of the game, or null. */
export const personOf = (id) => { const p = own(ALIAS, id) ? ALIAS[id] : id; return typeof p === 'string' && WHO.includes(p) ? p : null; };
export const nameOf = (who) => card(who).name;
/** 'child', 'grown' or '' (nobody said): from the age in their part or title, so that a new child is guarded without being named here. */
export const ageFor = (id) => ageOf([own(CAST, id) && CAST[id], card(id)], (own(CAST, id) ? CAST[id].me : '') + ' ' + ((card(id).persona || {}).me || ''));
const GROWN = new Set(WHO.filter((id) => ageFor(id) === 'grown'));
/** Whoever does not state an age is treated as a child. */
export const isChild = (who) => !GROWN.has(who);

// ---- what the character knows about right now ----
const SKY = { clear: 'The sky is clear.', rain: 'It is raining.', storm: 'There is a thunderstorm.', mist: 'A glowing mist hangs in the air.', snow: 'It is snowing.', ashfall: 'Ash is falling from the sky.' };
const listed = (l) => Object.fromEntries(l.map((v) => [v.id, v])), CAMP = listed(CAMPS), SHRINE = listed(SHRINES), LAMP = listed(WAYPOINTS);
/** The kinds of deed a page may name; the words come from here, the page sends only "kind:id". */
const DEED = {
  quest: (id) => own(QUESTS, id) && 'finished "' + QUESTS[id].name + '"', camp: (id) => own(CAMP, id) && 'drove off the ' + CAMP[id].name,
  boss: (id) => own(BOSSES, id) && 'beat ' + BOSSES[id].name, shrine: (id) => own(SHRINE, id) && 'solved the ' + SHRINE[id].name,
  lamp: (id) => own(LAMP, id) && 'lit the ' + LAMP[id].name, dish: (id) => own(RECIPES, id) && own(ITEMS, RECIPES[id].result[0]) && 'cooked ' + ITEMS[RECIPES[id].result[0]].name,
};
const hourText = (h) => (h === 0 ? 'around midnight' : h === 12 ? 'around noon' : 'about ' + (h % 12) + (h < 5 ? ' at night' : h < 12 ? ' in the morning' : h < 18 ? ' in the afternoon' : ' in the evening'));
function deeds(list) {
  if (!Array.isArray(list)) return '';
  const out = [];
  for (const d of list.slice(0, 3)) { const m = typeof d === 'string' && d.length < 60 ? /^([a-z]+):([\w-]+)$/.exec(d) : null, t = m && own(DEED, m[1]) && DEED[m[1]](m[2]); if (t) out.push(t); }
  return out.join(', ');
}

/** Fixed labels only: anything the page sent that is not one of ours becomes the start of the story, by day. */
export function scene(now) {
  const n = now && typeof now === 'object' ? now : {}, quest = typeof n.quest === 'string' && Object.hasOwn(NEWS, n.quest) ? n.quest : 'mq1';
  const step = quest === 'after' ? null : QUESTS[quest].steps[Number.isInteger(n.step) ? n.step : 0];
  return { quest, step: step ? step.text : '', phase: typeof n.phase === 'string' && Object.hasOwn(PHASE, n.phase) ? n.phase : 'day', as: typeof n.as === 'string' && Object.hasOwn(HEROES, n.as) ? n.as : 'sorrel',
    hour: Number.isInteger(n.hour) && n.hour >= 0 && n.hour < 24 ? n.hour : -1, sky: own(WEATHER, n.weather) ? n.weather : '', place: own(BIOMES, n.place) ? n.place : '', deeds: deeds(n.deeds) };
}

/** Its sentences. The dot of "Mr." ends none. */
const sentences = (s) => s.match(/(?:\b(?:Mr|Mrs|Ms|Dr|St)\.|[^.!?])+[.!?]?/g) || [s], first = (s) => sentences(s)[0];
const ASKS = /\b(what (should|can|do|must) (i|we)|what('s| is)? (now|next)|where (should|do|must|can) (i|we)|next|tasks?|quests?|to do)\b/i;
const NOW = /\b(weather|rain\w*|storm\w*|snow\w*|mist\w*|sun(ny|shine)?|sky|cold|warm|wet|hour|late|early|today|tonight|night|morning|evening|what time|time is it|good day)\b/i, HERE = /\b(where (am i|are (we|you))|(what|which) (is|place is|village is) this|what('s| is) this place)\b/i;
const LATELY = /\b(i('ve| have)? (did|done|beat|won|found|finished|cooked|lit|solved)|did i|have i|lately|news|heard|proud)\b/i, GIFTS = /\b(give me|gifts?|rewards?|coins?|money|glint|starseeds?|free|quests?|tasks?|(a|an|any|some|another|more) (jobs?|work|errands?)|(jobs?|work|errands?) for me)\b/i;
const FAMILY = /^(child|children|kids?|sons?|daughters?|family|families|married|marry|wife|husband|partner|brothers?|sisters?|siblings?|mother|father|mum|mom|dad|parents?|gran|grandmother|grandma|grandfather|aunt|uncle|cousins?|relatives?)$/;
/** One word leads to the other: who asks for a pet means the snail. */
const PET = /^(pets?|animals?|creatures?|snails?|dogs?|cats?|birds?|crows?|lampmoths?|moths?|sheep|bees?|frogs?|horses?|mare|goose|heron|gulls?|goats?)$/, SHORT = /^(son|pet|dog|cat|bee|mum|mom|dad|eat|fog|hem|sea|tea|map|ice|egg)s?$/, COMMON = /^(what|when|where|which|have|your|you|like|with|this|that|from|about|them|they|their|does|tell|could|would|should|will|been|were|there|here|some|make|made|know|people|good|every|never)$/;
const stems = (s) => new Set(s.toLowerCase().split(/[^a-z]+/).filter((w) => (w.length > 3 || SHORT.test(w)) && !COMMON.test(w)).map((w) => (FAMILY.test(w) ? 'family' : PET.test(w) ? 'pet' : w.replace(/(ing|ies|es|ed|s|y|e)$/, '').slice(0, 7))));
/** The one sentence of somebody's part that speaks of what the player speaks of, or ''. */
function fact(who, text) {
  const p = partOf(who), asked = stems(text); for (const w of ['family', 'pet']) if (factsOf(who)[w]) asked.delete(w); let best = '', most = 0;
  for (const s of sentences((p.me + ' ' + p.know).split(' How you talk')[0]).slice(1)) { let n = 0; for (const w of stems(s)) if (asked.has(w)) n++; if (n > most) { most = n; best = s.trim(); } }
  return best;
}
/** Home, pet and family of somebody: from facts.mjs, or from the part in their own file. null = not stated there. */
export function factsOf(who) {
  if (own(FACTS, who)) { const [home, pet, family] = FACTS[who]; return { home, pet, family }; }
  const g = { ...(card(who).persona || {}), ...(own(CAST, who) ? CAST[who] : {}) }, of = (k) => (typeof g[k] === 'string' ? text(g[k], 120) : null);
  return { home: of('home'), pet: of('pet'), family: of('family') };
}
const about = (words, re) => words.toLowerCase().split(/[^a-z]+/).some((w) => re.test(w));
/** The whole instruction for one reply: who they are, where they live, their pet and family. The less else the small model hears about itself,
 *  the faster it answers and the more it listens to the player. Everything else (a fact of their own, the hour and sky, the deeds, the next task)
 *  joins only when the player's words touch it. Words about what is forbidden stay out: they made Apple's filter refuse harmless questions.
 *  The player's name and title join only when they matter: told each time, the model put them into nearly every answer.
 *  "A visitor", because "somebody you know" made it guess who that is. */
export function persona(who, at, text = '') {
  const to = HEROES[at.as].name, more = [], own_ = fact(who, text), f = factsOf(who);
  if (FOLK[who]?.regional) {
    // A campus guide should use their own directions instead of the island's quest tracker.
    at = { ...at, place: '', step: null };
    if (ASKS.test(text) || HERE.test(text)) more.push(FOLK[who].persona?.know || '');
  }
  if (own_) more.push(own_);
  if (!f.pet && about(text, PET)) more.push('You have no pet.');
  if (!f.family && about(text, FAMILY)) more.push('You have no family here.');
  if (NOW.test(text)) more.push((at.hour >= 0 ? 'It is ' + hourText(at.hour) + '.' : PHASE[at.phase]) + (at.sky ? ' ' + (SKY[at.sky] || 'The weather: ' + WEATHER[at.sky].name + '.') : '') + (at.place ? ' You are in ' + BIOMES[at.place].name + '.' : ''));
  else if (HERE.test(text)) more.push((f.home && !own(HEROES, who) ? 'You both stand ' + f.home + '.' : '') + (at.place ? ' You are in ' + BIOMES[at.place].name + '.' : ''));
  if (at.deeds && LATELY.test(text)) more.push('Lately ' + to + ' ' + at.deeds + '.');
  if (at.step && ASKS.test(text)) more.push('The visitor\'s next step is exactly this: ' + at.step + '.');
  if (GIFTS.test(text)) more.push((at.step && ASKS.test(text) ? '' : 'You need no help today. ') + 'You own nothing that you could give away.');      // a fact, not an order: "say that …" was repeated word for word
  const name = nameOf(who), me = first(partOf(who).me), named = /\b(my name|who am i|(know|remember|recogni[sz]e) me)\b/i.test(text);
  return 'You are ' + (me.startsWith(name.split(' ')[0]) ? me : name + ', ' + me) + ' You live ' + (f.home ? f.home + ', ' : '') + (FOLK[who]?.regional ? 'in the wider world.' : 'on the island of World.') + (f.pet ? ' ' + f.pet : '') + (f.family ? ' ' + f.family : '')
    + (isChild(who) ? ' You are a child; everything you say is innocent.' : '') + (more.length ? ' ' + more.join(' ') : '')
    + ' You talk with ' + (named ? to + ', the ' + HEROES[at.as].title + ', whom you know' : 'a welcome visitor') + '. Answer exactly what was said, in one or two short spoken sentences.';
}
export const heroName = (at) => HEROES[at.as].name.split(' ')[0];
export const said = (at, text) => 'They say: “' + text.replace(/[“”"]/g, '\'') + '”';
