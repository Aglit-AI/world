// Outdoor connections only, in the home survey's metre frame. Centreline
// numbers refer to model.json (© OpenStreetMap contributors, ODbL).
// Entrance photos: https://odac.berkeley.edu/wayfinding/campus-buildings/
// mccone-hall, hesse-hall and evans-hall. Apron widths are estimates.
// Use the terrain itself as the finish so a separate plane cannot cut
// across a diagonal or obstruct the ramp. Do not alter survey elevations.
const links=[
 // Path 0 fans out where the lower Starr flight meets Glade road 264.
 [3.6,[[-182.2,-144.9],[-182.5,-148.8]]],
 [4.9,[[-182.65,-148.8],[-182.72,-149.55]]],
 // Path 170 turns onto the angled library bridge at the end of 214.
 [2.95,[[-193.4,-194.3],[-193.6,-191.5]]],
 // McCone west 510 and the south apron from road 207 via 91/913.
 [2.8,[[-191.1,-234.7],[-182.9,-232.7]]],
 [2.6,[[-179.8,-182.2],[-167.7,-185],[-163,-186.4],[-154.3,-189.3]]],
 [4.4,[[-154.3,-189.3],[-154.15,-188.95]]],
 // From 1269 turn behind the end of the planter, then west onto the
 // ramp. Stop at the toe, not the door. The ramp owns its own contacts.
 [2.2,[[-144.9,-192.6],[-145.6,-195.2],[-146.16,-193.94]]],
 [2.65,[[-154.3,-189.3],[-144.9,-192.6],[-136.8,-195.3]]],
 // Hesse north service court. Path 1324 stops short of the middle bay.
 [4.2,[[-146.1,-270.9],[-141.87,-270.04],[-140.45,-265.25]]],
 // Evans: perpendicular from 797 to the foot of the six west risers.
 // Leave the stairs and their crossfall to fittedHall.
 [4.9,[[-34.48,-164.78],[-26.23,-167.13]]]
];

// Reuse the half-metre lane field for both planting and ground paint.
// Preserve higher priority surfaces (asphalt, water and authored paving).
export function northCampusWalks(lanes,surface,stride,finish){
 for(const [width,path] of links){
  const radius=width/2,pad=radius+2;
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z;
   const left=Math.floor((Math.min(x,a)-pad)*2),right=(Math.max(x,a)+pad)*2;
   const top=Math.floor((Math.min(z,b)-pad)*2),bottom=(Math.max(z,b)+pad)*2;
   for(let j=top;j<=bottom;j++)for(let k=left;k<=right;k++){
    const index=(j+890)*stride+k+1020;
    if(surface[index])continue;
    const u=k*.5-x,v=j*.5-z;
    const t=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz)));
    const depth=radius-Math.hypot(u-dx*t,v-dz*t);
    lanes[index]=Math.max(lanes[index],depth);
    if(depth>=0)surface[index]=finish;
   }
  }
 }
}

// Streamed asphalt otherwise sits 82 mm above the campus fallback.
// Taper the depth bias over two survey cells at the edge of these roads.
function clearance(x,z){
 const west=Math.min(x+202.5,-130-x,z+292.5,-135-z);
 const glade=Math.min(x+192.5,-75-x,z+172.5,-125-z);
 return .082-.07*Math.min(1,Math.max(0,west,glade)/5);
}

// The mesh and wheel probes must use the same diagonal even in the taper.
export function northRoadLift(x,z){
 if(x<=-202.5||x>=-75||z<=-292.5||z>=-125)return .082;
 const a=Math.floor(x/2.5)*2.5,b=Math.floor(z/2.5)*2.5;
 const u=(x-a)/2.5,v=(z-b)/2.5;
 if(!u&&!v)return clearance(x,z);
 return (u+v<=1?clearance(a,b)*(1-u-v):clearance(a+2.5,b+2.5)*(u+v-1))
  +clearance(a+2.5,b)*Math.min(u,1-v)+clearance(a,b+2.5)*Math.min(v,1-u);
}
