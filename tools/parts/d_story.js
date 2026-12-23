
// -----------------------------------------------------------------------------
// NPCS
// -----------------------------------------------------------------------------
// x,z absolute world position (y from terrain). yaw: facing (0 = +Z/south, PI = north).
// hero: uses HEROES[hero].model (story stand-ins for heroes not yet in the party).
// showWhen: condition (see core.checkCond) - NPC exists only while it holds (null = always).
// shop: SHOPS id. services: extra menu entries offered at the end of idle talk
//   ('cook' | 'forge' | 'starcall' | 'loom' | 'commissions' | 'rest').
// talk: ordered list of { when, dialogue } for idle conversation - first whose `when` holds is used
//   (quest objectives and quest offers targeting this NPC take priority, see CONTRACT quests.js).
// barks: one-liners shown as a small speech bubble when the hero walks past.
export const NPCS = {
  elder_wick: {
    id: 'elder_wick', name: 'Apu', title: 'Village Elder · Keeper of the Skyloom', x: -20.6, z: 278.4, yaw: 0.1, showWhen: null,
    model: { height: 1.42, headScale: 1.2, build: 'small', skin: '#f0d0b0',
      hair: { color: '#f4f0ff', shade: '#c9c0e0', style: 'bun', length: 0.4 }, eyes: { color: '#8a6fd0', style: 'sleepy', brow: 'soft' }, mouth: 'smile',
      outfit: { style: 'robe', top: '#6f5fd0', trim: '#ffd84a', bottom: '#4a3f8a', boots: '#3a3048', gloves: '#f0d0b0', accent: '#ffe9a8', cape: { color: '#4a3f8a', inner: '#ffd84a', length: 0.8 } },
      extras: ['lantern', 'glasses'], weapon: null },
    talk: [
      { when: { questDone: 'mq6' }, dialogue: 'wick_idle_epilogue' },
      { when: null, dialogue: 'wick_idle' },
    ],
    services: ['loom'],
    barks: ['My best friend Yi brings me purple irises. I save the prettiest one for her.', 'The sky looks a touch steadier today.', 'Have you eaten? You look like you have not eaten.'],
  },
  pella: {
    id: 'pella', name: 'Pella Marrowby', title: 'Cook, The Simmering Kettle', x: -28.6, z: 302.4, yaw: 1.3, showWhen: null, shop: 'pella',
    model: { height: 1.55, headScale: 1.08, build: 'round', skin: '#e8b890',
      hair: { color: '#c8562e', shade: '#8a361e', style: 'curly', length: 0.5 }, eyes: { color: '#5a8a3a', style: 'round', brow: 'arched' }, mouth: 'grin',
      outfit: { style: 'apron', top: '#3f9ad9', trim: '#fff6e6', bottom: '#6b4a3a', boots: '#5a3f2a', gloves: '#e8b890', accent: '#ffd84a', skirt: true },
      extras: ['apron', 'cap'], weapon: null },
    talk: [{ when: null, dialogue: 'pella_idle' }],
    services: ['cook'],
    barks: ['Stew is on!', 'Somebody has been at my sunberries again.', 'Wardens eat free. Wardens also wash up.'],
  },
  brannoc: {
    id: 'brannoc', name: 'Jo', title: 'Smith, Jojo\'s Flint', x: -11, z: 288, yaw: -1.2, showWhen: null, shop: 'brannoc',
    model: { height: 1.78, headScale: 0.98, build: 'sturdy', skin: '#c89a70',
      hair: { color: '#3a3a48', shade: '#22222e', style: 'short', length: 0.2 }, eyes: { color: '#6a5a4a', style: 'sharp', brow: 'stern' }, mouth: 'neutral',
      outfit: { style: 'vest', top: '#5a5a6e', trim: '#d9603f', bottom: '#3a3a48', boots: '#2a2a34', gloves: '#6b4a3a', accent: '#ff8a3a' },
      extras: ['beard', 'apron'], weapon: null },
    talk: [{ when: null, dialogue: 'brannoc_idle' }],
    services: ['forge'],
    barks: ['Fresh bread at noon. Follow your nose!', 'The daughter is the sign-painter. I just hit things.', 'Bring ore. I am not made of ore.'],
  },
  orrin: {
    id: 'orrin', name: 'Orrin Dabble', title: 'Stargazer of the Starwell', x: 8.4, z: 324.6, yaw: -2.2, showWhen: null, shop: 'orrin',
    model: { height: 1.70, headScale: 1.05, build: 'slim', skin: '#f6dcc0',
      hair: { color: '#2a3f7a', shade: '#1a2850', style: 'long', length: 0.9 }, eyes: { color: '#ffd84a', style: 'wide', brow: 'arched' }, mouth: 'open',
      outfit: { style: 'robe', top: '#2a2460', trim: '#ffe9a8', bottom: '#1e1a3a', boots: '#1e1a3a', gloves: '#2a2460', accent: '#c9b8ff', cape: { color: '#1e1a3a', inner: '#6f5fd0', length: 0.9 } },
      extras: ['wideHat', 'starPin'], weapon: null },
    talk: [{ when: null, dialogue: 'orrin_idle' }],
    services: ['starcall'],
    barks: ['Seventeen new stars last night! Or one very fast one.', 'Do not lick the Starwell. Again.', 'The Hollow is exactly as big as yesterday. Good, good.'],
  },
  juno: {
    id: 'juno', name: 'Juno Tallow', title: 'Lampmoth Wrangler (Age 8)', x: -23.6, z: 314.6, yaw: 1.5, showWhen: null,
    model: { height: 1.12, headScale: 1.32, build: 'small', skin: '#ffe0c4',
      hair: { color: '#ffd84a', shade: '#d0a030', style: 'ponytail', ahoge: true, length: 0.4 }, eyes: { color: '#3f9ad9', style: 'wide', brow: 'arched' }, mouth: 'open',
      outfit: { style: 'tunic', top: '#ff8fb0', trim: '#fff6e6', bottom: '#5a6ab0', boots: '#8a5a3c', gloves: '#ffe0c4', accent: '#ffd84a', skirt: true },
      extras: ['bow', 'satchel'], weapon: null },
    talk: [
      { when: { questDone: 'sq_moths' }, dialogue: 'juno_idle_done' },
      { when: null, dialogue: 'juno_idle' },
    ],
    services: [],
    barks: ['Biscuit says hi!', 'I am going to be a Warden. I already have the running.', 'Do you know how many moths is too many moths? Trick question.'],
  },
  ilse: {
    id: 'ilse', name: 'Captain Ilse Verrow', title: 'Captain of the Lantern Wardens', x: -18, z: 345, yaw: 3.0, showWhen: null,
    model: { height: 1.76, headScale: 1.0, build: 'tall', skin: '#d8a880',
      hair: { color: '#8a8aa0', shade: '#5a5a70', style: 'ponytail', length: 0.6 }, eyes: { color: '#d9603f', style: 'sharp', brow: 'stern' }, mouth: 'neutral',
      outfit: { style: 'armor', top: '#d9603f', trim: '#ffd84a', bottom: '#3a3a52', boots: '#2a2a3a', gloves: '#3a3a52', accent: '#fff1d6', cape: { color: '#d9603f', inner: '#fff1d6', length: 0.6 } },
      extras: ['pauldron', 'eyepatch'], weapon: null },
    talk: [{ when: null, dialogue: 'ilse_idle' }],
    services: ['commissions'],
    barks: ['Patrol in pairs.', 'Report anything that glows and should not.', 'Stand up straight, Embergale.'],
  },
  fenwick: {
    id: 'fenwick', name: 'Fenwick', title: 'Optimistic Angler', x: -108, z: 214, yaw: -1.6, showWhen: null,
    model: { height: 1.62, headScale: 1.05, build: 'round', skin: '#e0b088',
      hair: { color: '#b8b4ac', shade: '#8a867e', style: 'bald', length: 0 }, eyes: { color: '#4a6a8a', style: 'sleepy', brow: 'soft' }, mouth: 'smile',
      outfit: { style: 'vest', top: '#8fae96', trim: '#f3e2ae', bottom: '#5a6a52', boots: '#3a4a3a', gloves: '#e0b088', accent: '#d9603f' },
      extras: ['wideHat', 'moustache', 'pipe'], weapon: null },
    talk: [
      { when: { questDone: 'sq_float' }, dialogue: 'fenwick_idle_done' },
      { when: null, dialogue: 'fenwick_idle' },
    ],
    services: [],
    barks: ['Any minute now.', 'They are biting somewhere, I am sure of it.', 'Shh. You will scare the... well. You would, if there were any.'],
  },
  brindle: {
    id: 'brindle', name: 'Gen', title: 'Travelling Merchant (and Mr. Brianton)', x: 31, z: 304.2, yaw: 3.14, showWhen: null, shop: 'brindle',
    model: { height: 1.50, headScale: 1.12, build: 'small', skin: '#c89070',
      hair: { color: '#3fb8b0', shade: '#2a8a84', style: 'bob', length: 0.45 }, eyes: { color: '#ffb020', style: 'sharp', brow: 'arched' }, mouth: 'cat',
      outfit: { style: 'coat', top: '#e0a03a', trim: '#3fb8b0', bottom: '#6b4a3a', boots: '#4a3028', gloves: '#3fb8b0', accent: '#fff1d6', scarf: { color: '#3fb8b0', tail: 0.5 } },
      extras: ['wideHat', 'backpack'], weapon: null },
    pet: { kind: 'packSnail', name: 'Mr. Brianton', dx: -2.6, dz: 0.4 }, // world-space offset; quests.js asks world.makeProp('packSnail')
    talk: [{ when: null, dialogue: 'brindle_idle' }],
    services: [],
    barks: ['Fine goods! Slightly singed!', 'Mr. Brianton sets the prices. I only apologise for them.', 'No refunds. He is very firm about that.'],
  },
  hesper: {
    id: 'hesper', name: 'Old Hesper', title: 'Hermit of the Foothold', x: -108, z: -218, yaw: 0.4, showWhen: null, shop: 'hesper',
    model: { height: 1.52, headScale: 1.1, build: 'small', skin: '#d8b8a0',
      hair: { color: '#e9fbff', shade: '#a8c8dc', style: 'long', length: 1.0 }, eyes: { color: '#5fb8f0', style: 'sleepy', brow: 'flat' }, mouth: 'neutral',
      outfit: { style: 'coat', top: '#5a7ab0', trim: '#e9fbff', bottom: '#3a4a7a', boots: '#2a3050', gloves: '#e9fbff', accent: '#ffd27a', scarf: { color: '#e9fbff', tail: 0.7 } },
      extras: ['hood', 'beard', 'lantern'], weapon: null },
    talk: [{ when: null, dialogue: 'hesper_idle' }],
    services: ['rest'],
    barks: ['Kettle is hot.', 'The mountain is listening. Speak kindly.', 'Close the flap, you are letting the quiet out.'],
  },
  // --- heroes as NPCs before they join
  niv_npc: {
    id: 'niv_npc', name: 'Niv', title: 'Cartographer', x: 98, z: 198, yaw: 2.6, hero: 'niv',
    showWhen: [{ questActive: 'mq1' }, { notFlag: 'niv_joined' }],
    talk: [{ when: null, dialogue: 'niv_wait' }], services: [], barks: [],
  },
  tock_npc: {
    id: 'tock_npc', name: 'Tock', title: 'Stormwright', x: -360, z: -20, yaw: 1.2, hero: 'tock',
    showWhen: [{ notFlag: 'tock_joined' }],
    talk: [{ when: null, dialogue: 'tock_wait' }], services: [], barks: ['No, no, the OTHER left-handed sprocket.', 'It was right here. It was RIGHT here.'],
  },
  maren_npc: {
    id: 'maren_npc', name: 'Maren', title: 'Hedge-Warden', x: 252, z: 244, yaw: -1.2, hero: 'maren',
    showWhen: [{ notFlag: 'maren_joined' }],
    talk: [{ when: null, dialogue: 'maren_wait' }], services: [], barks: ['Careful where you step. That one is a herb. That one is also a herb.'],
  },
};

