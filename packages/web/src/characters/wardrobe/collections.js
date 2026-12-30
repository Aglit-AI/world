import { t } from '../../i18n.js';
import { cityOutfits, topNames } from './tailoring.js';
import { EXTRAS } from './look.js';

// Contemporary, place-inspired looks. Each city has a cut family, four dyes,
// a signature hat and its colour. The first cut uses the local palette as-is.
const places = [
  ['london', 'London, Britain', 'parade red night gold white bearskin night'],
  ['copenhagen', 'Copenhagen, Denmark', 'parade indigo blue white red bearskin night'],
  ['stockholm', 'Stockholm, Sweden', 'parade blue night gold cream lampcap white'],
  ['ottawa', 'Ottawa, Canada', 'parade red indigo gold walnut campaign sand'],
  ['vienna', 'Vienna, Austria', 'parade pine iron gold cream alpine pine'],
  ['kyoto', 'Kyoto, Japan', 'wrap indigo cream rose red blossom blush'],
  ['osaka', 'Osaka, Japan', 'wrap night teal white amber pins gold'],
  ['seoul', 'Seoul, Korea', 'wrap mint rose maroon cream ribbon rose'],
  ['hangzhou', 'Hangzhou, China', 'wrap ice pine gold teal pins gold'],
  ['taipei', 'Taipei, Taiwan', 'wrap maroon night butter red blossom cream'],
  ['hoian', 'Hội An, Vietnam', 'silk white indigo sky gold conical sand'],
  ['bangkok', 'Bangkok, Thailand', 'silk violet maroon gold blush blossom cream'],
  ['yogyakarta', 'Yogyakarta, Indonesia', 'silk cream walnut amber indigo blossom red'],
  ['penang', 'Penang, Malaysia', 'silk teal pine butter rose pins gold'],
  ['manila', 'Manila, Philippines', 'silk butter cream oak maroon boater sand'],
  ['jaipur', 'Jaipur, India', 'silk rose red gold amber pins gold'],
  ['lahore', 'Lahore, Pakistan', 'silk pine cream gold maroon pins gold'],
  ['dhaka', 'Dhaka, Bangladesh', 'silk white red pine amber blossom red'],
  ['colombo', 'Colombo, Sri Lanka', 'silk sky indigo gold cream pins white'],
  ['kathmandu', 'Kathmandu, Nepal', 'ridge maroon night red gold beret maroon'],
  ['edinburgh', 'Edinburgh, Scotland', 'ridge pine indigo red gold beret night'],
  ['innsbruck', 'Innsbruck, Austria', 'ridge pine walnut red cream alpine pine'],
  ['lucerne', 'Lucerne, Switzerland', 'ridge red iron cream gold alpine walnut'],
  ['bergen', 'Bergen, Norway', 'ridge indigo night white red beanie red'],
  ['reykjavik', 'Reykjavík, Iceland', 'ridge cream slate iron blue beanie slate'],
  ['cusco', 'Cusco, Peru', 'ridge red night gold teal flatbrim iron'],
  ['lapaz', 'La Paz, Bolivia', 'ridge violet maroon gold rose bowler walnut'],
  ['quito', 'Quito, Ecuador', 'ridge white indigo red gold flatbrim cream'],
  ['marrakesh', 'Marrakesh, Morocco', 'market teal indigo gold cream fez maroon'],
  ['tunis', 'Tunis, Tunisia', 'market white blue amber red fez red'],
  ['istanbul', 'Istanbul, Türkiye', 'market maroon pine gold cream fez maroon'],
  ['cairo', 'Cairo, Egypt', 'market sand white indigo teal fez red'],
  ['muscat', 'Muscat, Oman', 'market white cream pine gold pillbox cream'],
  ['dakar', 'Dakar, Senegal', 'market blue indigo amber white pillbox indigo'],
  ['lagos', 'Lagos, Nigeria', 'market violet night gold lilac pillbox violet'],
  ['accra', 'Accra, Ghana', 'market amber pine red night pillbox pine'],
  ['nairobi', 'Nairobi, Kenya', 'market clay night teal gold flatbrim sand'],
  ['zanzibar', 'Zanzibar, Tanzania', 'market mint white indigo gold pillbox white'],
  ['seville', 'Seville, Spain', 'dance red night white gold flatbrim night'],
  ['guadalajara', 'Guadalajara, Mexico', 'dance night iron gold red charro night'],
  ['buenosaires', 'Buenos Aires, Argentina', 'dance maroon night cream rose flatbrim walnut'],
  ['salvador', 'Salvador, Brazil', 'dance white blue gold teal blossom white'],
  ['havana', 'Havana, Cuba', 'dance cream white red sky boater sand'],
  ['dublin', 'Dublin, Ireland', 'dance pine night gold cream beret pine'],
  ['lisbon', 'Lisbon, Portugal', 'port indigo white red gold lampcap night'],
  ['marseille', 'Marseille, France', 'port white indigo blue red beret red'],
  ['venice', 'Venice, Italy', 'port white night red sky boater sand'],
  ['sydney', 'Sydney, Australia', 'port sand pine cream oak campaign walnut'],
  ['honolulu', 'Honolulu, Hawaiʻi', 'port teal cream rose pine blossom rose'],
  ['auckland', 'Auckland, New Zealand', 'port night slate white mint boater cream'],
];

