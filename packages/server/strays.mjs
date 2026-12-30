// World server: strays.mjs. Kaya the dog and Toro the cat in a shared world: what they do next, whom Kaya follows, who may stroke them.
// The rules and the words are in src/worlds/dwamptopia/settlements/strays/rules.js; this gives them the room. Loaded by rooms.mjs.
import { randomInt } from 'node:crypto';
import { VILLAGE, WEATHER } from '#game/worlds/dwamptopia/content/data.js';
import { Strays } from '#game/worlds/dwamptopia/settlements/strays/rules.js';

const chance = () => randomInt(2 ** 32) / 2 ** 32;
function* foes(room) { for (const g of room.groups.values()) for (const e of g.members) if (e.alive && Math.abs(e.x - VILLAGE.x) < 120 && Math.abs(e.z - VILLAGE.z) < 120) yield e; }
const world = (room) => { const w = room.weather.meadow, d = w && WEATHER[w.id]; return { h: room.hours, wet: d && d.wet ? 1 : 0 }; };
export const straysOf = (room) => room.strays || (room.strays = new Strays({ cast: (m) => room.cast(m), tell: (p, m) => room.tell(p, m), players: () => room.present(), foes: () => foes(room), world: () => world(room) }, chance, room.time(room.now)));

export function addStrays(SAY) { SAY.st = (link, p, room, m, now) => { const bad = straysOf(room).hear(p, m, room.time(now)); return bad ? link.trouble(bad, 'stray') : undefined; }; }
export const strayWelcome = (room, p, now) => straysOf(room).welcome(p, room.time(now));
export function strayUnseat(room, p) { if (room.strays) room.strays.leave(p); }
export const strayTick = (room, now) => straysOf(room).tick(room.time(now));
