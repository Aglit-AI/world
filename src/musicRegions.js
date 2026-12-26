// Approximate pilot footprints in game [latitude, longitude]. First match wins.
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

export function regionAt(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return regions.find(([, polygon]) => inside(lat, lon, polygon))?.[0] ?? null;
}

// Require a stable crossing on foot. Travel can reset local x,z to the same
// position, so detect jumps on the globe instead of in the local frame.
export function regionTracker() {
  let last, active = null, pending = null, since = 0;
  return (point, now) => {
    if (!Number.isFinite(point?.lat) || !Number.isFinite(point?.lon)) {
      last = null;
      return active = pending = null;
    }
    const { lat, lon } = point;
    const jump = last && Math.hypot(lat - last.lat, (lon - last.lon) * Math.cos(lat * Math.PI / 180)) > .0045;
    last = { lat, lon };
    const next = regionAt(lat, lon);
    if (next !== pending) { pending = next; since = now; }
    if (jump || now - since >= 1.25) active = next;
    return active;
  };
}
