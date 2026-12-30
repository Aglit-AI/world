import { LatheGeometry, Vector2, TorusGeometry } from 'three';

// Radial sections in millimetres, read from the underside up to the crown.
// Both rigs use the same silhouettes. The rim sits just above the eyebrows.
const profiles = {
  bearskin: [[0,0],[108,0],[121,10],[131,83],[129,153],[117,193],[94,214],[56,226],[0,230]],
  campaign: [[0,0],[115,0],[202,-17],[207,-12],[116,10],[105,86],[76,120],[0,127]],
  alpine: [[0,0],[111,0],[161,11],[160,18],[118,12],[96,95],[61,110],[0,101]],
  conical: [[0,56],[217,-14],[219,-8],[14,132],[0,135]],
  boater: [[0,0],[185,0],[186,6],[118,8],[115,84],[110,89],[0,89]],
  flatbrim: [[0,0],[205,0],[206,6],[118,8],[103,104],[95,110],[0,110]],
  bowler: [[0,0],[131,0],[145,12],[147,22],[140,22],[131,9],[116,10],[111,64],[90,100],[50,119],[0,125]],
  fez: [[0,0],[116,0],[119,9],[96,133],[91,138],[0,138]],
  pillbox: [[0,0],[116,0],[119,9],[117,79],[110,86],[0,86]],
  charro: [[0,0],[133,0],[225,23],[239,45],[232,49],[219,32],[122,10],[93,117],[63,147],[0,154]],
};
export const fittedHats = Object.keys(profiles);
export function headwear(id, low, add) {
  const sides=low?16:36;
  const crown=new LatheGeometry(profiles[id].map(([r,h])=>new Vector2(r/1000,h/1000)),sides);
  if(id==='bearskin'){
    const p=crown.attributes.position;
    for(let i=0;i<p.count;i++){
      const j=i%(profiles[id].length*sides);
      const f=1+.018*Math.sin(j*13)+.013*Math.cos(j*7);
      p.setXYZ(i,p.getX(i)*f,p.getY(i),p.getZ(i)*f);
    }
    crown.computeVertexNormals();
  }
  add(crown,false);
  if(id==='bearskin'||id==='conical')return;
  const radius=id==='charro'?.229:id==='alpine'?.115:.118;
  const height=id==='charro'?.039:.022;
  add(new TorusGeometry(radius,.006,5,sides).rotateX(Math.PI/2).translate(0,height,0),true);
}
