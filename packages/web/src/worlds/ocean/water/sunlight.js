// Shared by the water shell and the view up to the surface. No camera-facing
// light geometry. The horizon blends from brighter surface water to dark blue.
export const scatterGLSL=`
  uniform vec3 waterColor;
  vec3 waterLight(vec3 dir){
    float depth=max(0.,-cameraPosition.y);
    float sky=smoothstep(-.65,.86,dir.y);
    float daylight=exp(-depth*.017);
    float facing=max(0.,dot(dir,normalize(vec3(-.4,1.,.6))));
    vec3 down=waterColor*vec3(.32,.48,.68);
    vec3 up=waterColor*vec3(1.12,1.31,1.34)+vec3(.08,.19,.22)*daylight;
    vec3 haze=mix(down,up,sky);
    return haze+vec3(.20,.29,.31)*daylight*pow(facing,5.);
  }`;
