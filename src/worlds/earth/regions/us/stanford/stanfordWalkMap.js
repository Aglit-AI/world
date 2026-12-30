import {id as appleId,threshold,normal,half,depth,front,back,sales,service,partition,gardenDoor,sillOffsets,frontBays} from './stanfordApplePlan.js';
import {garden as g,lamps,plazaOutline} from './stanfordWalkPlan.js';
import {projection} from '../../../geography/projection.js';
import {t} from '../../../../../i18n.js';

const frame=projection();
frame.center(...g.origin);
const [ox,oz]=g.offset;
const point=([x,z])=>frame.coords(x+ox,z+oz);
const features=[];
function mark(x,z,width,height,color){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  features.push({color,points:corners.map(([u,v])=>point([x+u*width/2,z+v*height/2]))});
}
features.push({color:'#338d97',points:g.basin.rim.map(point)});
for(const s of [-1,1]){
  for(const z of g.rows)mark(5.93*s,z,1.56,3.92,'#637d45');
  mark(s*5.91,7.93,.7,2,'#95572f');
}
for(const [x,z] of g.tables)mark(x,z,2.8,2.8,'#a59638');

// Project the central opening, partition and table runs that the player
// encounters inside. Door markers are for inspection, never spawn points.
const [tx,tz]=frame.position(...threshold),dx=-Math.cos(normal),dz=Math.sin(normal);
const storePoint=(a,d)=>frame.coords(tx+a*dx-d*dz,tz+a*dz+d*dx);
function rectangle(a,d,w,h){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>storePoint(a+s*w/2,d+t*h/2));
}
const sill=sillOffsets.map(a=>storePoint(a,0));
const plaza=plazaOutline(g.rim,sill,point);
features.push({points:[...sill,point([-7.8,19]),point([-7.8,11])],color:'#e8d7be'});
const footprint=rectangle(0,depth/2,half*2,depth);
for(const [a,d,w,h] of [...sales,...service])features.push({points:rectangle(a,d,w,h),color:'#b38151'});
for(const [a,w] of partition)features.push({points:rectangle(a,(front+back)/2,w,back-front),color:'#7d766e'});
// Mark the fixed facade on the building side only. The central opening
// remains free of fill. Side returns are historical model estimates.
for(const {left,right} of frontBays.flat())
  features.push({points:rectangle((left+right)/2,.09,right-left,.18),color:'#5d8e9d'});
// Only the centered Garden Walk opening is confirmed in the frontal view.
const doors=[[null,'Apple · Garden Walk entrance',...storePoint(gardenDoor.x,gardenDoor.d)]];
const approach=[37.4416615,-122.1722715];
export const appleApproach=[37.441779,-122.172285];
// © OpenStreetMap contributors, ODbL. Nodes 5907479343, 5907479344,
// 5907479363, 5907479364, 5907479365, 5907479347. Branch east on
// 625690497 to the southwest end of 625690498. No storefront shortcut.
const westPath=[[37.4416722,-122.1722884],[37.4419299,-122.1722965],
  [37.4419288,-122.1724105],[37.4420089,-122.1724105],
  [37.4421188,-122.1724162],[37.4421205,-122.1722576]];
export const walk={
  id:'stanford',revision:g.revision,name:'Stanford Shopping Center · Garden Walk',city:'Palo Alto',
  aliases:['Stanford shopping mall Bay Area California west plaza reflecting pool Apple'],
  source:'https://assets.simon.com/htmlcontent/garden%20walk%20map%20(1).pdf',
  approach,entry:approach,levels:[],outlines:[plaza,footprint],
  paths:[[null,...westPath],[null,westPath[3],...g.poolWalk]],features,lamps:lamps.map(lamp=>point(lamp.center)),
  shops:[
    [null,t('garden.apple','Apple approach'),...appleApproach],
    [null,t('garden.pool','Reflecting pool'),...g.poolWalk[0]],
    [null,t('garden.patio','South patio'),...point([0,32])],
    [null,t('garden.bench','West bench'),...point([-5.91,7.93])],
    [null,t('garden.turn','West turn'),...westPath[2]],
    [null,t('garden.crossing','North crossing'),...westPath[4]],
    ...doors
  ]
};

export const appleDirectory={...walk,id:appleId,garden:true,name:'Stanford Shopping Center · Apple showroom',
  approach:appleApproach,entry:appleApproach,shops:walk.shops.slice(1)};
