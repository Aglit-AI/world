// Clinton figs 6.2–3 give the tower and core dimensions. The library
// sheets are north up. Fit their core rectangles before comparing marks.
// These are reference diagrams without a registered first-floor route.
export const hallFrame={width:22.9,depth:21,coreWidth:8.1,coreDepth:7.2};
// map-ref: caltech-hall-west
// Caltech Library accessibility guide, inspected 2026-12-27, no edition shown.
// https://library.caltech.edu/about/accessibility/caltech-hall
// Level 1 northwest ramp. Only the side and purpose are documented.
// Estimated dimensions in metres, east +X / south +Z from the tower centre.
// The landing meets the closed TechHub doors. No public indoor connection.
export const hallApproach={x:-6.52,inset:7.35,rise:.22,half:1.15,run:3.65,depth:1.55};
const {coreWidth:w,coreDepth:d}=hallFrame;
function level(id,content,y,rect,stairs,landing,door,other){
  const [left,top,right,bottom]=rect;
  const X=x=>(x-left)*w/(right-left)-w/2;
  const Z=z=>(z-top)*d/(bottom-top)-d/2;
  const bounds=([x,z,u,v])=>[X(x),Z(z),X(u)-X(x),Z(v)-Z(z)];
  // Both library PDFs repeat the same bank. Offsets from the west and
  // north core faces in diagram pixels. The gaps are off the shaft axes.
  const dx=w/210.37,dz=d/186.07;
  const lifts=[
    [8.30,7.11,74.91,73.58,29.03,65.78],
    [7.71,111.33,74.97,177.77,119.71,153.48],
  ].map(([l,t,r,b,a,c],i)=>({
    id:'lift-'+(i+1),x:-w/2,z:(a+c)*dz/2-d/2,width:(c-a)*dz,
    shaft:[l*dx-w/2,t*dz-d/2,(r-l)*dx,(b-t)*dz],
  }));
  const rooms=lifts.map(({shaft})=>({name:'lift',bounds:shaft}));
  return {building:'caltech-tower',id,y,revision:2,planOnly:true,estimated:true,trainingEligible:false,
    source:'https://library.caltech.edu/ld.php?content_id='+content,
    stairs:bounds(stairs),landing:bounds(landing),stairDoor:[X(door[0]),Z(door[1]),Z(door[2])],
    lifts,rooms:rooms.concat(other.map(([name,...r])=>({name,bounds:bounds(r)}))),links:[]};
}
// map-ref: caltech-hall-west · Caltech Library official diagrams, undated,
// inspected 2026-12-27. North up, 0 degrees. Crop (60,292) at 1280 px.
// Register against the west face and both ends of the 8.1 × 7.2 m core.
// West stairs and central lift gaps are symbols. Heights and fit estimated.
// 9 · Group study · p.1 https://library.caltech.edu/ld.php?content_id=67021515
export const hall9=level('9',67021515,34.77,[480,63,690,249],
  [172,49,250,265],[250,138,296,171],[296,146,170],[
    ['wc',622,71,683,112],['wc',618,199,683,241],
    ['vending',877,140,944,242],['teaching',298,324,405,416]]);
// B · Library collections · p.1 https://library.caltech.edu/ld.php?content_id=67021551
// The stair symbol and southern gap do not prove a connected landing.
export const hallB=level('B',67021551,-4.3,[341,45,551,231],
  [32,151,110,245],[32,82,156,151],[157,164,186],[]);
