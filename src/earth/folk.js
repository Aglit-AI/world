// =============================================================================
// Aglitica: earth/folk.js — the people of Waxwick and Drumleaf: who they are, how they look, what they tell. All our own.
// They join NPCS once the land is built (like folk/index.js), so the first island keeps its shape. Bodies: anime/folk/parts.js.
// =============================================================================
import { CAMPUS } from './quillrise/people.js';
import { FOUNDERS, MARKETS, residents } from './residents.js';
import { TRAILS, PLACE } from './lands.js';
import { G, reservedZones, gatherNodes } from '../core.js';
import { NPCS, DIALOGUES } from '../data.js';
import { registerFolk } from '../anime/villagers.js';
import { kit } from '../anime/folk/parts.js';
import { SLIGHT, STOUT, BROAD, CHILD } from '../anime/folk/builds.js';

const seen = (id) => !!G.world.areas[id];
export const PEOPLE = [
  // Oda Tallow. Outline: a tall poured hat that leans like a melted candle, a wide apron. Cream, amber, teal.
  { id: 'oda_tallow', ...FOUNDERS.oda_tallow, title: 'Keeper of the Long Candle', height: 1.66, skin: '#c98f68', hair: ['#5a3440', '#38222e'], eyes: '#d98a2e', top: '#2f8f94', trim: '#fff0cf', low: '#c7793c', boots: '#5d3f3c', accent: '#ffc45a',
    F: { base: 'F', head: 1.1, lower: 'skirt', len: 0.2, sleeve: 'rolled', apron: '#fff0cf', front: 'buttons', cheeks: 0.6, shape: STOUT },
    more(K) { K.under(0.016); K.cap({ front: 0.58 }); K.fringe('part'); K.back(1.2, { rows: 1, flick: 0.018 }); K.hat([[0.001, 2.05], [0.24, 1.98], [0.42, 1.55], [0.66, 1.0], [1.04, 0.52], [1.22, 0.2], [1.3, 0.02], [1.14, -0.1]], { col: '#fff0cf', y0: 0.016, lean: 0.05, dip: (a, v) => 0.03 * Math.max(0, Math.sin(a * 5)) * -v, paint: (p) => { p.grad([[0, '#ffd98c'], [0.35, '#fff3d6'], [1, '#f0cfa0']]); p.folds(9, '#cda07c', { seed: 4 }); } }); K.strap('#8a5a3c', { s: 1, w: 0.014 }); K.satchel('#a9774e', '#ffc45a', { s: -1, size: 1.05 }); },
    first: ['Mind the drips, they are friendly but they are hot. Oda Tallow. I keep the Long Candle.', 'You came over the water? From the small green island in the middle? We see your dwamps on clear nights. We always wondered whether you saw ours.'],
    hello: ['The Long Candle has burned since before the stone here had corners. I only trim it.', 'Wind from the north today. Listen, and the Comb will tell you the hour.'],
    asks: [['What is the Mend?', ['The sky cracked once, right round the world. The lands began to slide off in two directions, like soup off a tilted table.', 'Then the sky dripped into the crack and set hard, and held it. Those arches out at sea are the drips. We are a town of candle makers. We feel we understand it.']], ['Why does everything here have six sides?', ['Ask the stone. It grew that way, slowly, while it cooled. We built the houses to match so it would not feel stared at.']], ['What is the Humming Comb?', () => [seen('e_comb') ? 'You have sat on the listening stone! Then you know. Low note, fair weather. High note, take in the washing.' : 'Follow the path north, up the steps. Pipes of stone, taller than my candle. The wind plays them. Nobody has ever worked out who tuned them.']]],
    barks: ['Drip, drip. That is the clock.', 'Trim the wick, not the flame.', 'Somebody left a boat at the mole again.'] },
  // Pim Sootwick. Outline: a small round figure under hair like a blown-out match. Soot, coral, cream.
  { id: 'pim_sootwick', ...FOUNDERS.pim_sootwick, title: 'Lamplighter, nearly', height: 1.24, skin: '#f0c49c', hair: ['#4a4458', '#2c283a'], eyes: '#3fa0a0', top: '#ff8a6b', trim: '#fff0cf', low: '#4d5a78', boots: '#5d3f3c', accent: '#ffd071',
    F: { base: 'S', head: 1.26, lower: 'none', sleeve: 'cuffed', front: 'open', shirt: '#fff0cf', cheeks: 1, eye: 1.08, shape: CHILD },
    more(K) { K.cap({ front: 0.6 }); K.curls({ size: 0.034, off: 0.03, n: 74, keep: (a, t) => t < 1.05 || Math.cos(a) < 0.2 }); K.goggles('#d98f45', '#9fe0ea', { dy: 0.055 }); K.pole('#8a5a3c', 1.05, { r: 0.011, s: 1, tilt: 0.4 }); },
    first: ['I light the posts! All eight! Well, seven. The eighth one lights me.', 'Did you come through the Mend? Did you touch it? Grandmother says it rings if you touch it.'],
    hello: ['I counted the stitches from the mole. I got to nine and then a gull sat on one.', 'If you freeze the sea, can I stand on it? I weigh almost nothing.'],
    asks: [['What is over there?', ['West? Your island, then the stitches, then a land made of leaves. A sailor said you can hear it raining before you can see it.', 'And past the fog there is more. The fog is the hem, Oda says. They have not finished sewing there yet.']], ['Any good hiding places?', ['Behind the pipes at the Comb. But do not giggle. It comes out as music.']]],
    barks: ['Seven lit! One to go!', 'I am taller than last week.', 'It is not soot, it is my colour.'] },
  // Baro Thum. Outline: broad shoulders and a drum carried like a shell. Brick, sea blue, pale yellow.
  { id: 'baro_thum', ...FOUNDERS.baro_thum, title: 'Drum Maker', height: 1.86, skin: '#8a5638', hair: ['#e8e0f0', '#a89cc0'], eyes: '#d9a33a', top: '#b8485a', trim: '#f2d9a8', low: '#2c6f86', boots: '#54404a', accent: '#6cc98a',
    F: { base: 'M', head: 1.02, lower: 'none', sleeve: 'rolled', shirt: '#f2d9a8', front: 'open', bigArms: 1.12, brows: 1, old: 1, shape: BROAD },
    more(K) { K.cap({ front: 0.5, back: 1.5 }); K.fringe('back'); K.back(1.2, { rows: 1, flick: 0.02 }); K.beard(0.04 * K.E, { tash: 1, w: 0.018 }); K.strap('#8a5a3c', { s: 1, w: 0.016 }); K.strap('#8a5a3c', { s: -1, w: 0.016 }); },
    first: ['Shh. There. Did you hear it? Two short, one long. That is rain on the Bowl. It will be here in one minute.', 'Baro Thum. I make the houses. They are drums first, houses second. A house that sounds wrong will never keep you dry.'],
    hello: ['Knock on a wall before you enter. Not for manners. For the note.', 'The First Drum has not been touched by a hand in four hundred years. Only by water.'],
    asks: [['Why is the rain late here?', ['The leaves are broad. A drop lands on the top one, rests, tells its story, and moves down. By the time it reaches you it has been to seven parties.']], ['Tell me about the Rain Bowl.', () => [seen('e_rainbowl') ? 'You stood under it. Then you are wet, and wiser. My mother climbed it once. She says there are fish.' : 'Follow the sound of falling water, west and a little up. A tree so old that its crown sank into a bowl. It is always a little too full. That is where all our weather is kept.']], ['What is on the other side of the Mend?', ['One small island with a very proud dwamp. And past it, I am told, a gold land where the ground has corners. I would not sleep well there.']]],
    barks: ['Two short, one long.', 'That wall is flat. I mean the note.', 'Rain in one minute.'] },
  // Ysa Mirl. Outline: a slight figure under one leaf as wide as her arms. Pink, deep green, cream.
  { id: 'ysa_mirl', ...FOUNDERS.ysa_mirl, title: 'Leaf Mender', height: 1.6, skin: '#d9a078', hair: ['#2f6f68', '#1a4550'], eyes: '#e86fa0', top: '#f0a0c0', trim: '#fff3dc', low: '#23635f', boots: '#5a4a44', accent: '#ffd257',
    F: { base: 'G', head: 1.16, lower: 'skirt', len: 0.36, sleeve: 'wide', front: 'sash', cheeks: 0.8, legs: '#23635f', shape: SLIGHT },
    more(K) { K.cap({ front: 0.6 }); K.fringe('sweep'); K.long(0.24, { n: 3 }); K.flower(K.D(1.15, 0.72, 0.03), 0.026 * K.E, '#ff9cc4'); K.leaf(K.D(-0.9, 0.6, 0.05), 0.07 * K.E, '#3fae84', -0.7); K.leaf(K.D(-1.4, 0.66, 0.05), 0.06 * K.E, '#6cc98a', -1.1); K.satchel('#5f8a5c', '#ffd257', { s: 1, size: 0.9 }); },
    first: ['Do not step on that one, please, it is somebody\'s roof. Next year. It is growing.', 'I am Ysa. When a leaf tears I sew it. With spider thread and patience, mostly patience.'],
    hello: ['Green side up. That is the whole craft. The rest is stitches.', 'You smell of sea. Did you walk across? On ice? How cold, how lovely.'],
    asks: [['How do you mend a leaf?', ['Small stitches, along the rib, never across. My teacher learned it by looking at the arches in the sea.', 'Whoever sewed the world did it quickly. But they did it along the rib.']], ['Where can I walk safely?', ['The path up the hill is dry. Mosswade, south over the water, is not. Something with a frill lives there and it is only shy until it is not.']]],
    barks: ['Along the rib, never across.', 'Hold still, little roof.', 'Four stitches, one song.'] },
];

