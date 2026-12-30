// Mutianyu's public ridge between 18 and 12. Metres east and south of
// 40.440539 N, 116.560119 E. Fitted oriented rectangles and footway bends
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
// ways 515044054–59, 539306264/270/280, 85322143/45/48, 539306263–89.
// Use the park's numbering. The beacon platform and the gabled pavilion
// aren't numbered watchtowers. Some translated OSM names disagree.
// Architectural proportions and elevations are estimates, not a survey.
// https://www.mutianyugreatwall.com/cndetailcon1106 (4 m *clear* walk)
// https://www.mutianyugreatwall.com/cndetailcon1654 (14 and its gallery)
const forts=[
  // x, z, yaw clockwise from east, length, depth, park number or structure
  [-468.64,-622.41,1.68916,13.55,8.41,18],
  [-401.93,-478.28,0.98903,13.57,9.53,17],
  [-296.42,-394.7,0.58048,10.69,7.88,16],
  [-268.57,-331.06,1.28992,9.05,9.62,"beacon"],
  [-180.05,-133.42,1.23004,12.73,9.2,15],
  [-82.82,-29.0,0.72508,11.67,7.0,"pavilion"],
  [1.66,0.58,0.11777,12.72,9.08,14],
  [58.95,120.9,1.21757,12.76,7.58,13],
  [111.24,246.51,1.47092,12.24,7.69,12]
];
const tower14=forts.findIndex(f=>f[5]===14);
const gateRun=tower14-1,gateNode=2;
const approachPath=[[-57.16,4.46],[-64.18,21.56],[-74.7,39.72]];
function threshold(i,side){
  const [x,z,t,l]=forts[i];
  return [x+side*l*.5*Math.cos(t),z+side*l*.5*Math.sin(t)];
}
const paths=[
  [threshold(0,1),[-474.49,-576.0],[-477.54,-555.8],[-477.13,-544.76],[-475.23,-538.32],[-469.21,-527.18],[-461.73,-521.45],[-443.72,-513.98],[-426.0,-505.94],[-413.12,-497.3],threshold(1,-1)],
  [threshold(1,1),[-389.3,-463.58],[-381.36,-455.94],[-364.59,-432.87],[-343.0,-413.79],[-326.11,-406.75],[-310.13,-403.81],threshold(2,-1)],
  [threshold(2,1),[-287.81,-383.07],[-278.3,-362.68],[-274.65,-352.46],[-271.56,-339.88],threshold(3,-1)],
  [threshold(3,1),[-265.99,-320.68],[-262.32,-307.19],[-260.41,-295.6],[-257.63,-282.12],[-256.6,-271.7],[-253.97,-259.82],[-249.56,-254.69],[-242.23,-241.05],[-238.86,-216.42],[-237.44,-206.74],[-234.42,-198.09],[-229.96,-190.25],[-221.26,-178.45],[-212.17,-167.0],[-205.28,-160.41],[-189.53,-145.77],threshold(4,-1)],
  [threshold(4,1),[-177.12,-113.04],[-175.07,-100.43],[-170.33,-87.4],[-157.77,-67.74],[-152.2,-60.4],[-145.31,-58.05],[-137.9,-59.09],[-127.04,-57.79],[-116.34,-55.34],[-98.7,-43.33],threshold(5,-1)],
  [threshold(5,1),[-63.99,-5.03],[-57.16,4.46],[-48.22,12.03],[-41.86,13.41],[-17.89,4.99],threshold(6,-1)],
  // https://www.openstreetmap.org/way/85322148 (2025, high: paved route)
  // https://www.openstreetmap.org/way/539306268 (2017, medium: east wall)
  // Tower 14: split the turn ahead of node 939115048. Estimated controls
  // (low confidence, no tread survey) keep the inside stone joints apart
  // across the 2.54 m half-deck without moving the portal or next station.
  [threshold(6,1),[10.61,2.26],[12.08,4.67],[12.99,14.36],[29.6,49.73],[38.48,71.11],[50.13,98.27],threshold(7,-1)],
  [threshold(7,1),[65.3,136.54],[79.45,173.8],[85.22,187.96],[91.87,198.36],[97.79,209.48],[104.29,223.63],threshold(8,-1)]
];
function segments(path){
  return path.slice(1).map(([x,z],i)=>{
    const [a,b]=path[i],l=Math.hypot(x-a,z-b);
    return {a,b,l,c:(x-a)/l,s:(z-b)/l};
  });
}
const links=paths.map(segments);
const sections=[...links,segments(approachPath)].map((run,i)=>{
  const path=i===paths.length?approachPath:paths[i];
  const xx=path.map(p=>p[0]),zz=path.map(p=>p[1]);
  return {run,left:Math.min(...xx),right:Math.max(...xx),north:Math.min(...zz),south:Math.max(...zz)};
});
// Off-ridge planting checks are frequent. Skip by section before looking
// at individual turns. The same path clears the cable-car steps.
export function wallDistance(x,z){
  if(x< -498||x>134||z< -644||z>269)return Infinity;
  let d=Infinity;
  for(const [a,b] of forts)d=Math.min(d,(x-a)**2+(z-b)**2);
  for(const {left,right,north,south,run} of sections){
    if(Math.max(0,left-x,x-right)**2+Math.max(0,north-z,z-south)**2>=d)continue;
    for(const {a,b,c,s,l} of run){
      const u=x-a,v=z-b,t=Math.min(l,Math.max(0,u*c+v*s));
      d=Math.min(d,(u-t*c)**2+(v-t*s)**2);
    }
  }
  return Math.sqrt(d);
}
// Use the same east/south origin and rotated cuts as the built wall.
// The approach follows the path, including the sharp turn east of 14.
// Never infer park numbers from array offsets or translated POI labels.
export function ridgePlace(frame,x,z,held){
  if(frame.home)return null;
  const [ox,oz]=frame.position(40.440539,116.560119);
  const u=x-ox,v=z-oz;
  if(!(u>=-498&&u<=134&&v>=-644&&v<=269))return null;
  for(const fort of forts){
    const [a,b,t,l,w]=fort,dx=u-a,dz=v-b,keep=fort===held;
    if(Math.abs(dx)>22||Math.abs(dz)>22)continue;
    const c=Math.cos(t),s=Math.sin(t);
    const along=Math.abs(dx*c+dz*s)-l/2,across=Math.abs(dz*c-dx*s)-w/2;
    if(along<=(keep?3:.35)&&across<=(keep?2:.35))return fort;
    if(along<=(keep?9:5)&&wallDistance(u,v)<=(keep?3.5:2.54))return fort;
  }
  return null;
}
export {forts,threshold,paths,links,tower14,gateRun,gateNode,approachPath};
