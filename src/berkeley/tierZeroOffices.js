// Popular starts on the public sidewalk facing the fixed office doors.
// Keep the wider Pierpoint and Foundry plaza views in ordinary search.
// Exterior only. Neither entrance has a verified public floor destination.
import {authored} from './search.js';

export const places=[
  // 3.25 m out, frame the office pair and the marker just south of it.
  ['sf-openai-1515-third','1515 Third Street',[37.769031916,-122.389101241],1.35,-.14],
  // Oblique sidewalk view between the arcade piers. Door pin stays on the glass.
  ['sf-anthropic-500-howard','500 Howard Street',[37.788327914,-122.396444754],-3*Math.PI/4-.11,-.18]
].flatMap(([buildingId,address,loc,yaw,pitch])=>{
  const route=authored.find(p=>p.title===address&&!p.artId);
  return route?[{...route,loc,yaw,view:{pitch},buildingId,category:'Offices',
    tier:0,status:'draft',outdoor:true}]:[];
});
