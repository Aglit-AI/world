// Visual heuristics, not surveyed fixtures or administrative boundaries.
// Use small interior boxes [south,west,north,east] in degrees. Add country
// defaults by ISO code (like JP), then a city (like tokyo) and optional
// district overrides (like shattuck). First match within each tier wins.
// Leave uncertain outskirts to broader rules. No lookup outside block builds.
// Cities and districts inherit the country's crosswalk pattern. Set
// crosswalk:'default' locally to opt out, or add a pattern in markings.js
// before assigning its key here.
const base={id:'default',crosswalk:'default',signalLayout:'vertical',signBg:'#006346',signFg:'#ffffff',signBorder:true,
  pedestrian:'figure',lamp:'modern',lampHeight:6,pole:'#68757c'};
const countries={
  US:{id:'us',pedestrian:'hand',lampHeight:7.5},
  CA:{id:'ca',pedestrian:'hand'},
  JP:{id:'jp',crosswalk:'japan',signBg:'#205493',signBorder:false,pole:'#818991'}
};
const cities=[
  ['US',[37.857,-122.296,37.884,-122.244],{id:'berkeley',signBg:'#006346',pole:'#465555'}],
  ['JP',[35.63,139.66,35.76,139.82],{id:'tokyo',signalLayout:'horizontal',signBg:'#124785',lampHeight:6.5,pole:'#656f77'}]
];
const districts=[
  ['US',[37.865,-122.271,37.875,-122.266],{id:'shattuck',lamp:'lantern',lampHeight:4.69,pole:'#324150'}]
];

function colour(value){
  const s=String(value||'').trim().toLowerCase();
  if(/^#[0-9a-f]{6}$/.test(s))return s;
  if(/^#[0-9a-f]{3}$/.test(s))return '#'+[...s.slice(1)].map(c=>c+c).join('');
  return named.get(s);
}
const named=new Map(Object.entries({black:'#000000',white:'#ffffff',grey:'#808080',gray:'#808080',
  silver:'#c0c0c0',green:'#008000',darkgreen:'#006400',blue:'#0000ff',brown:'#a52a2a',
  red:'#ff0000',yellow:'#ffff00',orange:'#ffa500',bronze:'#cd7f32'}));

// Keep the normalized evidence only. Do not treat the colour of emitted
// light as paint, or the name of a signal as the street on its blade.
export function streetTags(t){
  const country=String(t['addr:country']||t['ISO3166-1:alpha2']||t.country_code||t.country||'').trim();
  const style={};
  const pole=colour(t['pole:colour']||t['support:colour']||t.colour||t.color);
  if(pole)style.pole=pole;
  const lamp=String(t.lamp_type||t['lamp:type']||'').toLowerCase();
  if(/^(lantern|traditional|historic|gas)$/.test(lamp))style.lamp='lantern';
  if(/^(modern|led|cobra_head|street_light|fluorescent|sodium)$/.test(lamp))style.lamp='modern';
  const h=String(t.height??'').trim().match(/^(\d+(?:\.\d+)?)\s*(m|ft|')?$/i);
  if(h){
    const metres=+h[1]*(h[2]&&h[2].toLowerCase()!=='m'?.3048:1);
    if(metres>=1&&metres<=25)style.lampHeight=metres;
  }
  return {country,style};
}

export function regionalStreet(p,frame){
  const [lat,lon]=frame?.coords(p.x,p.z)||[];
  const within=([s,w,n,e])=>lat>=s&&lat<=n&&lon>=w&&lon<=e;
  const known=p.country||frame?.country||'';
  const iso=/^(USA|United States)$/i.test(known)?'US':/^Canada$/i.test(known)?'CA':
    /^(JPN|Japan)$/i.test(known)?'JP':known.toUpperCase();
  const city=cities.find(([code,box])=>(!iso||iso===code)&&within(box));
  // Retain the Bay Area fallback for untagged signals. Avoid using frame.home
  // as a country test since projection.center can also center a foreign city.
  const code=iso||city?.[0]||(within([37,-123,38.5,-121])?'US':within([35,139,36,140])?'JP':'');
  const district=districts.find(([country,box])=>country===code&&within(box));
  return {country:known||code,streetStyle:{...base,...countries[code],...city?.[2],...district?.[2],...p.style}};
}
