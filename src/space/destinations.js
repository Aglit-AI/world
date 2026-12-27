import {moons,supported} from './moons.js';
// Small catalog shared by the two maps. Keep Three and the flight code out of Earth Map.
// NASA Exoplanet Archive pscomppars: ICRS degrees, pc, Earth radii/masses,
// AU, period (days), conjunction (BJD), inclination (degrees). Includes inferred values.
export const worlds=[
  ["Proxima Centauri b",217.3934657,-62.6761821,1.30119,1.02,1.055,0.04848,11.18465,2457897.9,null],
  ["Ross 128 b",176.9376036,0.7992898,3.37454,1.11,1.4,0.0496,9.8658,null,null],
  ["Teegarden's Star b",43.2691449,16.8649024,3.83078,1.05,1.16,0.0259,4.90634,null,null],
  ["TRAPPIST-1 d",346.6263919,-5.0434618,12.42988881,0.788,0.388,0.02227,4.049219,2457670.1463014,89.896],
  ["TRAPPIST-1 e",346.6263919,-5.0434618,12.42988881,0.92,0.692,0.02925,6.101013,2457660.3676621,89.793],
  ["TRAPPIST-1 f",346.6263919,-5.0434618,12.42988881,1.045,1.039,0.03849,9.20754,2457671.3737299,89.74],
  ["TRAPPIST-1 g",346.6263919,-5.0434618,12.42988881,1.129,1.321,0.04683,12.352446,2457665.3628439,89.742],
  ["TOI-700 d",97.0957165,-65.5786149,31.1265,1.145,1.58,0.1642,37.423457,2460763.01612,89.83],
  ["TOI-700 e",97.0957165,-65.5786149,31.1265,0.919,0.718,0.1336,27.810124,2460772.46343,89.89],
  ["Kepler-1649 c",292.5029676,41.8299933,92.1913,1.06,1.2,0.0649,19.53527,2455410.9777,89.339],
  ["Kepler-186 f",298.652736,43.9549884,177.594,1.17,1.71,0.432,129.9441,2455789.494,89.96],
  ["Kepler-442 b",285.3666029,39.2800704,365.965,1.34,2.36,0.409,112.3053,2455849.5578,89.94]
];

// EMBERS, doi:10.5281/zenodo.22788059, p_rsg > 0.7. Top ten by
// 10**(luminosity_median/2)*(5772/temperature_median)**2. These are
// candidate sources and can be blends. Distances assigned by host galaxy:
// NGC 3034 (M82, ~12 Mly), NGC 4536 (arXiv:1806.02900), NGC 4038 (AJ 136, 1482), NGC 4258 (ApJL 886, L27).
// RSG_ID (display punctuation), ICRS degrees, host pc, inferred solar radii.
export const giants=[
  ["NGC 4536-1-0-70",188.61351343,2.18761837,15800000,3992],
  ["NGC 4038-0-1-122",180.47872541,-18.88092598,22300000,3895],
  ["NGC 4038-0-2-87",180.4602886,-18.87265082,22300000,3699],
  ["NGC 4038-0-2-102",180.4806804,-18.87793765,22300000,3574],
  ["NGC 4038-0-2-64",180.46286621,-18.87473646,22300000,3472],
  ["NGC 3034-0-7-11",148.9711375,69.68009862,3680000,3454],
  ["NGC 4258-1-5-11",184.67420138,47.31253248,7576000,3383],
  ["NGC 4536-1-0-316",188.61190743,2.18880325,15800000,3328],
  ["NGC 4536-1-0-755",188.61222968,2.18926364,15800000,3253],
  ["NGC 4258-1-1-6",184.79294278,47.32130542,7576000,3219]
];

export function fillDestinations(select,t,value){
  function group(title,rows){
    const group=document.createElement('optgroup');
    group.label=title;
    for(const [id,caption] of rows)if(value(id)!==-1)group.append(new Option(caption,value(id)));
    if(group.childElementCount)select.append(group);
  }
  const local=['Sun','Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune'];
  group(t('space.solar','Solar System'),local.map(id=>[id,t('space.'+id,id)]));
  for(const parent of new Set(moons.map(m=>m.parent))){
    group(t('space.moons','Moons of {planet}',{planet:t('space.'+parent,parent)}),
      moons.filter(m=>m.parent===parent&&supported(m)).map(m=>[m.id,t('space.'+m.id,m.id)]));
  }
  group(t('space.earthSize','Earth-sized planets'),worlds.map(([id,,,,r])=>[id,id+' · ≈'+Number(r.toFixed(2))+' R⊕']));
  group(t('space.giants','EMBERS · 10 largest candidate stars'),giants.map(([id,,,,r])=>[id,id+' · ≈'+r+' R☉']));
}
