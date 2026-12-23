// =============================================================================
// Aglitica: daylight/clock.js
// How fast the hours pass. A whole day takes DAY_SECONDS, but not every hour is as long: dawn and dusk linger, the deep night is short.
// Pure (no three.js, no DOM): the server and every player use the same table, so the hour is the same for everybody.
//   advance(hours, seconds) -> { h, days }     the clock some real seconds later; days = how often midnight passed
//   secondsPerHour(hours)                      how long a game hour lasts around now
//   gap(from, to)                              hours from one to the other the short way round, -12..12
// =============================================================================
export const DAY_SECONDS = 2400;
// [hour, weight]: how long an hour lasts compared with the others
const PACE = [[0, 60], [3.4, 60], [4.6, 150], [7.6, 150], [9.5, 100], [15, 100], [17, 145], [20.4, 145], [21.6, 60], [24, 60]];
const N = 24 * 60, AT = new Float64Array(N + 1);       // AT[i] = seconds from midnight to minute i
{
  const weight = (h) => { let i = 1; while (i < PACE.length - 1 && h > PACE[i][0]) i++; const [a, x] = PACE[i - 1], [b, y] = PACE[i], t = (h - a) / (b - a); return x + (y - x) * t * t * (3 - 2 * t); };
  for (let i = 0; i < N; i++) AT[i + 1] = AT[i] + weight((i + 0.5) / 60);
  const k = DAY_SECONDS / AT[N]; for (let i = 0; i <= N; i++) AT[i] *= k;
}
const wrap = (h) => ((h % 24) + 24) % 24;
export function secondsAt(hours) { const m = wrap(hours) * 60, i = Math.min(N - 1, Math.floor(m)); return AT[i] + (AT[i + 1] - AT[i]) * (m - i); }
function hourAt(sec) {
  let lo = 0, hi = N; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (AT[mid] <= sec) lo = mid; else hi = mid; }
  return Math.min(23.999999, (lo + (sec - AT[lo]) / (AT[lo + 1] - AT[lo])) / 60);
}
export function advance(hours, seconds) { const s = secondsAt(hours) + seconds, days = Math.floor(s / DAY_SECONDS); return { h: hourAt(s - days * DAY_SECONDS), days }; }
export function secondsPerHour(hours) { const i = Math.min(N - 1, Math.floor(wrap(hours) * 60)); return (AT[i + 1] - AT[i]) * 60; }
/** Real seconds from one hour of the day to the next time it is `to`. */
export function secondsBetween(from, to) { return (secondsAt(to) - secondsAt(from) + DAY_SECONDS) % DAY_SECONDS; }
export function gap(from, to) { return ((to - from) % 24 + 36) % 24 - 12; }
