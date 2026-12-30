import {locale,t,placeLanguage} from './i18n.js';

// Only the requested site's display record loads. Route coordinates, names,
// district scoring and discovery keys remain independent of presentation.
const siteLabels=new Map([
  ['tokyo-akihabara',{city:'Tokyo',building:'Akihabara',
    ja:()=>import('./locales/tokyo-akihabara.ja.js'),
    es:()=>import('./locales/tokyo-akihabara.es.js')}],
  ['kyoto-fushimi',{city:'Kyoto',building:'Fushimi Inari Taisha',
    ja:()=>import('./locales/kyoto-fushimi.ja.js'),
    es:()=>import('./locales/kyoto-fushimi.es.js')}],
  ['huzhou-qiusong',{city:'Huzhou',building:'Qiusong Hall',
    zh:()=>import('./locales/huzhou-qiusong.zh.js'),
    es:()=>import('./locales/huzhou-qiusong.es.js')}],
]);
export function siteLabel(id,update){
  const row=siteLabels.get(id);
  if(!row)return;
  const load=row[placeLanguage];
  if(update&&load&&!row.display){
    row.loading??=load().then(({default:value})=>{
      if(typeof value?.building==='string'&&value.building.trim()&&
         typeof value.city==='string'&&value.city.trim())row.display=value;
    }).catch(()=>{});
    row.loading.then(()=>{if(row.display)update(row.display)});
  }
  return row.display||row;
}
export function siteBanner(id){
  const row=siteLabels.get(id);
  if(row)return {siteId:id,title:row.building,location:row.city};
}

const language=new Intl.Locale(locale).language;
const countries=new Intl.DisplayNames([locale],{type:'region',fallback:'none'});
const countryCodes={'United States':'US',Japan:'JP','United Kingdom':'GB',Canada:'CA'};
const codeOf=p=>String(p.countrycode||p.country_code||countryCodes[p.country]||'').toUpperCase();
const cityName=(name,code)=>name&&code?t('city.'+code+'.'+name,name):name;

