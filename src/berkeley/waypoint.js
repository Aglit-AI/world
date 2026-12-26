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
    'UC Berkeley’s clock tower houses 61 bells beneath a white marble spire.',
    'La torre del reloj de UC Berkeley alberga 61 campanas bajo una aguja de mármol.',
    'berkeley-campanile'],
  [37.87567,-122.25872,100,'Soda Hall',
    'The alcoves give students and faculty a place to talk between labs.',
    'Los rincones del edificio invitan a alumnos y docentes a charlar entre prácticas.',
    'https://dac.berkeley.edu/node/2013'],
  [37.873015,-122.259835,135,'UC Berkeley · Memorial Glade|Memorial Glade',
    'This lawn honors Berkeley community members who served in World War II.',
    'Este prado honra a veteranos de Berkeley de la Segunda Guerra Mundial.',
    'https://www.berkeley.edu/map/memorial-glade/'],
  [37.87485,-122.25954,80,'North Gate Hall',
    'Berkeley’s journalism school occupies this building on Hearst Avenue.',
    'Este edificio de Hearst Avenue alberga la escuela de periodismo de Berkeley.',
    'https://journalism.berkeley.edu/about/'],
  [37.42169,-122.081055,90,'Googleplex · Gradient Canopy|Google Visitor Experience|Gradient Canopy',
    'The Google Visitor Experience is part of the Mountain View campus.',
    'El Google Visitor Experience forma parte del campus de Mountain View.',
    'https://visit.withgoogle.com/'],
  [37.769799,-122.388983,90,'OpenAI · San Francisco|OpenAI|Open AI',
    'The Third Street office is near the public art of Pierpoint Lane in Mission Bay.',
    'La oficina de Third Street está cerca del arte público de Pierpoint Lane.',
    'https://openai.com/chatgpt/overview/'],
  [37.78857,-122.39625,95,'Anthropic · San Francisco|Anthropic',
    'The Howard Street office is in Foundry Square, in South of Market.',
    'La oficina de Howard Street está en Foundry Square, en el barrio de South of Market.',
    'https://www.anthropic.com/company'],
  [40.68925,-74.04454,130,'Statue of Liberty',
    'Exposure to air turned the statue’s thin copper skin green over time.',
    'El contacto con el aire tiñó de verde la fina capa de cobre de la estatua.',
    'ny-liberty'],
  [40.44054,116.56012,350,'Great Wall of China · Mutianyu|The Great Wall at Mutianyu',
    'Openings on both sides of the wall let guards watch both slopes.',
    'Las aberturas a ambos lados de la muralla permitían vigilar las dos laderas.',
    'beijing-mutianyu-14'],
  [29.97924,31.1342,250,'Great Pyramid of Khufu|Great Pyramid of Giza',
    'Builders shipped limestone from Tura by boat to face the pyramid.',
    'Los constructores trajeron caliza de Tura en barco para revestir la pirámide.',
    'giza-khufu'],
  [-33.857,151.215,180,'Sydney Opera House',
    'Jørn Utzon’s sail-like roofs shelter concert halls on Bennelong Point.',
    'Los tejados en forma de vela de Jørn Utzon cubren las salas de Bennelong Point.',
    'https://www.sydneyoperahouse.com/our-story'],
  [37.759,-122.415,1580,'Mission District|Mission|The Mission|La Misión',
    'Balmy Alley’s murals tell stories of Latino life in San Francisco.',
    'Los murales de Balmy Alley cuentan historias de la comunidad latina de San Francisco.',
    'https://www.sftravel.com/neighborhoods/mission-district',true],
  [37.758,-122.388,1100,'Dogpatch|Dog Patch',
    'Former warehouses now house the galleries of Minnesota Street Project.',
    'Antiguos almacenes albergan las galerías de Minnesota Street Project.',
    'https://minnesotastreetproject.com/about',true]
];

// Keep complete sentences, never a clipped name or a fragment of a longer fact.
const sentences=Intl.Segmenter&&new Intl.Segmenter(locale,{granularity:'sentence'});
export function shortFact(text,title){
  const source=text.trim();
  if(!source)return '';
  const first=sentences?sentences.segment(source).containing(0).segment.trim():source.split(/(?<=[.!?])\s/)[0];
  return first.length<=85&&/[.!?]$/.test(first)&&fold(first)!==fold(title||'')?first:'';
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
    const title=t('art.'+item.artId+'.name',item.name);
    const sentence=shortFact(fact,title);
    if(sentence)return sentence;
    if(place&&fold(place)!==fold(title||'')){
      const location=t('map.artLocation','Find this artwork at {place}.',{place});
      if(location.length<=85&&shortFact(location,title)===location)return location;
    }
    return t('map.artPin','This pin marks the viewing point for a work of public art.');
  }
  if(item.songPlace)return t('map.songPlace','This location is featured in a song.');
  const intro=introductions.get(name==='Doe Library'?'Doe Memorial Library':name);
  if(intro&&Math.hypot(lat-37.872,(lon+122.26)*.79)<.009){
    const text=intro.title==='Sather Gate'?'A wooden footbridge once crossed Strawberry Creek here.':intro.text;
    return shortFact(t('map.campus.'+intro.title,text),name)||t('map.byCampus','This landmark is near UC Berkeley.');
  }
  if(!item.place&&Math.hypot(lat-37.872,(lon+122.26)*.79)<.006)
    return t('map.byCampus','This landmark is near UC Berkeley.');
  return item.mall?.city?t('map.location','Located in {place}.',{place:item.mall.city}):'';
}
