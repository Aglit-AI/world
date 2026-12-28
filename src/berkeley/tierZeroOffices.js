// Reuse the public street approaches and camera angles from World search.
// These outdoor drafts make no claim about office interiors.
import {authored} from './search.js';

export const places=[
  ['sf-openai-1515-third','1515 Third Street'],
  ['sf-anthropic-500-howard','500 Howard Street']
].flatMap(([buildingId,address])=>{
  const route=authored.find(p=>p.title===address&&!p.artId);
  return route?[{...route,buildingId,category:'Offices',tier:0,status:'draft',outdoor:true}]:[];
});
