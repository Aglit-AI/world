// Lucas's original colours, painted on the existing skinned surfaces.
// Use bind-space metres so a blink, breath or elbow bend carries the paint.
// Only Lucas compiles this fragment. No extra face planes or garment shells.
export const lucasInk = `
  float ax=abs(restP.x), y=restP.y;
  if(kind< -7.5){
    // Rubber sole, contrasting heel and blue tongue.
    float edge=clamp(fwidth(y),.001,.009);
    vec3 ocean=vec3(.045,.25,.77);
    float blue=max(1.-smoothstep(.032,.032+edge,y),1.-smoothstep(-.066,-.06,restP.z));
    blue=max(blue,smoothstep(.091,.098,y)*smoothstep(.016,.038,restP.z));
    albedo=mix(vec3(.97,.985,1.),ocean,blue);
    if(y<.012)albedo=vec3(.032,.063,.17);
    float lace=abs(fract((restP.z-.02)*52.)-.5);
    if(y>.098 && restP.z>.032 && restP.z<.093 && abs(ax-.088)<.032)
      albedo=mix(albedo,vec3(.94,.97,1.),1.-smoothstep(.12,.24,lace));
  }else if(kind< -6.5){
    vec3 navy=mix(vec3(.025,.04,.115),vec3(.05,.09,.235),smoothstep(-.06,.09,restP.z));
    float stripe=smoothstep(.102,.114,ax)*(1.-smoothstep(.009,.017,abs(restP.z+.014)));
    albedo=mix(navy,vec3(.1,.43,.95),stripe);
    if(y<.19)albedo=vec3(.018,.032,.102);
  }else if(kind>4.5){
    // Deep limbal ring, clear blue lower iris and two asymmetric reflections.
    vec2 uv=(vec2(ax,y)-vec2(.038,1.628))/vec2(.015,.020);
    float radius=length(uv);
    vec3 blue=mix(vec3(.055,.14,.49),vec3(.24,.68,1.),smoothstep(-.6,.85,-uv.y));
    albedo=mix(blue,vec3(.013,.024,.095),smoothstep(.74,1.08,radius));
    albedo=mix(albedo,vec3(.018,.057,.22),1.-smoothstep(.39,.54,radius));
    uv.x*=sign(restP.x);
    float glint=length(uv-vec2(-.29,.29));
    float spark=length(uv-vec2(.33,-.42));
    albedo=mix(albedo,vec3(1.),max(1.-smoothstep(.18,.29,glint),1.-smoothstep(.06,.16,spark)));
  }else if(kind>3.5){
    // White zip-free hoodie, blue ribbing and hood facing.
    vec3 sky=vec3(.115,.39,.94);
    float trim=max(smoothstep(.573,.58,ax),1.-smoothstep(.914,.921,y));
    if(y>1.437 && ax<.20 && restP.z<.056)trim=1.;
    float fold=1.-smoothstep(.87,1.28,y);
    albedo=mix(mix(vec3(.98,.98,1.),vec3(.67,.77,.95),.62*fold),sky,trim);
    if(ax>.57 && ax<.59)albedo=vec3(.045,.16,.51);
    if(restP.z>.064 && y<1.13 && y>.976 && ax<.123){
      float pocket=abs(ax+.52*clamp(y-1.028,0.,.078)-.114);
      float seam=min(pocket,abs(y-.99));
      seam=min(seam,abs(y-1.106));
      if(ax<.117-.52*clamp(y-1.028,0.,.078) && y>.987 && y<1.109)
        albedo=mix(albedo,vec3(.46,.61,.86),.48*(1.-smoothstep(.001,.005,seam)));
    }
    if(restP.z>.06 && ax<.152){
      float aa=clamp(fwidth(ax),.001,.007);
      float cord=abs(ax-.056+.012*(1.45-y));
      float tip=1.297+step(.0,restP.x)*.024;
      if(y>tip && y<1.468)albedo=mix(albedo,y<tip+.021?vec3(.12,.26,.54):sky,1.-smoothstep(.003,.004+aa,cord));
    }
  }else if(kind>1.5 && kind<2.5){
    // A soft blue sheen on the tips, retaining the cut's alpha edges.
    albedo=mix(albedo,mix(vec3(.081,.107,.235),vec3(.017,.027,.071),smoothstep(1.60,1.79,y)),.88);
  }else if(kind>.5 && kind<1.5 && restP.z>.03){
    float cheek=length((vec2(ax,y)-vec2(.054,1.594))/vec2(.037,.022));
    albedo=mix(albedo,vec3(1.,.31,.36),.37*(1.-smoothstep(.0,1.,cheek)));
  }
`;
