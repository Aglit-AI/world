// =============================================================================
// Aglit World — wardrobe/meet.js (team Start / Wardrobe)
// The first quest, "Meet the Creator", before "A Lantern for the Road". Lucas stands on Lamp Lane a few steps from where
// a new journey begins, greets the player by name, gives enough Starseeds for one look, offers the wardrobe and sends them
// on to Elder Wick. Everything is added here at load, so data.js and quests.js stay as they are:
//   NPCS.lucas_npc, DIALOGUES.mq0_*, QUESTS.mq0 (first in QUEST_ORDER, next: mq1), and mq1 no longer starts by itself
//   (the main chain starts it the moment mq0 is done).
// Old saves: a save that has started or finished any quest, or opened its journey before this existed, counts mq0 as done
// on load, so nobody past the first quest is sent back. Personal like every quest: many new players can stand at Lucas
// at once, each with their own talk.
// =============================================================================
import { G, on, emit } from '../core.js';
import { NPCS, DIALOGUES, QUESTS, QUEST_ORDER } from '../data.js';
import { playerName } from './name.js';
import { registerVillager } from '../anime/villagers.js';

export const LOOK_PRICE = 16;                   // what one wish cost (CONTRACT.md NO WISHES: a look stays that price)
const SPOT = { x: -17.2, z: 316.4, yaw: 0.35 }; // Lamp Lane, a few steps up from the new-game spawn, facing it

const me = () => (G.player && G.player.heroId) || 'sorrel';
const lines = (fn) => ({ get lines() { return fn(); } });     // read when the talk opens, so the name is current

if (!NPCS.lucas_npc) {
  NPCS.lucas_npc = {
    id: 'lucas_npc', name: 'Lucas', title: 'The Creator', x: SPOT.x, z: SPOT.z, yaw: SPOT.yaw, showWhen: null,
    model: { height: 1.2, headScale: 1.16, build: 'slim', skin: '#f2d3c0',
      hair: { color: '#222a5c', shade: '#141838', style: 'short', length: 0.3 }, eyes: { color: '#3a8dff', style: 'round', brow: 'soft' }, mouth: 'smile',
      outfit: { style: 'tunic', top: '#f3f5f9', trim: '#86c9ff', bottom: '#222a5c', boots: '#f3f5f9', gloves: null, accent: '#86c9ff' },
      extras: [], weapon: null },
    talk: [{ when: null, dialogue: 'lucas_idle' }],
    services: [],
    barks: ['Looks are free to try.', 'Tell me what you picture.', 'Elder Wick is up the lane.'],
  };
}
// Lucas keeps the drawn figure built from his model above until Looks gives him a costume of his own (asked in TEAMS.md).
registerVillager('lucas_npc', (model, build) => build(model, { npc: true }));

DIALOGUES.mq0_lucas = Object.assign(lines(() => {
  const n = playerName(), h = me();
  return [
    ['lucas_npc', 'Hi, ' + n + '. I am Lucas. I make things here: looks, shapes, small changes to the world.'],
    [h, 'You make things? Out of what?'],
    ['lucas_npc', 'Out of what you tell me. Say how you want to look and I will show you before anything is spent.'],
    ['lucas_npc', 'A new look costs ' + LOOK_PRICE + ' Starseeds. Here are ' + LOOK_PRICE + ' to start, enough for one change. Going back to a look you own is free.'],
    ['narrator', 'Lucas hands over ' + LOOK_PRICE + ' Starseeds. They are warm, and slightly ticklish.'],
  ];
}), { actions: [['starseeds', LOOK_PRICE], ['flag', 'met_creator']], next: 'mq0_offer' });   // actions run only without choices
DIALOGUES.mq0_offer = {
  lines: [['lucas_npc', 'Want to see the wardrobe now? Trying a look on costs nothing.']],
  choices: [
    { text: 'Show me the wardrobe.', actions: [['flag', 'wardrobe_now']], goto: 'mq0_bye' },
    { text: 'Later.', goto: 'mq0_bye' },
  ],
};
DIALOGUES.mq0_bye = lines(() => [
  ['lucas_npc', 'Elder Wick is waiting at the Warden Hall, straight up the lane. Come back whenever you want to change something, ' + playerName() + '.'],
]);
DIALOGUES.lucas_idle = Object.assign(lines(() => [
  ['lucas_npc', 'Back again, ' + playerName() + '? A look costs ' + LOOK_PRICE + ' Starseeds. Trying one on is free.'],
]), {
  choices: [
    { text: 'Change my look.', actions: [['flag', 'wardrobe_now']] },
    { text: 'Just saying hello.' },
  ],
});

if (!QUESTS.mq0) {
  QUESTS.mq0 = {
    id: 'mq0', type: 'main', chapter: 0, next: 'mq1', name: 'Meet the Creator', giver: 'lucas_npc', requires: null, autoStart: true,
    summary: 'Someone on Lamp Lane makes things out of words. He is waiting a few steps from where you woke.',
    steps: [{ text: 'Speak with Lucas on Lamp Lane', objectives: [{ type: 'talk', npc: 'lucas_npc', dialogue: 'mq0_lucas' }] }],
    rewards: {},
  };
  QUEST_ORDER.unshift('mq0');
  if (QUESTS.mq1) QUESTS.mq1.autoStart = false;   // the main chain starts it when mq0 is done
}

// before quests.js rebuilds from the save (this listener is added first: modules load before any init)
on('game:start', () => {
  const qs = G.quests; if (!qs) return;
  qs.done = qs.done || {}; qs.active = qs.active || {}; qs.flags = qs.flags || {};
  if (qs.done.mq0 || qs.active.mq0) return;
  const begun = Object.keys(qs.done).length || Object.keys(qs.active).length;
  if (begun) qs.done.mq0 = true;                  // an older journey: never sent back to Lucas
});

// "Show me the wardrobe" / "Change my name" run when the talk closes
on('dialogue:close', () => {
  const f = G.quests && G.quests.flags; if (!f) return;
  if (f.wardrobe_now) { delete f.wardrobe_now; openLook(); }
  if (f.rename_now) { delete f.rename_now; emit('wardrobe:rename', {}); }
});

/** Opens the wardrobe for the hero being played: our own panel, or the Creator's hook while ours is loading. */
export function openLook(heroId) {
  const id = heroId || me(), W = G.sys && G.sys.wardrobe;
  if (W && typeof W.open === 'function') return W.open(id);
  emit('wardrobe:open', { heroId: id });
  return false;
}