// -----------------------------------------------------------------------------
// DIALOGUES
// -----------------------------------------------------------------------------
// { lines: [[speakerId, text], ...], choices?: [{ text, goto?, actions?, when? }], actions?: [...], next?: dialogueId }
//   speakerId: an NPCS id, a HEROES id, or 'narrator'.
//   After the last line: if `choices` -> show them (a choice may `goto` another dialogue and/or run actions),
//   else run `actions`, then continue with `next` if set, else close.
// actions (run by quests.js): ['startQuest', questId] (ignores `requires`) ['flag', name] ['give', ref, n]
//   ['take', itemId, n] (removes up to n, never fails)
//   ['glint', n] ['starseeds', n] ['unlockHero', heroId] ['teach', recipeId] ['healParty']
//   ['openShop', shopId] ['openMenu', 'cooking'|'forge'|'starcall'|'loom'|'commissions'] ['setTime', hour]
//   ref = item id, or 'weapon:<id>' / 'relic:<id>'.
const D = {};

// ---- idle / services --------------------------------------------------------
D.wick_idle = { lines: [
  ['elder_wick', "The Skyloom weaves what the Hollow drops. Bring me shards, dear, and I shall weave you a second wind."],
], choices: [
  { text: 'Offer Hollow Shards', actions: [['openMenu', 'loom']] },
  { text: 'What is the Hollow, exactly?', goto: 'wick_lore' },
  { text: 'I should go.' },
] };
D.wick_lore = { lines: [
  ['elder_wick', "Look up. See the patch with no stars, like a pane knocked out of a window? That is the Hollow."],
  ['elder_wick', "Long ago the sky over Lumenreach cracked and a piece of it fell, temple and all. The Waydwamps were raised to prop up what was left."],
  ['elder_wick', "So we keep them lit. It is not a glamorous job. It is only the one keeping the roof on."],
] };
D.wick_idle_epilogue = { lines: [
  ['elder_wick', "Three new stars in the Hollow last night. Orrin fainted twice. It is mending, dear. Slowly, the way good things do."],
], choices: [
  { text: 'Offer Hollow Shards', actions: [['openMenu', 'loom']] },
  { text: 'Just checking on you.' },
] };
D.pella_idle = { lines: [
  ['pella', "Sit, sit! Or stand, if you are in a hurry, but stand near the pot. What will it be?"],
], choices: [
  { text: 'Browse the Kettle', actions: [['openShop', 'pella']] },
  { text: 'Use the cookpot', actions: [['openMenu', 'cooking']] },
  { text: 'Nothing, thanks.' },
] };
D.brannoc_idle = { lines: [
  ['brannoc', "I like to bake on the side. Try a cinnamon roll while I sharpen that blade. Same trick with both — get the heat just right."],
], choices: [
  { text: 'Browse the forge', actions: [['openShop', 'brannoc']] },
  { text: 'Upgrade equipment', actions: [['openMenu', 'forge']] },
  { text: 'Later.' },
] };
D.orrin_idle = { lines: [
  ['orrin', "Ah! A fellow looker-upper! The Starwell is humming tonight. Or today. It hums constantly, I have stopped keeping track."],
], choices: [
  { text: 'Make a Star Call', actions: [['openMenu', 'starcall']] },
  { text: 'Browse Starwell Sundries', actions: [['openShop', 'orrin']] },
  { text: 'How does a Star Call work?', goto: 'orrin_explain' },
  { text: 'Goodbye, Orrin.' },
] };
D.orrin_explain = { lines: [
  ['orrin', "Simple! Starseeds are bits of starlight that fell through the Hollow. Pour them in the Starwell, raise a lantern, and call."],
  ['orrin', "Something up there calls back. Usually it throws things. Weapons, relics, the odd sack of ore. Stars have no sense of gift-wrapping."],
  ['orrin', "The longer you go without something marvellous, the harder the well tugs. Forty calls at the very most. I counted. Then I counted again, for fun."],
  ['orrin', "You only find Starseeds out there, mind. Chests, deeds, favours. Nobody sells them. Believe me, I asked."],
] };
D.juno_idle = { lines: [
  ['juno', "Biscuit is my lampmoth. She is the best lampmoth. She is also currently the ONLY lampmoth, which is a whole other problem."],
] };
D.juno_idle_done = { lines: [
  ['juno', "Biscuit, Crumb, Dumpling and Sir Flaps are all home! I am training them to carry letters. So far they carry mostly my sandwich."],
] };
D.ilse_idle = { lines: [
  ['ilse', "Warden. The board has postings. Clear them and the village sleeps easier, which means I sleep at all."],
], choices: [
  { text: 'Check the Warden Board', actions: [['openMenu', 'commissions']] },
  { text: 'Any advice, Captain?', goto: 'ilse_advice' },
  { text: 'As you were.' },
] };
D.ilse_advice = { lines: [
  ['ilse', "Shells break to the right element. Fire on ice, storm on water. Hit a shield with its own kind and you are just polishing it."],
  ['ilse', "And mix your elements. One Warden lights the fuse, the next one is the spark. That is what a patrol is FOR."],
  ['ilse', "Also: glide. Embergale, you have a Windkite. I have watched you jog down a cliff."],
] };
D.fenwick_idle = { lines: [
  ['fenwick', "Mirror Lake. Finest fishing on the island. I have been here eleven years and I can feel my first one coming."],
] };
D.fenwick_idle_done = { lines: [
  ['fenwick', "With the old float back I can feel it, young'un. This is the year. Silverfin hug the reedy banks, if you fancy trying yourself."],
] };
D.brindle_idle = { lines: [
  ['brindle', "Welcome, welcome, to the only shop outside the east gate and therefore the best! Mr. Brianton, show the customer your shell."],
  ['narrator', "The enormous snail does nothing, with dignity."],
], choices: [
  { text: 'Browse the Emporium', actions: [['openShop', 'brindle']] },
  { text: 'Not today.' },
] };
D.hesper_idle = { lines: [
  ['hesper', "Mm. Climbers. Sit by the kettle. The mountain will still be there in ten minutes; it is very reliable that way."],
], choices: [
  { text: "Browse Hesper's kettle", actions: [['openShop', 'hesper']] },
  { text: 'Rest by the fire (heal party)', actions: [['healParty']] },
  { text: 'Wait until morning', actions: [['setTime', 7], ['healParty']] },
  { text: 'Thank you, no.' },
] };
D.niv_wait = { lines: [['niv', "The dwamp, Warden. Then conversation."]] };
D.tock_wait = { lines: [['tock', "If you see a small furious raincloud on a stick, that is mine, and I would like it back."]] };
D.maren_wait = { lines: [['maren', "Mind the boardwalk. The third plank is more of a suggestion."]] };

