// Seoul Plaza and its civic approaches. Adapted from Yufeng Ho & Tom Hengl,
// GEDTM30 v1.1 (2025), https://doi.org/10.5281/zenodo.15689805
// CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
// 20250611 EGM2008 grid. Median of a 15 × 15 window of z14 samples,
// rounded to metres every eight pixels from 13970/6344 (176,136).
// The wide window suppresses isolated rooftop and courtyard returns.
const grades=[
  34,32,32,31,31,30,31,29,25,26,34,36,35,30,26,28,
  33,30,32,33,33,33,34,26,24,28,29,32,34,30,27,32,
  36,35,34,36,36,34,30,26,28,28,28,27,30,28,28,31,
  41,39,40,41,42,40,33,32,33,28,28,30,33,29,30,30,
  45,45,43,44,43,40,36,36,37,31,30,31,32,30,32,31,
  45,46,46,45,41,39,33,34,36,32,31,31,30,31,31,29,
  41,43,44,41,39,36,33,31,28,28,29,30,30,33,30,28,
  38,38,37,37,36,34,33,30,28,29,30,30,30,31,31,30,
  37,36,35,34,32,32,31,30,31,40,35,31,28,27,31,34,
  37,36,36,35,33,32,31,30,34,40,40,36,29,26,36,38,
  41,40,39,36,35,31,31,34,37,40,41,38,32,31,39,38,
  44,45,42,38,32,28,31,40,40,40,39,35,32,31,38,40,
  39,41,40,37,34,32,34,36,40,40,39,35,32,31,39,43,
  41,40,40,39,36,36,35,37,40,39,40,38,34,36,38,43,
  46,41,40,38,35,34,36,38,39,38,38,38,36,37,35,41,
];
function smooth(t){
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
// OpenFreeMap 20261227, © OpenStreetMap contributors. Seoul Plaza
// w370019676, library r10757525, new City Hall w198561926.
// https://english.visitseoul.net/City-Hall-Area/Seoul-Plaza_/1538
// South view, Newsis 2020-07-11 https://www.munhwa.com/article/11193429
// The lawn and library forecourt meet across a continuous paved apron.
// Terrarium rises from 35 m on the lawn to 47 m on the office block.
// The DTM itself has a 23 m pit in the glazed hall. Use an estimated
// gentle fall between the west approach (31.5 m) and lawn (29.3 m),
// keeping a common building datum. No surveyed kerbs or sill heights.
export function applySeoulPlazaGround(raw,column=13970){
  const offset=(column-13970)*256;
  for(let y=137;y<248;y++)for(let x=Math.max(offset,177);x<Math.min(offset+256,296);x++){
    const k=y*256+x-offset;
    if(raw[k]<=-96)continue;
    const u=(x-176)/8,v=(y-136)/8,i=Math.floor(u)+16*Math.floor(v);
    const a=u%1,b=v%1;
    const north=grades[i]*(1-a)+grades[i+1]*a;
    const south=grades[i+16]*(1-a)+grades[i+17]*a;
    const regional=north*(1-b)+south*b;
    const distance=Math.hypot(Math.max(219-x,x-246,0),Math.max(181-y,y-210,0));
    const apron=31.5-2.2*smooth((y-194)/17);
    const target=apron+(regional-apron)*smooth(distance/20);
    const edge=Math.min(x-176,296-x,y-136,248-y);
    raw[k]+=(target-96-raw[k])*smooth(edge/32);
  }
}
