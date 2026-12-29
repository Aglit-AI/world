import {t} from '../i18n.js';
import {davisRoutes} from './davisRoutes.js';
import {artRoutes} from './outdoorArt.js';
import {listeningAreas} from '../musicPlaces.js';
import {regionAt} from '../musicRegions.js';
// Global discovery of built landmarks should work even without a geocoder.
// These are pedestrian viewpoints. Keep the actual coordinates out of labels.
const routes=[
  ['Googleplex · Gradient Canopy','Google Visitor Experience',37.421690,-122.081055,37.4217445,-122.0807166,'google mountain view charleston east googleplex visitor experience'],
  ['Anthropic · San Francisco','500 Howard Street',37.788327914,-122.396444754,37.78840763,-122.3965062,'anthropic claude foundry square iv soma san francisco',-.18],
  ['OpenAI · San Francisco','1515 Third Street',37.769031916,-122.389101241,37.76903406,-122.38906443,'openai open ai mission bay san francisco 1515 third 3rd street pierpoint lane',-.14],
  ['Newman Hall – Holy Spirit Parish','2700 Dwight Way',37.865654,-122.253390,37.865509,-122.253377,'newman hall holy spirit parish 2700 dwight way college avenue berkeley chapel'],
  ['Thrive City · Gatehouse','Misalignment Museum',37.767939,-122.389227,37.7679237,-122.3889185,'gatehouse misalignment museum chase center thrive city third 3rd street san francisco mission bay west plaza',-.16],
  ['Orbital · FUTUREFORMS','Pierpoint Lane · Mission Bay',37.7698751,-122.3880225,37.7698200,-122.3878670,'orbital sculpture futureforms openai pierpoint lane bridgeview way san francisco mission bay',-.22],
  ['Zea & Elliot · Berkeley','Bagel Street Cafe · Telegraph Ave',37.86733817,-122.25883819,37.86730492,-122.25882772,'bagel street cafe telegraph asian ghetto durant food court southside'],
  // Public footway © OpenStreetMap contributors, way 1104816817. Aim at
  // Menlo Park Address Points 15975 and 32406 across and along Sand Hill.
  ['Andreessen Horowitz · Menlo Park','2865 Sand Hill Road',37.4205887,-122.2142685,37.4197419,-122.2142654,'a16z andreessen horowitz 2865 sand hill road rd menlo park ca california venture capital'],
  ['Sequoia Capital · Menlo Park','2800 Sand Hill Road',37.42060378,-122.21223432,37.4215450,-122.2122177,'sequoia capital 2800 sand hill road rd menlo park ca california venture capital'],
  ['Stanford University · Main Quad','Memorial Church',37.42749,-122.17025,37.427163,-122.17036,'stanford main quadrangle memorial church'],
  ['Stanford · Hoover Tower','Hoover Tower',37.428395,-122.166726,37.427617,-122.166987,'stanford university hoover institution carillon observation deck',-.448],
  ['Stanford Shopping Center · Garden Walk','Stanford Shopping Center',37.4416615,-122.1722715,37.4420747,-122.1723394,'stanford shopping mall palo alto garden walk outdoor plaza fountain',-.085],
  ['Apple · Stanford Shopping Center','Apple Stanford Shopping Center',37.441779,-122.172285,37.4417757,-122.1723917,'apple store palo alto stanford shopping mall showroom',-.115],
  // Opposite sidewalks and parcel targets from NYC Open Data (52n9-sdep, 64uk-42ks).
  ['Andreessen Horowitz · New York City','200 Lafayette Street',40.7212377,-73.9979117,40.7214164,-73.9982756,'a16z andreessen horowitz nyc manhattan ny 200 lafayette street venture capital vc',-.28],
  ['Union Square Ventures · New York City','817 Broadway',40.7333954,-73.9913771,40.7331966,-73.9915242,'usv nyc manhattan ny 817 broadway venture capital vc',-.32],
  ['UCLA · Royce Hall','Royce Hall',34.072160,-118.442180,34.072483,-118.442182,'university of california los angeles dickson court'],
  ['Caltech · Beckman Auditorium','Beckman Mall',34.138857,-118.125542,34.139190,-118.125539,'california institute of technology pasadena wedding cake'],
  ['Caltech · Beckman Laboratories of Behavioral Biology','Beckman Mall',34.138547,-118.125692,34.138547,-118.125893,'pasadena beckman laboratories'],
  ['Caltech · Baxter Hall','Beckman Mall',34.138547,-118.125408,34.138547,-118.125170,'pasadena ramo auditorium humanities social sciences'],
  ['Caltech · Parsons-Gates Hall','Parsons-Gates Hall',34.137690,-118.125746,34.137365,-118.125903,'pasadena parsons gates administration'],
  ['Caltech · Dabney Hall','Dabney Hall',34.137668,-118.125404,34.137327,-118.125328,'pasadena humanities'],
  ['Caltech · Caltech Hall','Caltech Hall',34.136793,-118.125408,34.136874,-118.126080,'pasadena millikan library'],
  ['USC · Bovard','Bovard',34.020735,-118.285000,34.020895,-118.285361,'university of southern california hahn plaza auditorium administration building trousdale parkway university park campus los angeles bov'],
  ['USC · Leavey Library','Leavey Library',34.0216480,-118.2830307,34.0217082,-118.2829915,'university of southern california thomas dorothy leavey library lvl mccarthy quad university park campus los angeles circulation weingart'],
  ['USC · Doheny Memorial Library','Doheny Memorial Library',34.020351,-118.284139,34.020277,-118.283969,'university of southern california dml edward l doheny junior memorial library alumni park university park campus los angeles',-.16],
  ...davisRoutes,
  ['UC Davis · Water Tower','UC Davis Water Tower',38.534844,-121.751103,38.5350885,-121.750919,'university of california davis arboretum'],
  ['Tibo · Mission Bay','Third Street guide · 1515 Third',37.769031916,-122.389101241,37.7690493,-122.3890825,'tibo guide openai third street mission bay san francisco',.03],
  // OSM sidewalks 1213426360 and 1170889183 facing DataSF parcels 3788013 and 3775102.
  ['a16z · San Francisco','180 Townsend Street',37.77912035,-122.39227093,37.77936919,-122.39260615,'andreessen horowitz a16z sf soma san francisco 180 townsend street venture capital vc office',-.18],
  ['Accel · San Francisco','35 South Park Street',37.78170053,-122.39348250,37.78156306,-122.39331619,'accel partners sf soma san francisco 35 south park street venture capital vc office',-.24],
  ['Palace of Fine Arts · Rotunda','Palace of Fine Arts',37.80308046,-122.4471239,37.80292775,-122.44842,'san francisco marina palace of fine arts dome rotunda',-.246],
  ['Tokyo · Shibuya Crossing','Shibuya Crossing',35.65925,139.70060,35.65953,139.70050,'japan scramble intersection crosswalks 渋谷 スクランブル交差点',.30],
  ['Seoul · Geunjeongjeon','Geunjeongjeon',37.578015,126.97699,37.5785445,126.9769904,'south korea gyeongbokgung palace throne hall 근정전',-.165],
  // Taihe east stair axis in plinth metres: (11,87.7) facing (11,22).
  ['Beijing · Hall of Supreme Harmony','Hall of Supreme Harmony',39.9151106631,116.3909698654,39.9157006539,116.3909495069,'china forbidden city taihedian 太和殿',-.205],
  ['UC Berkeley · Valley Life Sciences','Valley Life Sciences Building',37.8720855,-122.2623699,37.8717924,-122.2622575,'ucb vlsb museum biology main lobby',-.144],
  ['UC Berkeley · Wellman Hall','Wellman Hall',37.8726745,-122.262615,37.872969,-122.2627212,'ucb wellman hall',-.183],
  ['UC Berkeley · Clark Kerr','Clark Kerr Campus',37.86364563,-122.24968167,37.863666,-122.24935,'clark kerr ckc residence halls court',-.085],
  ['UC Berkeley · Foothill','Foothill Student Housing',37.87531,-122.25535,37.8754,-122.25502,'dorms hillside foothill la loma',-.095],
  ['UC Berkeley · Unit 2','Unit 2',37.866070,-122.25484,37.86639,-122.25467,'dorms unit two towle wada cunningham davidson ehrman griffiths',-.203],
  ['UC Berkeley · Unit 3','Unit 3',37.86722,-122.25984,37.867182,-122.260358,'dorms unit three cafe 3 norton spens black priestley ida sproul',-.084],
  ['UC Berkeley · Cory Hall west stairs','Cory Hall',37.87484562,-122.25801977,37.87520673,-122.25813471,'cory hall west staircase steps entrance engineering',-.055],
  ['UC Berkeley · Evans Hall','Evans Hall',37.87296,-122.257706,37.873382,-122.257775,'evans hall main staircase mathematics',-.055],
  ['UC Berkeley · Evans Hall west','Evans Hall',37.87363,-122.25820,37.87358,-122.25807,'evans hall lower west entrance steps',.065],
  ['UC Berkeley · North Gate Hall','North Gate Hall',37.87478723,-122.25954127,37.87494533,-122.25970514,'journalism north gate courtyard euclid',-.08],
  // https://www.lib.berkeley.edu/visit/transportation-studies
  ['Harmer E. Davis Transportation Library · 412 McLaughlin Hall','McLaughlin Hall',37.87392847,-122.25856032,37.87387457,-122.25878792,'uc berkeley its institute of transportation studies library',-.16],
  ['UC Berkeley · La Val’s Pizza and La Burrita','Euclid Avenue',37.875594,-122.260258,37.875591,-122.260558,'pizza lavals la vals northside restaurant alley courtyard euclid',.04],
  ['UC Berkeley · Mike at La Val’s Pizza','La Val’s Pizza',37.875554,-122.26055,37.87552,-122.26054,'mike pizza lavals la vals northside euclid',.055],
  ['UC Berkeley · Stanley Hall','Stanley Hall',37.87375,-122.25679,37.87382,-122.25647,'stanley hall qb3 biosciences kiklo',-.164],
  ['UC Berkeley · Bancroft Gallery','Bancroft Gallery',37.87235,-122.258436,37.87231,-122.258644,'bancroft library exhibit doe annex',-.086],
  // In-game viewpoints inside mapped platform outlines, facing the near rail.
  // © OpenStreetMap contributors, ways 73604660 / 1340959817 and 133164453 / 367132249.
  ['Palo Alto · Caltrain Station','Palo Alto Caltrain',37.4434522,-122.1646100,37.4434275,-122.1646347,'cal train commuter rail platform boarding transit university avenue',-.12],
  ['Mountain View · Caltrain Station','Mountain View Caltrain',37.3945000,-122.0759560,37.3944666,-122.0759771,'cal train commuter rail platform boarding transit castro street',-.12],
  ['UC Berkeley · Memorial Pool','Memorial Pool',37.8730643,-122.2601490,37.8730675,-122.2602164,'university of california berkeley reflecting pond northwest glade',.29],
  ['UC Berkeley · Memorial Glade','Memorial Glade',37.873015,-122.259835,37.872060,-122.257832,'university of california berkeley doe library campanile'],
  ['Wellesley College · Academic Quad','Galen Stone Tower',42.293187,-71.3057867,42.2929641,-71.3053004,'wellesley massachusetts green hall galen stone tower welessely',-.43],
  ['Wellesley College · Founders Hall','Founders Hall',42.2930074,-71.3056289,42.2926483,-71.3055682,'founders academic quad',-.15],
  ['Wellesley College · Pendleton Hall','Pendleton Hall',42.2935552,-71.3059445,42.2939503,-71.3057138,'pendleton east west',-.13],
  ['Wellesley College · Jewett Arts Center','Jewett Arts Center',42.2933307,-71.3062601,42.2934253,-71.306811,'jewett art music',-.14],
  ['Wellesley College · Davis Museum','Davis Museum',42.2935555,-71.3071536,42.2935872,-71.3072929,'davis museum art plaza lobby maple stair second floor landing',-.12],
  ['Wellesley College · Wang Campus Center','Wang Campus Center',42.2941078,-71.3088709,42.2942824,-71.3088233,'lulu chow wang campus center terrace lawn punchs alley punch s alley bistro',-.13],
  ['Wellesley College · Clapp Library','Clapp Library',42.291849,-71.3057745,42.291467,-71.3064134,'margaret clapp library lake waban',-.15],
  ['Wellesley College · Houghton Chapel','Houghton Chapel',42.2917772,-71.3048398,42.2914908,-71.3045815,'houghton chapel multifaith center',-.16],
  ['Wellesley College · Billings Hall','Billings Hall',42.291427,-71.30494,42.2909928,-71.305389,'billings hall',-.14],
  ['Wellesley College · Wang North Bridge','Wang North Bridge',42.2948609,-71.3092085,42.2947754,-71.3091563,'wang campus center main entrance second floor level 2 lulu chow north bridge foyer',-.08],
  ['SFO · San Francisco International Airport','KSFO',37.6154,-122.3915,37.622,-122.38,'ksfo san francisco aeropuerto'],
  ['OAK · Oakland San Francisco Bay Airport','KOAK',37.7125,-122.212,37.71,-122.226,'koak oakland aeropuerto'],
  ['SJC · San José Mineta International Airport','KSJC',37.3668,-121.925,37.364,-121.929,'ksjc san jose aeropuerto'],
  ['LAX · Los Angeles International Airport','KLAX',33.944,-118.4023,33.949,-118.41,'klax los angeles aeropuerto'],
  ['JFK · John F. Kennedy International Airport','KJFK',40.6444,-73.782,40.649,-73.771,'kjfk new york aeropuerto'],
  ['LHR · London Heathrow Airport','EGLL',51.4705,-.4543,51.477,-.458,'egll london heathrow londres aeropuerto'],
  ["Living Water · St. John’s Presbyterian Church","2727 College Avenue, Berkeley",37.861172,-122.253144,37.861086,-122.25274,"livingwater church living water fellowship st johns saint john's presbyterian church center berkeley 2727 college avenue iglesia presbiteriana san juan"],
  ['Huzhou · Qiusong Hall','127 Jianshe Road',30.8607774,120.1031772,30.86086095,120.10326919,'wang lumo former residence wang family heritage house home qiu song tang wanglumo 127 jianshe road wuxing zhejiang china 湖州 虬松堂 王履模 王履模故居 建设路',-.18,undefined,'huzhou-qiusong'],
  ['Palm Beach · Mar-a-Lago','Mar-a-Lago',26.676969,-80.036557,26.67705,-80.036929,'mar a lago maralago maro lago florida donald trump golf putting green',-.055],
  ...artRoutes
].map(([name,title,a,b,c,d,tags,pitch,artId,siteId])=>({name,title,siteId,loc:[a,b],resume:true,artId,view:artId?{pitch,art:[c,d]}:pitch==null?true:{pitch},
  yaw:Math.atan2((d-b)*Math.cos(a*Math.PI/180),a-c),key:fold(name+' '+tags+(artId?' '+t('art.'+artId+'.name',name)+' '+t('art.'+artId+'.title',title):''))}));
