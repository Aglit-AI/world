// map-ref: cal-evans-west. The roof well ends above F8, over enclosed
// lower floors. Reuse the district's shell fit without mounting the rooms.
import {coversJacobs,jacobsCutout} from '../../../../../berkeley/jacobsPlan.js';
import {unionSite,unionYaw,garageRamp} from '../../../../../berkeley/sproulFootprints.js';
import {dining,unionDoor} from '../../../../../berkeley/mlkPlan.js';
import {evansFaces} from '../../../../../berkeley/fittedHall.js';

const sillX=-20.80146,sillZ=-168.67765,c=.96177,s=.273857;
const {west,east,side,bay}=evansFaces();
// Ground slab perimeter from teachingPlan and sheet, in west-sill metres.
// [east start, east end, south edge, north edge]. Only the lobby reaches
// the sill. The south classrooms start later than the northern row, and
// the east row stops short of both corners. Keep those recesses uncut.
const bands=[
  // fittedHall.expand: west podium bays 2,3,5,6 (zero-based).
  // Each is solid below the lights, from 3.26 m outside the west
  // door plane through to the room. Cut the soil in that masonry
  // too, or the slope appears through the 4 m deep window reveals.
  // Stop 2 mm inside the exterior outline. Preserve the central bay,
  // outdoor stair, beds and ground sampler. No cut under open air.
  [-3.258,west,-2.5*bay+.002,-.5*bay-.002],
  [-3.258,west,.5*bay+.002,2.5*bay-.002],
  [0,west,-3.8,3.8],
  [west,6,-2.5*bay,2.5*bay],
  [6,17,-22,side-.2],
  [17,32,-side+.2,side-.2],
  [32,east-.2,-22,22]
];

// Stanley Hall · survey slot 48. Keep both meshes beneath the decks
// open, including the sunken B1 terrace between the two south wings.
const stanleyBands=[[9,22.1,12,39.66],[22.1,40.34,12,44.97],
  [24.48,34.08,44.97,55],[40.34,51,12,57.32]];
