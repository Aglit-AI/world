// Sample the player's current locality only. Map pins, labels for nearby shops
// and the travel banner are deliberately outside this path.
import {t} from '../i18n.js';

// Situational dialogue, not quotations. Student lore references
// https://www.reddit.com/r/berkeley/comments/uj7oec/
// https://www.reddit.com/r/berkeley/comments/1pkxxrw/
import {calLines} from './roomLines.js';
import {lines, zones} from './walkLines.js';

// Keep named interiors separate from nearby labels, especially library exits.
const campusStops = new Map([
  ['Mulford Hall','mulford-hall'], ['Memorial Glade','memorial-glade'],
  ['Greek Theatre Lawn','hearst-greek-theatre'], ['Zellerbach Hall Box Office','zellerbach-hall'],
  ['Hertz Hall','hertz-hall'], ['Sproul Hall','sproul-hall'], ['Savio Steps','sproul-hall'],
  ['Sather Gate','sather-gate'], ['Ludwig’s Fountain','ludwigs-fountain'], ["Ludwig's Fountain",'ludwigs-fountain'],
  ['Lower Sproul Plaza','lower-sproul-plaza'], ['MLK Student Union','martin-luther-king-jr-student-union'],
  ['Martin Luther King Jr. Student Union','martin-luther-king-jr-student-union'],
  ['Pimentel Hall','pimentel-hall'], ['Kiklo at Stanley Hall','stanley-hall'],
  ['Foothill Residence Halls','foothill-residence-halls'], ['Bowles Hall','bowles-hall'],
  ['1995 University Avenue','golden-bear-center-1995-university-ave'],
  ['Moffitt Library','moffitt-library'], ['Haas School of Business Courtyard','haas-school-of-business'],
  ['BAMPFA','berkeley-art-museum-and-pacific-film-archive'],
  ['Berkeley Art Museum and Pacific Film Archive','berkeley-art-museum-and-pacific-film-archive'],
  ['Soda Hall','soda-hall'], ['Doe North Steps','doeGlade'], ['Cory Hall','cory'],
  ['Hearst Memorial Mining Building','mining'], ['Etcheverry Hall','etcheverry'],
  ['Jacobs Hall','jacobs'], ['Hearst Memorial Gymnasium','gym'], ['Tang Center','tang'],
  ['Lower Hearst Parking Structure','lowerHearst'],
  ['Dwinelle Hall','dwinelle-hall'],
  ['Physics North & Physics South','physics-north-and-south'],
  ['Physics North','physics-north-and-south'], ['Physics South','physics-north-and-south'],
  ['Recreational Sports Facility','recreational-sports-facility'], ['RSF','recreational-sports-facility'],
  ['Unit 3','unit-3-resident-hall'], ['Caf\u00e9 3','unit-3-resident-hall'],
  ['2440 Bancroft Way','2440-bancroft-way'], ['Berkeley Career Engagement','2440-bancroft-way'],
  ['California Memorial Stadium','california-memorial-stadium'], ['Memorial Stadium','california-memorial-stadium'],
  ['Upper Sproul Plaza','sproul-plaza'], ['Sproul Plaza','sproul-plaza'],
  ['The Campanile (Sather Tower)','campanile-sather-tower'],
  ['Campanile','campanile-sather-tower'], ['Sather Tower','campanile-sather-tower']
]);
const rooms=new Map([
  ['Cal 1 Card Office','cal-1-card-office'], ['VLSB Atrium','valley-life-sciences-building'],
  ['Ethnic Studies Library','ethnic-studies-library']
]);
function localStory(real,area,lat,lon){
  if(!area||!Number.isFinite(lat+lon))return;
  const story=(key,place)=>({...area,story:key,place,id:'walk/'+key});
  // Stanford's city label can vary across atlas tiles. Use the modeled Hoover site.
  if(Math.hypot((lat-37.427617)*111100,(lon+122.166987)*88400)<=45)
    return story('stanford-hoover-north','Hoover Tower');
  const room=real.indoorMap?.room||'';
  const name=room||real.fieldPlace||'';
  const campus=area.city==='Berkeley'&&lat>=37.863&&lat<=37.879&&lon>=-122.274&&lon<=-122.249;
  if(campus){
    if(rooms.has(room))return story(rooms.get(room),room);
    if(!room){
      const site=real.planPosition?.site;
      if(site&&Math.hypot(site[0],site[1])<=18)return story('campanile-sather-tower','Campanile');
      if(site&&Math.hypot(site[0]+246.2,site[1]-149.3)<=20)return story('dwinelle-hall','Dwinelle Hall');
      if(site&&Math.hypot(site[0]-61.6,site[1]+59.5)<=20)return story('physics-north-and-south','Physics North & Physics South');
      if(campusStops.has(name))return story(campusStops.get(name),name);
    }
    if(/^(?:David P\. Gardner |Gardner )?Main Stacks(?: Library)?(?: [\u00b7-] [A-D])?$/i.test(room))
      return story('stacks','Main Stacks');
    if(/^North Reading Room$/i.test(room))return story('north',room);
    if(/^(?:Wheeler(?: Hall)? 150|150 Wheeler(?: Hall)?)$/i.test(room))return story('wheeler-hall',room);
    if(/Morrison Library/.test(name))return story('morrison',name);
    if(/Heyns/.test(room))return story('heyns',room);
    if(/Makerspace|Room 190/.test(room))return story('maker',room);
    if(/Doe (Memorial )?Library|Brown Gallery|Reference Hall/.test(name))return story('doe',name);
  }
  // The physical neighborhood also works for cities with no atlas translation.
  // Never greet a player at a landmark merely because it is across the street.
  if(room||/cemetery|memorial garden|chapel|hospital|shrine/i.test(name))return;
  for(const zone of zones){
    const {id,area:district,r,place}=zone;
    if(Math.abs(lat-zone.lat)*111100>r)continue;
    const metres=Math.hypot((lat-zone.lat)*111100,(lon-zone.lon)*111100*Math.cos(lat*Math.PI/180));
    if(metres>r)continue;
    if(id==='northside'&&name&& !/Hearst|Northside|Soda Hall/.test(name))continue;
    return story(id,name===place?place:district);
  }
}
export function arrivalChat(game, line) {
  const counts=new Map();
  function draw(key,options){
    const previous=counts.get(key);
    const n=options.length;
    let i=Math.floor(Math.random()*(previous==null||n===1?n:n-1));
    if(n>1&&previous!=null&&i>=previous)i++;
    counts.set(key,i);
    return t((calLines[key]?'chat.cal.':'chat.walk.')+key+'.'+i,options[i]);
  }
  function announce(place,body){
    const greeting=t('chat.welcome','Welcome to {place}!',{place});
    line(/^Welcome to |^¡Bienvenid/i.test(body)?body:[greeting,body].filter(Boolean).join(' '));
  }
  const seen = new Map();
  let guide, loading, candidate, active, next = 0, quietUntil = 0;
  // The game loop stops in hidden tabs. Drop pending work immediately too.
  document.addEventListener('visibilitychange', clear);
  function playing() {
    const real = game.sys.real;
    if (game.mode !== 'play' || game.sys.enteringWorld || game.menu ||
        game.uiHold || real?.capturePreview || document.hidden) return null;
    return game.sys.space || (real?.returnPoint ? real : null);
  }
  function sample(real) {
    const district = real.musicDistrict();
    const city = district?.city || real.city;
    if (!city) return;
    const point=real.surveyPoint(),area=guide.arrivalArea(city,district?.name,point);
    return localStory(real,area,point.lat,point.lon)||area;
  }
  function clear() {
    candidate?.request?.abort();
    candidate = null;
  }
  function remember(id, until) {
    seen.delete(id);
    seen.set(id, until);
    if (seen.size > 96) seen.delete(seen.keys().next().value);
  }
  async function welcome(real, visit) {
    const request = visit.request = new AbortController();
    const timer = setTimeout(() => request.abort(), 6000);
    try {
      const result = await guide.arrivalFact(visit.area, request.signal);
      if (request.signal.aborted || visit !== candidate || playing() !== real ||
          real.musicTravel !== visit.trip || sample(real)?.id !== visit.area.id) return;
      const now = performance.now();
      const {city, id} = visit.area;
      active = id;
      const key = result?.district ? id : city;
      if (seen.get(key) > now) return;
      const place = result?.district || city;
      if(result?.fact)announce(place,result.fact);
      remember(city, Infinity); // Missing tiles should never add a city greeting.
      if (key !== city) remember(id, now + 300000);
      quietUntil = now + 12000;
    } catch {
      // Optional guide data can be unavailable offline. Avoid a request loop.
      if (visit === candidate) next = performance.now() + 30000;
    } finally {
      clearTimeout(timer);
      if (visit === candidate) visit.request = null;
    }
  }
  return function update() {
    const real = playing();
    if (!real) { clear(); return; }
    const now = performance.now();
    if (now < next) return;
    next = now + 500;
    const space = real === game.sys.space;
    if (!space && !guide) {
      if (!loading && real.city) {
        loading = import('../berkeley/placeGuide.js').then(module => { guide = module; })
          .catch(() => { loading = null; next = performance.now() + 30000; });
      }
      return;
    }
    const area = space ? real.arrival?.() : sample(real);
    if (!area) { clear(); return; }
    const trip = real.musicTravel;
    if (candidate?.area.id !== area.id || candidate.trip !== trip || candidate.real !== real ||
        now - candidate.last > 2000) {
      clear();
      candidate = {area, trip, real, since:now};
    }
    candidate.last = now;
    if (candidate.request || now - candidate.since < (space ? 3000 : area.story||area.district ? 4000 : 10000)) return;
    if (active === area.id || seen.get(area.id) > now) {
      if (area.district || area.story) active = area.id;
      return;
    }
    if (now < quietUntil) return;
    if(area.story){
      // Plan-backed details only. Do not invent a fact for an unknown room.
      const details={
        morrison:t('chat.room.morrison','When someone says “meet me at Doe,” they might mean Morrison Library. It’s Room 101, right inside Doe.'),
        stacks:t('chat.room.stacks','Main Stacks spans levels A through D.'),
        heyns:t('chat.room.heyns','The painting here shows Washington at Monmouth.'),
        north:t('chat.room.north','The North Reading Room overlooks Memorial Glade.'),
        doe:t('chat.room.doe','The Brown Gallery connects the two sides of Doe.')
      };
      announce(area.place,[details[area.story],draw(area.story,calLines[area.story]||lines[area.story])].filter(Boolean).join(' '));
      active=area.id;
      remember(active,now+180000);
      remember(area.city,Infinity);
      quietUntil=now+30000;
      return;
    }
    if (space) {
      announce(area.place||t('chat.space','space'),area.greeting());
      active = area.id;
      remember(active, now + 300000);
      quietUntil = now + 12000;
    } else void welcome(real, candidate);
  };
}