// Coat, bottom, sleeve, boot, collar, cape, hat, hem, accessory.
// * or omitted hat uses the city's choice. A dash leaves a slot empty.
const cuts = {
  parade: [
    ['sentry', 'Sentry', 'guard tapered cuff tall high'],
    ['drummajor', 'Drum major', 'guard wide cuff tall high short lampcap'],
    ['winterwatch', 'Winter watch', 'long tapered cuff snow fur long'],
    ['bandleader', 'Band leader', 'grove pleats cuff tall high - beret knee'],
    ['mountedescort', 'Mounted escort', 'bay tapered cuff tall high short campaign'],
    ['eveningparade', 'Evening parade', 'blazer wide puff laced - - lampcap'],
  ],
  wrap: [
    ['lanternwalk', 'Lantern walk', 'robe pleats bell laced - - * maxi sash'],
    ['gardenparty', 'Garden party', 'robe tiers puff laced - - * midi pearls'],
    ['festivaldrums', 'Festival drums', 'robe wide cuff tall high - - - sash'],
    ['teahouse', 'Tea house', 'dawn pleats bell laced high - * maxi pearls'],
    ['summerfair', 'Summer fair', 'fieldday wide bell laced - - conical - pouch'],
    ['moonviewing', 'Moon viewing', 'robe tiers bell tall high short * maxi drops'],
  ],
  silk: [
    ['silkpromenade', 'Silk promenade', 'robe wide bell laced high'],
    ['flowermarket', 'Flower market', 'fieldday tiers puff laced - - * midi pouch'],
    ['weddingguest', 'Wedding guest', 'dawn pleats bell laced ruffle short * maxi pearls'],
    ['riverside', 'Riverside', 'studio wide cuff laced - - - - hoops'],
    ['brocadeevening', 'Brocade evening', 'robe tiers cuff tall high - * maxi sash'],
    ['courtyardconcert', 'Courtyard concert', 'grove pleats puff laced high - * midi drops'],
  ],
  ridge: [
    ['valleyfair', 'Valley fair', 'grove pleats puff tall high - * midi'],
    ['mountainpass', 'Mountain pass', 'long tapered cuff snow fur short'],
    ['villagedance', 'Village dance', 'club tiers puff laced ruffle - * knee pearls'],
    ['hillwalk', 'Hill walk', 'field wide cuff tall high - * - pack'],
    ['snowfall', 'Snowfall', 'puffer tapered puff snow fur hood - - pack'],
    ['winterfestival', 'Winter festival', 'dawn pleats bell tall high long * maxi'],
  ],
  market: [
    ['textilesouk', 'Textile souk', 'robe wide bell laced high'],
    ['goldsmith', 'Goldsmith', 'studio tapered cuff tall high - * - pouch'],
    ['spicestalls', 'Spice stalls', 'fieldday tiers bell laced - - - maxi hoops'],
    ['caravan', 'Caravan', 'long wide cuff tall high short * - scrolls'],
    ['lanternmarket', 'Lantern market', 'dawn pleats puff laced ruffle - - midi drops'],
    ['courtyardfeast', 'Courtyard feast', 'robe tiers bell laced high long - maxi pearls'],
  ],
  dance: [
    ['bandstand', 'Bandstand', 'guard tapered cuff tall high'],
    ['dancehall', 'Dance hall', 'club tiers puff laced ruffle - blossom maxi hoops'],
    ['matine', 'Matinée', 'bay pleats bell tall - - * knee'],
    ['soloist', 'Soloist', 'blazer wide cuff laced high - * - drops'],
    ['streetfestival', 'Street festival', 'fieldday tiers bell laced ruffle - ribbon midi sash'],
    ['finalbow', 'Final bow', 'grove tapered puff tall high short'],
  ],
  port: [
    ['waterfront', 'Waterfront', 'sailor wide cuff laced'],
    ['harborpilot', 'Harbor pilot', 'guard tapered cuff tall high - lampcap'],
    ['boardwalk', 'Boardwalk', 'cove pleats puff laced - - * knee rounds'],
    ['regatta', 'Regatta', 'bay wide cuff laced - - boater - pack'],
    ['seabreeze', 'Sea breeze', 'sailor tiers bell laced - - * midi sash'],
    ['stormwatch', 'Storm watch', 'long tapered cuff tall high hood - - scrolls'],
  ],
};

