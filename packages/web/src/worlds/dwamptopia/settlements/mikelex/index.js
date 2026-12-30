// =============================================================================
// World: mikelex/index.js
// Mikelex in the game: joins the townsfolk at load (data.js stays as it is, so the land keeps its shape), walks the round of round.js, looks at
// whoever comes near, folds flat for a greeting, and can be spoken to like everybody else. Being hit: townfight.js and townlife/.
// Loaded by main.js; quests.js calls figure.update() once a frame, and that moves the person too.
// =============================================================================
import { G, on, heightAt, angleDelta, reservedZones, gatherNodes } from '../../../../core.js';
import { NPCS, DIALOGUES } from '../../content/data.js';
import { registerVillager } from '../villagers.js';
import * as barks from '../../../../audio/barks.js';
import * as heroes from '../../../../net/heroes.js';
import { buildFigure } from './figure.js';
import { whereNow } from './round.js';
import { MIKELEX } from './who.js';

const ID = MIKELEX.id, STAY = 3.4, SEE = 13, GREET = 6.5, AGAIN = 40;       // metres: stands still for you, looks at you, says hello; seconds until the next hello
const HELLO = ['Oh! You. Good.', 'Flat hello!', 'There you are. I was counting you.', 'Hup. And the lid. Hello!'];
let greeted = -99, away = true, foldAt = -1, hellos = 0;

const DEF = {
  id: ID, name: MIKELEX.name, title: MIKELEX.title, x: MIKELEX.x, z: MIKELEX.z, yaw: MIKELEX.yaw, showWhen: null, timid: true, rainHat: true, model: { height: 1.6 },
  talk: [{ when: null, dialogue: 'mikelex_hello' }], services: [],
  barks: ['Four hundred and twelve home. And one goose.', 'The lid always comes last.', 'Is somebody still out there? I will wait.', 'Dwamp Lane has very good grass.', 'I used to stand still for a living.'],
};
const me = (...l) => l.map((t) => [ID, t]), back = { text: 'Walk safely, Mikelex.' };
DIALOGUES.mikelex_hello = {
  get lines() { const h = G.time.hours; return !G.quests.flags.met_mikelex ? me('Oh! A person. One moment, I say hello lying down.', 'There. I am Mikelex. Lamp Lane’s first robot. I run on sunlight and count everyone home.') : h > 19 || h < 5 ? me('It is late and you are out. That is exactly when I am good at things.') : h < 9 ? me('Good morning. You are the first I have counted today.') : me('Hello again. I kept your place warm. It is that bit of grass there.'); },
  choices: [{ text: 'How does a dwamp learn to walk?', goto: 'mikelex_story' }, { text: 'Why do you fold yourself flat?', goto: 'mikelex_fold' }, { text: 'What do you count?', goto: 'mikelex_count' }, back],
};
DIALOGUES.mikelex_story = { lines: me('I was the last dwamp at this end of the lane. After me there was only dark, and people came out of it late, and tired.', 'One night somebody stopped out there and did not come on. So I thought: well, I have the light. And I stood up.', 'It was a baker with a stone in her shoe. We were both very surprised.'), choices: [{ text: 'Why do you fold yourself flat?', goto: 'mikelex_fold' }, back] };
DIALOGUES.mikelex_fold = { lines: me('Lanterns are put away flat. It is the most polite thing I know how to do.', 'The lid has its own opinion about when to arrive.'), choices: [{ text: 'What do you count?', goto: 'mikelex_count' }, back] };
DIALOGUES.mikelex_count = { lines: me('People I walked home. Four hundred and twelve, and one goose. The goose did not say thank you, but she looked back.', 'If you are ever out there and it is dark, look for a small light with a hat.'), choices: [back] };

