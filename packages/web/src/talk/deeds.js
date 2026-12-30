// What the player did lately, for the talks (talk/index.js): the last few things of this visit as "kind:id". The words for them live on
// the server (server/voice/personas.mjs), which knows only the ids of the game.
import { G, on } from '../core.js';

const last = [];
const add = (kind, id) => { if (typeof id !== 'string') return; const d = kind + ':' + id, i = last.indexOf(d); if (i >= 0) last.splice(i, 1); last.unshift(d); if (last.length > 3) last.pop(); };
export function init() {
  on('quest:completed', (e) => add('quest', e && e.id)); on('camp:cleared', (e) => add('camp', e && e.campId)); on('boss:defeated', (e) => add('boss', e && e.id));
  on('shrine:solved', (e) => add('shrine', e && e.id)); on('waypoint:activated', (e) => add('lamp', e && e.id)); on('cook:done', (e) => add('dish', e && e.recipe));
  on('game:start', () => { last.length = 0; });
}
/** Newest first. A visit without deeds yet names the quest finished last. */
export function deeds() {
  if (last.length) return last.slice();
  const done = Object.keys((G.quests && G.quests.done) || {}); return done.length ? ['quest:' + done[done.length - 1]] : [];
}
