// OSM way 440146220 v4, 2019-11-30. Metres east and south from SW corner.
// Rectify the tapered stair ends to the south wall, preserve Ridge projection.
export const yaw=.1645,span=37.5,base=13.05,step=3.95;
const c=Math.cos(yaw),s=Math.sin(yaw),X=-102.865,Z=-430.34;
export const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c];
export const local=(a,b)=>[(a-X)*c-(b-Z)*s,(a-X)*s+(b-Z)*c];
export function coversJacobs(a,b){
  if(a< -108||a> -64||b< -456||b> -429)return false;
  const [x,z]=local(a,b);
  return x>=0&&x<=span&&z<=0&&z>=(x>=7&&x<=31?-18.8:-16);
}
export function jacobsClear(a,b){
  if(a< -111||a> -60||b< -457||b> -428)return false;
  const [x,z]=local(a,b);
  return coversJacobs(a,b)||x>=-4&&x<=span+4&&Math.abs(z+7)<2.2;
}
export function jacobsCutout(at){
  return `vec2 jDelta=(${at})-vec2(${X},${Z});
    vec2 jLocal=vec2(dot(jDelta,vec2(${c},-${s})),dot(jDelta,vec2(${s},${c})));
    if(jLocal.x>=0. && jLocal.x<=37.5 && jLocal.y<=0. &&
      jLocal.y>=(jLocal.x>=7. && jLocal.x<=31.?-18.8:-16.)) discard;`;
}
