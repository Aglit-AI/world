// Great Pyramid, local metres from its centre. Only the first horizontal
// stretch of the modern visitor route is walkable. The original entrance
// beneath the upper chevrons and the passages beyond the bend are separate.
// Approximately 7 m up and 27 m horizontal before the turn to the east:
// https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza#Robbers'_Tunnel
// Perring's plan, section and a view towards the bend, p. 64 (Jon Bodsworth photo):
// https://odindiscovery.com/wp-content/uploads/2026/03/The_Great_Pyramid_Part_1_A_Laymans_guide.pdf#page=64
// The opening follows the existing model's axis and the top of course six.
// Passage clearances, the exterior stair and the barrier are estimates.
export const khufuEntry={
  east:-.9,sill:7.10,lintel:9.98,half:1.10,depth:27,bend:24.8,
  run:12.1,landing:2.4,steps:40
};
const {half,depth,sill}=khufuEntry;
// The open cut at the foot of the battered face is outdoors. Use the
// actual first roof section as the map origin, including on the way out.
// Only the straight walk is mapped. The barred turn is scenery.
export const coveredKhufuPlans=recess=>[{
  building:'giza-khufu',revision:2,id:'1',y:sill,
  estimated:true,trainingEligible:false,partial:true,
  rooms:[{x:-half,z:0,w:2*half,d:depth-recess,kind:'hall'}],
  doors:[[0,0,2*half,0]],furniture:[],
  features:[{kind:'exit',x:0,z:0,to:[],outdoors:true}]
}];
// Default for catalogue users, from the registered 230.4 m base,
// 138.5 m height and 5 m summit half-width in outdoorArt.js and giza.js.
export const khufuPlans=coveredKhufuPlans((khufuEntry.lintel-sill)*(230.4/2-5)/138.5);
