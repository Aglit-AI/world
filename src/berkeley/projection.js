// A small metric frame near the current destination keeps GPU coordinates precise.
export const N=16384;
// Campus coordinates in metres. The survey origin stays at the Campanile.
export const gladeStart={x:-176.13,z:-106.35,yaw:.92,pitch:-.102};
const rad=Math.PI/180;
export function projection(){
  const frame={};
  function center(lat,lon,x=0,z=0){
    const span=40075016.686*Math.cos(lat*rad)/N;
    const ox=N*(180+lon)/360-x/span;
    const oz=N*(1-Math.asinh(Math.tan(lat*rad))/Math.PI)/2-z/span;
    Object.assign(frame,{span,ox,oz,home:x===0&&z===0});
  }
  function position(lat,lon){
    let dx=N*(180+lon)/360-frame.ox;
    if(dx>N/2)dx-=N;if(dx< -N/2)dx+=N;
    return [dx*frame.span,(N*(1-Math.asinh(Math.tan(lat*rad))/Math.PI)/2-frame.oz)*frame.span];
  }
  function coords(x,z){
    const lon=((frame.ox+x/frame.span)*360/N%360+360)%360-180;
    const lat=Math.atan(Math.sinh(Math.PI*(1-2*(frame.oz+z/frame.span)/N)))/rad;
    return [lat,lon];
  }
  function reset(){center(37.87206,-122.257832)}
  reset();
  return Object.assign(frame,{center,position,coords,reset});
}
