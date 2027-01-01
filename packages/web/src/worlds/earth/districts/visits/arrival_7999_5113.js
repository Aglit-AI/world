// Cathedral Square, Glasgow. OSM way 82117068, OpenFreeMap 20261227.
// Tier 3 inferred stone cornice and slate drip course on the mapped returns.
import {preserved} from '../handmade.js';

const corners = [
  [55.8623303,-4.2359167], [55.8622859,-4.2359849],
  [55.8622315,-4.2359756], [55.8622115,-4.2359255],
  [55.8621692,-4.2355177], [55.8622835,-4.2354789]
];

function eaves(b, cap, {box}) {
  const ring = b.rim[0];
  for (let i=0; i<ring.length; i++) {
    const [x,z] = ring[i], [u,v] = ring[(i+1)%ring.length];
    const length = Math.hypot(u-x,v-z);
    if (length < .15) continue;
    const yaw = -Math.atan2(v-z,u-x);
    const course = (dy,h,depth,colour) =>
      box((x+u)/2,cap+dy,(z+v)/2,length+.04,h,depth,yaw,colour);
    course(-.27,.13,.19,'#997760');
    course(-.17,.07,.29,'#735b4b');
    course(-.08,.11,.43,'#c3a285');
    course(-.005,.04,.49,'#504e4b');
    // Separate projecting stone supports, evenly centred on each facet.
    const count = Math.floor(length/.94);
    for (let j=0; j<count; j++) {
      const t = (j+.5)/count;
      box(x+t*(u-x),cap-.265,z+t*(v-z),.18,.19,.34,yaw,'#b39376');
    }
  }
  return false; // Keep the engine's roof surface.
}

export function apply(data, frame, key, i, j) {
  if (i!==7999 || j!==5113) return;
  const points = corners.map(([lat,lon]) => frame.position(lat,lon));
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    if (b.rim?.length!==1 || preserved(b) || b.authored || b.edited ||
        b.campusArt || b.model || b.profile || b.heritage || b.residence ||
        b.name || b.owner || b.claimed || b.interior || b.entry || b.entryId ||
        b.plan || b.openings?.length || b.doors?.length || b.outlets?.length ||
        b.part || b.lift || b.tiered || b.stepped || b.fittings?.length ||
        b.shape || b.roofHeight || b.roofEvidence || b.roofPhoto ||
        b.metadata?.roofShape || b.metadata?.roofMaterial ||
        b.detailTier<=3 || b.coverageTier<=3 || !(b.height>=4)) continue;
    const ring = b.rim[0];
    if (!points.every(([x,z]) => ring.some(([u,v]) => Math.hypot(x-u,z-v)<1.25))) continue;
    // No wall overrides. Keep the original window and door renderer.
    b.campusArt = {streetEdges:new Set(), roof:eaves};
    b.protected = true;
    return;
  }
}
