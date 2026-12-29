import {locale,t,placeLanguage} from './i18n.js';

// Only the requested site's display record loads. Route coordinates, names,
// district scoring and discovery keys remain independent of presentation.
const siteLabels=new Map([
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
    if(label.length<=100)parts.cityLabel=label;
  }
  const display=placeParts(p);
  parts.display=shortPlace([display.city||p.county,display.state,display.country]);
  return parts;
}