const flags = () => G.quests.flags;
/** Is any player close, this one or a friend? Every window has to stop Mikelex for the same people, or each sees another place. */
function company(npc, d) {
  if (d < STAY) return true;
  try { for (const f of heroes.all()) if (f && f.pos && Math.hypot(f.pos.x - npc.x, f.pos.z - npc.z) < STAY) return true; } catch (err) { /* playing alone */ }
  return false;
}
/** Once a frame, before the pose: where, which way, and what to do there. */
function live(h, npc, dt, mine) {
  const P = G.player.pos, dx = P.x - npc.x, dz = P.z - npc.z, d = Math.hypot(dx, dz), talking = !!(G.dialogue && G.dialogue.active && G.dialogue.npcId === ID);
  h.lookAt = d < SEE ? P : null;
  if (!mine || npc.down) return;                                              // townfight.js has them: running off, or lying down
  const w = whereNow(G.time.hours), far = Math.hypot(w.x - npc.x, w.z - npc.z), stay = talking || h.act || npc._waveT > 0 || (G.mode !== 'title' && company(npc, d));
  let step = 0;
  if (far > 0.03 && !stay) {
    step = d > 60 || far > 15 ? far : Math.min(far, (far > 1.5 ? 1.35 : 0.8) * dt); npc.x += (w.x - npc.x) / far * step; npc.z += (w.z - npc.z) / far * step;
    npc.y = heightAt(npc.x, npc.z); npc._it.x = npc.x; npc._it.y = npc.y; npc._it.z = npc.z; h.root.position.set(npc.x, npc.y, npc.z);
    if (npc._obs) { G.sys.world.removeObstacle(npc._obs); npc._obs = 0; }
  } else if (!npc._obs) npc._obs = G.sys.world.addObstacle({ x: npc.x, z: npc.z, r: 0.42 }) || 0;
  const walks = step > 0.0004 && dt > 0; h.speed = walks ? step / dt : 0;
  if (walks) { npc.def.yaw = Math.atan2(w.x - npc.x, w.z - npc.z) || npc.def.yaw; const a = angleDelta(h.root.rotation.y, npc.def.yaw); npc.yaw = d < 7.2 ? npc.def.yaw : npc.yaw; if (d < 7.2) h.root.rotation.y += a * Math.min(1, dt * 7); npc.yaw = d < 7.2 ? h.root.rotation.y : npc.yaw; } else npc.def.yaw = w.yaw;
  if (talking || npc._waveT > 0) return;
  const now = walks ? 'walk' : 'idle'; if (npc._anim !== now) { npc._anim = now; h.setAnim(now); }
  if (d > 14) away = true;
  if (!walks && d < GREET && away && G.mode === 'play' && G.time.now - greeted > AGAIN && !G.combat.inCombat && h.habit('hello')) {
    away = false; greeted = G.time.now; npc._bark.text = HELLO[hellos++ % HELLO.length]; npc._bark.t = 3.2; npc.bark = npc._bark; npc._barkCd = 14; barks.bark(ID, 'greet', { x: npc.x, z: npc.z });
  } else if (!walks && w.doing === 'fold' && w.into > 5 && w.into < 8 && foldAt !== w.stop && d > STAY) { if (h.habit('fold')) foldAt = w.stop; }
  if (w.walking) foldAt = -1;
}
export function init() {
  try { reservedZones(); gatherNodes(); } catch (err) { console.warn('[mikelex] the land is not ready', err); }       // both are read from NPCS once: before Mikelex joins
  NPCS[ID] = DEF;
  let open = false; on('dialogue:open', (e) => { open = !!e && e.npcId === ID; }); on('dialogue:close', () => { if (open) { open = false; flags().met_mikelex = true; } });
  if (G.npcs.length && G.mode !== 'title') console.warn('[mikelex] the game began too early: Mikelex appears the next time it starts');
}
registerVillager('mikelex', () => {
  let own = null; const h = buildFigure((dt) => { const npc = G.npcs.find((n) => n.id === ID); if (npc && npc.humanoid === h) live(h, npc, dt, h.update === own); });
  own = h.update; return h;
});