// Choose display names without changing feature IDs or physical street signs.
export function mapName(tags){
  return tags['name:'+language]||tags['name_'+language]||tags['name:en']||tags.name_en||
    tags.name||tags.name_int||tags.brand;
}
// The generated name_en can echo the native script even when a
// surveyed Latin reading is present. Keep the source row's identity.
const eastern=/[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/u;
const latin=s=>typeof s==='string'&&!eastern.test(s)&&/\p{Script=Latin}/u.test(s);
export function arrivalAlias(tags,mapped){
  const raw=tags.name;
  if(!raw)return;
  if(!eastern.test(raw)){
    const label=tags['name:'+placeLanguage]||tags['name_'+placeLanguage]||
      tags['name:en']||tags.name_en||mapped;
    if(label&&label!==raw)return [raw,label];
    return;
  }
  const native=placeLanguage==='ja'||placeLanguage==='zh';
  const preferred=tags['name:'+placeLanguage]||tags['name_'+placeLanguage];
  const text=native?preferred||raw:
    [preferred,tags['name:en'],tags.name_en,tags['name:latin'],tags.name_latin,tags.name_int,tags.int_name].find(latin);
  if(text&&(text!==raw||text!==mapped))return [raw,text];
}
// Readings for the registered Japanese routes. Do not guess the reading
// of an unfamiliar kanji shop name or translate a substring of a business.
const japanNames=new Map(Object.entries({
  日本:'Japan',東京都:'Tokyo',東京:'Tokyo',京都府:'Kyoto',京都市:'Kyoto',京都:'Kyoto',
  大阪府:'Osaka',大阪市:'Osaka',大阪:'Osaka',千代田区:'Chiyoda',渋谷区:'Shibuya',
  伏見区:'Fushimi',秋葉原:'Akihabara',外神田:'Sotokanda',渋谷:'Shibuya',
  秋葉原駅:'Akihabara Station',渋谷駅:'Shibuya Station',東京タワー:'Tokyo Tower',
  渋谷スクランブル交差点:'Shibuya Crossing',稲荷駅:'Inari Station',伏見稲荷駅:'Fushimi-inari Station',
  伏見稲荷大社:'Fushimi Inari Taisha',楼門:'Tower Gate','伏見稲荷大社 楼門':'Fushimi Inari Taisha · Tower Gate',
  '伏見稲荷大社 境内案内図':'Fushimi Inari Taisha · Grounds Map',外拝殿:'Outer Hall of Worship',
  '車いす・歩行に支障のある方用のエレベーター':'Accessible Elevator',
  観光客緊急避難広場:'Emergency Assembly Area',秋月電子通商:'Akizuki Denshi Tsusho',野水ビル:'Nomizu Building'
}));
const spanishNames=new Map(Object.entries({Tokyo:'Tokio',Kyoto:'Kioto',Japan:'Japón',
  'Tower Gate':'Puerta de la torre','Accessible Elevator':'Ascensor accesible',
  'Emergency Assembly Area':'Punto de encuentro de emergencia'}));
// Exact names only. Limit alternate titles to their own neighbourhood.
const square=new Map();
function landmark(key,en,...names){
  for(const name of [en,...names])square.set(name,t(key,en));
}
landmark('art.istanbul-415157636.name','Serpent Column','Yılanlı Sütun');
landmark('art.istanbul-1120852417.name','Obelisk of Theodosius','Dikilitaş','Theodosius Dikilitaşı');
landmark('art.istanbul-1120852418.name','Walled Obelisk','Örme Dikilitaş');
landmark('art.istanbul-109874498.name','German Fountain','Alman Çeşmesi');
landmark('place.hagiaSquare','Hagia Sophia Square','Ayasofya Meydanı','Ayasofya Square');
landmark('place.sultanPark','Sultanahmet Park','Sultan Ahmet Parkı','Sultanahmet Parkı','Sultan Ahmet Park');
landmark('place.sultanahmet','Sultanahmet Square','Sultan Ahmed Square','Sultanahmet Meydanı','Sultan Ahmet Meydanı','At Meydanı');
landmark('place.blueMosque','Blue Mosque','Sultan Ahmed Mosque','Sultan Ahmet Camii','Sultanahmet Camii');
landmark('place.hagiaSophia','Hagia Sophia','Ayasofya','Ayasofya-i Kebir Cami-i Şerifi');
landmark('place.cistern','Basilica Cistern','Yerebatan Sarnıcı');
landmark('place.istanbul','Istanbul','İstanbul');
export function artDisplayName(id,name){
  return t('art.'+id+'.name',id==='bohemia-libuse'?'Přemysl and Libuše':name);
}
export function arrivalText(text,aliases,lat,lon,jp){
  if(!text)return text;
  const mapped=aliases.get(text);
  if(placeLanguage==='ja'||placeLanguage==='zh')return mapped||text;
  if(!eastern.test(text)){
    const nearby=lat>41.002&&lat<41.012&&lon>28.968&&lon<28.984;
    const label=part=>{
      if(nearby&&square.has(part))return square.get(part);
      if(lat>50.06&&lat<50.07&&lon>14.41&&lon<14.43&&part==='Přemysl a Libuše')
        return artDisplayName('bohemia-libuse',part);
      return aliases.get(part)||part;
    };
    return mapped&&!(nearby&&square.has(text))?mapped:text.split(/(\s*·\s*|,\s+)/u).map(label).join('');
  }
  // Isolate the lists from places in other countries sharing a spelling.
  const japan=jp||(lat>34.3&&lat<35.5&&lon>134.9&&lon<136.2)||
    (lat>35.4&&lat<36&&lon>139.3&&lon<140.1);
  if(!japan)return mapped||text;
  return text.split(/(\s*·\s*|,\s+)/u).map(part=>{
    const key=part.replace(/\s+/gu,' ').trim();
    // Exact Akihabara venue only. Keep explicit mapped readings first.
    // https://agahairclinic.or.jp/clinic/akihabara/
    const reading=aliases.get(part)||japanNames.get(key)||
      (lat>35.698&&lat<35.702&&lon>139.769&&lon<139.774&&
       /^AGA[へヘ]アクリニック$/u.test(key)?'AGA Hair Clinic':undefined);
    if(!reading)return part;
    if(placeLanguage==='es')return spanishNames.get(reading)||reading;
    return reading;
  }).join('');
}
function root(name){
  return String(name||'').normalize('NFKD').replace(/\p{M}/gu,'').trim().toLowerCase();
}
export function placeParts(p){
  const code=codeOf(p);
  const settlement=/^(city|town|village|municipality)$/.test(p.osm_value);
  const city=p.city||p.town||p.village||(settlement?p.name:'');
  const state=p.state||p.province;
  const country=(/^[A-Z]{2}$/.test(code)&&countries.of(code))||p.country;
  // 京都府京都市 is a valid postal hierarchy. Remove the repeated root
  // only in short labels. Uji, Kyoto Prefecture must keep both names.
  const same=city&&state&&(root(city)===root(state)||code==='JP'&&
    root(city).replace(/( city|市)$/,'')===root(state).replace(/( prefecture|府|県|都)$/,''));
  const title=settlement?cityName(p.name,code):p.name;
  return {title,city:cityName(city,code),state:same?'':state,country};
}
export function shortPlace(values,exclude=''){
  const seen=new Set([root(exclude)]);
  return values.filter(v=>{
    const key=root(v);
    if(!key||seen.has(key))return false;
    seen.add(key);return true;
  });
}
const postal={
  Alabama:'AL',Alaska:'AK',Arizona:'AZ',Arkansas:'AR',California:'CA',Colorado:'CO',
  Connecticut:'CT',Delaware:'DE','District of Columbia':'DC',Florida:'FL',Georgia:'GA',
  Hawaii:'HI',Idaho:'ID',Illinois:'IL',Indiana:'IN',Iowa:'IA',Kansas:'KS',Kentucky:'KY',
  Louisiana:'LA',Maine:'ME',Maryland:'MD',Massachusetts:'MA',Michigan:'MI',Minnesota:'MN',
  Mississippi:'MS',Missouri:'MO',Montana:'MT',Nebraska:'NE',Nevada:'NV','New Hampshire':'NH',
  'New Jersey':'NJ','New Mexico':'NM','New York':'NY','North Carolina':'NC','North Dakota':'ND',
  Ohio:'OH',Oklahoma:'OK',Oregon:'OR',Pennsylvania:'PA','Rhode Island':'RI','South Carolina':'SC',
  'South Dakota':'SD',Tennessee:'TN',Texas:'TX',Utah:'UT',Vermont:'VT',Virginia:'VA',
  Washington:'WA','West Virginia':'WV',Wisconsin:'WI',Wyoming:'WY','Puerto Rico':'PR',
  Guam:'GU','American Samoa':'AS','Northern Mariana Islands':'MP','United States Virgin Islands':'VI'
};
const stateCodes=new Set(Object.values(postal));
function postalCode(p){
  if(!/^(?:US|USA|United States(?: of America)?)$/i.test(p.countrycode||p.country_code||p.country))return;
  const state=String(p.state||p.province||p.statecode||'').trim().replace(/^US-/i,'').replace(/[ʻ’']/g,'');
  if(stateCodes.has(state.toUpperCase()))return state.toUpperCase();
  return Object.hasOwn(postal,state)?postal[state]:undefined;
}

// Map labels must be available even offline and without reporting.
export function region(p){
  const place=p.osm_key==='place'&&['city','town','village'].includes(p.osm_value)?p.name:undefined;
  const city=p.city||p.town||p.village||place;
  const parts=[city||p.county,p.state||p.province,p.country].filter(Boolean);
  parts.countryCode=codeOf(p);
  // Preserve the actual settlement separately from county/state display fallbacks.
  const settlement = p.osm_key === 'place' && /^(city|town|village)$/.test(p.osm_value);
  const name = settlement ? p.name : p.city || p.town || p.village;
  const area=/^(quarter|suburb|district|neighbou?rhood|borough|city_district)$/.test(p.osm_value);
  if (name && (settlement || area || p.street || p.housenumber || p.neighbourhood || p.district)) {
    parts.musicCity = {name, state:p.state || p.province, country:p.country, centre:settlement};
  }
  // Carry the search result's district separately from the displayed locality.
  const district=(area&&p.name)||p.neighbourhood||p.district;
  if(city&&district&&district!==city)parts.musicDistrict=district;
  const code=postalCode(p);
  if(code&&(city||p.county))parts.stateCode=code;
  if(city&&p.country&&parts.every(v=>typeof v==='string'&&/^[\p{L}\p{M} .’'()-]{1,64}$/u.test(v))){
    const label=[...new Set(parts)].join(', ');
    if(label.length<=100){
      parts.cityLabel=label;
      // Use only the game geocoder's settlement and administrative codes.
      const country=code?'US':codeOf(p);
      const subdivision=String(p['ISO3166-2']||p.statecode||'').toUpperCase();
      const regionId=code?'US-'+code:subdivision.startsWith(country+'-')&&/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(subdivision)?subdivision:'';
      if(/^[A-Z]{2}$/.test(country)&&(country!=='US'||code))parts.gameLocation={city,country,regionId};
    }
  }
  if(codeOf(p)==='JP')parts.japan=true;
  const display=placeParts(p);
  parts.display=shortPlace([display.city||p.county,display.state,display.country]);
  return parts;
}
