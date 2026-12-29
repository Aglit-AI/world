// Popular starts on the public sidewalk facing the fixed office doors.
// Ordinary search shares these sidewalk approaches to the game lobbies.
import {authored} from './search.js';

export const places=[
  // Keep the original stop ID while sharing the Pierpoint view with search.
  ['sf-openai-1515-third','1455 Third Street',null],
  // Oblique sidewalk view between the arcade piers. Door pin stays on the glass.
  ['sf-anthropic-500-howard','500 Howard Street',-3*Math.PI/4-.11]
].flatMap(([buildingId,address,yaw])=>{
  const route=authored.find(p=>p.title===address&&!p.artId);
  return route?[{...route,yaw:yaw??route.yaw,buildingId,category:'Offices',
    tier:0,status:'draft',outdoor:true}]:[];
});