export {routes as authored};
export const officePlaces=routes.slice(0,3).map(({loc,name})=>[...loc,name,'Offices']);
export function fold(s){
  return s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function similar(a,b){
  if(a===b)return true;
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length));
  return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
export function landmarks(key){
  if(key.length<3)return [];
  const words=key.split(' ');
  return routes.filter(r=>words.every(w=>r.key.split(' ').some(k=>k.startsWith(w)||similar(k,w))));
}
// Search only metadata. A visit pin is not proof of walkable ground.
// Reuse existing pedestrian viewpoints within rounding tolerance (~2 m).
const songPins = listeningAreas(regionAt).map(({trackId,title,place,visit}) => {
  const route = routes.find(r => Math.hypot(r.loc[0]-visit[0], r.loc[1]-visit[1]) < .00002);
  const name = title+' · '+place;
  return {name, songPlace:place, loc:visit, songRoute:route, pinOnly:!route, terms:fold(name+' '+trackId)};
});
export function songMatches(query) {
  const key = fold(query);
  if (key.length < 3) return [];
  const words = key.split(' ');
  return songPins.filter(p => words.every(w => p.terms.includes(w)));
}
// Focus a qualified query on the named town, even if the map source
// assigns its streets to another municipality. No device location needed.
const cities=[
  ['redwood city',37.485,-122.235,'redwood'],['palo alto',37.444,-122.16],
  ['san francisco',37.769,-122.437,'sf'],['oakland',37.805,-122.271],
  ['berkeley',37.871,-122.273],['stanford',37.427,-122.17],['san mateo',37.565,-122.325],
  ['san jose',37.337,-121.89],['mountain view',37.394,-122.08],['atherton',37.46,-122.2],
  ['menlo park',37.45,-122.18],['san carlos',37.505,-122.26],['santa clara',37.354,-121.955],
  ['sunnyvale',37.37,-122.04],['cupertino',37.322,-122.032],['fremont',37.55,-121.99]
];
function parts(text){
  const key=fold(text).replace(/ (ca|california)( usa)?$/,'');
  for(const [city,lat,lon,alias] of cities){
    for(const term of alias?[city,alias]:[city]){
      const words=key.split(' '),n=term.split(' ').length;
      if(words.length<=n)continue;
      const before=similar(words.slice(-n).join(' '),term),after=similar(words.slice(0,n).join(' '),term);
      if(!before&&!after)continue;
      const name=(before?words.slice(0,-n):words.slice(n)).join(' ').replace(/ (in|near)$/,'');
      if(name.length>=2)return {name,lat,lon,city};
    }
  }
}
const cache=new Map();
let last=0;
async function photon(q,signal,city){
  // Public Photon rejects lang=es. Use its English names (local fallback)
  // consistently with reverse lookup, then localize presentation in locality.js.
  let url='https://photon.komoot.io/api/?lang=en&limit=12&q='+encodeURIComponent(q);
  if(city){
    const {lat,lon}=city;
    url+='&lat='+lat+'&lon='+lon+'&bbox='+[lon-.1,lat-.07,lon+.1,lat+.07].map(v=>v.toFixed(3)).join(',');
  }
  if(cache.has(url))return cache.get(url);
  const wait=last+1250-Date.now();
  if(wait>0)await new Promise(resolve=>setTimeout(resolve,wait));
  if(signal.aborted)return [];
  last=Date.now();
  const r=await fetch(url,{signal,referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error();
  const hits=(await r.json()).features.filter(i=>i.properties&&i.geometry?.type==='Point');
  if(hits.length&&!signal.aborted){
    if(cache.size>=20)cache.delete(cache.keys().next().value);
    cache.set(url,hits);
  }
  return hits;
}
export async function worldwide(query,signal){
  const area=parts(query);
  if(area){
    const hits=await photon(area.name,signal,area);
    const terms=area.name.split(' ').filter(w=>w.length>1||/^[0-9]$/.test(w));
    const match=hits.filter(({properties:p})=>{
      const s=fold([p.name,p.housenumber,p.street].filter(Boolean).join(' '));
      return terms.length&&terms.every(t=>s.includes(t)||s.split(' ').some(w=>similar(w,t)));
    });
    if(match.length)return {hits:match,area:area.city.replace(/\b[a-z]/g,c=>c.toUpperCase())};
  }
  // For an explicit place in a city anywhere else, prefer an ordinary
  // one-request hit. Only resolve the city separately if it wasn't found.
  const split=query.match(/^(.{2,}?)\s+(?:in|near)\s+(.{3,})$/i);
  const hits=await photon(split?split[1]+', '+split[2]:query,signal);
  if(!split||signal.aborted)return {hits};
  const city=fold(split[2]).split(' ');
  const local=hits.filter(({properties:p})=>{
    const place=fold([p.city,p.locality,p.district,p.county,p.state,p.country].filter(Boolean).join(' '));
    return city.every(k=>place.includes(k));
  });
  if(local.length)return {hits:local};
  const centers=await photon(split[2],signal);
  const match=centers.find(({properties:p})=>['city','town','village','suburb','municipality'].includes(p.osm_value)&&
    fold(p.name||'')&&fold(split[2]).startsWith(fold(p.name)));
  if(!match||signal.aborted)return {hits};
  const [lon,lat]=match.geometry.coordinates;
  if(Math.abs(lat)>84||Math.abs(lon)>179)return {hits};
  const nearby=await photon(split[1],signal,{lon,lat});
  return nearby.length?{hits:nearby,area:match.properties.name}:{hits};
}