// Local guides and their neighbours share the existing village rigs and dialogue system.
const locals = {
  volcano: ['Glassblower','Vent Scout','#c34632','I make windowpanes from the black sand. On a good day the mountain heats the furnace for us. On a bad day we all get new windows.','Pyredrake breathes straight down a lane. Step sideways, then watch for the falling lava.'],
  underwater: ['Pearl Diver','Reef Warden','#177f9c','That pink shell holds our biggest pearl. Once a passing fish mistook it for an egg and sat on it for a week.','Jump the Megalodon’s breaking wave. Keep away from the tail when it turns.'],
  space: ['Orbit Mapper','Meteor Spotter','#5751b3','The little blue moons on our tower help me explain orbits. They also tell me which way the wind blows, which is alarming up here.','Stormcoil calls lightning onto marked ground. Spread out so a friend has somewhere safe to dodge.'],
  skyisland: ['Wind Miller','Wing Coach','#3c9460','That mill was meant to grind grain. The wind is so strong that the first sack of flour fell as snow down below.','Jump Rimewing’s ice wave and sidestep the beam. Land before you try to roll.'],
  hell: ['Lantern Keeper','Last Boatman','#c95649','Each lamp is a fare for the crossing. If you hear one go out, someone made it home.','When the Ferryman raises his oar, jump the wave. Sidestep the beam and hit the coal in his chest.'],
  galaxy: ['Radio Operator','Armorer','#81429c','We tune the five rods on the tower to catch messages from stranded pilots. Yesterday I picked up a very good soup recipe.','When Lucas turns blue, break the armor with three hammer blows or one perfect parry. Watch for the red execution mark.'],
  windlea: ['Miller','Kite Maker','#378a93','We used to fly kites by the mill. Then one got wound around the axle. Best flour we ever made.','Follow the lamps south for a clear run. Keep your string away from the sails!'],
  cloverholm: ['Clock Keeper','Gardener','#448253','I set the clock by the first clover to open. We run a little late in winter.','The clock is north of the gate. Meet your friends under its face.'],
  farsteps: ['Beacon Keeper','Boatwright','#3886bd','When the fog gets thick we light the beacon and bang on the pots. The gulls join in.','Look for a flame above the leaf roofs on your way back across the straits.'],
  rustwater: ['Potter','Glaze Maker','#ba622c','Iron in the clay gives our cups the colour of sunset. Even the chipped ones look good.','The kiln is north of the stalls. Follow the copper roofs back to the gate.'],
  northhem: ['Night Guard','Lookout','#664594','We keep one eye on the spire and one on the road. Last night something huge moved on both sides.','The Nightfall Piper waits east. Another giant guards the west. Regroup at the gate before heading out.'],
  southhem: ['Fire Keeper','Scout','#ac3451','We carry a coal from the village fire in every lantern. If the fire goes out, any one of us can restart it.','Ashhorn is west. Gloomlily is east. If you take a hit, get back to the gate to heal.'],
};
// Shared tailoring keeps the costume and accessories in the existing skin atlas.
// Each pair wears its town colours, but a different silhouette and a trade emblem.
const uniforms = {
  volcano: ['#faac5f','#512535','#451e29','#eb6a42','lamp','bun','sweep'],
  underwater: ['#9bffed','#214062','#125167','#beecff','coin','part','back'],
  space: ['#ffdc85','#2d2255','#393264','#8da7ff','star','straight','part'],
  skyisland: ['#fff8c6','#285665','#bc7359','#6a381e','moth','sweep','wisps'],
  hell: ['#ffb556','#362240','#26182a','#b16547','lamp','bun','part'],
  galaxy: ['#74efff','#33254e','#643f92','#202643','star','part','back'],
};
function dress(land,i) {
  const palette=uniforms[land];
  if (!palette) return {};
  const [accent,low,first,second,motif,style,other]=palette;
  const hair=i ? second : first, cut=i ? other : style;
  const goggles=land==='volcano' || land==='underwater' && !i || land==='galaxy' && i;
  const cloak=land==='skyisland' || land==='hell' || land==='space';
  const elder=i && land==='hell';
  return {
    hair:[hair,low], eyes:i ? first : accent, accent, low, trim:'#fff1cf',
    height:i ? (elder ? 1.79 : 1.83) : land==='skyisland' ? 1.57 : 1.69,
    F:{ base:i?'M':'F', shape:i ? (goggles?BROAD:SLIGHT) : (land==='volcano'?STOUT:SLIGHT),
      head:i?1.04:1.1, eye:i ? .96 : 1.04, cheeks:i ? .26 : .58, brows:i?1:0, old:elder?1:0,
      glasses:land==='space' && !i ? '#594767' : null,
      lower:i?'none':cloak?'skirt':'coat', len:.34, sleeve:goggles?'rolled':'cuffed',
      motif, front:i?'buttons':cloak?'sash':'open', shirt:low, cape:cloak ? .29 : 0,
      apron:land==='volcano'&&!i ? '#784039':null, idleAlt:i?'idleFold':null },
    more(K) {
      K.cap({front:.56}); K.fringe(cut==='bun'?'wisps':cut,i?-1:1);
      if(cut==='bun') K.knot(K.comb(Math.PI,.42),.063*K.E);
      else if(!i && !cloak) K.long(.22,{n:3,wave:.01});
      else K.back(i?1.28:1.48,{rows:1,flick:land==='skyisland' ? .043 : .021});
      if(elder) K.beard(.055*K.E,{w:.02});
      if(goggles) K.goggles('#db974d',land==='volcano'?'#69cad4':accent,{dy:.055,e:.029});
      else if(land==='skyisland') {
        const pin=K.band(low,{dy:.036,e:.025,tilt:.009});
        K.feather(pin(1.32,.005),.155*K.E,accent,{tip:'#8adadf'});
        K.feather(pin(1.51,.005),.11*K.E,'#e7ffff',{up:.26,tip:accent});
      } else if(!i) K.flower(K.D(1.18,.71,.032),.024*K.E,accent);
      if(!cloak || !i) {
        K.strap(low,{s:1,w:.012});
        K.satchel(low,accent,{s:-1,size:i?1:.85});
      }
    },
  };
}

