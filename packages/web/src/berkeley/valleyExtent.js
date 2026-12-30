// OSM level 0 is visitor Level 1. Follow the eastern bends within the floor map bounds.
// A matching coordinate on Level 2 does not establish a lift. An ordinary path vertex is not a public door.
// Modeled clear span and cover projection in metres, not surveyed.
export const portalWidth=2.7,coverDepth=1.85;
// Midpoint on the simplified OpenFreeMap 14/2642/6358 wall, 0.122 m
// south of OSM 8200015526. Keep the original entry for tile matching.
const threshold=[37.326377703787514,-121.94488];
export function valleyExtent(site){
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  const floor=site.paths.filter(p=>p[0]===site.entryLevel);
  const link=floor.find(p=>p.length===3&&same(p[1],site.entry));
  if(!link)return;
  const cross=floor.find(p=>p.slice(2,-1).some(q=>same(q,link[2])));
  if(!cross)return;
  const j=cross.findIndex((q,i)=>i>0&&same(q,link[2]));
  const [west,bendW,,bendE,fork,turn,east]=cross.slice(j-2,j+5);
  if(!east||!west)return;
  // OSM sidewalk 1082212643, nodes 9918151009 and 8200015526.
  if(!same(site.approach,[37.3264743,-121.9448768])||
     !same(link[1],[37.3263788,-121.94488])||
     !same(link[2],[37.3260962,-121.9449109])||
     !same(bendW,[37.3261218,-121.9451791])||
     !same(bendE,[37.3260642,-121.9448304])||
     !same(west,[37.3261666,-121.9456108])||
     !same(fork,[37.3260045,-121.9443637])||
     !same(turn,[37.3260129,-121.9441773])||
     !same(east,[37.3260199,-121.9440395]))return;
  return {arrival:site.approach,threshold,entry:link[1],junction:link[2],west,bendW,bendE,fork,turn,east,passage:cross.slice(j-2,j+5)};
}
