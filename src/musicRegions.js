import { playablePlaces } from './musicPlaces.js';

// Approximate pilot footprints in game [latitude, longitude].
const regions = [
  ['beyond-the-mist', [[37.805,-122.48],[37.834,-122.481],[37.834,-122.475],[37.805,-122.474]]],
  ['papel-de-sol', [[37.769,-122.426],[37.769,-122.407],[37.764,-122.403],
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
// The atlas pins are seeds for district scores, never walk-in triggers.
// One shared campus score, with only these four explicit tech entrances.
const tech = playablePlaces.filter(p => /^(Soda Hall|Cory Hall|OpenAI,|Anthropic,)/.test(p.place));
const anchors = playablePlaces.filter(p => !tech.includes(p) &&
  !/^(North Gate Hall|Doe Library|La Vals|UC Berkeley · (Evans|Stanley|Valley|Wellman)|Hoover Tower|SFMOMA|Pier 14|Ferry Building)/.test(p.place));
const campus = {lat:37.87206,lon:-122.257832};
const near = (point, centre, metres) => separation(point.lat,point.lon,centre) <= threshold(metres);
// Explicit neighborhood footprints use player geography even when the map
// labels both mural corridors simply "Mission District".
const districts = [
  {id:'paint-still-wet', lat:37.7516, lon:-122.4125, radius:215}, // Balmy
  {id:'paint-still-wet', lat:37.7634, lon:-122.4204, radius:225}, // Clarion
  {id:'last-train-in-peach', lat:35.6613, lon:139.6668, radius:850},
  {id:'jacaranda-patio', lat:19.3495, lon:-99.162, radius:1100},
];
const districtNames = [
  [/^(shimokitazawa|shimo-kitazawa|下北沢|北沢)$/i,'last-train-in-peach',35.6613,139.6668],
  [/^(mission|mission district|the mission)$/i, 'papel-de-sol',37.759,-122.415],
  [/^(soma|south of market)$/i, 'tomorrows-garden',37.781,-122.4],
  [/^(greenwich village|west village)$/i,'midnight-poetry',40.732,-74.002],
  [/^(coyoac[aá]n|villa coyoac[aá]n)$/i,'jacaranda-patio',19.35,-99.162],
];

function score(point, district, holdingTech=false, current=null) {
  const local = districts.find(d => near(point,d,d.radius + (current === d.id ? 90 : 0)));
  if (local) return local.id;
  if (tech.some(p => near(point,p,p.radius + (holdingTech ? 150 : 0)))) return 'signal-bloom';
  if (near(point,campus,495)) return 'quarter-past-blue';
  const named = districtNames.find(([pattern,,lat,lon]) =>
    pattern.test(district?.name) && near(point,{lat,lon},2400));
  if (named) return named[1];
  // A streamed place label has a fixed map coordinate. Classify that once
  // instead of following the closest building as the player walks.
  const centre = valid(district?.lat,district?.lon) ? district : point;
  const pilot = regions.find(([,polygon]) => inside(centre.lat,centre.lon,polygon))?.[0];
  if (pilot && pilot !== 'neon-fireflies') return pilot;
  let best, limit = threshold(850);
  for (const p of anchors) {
    if (Math.abs(p.lat-centre.lat) > .01) continue;
    const d = separation(centre.lat,centre.lon,p);
    if (d < limit) { best = p.trackId === 'courtyard-indigo' ? 'jacaranda-patio' : p.trackId; limit = d; }
  }
  return best || pilot || null;
}

export function regionAt(lat,lon,district) {
  return valid(lat,lon) ? score({lat,lon},district) : null;
}

export function regionTracker(resolve = regionAt) {
  let last, travel, active = null, pending, since, committed, label, lastNamed, campusTech=false;
  function track(point, now, district, trip) {
    if (!valid(point?.lat,point?.lon)) {
      pending = undefined;
      track.crossing = false;
      return active;
    }
    const jump = last && !near(point,last,500) && (trip === undefined || trip !== travel);
    last = {lat:point.lat,lon:point.lon};
    travel = trip;
    const isTech = tech.some(p => near(point,p,p.radius + (campusTech && !jump ? 150 : 0)));
    const name = district?.name?.trim().toLowerCase();
    let next = resolve === regionAt ? score(point,district,campusTech && !jump,jump ? null : active) : resolve(point.lat,point.lon);
    // Hold a named district across tile gaps. Bound the gap spatially so a
    // real departure into unmapped countryside still reaches the nature score.
    const explicit = districts.some(d => d.id === next || d.id === active);
    if (!jump && !explicit && !isTech && !campusTech && active && committed) {
      if (label && name === label && near(point,committed,3000)) {
        next = active;
        lastNamed = last;
      }
      if (!name && near(point,lastNamed || committed,900)) next = active;
    }
    const candidate = (next || '-') + ':' + isTech + ':' + (name || '');
    if (pending !== candidate) { pending = candidate; since = now; }
    track.crossing = next !== active;
    if (jump || !committed || now-since >= (next ? 4 : 10)) {
      if (!committed || jump || next !== active || isTech !== campusTech || name && name !== label) {
        committed = last;
        label = name;
        lastNamed = name ? last : null;
      }
      active = next;
      campusTech = isTech;
      track.crossing = false;
    }
    return active;
  }
  return track;
}
