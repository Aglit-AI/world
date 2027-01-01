// Widths are metres. Preserve authored spans and existing junctions.
// In particular a one-lane managed freeway is not a 14 m carriageway.
export function carriageway(width,kind,ramp,lanes){
  if(!Number.isInteger(lanes)||lanes<1||lanes>8)return width;
  if(ramp)return Math.min(15,Math.max(5.5,lanes*3.25+.8));
  if(kind==='motorway'||kind==='trunk')return Math.min(25,Math.max(5.6,lanes*3.5+1.1));
  if(['primary','secondary','tertiary'].includes(kind))return Math.max(width,Math.min(18,lanes*2.95+.3));
  return width;
}
export function laneCount(road,w){
  if(road.lanes)return Math.max(1,Math.min(Math.floor(w/2.65),road.lanes));
  if(road.oneway)return Math.max(1,Math.round(w/3.6));
  return road.division==='double'&&w>=12?4:2;
}
// Count boundaries from the negative edge in the marking coordinate system.
export function centerLane(road,count){
  if(road.oneway||road.division==='none')return 0;
  if(road.forward>0&&road.forward<count)return road.left?count-road.forward:road.forward;
  return count/2;
}
export function edgeYellow(road,sign){
  return road.freeway&&road.oneway&&road.region?.code==='US'&&
    sign===(!!road.left!==!!road.reverse?-1:1);
}
