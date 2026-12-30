// Broad city mix for fictional traffic, never a person's identity. The three
// non-overlapping QuickFacts "alone" percentages are White, Black and Asian.
// All remaining responses use the whole palette. Hispanic origin overlaps
// the above and is not an additional slice. City residents are an imperfect
// proxy for riders. Wardrobe and hairstyles are separate art direction.
// https://www.census.gov/quickfacts/fact/table/{place}/
const cities={
  sf:[39.1,5,35.2,'sanfranciscocitycalifornia'],
  oakland:[29.6,20.2,15.8,'oaklandcitycalifornia'],
  berkeley:[52.2,7.9,20.5,'berkeleycitycalifornia'],
  paloAlto:[45.7,1.8,38.1,'paloaltocitycalifornia'],
  sanJose:[25.1,2.9,39.5,'sanjosecitycalifornia'],
  NYC:[33.8,21.9,14.7,'newyorkcitynewyork']
};
const styles={
  sf:['field grove coast cove','#31536b #c2643e #47847f #7e697f','sweep tail bob curls'],
  berkeley:['varsity grove studio field','#314875 #c28b2c #47706a #964845','curls knot tail fringe'],
  oakland:['studio varsity field coast','#21746f #a64e46 #506083 #d19844','braid curls knot part'],
  paloAlto:['coast field studio blazer','#3a6270 #667580 #92424b #a89373','part tail sweep bob'],
  sanJose:['grove studio varsity coast','#266789 #4a917e #9d6550 #4d456e','low lob sweep part'],
  NYC:['field blazer studio cove','#222c3a #59474e #877762 #2b5260','part curls braid knot'],
  GB:['blazer field grove studio','#313349 #764455 #356057 #836350','low part bob curls'],
  JP:['studio blazer field coast','#2a3f7a #656158 #365367 #415568','fringe bob part low'],
  Kyoto:['dawn coast studio','#e8dfcd #303949 #728071 #824936','knot sweep lob tail'],
  KR:['studio cove blazer varsity','#26303b #d8c8b1 #546478 #987a79','part low fringe lob'],
  HK:['studio blazer grove coast','#2b415a #658486 #986154 #ccc0ab','sweep part bob tail'],
  DE:['field studio cove','#31414f #946938 #376a63 #834347','part curls low knot'],
  warm:['dawn coast grove','#e4d7ba #518898 #967051 #477661','tail sweep knot curls'],
  global:['field varsity coast studio grove blazer cove','#147a87 #bc4f37 #e3a234 #354e78 #36805c #824872 #d1c4ab #845942 #4465a6','curls bob sweep tail part braid lob knot fringe low']
};
const tones=['#59382c','#754733','#995b41','#b97855','#c88b68','#e2a780','#edbb93','#f4c599','#f3c9ab','#f6d2bd'];
const hairColors=['#27222e','#402937','#211923','#9a533a','#48302c','#33263e','#b48a54','#868084'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const word=s=>pick(s.split(' '));
export function wardrobeKey(region){
  const {area,code,taxi}=region||{};
  if(taxi==='NY')return 'NYC';
  if(Object.hasOwn(styles,area))return area;
  if(Object.hasOwn(styles,code))return code;
  if(['Bangkok','Dubai','Taipei','phoenix'].includes(area)||code==='SG')return 'warm';
  return 'global';
}
// Art direction only. Centres index the palette above, with overlapping
// variation and a full-palette draw everywhere. Unknown locales stay mixed.
const paletteCentre=new Map();
for(const [centre,countries] of [
  [2,'AO BF BJ BI CD CF CG CI CM GA GH GM GN GW KE LR ML MR MW MZ NE NG RW SD SL SN SO SS TD TG TZ UG ZM ZW HT JM'],
  [3,'BD BW DJ ER ET FJ GY IN LK MG MV NA PG PK SR TT ZA'],
  [4,'AE AF BH BN BO BR CO CV DO EC EG GT HN ID IQ KH KW LA MA MM MX MY NI NP OM PA PE PH QA SA SV TH VE YE'],
  [5,'AL AM AR AZ CL CR CY DZ GE GR IL IR JO LB LY MT SG SY TN TR UY VN'],
  [6,'AU BG CA CN ES FR HK IT JP KR KZ MN MO NZ PT RO RS TW US'],
  [7,'AT BE BY CH CZ DE DK EE FI GB HR HU IE IS LT LV NL NO PL RU SE SI SK UA']
])for(const code of countries.split(' '))paletteCentre.set(code,centre);

export function trafficLook(key,code){
  // Mix broad, overlapping art palettes at the population level. Every
  // skin tone remains possible in every city. No race field on characters.
  const city=cities[key];
  let tone=pick(tones);
  if(city&&Math.random()<.76){
    const [w,b,a]=city;
    const weights=tones.map((_,i)=>1-(w+b+a)/100+
      (w*Math.max(0,i-3)/2.1+b*Math.max(0,6-i)/2.1+a*Math.max(0,5-Math.abs(6-i))/2.4)/100);
    let draw=Math.random()*weights.reduce((x,y)=>x+y,0);
    tone=tones[weights.findIndex(value=>(draw-=value)<0)]||tone;
  }
  if(!city&&paletteCentre.has(code)&&Math.random()<.7){
    const sample=paletteCentre.get(code)+(Math.random()+Math.random()+Math.random()-1.5)*3.6;
    tone=tones[Math.max(0,Math.min(tones.length-1,Math.round(sample)))];
  }
  const [coats,tops,cuts]=Math.random()<.22?styles.global:styles[key];
  const hair=Math.random()<.62&&['JP','Kyoto','KR','HK','sanJose'].includes(key)?
    pick(['#211923','#27222e','#382522','#44312d']):pick(hairColors);
  return {skin:tone,hair,coat:word(coats),cut:word(cuts),top:word(tops)};
}
