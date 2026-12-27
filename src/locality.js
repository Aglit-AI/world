// Map labels must be available even offline and without reporting.
export function region(p){
  const city=p.city||p.town||p.village;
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
  if(city&&p.country&&parts.every(v=>typeof v==='string'&&/^[\p{L}\p{M} .’'()-]{1,64}$/u.test(v))){
    const label=[...new Set(parts)].join(', ');
    if(label.length<=100)parts.cityLabel=label;
  }
  return parts;
}
