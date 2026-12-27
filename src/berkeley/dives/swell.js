// Two crossing swells in metres. Wave number and phase speed are shared by
// the vertex shaders and the swimmer. A long wavelength fits the 10 m grid.
export function swell(x,z,t){
  return .16*Math.sin(.089*x+.062*z-1.03*t)+.085*Math.sin(.058*x-.125*z-1.16*t);
}
export const waveGLSL=`
  float swellY(vec2 p,float t){
    return .16*sin(dot(p,vec2(.089,.062))-t*1.03)+.085*sin(dot(p,vec2(.058,-.125))-t*1.16);
  }`;
