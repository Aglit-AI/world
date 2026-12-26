// Imported on selection only. Office locations and nearby art come from search.js.
// For artwork IDs, outdoorArt.js holds the original source and viewing coordinates.
import {locale,t} from '../i18n.js';
import {fold} from './search.js';
import {introductions} from './guide.js';
import {outdoorArt} from './outdoorArt.js';

const spanish=new Intl.Locale(locale).language==='es';
// Latitude, longitude, tolerance in metres, exact aliases, English, Spanish, source or artwork ID.
const sites=[
  [37.87206,-122.25783,100,'The Campanile (Sather Tower)|Campanile|Sather Tower|The Campanile',
    'UC Berkeley’s clock tower houses 61 bells. Its white marble spire rises above the granite shaft east of Doe Library.',
    'Al este de la biblioteca Doe, la torre de Berkeley alberga 61 campanas bajo una aguja de mármol blanco.',
    'berkeley-campanile'],
  [37.87567,-122.25872,100,'Soda Hall',
    'On the north edge of UC Berkeley, this computer science building has small alcoves designed for conversation between labs.',
    'En el extremo norte del campus de Berkeley, este edificio de informática tiene rincones pensados para conversar entre prácticas.',
    'https://dac.berkeley.edu/node/2013'],
  [37.873015,-122.259835,135,'UC Berkeley · Memorial Glade|Memorial Glade',
    'This lawn north of Doe Library honors members of the Berkeley community who served in World War II.',
    'Al norte de la biblioteca Doe, este prado honra a los miembros de la comunidad de Berkeley que sirvieron en la Segunda Guerra Mundial.',
    'https://www.berkeley.edu/map/memorial-glade/'],
  [37.87485,-122.25954,80,'North Gate Hall',
    'Berkeley’s journalism school occupies this building on Hearst Avenue, across from the Northside neighborhood.',
    'La escuela de periodismo de Berkeley ocupa este edificio de la avenida Hearst, frente al barrio de Northside.',
    'https://journalism.berkeley.edu/about/'],
  [37.769799,-122.388983,90,'OpenAI · San Francisco|OpenAI|Open AI',
    'OpenAI develops ChatGPT. This office on Third Street is in Mission Bay, near the public art of Pierpoint Lane.',
    'OpenAI desarrolla ChatGPT. Esta oficina de Third Street está en Mission Bay, cerca de las obras de arte de Pierpoint Lane.',
    'https://openai.com/chatgpt/overview/'],
  [37.78857,-122.39625,95,'Anthropic · San Francisco|Anthropic',
    'Anthropic develops Claude. This Howard Street office is at Foundry Square in San Francisco’s South of Market district.',
    'Anthropic desarrolla Claude. Esta oficina de Howard Street está en Foundry Square, en el distrito South of Market de San Francisco.',
    'https://www.anthropic.com/company'],
  [40.68925,-74.04454,130,'Statue of Liberty',
    'On Liberty Island in New York Harbor, the statue’s thin copper skin turned green through exposure to the air.',
    'En la isla de la Libertad, en el puerto de Nueva York, el aire volvió verde la fina capa de cobre de la estatua.',
    'ny-liberty'],
  [40.44054,116.56012,350,'Great Wall of China · Mutianyu|The Great Wall at Mutianyu',
    'At Mutianyu in Beijing’s Huairou district, guards could watch both slopes through openings on either side of the wall.',
    'En Mutianyu, en el distrito de Huairou de Pekín, las aberturas a ambos lados de la muralla permitían vigilar las dos laderas.',
    'beijing-mutianyu-14'],
  [29.97924,31.1342,250,'Great Pyramid of Khufu|Great Pyramid of Giza',
    'Builders brought limestone by boat from Tura to face Khufu’s pyramid on the Giza plateau.',
    'Los constructores transportaron piedra caliza en barco desde Tura para revestir la pirámide de Keops en la meseta de Guiza.',
    'giza-khufu'],
  [-33.857,151.215,180,'Sydney Opera House',
    'Jørn Utzon’s sail-like roofs shelter performance halls on Bennelong Point in Sydney Harbour.',
    'Los tejados de Jørn Utzon, semejantes a velas, cubren las salas de espectáculos de Bennelong Point, en el puerto de Sídney.',
    'https://www.sydneyoperahouse.com/our-story'],
  [37.759,-122.415,1580,'Mission District|Mission|The Mission|La Misión',
    'In San Francisco’s Mission District, Balmy Alley’s walls tell stories of Latino life through murals.',
    'En el barrio de La Misión de San Francisco, los murales de Balmy Alley cuentan historias de la comunidad latina.',
    'https://www.sftravel.com/neighborhoods/mission-district',true],
  [37.758,-122.388,1100,'Dogpatch|Dog Patch',
    'In Dogpatch on San Francisco’s industrial waterfront, former warehouses now house the galleries of Minnesota Street Project.',
    'En la costa industrial de San Francisco, antiguos almacenes de Dogpatch albergan las galerías de Minnesota Street Project.',
    'https://minnesotastreetproject.com/about',true]
];

