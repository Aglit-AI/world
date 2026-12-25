// Installed once, on the first Dream Land request. Keep this list outside
// the startup graph so an Earth-only visit never constructs the boss rigs.
// The distant islands build fog, towns and herds. Real World only needs
// the shared terrain functions, registered separately by earth/shape.js.
import * as sea from './sea/index.js';
import * as earth from './earth/index.js';
import * as timing from './timing/index.js';
import * as monsters from './monsters/index.js';
import * as worldboss from './worldboss/index.js';
import * as heights from './monsters/heights/index.js';
import * as temples from './temples/index.js';
import * as spears from './spears/index.js';
import * as duel from './duel/index.js';

export async function install(ctx) {
  for (const [name, system] of Object.entries({ earth, sea, timing, monsters, worldboss, heights, temples, spears, duel })) {
    if (ctx.G.sys[name]) continue;
    // Allow touch input and painting between groups of models.
    await new Promise(resolve => setTimeout(resolve, 0));
    await system.init(ctx);
    ctx.G.sys[name] = system;
  }
}
