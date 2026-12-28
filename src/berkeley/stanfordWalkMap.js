import {id as appleId,threshold,normal,half,depth,front,back,sales,service,partition,exits} from './stanfordApplePlan.js';
import {garden as g,lamps} from './stanfordWalkPlan.js';
import {projection} from './projection.js';
import {t} from '../i18n.js';

const frame=projection();
frame.center(...g.origin);
const [ox,oz]=g.offset;
const point=([x,z])=>frame.coords(x+ox,z+oz);
const [a,b,w,h]=g.pool;
const features=[];
function mark(x,z,width,height,color){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  features.push({color,points:corners.map(([u,v])=>point([x+u*width/2,z+v*height/2]))});
}
mark(a,b,w,h,'#338d97');
for(const s of [-1,1]){
  for(const z of g.rows)mark(5.93*s,z,1.56,3.92,'#637d45');
  for(const z of [-3.5,3.5])mark(a+s*5.15,b+z,1.56,3.92,'#637d45');
  for(const [x,z] of [[a+s*5.15,b],[s*5.91,7.93]])mark(x,z,.7,2,'#95572f');
}
for(const [x,z] of g.tables)mark(x,z,2.8,2.8,'#a59638');

// Project the same three openings, partition and table runs that the player
// encounters inside. Door markers are for inspection, never spawn points.
const [tx,tz]=frame.position(...threshold),dx=-Math.cos(normal),dz=Math.sin(normal);
const storePoint=(a,d)=>frame.coords(tx+a*dx-d*dz,tz+a*dz+d*dx);
function rectangle(a,d,w,h){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>storePoint(a+s*w/2,d+t*h/2));
}
const footprint=rectangle(0,depth/2,half*2,depth);
for(const [a,d,w,h] of [...sales,...service])features.push({points:rectangle(a,d,w,h),color:'#b38151'});
for(const [a,w] of partition)features.push({points:rectangle(a,(front+back)/2,w,back-front),color:'#7d766e'});
const names=['Apple · Garden Walk entrance','Apple · North entrance','Apple · South entrance'];
const doors=exits.map((e,i)=>[null,names[i],...storePoint(e.x,e.d)]);
const approach=[37.4416615,-122.1722715];
export const appleApproach=[37.441779,-122.172285];
// © OpenStreetMap contributors, ODbL. Nodes 5907479343, 5907479344,
// 5907479363, 5907479364, 5907479365, 5907479347. Exclude the disputed
// diagonal through the reflecting pool. No inferred link to the storefront.
const westPath=[[37.4416722,-122.1722884],[37.4419299,-122.1722965],
  [37.4419288,-122.1724105],[37.4420089,-122.1724105],
  [37.4421188,-122.1724162],[37.4421205,-122.1722576]];
export const walk={
  id:'stanford',revision:g.revision,name:'Stanford Shopping Center · Garden Walk',city:'Palo Alto',
  aliases:['Stanford shopping mall Bay Area California west plaza reflecting pool Apple'],
  source:'https://assets.simon.com/htmlcontent/garden%20walk%20map%20(1).pdf',
  approach,entry:approach,levels:[],outlines:[g.rim.map(point),footprint],paths:[[null,...westPath]],features,lamps:lamps.map(lamp=>point(lamp.center)),
  shops:[
    [null,t('garden.apple','Apple approach'),...appleApproach],
    [null,t('garden.pool','Reflecting pool'),...point(g.pool)],
    [null,t('garden.patio','South patio'),...point([0,32])],
    [null,t('garden.bench','West bench'),...point([-5.91,7.93])],
    [null,t('garden.turn','West turn'),...westPath[2]],
    [null,t('garden.crossing','North crossing'),...westPath[4]],
    ...doors
  ]
};

export const appleDirectory={...walk,id:appleId,garden:true,name:'Stanford Shopping Center · Apple showroom',
  approach:appleApproach,entry:appleApproach,shops:walk.shops.slice(1)};
