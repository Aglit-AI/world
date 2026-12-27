// Lucas's original colours, painted on the existing skinned surfaces.
// Use bind-space metres so a blink, breath or elbow bend carries the paint.
// Only Lucas compiles this fragment. No extra face planes or garment shells.
export const lucasInk = `
  float ax=abs(restP.x), y=restP.y;
  if(kind>4.5){
    // A pale crescent and a single long catchlight on each iris.
    vec2 uv=(vec2(ax,y)-vec2(.038,1.628))/vec2(.015,.020);
    float sky=1.-smoothstep(.94,1.04,length((uv-vec2(.0,-1.29))*vec2(1.16,1.25)));
    albedo=mix(albedo,vec3(.46,.68,1.),sky);
    float lightSpot=length(uv*vec2(4.25,1.94));
    albedo=mix(albedo,vec3(.99,.99,1.),1.-smoothstep(.76,1.12,lightSpot));
  }else if(kind>3.5){
    // White zip-free hoodie, blue ribbing and hood facing.
    vec3 sky=vec3(.38,.59,.99);
    float trim=max(smoothstep(.573,.58,ax),1.-smoothstep(.914,.921,y));
    if(y>1.437 && ax<.20 && restP.z<.056)trim=1.;
    albedo=mix(vec3(.99,.98,1.),sky,trim);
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
    albedo=mix(albedo,vec3(1.,.45,.4),.22*(1.-smoothstep(.0,1.,cheek)));
  }
`;
