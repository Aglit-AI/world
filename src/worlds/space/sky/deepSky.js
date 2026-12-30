// Approximate centres of observed fields, not solid surfaces. Equatorial
// right ascension (h m s), signed declination (deg arcmin arcsec), distance
// in light-years. Projected from the observer, including off-Sun parallax.
import {xyz,LY} from '../objects/models.js';

function nebula(id,h,m,s,deg,arcmin,arcsec,ly){
  const ra=(h+m/60+s/3600)*Math.PI/12;
  const dec=(deg+Math.sign(deg)*(arcmin/60+arcsec/3600))*Math.PI/180;
  const c=Math.cos(dec);
  return {id,nebula:true,center:xyz(c*Math.cos(ra),c*Math.sin(ra),Math.sin(dec)).multiplyScalar(ly*LY)};
}

// Guidance runs before the next HUD projection. Only the handful of
// targets actually drawn on the previous frame may attract steering.
export const visibleDeep=new Set();

export const nebulae=[
  // https://science.nasa.gov/asset/hubble/location-of-the-orion-nebula-details/
  // VLBA parallax 414 ± 7 pc (Menten et al.) https://arxiv.org/abs/0709.0485
  nebula('Orion Nebula',5,35,17,-5,23,27.99,1350),
  // ESA/Hubble field centres and reported distances, numeric metadata only.
  // https://esahubble.org/images/heic1307a/
  nebula('Horsehead Nebula',5,41,.99,-2,27,11.92,1300),
  // https://esahubble.org/images/heic2607a/
  nebula('Crab Nebula',5,34,32.55,22,0,54.81,6500),
  // https://esahubble.org/images/heic1501e/
  nebula('Eagle Nebula',18,18,47.10,-13,51,10.52,7000),
  // https://esahubble.org/images/heic1517a/
  nebula('Lagoon Nebula',18,3,40.44,-24,22,32.15,4500),
  // https://esahubble.org/images/opo9901a/
  nebula('Ring Nebula',18,53,34.87,33,1,41.87,2500),
  // https://esahubble.org/images/opo0432b/
  nebula('Helix Nebula',22,29,40.43,-20,50,22.88,700),
  // https://esahubble.org/images/heic0707a/
  nebula('Carina Nebula',10,44,28.80,-59,35,47.49,7500),
  // https://esahubble.org/images/potm2602c/
  nebula("Cat's Eye Nebula",17,58,33.73,66,37,46.67,4400),
  // https://esahubble.org/images/opo0306e/
  nebula('Dumbbell Nebula',19,59,36.21,22,43,1.37,1200),
  // https://esahubble.org/images/heic2408a/
  nebula('Little Dumbbell Nebula',1,42,19.75,51,34,30.86,3400),
];
