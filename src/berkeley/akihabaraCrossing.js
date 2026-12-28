// © OpenStreetMap contributors, ODbL. Way 321403305, node 3281515348
// v14 (2026-11-19). Kanda Myojin-dori, west arm of signal 103-17.
// Use the rendered carriageway width, not the full kerb approach path.
import {roadPoint} from './roadside.js';

export function akihabaraCrossing({cells},frame){
  const [x,z]=frame.position(35.6996792,139.7711801);
  // Segments belong to the cell of their midpoint. Check both sides of
  // a cell seam and add one observation only, never a second road.
  let owner,best=3.9;
  for(let i=Math.floor((x-24)/128);i<=Math.floor((x+24)/128);i++)
  for(let j=Math.floor((z-24)/128);j<=Math.floor((z+24)/128);j++){
    const part=cells.get(i+','+j);
    if(!part?.roads)continue;
    if(part.roadside?.some(p=>(p.noCrossing||p.crossing)&&Math.hypot(p.x-x,p.z-z)<5))return;
    for(const s of part.roads){
      const [a,b,dx,dz,w]=s;
      if(s[7]||s.deck||!s.road?.drivable||s.road.ramp||s.road.surface==='unpaved'||w<7||w>12)continue;
      // Reject the perpendicular Chuo-dori carriageways and slip roads.
      if(Math.abs(dx)<.04||Math.abs(dz)>.3*Math.abs(dx))continue;
      const t=Math.max(-.5,Math.min(.5,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      const d=Math.hypot(x-a-t*dx,z-b-t*dz);
      if(d<best){best=d;owner=part}
    }
  }
  if(!owner)return;
  // furnish() prefers a live signal point and applies local pole clearance.
  const p=roadPoint({highway:'crossing',crossing:'traffic_signals',
    'crossing:markings':'zebra',tactile_paving:'yes',country:'JP'},x,z);
  (owner.roadside??=[]).push(p);
}
