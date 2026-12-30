import { t } from '../../i18n.js';
// Shared by Berkeley and the optional village. Loading a guide must not
// start the village quest chain or require its opening cinematic.
import {G, on, emit} from '../../core.js';
import {NPCS, DIALOGUES} from '../../worlds/dwamptopia/content/data.js';
import {playerName} from './name.js';
import {LUCAS} from '../lucas.js';

const SPOT = { x: -17.2, z: 316.4, yaw: 0.35 }; // Lamp Lane, a few steps up from the new-game spawn, facing it

const me = () => (G.player && G.player.heroId) || 'sorrel';
const lines = (fn) => ({ get lines() { return fn(); } });     // read when the talk opens, so the name is current

if (!NPCS.lucas_npc) {
  NPCS.lucas_npc = {
    id: 'lucas_npc', name: 'Lucas', title: 'The Creator', x: SPOT.x, z: SPOT.z, yaw: SPOT.yaw, showWhen: null,
    model: LUCAS,                               // his body and clothes: anime/lucas.js, the same boy as at the player's home
    talk: [{ when: null, dialogue: 'lucas_idle' }],
    services: [],
    barks: ['Looks are free to try.', 'Tell me what you picture.', 'Elder Apu is up the lane.'],
  };
}

DIALOGUES.lucas_idle = Object.assign(lines(() => [
  ['lucas_npc', t('chat.lucasHello','Hi, {name}!',{name:playerName()}) + ' ' + t('chat.lucasIntro','I’m Lucas, the Creator. Type @Lucas in chat to tell me what you’d like fixed or changed in the game. The team receives your message and in-game location.')],
]), {
  choices: [
    { text: 'Ask Lucas for a world fix.', reportPlace:true },
    { text: 'Change my look.', actions: [['flag', 'wardrobe_now']] },
    { text: 'Just saying hello.' },
  ],
});

// "Show me the wardrobe" / "Change my name" run when the talk closes
on('dialogue:close', () => {
  const f = G.quests && G.quests.flags; if (!f) return;
  if (f.wardrobe_now) { delete f.wardrobe_now; openLook(); }
  if (f.rename_now) { delete f.rename_now; emit('wardrobe:rename', {}); }
});

/** Opens the wardrobe for the hero being played: our own panel, or the Creator's hook while ours is loading. */
export function openLook(heroId) {
  if(G.sys.real){emit('menu:open',{menu:'character'});return true;}
  const id = heroId || me(), W = G.sys && G.sys.wardrobe;
  if (W && typeof W.open === 'function') return W.open(id);
  emit('wardrobe:open', { heroId: id });
  return false;
}
