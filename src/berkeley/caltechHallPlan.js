// Clinton figs 6.2–3 give the tower and core dimensions. The library
// sheets are north up. Fit their core rectangles before comparing marks.
// These are reference diagrams without a registered first-floor route.
export const hallFrame={width:22.9,depth:21,coreWidth:8.1,coreDepth:7.2};
const {coreWidth:w,coreDepth:d}=hallFrame;
function level(id,content,y,rect,stairs,landing,door,other){
  const [left,top,right,bottom]=rect;
  const X=x=>(x-left)*w/(right-left)-w/2;
  const Z=z=>(z-top)*d/(bottom-top)-d/2;
  const bounds=([x,z,u,v])=>[X(x),Z(z),X(u)-X(x),Z(v)-Z(z)];
  // Each door interval is marked on the west side of the core.
  const lifts=(id==='9'?[[480,92.5,129.5],[480,183,217]]:[[341,74,111],[341,164.5,198.5]])
    .map(([x,a,b],i)=>({id:'lift-'+(i+1),x:X(x),z:Z((a+b)/2),width:Z(b)-Z(a)}));
  return {building:'caltech-tower',id,y,revision:1,planOnly:true,estimated:true,trainingEligible:false,
    source:'https://library.caltech.edu/ld.php?content_id='+content,
    stairs:bounds(stairs),landing:bounds(landing),stairDoor:[X(door[0]),Z(door[1]),Z(door[2])],
    lifts,rooms:other.map(([name,...r])=>({name,bounds:bounds(r)})),links:[]};
}
// Coordinates on 1280 px long-edge sheets, cropped at (60,292).
export const hall9=level('9',67021515,34.77,[480,63,690,249],
  [172,49,250,265],[250,138,296,171],[296,146,170],[
    ['lift',488,71,554,137],['lift',488,175,554,241],
    ['wc',622,71,683,112],['wc',618,199,683,241],
    ['vending',877,140,944,242],['teaching',298,324,405,416]]);
export const hallB=level('B',67021551,-4.3,[341,45,551,231],
  [32,151,110,245],[32,82,156,151],[157,164,186],[
    ['lift',350,52,416,118],['lift',350,157,416,223]]);
