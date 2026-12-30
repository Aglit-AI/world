// Pathum Wan, Bangkok. Keep the BTS decks above the street instead of
// putting the surrounding road and buildings on the same elevated return.
// Estimated ground, not surveyed entrances, embankments or bridge heights.
// Derived from Ho et al. (2025), GEDTM30 v1.1, EGM2008, CC BY 4.0.
// https://doi.org/10.5281/zenodo.15689805
// https://creativecommons.org/licenses/by/4.0/
// v20250611, source block 98403. Nearest sample at z14 pixel centres.
// Lower tercile of positive elevations in a 25 x 25 pixel window to
// limit residual building bias. Decimetres every 16 pixels starting
// at (32,48). The northern edge stays south of Khlong Saen Saep.
const grade=[
  56,48,54,56,47,40,39,35,32,30,37,33,
  56,51,46,51,48,32,44,36,35,29,28,31,
  29,33,40,70,61,40,50,53,48,29,24,32,
  30,35,53,60,37,41,62,53,48,37,47,48,
  39,36,39,50,49,49,53,58,52,36,29,56,
  46,39,39,47,37,42,32,20,28,30,25,47,
  50,44,51,56,41,41,20,12,19,45,41,40,
  56,51,38,44,46,38,22,12,21,58,46,39
];

export function applyBangkokGround(raw,i,j){
  if(i!==12767||j!==7560)return;
  for(let y=49;y<160;y++)for(let x=33;x<208;x++){
    const k=y*256+x;
    if(raw[k]<=-96)continue;
    const u=(x-32)/16,v=(y-48)/16,a=Math.floor(u),b=Math.floor(v);
    const p=b*12+a,fx=u-a,fy=v-b;
    const north=grade[p]*(1-fx)+grade[p+1]*fx;
    const south=grade[p+12]*(1-fx)+grade[p+13]*fx;
    const target=(north*(1-fy)+south*fy)*.1-96;
    // Lower raised surfaces only. Keep dips, canals and mapped water.
    const t=Math.min(1,Math.min(x-32,208-x,y-48,160-y)/28);
    if(raw[k]>target)raw[k]+=(target-raw[k])*t*t*(3-2*t);
  }
}
