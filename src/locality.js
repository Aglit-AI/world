// Keep the minimap compact. Arrival banners and visit history retain full names.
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
  return parts;
}
