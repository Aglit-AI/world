// Installed once, on the first Dream Land request. Keep this list outside
// the startup graph so an Earth-only visit never constructs the boss rigs.
// The distant islands build fog, towns and herds. Real World only needs
// the shared terrain functions, registered separately by earth/shape.js.
import * as sea from './geography/sailing/index.js';
import * as earth from './geography/lands/index.js';
import * as timing from './battles/timing/index.js';
import * as monsters from './creatures/monsters/index.js';
import * as worldboss from './battles/worldboss/index.js';
import * as heights from './creatures/monsters/heights/index.js';
import * as temples from './adventure/temples/index.js';
import * as spears from './equipment/spears/index.js';
import * as duel from './battles/duel/index.js';

import * as trapping from './creatures/trapping/index.js';
import * as potions from './equipment/potions/index.js';
import * as shapes from './creatures/shapes/index.js';
import { build, portrait, registerPerks } from './characters.js';
import { signatures } from './battles/epic/signature.js';
import { bossTravel } from './boss-travel.js';
import '../../characters/opening.js';
import '../../characters/wardrobe/panel.js';

// The island villagers and shops need to register before Dream Land's
// game:start, including recovery. Globe rooms have their own residents.
let townJob;
export const prepareTown = ctx => townJob ??= Promise.all([
  // The felling system looks up planted island trees from world.prepareDream().
  import('./settlements/wood/index.js').then((m) => { m.init(ctx); ctx.G.sys.wood = m; }).catch((err) => console.warn('[main] trees cannot be felled', err)),
  import('./settlements/village/index.js').then((m) => { m.init(ctx); ctx.G.sys.village = m; }).catch((err) => console.warn('[main] villages are not available', err)),
  import('./settlements/healer/index.js').then((m) => { m.init(ctx); ctx.G.sys.healer = m; }).catch((err) => console.warn('[main] the healer is not available', err)),   // JICHEN.md
  import('./settlements/folk/index.js').then((m) => { m.init(ctx); ctx.G.sys.folk = m; }).catch((err) => console.warn('[main] the newer townsfolk are not available', err)),
  import('./settlements/carshiv/index.js').then((m) => { m.init(); ctx.G.sys.carshiv = m; }).catch((err) => console.warn('[main] Carshiv is not available', err)),   // CARSHIV.md
  import('./settlements/mikelex/index.js').then((m) => m.init()).catch((err) => console.warn('[main] Mikelex is not available', err)),   // the walking lantern
  import('./settlements/chapel/index.js').then((m) => { m.init(ctx); ctx.G.sys.chapel = m; }).catch((err) => console.warn('[main] the bell of the church is not available', err)),   // CHAPEL.md
  import('./settlements/cafe/index.js').then((m) => { m.init(ctx); ctx.G.sys.cafe = m; }).catch((err) => console.warn('[main] the counter at Seb\'s Cafe is not available', err)),   // CAFE.md
  import('./settlements/vik/index.js').then((m) => { m.init(ctx); ctx.G.sys.vik = m; }).catch((err) => console.warn('[main] the steam at The Open Secret is not available', err)),
]);

export async function install(ctx) {
  const { sys } = ctx.G;
  sys.bossTravel = bossTravel;
  if (!sys.shapes && shapes.ON) {
    registerPerks();
    shapes.init(ctx);
    sys.shapes = shapes;
    sys.ui.registerPanel('forms', 'Change form', { build, portrait });
    signatures(ctx.uiRoot, portrait);
  }
  for (const [name, system] of Object.entries({ earth, sea, timing, monsters, worldboss, heights, temples, spears, duel, trapping, potions })) {
    if (ctx.G.sys[name]) continue;
    // Allow touch input and painting between groups of models.
    await new Promise(resolve => setTimeout(resolve, 0));
    await system.init(ctx);
    ctx.G.sys[name] = system;
  }
}
