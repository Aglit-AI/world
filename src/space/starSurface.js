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
export const spotFeet=new Float32Array(activeRegions.flatMap(([lat,lon,span])=>{
  const a=lat*Math.PI/180,b=lon*Math.PI/180;
  const up=Math.cos(span)*Math.cos(a),y=Math.cos(span)*Math.sin(a);
  return [-1,1].flatMap(sign=>{
    const x=sign*Math.sin(span),r=span*(sign===1?.215:.315);
    return [up*Math.cos(b)-x*Math.sin(b),y,-up*Math.sin(b)-x*Math.cos(b),1/(r*r)];
  });
}));

// Shared by the orbital globe and the ray cast against the local horizon.
// The large structures retain their positions while the fine gas moves.
export const stellarPaint=`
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
  float swell=field(p*9.);
  float ribbon=field(p*38.+vec3(3.,-2.,1.)*swell);
  float lace=field(p*168.+2.6*ribbon);
  float heat=.37*swell+.38*ribbon+.25*lace;
  // Broad bands of honey and red with a thin golden rim on the hot cells.
  float edge=1.-smoothstep(.012,.067,abs(ribbon-.59+.13*(lace-.5)));
  float glow=smoothstep(.16,.86,heat);
  vec3 tint=mix(low,high,.68*glow+.16*smoothstep(.55,.59,heat));
  tint+=high*(.18*edge+.16*smoothstep(.62,.83,lace));
  vec3 color=mix(tint,detail,weight);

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
    #ifdef SOLAR_ACTIVE
    // Bright flare kernels at the leading foot, in phase with the
    // prominence ribbons. Reuse the nearest spot and convection field.
    if(foot>=0.&&mod(foot,2.)<.5){
      float phase=time*.53+foot*2.9;
      float burst=pow(max(0.,sin(phase)),8.);
      float r=max(0.,d+.13*(broken-.5)+.08*(lace-.5));
      float halo=exp(-3.8*r*r);
      float kernel=exp(-24.*r*r);
      color+=vec3(1.,.31,.045)*halo*(.38+.68*burst)*(.54+.66*lace)
            +vec3(1.,.77,.32)*kernel*(.6+burst)*(.58+.64*broken);
    }
    #endif
  }
  return color;
}
`;