// ---- MQ1: A Lantern for the Road ---------------------------------------------
D.mq1_intro = { lines: [
  ['elder_wick', "There you are, Sorrel. Late, out of breath, and with jam on your collar. A Warden in every respect."],
  ['sorrel', "I ran the whole way! Mostly! There was a very interesting beetle."],
  ['elder_wick', "The Waydwamp on Windmill Rise went dark in the night. That is the third this month. The sky does not hold itself up, dear."],
  ['sorrel', "I can light it! I am extremely good at lighting things. Sometimes on purpose!"],
  ['elder_wick', "Hm. Take this. It was mine, when my knees were on speaking terms with me."],
  ['narrator', "Elder Apu hands over a folded Windkite. It smells of beeswax and old adventures."],
  ['elder_wick', "Jump, then hold on. It will do the rest. Follow the north road to the windmill, and Sorrel: LOOK before you leap."],
  ['sorrel', "Look, then leap. Got it. Definitely in that order."],
], actions: [['give', 'windkite', 1], ['flag', 'windkite']] };
D.mq1_niv = { lines: [
  ['niv', "Stop. You are standing on my baseline. I had this whole hill measured before THEY arrived."],
  ['sorrel', "They?"],
  ['niv', "Gloomkin. Four, possibly five; they will not hold still to be counted. They unscrewed the dwamp and are drinking the oil."],
  ['sorrel', "I am Sorrel! Lantern Warden! I am here about the dwamp!"],
  ['niv', "Nivienne Frostmere. Cartographer. I am here about my tripod, which one of them is wearing as a hat."],
  ['niv', "You hit the near ones. I will discourage the far ones. Try not to stand in front of my arrows; it ruins the trajectory."],
  ['narrator', "Niv has joined the party. Press 1-4 to switch between heroes; mixing their elements triggers reactions."],
], actions: [['unlockHero', 'niv'], ['flag', 'niv_joined']] };
D.mq1_end = { lines: [
  ['elder_wick', "I saw it flare up from the porch. Well lit, Sorrel. And you have brought a guest."],
  ['niv', "Nivienne. Your Warden trampled a week of survey flags. I am staying until he has helped me replace them."],
  ['sorrel', "She shoots SNOW, Elder! And when my fire hits her frost everything goes FWOOM!"],
  ['elder_wick', "Thawburst, we used to call that. Good. You will want every trick. That dwamp did not go out by itself, and neither did the other two."],
  ['elder_wick', "The Gloomkin are being bold because something has them stirred up. Something at the top of the island, I think."],
  ['elder_wick', "I know a boy who can tell us for certain. Lives on a bluff in the Pinecrown, where we asked him to. Tobiah Quillfeather. Bring him a kind word and stand well back."],
], actions: [] };

// ---- MQ2: The Tinker on the Bluff --------------------------------------------
D.mq2_tock = { lines: [
  ['tock', "Don't touch that! Or that. That one is fine. Actually no, that one is the worst one."],
  ['sorrel', "Are you Tobiah? Elder Apu sent us! Something is putting the Waydwamps out!"],
  ['tock', "It is TOCK, and I know. I measured it. The whole sky is sagging toward the Crown like a wet tent. I had the proof right here on my Stormbrolly."],
  ['niv', "Had."],
  ['tock', "Gloomkin took it! Marched off down to the Gate camp with my life's work held over their heads like a parade."],
  ['tock', "And they snuffed the shrine that powers my Waydwamp on the way out, purely to be rude."],
  ['sorrel', "We will get your umbrella back!"],
  ['tock', "Storm. Brolly. It is a precision instrument that happens to be umbrella-shaped."],
] };
D.mq2_shrine = { lines: [
  ['tock', "My Stormbrolly! Oh, you beautiful sulky thing, did they shake you? They shook you."],
  ['tock', "Right. The shrine just uphill. Three stone braziers; they like fire and they like it in a hurry. Light all three and the dwamp wakes up."],
  ['niv', "Sorrel. This is the single task you are suited for."],
  ['sorrel', "I KNOW! I am so excited!"],
], actions: [['give', 'stormbrolly', 1]] };
D.mq2_end = { lines: [
  ['tock', "There. Dwamp is lit, brolly is home, and my readings are... oh. Oh, that is worse than I thought."],
  ['tock', "It is not sagging. It is being PULLED. Something up on the Hollow Crown is reeling the sky in like a fish."],
  ['niv', "The Crown is sealed. It has been sealed since before the maps."],
  ['tock', "Then we unseal it! I am coming. Somebody has to carry the instruments, and it is going to be you two, but I shall supervise."],
  ['narrator', "Tock has joined the party. His Stormbrolly keeps zapping foes even after he steps back: start a reaction, then switch."],
  ['sorrel', "First we tell the Elder. Then... Maren! Maren knows the old paths. She will be down in the Glimmerfen with her herbs."],
], actions: [['unlockHero', 'tock'], ['flag', 'tock_joined']] };

// ---- MQ3: Roots in the Glimmerfen --------------------------------------------
D.mq3_maren = { lines: [
  ['maren', "Sorrel. You have grown. Sideways, mostly; you are still very short."],
  ['sorrel', "Maren! We need you! The sky is being reeled in like a fish!"],
  ['maren', "Mm. That does sound urgent. But so is this."],
  ['maren', "Two of my gatherers took a Lurker's spit yesterday. They will mend, but I need Glowcaps for the posy, and the patch is past a Shellback that has decided the road is its."],
  ['tock', "Tidal shell? Ha! Water and lightning are old friends. Point me at it."],
  ['maren', "Three Glowcaps first, please. The teal ones. Then the Shellback. People before monsters; that is the order."],
] };
D.mq3_end = { lines: [
  ['maren', "That will do nicely. They will be on their feet by supper."],
  ['narrator', "Maren ties the Glowcaps into a neat posy and hands it to a waiting gatherer."],
  ['maren', "Now. The Hollow Crown. There is a causeway on the south face and a gate at the top that wants two keys. We called them the Crown Sigils."],
  ['niv', "You know where they are."],
  ['maren', "One sleeps in Forge Hollow, in the Cinderscar, with something glass standing over it. The other is on the Quiet Summit of Halcyon, where it is very cold and nobody talks."],
  ['maren', "I will come. Somebody ought to keep you three watered."],
  ['narrator', "Maren has joined the party. Her ward shields whoever is fighting, and Bloom mends as readily as it tangles."],
], actions: [['take', 'glowcap', 3], ['unlockHero', 'maren'], ['flag', 'maren_joined']] };

// ---- MQ4: Cinders and Keys ----------------------------------------------------
D.mq4_intro = { lines: [
  ['elder_wick', "All four of you, and nobody on fire. I am so proud. Maren has told you about the Sigils, then."],
  ['sorrel', "Forge Hollow and the Quiet Summit! We are going to both!"],
  ['elder_wick', "Cinders first. The road east past the Rim is open. A peddler called Gen keeps a stall by our east gate. Buy something before you go; the snail remembers who does not."],
  ['elder_wick', "The thing in the Hollow is a Glasswright. They were made to guard, and they are very thorough. Watch its arms, dear. When it draws back, move."],
] };
D.mq4_end = { lines: [
  ['narrator', "The Glasswright folds in on itself with a sound like a window sighing. Among the cooling panes lies a warm stone disc."],
  ['tock', "The Sigil of Cinders! Do not lick it. I say this to everyone about everything."],
  ['maren', "One key. The other is a long way up. Hesper keeps a kettle at the Foothold; he will know if the summit is passable."],
  ['niv', "It is passable. I mapped it. I simply did not enjoy it."],
], actions: [['give', 'crown_sigil_ember', 1]] };

