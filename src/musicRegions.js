import { playablePlaces } from './musicPlaces.js';

// Approximate pilot footprints in game [latitude, longitude].
const regions = [
  ['beyond-the-mist', [[37.805,-122.48],[37.834,-122.481],[37.834,-122.475],[37.805,-122.474]]],
  ['painted-sunlight', [[37.769,-122.426],[37.769,-122.407],[37.764,-122.403],
    [37.749,-122.403],[37.747,-122.421],[37.751,-122.425]]],
  // Market Street to the waterfront, north of Mission Bay.
  ['tomorrows-garden', [[37.771,-122.42],[37.795,-122.394],[37.789,-122.387],
    [37.777,-122.387],[37.771,-122.398],[37.77,-122.411]]],
  ['midnight-poetry', [[40.739,-74.011],[40.734,-73.99],[40.725,-73.996],
    [40.726,-74.005],[40.729,-74.011]]],
  ['moon-over-west-lake', [[30.272,120.111],[30.272,120.161],[30.243,120.164],
    [30.222,120.147],[30.226,120.117]]],
  // Central Tokyo including Shibuya, Shinjuku and Tokyo Station.
  ['neon-fireflies', [[35.63,139.66],[35.76,139.66],[35.76,139.82],[35.63,139.82]]],
];

function inside(lat, lon, polygon) {
  let hit = false;
  let [y, x] = polygon[polygon.length - 1];
  for (const [nextY, nextX] of polygon) {
    if ((y > lat) !== (nextY > lat) && lon < x + (nextX - x) * (lat - y) / (nextY - y)) hit = !hit;
    y = nextY;
    x = nextX;
  }
  return hit;
}

const rad = Math.PI / 180, earth = 6371000;
const valid = (lat, lon) => Number.isFinite(lat) && Math.abs(lat) <= 90 &&
  Number.isFinite(lon) && Math.abs(lon) <= 180;

// Haversine term, also correct for a crossing of the date line.
function separation(lat, lon, other) {
  return Math.sin((lat - other.lat) * rad / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(other.lat * rad) * Math.sin((lon - other.lon) * rad / 2) ** 2;
}
const threshold = metres => Math.sin(metres / (2 * earth)) ** 2;
const jumpLimit = threshold(500);

export function placeResolver(rows) {
  const circles = rows.filter(p => p && valid(p.lat, p.lon) && typeof p.id === 'string' &&
    /^[a-z0-9][a-z0-9_-]*$/.test(p.id) && Number.isFinite(p.radius) &&
    p.radius > 0 && p.radius <= Math.PI * earth)
    .sort((a,b) => a.radius - b.radius)
    .map(p => ({...p, span: p.radius / (earth * rad), limit: threshold(p.radius)}));
  return (lat, lon) => {
    if (!valid(lat, lon)) return null;
    for (const c of circles) {
      if (Math.abs(lat - c.lat) <= c.span && separation(lat, lon, c) <= c.limit) return c.id;
    }
    return regions.find(([, polygon]) => inside(lat, lon, polygon))?.[0] ?? null;
  };
}
export const regionAt = placeResolver(playablePlaces);

// Require a stable crossing on foot. Travel can reset local x,z to the same
// position, so detect jumps on the globe instead of in the local frame.
export function regionTracker(resolve = regionAt) {
  let last, active = null, pending = null, since = 0;
  function track(point, now) {
    if (!valid(point?.lat, point?.lon)) {
      last = null;
      track.crossing = false;
      return active = pending = null;
    }
    const { lat, lon } = point;
    const jump = last && separation(lat, lon, last) > jumpLimit;
    last = { lat, lon };
    const next = resolve(lat, lon);
    // After cancelling a load, require stable re-entry even if the old
    // selection is still audible. Otherwise edge jitter can restart it every tick.
    if (next !== pending) { pending = next; since = now; track.crossing = true; }
    if (jump || now - since >= 1.25) {
      active = next;
      track.crossing = false;
    }
    return active;
  }
  return track;
}
