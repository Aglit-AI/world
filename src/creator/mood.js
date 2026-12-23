// =============================================================================
// Aglit World — creator/mood.js
// Hour, weather and music of the own world. Only what is shown changes (G.env.show); the island's clock and weather run on, and quests read those.
// =============================================================================
import { G } from '../core.js';
let own = null, k = 0, hour = null, sky = null;
export function init(api) { own = api.own; }
export function off() { k = 0; hour = null; sky = null; G.env.show = null; }
export const changed = () => {};
const turn = (a, b, t) => { let d = ((b - a) % 24 + 36) % 24 - 12; return ((a + d * t) % 24 + 24) % 24; };      // the short way round the clock
export function update(dt, inside) {
  const m = own.doc.mood, on_ = inside && (m.hour !== null || m.weather !== null); k = Math.max(0, Math.min(1, k + (on_ ? dt : -dt) / 2)); if (!on_ && k === 0) { if (G.env.show) off(); return; }
  if (on_) { sky = m.weather; if (m.hour === null) hour = null; else hour = hour === null ? m.hour : turn(hour, m.hour, Math.min(1, dt * 2.5)); }
  const show = (G.env.show ||= { hours: null, weather: null }); show.hours = hour === null ? null : turn(G.time.hours, hour, k * k * (3 - 2 * k)); show.weather = k > 0.4 ? sky : null;
}
/** 'peak', 'silence', … or null for the island's own choice. */
export function musicWant() { const m = own.doc.music, show = G.env.show, h = show && show.hours !== null ? show.hours : G.time.hours, w = (show && show.weather) || G.env.weather, wet = w === 'rain' || w === 'storm'; const c = (wet && m.rain) || ((h < 5.5 || h >= 20) && m.night) || m.always; return !c ? null : c === 'silence' ? c : c.startsWith('game:') ? c.slice(5) : null; }