for (const [land, local] of Object.entries(locals)) {
  const village = PLACE['port_'+land].name, [job,trade,top,story,route] = local;
  const [,b] = MARKETS[land];
  const trail = TRAILS.find(t=>t.end.land===land), court = PLACE[land+'_arena'];
  const outing = trail
    ? ['Where can I find wildlife?', ['Leave by the '+trail.exit+' road. Follow the trail to '+trail.end.name+'.', trail.end.subtitle]]
    : ['Where is the arena?', ['Take the north road to '+court.name+'. Leave the tower behind you.',court.subtitle]];
  for (const [i,person] of residents(land,PLACE).entries()) {
    const {name} = person;
    const template = PEOPLE[i ? 2 : land === 'volcano' || land === 'galaxy' ? 0 : 3];
    PEOPLE.push({ ...template, ...person, title:i ? trade : job, top, ...dress(land,i),
      first:['Welcome to '+village+'! I’m '+name+'.', i ? route : story],
      hello:[i ? route : story, 'Good to see you back in '+village+'.'],
      asks: i ? [[court ? 'Any advice for the fight?' : 'Where should I go?', [route]], outing, ['Where can I rest?', ['Stand by the gate at the crossroads. It heals you for free.']]]
        : [['Tell me about '+village+'.', [story]], ['Who knows the roads?', ['Talk to '+b+' across the market.',route]]],
      barks:[i ? 'Need directions?' : 'Welcome to '+village+'!'] });
  }
}

