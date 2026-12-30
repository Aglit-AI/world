// Raffles Place and downtown approaches. Estimates, not entrance surveys.
// Ho & Hengl (2025), GEDTM30 v1.1, EGM2008, block 115306, modified.
// https://doi.org/10.5281/zenodo.15689805 · https://creativecommons.org/licenses/by/4.0/
// Lower tercile of positive heights within a 15 × 15 window around each
// z14 pixel centre, in decimetres from (36,100) every 8 pixels. Retain
// the western rise while suppressing isolated residual tower returns.
const grade=[
  51,61,118,99,72,65,44,53,77,58,55,65,18,10,10,10,19,
  42,48,77,70,71,67,53,55,70,54,62,74,17,17,17,20,18,
  48,48,61,69,81,80,58,34,36,40,45,79,18,18,18,18,17,
  77,61,78,110,97,83,58,34,42,29,29,35,17,17,18,17,17,
  139,103,107,146,101,89,77,67,44,30,25,15,15,17,18,17,17,
  63,53,76,93,94,86,79,68,49,32,26,16,17,18,17,17,17,
  45,36,62,76,86,79,76,70,54,36,26,20,18,17,17,17,18,
  62,49,62,66,89,86,87,88,62,39,22,20,17,17,17,18,20,
  116,118,67,56,41,49,89,107,65,37,22,20,17,18,18,18,18,
  146,130,90,69,49,47,65,112,70,37,24,22,17,20,20,20,34,
  127,112,94,95,115,90,70,64,48,37,25,24,22,20,20,33,40,
  133,109,96,146,204,148,76,51,39,20,16,16,21,25,33,38,39,
  157,139,111,181,169,138,106,63,42,16,16,16,16,31,40,36,33,
  141,138,123,181,155,126,115,140,89,37,25,18,27,36,39,35,34,
  127,124,131,188,157,114,90,59,40,38,37,34,35,36,33,36,36,
  91,115,199,185,147,71,42,38,38,39,44,38,36,38,37,37,36,
];
const smooth=x=>x>=1?1:x<=0?0:x*x*(3-2*x);

export function applySingaporeGround(raw){
  // Only 14/12918/8133. Keep the National Gallery north of the patch
  // and preserve lower returns along the river and bay.
  for(let y=101;y<220;y++)for(let x=37;x<164;x++){
    const k=y*256+x;
    if(raw[k]<=-96)continue;
    const u=(x-36)/8,v=(y-100)/8,a=u%1,b=v%1;
    const p=Math.floor(v)*17+Math.floor(u);
    const north=grade[p]*(1-a)+grade[p+1]*a;
    const south=grade[p+17]*(1-a)+grade[p+18]*a;
    const regional=(north*(1-b)+south*b)*.1;
    // The interconnected public space above the MRT has three nearby
    // art stops in straitsArt. Keep their approaches on one gentle grade.
    // https://www.ura.gov.sg/-/media/Corporate/Media-Room/2024/Jun/pr24-31a.pdf
    const distance=Math.hypot(Math.max(98-x,x-106,0),Math.max(140-y,y-154,0));
    const park=5.4-.05*(x-102);
    const target=park+(regional-park)*smooth(distance/12)-96;
    const blend=smooth(Math.min(x-36,164-x,y-100,220-y)/29);
    if(raw[k]>target)raw[k]+=(target-raw[k])*blend;
  }
}
