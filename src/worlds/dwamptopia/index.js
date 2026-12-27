// Installed once, on the first Dream Land request. Keep this list outside
// the startup graph so an Earth-only visit never constructs the boss rigs.
// The distant islands build fog, towns and herds. Real World only needs
// the shared terrain functions, registered separately by earth/shape.js.
import * as sea from '../../sea/index.js';
import * as earth from '../../earth/index.js';
import * as timing from '../../timing/index.js';
import * as monsters from '../../monsters/index.js';
import * as worldboss from '../../worldboss/index.js';
import * as heights from '../../monsters/heights/index.js';
import * as temples from '../../temples/index.js';
import * as spears from '../../spears/index.js';
import * as duel from '../../duel/index.js';

import * as trapping from '../../trapping/index.js';
import * as potions from '../../potions/index.js';
import * as shapes from '../../shapes/index.js';
import { build, portrait, registerPerks } from './characters.js';
import { signatures } from '../../epic/signature.js';
import { bossTravel } from './boss-travel.js';
import '../../anime/opening.js';
import '../../wardrobe/panel.js';

// The island villagers and shops need to register before Dream Land's
// game:start, including recovery. Globe rooms have their own residents.
let townJob;
export const prepareTown = ctx => townJob ??= Promise.all([
  // The felling system looks up planted island trees from world.prepareDream().
  import('../../wood/index.js').then((m) => { m.init(ctx); ctx.G.sys.wood = m; }).catch((err) => console.warn('[main] trees cannot be felled', err)),
  import('../../village/index.js').then((m) => { m.init(ctx); ctx.G.sys.village = m; }).catch((err) => console.warn('[main] villages are not available', err)),
  import('../../healer/index.js').then((m) => { m.init(ctx); ctx.G.sys.healer = m; }).catch((err) => console.warn('[main] the healer is not available', err)),   // JICHEN.md
  import('../../folk/index.js').then((m) => { m.init(ctx); ctx.G.sys.folk = m; }).catch((err) => console.warn('[main] the newer townsfolk are not available', err)),
  import('../../carshiv/index.js').then((m) => { m.init(); ctx.G.sys.carshiv = m; }).catch((err) => console.warn('[main] Carshiv is not available', err)),   // CARSHIV.md
  import('../../mikelex/index.js').then((m) => m.init()).catch((err) => console.warn('[main] Mikelex is not available', err)),   // the walking lantern
  import('../../chapel/index.js').then((m) => { m.init(ctx); ctx.G.sys.chapel = m; }).catch((err) => console.warn('[main] the bell of the church is not available', err)),   // CHAPEL.md
  import('../../cafe/index.js').then((m) => { m.init(ctx); ctx.G.sys.cafe = m; }).catch((err) => console.warn('[main] the counter at Seb\'s Cafe is not available', err)),   // CAFE.md
  import('../../vik/index.js').then((m) => { m.init(ctx); ctx.G.sys.vik = m; }).catch((err) => console.warn('[main] the steam at The Open Secret is not available', err)),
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