// Campus residents use the same registered bodies in conversation and play.
for (const [i, person] of CAMPUS.entries()) {
  const masculine = person.style % 2, glasses = person.style >= 2;
  const role = ['skyisland','underwater','space','hell'][person.style];
  const look = dress(role, masculine);
  PEOPLE.push({ ...PEOPLE[masculine ? 2 : 3], ...person, ...look,
    skin:['#c68660','#8c573d','#dfac83','#efc099','#a66547'][i % 5],
    hair:[['#3e2e3c','#201c34'],['#7c4833','#422836'],['#302935','#171735'],['#a77853','#6a4030']][(i*3+Math.floor(i/4))%4],
    F:{ ...look.F, cape:0, glasses:glasses ? '#453957' : null, lower:masculine?'none':'coat' },
  });
}

function body(p) {
  registerFolk(p.id, { hair: 'own', ...p.F, more: (c) => p.more(kit(c)) });
  return { height: p.height, headScale: p.F.head, build: 'small', skin: p.skin, hair: { color: p.hair[0], shade: p.hair[1], style: 'short', length: 0.3 }, eyes: { color: p.eyes, style: 'round', brow: 'soft' }, mouth: 'smile', outfit: { style: 'tunic', top: p.top, trim: p.trim, bottom: p.low, boots: p.boots, gloves: p.skin, accent: p.accent }, extras: [], weapon: null };
}
let registered = false;
export function init() {
  if (registered) return;
  reservedZones(); gatherNodes();                              // both read NPCS once: before ours join
  for (const p of PEOPLE) { const id = p.id, D = 'earth_' + id, met = () => G.quests.flags['folk_met_' + id];
    NPCS[id] = { id, name: p.name, title: p.title, x: p.x, z: p.z, yaw: p.yaw, showWhen: null, model: body(p), child: !!p.child, timid: true, talk: [{ when: null, dialogue: D }], services: [], barks: p.barks };
    const say = (key, lines, more = {}) => { DIALOGUES[key] = Object.defineProperties({ ...more }, { lines: { enumerable: true, get: () => lines().map((t) => [id, t]) } }); };
    say(D, () => (met() ? [p.hello[(G.time.day | 0) % p.hello.length]] : p.first), { choices: [...p.asks.map(([text], i) => ({ text, goto: D + '_' + i, actions: [['flag', 'folk_met_' + id]] })), { text: 'Goodbye.', actions: [['flag', 'folk_met_' + id]] }] });
    p.asks.forEach(([, a], i) => say(D + '_' + i, typeof a === 'function' ? a : () => a)); }
  registered = true;
}
