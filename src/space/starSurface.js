import * as T from 'three';

// Illustrative active regions in the rotating stellar frame. Latitude and
// longitude in degrees, angular distance from the midpoint to either foot
// in radians. The photosphere and the prominence geometry use these alike.
export const activeRegions=[
  [17,-163,.072],[-9,-125,.046],[27,-87,.091],[-22,-66,.035],
  [12,-19,.056],[-13,24,.084],[21,53,.043],[-26,101,.065],
  [8,132,.037],[-17,164,.053]
];

// Pair each leading spot with a smaller companion. Precompute chord radii
// once in the mesh frame so pixels need no spherical coordinates or seams.
const makeFeet=regions=>new Float32Array(regions.flatMap(([lat,lon,span])=>{
  const a=lat*Math.PI/180,b=lon*Math.PI/180;
  const up=Math.cos(span)*Math.cos(a),y=Math.cos(span)*Math.sin(a);
  return [-1,1].flatMap(sign=>{
    const x=sign*Math.sin(span),r=span*(sign===1?.215:.315);
    return [up*Math.cos(b)-x*Math.sin(b),y,-up*Math.sin(b)-x*Math.cos(b),1/(r*r)];
  });
}));

export const spotFeet=makeFeet(activeRegions);

export const stellarClock={value:0};
const profiles=new WeakMap();

// Derive illustrative activity from catalog temperature and mean radius.
// Keep it attached to this star in every layer. No activity is assigned
// to a catalog point until a visitor resolves its actual photosphere.
export function stellarProfile(body){
  let s=profiles.get(body);
  if(s)return s;
  const solar=body.id==='Sun',radius=body.radius||695700,relative=radius/695700;
  const kelvin=Number.isFinite(body.temperature)?body.temperature+273.15:undefined;
  // These thresholds select artwork, never a catalog classification.
  // Reserve a strong wind for very hot stars. A stars like Sirius A
  // get a diffuse glow without a solar flare or a measured wind claim.
  const hot=kelvin>7700;
  const wind=kelvin>=15000&&relative>=2;
  const giant=body.giantCandidate||relative>30&&kelvin<5200;
  const dwarf=!solar&&kelvin<4100&&relative<.76;
  const kind=solar?'solar':giant?'plume':wind?'wind':hot?'aStar':dwarf?'flare':'loop';
  // Cool stars have broad amber cells. A hotter photosphere has a
  // white centre and sapphire shadows. Keep contrast in daylight.
  const [base,peak,edge,filament,grain]=solar?[0xd5330b,0xffed89,0xff5021,0xffde62,1]:
    giant?[0x791522,0xffad42,0xf53720,0xffc350,.39]:
    hot?[0x2633a2,0xc9faff,0x4468ff,0x72edff,1.28]:
    dwarf?[0x9c0c2d,0xff9354,0xff2052,0xffb996,1.2]:
    kelvin>6250?[0x465095,0xfffcf5,0x7773ff,0xc0ecff,1.16]:
    [0xc22c18,0xffe588,0xff6423,0xffeb8a,.94];
  let seed=5381;
  for(const letter of body.id)seed=(Math.imul(seed,33)^letter.charCodeAt(0))>>>0;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const phase=solar?0:rand()*6.28;
  const regions=solar?activeRegions:activeRegions.map((region,i)=>{
    const lat=(rand()-.5)*(giant?92:62),lon=(phase*57.296+i*137.51+rand()*17)%360-180;
    // The first group contains finer structure at low grazing angles.
    const span=i?(.031+rand()*.059)*(giant?1.36:1):
      Math.min(dwarf?.087:hot?.042:.036,.127*Math.acos(radius/(radius+18000)));
    return [lat,lon,span];
  });
  const feet=solar?spotFeet:makeFeet(regions);
  const uniforms={spotFeet:{value:feet},stellarTime:stellarClock,magneticSpots:{value:!giant&&!hot},
    activity:{value:new T.Vector3(grain,phase,dwarf?1.6:giant?.55:hot?.72:1)},
    embers:{value:new T.Color(edge)},filament:{value:new T.Color(filament)},
    emberBase:{value:new T.Color(base)},emberPeak:{value:new T.Color(peak)}};
  s={kind,regions,feet,uniforms};
  profiles.set(body,s);
  return s;
}

// Shared by the orbital globe and the ray cast against the local horizon.
// The large structures retain their positions while the fine gas moves.
export const stellarPaint=`
uniform float stellarTime;
uniform bool magneticSpots;
uniform vec3 activity,embers,filament,emberBase,emberPeak;
uniform vec4 spotFeet[${spotFeet.length/4}];
float activeBelt(vec3 p,out float foot) {
  foot=-1.;
  float d2=24.;
  for(int i=0;i<${spotFeet.length/4};i++){
    vec3 v=p-spotFeet[i].xyz;
    float d=dot(v,v)*spotFeet[i].w;
    if(d<d2){d2=d;foot=float(i);}
  }
  return sqrt(d2);
}

vec3 radiance(vec3 p,vec3 low,vec3 high,vec3 detail,float weight){
  float epoch=stellarTime*.13*activity.z+activity.y;
  vec3 uv=p*activity.x;
  float swell=field(uv*9.+.19*sin(epoch+uv.zxy*4.));
  float ribbon=field(uv*38.+vec3(3.,-2.,1.)*swell+.31*cos(epoch+uv.yzx*12.));
  float lace=field(uv*168.+2.6*ribbon+.37*sin(epoch*2.+swell));
  float heat=.37*swell+.38*ribbon+.25*lace;
  // Broad bands of honey and red with a thin golden rim on the hot cells.
  float edge=1.-smoothstep(.012,.067,abs(ribbon-.59+.13*(lace-.5)));
  float glow=smoothstep(.16,.86,heat);
  vec3 tint=mix(low,high,.68*glow+.16*smoothstep(.55,.59,heat));
  tint+=high*(.18*edge+.16*smoothstep(.62,.83,lace));
  vec3 color=mix(tint,detail,weight);

  if(!magneticSpots)return color;
  float foot;
  float d=activeBelt(p,foot);
  if(d<4.7){
    // Faculae, the amber penumbra and a cooler umbra share one irregular
    // boundary. Preserve the convection at close range inside a spot.
    float broken=field(p*437.);
    d+=.44*(lace-.5)+.27*(broken-.5);
    float glowRing=(1.-smoothstep(1.,4.2,d))*(.19+.57*lace);
    color+=high*glowRing;
    color*=.32+.68*smoothstep(.63,1.15,d);
    color*=.20+.80*smoothstep(.32,.66,d+.18*(broken-.5));
    // Bright flare kernels at the leading foot, in phase with the
    // prominence ribbons. Reuse the nearest spot and convection field.
    if(foot>=0.&&mod(foot,2.)<.5){
      float phase=stellarTime*.53+foot*2.9+activity.y;
      float burst=pow(max(0.,sin(phase)),8.);
      float r=max(0.,d+.13*(broken-.5)+.08*(lace-.5));
      float halo=exp(-3.8*r*r);
      float kernel=exp(-24.*r*r);
      color+=embers*halo*(.44+1.15*burst*activity.z)*(.54+.66*lace)
            +filament*kernel*(.75+burst)*(.58+.64*broken);
    }
  }
  return color;
}
`;
