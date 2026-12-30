// The island's painted ground, for village/models.js: stone feet take its colour, and no lawn grows through floors.
import * as stage from '../../../../rendering/environment/stage.js';
let given = null;
/** ctx.stage when the page has one of its own. */
export function useGround(g) { given = g; }
export const ground = () => given;
export const windowLight = () => { try { const l = stage.getLook(); return l && l.time ? l.time.window : 0; } catch { return 0; } };
/** No grass in these places: [{ x, z, r } | { x, z, hx, hz, ry, r }]. Painting them again changes nothing. */
export function clearLawn(renderer, list) { if (given && given.splat && renderer && list.length) try { given.splat(renderer, [], [], list); } catch (err) { console.warn('[village] the lawn stays:', err); } }