const stanleyLength=Math.hypot(54,16.6);
// MLK over Lower Sproul. Only the F1 slab in buildDining owns this
// cut, including the stair and double-height opening. Its coordinates
// are depth west from the Upper Sproul sill and lateral toward Bancroft.
// Static paving and soil must respect the footprint before room streaming.
const [mlkX,mlkZ]=unionSite(0,unionDoor),mc=Math.cos(unionYaw),ms=Math.sin(unionYaw);
const [rampX,rampZ]=unionSite((garageRamp.west+garageRamp.east)/2,(garageRamp.north+garageRamp.south)/2);
const rampW=(garageRamp.east-garageRamp.west)/2,rampD=(garageRamp.south-garageRamp.north)/2;
const mlkMounted={value:0};
export function trackMlkSlab(group){
  // Count mounted copies across handoff. Neither camera nor player floor
  // controls the terrain, so the F2 balcony sees the mounted F1 tables.
  group.addEventListener('added',()=>{mlkMounted.value++});
  group.addEventListener('removed',()=>{mlkMounted.value--});
}
// Durant Hall 28. Cavagnero ground plan (2010 renovation), west path 1367.
// Ground survey delta = north*(-6.9,-24.6)/L + depth*(24.6,-6.9)/L.
// Shared footprints for the landscape, outer terrain, mounted slabs and map.
// Only the enclosed conference room is scenery. Do not extend through the sill.
export const durantAreas=[
  ['1','Entry',-1.67,1.67,0,7.9],
  ['cross','Main hall',-1.67,1.67,7.9,12.35],
  ['2','Reception',-1.67,1.67,12.35,16.75],
  ['landing','Stair lobby',-6.87,-1.67,7.9,12.35],
  ['north','North passage',1.67,6.63,5.62,7.9],
  ['near','West stair',-10.95,-6.87,7.9,9.2],
  ['far','East stair',-10.95,-6.87,11.05,12.35],
  ['conference','Conference room',-10,-1.67,12.35,19.55]
];
// Only the fitted west entry at Hearst Gym. Both survey terrain passes
// share this switch. Keep the exterior hillside when the room retires.
let gym;
const gymActive={value:0};
export function gymSlab(door,half,depth){
  gym={x:door.x,z:door.z,nx:Math.sin(door.normal),nz:Math.cos(door.normal),half,depth};
}
export function trackGymSlab(group){
  group.addEventListener('added',()=>{gymActive.value++});
  group.addEventListener('removed',()=>{gymActive.value--});
}
function gymCut(localXZ,shader){
  if(!gym||!shader)return '';
  shader.uniforms.uGymSlabs=gymActive;
  shader.fragmentShader='uniform float uGymSlabs;\n'+shader.fragmentShader;
  const {x,z,nx,nz,depth,half}=gym;
  return `if(uGymSlabs>0.5){
    vec2 deltaGym=(${localXZ})-vec2(${x},${z});
    vec2 faceGym=vec2(${nx},${nz});
    float intoGym=-dot(deltaGym,faceGym);
    if(intoGym>=0. && intoGym<=${depth.toFixed(4)} &&
       abs(dot(deltaGym,vec2(-faceGym.y,faceGym.x)))<=${half.toFixed(4)}) discard;
  }`;
}
const durantActive={value:0};
export function trackDurantSlab(group){
  let active=false;
  const mount=()=>{if(!active){active=true;durantActive.value++}};
  const retire=()=>{if(active){active=false;durantActive.value--}};
  group.addEventListener('added',mount);
  group.addEventListener('removed',retire);
  if(group.parent)mount();
  return ()=>{
    retire();
    group.removeEventListener('added',mount);
    group.removeEventListener('removed',retire);
  };
}
function belowDurant(x,z){
  const dx=x+212.7,dz=z-91.6;
  if(Math.abs(dx)>24||Math.abs(dz)>24)return false;
  const len=Math.hypot(6.9,24.6);
  const n=(-6.9*dx-24.6*dz)/len,d=(24.6*dx-6.9*dz)/len;
  return durantAreas.some(([,,l,r,a,b])=>n>=l&&n<=r&&d>=a&&d<=b);
}
function durantCut(localXZ,shader){
  if(!shader)return '';
  shader.uniforms.uDurantSlabs=durantActive;
  shader.fragmentShader='uniform float uDurantSlabs;\n'+shader.fragmentShader;
  const spans=durantAreas.map(([,,l,r,a,b])=>
    `(dn>=${l.toFixed(3)} && dn<=${r.toFixed(3)} && dd>=${a.toFixed(3)} && dd<=${b.toFixed(3)})`);
  return `if(uDurantSlabs>0.5){
    vec2 deltaDurant=(${localXZ})-vec2(-212.7,91.6);
    vec2 northDurant=normalize(vec2(-6.9,-24.6));
    float dn=dot(deltaDurant,northDurant);
    float dd=dot(deltaDurant,vec2(-northDurant.y,northDurant.x));
    if(${spans.join(' || ')}) discard;
  }`;
}
// The clinic registers the same footprint used by its permanent floor.
const clinic={x:0,z:0,nx:0,nz:0,half:0,depth:0};
export function clinicSlab(x,z,nx,nz,half,depth){
  Object.assign(clinic,{x,z,nx,nz,half,depth});
}
// McCone's permanent structural deck (mcconeExterior.structure).
// Project rim vertex 6 onto the 5–7 facade, then follow the taper
// just inside both slab edges. Keep the plaza and ramp outside.
const mcconeX=-155.190182,mcconeZ=-192.667110,mcconeLength=Math.hypot(26.8,8);
function belowMccone(x,z){
  const dx=x-mcconeX,dz=z-mcconeZ;
  if(Math.abs(dx)>39||Math.abs(dz)>78)return false;
  const west=(-26.8*dx+8*dz)/mcconeLength,north=(-8*dx-26.8*dz)/mcconeLength;
  return north>=0&&north<=74.8&&west>=-16.84+.002*north&&west<=11.03;
}
export function belowFloor(x,z){
  const ax=x-rampX,az=z-rampZ;
  if(Math.abs(mc*ax-ms*az)<rampW&&Math.abs(ms*ax+mc*az)<rampD)return true;
  if(belowMccone(x,z))return true;
  if(clinic.half&&Math.abs(x-clinic.x)<12&&Math.abs(z-clinic.z)<12){
    const a=x-clinic.x,b=z-clinic.z,d=-a*clinic.nx-b*clinic.nz;
    if(d>=0&&d<=clinic.depth&&Math.abs(a*clinic.nz-b*clinic.nx)<=clinic.half)return true;
  }
  if(gym&&Math.abs(x-gym.x)<14&&Math.abs(z-gym.z)<14){
    const dx=x-gym.x,dz=z-gym.z,d=-dx*gym.nx-dz*gym.nz;
    if(d>=0&&d<=gym.depth&&Math.abs(dz*gym.nx-dx*gym.nz)<=gym.half)return true;
  }
  if(belowDurant(x,z))return true;
  if(Math.abs(x+68.1)<65&&Math.abs(z+260.5)<37){
    const u=x+68.1,v=z+260.5;
    const n=(-5.3*u-18.4*v)/davisLength,d=(18.4*u-5.3*v)/davisLength;
    if(davisEast.value>0&&n>=6.356&&n<=8.796&&d>=60&&d<=62.52)return true;
    if(davisSouth.value>0&&n>=-11&&n<=18&&d>=2&&d<=60)return true;
    if(davisBands.some(([l,r,a,b])=>n>=l&&n<=r&&d>=a&&d<=b))return true;
  }
  if(Math.abs(x-mlkX)<60&&Math.abs(z-mlkZ)<60){
    const d=-mc*(x-mlkX)+ms*(z-mlkZ),v=ms*(x-mlkX)+mc*(z-mlkZ);
    if(d>=dining.near&&d<=dining.far&&v>=dining.north&&v<=dining.south)return true;
  }
  if(x>109&&x<180&&z>-245&&z<-170){
    const u=((x-110)*54-(z+228.3)*16.6)/stanleyLength;
    const v=((x-110)*16.6+(z+228.3)*54)/stanleyLength;
    if(stanleyBands.some(([l,r,n,s])=>u>=l&&u<=r&&v>=n&&v<=s))return true;
  }
  if(coversJacobs(x,z))return true;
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
// Birge survey edge 1. Only discard below a mounted slab, respecting
// the northeast return and the open approach outside the north doors.
const birgeMounted={value:0};
export function trackBirgeSlab(group){
  group.addEventListener('added',()=>{birgeMounted.value++});
  group.addEventListener('removed',()=>{birgeMounted.value--});
}
function birgeCut(localXZ,shader){
  if(!shader)return '';
  shader.uniforms.uBirgeSlabs=birgeMounted;
  shader.fragmentShader='uniform float uBirgeSlabs;\n'+shader.fragmentShader;
  return `if(uBirgeSlabs>0.5){
    vec2 deltaBirge=(${localXZ})-vec2(39.95,-29.5);
    vec2 axisBirge=normalize(vec2(22.1,-6.2));
    float xBirge=dot(deltaBirge,axisBirge);
    float dBirge=dot(deltaBirge,vec2(-axisBirge.y,axisBirge.x));
    if(xBirge>=-10.8 && xBirge<=24.6 && dBirge>=max(0.,(xBirge-11.48)*.047+.02) && dBirge<=29.8) discard;
  }`;
}
export function floorCutout(localXZ,shader){
  if(shader){
    shader.uniforms.uMlkSlabs=mlkMounted;
    shader.fragmentShader='uniform float uMlkSlabs;\n'+shader.fragmentShader;
  }
  const mlk=shader?`
    if(uMlkSlabs>0.5){
      vec2 relMlk=(${localXZ})-vec2(${mlkX},${mlkZ});
      float depthMlk=dot(relMlk,vec2(-${mc},${ms}));
      float sideMlk=dot(relMlk,vec2(${ms},${mc}));
      if(depthMlk>=${dining.near.toFixed(4)} && depthMlk<=${dining.far.toFixed(4)} &&
         sideMlk>=${dining.north.toFixed(4)} && sideMlk<=${dining.south.toFixed(4)}) discard;
    }`:'';

  const spans=bands.map(band=>{
    const [lo,hi,left,right]=band.map(value=>value.toFixed(6));
    return `(eastFloor>=${lo} && eastFloor<=${hi} &&
             northFloor>=${left} && northFloor<=${right})`;
  });
  // Moffitt's surveyed hillside climbs through the F3 approach and
  // crosses both lower floors. Omit soil under the permanent plate only.
  // All door apertures are cut in district geometry, independent of this.
  return `{
    vec2 coneDelta=(${localXZ})-vec2(${mcconeX},${mcconeZ});
    vec2 coneAxis=normalize(vec2(-26.8,8.));
    float coneWest=dot(coneDelta,coneAxis);
    float coneNorth=dot(coneDelta,vec2(-coneAxis.y,coneAxis.x));
    if(coneNorth>=0. && coneNorth<=74.8 && coneWest>=-16.84+.002*coneNorth && coneWest<=11.03) discard;
    vec2 rampDelta=(${localXZ})-vec2(${rampX},${rampZ});
    if(abs(dot(rampDelta,vec2(${mc},-${ms})))<${rampW.toFixed(4)} &&
       abs(dot(rampDelta,vec2(${ms},${mc})))<${rampD.toFixed(4)}) discard;
    ${mlk}
    ${birgeCut(localXZ,shader)}
    ${gymCut(localXZ,shader)}
    ${durantCut(localXZ,shader)}
    ${davisCut(localXZ,shader)}
    ${jacobsCutout(localXZ)}
    ${clinic.half?`
      vec2 mcDelta=(${localXZ})-vec2(${clinic.x},${clinic.z});
      vec2 mcNormal=vec2(${clinic.nx},${clinic.nz});
      float mcDepth=-dot(mcDelta,mcNormal);
      if(mcDepth>=0. && mcDepth<=${clinic.depth.toFixed(3)} &&
        abs(dot(mcDelta,vec2(mcNormal.y,-mcNormal.x)))<=${clinic.half}) discard;
    `:''}
    vec2 shDelta=(${localXZ})-vec2(110.,-228.3);
    vec2 shLocal=vec2(dot(shDelta,vec2(54.,-16.6)),dot(shDelta,vec2(16.6,54.)))/length(vec2(54.,16.6));
    if(${stanleyBands.map(([l,r,n,s])=>
      `(shLocal.x>=${l.toFixed(3)} && shLocal.x<=${r.toFixed(3)} && shLocal.y>=${n.toFixed(3)} && shLocal.y<=${s.toFixed(3)})`).join(' || ')}) discard;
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

// Davis Hall 13. Cut only below the permanent west passage and the
// lower laboratory deck seen through its glazing. Keep the path outside.
const davisLength=Math.hypot(18.4,5.3),davisSlabs={value:0}
const davisBands=[[-1.65,1.65,0,2],[-1.65,10.6,2,4.5],[-10,10.6,4.5,26.4]]
// Keep the old west-only cut until the expanded south wing is mounted.
const davisSouth={value:0},davisEast={value:0}
export function trackDavisSlab(frame,south=false,east=false){
  let active=false
  function attach(){if(!active){active=true;davisSlabs.value++;if(south)davisSouth.value++;if(east)davisEast.value++}}
  function detach(){if(active){active=false;davisSlabs.value--;if(south)davisSouth.value--;if(east)davisEast.value--}}
  frame.addEventListener('added',attach)
  frame.addEventListener('removed',detach)
  if(frame.parent)attach()
}
function davisCut(localXZ,shader){
  if(!shader)return ''
  shader.uniforms.uDavisSlabs=davisSlabs
  shader.uniforms.uDavisSouth=davisSouth
  shader.uniforms.uDavisEast=davisEast
  shader.fragmentShader='uniform float uDavisSlabs,uDavisSouth,uDavisEast;\n'+shader.fragmentShader
  const spans=davisBands.map(([l,r,a,b])=>
    `(nDavis>=${l.toFixed(3)} && nDavis<=${r.toFixed(3)} && dDavis>=${a.toFixed(3)} && dDavis<=${b.toFixed(3)})`)
  return `if(uDavisSlabs>0.5){
    vec2 deltaDavis=(${localXZ})-vec2(-68.1,-260.5);
    vec2 axisDavis=normalize(vec2(18.4,-5.3));
    float nDavis=dot(deltaDavis,vec2(axisDavis.y,-axisDavis.x));
    float dDavis=dot(deltaDavis,axisDavis);
    if(uDavisEast>0.5 && nDavis>=6.356 && nDavis<=8.796 && dDavis>=60. && dDavis<=62.52) discard;
    if(uDavisSouth>0.5 && nDavis>=-11. && nDavis<=18. && dDavis>=2. && dDavis<=60.) discard;
    if(${spans.join(' || ')}) discard;
  }`
}