// ---- MQ5: The Quiet Summit ----------------------------------------------------
D.mq5_hesper = { lines: [
  ['hesper', "Four of you. Loud ones. The mountain heard you from the treeline."],
  ['sorrel', "Sorry! We need the Crown Sigil from the summit! It is for the sky!"],
  ['hesper', "Mm. It is up there. In the shrine. The shrine likes its pillars rung in order, the way they light up. Rush it and it sulks."],
  ['hesper', "Climb where the rock is rough. Rest on the ledges. When your breath runs out the mountain does not wait, it just lets go of you."],
  ['hesper', "There is an updraft past the second ridge, if you have a kite. Tea first. No one climbs Halcyon on an empty cup."],
], actions: [['give', 'frostmint_sorbet', 2], ['healParty']] };
D.mq5_end = { lines: [
  ['narrator', "The last pillar rings. The note hangs in the air for a long time, and when it fades there is a cold stone disc in the snow."],
  ['niv', "The Sigil of Silence. It is exactly where the old survey said. I would like that noted."],
  ['sorrel', "Noted! Two keys! We can open the Crown!"],
  ['maren', "Home first. Apu will want to see you before you go up, and so will Pella's stew."],
], actions: [['give', 'crown_sigil_frost', 1]] };

// ---- MQ6: The Unlit Crown -----------------------------------------------------
D.mq6_intro = { lines: [
  ['elder_wick', "Both Sigils. Well. I had hoped it would be someone taller, but I am glad it is you."],
  ['elder_wick', "What sits on the Crown was a star, once. The one that used to fill the Hollow. It fell with the temple and it has been dark and alone up there ever since."],
  ['elder_wick', "I think it is pulling the sky down the way a child pulls a blanket. Not out of spite. Because it is cold."],
  ['sorrel', "Then we light it! That is the whole job!"],
  ['elder_wick', "...Yes. Yes, I suppose it is. Take this, all of you. Eat before the gate, not after."],
], actions: [['give', 'lanternrest_feast', 1], ['give', 'lantern_cake', 2], ['healParty']] };
D.mq6_gate = { lines: [
  ['narrator', "The two Sigils settle into the gate, one warm, one cold. Stone that has not moved in an age decides, grudgingly, to move."],
  ['tock', "The pull is coming from dead ahead. My needles are all pointing the same way, which has never happened before and I do not care for it."],
  ['maren', "Stay close. Trade places often. Nobody stands alone up here."],
], actions: [['take', 'crown_sigil_ember', 1], ['take', 'crown_sigil_frost', 1], ['flag', 'crown_open']] };
D.mq6_victory = { lines: [
  ['narrator', "Noctyra kneels. The dark glass is cracked through, and behind the cracks something very small is glowing."],
  ['noctyra', "...Warm. I had forgotten. You carry it around with you. All of you. How careless."],
  ['sorrel', "We could carry you too. Down to the village. There is a loom that mends sky."],
  ['noctyra', "I do not go down, lamplighter. But I could, I think, go up again. A little way. If someone kept a dwamp lit to steer by."],
  ['sorrel', "That is LITERALLY my job!"],
  ['narrator', "The broken halo rises, turning slowly, and settles into the Hollow like a coin into a palm. For the first time in an age there is a star in the gap."],
], actions: [['flag', 'star_relit']] };
D.mq6_end = { lines: [
  ['elder_wick', "I watched it go up. The whole village did. Orrin is lying down in the square and refuses to stop pointing."],
  ['elder_wick', "One star does not mend a sky, mind. There are shards still to gather and dwamps that will need lighting again by Tuesday."],
  ['niv', "Then I will need to redraw the night charts. All of them."],
  ['tock', "And I need new needles. Mine have all fallen in love with that star."],
  ['maren', "And I need to sit down. Stew, I think."],
  ['sorrel', "And tomorrow we light the next one!"],
  ['elder_wick', "Tomorrow, dear. Tonight you look up."],
], actions: [['flag', 'epilogue'], ['healParty']] };

// ---- Side quests --------------------------------------------------------------
D.sq_cook_offer = { lines: [
  ['pella', "You! Warden! You have a hungry look and an empty satchel. That is a recipe for disaster, and I only stock recipes for stew."],
  ['pella', "Fetch me three Sunberries and a sheaf of Meadow Wheat from the Vale and I will show you how the pot works. A Warden who cannot cook is just a tourist with a sword."],
], choices: [
  { text: 'I will fetch them.', actions: [['startQuest', 'sq_cook']] },
  { text: 'Another time.' },
] };
D.sq_cook_teach = { lines: [
  ['pella', "Lovely. Now, the pot is right there. Sunberries in first, wheat to thicken, and DO NOT wander off. Go on, I am watching."],
] };
D.sq_cook_end = { lines: [
  ['pella', "Oh, that is not half bad! A bit enthusiastic with the berries, but who isn't."],
  ['pella', "Here, take my grandmother's brittle recipe. Honeycomb and bluepine nuts; you will find both up in the Pinecrown. Keeps your legs going on a long climb."],
], actions: [['teach', 'honey_pine_brittle']] };
D.sq_smith_offer = { lines: [
  ['brannoc', "That brand of yours. I can hear it from here. It sounds like a spoon."],
  ['brannoc', "Bring me four lumps of Skyiron. Gloomkin bosses hoard it, and there are veins in the grey rock all over the island. Then I will show you what an edge is."],
], choices: [
  { text: 'Four ore. Understood.', actions: [['startQuest', 'sq_smith']] },
  { text: 'It is a very nice spoon.' },
] };
D.sq_smith_teach = { lines: [
  ['brannoc', "That is ore. Good. Now use the anvil: pick a weapon, feed it ore and Glint, and it levels. Do one. I will watch and wince."],
] };
D.sq_smith_end = { lines: [
  ['brannoc', "Hm. You did not ruin it. From me, that is a parade."],
  ['brannoc', "Take this. Made it for a Warden who never came back for it. It runs hot. You will get along."],
] };
D.sq_moths_offer = { lines: [
  ['juno', "EMERGENCY. Biscuit had babies and they all flew off after a firefly and now there are three lampmoths loose and they are VERY small and VERY brave."],
  ['juno', "They like lantern light! They will be somewhere around the village, sitting on something glowy. Please please please."],
], choices: [
  { text: 'On it, Wrangler Juno.', actions: [['startQuest', 'sq_moths']] },
  { text: 'Maybe later.' },
] };
D.sq_moths_end = { lines: [
  ['juno', "CRUMB! DUMPLING! SIR FLAPS! You are all grounded. That is a joke because you are moths."],
  ['juno', "Thank you thank you. Here, this is my lucky wick. And these fell out of the sky into my hat, so they are probably important."],
] };
D.sq_stars_offer = { lines: [
  ['orrin', "You there! Yes! You have the look of someone who walks into things because they are staring upward. Splendid. I need a field assistant."],
  ['orrin', "Hollow Shards. Little splinters of the missing sky, they float about humming. Collect five, give them to Apu's loom, then come and make a Star Call so I can take notes."],
], choices: [
  { text: 'For science.', actions: [['startQuest', 'sq_stars']] },
  { text: 'I have dwamps to light.' },
] };
D.sq_stars_end = { lines: [
  ['orrin', "Marvellous! Did you see the constellation it drew? No two alike! I have named yours 'The Slightly Singed Courier'."],
  ['orrin', "Your wages, assistant. Spend them at the well. I shall be watching, quite closely, with a notebook."],
] };
D.sq_float_offer = { lines: [
  ['fenwick', "Ah, a Warden. Tragic news. My lucky float. The ladybird one. I lent it to a cousin fishing the Glimmerfen and a Lurker took it clean off the line."],
  ['fenwick', "He says there is a nest of them by the boardwalk, with all their shiny pickings heaped in the reeds. I would go myself, but, well. Teeth."],
], choices: [
  { text: 'I will find your float.', actions: [['startQuest', 'sq_float']] },
  { text: 'Sorry, Fenwick.' },
] };
D.sq_float_end = { lines: [
  ['fenwick', "There she is! Not a scratch on her. Eleven years, that float and I. Never caught a thing. Would not change a day of it."],
  ['fenwick', "Here, for your trouble. My cousin's broth recipe, and a few Silverfin he caught. Do not tell me how."],
], actions: [['take', 'lucky_float', 1], ['teach', 'silverfin_broth']] };
D.sq_tyrant_offer = { lines: [
  ['ilse', "Embergale. Thistlewood tells me the fen road is open, which leaves one problem, and it is the size of the inn."],
  ['ilse', "Bramblemaw. The Fen Tyrant. It has been eating the boardwalk a plank at a time. Its wallow is in the south-east of the Glimmerfen."],
  ['ilse', "Take everyone. Bring fire. Do not stand in front of the mouth, behind the tail, or anywhere it is about to sit."],
], choices: [
  { text: 'Consider it handled, Captain.', actions: [['startQuest', 'sq_tyrant']] },
  { text: 'I need to prepare first.' },
] };
D.sq_tyrant_end = { lines: [
  ['ilse', "You actually did it. I had the condolence letter half drafted."],
  ['ilse', "This halberd belonged to the last Warden who tried. She would want it carried by someone who finished the job. Dismissed. And well done."],
] };
D.sq_rounds_offer = { lines: [
  ['ilse', "New Wardens walk rounds. Three Gloomkin camps, any three, cleared out and their loot chest opened so I know you did not just wave at them."],
], choices: [
  { text: 'Yes, Captain.', actions: [['startQuest', 'sq_rounds']] },
  { text: 'Not yet, Captain.' },
] };
D.sq_rounds_end = { lines: [
  ['ilse', "Three camps. Adequate. Here is your seal; it means you are officially my problem now."],
] };
D.sq_snail_offer = { lines: [
  ['brindle', "A moment of your time! Mr. Brianton is off his food. He will eat only Emberroot, freshly dug, and I cannot leave the stall. He sulks if I leave the stall."],
  ['brindle', "Three roots! They grow by the lava cracks. I will make it worth your while. He will not thank you, but I will thank you on his behalf, at length."],
], choices: [
  { text: 'Three Emberroot for the snail.', actions: [['startQuest', 'sq_snail']] },
  { text: 'He looks fine to me.' },
] };
D.sq_snail_end = { lines: [
  ['narrator', "Mr. Brianton eats all three Emberroots in complete silence over the course of a full minute. Everyone watches."],
  ['brindle', "He is delighted. That was delight. Here: a seal from the long road, and my curry recipe. Mind the Ashpepper. He does not, but you should."],
], actions: [['take', 'emberroot', 3], ['teach', 'emberroot_curry']] };

