import {outdoorArt} from './outdoorArt.js';

const {view:loc,approachFocus:look,pitch}=outdoorArt['mcmaster-iron-ring'];
const yaw=Math.atan2((look[1]-loc[1])*Math.cos(loc[0]*Math.PI/180),loc[0]-look[0]);
export const mcmaster={
  city:'hamilton',name:'Hamilton · McMaster University',areaId:'mcmaster-university',
  buildingId:'mcmaster-university',loc,look,yaw,view:{pitch},outdoor:true,resume:true,
  placeFirst:true,tier:0,status:'draft',searchTerms:'Ontario Canada McMaster Engineering John Hodgins JHE'
};
export const places=[mcmaster];
