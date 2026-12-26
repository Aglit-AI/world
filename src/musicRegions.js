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
  ['ink-on-water', [[30.272,120.111],[30.272,120.161],[30.243,120.164],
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
// The atlas is historical. Retired pin scores must not leak around a district edge.
const replaced = new Set(['copper-traces','used-vinyl','ink-on-columbus','lantern-workshop',
  'gold-on-the-lake','last-light-west','balcony-parade','velvet-staircase','cut-paper-city',
  'charcoal-portrait','gilded-wings','laundry-above-the-steps']);
const anchors = playablePlaces.filter(p => (!replaced.has(p.trackId) ||
  /^(New Orleans · French Quarter|New York · Rockefeller Plaza)$/.test(p.place)) &&
  !/^(Castro, SF|North Gate Hall|Doe Library|La Vals|UC Berkeley · (Evans|Stanley|Valley|Wellman)|Hoover Tower|SFMOMA|Pier 14|Ferry Building)/.test(p.place));
const campus = {lat:37.87206,lon:-122.257832};
const near = (point, centre, metres) => separation(point.lat,point.lon,centre) <= threshold(metres);

// Approximate district footprints. Each alias is valid only around its own
// centre. East/west and north/south half-widths in metres allow long corridors.
const districts = [
  ['signal-bloom',37.8754,-122.2583,340,280,'northside|soda hall|cory hall'],
  ['signal-bloom',37.76872,-122.38946,440,390,'mission bay south|openai'],
  ['signal-bloom',37.78857,-122.39625,390,360,'transbay|anthropic'],
  ['signal-bloom',37.422,-122.0841,1350,950,'north bayshore|googleplex'],
  ['signal-bloom',37.3349,-122.009,1250,1100,'apple park|cupertino'],
  ['signal-bloom',37.3317,-122.0307,1000,900,'infinite loop|cupertino'],
  ['signal-bloom',37.416,-122.146,1750,1200,'stanford research park|stanford industrial park'],
  ['signal-bloom',42.3608,-71.0865,1450,900,'kendall square|mit|mit/kendall|area 2/mit'],
  ['signal-bloom',12.8452,77.663,2600,2400,'electronic city|electronics city|electronic city phase 1|electronic city phase 2'],
  ['signal-bloom',22.538,113.947,3000,2900,'nanshan|nanshan district|南山区|科技园|粤海街道'],
  ['signal-bloom',22.505,113.925,2400,1800,'shekou|蛇口街道'],
  ['blanket-hill',37.7596,-122.4269,330,410,'mission dolores|dolores park|mission dolores park'],
  ['paint-still-wet',37.7516,-122.4125,315,330,'balmy alley|calle 24'],
  ['paint-still-wet',37.7634,-122.4204,330,310,'clarion alley'],
  ['velvet-crosswalk',37.761,-122.435,610,690,'castro|the castro|castro district|eureka valley'],
  ['kite-thread',37.7941,-122.407,445,335,'chinatown|唐人街|華埠'],
  ['margins-in-blue',37.8016,-122.409,730,790,'north beach|little italy'],
  ['slow-breakers',37.759,-122.5102,590,2750,'ocean beach'],
  ['record-bin-saturday',37.8661,-122.2588,435,520,'telegraph avenue|telegraph|southside'],
  ['kite-thread',37.7997,-122.2702,560,470,'chinatown|oakland chinatown'],
  ['lake-in-amber',37.8045,-122.2585,1130,1250,'lake merritt|lakeside|adams point'],
  ['kite-thread',40.7155,-73.997,665,565,'chinatown|曼哈頓華埠'],
  ['kite-thread',40.6395,-74.0085,750,1150,'sunset park|brooklyn chinatown|chinatown'],
  ['kite-thread',34.0623,-118.2383,800,760,'chinatown|new chinatown'],
  ['kite-thread',41.852,-87.6335,770,830,'chinatown|chinatown square'],
  ['kite-thread',49.28,-123.1004,570,430,'chinatown|華埠'],
  ['papel-de-sol',34.023,-118.168,3200,2350,'east los angeles|east la|east l.a.'],
  ['paint-still-wet',34.042,-118.208,1950,2200,'boyle heights'],
  ['paint-still-wet',41.856,-87.658,1900,980,'pilsen|lower west side'],
  ['papel-de-sol',40.793,-73.941,1000,1430,'el barrio|east harlem|spanish harlem'],
  ['wheatpaste-waltz',40.7188,-73.9868,830,770,'lower east side|les'],
  ['brownstone-hour',40.811,-73.948,1360,1550,'harlem|central harlem|south harlem'],
  ['courtyard-brass',29.965,-90.055,870,730,'faubourg marigny|marigny|frenchmen street'],
  ['chalk-on-the-steps',48.8865,2.3408,990,820,'montmartre|clignancourt'],
  ['the-rehearsal-room',48.87198,2.3316,760,630,'opéra|opera|chaussée-d’antin|chaussée-d\'antin'],
  ['blue-tile-shadows',38.7111,-9.1295,640,580,'alfama|são vicente'],
  ['ink-on-water',30.25,120.14,2150,2750,'west lake|xihu|西湖|西湖风景名胜区'],
  ['ink-on-water',31.3207,120.632,1600,1660,'pingjiang|pingjiang road|平江街道|平江历史街区'],
  ['ink-on-water',31.316,120.596,1320,1030,'liuyuan|留园街道|shantang'],
  ['vermilion-steps',39.918,116.395,2160,2350,'dongcheng|东城区|故宫|景山街道'],
  ['vermilion-steps',39.939,116.385,1430,1330,'shichahai|什刹海街道'],
  ['across-the-strait',22.2851,114.149,1040,660,'sheung wan|上環|上环'],
  ['across-the-strait',22.319,114.188,1290,1040,'kowloon city|九龍城'],
  ['courtyard-pines',25.059,121.51,780,1000,'dadaocheng|大稻埕|datong'],
  ['footsteps-on-wood',25.037,121.5,950,890,'wanhua|bangka|艋舺|萬華區'],
  ['last-train-in-peach',35.705,139.65,850,950,'koenji|kōenji|高円寺|高円寺南'],
  ['neon-fireflies',35.66,139.699,1000,960,'shibuya|渋谷|宇田川町'],
  ['pocket-circuit',35.699,139.772,750,720,'akihabara|秋葉原|外神田'],
  ['footsteps-on-wood',35.002,135.778,960,1690,'gion|higashiyama|祇園|東山区'],
  ['footsteps-on-wood',35.015,135.676,1060,1020,'arashiyama|嵐山'],
  ['courtyard-pines',37.578,126.982,1310,1190,'bukchon|jongno|samcheong-dong|북촌|삼청동'],
  ['neon-fireflies',37.554,126.922,1100,990,'hongdae|seogyo-dong|홍대|서교동'],
  ['glass-orchard',1.282,103.86,1460,1310,'marina bay|bayfront|滨海湾'],
  ['gallery-monsoon',18.929,72.832,920,1300,'kala ghoda|fort|काला घोड़ा'],
  ['last-train-in-peach',35.6613,139.6668,850,850,'shimokitazawa|shimo-kitazawa|下北沢|北沢'],
  ['jacaranda-patio',19.3495,-99.162,1350,1250,'coyoacán|coyoacan|villa coyoacán|villa coyoacan'],
].map(([id,lat,lon,x,y,names]) => ({id,lat,lon,x,y,names:names.split('|'),scale:111195*Math.cos(lat*rad)}));
const districtNames = [
  [/^(mission|mission district|the mission)$/i, 'papel-de-sol',37.759,-122.415],
  [/^(soma|south of market)$/i, 'tomorrows-garden',37.781,-122.4],
  [/^(greenwich village|west village)$/i,'midnight-poetry',40.732,-74.002],
];

function score(point, district, current=null) {
  const name = district?.name?.trim().toLowerCase();
  let footprint;
  for (const d of districts) {
    const margin = current === d.id ? (current === 'signal-bloom' ? 150 : 90) : 0;
    const dx = Math.abs(point.lon-d.lon)*d.scale, dy = Math.abs(point.lat-d.lat)*111195;
    if (dx > d.x*1.6+margin || dy > d.y*1.6+margin) continue;
    const distance = (dx/(d.x+margin))**2 + (dy/(d.y+margin))**2;
    if (distance <= 2.56 && d.names.includes(name)) return d.id;
    if (distance <= 1 && (!footprint || current === d.id)) footprint = d.id;
  }
  if (footprint) return footprint;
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
    const name = district?.name?.trim().toLowerCase();
    let next = resolve === regionAt ? score(point,district,jump ? null : active) : resolve(point.lat,point.lon);
    const isTech = next === 'signal-bloom';
    // Hold a named district across tile gaps, allowing explicit district crossings.
    const explicit = districts.some(d => d.id === next || d.id === active);
    if (!jump && !explicit && active && committed) {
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
