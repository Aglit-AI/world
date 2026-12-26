// Mutianyu, west cable-car ridge. Local x east and z south, relative to
// 40.440539 N, 116.560119 E. Footprints and walk geometry adapted from
// © OpenStreetMap contributors, ODbL (ways 515044054/55, 539306268/270/
// 278/280/281, 85322143/45/48). Corners simplified to preserve clear width.
// https://www.openstreetmap.org/copyright
// Tower 14: dressed arch, surrounding corridor, stone sills, double cornice,
// 29 brick courses, roof battlements, two south spouts. Other towers use
// their own footprints with estimated elevations and architectural details.
// https://www.mutianyugreatwall.com/cndetailcon1654
// https://www.mutianyugreatwall.com/cndetailcon1528
const forts=[
  // center, long-side bearing (from east towards south), length, depth
  [-180,-133.5,1.225,12.8,9.2],
  [-82.75,-29,.725,11.68,7],
  [1.66,.57,.118,12.7,9.06],
  [58.91,120.9,1.218,12.75,7.56]
];
function threshold(i,side){
  const [x,z,t,l]=forts[i];
  return [x+side*l*.5*Math.cos(t),z+side*l*.5*Math.sin(t)];
}
const paths=[
  [threshold(0,1),[-177,-113],[-175,-100],[-170,-87],[-157,-68],
    [-152,-60],[-145,-58],[-138,-59],[-127,-58],[-116,-55],[-99,-43],threshold(1,-1)],
  [threshold(1,1),[-64,-5],[-57,4.5],[-48,12],[-41,13],[-18,5],[-9,-.3],threshold(2,-1)],
  [threshold(2,1),[10.6,1.64],[13,14],[30,50],[38,71],[50,98],threshold(3,-1)]
];
const links=paths.map(path=>path.slice(1).map(([x,z],i)=>{
  const [a,b]=path[i],l=Math.hypot(x-a,z-b);
  return {a,b,l,c:(x-a)/l,s:(z-b)/l};
}));

// Shared by tree, outline and inspection queries. Include the tower interiors.
export function wallDistance(x,z){
  if(x< -195||x>75||z< -150||z>135)return Infinity;
  let d=Infinity;
  for(const [a,b] of forts)d=Math.min(d,(x-a)**2+(z-b)**2);
  for(const path of links)for(const {a,b,c,s,l} of path){
    const u=x-a,v=z-b,t=Math.min(l,Math.max(0,u*c+v*s));
    d=Math.min(d,(u-t*c)**2+(v-t*s)**2);
  }
  return Math.sqrt(d);
}

export {forts,threshold,paths,links};
