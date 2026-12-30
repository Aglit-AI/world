import {moons,supported} from '../astronomy/moons.js';
// Small catalog shared by the two maps. Keep Three and the flight code out of Earth Map.
// Exoplanets are loaded by system from the Milky Way browser.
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
  group(t('space.giants','EMBERS · 10 largest candidate stars'),giants.map(([id,,,,r])=>[id,id+' · ≈'+r+' R☉']));
}