export const DIALOGUES = D;

/** Extra speakers that are not NPCS or HEROES. */
export const SPEAKERS = {
  narrator: { id: 'narrator', name: '', color: '#e0d8ff' },
  noctyra:  { id: 'noctyra', name: 'Noctyra', color: '#ffe9a8' },
};

// -----------------------------------------------------------------------------
// QUESTS
// -----------------------------------------------------------------------------
// { id, type:'main'|'side', name, giver, summary, requires (cond), offer (dialogue id, side quests), autoStart?, next?, steps, rewards }
//   autoStart: started automatically on a new game.  next: quest id started automatically the moment this one completes.
// step: { text, objectives:[obj], onComplete?: [actions], say?: dialogueId (auto-played, no NPC, when the step completes) }
//   A step completes when ALL its objectives are complete. Progress counters reset per step.
// objective types (quests.js tracks them; core.objectiveMarker gives the map marker):
//   { type:'talk', npc, dialogue }            done when that dialogue has been played to the end with that NPC
//   { type:'reach', x, z, r, label }          hero within r of the point
//   { type:'clearCamp', camp }                camp cleared (already-cleared camps count immediately)
//   { type:'clearCamps', count }              any `count` camp clears since the step began
//   { type:'kill', tag?|def?|elite?, count }  kills since the step began (tag = def.tag, def = def id, elite:true = any elite; none = any enemy)
//   { type:'boss', boss }                     boss defeated since the step began
//   { type:'collect', item, count }           inventory holds >= count (live; not consumed unless an action takes it)
//   { type:'activate', waypoint }             Waylamp lit (already lit counts)
//   { type:'shrine', shrine }                 shrine solved (already solved counts)
//   { type:'interact', target }               QUEST_OBJECTS id used
//   { type:'cook', recipe?, count }           dishes cooked since the step began
//   { type:'upgradeWeapon', count }           weapon level-ups since the step began
//   { type:'starcall', count }                Star Calls since the step began
//   { type:'shards', count }                  total Hollow Shards ever collected >= count
//   { type:'loom', level }                    Skyloom level >= level
//   { type:'chests', count }                  chests opened since the step began
// rewards: { xp (to every unlocked hero), glint, starseeds, items:[[ref,n]] }
export const QUEST_ORDER = ['mq1', 'mq2', 'mq3', 'mq4', 'mq5', 'mq6', 'sq_cook', 'sq_smith', 'sq_moths', 'sq_stars', 'sq_rounds', 'sq_float', 'sq_tyrant', 'sq_snail'];

