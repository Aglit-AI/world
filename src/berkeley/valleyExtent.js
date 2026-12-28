// OSM level 0 is visitor Level 1. Follow the eastern bends within the floor map bounds.
// A matching coordinate on Level 2 does not establish a lift. An ordinary path vertex is not a public door.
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
  if(!same(link[2],[37.3260962,-121.9449109])||
     !same(bendW,[37.3261218,-121.9451791])||
     !same(bendE,[37.3260642,-121.9448304])||
     !same(west,[37.3261666,-121.9456108])||
     !same(fork,[37.3260045,-121.9443637])||
     !same(turn,[37.3260129,-121.9441773])||
     !same(east,[37.3260199,-121.9440395]))return;
  return {entry:link[1],junction:link[2],west,bendW,bendE,fork,turn,east,passage:cross.slice(j-2,j+5)};
}
