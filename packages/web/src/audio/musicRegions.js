import { musicPlaces, approvedRecording, placeSoundtracks } from './musicPlaces.js';
import { musicCities } from './musicCities.js';

// Approximate pilot footprints in game [latitude, longitude].
const regions = [
  ['slow-breakers', [[37.805,-122.48],[37.834,-122.481],[37.834,-122.475],[37.805,-122.474]]],
  ['papel-de-sol', [[37.769,-122.426],[37.769,-122.407],[37.764,-122.403],
    [37.749,-122.403],[37.747,-122.421],[37.751,-122.425]]],
  // Market Street to the waterfront, north of Mission Bay.
  ['wheatpaste-waltz', [[37.771,-122.42],[37.795,-122.394],[37.789,-122.387],
    [37.777,-122.387],[37.771,-122.398],[37.77,-122.411]]],
  ['margins-in-blue', [[40.739,-74.011],[40.734,-73.99],[40.725,-73.996],
    [40.726,-74.005],[40.729,-74.011]]],
  ['ink-on-water', [[30.272,120.111],[30.272,120.161],[30.243,120.164],
    [30.222,120.147],[30.226,120.117]]],
  // Central Tokyo including Shibuya, Shinjuku and Tokyo Station.
  ['last-train-in-peach', [[35.63,139.66],[35.76,139.66],[35.76,139.82],[35.63,139.82]], true],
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

// Keep opt-in footprint queries local even on the live audio tick. Limit
// footprints to site scale so a mistyped coordinate cannot fill the index.
const placeCells = new Map();
const cell = n => Math.floor(n * 100);
const cellKey = (y,x) => y * 40000 + x;
for (const place of placeSoundtracks) {
  const ring = place?.footprint;
  if (!place?.buildingId || !approvedRecording(place.trackId) ||
      !Array.isArray(ring) || ring.length < 3 ||
      !ring.every(p => Array.isArray(p) && valid(p[0],p[1]))) continue;
  const ys = ring.map(p => cell(p[0])), xs = ring.map(p => cell(p[1]));
  const south = Math.min(...ys), north = Math.max(...ys);
  const west = Math.min(...xs), east = Math.max(...xs);
  if (north-south > 2 || east-west > 2) continue;
  for (let y=south; y<=north; y++) for (let x=west; x<=east; x++) {
    const key = cellKey(y,x);
    if (!placeCells.has(key)) placeCells.set(key,[]);
    placeCells.get(key).push(place);
  }
}
export function placeSoundtrackAt(lat,lon) {
  const sites = placeCells.get(cellKey(cell(lat),cell(lon)));
  if (sites) for (const site of sites) if (inside(lat,lon,site.footprint)) return site;
  return null;
}

// Haversine term, also correct for a crossing of the date line.
function separation(lat, lon, other) {
  return Math.sin((lat - other.lat) * rad / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(other.lat * rad) * Math.sin((lon - other.lon) * rad / 2) ** 2;
}
const threshold = metres => Math.sin(metres / (2 * earth)) ** 2;
// Exclusions belong to sites, never to a recording shared by other places.
const pinOnly = new Set([
  'Huzhou · Qiusong Hall',
  "North Gate Hall, Berkeley",
  "Pier 14, San Francisco",
  "SFMOMA, San Francisco",
  "Cory Hall, Berkeley",
  "Doe Library, Berkeley",
  "Telegraph Avenue, Berkeley",
  "La Vals, Berkeley",
  "Hoover Tower, Stanford",
  "North Beach, SF",
  "Chinatown, SF",
  "Castro, SF",
  "Ocean Beach, SF",
  "Ferry Building, SF",
  "Oakland Lake Merritt",
  "Frenchmen Street, New Orleans",
  "Harlem Apollo, NYC",
  "Lower East Side, NYC",
  "Montmartre, Paris",
  "Paris Opera Garnier",
  "Lisbon Alfama",
  "UC Berkeley · Evans Hall main stairs",
  "UC Berkeley · Evans Hall west entrance",
  "UC Berkeley · Stanley Hall",
  "UC Berkeley · Valley Life Sciences entrance",
  "UC Berkeley · Wellman Hall",
  "UC Berkeley · Unit 2",
  "Apple · Stanford Shopping Center",
  "Cambridge · MIT",
  "Soda Hall, Berkeley",
  "OpenAI, Mission Bay",
  "Anthropic, SoMa",
  "24th Street, Mission, San Francisco",
  "Balmy Alley, Mission, San Francisco",
  "Clarion Alley, Mission, San Francisco",
  "Mission Dolores Park, San Francisco",
  "West Lake, Hangzhou",
  "Shimokitazawa, Tokyo",
]);
const anchors = musicPlaces.filter(p => !pinOnly.has(p.place));
// Main campus follows Oxford, Hearst, Gayley / Stadium Rim and Bancroft.
// Keep the Sproul steps north of the Telegraph entrance on the campus side.
const campus = [
  [37.86936,-122.26602], [37.87358,-122.26663],
  [37.87496,-122.25965], [37.87562,-122.25588],
  [37.8751,-122.25505], [37.87323,-122.25333],
  [37.8723,-122.25204], [37.87021,-122.25275],
  [37.86952,-122.25344], [37.86872,-122.25942],
  [37.86824,-122.26312], [37.86812,-122.26578],
];
const soda = {lat:37.875674,lon:-122.258724};
const cory = {lat:37.87503,lon:-122.25767};
const campusTracks = {
  'UC Berkeley':'where-the-ferns-open',
  'Soda & Cory Halls':'signal-bloom',
  'Telegraph Avenue':'record-bin-saturday',
};

// The displayed major area and the recording share one boundary, independent
// of loaded district labels, building entrances and the previous recording.
export function berkeleyMusicArea(point) {
  const {lat,lon} = point;
  if (lat < 37.861 || lat > 37.877 || lon < -122.267 || lon > -122.251) return null;
  // Overlap slightly across the crossing between the halls, with no label expansion.
  if (near(point,soda,64) || near(point,cory,64)) return 'Soda & Cory Halls';
  if (inside(lat,lon,campus)) return 'UC Berkeley';
  const east = (lon+122.2588)*87775, north = (lat-37.8661)*111195;
  if ((east/435)**2 + (north/520)**2 <= 1) return 'Telegraph Avenue';
  return null;
}
const near = (point, centre, metres) => separation(point.lat,point.lon,centre) <= threshold(metres);

// Approximate district footprints. Each alias is valid only around its own
// centre. East/west and north/south half-widths in metres allow long corridors.
const districts = [
  ['lake-of-letters',21.0343,105.8514,510,530,'old quarter|phố cổ'],
  ['ferry-at-dusk',13.7464,100.4906,320,360,'tha tien|ท่าเตียน'],
  ['brass-in-the-shade',6.4489,3.3965,260,260,'freedom park|lagos island'],
  ['red-earth-radio',-1.2864,36.822,480,510,'city centre|city square'],
  ['balconies-at-five',30.048,31.241,590,560,'downtown cairo|وسط البلد'],
  ['arches-of-light',28.6562,77.2301,620,330,'chandni chowk|चांदनी चौक'],
  ['the-last-table',-34.6208,-58.3715,450,590,'san telmo'],
  ['late-checkers',5.556,-0.182,450,580,'osu'],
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
  ['ink-on-water',30.860861,120.103269,68,65,'qiusong hall|虬松堂'],
  ['ink-on-water',30.25,120.14,2150,2750,'west lake|xihu|西湖|西湖风景名胜区'],
  ['ink-on-water',31.3207,120.632,1600,1660,'pingjiang|pingjiang road|平江街道|平江历史街区'],
  ['ink-on-water',31.316,120.596,1320,1030,'liuyuan|留园街道|shantang'],
  ['ink-on-water',39.918,116.395,2160,2350,'dongcheng|东城区|故宫|景山街道'],
  ['ink-on-water',39.939,116.385,1430,1330,'shichahai|什刹海街道'],
  ['kite-thread',22.2851,114.149,1040,660,'sheung wan|上環|上环'],
  ['kite-thread',22.319,114.188,1290,1040,'kowloon city|九龍城'],
  ['ink-on-water',25.059,121.51,780,1000,'dadaocheng|大稻埕|datong'],
  ['ink-on-water',25.037,121.5,950,890,'wanhua|bangka|艋舺|萬華區'],
  ['last-train-in-peach',35.705,139.65,850,950,'koenji|kōenji|高円寺|高円寺南'],
  ['last-train-in-peach',35.66,139.699,1000,960,'shibuya|渋谷|宇田川町'],
  ['last-train-in-peach',35.699,139.772,750,720,'akihabara|秋葉原|外神田'],
  ['footsteps-on-wood',35.002,135.778,960,1690,'gion|higashiyama|祇園|東山区'],
  ['shadow-of-bamboo',35.015,135.676,1060,1020,'arashiyama|嵐山'],
  ['courtyard-pines',37.5795,126.977,475,630,'gyeongbokgung|경복궁'],
  ['paper-and-rain',37.5826,126.983,550,670,'bukchon|samcheong-dong|북촌|삼청동'],
  ['courtyard-pines',37.58,126.966,590,600,'seochon|서촌'],
  ['paper-and-rain',37.5741,126.9895,310,310,'ikseondong|ikseon-dong|익선동'],
  ['river-in-glass',37.49795,127.02762,650,850,'gangnam station|강남역|역삼동'],
  ['breakwater-radio',35.1532,129.1187,850,570,'gwangalli|광안리'],
  ['canal-lights',34.6687,135.5013,660,300,'dōtonbori|dotonbori|道頓堀'],
  ['coral-stairs',26.2162,127.687,850,570,'kokusai street|国際通り'],
  ['lantern-workshop',35.714,139.796,610,640,'asakusa|浅草'],
  ['neon-fireflies',35.695,139.703,470,460,'kabukichō|kabukicho|歌舞伎町'],
  ['after-the-encore',37.554,126.922,1100,990,'hongdae|seogyo-dong|홍대|서교동'],
  ['tomorrows-garden',1.282,103.86,1460,1310,'marina bay|bayfront|滨海湾'],
  ['gallery-monsoon',18.929,72.832,920,1300,'kala ghoda|fort|काला घोड़ा'],
  ['last-train-in-peach',35.6613,139.6668,850,850,'shimokitazawa|shimo-kitazawa|下北沢|北沢'],
  ['jacaranda-patio',19.3495,-99.162,1350,1250,'coyoacán|coyoacan|villa coyoacán|villa coyoacan'],
].map(([id,lat,lon,x,y,names]) => ({id,lat,lon,x,y,names:names.split('|'),scale:111195*Math.cos(lat*rad)}));
const districtNames = [
  [/^(mission|mission district|the mission)$/i, 'papel-de-sol',37.759,-122.415],
  [/^(soma|south of market)$/i, 'wheatpaste-waltz',37.781,-122.4],
  [/^(greenwich village|west village)$/i,'margins-in-blue',40.732,-74.002],
];

// Only the streamed district channel supplies labels. Exact normalized matches
// prevent a business, street or station containing a district name from scoring.
const normalize = value => typeof value === 'string'
  ? value.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase() : '';
const labels = new Map();
function registerLabels(track, names) {
  for (const name of names) labels.set(normalize(name),track);
}
registerLabels('kite-thread',['Chinatown','China Town','唐人街','中華街','中华街','華埠','华埠','Barrio Chino','Quartier chinois','Bairro Chinês']);
registerLabels('wheatpaste-waltz',['Arts District','The Arts District','Art District','Arts Quarter','Distrito de las Artes','Distrito del Arte','Quartier des Arts','藝術區','艺术区']);
registerLabels('signal-bloom',['Technology Park','Tech Park','Science and Technology Park','Science Park','Technology District','Parque Tecnológico','Parc technologique','科技园','科技園','科技園區','科技园区']);

// Build this small index on the first unmatched district, after specific anchors.
let character;
function districtTheme(name) {
  if (!name) return null;
  if (!character) {
    character = new Map();
    const add = (id, names) => {
      for (const label of names.split('|')) character.set(normalize(label),id);
    };
    add('record-bin-saturday','University District|University Quarter|University City|Distrito Universitario|Ciudad Universitaria|Bairro Universitário|Quartier universitaire|Universitätsviertel|Città Studi|大学城|大學城|大学街|대학가|حي الجامعة|विश्वविद्यालय क्षेत्र');
    add('chalk-on-the-steps','Old Town|Historic Centre|Historic Center|Altstadt|Stare Miasto|Centro Histórico|Centro Historico|Casco Antiguo|Vieille Ville|Centro Storico|Gamla stan|Oude Stad|المدينة القديمة|Старый город|旧城区|老城区|旧市街|구시가지|Phố cổ');
    add('lake-in-amber','Waterfront|Riverfront|Lakeside|Riverside District|Bord de mer|Ribera|Beira-Mar|Lungomare|Uferpromenade|滨水区|濱水區|ริมแม่น้ำ|الواجهة البحرية');
    add('slow-breakers','Harbor|Harbour|Old Port|Port District|Vieux-Port|Vieux Port|Puerto Viejo|Porto Antico|Hafenviertel|Hafengebiet|港湾区|港區碼頭|항구|الميناء');
    add('paint-still-wet','Market District|Market Quarter|Central Market|Old Market|Mercado Central|Marché Central|Mercato Centrale|Marktviertel|Bazar|Bazaar|السوق القديم|السوق المركزي|中央市場|中心市场|ตลาดเก่า|बाज़ार');
    add('wheatpaste-waltz','Kunstviertel|Quartiere delle Arti|Bairro das Artes|Barrio de las Artes|Quartier des artistes|예술지구|芸術地区|حي الفنون');
    add('signal-bloom','Technologiepark|Parque Tecnológico e Científico|Parco Tecnologico|Technopôle|テクノパーク|테크노파크|مدينة التكنولوجيا');
  }
  return character.get(name);
}

// A city owns one selection. Coordinates of individual streets and shops never
// enter the hash. Reuse the result for the lifetime of the active map label.
const themes = new WeakMap();
function settlementTheme(place, lat) {
  if (!place?.name) return null;
  if (themes.has(place)) return themes.get(place);
  const name = normalize(place.name);
  if (!name) return null;
  const key = [name,normalize(place.state),normalize(place.country)].join('|');
  let hash = 2166136261;
  for (let i=0; i<key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i),16777619);
  // Broad latitude bands suggest a mood, never a genre for a nation.
  const pool = Math.abs(lat)<25
    ? ['jacaranda-patio','papel-de-sol','paint-still-wet','courtyard-brass','blanket-hill','record-bin-saturday']
    : Math.abs(lat)>=55
    ? ['lake-in-amber','margins-in-blue','the-rehearsal-room','chalk-on-the-steps','brownstone-hour','ink-on-water']
    : ['brownstone-hour','margins-in-blue','record-bin-saturday','blanket-hill','paint-still-wet','chalk-on-the-steps','the-rehearsal-room','velvet-crosswalk'];
  // Mix high bits too, especially for pools whose size is a power of two.
  const id = pool[((hash ^ (hash >>> 16)) >>> 0) % pool.length];
  themes.set(place,id);
  return id;
}

// City aliases are indexed once. Coordinates disambiguate namesakes even if
// the locality cache is stale. Only reviewed, installed stems belong here.
const scoped = new Map();
function scope(cities, names, lat, lon, radiusM, trackId) {
  for (const city of cities) for (const name of names) {
    const key = normalize(city)+'\0'+normalize(name);
    if (!scoped.has(key)) scoped.set(key,[]);
    scoped.get(key).push({lat,lon,radiusM,trackId});
  }
}
// Reviewed district names. These approximate bounds guard against stale city labels.
scope(['Dubai','دبي'],['Dubai Design District','حي دبي للتصميم','d3'],25.186,55.299,1100,'wheatpaste-waltz');
scope(['Recife'],['Porto Digital'],-8.063,-34.873,950,'signal-bloom');
scope(['London'],['Chinatown London'],51.512,-.131,650,'kite-thread');
scope(['The Hague','Den Haag'],['Chinatown Den Haag'],52.075,4.315,650,'kite-thread');
scope(['Munich','München'],['Kunstareal','Kunstareal München'],48.148,11.57,850,'wheatpaste-waltz');
scope(['Yokohama','横浜市','横浜'],['横浜中華街','Yokohama Chūkagai','Yokohama Chinatown'],35.443,139.646,800,'kite-thread');
scope(['Kobe','Kōbe','神戸市','神戸'],['南京町','Nankinmachi','Kobe Chinatown'],34.689,135.188,650,'kite-thread');
scope(['Beijing','北京市','北京'],['798艺术区','798藝術區','798 Art District','Dashanzi Art District'],39.984,116.495,1300,'wheatpaste-waltz');

const cityAliases = new Map(Object.entries({
  '東京':'tokyo','東京都':'tokyo','京都市':'kyoto','大阪市':'osaka','서울':'seoul',
  '北京市':'beijing','上海市':'shanghai','杭州市':'hangzhou','深圳市':'shenzhen',
  '香港':'hong kong','臺北市':'taipei','台北市':'taipei','دبي':'dubai',
  'münchen':'munich','roma':'rome','milano':'milan','wien':'vienna','praha':'prague',
  'lisboa':'lisbon','montréal':'montreal','ciudad de méxico':'mexico city',
  'new york city':'new york','kraków':'krakow','zürich':'zurich','warszawa':'warsaw',
  'nyc':'new york','sf':'san francisco','san josé':'san jose','bangalore':'bengaluru',
  'bogota':'bogotá','medellin':'medellín','sao paulo':'são paulo','new delhi':'delhi',
  '北京':'beijing','上海':'shanghai','杭州':'hangzhou','深圳':'shenzhen','大阪':'osaka',
  '京都':'kyoto','부산':'busan','부산광역시':'busan','서울특별시':'seoul','台北':'taipei','臺北':'taipei','saigon':'ho chi minh city',
}));
function cityKey(value) {
  const key = normalize(value).split(',',1)[0];
  return cityAliases.get(key) || key;
}
function withinCity(point, ref, metres) {
  return ref && near(point,{lat:ref[1],lon:ref[2]},metres);
}
// A locality can lag behind a jump. Without a trustworthy name use only
// the nearest central area, never the much wider district shard guard.
function cityAt(point, city) {
  if (withinCity(point,musicCities.get(city),city === 'berkeley' || city === 'cambridge' ? 4000 : 9000)) return city;
  let closest, limit = threshold(4500);
  for (const [key,[,lat,lon]] of musicCities) {
    if (Math.abs(point.lat-lat) > .041) continue;
    const d = separation(point.lat,point.lon,{lat,lon});
    if (d < limit) { closest = key; limit = d; }
  }
  return closest;
}
function trusted(point, district) {
  if (district?.kind !== 'district' || !district.name) return null;
  if (valid(district.lat,district.lon) && !near(point,district,1500)) return null;
  const ref = musicCities.get(cityKey(district.city));
  if (ref && !withinCity(point,ref,45000)) return null;
  return district;
}
const cityCache = new Map();
let loading;
const waiting = Symbol('city pending');

// Only the player tracker may request a shard. A completion never changes
// audio directly. The next tick validates the current city, name and point.
function cityRows(id) {
  const cached = cityCache.get(id);
  if (cached && (!cached.retry || performance.now() < cached.retry)) return cached.rows;
  if (loading?.id === id) return waiting;
  loading?.controller.abort();
  const controller = new AbortController();
  loading = {id,controller};
  const timeout = setTimeout(()=>controller.abort(),5000);
  const url = new URL('../../assets/music/districts/'+id+'.json',import.meta.url);
  fetch(url,{signal:controller.signal})
    .then(r=>r.ok ? r.json() : null)
    .catch(()=>null)
    .then(rows=>{
      clearTimeout(timeout);
      if (loading?.controller !== controller) return;
      loading = null;
      if (cityCache.size >= 4) cityCache.delete(cityCache.keys().next().value);
      cityCache.set(id,{rows,retry:rows ? 0 : performance.now()+20000});
    });
  return waiting;
}

function fallback(point, district, live, city) {
  if (district?.kind !== 'district') return null;
  const name = normalize(district.name);
  if (!name) return null;
  const matches = scoped.get(normalize(district.city || city)+'\0'+name);
  const local = matches?.find(d=>near(point,d,d.radiusM));
  if (local) return local.trackId;
  const ref = musicCities.get(city);
  if (ref && near(point,{lat:ref[1],lon:ref[2]},45000)) {
    const rows = live ? cityRows(ref[0]) : cityCache.get(ref[0])?.rows;
    if (rows === waiting) return waiting;
    const row = rows?.[name];
    if (Array.isArray(row) && approvedRecording(row[3]) && near(point,{lat:row[0],lon:row[1]},row[2])) return row[3];
  }
  return labels.get(name) || null;
}

function score(point, district, current=null, live=false, city, source) {
  const area = berkeleyMusicArea(point);
  if (area) {
    if (source) source.explicit = true;
    return campusTracks[area];
  }
  if (district?.kind && district.kind !== 'district') district = null;
  const name = normalize(district?.name);
  let footprint;
  for (const d of districts) {
    const margin = current === d.id ? (current === 'signal-bloom' ? 150 : 90) : 0;
    const dx = Math.abs(point.lon-d.lon)*d.scale, dy = Math.abs(point.lat-d.lat)*111195;
    if (dx > d.x*1.6+margin || dy > d.y*1.6+margin) continue;
    const distance = (dx/(d.x+margin))**2 + (dy/(d.y+margin))**2;
    if (distance <= 2.56 && d.names.includes(name)) {
      if (source) source.explicit = true;
      return d.id;
    }
    if (distance <= 1 && (!footprint || current === d.id)) footprint = d.id;
  }
  if (footprint) {
    if (source) source.explicit = true;
    return footprint;
  }
  const named = districtNames.find(([pattern,,lat,lon]) =>
    pattern.test(district?.name) && near(point,{lat,lon},2400));
  if (named) return named[1];
  // A streamed place label has a fixed map coordinate. Classify that once
  // instead of following the closest building as the player walks.
  const centre = valid(district?.lat,district?.lon) ? district : point;
  const [pilot, , preferAnchor] = regions.find(([,polygon]) => inside(centre.lat,centre.lon,polygon)) || [];
  // Keep signature polygons. A broad Tokyo pilot or a nearby search pin
  // must not hide a named district. Only live arrivals may load a shard.
  if (pilot && !preferAnchor) return pilot;
  const local = fallback(point,district,live,city);
  if (local) return local;
  let best, limit = threshold(850);
  for (const p of anchors) {
    if (Math.abs(p.lat-centre.lat) > .01) continue;
    const d = separation(centre.lat,centre.lon,p);
    if (d < limit) { best = p.trackId; limit = d; }
  }
  return best || pilot || districtTheme(name) || null;
}

export function regionAt(lat,lon,district,locality) {
  if (!valid(lat,lon)) return null;
  const site = placeSoundtrackAt(lat,lon);
  if (site) return site.trackId;
  const point = {lat,lon};
  district = trusted(point,district);
  const city = cityKey(locality || district?.city);
  return score(point,district,null,false,city) || musicCities.get(cityAt(point,city))?.[3] || null;
}

export function regionTracker(resolve = regionAt) {
  const source = {explicit:false};
  let awaitingTravel = false, cityOnly = false, inFootprint = false;
  let last, travel, active = null, pending, since, committed, label, lastNamed, campusTech=false;
  function track(point, now, district, trip, locality, destination, settlement) {
    track.loadingCity = false;
    if (!valid(point?.lat,point?.lon)) {
      pending = undefined;
      return active;
    }
    const jump = last && (trip !== travel || !near(point,last,500));
    last = {lat:point.lat,lon:point.lon};
    travel = trip;
    district = trusted(point,district) || (destination && near(point,destination,750) ? trusted(point,destination) : null);
    const name = normalize(district?.name);
    const city = cityKey(district?.city || locality);
    const localCity = withinCity(point,musicCities.get(city),45000) ? city : cityAt(point,city);
    source.explicit = false;
    let next = resolve === regionAt ? score(point,district,jump || awaitingTravel || cityOnly ? null : active,true,localCity,source) : resolve(point.lat,point.lon);
    let useCity = !next && resolve === regionAt;
    if (useCity) next = musicCities.get(cityAt(point,localCity))?.[3] || settlementTheme(settlement,point.lat);
    if (next === waiting) {
      track.loadingCity = true;
      awaitingTravel ||= !!jump;
      pending = undefined;
      return active;
    }
    const immediate = jump || awaitingTravel;
    awaitingTravel = false;
    const isTech = next === 'signal-bloom';
    // Hold a named district across tile gaps, allowing explicit district crossings.
    const explicit = source.explicit || inFootprint;
    if (!immediate && !explicit && !cityOnly && active && committed && useCity) {
      if ((label && name === label && near(point,committed,3000)) ||
          (!name && near(point,lastNamed || committed,900))) {
        next = active;
        useCity = false;
        if (name) lastNamed = last;
      }
    }
    const candidate = (next || '-') + ':' + (useCity ? 'city' : name);
    if (pending !== candidate) { pending = candidate; since = now; }
    if (immediate || !committed || now-since >= (next ? 4 : 10)) {
      if (!committed || immediate || next !== active || isTech !== campusTech || name && name !== label) {
        committed = last;
        label = name;
        lastNamed = name ? last : null;
      }
      inFootprint = source.explicit;
      cityOnly = useCity;
      active = next;
      campusTech = isTech;
    }
    return active;
  }
  return track;
}