// Fabric for the lower garment. Leave formal uniform trousers plain.
const textiles = {
  edinburgh:'check', dublin:'check', bergen:'diamond', reykjavik:'diamond',
  cusco:'stripe', lapaz:'stripe', quito:'diamond', kathmandu:'stripe',
  seville:'dot', salvador:'stripe', havana:'dot', honolulu:'dot',
  yogyakarta:'diamond', penang:'stripe', dhaka:'stripe', jaipur:'diamond',
  accra:'stripe', lagos:'diamond', nairobi:'check', zanzibar:'dot',
  dakar:'stripe', marrakesh:'diamond', kyoto:'diamond', osaka:'stripe',
};
const label = (id, name) => t('collection.' + id, name);
function looksFor([city, , palette]) {
  const [family, a, b, c, d, localHat, bits] = palette.split(' ');
  const dyes = [[a,b,c,d], [a,b,d,c], [b,a,c,d], [d,b,c,a], [b,d,a,c], [a,d,c,b]];
  const looks=cuts[family].map(([id, name, recipe], index) => {
    const [coat, lower, sleeve, boot, collar, cape, hat='*', hem, extra] = recipe.split(' ');
    const [main, legs, trim, scarf] = dyes[index];
    const look = { coat, lower, sleeve, boot, main, legs, trim, scarf, accent:trim,
      shoes:boot==='laced'?'walnut':'night' };
    if (textiles[city] && coat!=='guard') look.weave=textiles[city];
    if (collar && collar!=='-') look.collar=collar;
    if (cape && cape!=='-') look.cape=cape;
    if (hem && hem!=='-') look.hem=hem;
    if (hat!=='-') {
      look.hat=hat==='*'?localHat:hat;
      look.bits=hat==='*'?bits:hat==='boater'?'sand':hat==='blossom'?trim:legs;
    }
    if (extra) {
      const slot=Object.keys(EXTRAS).find(key => Object.hasOwn(EXTRAS[key],extra));
      if (slot) look[slot]=extra;
    }
    const guard=city==='london' && id==='sentry';
    return [guard ? label('royalGuard','British Royal Guard') : label(id,name), look];
  });
  const local=cityOutfits.find(([id])=>id===city)?.[1];
  if(local)looks.unshift([t('designer.coat.'+local.coat,topNames[local.coat]),local]);
  return looks;
}

// The randomizer and manual picker draw from the same collection.
export function destinationOutfits(){
  return places.flatMap(place=>looksFor(place).map(([,look])=>look));
}

// Share the selector between the title editor and the in-game wardrobe.
// Only expand one destination at a time, even on a phone.
export function collectionPicker(row, apply) {
  const city=document.createElement('select'), style=document.createElement('select');
  const part=document.createElement('select');
  const groups={
    all:['Whole outfit',null],
    top:['Top only',['coat','main','trim','accent','sleeve','collar','scarf','topWeave']],
    bottom:['Bottoms only',['lower','legs','hem','weave','legwear']],
    shoes:['Footwear only',['boot','shoes']],
    hat:['Headwear only',['hat','bits']]
  };
  const wear=label('wearPart','Wear');
  part.setAttribute('aria-label',wear);
  for(const [id,[name]] of Object.entries(groups))part.add(new Option(label('wear'+id,name),id));
  let current;
  function options(){
    style.replaceChildren(new Option(t('designer.message.chooseSet','Choose a set…'),''));
    looks.forEach(([name,set],i)=>{
      if(part.value!=='hat'||set.hat)style.add(new Option(name,i));
    });
    if(current)sync(current);
  }
  part.onchange=options;
  const destination=label('destination','Destination'), outfit=label('style','Local style');
  city.setAttribute('aria-label',destination);
  style.setAttribute('aria-label',outfit);
  const ordered=places.map(place => [label(place[0],place[1]), place]);
  const [first,...rest]=ordered;
  rest.sort(([a],[b]) => a.localeCompare(b,document.documentElement.lang || 'en'));
  const choices=[first,...rest];
  choices.forEach(([name],i) => city.add(new Option(name,i)));
  let looks;
  city.onchange=()=>{
    looks=looksFor(choices[city.selectedIndex][1]);
    options();
  };
  style.onchange=()=>{
    if (!style.value) return;
    const [name,look]=looks[+style.value];
    const keys=groups[part.value][1];
    if(!keys)apply(look,name);
    else{
      const next={...current};
      delete next.design;
      for(const key of keys)next[key]=look[key];
      apply(next,name);
    }
  };
  city.onchange();
  row(destination).append(city);
  row(wear).append(part);
  row(outfit).append(style);
  function sync(look){
    current=look;
    // Always allow reapplying a single piece after editing a different one.
    const index=part.value==='all'?looks.findIndex(([,set])=>Object.entries(set).every(([key,value])=>look[key]===value)):-1;
    style.value=index<0?'':String(index);
  }
  return sync;
}
