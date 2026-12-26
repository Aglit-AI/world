// Map labels must be available even offline and without reporting.
export function region(p){
  const city=p.city||p.town||p.village;
  const parts=[city||p.county,p.state||p.province,p.country].filter(Boolean);
  if(city&&p.country&&parts.every(v=>typeof v==='string'&&/^[\p{L}\p{M} .’'()-]{1,64}$/u.test(v))){
    const label=[...new Set(parts)].join(', ');
    if(label.length<=100)parts.cityLabel=label;
  }
  return parts;
}