const kinds={
  "building": "Building",
  "poi": "Point of interest",
  "shop": "Shop",
  "street": "Street",
  "entrance": "Entrance",
  "library": "Library",
  "hospital": "Hospital",
  "museum": "Museum",
  "station": "Station",
  "university": "University",
  "park": "Park",
  "cafe": "Café",
  "restaurant": "Restaurant",
  "school": "School",
  "hotel": "Hotel",
  "stadium": "Stadium",
  "artwork": "Public art",
  "bakery": "Bakery",
  "pharmacy": "Pharmacy",
  "bank": "Bank",
  "theatre": "Theater",
  "college": "College",
  "airport": "Airport",
  "place": "Locality",
  "neighbourhood": "Neighborhood",
  "garden": "Garden",
  "monument": "Monument",
  "attraction": "Attraction",
  "church": "Church",
  "bus_stop": "Bus stop",
  "activity": "Activity",
  "office": "Office"
};
function kind(item){
  for(const k of [item.poiClass,item.place?.osm_value,item.type]){
    if(Object.hasOwn(kinds,k))return t('map.kind.'+k,kinds[k]);
  }
  return item.category?t('map.category.'+item.category,item.category):'';
}

export function waypoint(item,isDistrict){
  const [lat,lon]=item.loc;
  const name=item.songPlace?.split(',')[0]||(item.entry?item.title:item.place?.name||item.name||'').replace(/^UC Berkeley · /,'');
  const label=fold(name);
  if(item.view?.favorite||!label)return '';
  for(const [a,b,radius,aliases,en,es,source,district] of sites){
    if(111320*Math.hypot(a-lat,(b-lon)*Math.cos(lat*Math.PI/180))>radius)continue;
    if(district&&!isDistrict)continue;
    if(item.artId?item.artId===source:aliases.split('|').some(n=>fold(n)===label)){
      return spanish?es:en;
    }
  }
  // Other districts use the existing city guide, without an extra category label.
  if(isDistrict)return '';
  if(item.artId){
    const work=outdoorArt[item.artId];
    const fact=t('art.'+item.artId+'.fact',item.artFact||work?.fact||'');
    const place=t('art.'+item.artId+'.place',item.artPlace||work?.place||'');
    return [fact||kind(item),place].filter(Boolean).join(' · ');
  }
  if(item.songPlace)return t('map.songPlace','Music location · {place}',{place:item.songPlace});
  const intro=introductions.get(name==='Doe Library'?'Doe Memorial Library':name);
  if(intro&&Math.hypot(lat-37.872,(lon+122.26)*.79)<.009){
    return t('map.campus.'+intro.title,intro.text);
  }
  const title=item.title&&fold(item.title)!==label&&!item.place?item.title:'';
  // Older campus labels have no class. Only use explicit nouns in their names.
  const noun=label.match(/\b(library|museum|park|stadium|school|cafe|theatre|garden|church|hotel|bakery|pharmacy|restaurant|station|hall)$/)?.[1];
  const k=noun==='hall'?'building':noun;
  const category=kind(item)||(k?t('map.kind.'+k,kinds[k]):'');
  const campus=!item.place&&Math.hypot(lat-37.872,(lon+122.26)*.79)<.006;
  const area=campus?t('map.byCampus','Near UC Berkeley'):item.mall?.city;
  return [category,title,area].filter(Boolean).join(' · ');
}