export const QUESTS = {
  mq1: {
    id: 'mq1', type: 'main', chapter: 1, next: 'mq2', name: 'A Lantern for the Road', giver: 'elder_wick', requires: null, autoStart: true,
    summary: 'The Waydwamp on Windmill Rise has gone dark. A Warden lights dwamps. You are, as of last Tuesday, a Warden.',
    steps: [
      { text: 'Speak with Elder Apu outside the Warden Hall', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq1_intro' }] },
      { text: 'Follow the north road to Windmill Rise', objectives: [{ type: 'reach', x: 96, z: 196, r: 26, label: 'Windmill Rise' }] },
      { text: 'Talk to the mapmaker by the dark Waydwamp', objectives: [{ type: 'talk', npc: 'niv_npc', dialogue: 'mq1_niv' }] },
      { text: 'Drive the Gloomkin off Windmill Rise', objectives: [{ type: 'clearCamp', camp: 'c_meadow_1' }] },
      { text: 'Light the Windmill Rise Waydwamp', objectives: [{ type: 'activate', waypoint: 'wl_meadow' }] },
      { text: 'Report back to Elder Apu', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq1_end' }] },
    ],
    rewards: { xp: 300, glint: 400, starseeds: 40, items: [['wardens_flatbread', 3], ['lore_leaf', 2]] },
  },
  mq2: {
    id: 'mq2', type: 'main', chapter: 2, next: 'mq3', name: 'The Tinker on the Bluff', giver: 'elder_wick', requires: { questDone: 'mq1' },
    summary: 'A young stormwright in the Pinecrown Highlands may know why the dwamps keep failing.',
    steps: [
      { text: "Travel west to Tinker's Bluff in the Pinecrown Highlands", objectives: [{ type: 'reach', x: -360, z: -20, r: 30, label: "Tinker's Bluff" }] },
      { text: 'Speak with Tock', objectives: [{ type: 'talk', npc: 'tock_npc', dialogue: 'mq2_tock' }] },
      { text: 'Recover the Stormbrolly from the Pinecrown Gate camp', objectives: [{ type: 'clearCamp', camp: 'c_ridge_1' }, { type: 'interact', target: 'brolly_crate' }], say: 'mq2_shrine' },
      { text: 'Relight the Shrine of Kindled Stone (strike each brazier with Ember)', objectives: [{ type: 'shrine', shrine: 'sh_ridge' }] },
      { text: "Light the Tinker's Bluff Waydwamp", objectives: [{ type: 'activate', waypoint: 'wl_highlands' }] },
      { text: 'Return to Tock', objectives: [{ type: 'talk', npc: 'tock_npc', dialogue: 'mq2_end' }] },
    ],
    rewards: { xp: 900, glint: 800, starseeds: 60, items: [['lore_leaf', 3], ['skyiron_ore', 4], ['insight_scroll', 1]] },
  },
  mq3: {
    id: 'mq3', type: 'main', chapter: 3, next: 'mq4', name: 'Roots in the Glimmerfen', giver: 'tock_npc', requires: { questDone: 'mq2' },
    summary: 'Maren the Hedge-Warden knows the old way up the Hollow Crown. She is somewhere in the glowing marsh to the east.',
    steps: [
      { text: 'Find Maren at the Glimmerfen Boardwalk', objectives: [{ type: 'talk', npc: 'maren_npc', dialogue: 'mq3_maren' }] },
      { text: 'Gather 3 Glowcaps in the Glimmerfen', objectives: [{ type: 'collect', item: 'glowcap', count: 3 }] },
      { text: 'Break the Tidal Shellback holding the fen road (Volt and Bloom crack Tide shells)', objectives: [{ type: 'clearCamp', camp: 'c_fen_3' }] },
      { text: 'Return to Maren', objectives: [{ type: 'talk', npc: 'maren_npc', dialogue: 'mq3_end' }] },
    ],
    rewards: { xp: 2200, glint: 1200, starseeds: 60, items: [['lore_folio', 1], ['starsteel_ingot', 2], ['sunberry_stew', 2]] },
  },
  mq4: {
    id: 'mq4', type: 'main', chapter: 4, next: 'mq5', name: 'Cinders and Keys', giver: 'maren_npc', requires: { questDone: 'mq3' },
    summary: 'Two Crown Sigils open the gate of the Hollow Crown. The first lies in Forge Hollow, deep in the Cinderscar.',
    steps: [
      { text: 'Tell Elder Apu what you have learned', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq4_intro' }] },
      { text: 'Cross the Cinderscar to Forge Hollow', objectives: [{ type: 'reach', x: 372, z: -232, r: 34, label: 'Forge Hollow' }] },
      { text: 'Defeat the Ashen Glasswright', objectives: [{ type: 'clearCamp', camp: 'c_forge' }], say: 'mq4_end' },
    ],
    rewards: { xp: 4500, glint: 1800, starseeds: 80, items: [['lore_folio', 2], ['insight_scroll', 2], ['relic:emberheart_pendant', 1]] },
  },
  mq5: {
    id: 'mq5', type: 'main', chapter: 5, next: 'mq6', name: 'The Quiet Summit', giver: 'maren_npc', requires: { questDone: 'mq4' },
    summary: 'The second Sigil waits at the top of Mount Halcyon, in a shrine that dislikes being hurried.',
    steps: [
      { text: 'Speak with Old Hesper at the Halcyon Foothold', objectives: [{ type: 'talk', npc: 'hesper', dialogue: 'mq5_hesper' }] },
      { text: 'Climb to the Quiet Summit', objectives: [{ type: 'reach', x: -40, z: -360, r: 22, label: 'The Quiet Summit' }] },
      { text: 'Ring the pillars of the summit shrine in the order they light', objectives: [{ type: 'shrine', shrine: 'sh_summit' }], say: 'mq5_end' },
      { text: 'Light the Quiet Summit Waydwamp', objectives: [{ type: 'activate', waypoint: 'wl_summit' }] },
    ],
    rewards: { xp: 7000, glint: 2400, starseeds: 80, items: [['lore_folio', 3], ['insight_scroll', 2], ['relic:rimebell', 1]] },
  },
  mq6: {
    id: 'mq6', type: 'main', chapter: 6, name: 'The Unlit Crown', giver: 'elder_wick', requires: { questDone: 'mq5' },
    summary: 'Both Sigils in hand. Something at the top of the island is pulling the sky down, and it is time to ask it to stop.',
    steps: [
      { text: 'Show the Sigils to Elder Apu', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq6_intro' }] },
      { text: 'Climb the Crownfoot Causeway and open the Crown Gate', objectives: [{ type: 'interact', target: 'crown_gate' }], say: 'mq6_gate' },
      { text: 'Face Noctyra, the Unlit Crown', objectives: [{ type: 'boss', boss: 'noctyra' }], say: 'mq6_victory' },
      { text: 'Return to Elder Apu', objectives: [{ type: 'talk', npc: 'elder_wick', dialogue: 'mq6_end' }] },
    ],
    rewards: { xp: 12000, glint: 6000, starseeds: 160, items: [['lore_tome', 2], ['relic:crown_sigil_replica', 1], ['phial_of_dawn', 2]] },
  },
  // ------------------------------------------------------------------ side quests
  sq_cook: {
    id: 'sq_cook', type: 'side', name: 'Soup for the Soul', giver: 'pella', requires: { flag: 'windkite' }, offer: 'sq_cook_offer',
    summary: 'Pella will teach you the cookpot, if you bring the groceries.',
    steps: [
      { text: 'Gather 3 Sunberries and 1 Meadow Wheat in Sunmeadow Vale', objectives: [{ type: 'collect', item: 'sunberry', count: 3 }, { type: 'collect', item: 'meadow_wheat', count: 1 }] },
      { text: 'Bring the ingredients to Pella', objectives: [{ type: 'talk', npc: 'pella', dialogue: 'sq_cook_teach' }] },
      { text: 'Cook Sunberry Stew at the cookpot', objectives: [{ type: 'cook', recipe: 'sunberry_stew', count: 1 }] },
      { text: 'Let Pella taste it', objectives: [{ type: 'talk', npc: 'pella', dialogue: 'sq_cook_end' }] },
    ],
    rewards: { xp: 250, glint: 300, starseeds: 20, items: [['wardens_flatbread', 4], ['honeycomb', 2], ['pine_nut', 4]] },
  },
  sq_smith: {
    id: 'sq_smith', type: 'side', name: 'Edge of Reason', giver: 'brannoc', requires: { flag: 'windkite' }, offer: 'sq_smith_offer',
    summary: 'Jo has opinions about your sword. Four lumps of Skyiron might change them.',
    steps: [
      { text: 'Collect 4 Skyiron Ore (grey ore veins, Gloomkin camp chests)', objectives: [{ type: 'collect', item: 'skyiron_ore', count: 4 }] },
      { text: 'Show the ore to Jo', objectives: [{ type: 'talk', npc: 'brannoc', dialogue: 'sq_smith_teach' }] },
      { text: 'Upgrade any weapon at the anvil', objectives: [{ type: 'upgradeWeapon', count: 1 }] },
      { text: 'Speak with Jo', objectives: [{ type: 'talk', npc: 'brannoc', dialogue: 'sq_smith_end' }] },
    ],
    rewards: { xp: 400, glint: 500, starseeds: 20, items: [['weapon:coalbiter', 1], ['skyiron_ore', 4]] },
  },
  sq_moths: {
    id: 'sq_moths', type: 'side', name: 'Biscuit and the Runaway Lampmoths', giver: 'juno', requires: { flag: 'windkite' }, offer: 'sq_moths_offer',
    summary: "Three baby lampmoths have escaped. They will be sitting on something that glows, somewhere around Dwampville.",
    steps: [
      { text: 'Find the three lampmoths around Dwampville', objectives: [{ type: 'interact', target: 'moth_crumb' }, { type: 'interact', target: 'moth_dumpling' }, { type: 'interact', target: 'moth_flaps' }] },
      { text: 'Return the lampmoths to Juno', objectives: [{ type: 'talk', npc: 'juno', dialogue: 'sq_moths_end' }] },
    ],
    rewards: { xp: 250, glint: 200, starseeds: 30, items: [['relic:lampwick_charm', 1]] },
  },
  sq_stars: {
    id: 'sq_stars', type: 'side', name: 'Counting on Stars', giver: 'orrin', requires: { flag: 'windkite' }, offer: 'sq_stars_offer',
    summary: 'Orrin needs a field assistant: collect Hollow Shards, feed the Skyloom, and make a Star Call while he takes notes.',
    steps: [
      { text: 'Collect 5 Hollow Shards', objectives: [{ type: 'shards', count: 5 }] },
      { text: 'Offer the shards at the Skyloom, in its open house by the square', objectives: [{ type: 'loom', level: 1 }] },
      { text: 'Make a Star Call at the Starwell', objectives: [{ type: 'starcall', count: 1 }] },
      { text: 'Report to Orrin', objectives: [{ type: 'talk', npc: 'orrin', dialogue: 'sq_stars_end' }] },
    ],
    rewards: { xp: 500, glint: 300, starseeds: 64, items: [['lore_folio', 1]] },
  },
  sq_rounds: {
    id: 'sq_rounds', type: 'side', name: "Captain's Rounds", giver: 'ilse', requires: { questDone: 'mq1' }, offer: 'sq_rounds_offer',
    summary: 'Captain Verrow wants three enemy camps cleared, and proof.',
    steps: [
      { text: 'Clear 3 enemy camps and open 3 chests', objectives: [{ type: 'clearCamps', count: 3 }, { type: 'chests', count: 3 }] },
      { text: 'Report to Captain Verrow', objectives: [{ type: 'talk', npc: 'ilse', dialogue: 'sq_rounds_end' }] },
    ],
    rewards: { xp: 800, glint: 800, starseeds: 30, items: [['relic:wardens_seal', 1], ['lore_leaf', 2]] },
  },
  sq_float: {
    id: 'sq_float', type: 'side', name: 'The One That Got Away', giver: 'fenwick', requires: { questDone: 'mq2' }, offer: 'sq_float_offer',
    summary: "A Mire Lurker made off with Fenwick's lucky float. The nest is near the Glimmerfen Boardwalk.",
    steps: [
      { text: 'Clear the Lurker nest near the Glimmerfen Boardwalk', objectives: [{ type: 'clearCamp', camp: 'c_fen_1' }] },
      { text: 'Search the reed pile for the float', objectives: [{ type: 'interact', target: 'float_reeds' }], onComplete: [['give', 'lucky_float', 1]] },
      { text: 'Return the float to Fenwick at Mirror Lake', objectives: [{ type: 'talk', npc: 'fenwick', dialogue: 'sq_float_end' }] },
    ],
    rewards: { xp: 1500, glint: 700, starseeds: 30, items: [['silverfin', 4], ['frostmint', 2]] },
  },
  sq_tyrant: {
    id: 'sq_tyrant', type: 'side', name: 'Tyrant of the Fen', giver: 'ilse', requires: { questDone: 'mq3' }, offer: 'sq_tyrant_offer',
    summary: "Bramblemaw is eating the boardwalk. Captain Verrow would like it to stop, permanently if possible.",
    steps: [
      { text: "Defeat Bramblemaw in the Tyrant's Wallow (south-east Glimmerfen)", objectives: [{ type: 'boss', boss: 'bramblemaw' }] },
      { text: 'Report to Captain Verrow', objectives: [{ type: 'talk', npc: 'ilse', dialogue: 'sq_tyrant_end' }] },
    ],
    rewards: { xp: 4000, glint: 2500, starseeds: 80, items: [['weapon:mosswarden_halberd', 1], ['lore_folio', 2]] },
  },
  sq_snail: {
    id: 'sq_snail', type: 'side', name: "Mr. Brianton's Day Out", giver: 'brindle', requires: null, offer: 'sq_snail_offer',
    summary: 'A very large snail has very specific tastes.',
    steps: [
      { text: 'Dig up 3 Emberroot near the lava cracks of the Cinderscar', objectives: [{ type: 'collect', item: 'emberroot', count: 3 }] },
      { text: 'Feed Mr. Brianton (talk to Gen)', objectives: [{ type: 'talk', npc: 'brindle', dialogue: 'sq_snail_end' }] },
    ],
    rewards: { xp: 2500, glint: 900, starseeds: 30, items: [['relic:seal_of_the_long_road', 1], ['ashpepper', 3]] },
  },
};

// -----------------------------------------------------------------------------
// COMMISSIONS (shown to the player as "Warden's rounds": postings on the Warden Board)
// -----------------------------------------------------------------------------
// Each in-game day quests.js picks `perDay` distinct entries (seeded by day number) whose `requires` holds.
// objective uses the quest objective types above (counted from the moment the day's list is rolled).
export const COMMISSIONS = {
  perDay: 3,
  reward: { glint: 250, starseeds: 10, xp: 200, items: [['lore_leaf', 1]] },   // per commission
  bonus: { starseeds: 20, glint: 400, items: [['insight_scroll', 1]] },        // all of the day's commissions claimed
  pool: [
    { id: 'cm_gloomkin',  name: 'Dwamp-Oil Thieves',     text: 'Defeat 6 Gloomkin of any kind.',            objective: { type: 'kill', tag: 'gloomkin', count: 6 }, requires: null },
    { id: 'cm_wisps',     name: 'Loose Lanterns',       text: 'Defeat 4 Driftwisps or Fenwisps.',          objective: { type: 'kill', tag: 'wisp', count: 4 }, requires: { questDone: 'mq1' } },
    { id: 'cm_puffs',     name: 'Controlled Demolition', text: 'Defeat 4 Puffcaps before they pop.',       objective: { type: 'kill', tag: 'puffcap', count: 4 }, requires: { questDone: 'mq2' } },
    { id: 'cm_shells',    name: 'Shell Game',           text: 'Defeat 2 Shellbacks.',                      objective: { type: 'kill', tag: 'shellback', count: 2 }, requires: { questDone: 'mq3' } },
    { id: 'cm_fangs',     name: 'Cold Trail',           text: 'Defeat 3 Rimefang Stalkers.',               objective: { type: 'kill', tag: 'rimefang', count: 3 }, requires: { questDone: 'mq4' } },
    { id: 'cm_camp',      name: 'Dwamps Out',            text: 'Clear any enemy camp.',                     objective: { type: 'clearCamps', count: 1 }, requires: null },
    { id: 'cm_camps2',    name: 'Double Shift',         text: 'Clear 2 enemy camps.',                      objective: { type: 'clearCamps', count: 2 }, requires: { questDone: 'mq2' } },
    { id: 'cm_cook',      name: 'Pot Luck',             text: 'Cook any 2 dishes.',                        objective: { type: 'cook', count: 2 }, requires: { questDone: 'sq_cook' } },
    { id: 'cm_chests',    name: 'Lost and Found',       text: 'Open 2 chests.',                            objective: { type: 'chests', count: 2 }, requires: null },
    { id: 'cm_berries',   name: 'Kettle Run',           text: 'Gather 5 Sunberries for the Kettle.',       objective: { type: 'collect', item: 'sunberry', count: 5 }, requires: null },
    { id: 'cm_ore',       name: 'Forge Fodder',         text: 'Mine or find 3 Skyiron Ore for the smithy.', objective: { type: 'collect', item: 'skyiron_ore', count: 3 }, requires: { questDone: 'mq1' } },
    { id: 'cm_elite',     name: 'Big Game',             text: 'Defeat a Lampbreaker or a Glasswright.',    objective: { type: 'kill', elite: true, count: 1 }, requires: { questDone: 'mq2' } },
  ],
};

// -----------------------------------------------------------------------------
// STAR CALL
// -----------------------------------------------------------------------------
// Spends Starseeds (earned only by playing). One call rolls a tier:
//   Radiant (5): chance rates[5]; from call number softPity.start since the last Radiant the chance grows by
//                softPity.step per call; guaranteed on call hardPity[5].
//   Lustrous (4): chance rates[4]; guaranteed at least one per hardPity[4] calls.
//   otherwise Fine (3).
// Then picks an entry of that tier by weight `w`. ref: item id | 'weapon:<id>' | 'relic:<id>' | 'glint'.
export const STAR_CALL = {
  name: 'Star Call', place: 'The Starwell',
  cost: { single: 16, multi: 120, multiCount: 8 },
  rates: { 5: 0.02, 4: 0.13 },
  softPity: { start: 28, step: 0.07 },
  hardPity: { 5: 40, 4: 8 },
  tierNames: { 5: 'Radiant', 4: 'Lustrous', 3: 'Fine' },
  pools: {
    5: [
      { ref: 'weapon:dawnsplitter', n: 1, w: 1 }, { ref: 'weapon:aurora_chord', n: 1, w: 1 },
      { ref: 'weapon:heart_of_the_hollow_star', n: 1, w: 1 }, { ref: 'weapon:evergreen_oath', n: 1, w: 1 },
      { ref: 'relic:hollow_star_fragment', n: 1, w: 0.7 }, { ref: 'relic:sigil_of_the_unblinking', n: 1, w: 0.7 },
    ],
    4: [
      { ref: 'weapon:skyglass_saber', n: 1, w: 1 }, { ref: 'weapon:hushfall', n: 1, w: 1 },
      { ref: 'weapon:gyre_of_small_thunders', n: 1, w: 1 }, { ref: 'weapon:mosswarden_halberd', n: 1, w: 1 },
      { ref: 'relic:emberheart_pendant', n: 1, w: 0.8 }, { ref: 'relic:rimebell', n: 1, w: 0.8 },
      { ref: 'relic:voltaic_coil_ring', n: 1, w: 0.8 }, { ref: 'relic:sprig_of_first_spring', n: 1, w: 0.8 },
      { ref: 'relic:crown_sigil_replica', n: 1, w: 0.6 }, { ref: 'relic:tidewoven_band', n: 1, w: 0.6 },
      { ref: 'lore_tome', n: 1, w: 0.8 }, { ref: 'hollow_core', n: 1, w: 0.6 },
    ],
    3: [
      { ref: 'weapon:coalbiter', n: 1, w: 0.6 }, { ref: 'weapon:frostfern_recurve', n: 1, w: 0.6 },
      { ref: 'weapon:stormglass_lens', n: 1, w: 0.6 }, { ref: 'weapon:briarhook', n: 1, w: 0.6 },
      { ref: 'relic:couriers_knot', n: 1, w: 0.4 }, { ref: 'relic:sunberry_brooch', n: 1, w: 0.4 },
      { ref: 'relic:seal_of_the_long_road', n: 1, w: 0.4 }, { ref: 'relic:gloomkin_trophy_mask', n: 1, w: 0.4 },
      { ref: 'skyiron_ore', n: 4, w: 2 }, { ref: 'starsteel_ingot', n: 1, w: 1.4 }, { ref: 'gleam_dust', n: 3, w: 1.4 },
      { ref: 'lore_leaf', n: 3, w: 2 }, { ref: 'lore_folio', n: 1, w: 1.2 }, { ref: 'insight_scroll', n: 1, w: 0.8 },
      { ref: 'glint', n: 500, w: 2 }, { ref: 'sunberry_stew', n: 2, w: 1 }, { ref: 'lantern_cake', n: 1, w: 0.8 },
    ],
  },
  // Flavour shown while the constellation is drawn (one picked at random per call).
  constellations: ['The Slightly Singed Courier', 'The Patient Kettle', 'The Third Plank', 'The Sulking Cloud', 'The Unfinished Map',
    'The Dwamp That Stayed Lit', 'The Very Large Snail', 'The Hedge and the Thorn', 'The Eleven-Year Float', 'The Borrowed Scarf',
    'The Open Gate', 'The Returning Star'],
};

// -----------------------------------------------------------------------------
// CHESTS
// -----------------------------------------------------------------------------
// Opening grants: glint (range), starseeds, `always` items, plus `rolls` weighted picks from `table`
// (entry { ref, min, max, w }). Biome flavour: also 1-2 of a random gather item of the chest's biome for wicker/gilded.
export const CHEST_TIERS = {
  wicker: {
    id: 'wicker', name: 'Wicker Cache', color: '#c9a06a', glint: [60, 140], starseeds: 2, always: [], rolls: 2,
    table: [
      { ref: 'lore_leaf', min: 1, max: 1, w: 3 }, { ref: 'skyiron_ore', min: 1, max: 2, w: 3 }, { ref: 'wardens_flatbread', min: 1, max: 2, w: 2 },
      { ref: 'gleam_dust', min: 1, max: 1, w: 1.5 }, { ref: 'sunberry', min: 2, max: 3, w: 2 }, { ref: 'cracked_mask', min: 1, max: 2, w: 1 },
    ],
  },
  gilded: {
    id: 'gilded', name: 'Gilded Coffer', color: '#ffcf5a', glint: [220, 380], starseeds: 6, always: [['lore_leaf', 2]], rolls: 3,
    table: [
      { ref: 'skyiron_ore', min: 2, max: 4, w: 3 }, { ref: 'starsteel_ingot', min: 1, max: 1, w: 2 }, { ref: 'lore_folio', min: 1, max: 1, w: 2 },
      { ref: 'gleam_dust', min: 2, max: 3, w: 2 }, { ref: 'sunberry_stew', min: 1, max: 2, w: 1.5 }, { ref: 'insight_scroll', min: 1, max: 1, w: 1 },
      { ref: 'relic:lampwick_charm', min: 1, max: 1, w: 0.4 }, { ref: 'relic:sunberry_brooch', min: 1, max: 1, w: 0.4 }, { ref: 'relic:wardens_seal', min: 1, max: 1, w: 0.4 },
      { ref: 'weapon:tollkeepers_cutlass', min: 1, max: 1, w: 0.25 }, { ref: 'weapon:thistlebow', min: 1, max: 1, w: 0.25 },
      { ref: 'weapon:pocket_almanac', min: 1, max: 1, w: 0.25 }, { ref: 'weapon:hayfork_of_renown', min: 1, max: 1, w: 0.25 },
    ],
  },
  starbound: {
    id: 'starbound', name: 'Starbound Reliquary', color: '#c9b8ff', glint: [600, 900], starseeds: 16, always: [['lore_folio', 1], ['insight_scroll', 1]], rolls: 3,
    table: [
      { ref: 'starsteel_ingot', min: 2, max: 3, w: 3 }, { ref: 'hollow_core', min: 1, max: 1, w: 1.5 }, { ref: 'lore_tome', min: 1, max: 1, w: 1 },
      { ref: 'phial_of_dawn', min: 1, max: 1, w: 1.5 }, { ref: 'gleam_dust', min: 3, max: 5, w: 2 },
      { ref: 'relic:voltaic_coil_ring', min: 1, max: 1, w: 0.5 }, { ref: 'relic:tidewoven_band', min: 1, max: 1, w: 0.5 }, { ref: 'relic:gloomkin_trophy_mask', min: 1, max: 1, w: 0.6 },
      { ref: 'weapon:frostfern_recurve', min: 1, max: 1, w: 0.5 }, { ref: 'weapon:stormglass_lens', min: 1, max: 1, w: 0.5 }, { ref: 'weapon:briarhook', min: 1, max: 1, w: 0.5 },
    ],
  },
};

// -----------------------------------------------------------------------------
// GATHER NODES (rule based; core.gatherNodes() expands these deterministically into positions)
// -----------------------------------------------------------------------------
// count nodes are scattered in `biome` where minH <= height <= maxH and slope <= maxSlope (radians).
// shore:true = must be within 6 m of water (height between 0.2 and 1.6). respawn in game seconds.
// model: prop kind for world.makeProp('gather', { model, item }).
export const GATHER = [
  { item: 'sunberry',     biome: 'meadow',    count: 34, minH: 2,  maxH: 60,  maxSlope: 0.45, respawn: 300, model: 'berryBush', yield: [1, 2] },
  { item: 'meadow_wheat', biome: 'meadow',    count: 26, minH: 2,  maxH: 60,  maxSlope: 0.35, respawn: 300, model: 'wheat',     yield: [1, 2] },
  { item: 'wild_egg',     biome: 'meadow',    count: 12, minH: 3,  maxH: 60,  maxSlope: 0.4,  respawn: 420, model: 'nest',      yield: [1, 2] },
  { item: 'pine_nut',     biome: 'highlands', count: 24, minH: 10, maxH: 140, maxSlope: 0.5,  respawn: 300, model: 'pineCone',  yield: [1, 2] },
  { item: 'honeycomb',    biome: 'highlands', count: 12, minH: 10, maxH: 140, maxSlope: 0.5,  respawn: 480, model: 'hive',      yield: [1, 1] },
  { item: 'glowcap',      biome: 'marsh',     count: 26, minH: 0.3, maxH: 30, maxSlope: 0.5,  respawn: 300, model: 'glowcap',   yield: [1, 2] },
  { item: 'fen_lotus',    biome: 'marsh',     count: 14, minH: 0.2, maxH: 2.0, maxSlope: 0.4, respawn: 420, model: 'lotus',     yield: [1, 1] },
  { item: 'silverfin',    biome: 'marsh',     count: 10, minH: 0.2, maxH: 1.6, maxSlope: 0.5, respawn: 420, model: 'fishRipple', yield: [1, 1], shore: true },
  { item: 'silverfin',    biome: 'meadow',    count: 8,  minH: 0.2, maxH: 1.6, maxSlope: 0.5, respawn: 420, model: 'fishRipple', yield: [1, 1], shore: true },
  { item: 'emberroot',    biome: 'badlands',  count: 20, minH: 4,  maxH: 120, maxSlope: 0.45, respawn: 360, model: 'emberroot', yield: [1, 2] },
  { item: 'ashpepper',    biome: 'badlands',  count: 16, minH: 4,  maxH: 120, maxSlope: 0.5,  respawn: 360, model: 'pepperBush', yield: [1, 2] },
  { item: 'frostmint',    biome: 'peak',      count: 20, minH: 20, maxH: 210, maxSlope: 0.55, respawn: 360, model: 'frostmint', yield: [1, 2] },
  { item: 'snowpear',     biome: 'peak',      count: 8,  minH: 90, maxH: 210, maxSlope: 0.6,  respawn: 600, model: 'pearTree',  yield: [1, 1] },
  { item: 'skyiron_ore',  biome: 'meadow',    count: 8,  minH: 3,  maxH: 80,  maxSlope: 0.7,  respawn: 600, model: 'oreVein',   yield: [1, 2] },
  { item: 'skyiron_ore',  biome: 'highlands', count: 14, minH: 10, maxH: 140, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [1, 3] },
  { item: 'skyiron_ore',  biome: 'badlands',  count: 14, minH: 4,  maxH: 120, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [2, 3] },
  { item: 'skyiron_ore',  biome: 'peak',      count: 10, minH: 20, maxH: 210, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [2, 3] },
  { item: 'skyiron_ore',  biome: 'crown',     count: 5,  minH: 20, maxH: 120, maxSlope: 0.8,  respawn: 600, model: 'oreVein',   yield: [2, 3] },
  // Append so previous gather IDs and saved cooldowns remain stable.
  ...Object.entries({ meadow: 48, highlands: 32, marsh: 36, badlands: 28, peak: 24, crown: 12 })
    .map(([biome, count]) => ({ item: 'purple_iris', biome, count, minH: 0.4, maxH: 250, maxSlope: 0.55,
      respawn: 300, model: 'iris', yield: [1, 2] })),
];

// -----------------------------------------------------------------------------
// UI THEME + STRINGS
// -----------------------------------------------------------------------------
// The visual identity of the interface (ui.js / index.html). "Lantern paper": warm cream paper panels with
// deep-indigo ink, lantern-gold accents, soft rounded "paper lantern" shapes (pill + notched corners) and thin
// constellation line-work as decoration. No hard sci-fi chrome, no dark glass panels.
export const UI_THEME = {
  fonts: { display: "'Fredoka', 'Trebuchet MS', sans-serif", body: "'Nunito', 'Segoe UI', sans-serif" },
  fontUrl: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap',
  colors: {
    ink: '#2a2440', inkSoft: '#5a5280', paper: '#fff8ea', paperShade: '#f2e6cc', gold: '#ffc83a', goldDeep: '#d98a1e',
    night: '#1e1a3a', nightSoft: '#3a3468', rose: '#ff8fb0', teal: '#3fd0c0', danger: '#e8432e', ok: '#5fc86a',
    hp: '#ff6b6b', hpBack: '#5a2a3a', stamina: '#ffd84a', energy: '#c9b8ff', shield: '#bfefff', xp: '#7be06a',
  },
  radius: { panel: 22, pill: 999, chip: 12 },
};

export const TIPS = [
  'Two different elements on the same foe trigger a reaction. Start with one hero, switch, finish with another.',
  'An elemental shell breaks fastest to the elements it is weak to. Its own element barely scratches it.',
  'Hold Jump in mid-air to open the Windkite. Updrafts will carry you upward.',
  'Any steep surface can be climbed. Watch the stamina ring; when it empties, you let go.',
  'Tock\'s Stormbrolly keeps zapping after you switch away. So does every reaction it starts.',
  'Frozen foes shatter under heavy hits: a charged attack, a plunge or an ultimate.',
  'Rain soaks everything, friend and foe. Rime freezes soaked enemies solid.',
  'Hollow Shards hum. If you can hear one, look up.',
  'Offer Hollow Shards at the Skyloom in Dwampville to weave more stamina.',
  'Cooked food heals far more than raw ingredients. Pella\'s cookpot is always free to use.',
  'Starseeds are found in chests, quests and Warden rounds. They cannot be bought, only earned.',
  'Lit Waydwamps can be travelled between from the map (M).',
  'Captain Verrow posts three new rounds on the Warden Board every morning.',
  'Attack while falling from a height to plunge. It hits everything around the landing.',
  'A tap of Sprint is a dash with a moment of invulnerability. Holding it runs.',
];
