// src/epic/set.js: what the player's settings allow. Everything in this folder asks here.
import { G } from '../../../../core.js';
/** 1 on high, less when the player chose less or quality/ has stepped down because pictures came late. */
export function rich() {
  const s = G.settings && G.settings.quality, i = G.sys.quality && G.sys.quality.info, step = i ? i.step : 0;
  return (s === 'low' ? 0.4 : s === 'medium' ? 0.7 : 1) * (step >= 4 ? 0.45 : step >= 2 ? 0.7 : 1);
}
/** 0..1: the shake setting. At 0 the camera is never moved by an effect. */
export const shakes = () => { const v = G.settings ? G.settings.shake : 1; return v === undefined ? 1 : Math.max(0, Math.min(1, +v || 0)); };
/** Reduced flashes: glows are dimmer and nothing blinks. */
export const calm = () => !!G.settings && G.settings.flashes === 'reduced';
export const live = () => !!(G.sys.net && G.sys.net.live);
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
