import {LY,xyz,data} from '../objects/models.js';

// Present-day comoving distance from Earth, not a physical wall.
// https://www.nasa.gov/science-research/astrophysics/how-big-is-space-we-asked-a-nasa-expert-episode-61/
export const HORIZON=46e9*LY;
let beacons,beaconLoad;
// NASA HEASARC: 2MASS Redshift Survey, cz > 900 km/s (43,208 rows),
// https://heasarc.gsfc.nasa.gov/W3Browse/all/twomassrsc.html
// plus 8,231 AGN/quasars with unflagged 0.1 < z < 7 in Véron-Cetty & Véron
// https://heasarc.gsfc.nasa.gov/w3browse/galaxy-catalog/veroncat.html
// Include z >= 4, otherwise sample 1 in 23 by SHA-256 name prefix (32 bits).
// Distances integrate c/H(z) in flat LCDM (Planck 2018 H0 67.4, Om .315).
// Redshift distances are estimates, especially for nearby objects.
// This field belongs to the distant chart, not the per-frame orbital solver.
// J2000 Cartesian positions in millions of light-years, Sun at the origin.
function record([id,x,y,z]){
  return {id,center:xyz(x,y,z).multiplyScalar(1e6*LY),galaxy:true};
}
export async function loadBeacons(signal){
  if(beacons)return beacons;
  beaconLoad??=data('beacons',signal).then(rows=>beacons=rows.map(record))
    .finally(()=>{beaconLoad=null;});
  return beaconLoad;
}
export async function loadGalaxies(signal){
  const rows=await data('universe',signal);
  if(signal.aborted)return [];
  // Spread decoding across frames when the full chart is open. The
  // camera and minimap use only the tiny beacon subset.
  for(let start=0;start<rows.length;start+=4000){
    if(signal.aborted)return [];
    for(let i=start;i<Math.min(start+4000,rows.length);i++)rows[i]=record(rows[i]);
    if(start+4000<rows.length)await new Promise(resolve=>requestAnimationFrame(resolve));
  }
  return rows;
}
