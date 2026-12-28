// map-ref: cal-evans-west. The roof well ends above F8, over enclosed
// lower floors. Reuse the district's shell fit without mounting the rooms.
import {evansFaces} from './fittedHall.js';

const sillX=-20.80146,sillZ=-168.67765,c=.96177,s=.273857;
const {west,east,side,bay}=evansFaces();
// Ground slab perimeter from teachingPlan and sheet, in west-sill metres.
// [east start, east end, south edge, north edge]. Only the lobby reaches
// the sill. The south classrooms start later than the northern row, and
// the east row stops short of both corners. Keep those recesses uncut.
const bands=[
  [0,west,-3.8,3.8],
  [west,6,-2.5*bay,2.5*bay],
  [6,17,-22,side-.2],
  [17,32,-side+.2,side-.2],
  [32,east-.2,-22,22]
];

export function belowFloor(x,z){
  // Main Stacks · open circular stair below the patio.
  if((x+107.21)**2+(z+80.62)**2<5.76**2)return true;
  const dx=x-sillX,dz=z-sillZ;
  if(Math.abs(dx)>44||Math.abs(dz)>44)return false;
  const north=-s*dx-c*dz,inward=c*dx-s*dz;
  for(const [lo,hi,left,right] of bands){
    if(inward>=lo&&inward<=hi&&north>=left&&north<=right)return true;
  }
  return false;
}

// Cut both terrain meshes at the same boundaries as the planting mask.
// Moving even a single survey corner would change the stair approach.
export function floorCutout(localXZ){
  const spans=bands.map(band=>{
    const [lo,hi,left,right]=band.map(value=>value.toFixed(6));
    return `(eastFloor>=${lo} && eastFloor<=${hi} &&
             northFloor>=${left} && northFloor<=${right})`;
  });
  // Moffitt's surveyed hillside climbs through the F3 approach and
  // crosses both lower floors. Omit soil under the permanent plate only.
  // All door apertures are cut in district geometry, independent of this.
  return `{
    vec2 gardnerWell=(${localXZ})-vec2(-107.21,-80.62);
    if(dot(gardnerWell,gardnerWell)<33.1776) discard;
    vec2 mf=(${localXZ})-vec2(-274.15,-27.4);
    vec2 mp=vec2(dot(mf,vec2(29.3,-8.)),dot(mf,vec2(8.,29.3)))/length(vec2(29.3,8.));
    if(mp.x>-15.2 && mp.x<45.2 && mp.y>-46. && mp.y<0.) discard;
    // Permanent terrace, sloping east bridge and main landing. Their
    // outer edges meet the survey. Retain the ground beyond those edges.
    if(mp.x>=45.2 && mp.x<53.2 && mp.y>-43. && mp.y<-13.) discard;
    if(mp.x>=53.2 && mp.x<56.7 && abs(mp.y+15.3)<1.5) discard;
    if(mp.y>=0. && mp.y<2.6 && abs(mp.x-9.32)<3.75) discard;
    vec2 deltaFloor=(${localXZ})-vec2(${sillX},${sillZ});
    float northFloor=dot(deltaFloor,vec2(-${s},-${c}));
    float eastFloor=dot(deltaFloor,vec2(${c},-${s}));
    if(${spans.join(' || ')}) discard;
  }`;
}
