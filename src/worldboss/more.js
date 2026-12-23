// The great foes with an arena of their own, joined to worldboss/index.js in one place.
import { treelliot } from './treelliot/index.js';
import { sebowl } from './sebowl/index.js';

const all = [treelliot, sebowl];
export const init = (ctx) => { for (const b of all) b.init(ctx); };
export const update = (dt) => { for (const b of all) b.update(dt); };
export const mapHtml = (mk, icon) => all.map((b) => b.mapHtml(mk, icon)).join('');
export const mapCard = (id) => { const b = all.find((q) => q.id === id); return b ? b.mapCard() : ''; };
/** For the console and tests: G.sys.worldboss.debug.more.treelliot */
export const debug = Object.fromEntries(all.map((b) => [b.id, b]));
