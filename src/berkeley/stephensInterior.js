// Stephens Hall, public circulation study. Not a survey or an access guarantee.
// UC Space Plan IV 7.3–5 (record 265183), Townsend Feb 2005 p5, CAS July 1998.
// Dimensions estimated against campus 55. +x east along facade, +z down the wing.
import * as T from 'three';
import {installLifts} from './libraryLifts.js';

export const heights=[-4.88,-1.78,1.32,5.36,9.55,13.7,18.8];
const source='https://digicoll.lib.berkeley.edu/nanna/record/265183/files/berkeley_space_plan_v2_4.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0';
const building='campus-slot-50';
export const contains=([a,b,c,d],x,z)=>x>=a&&x<=b&&z>=c&&z<=d;
const wings=[
 [[-19,2,-8,0],[-19,-5,0,22],[-19,3,22,30]],
 [[-19,3.8,-8,0],[-19,2,0,4],[-19,-5,4,22],[-5,-1,4,22],[-19,3,22,30],[-7,-3,30,35]],
 [[-19,3.8,-8,0],[-5.8,3.8,-16.3,-8],[-19,-5,0,22],[-5,-1,0,4],[-19,3,22,30],[-7,-3,30,35],[9,13,-8,0],[9,21,-27,-8]],
 [[-19,13,-8,0],[-5.8,3.8,-16.3,-8],[-19,-5,0,22],[-19,3,22,30],[-7,-3,30,35],[9,21,-27,-8]],
 [[-5.8,13,-13,0],[-5.8,3.8,-16.3,-13],[9,21,-27,-13],[13,21,-13,-8]],
 [[-5.8,9,-13,0],[-5.8,3.8,-16.3,-13]]
];
// The west reading room is double height, as is the upper north hall.
const holes=[[],[[-14,-6.8,1,21],[-6.5,-3.5,31.5,34.05]],
 [[-6.5,-3.5,31.5,34.05]],[[10.3,12.3,-6.7,-1.5]],
 [[10.3,12.3,-6.7,-1.5]],[[-5.8,3.8,-16.3,0],[5.6,7.6,-6.7,-1.5]]];
export function plansForStephens(){
 return wings.map((shell,n)=>{
   const id=String(n||'G'),rooms=[],features=[],doors=[],furniture=[];
   function room(a,b,c,d,name='',kind='hall'){
     rooms.push({x:a,z:c,w:b-a,d:d-c,id:id+'-'+rooms.length,name,kind});
   }
   if(n===0){
     room(-19,-5,0,22,'30 · Ethnic Studies Library','room');
     room(-19,3,22,30);
   }else if(n===1){
     room(-19,3.8,-8,0);room(-19,2,0,1);room(-19,-14,1,21,'Mezzanine');
     room(-6.8,-1,1,21,'120');room(-1,2,1,4);
     room(-19,-1,21,22);room(-19,3,22,30);room(-7,-3,30,35);
     room(2,9,0,4,'East court');room(3.98,8.82,-5,0,'','stairs');
   }else{
     for(const [a,b,c,d] of shell){
       if(n===5&&c===-16.3)continue;
       const label=n===2?(c===22?'220 · Townsend':c===0&&a===-19?'230':''):
         n===3?(c===-8?'340':c===-16.3?'342':c===-27?'360':''):
         n===4?(c===-13&&a<0?'440':c===-27?'470':''):c===-13?'543':'';
       room(n===5?3.8:a,b,c,d,label);
     }
     if(n===2){room(3.8,9,-13,0,'Breezeway');room(-5,-1,4,22,'Terrace')}
   }
   if(n===1||n===2)features.push({id:'court-stair',name:'Breezeway steps',kind:'stairs',x:6.4,z:n===1?0:-5,to:['1','2']});
   if(n===1||n===2)doors.push([-5,31.5,1.56,0]);
   if(n===2)doors.push([6.4,-13,4.54,0]);
   if(n===1||n===2)features.push({id:'south-lift',x:-5,z:31.5,kind:'lift',name:'South lift',liftDir:-1,to:['1','2']});
   return {building,id,revision:1,source,estimated:true,excerpt:true,trainingEligible:false,
     mapOrigin:'generated-collision',footprints:[],floorLabel:id,y:heights[n],rooms,features,doors,furniture,stairs:[],lifts:[],shell,holes:holes[n]};
 });
}

export function interior({plans,root,box,wall,stop,base,deck,rail,stairs,lamp}){
 for(const [n,p] of plans.entries()){
   const y=p.y;
   for(const [a,b,c,d] of p.shell){
     // Split at every slab void, including the lift shaft and stair flights.
     const edges=(lo,hi,i)=>[...new Set([lo,hi,...p.holes.flatMap(h=>h.slice(i,i+2)).filter(v=>v>lo&&v<hi)])].sort((u,v)=>u-v);
     const xx=edges(a,b,0),zz=edges(c,d,2);
     for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
       const x=(xx[i]+xx[i-1])/2,z=(zz[j]+zz[j-1])/2;
       if(!p.holes.some(h=>contains(h,x,z)))deck(xx[i-1],xx[i],zz[j-1],zz[j],y,0xb6a692);
     }
   }
   for(const r of p.rooms){
     if(r.w<3||r.d<3||r.name==='Terrace'||r.name==='Breezeway')continue;
     for(let z=r.z+2;z<r.z+r.d;z+=5){
       const x=r.x+r.w*.5;
       if(!p.holes.some(h=>contains(h,x,z)))lamp(x,heights[n+1]-.28,z);
     }
   }
 }
 // Atrium guards at the real voids. No false slab across the reading room.
 for(const [n,a,b,c,d] of [[1,-14,-6.8,1,21],[5,-5.8,3.8,-16.3,0]]){
   const y=heights[n];
   if(n===1){rail(a,c,a,d,y);rail(a,c,b,c,y);rail(a,d,b,d,y)}
   rail(b,c,b,d,y);
 }
 for(const [n,x] of [[2,11.3],[3,11.3],[4,6.6]]){
   stairs(x,-6.7,-1.5,2,heights[n],heights[n+1]);
   for(const j of [n,n+1])plans[j].features.push({id:'flight-'+n,name:n+' – '+(n+1),kind:'stairs',x,z:-4.1,to:[String(n),String(n+1)]});
 }
 // Preserve the visitor passage along the third floor. Leave unconfirmed
 // offices solid, with recesses at the directory positions.
 for(const [x,z,w,d] of [[-12,10.9,.16,21.8],[-9,10.9,.16,21.8],[-15.5,0,7,.17],[-7,0,4,.17],
   [-2,-8,7.6,.16],[2.6,-8,2.4,.16],[10,-8,2,.16],[13,-17,.16,18],[17,-17,.16,18]]){
   wall(x,heights[3],z,w,4.02,d,0xddcfb8);
 }
 // Ground library, west gallery, Townsend and upper seminar tables.
 for(const [n,x,z] of [[0,-10,5],[0,-10,12],[0,-10,18],[2,-12,8],[2,-12,16],[2,-2,26],[4,-1,-7]]){
   const y=heights[n];
   box(x,y+.75,z,2.8,.095,1.14,0xaf7644);stop(x,y,z,2.8,.8,1.14);
   for(const s of [-1,1]){
     box(x+s*1.17,y+.36,z,.1,.72,.94,0x4c4039);
     for(const t of [-1,1]){
       const u=x+t*.74,v=z+s*.97;
       box(u,y+.45,v,.51,.09,.48,0x42716b);box(u,y+.67,v+s*.22,.51,.53,.07,0x845a35);
       for(const k of [-1,1])box(u+k*.2,y+.21,v,.045,.42,.39,0x503e2c);
       stop(u,y,v,.52,.95,.5);
     }
   }
   plans[n].furniture.push([x,z,2.8,1.14]);
 }
 for(let i=0;i<4;i++){
   const x=-16.5,z=9+i*3.1,y=heights[0];
   plans[0].furniture.push([x,z,2.9,.53]);
   wall(x,y,z,2.9,1.86,.53,0x835437);
   for(let k=0;k<4;k++)for(let j=0;j<12;j++)box(x-1.29+j*.234,y+.24+k*.43,z-.26,.21,.31,.085,[0x294a52,0x953f36,0xbaa068,0x465967][(j+3*k+i)%4]);
 }
 for(const x of [-14,-6.8])for(const z of [2,8,14,20])wall(x,heights[0],z,.38,6.2,.38,0xe4dfce);
 const lift=installLifts({T,root,box,wall,zone:()=>{},base,plans,
   liftBanks:[{id:'south-lift',xs:[-5],z:31.5,dir:-1,levels:['1','2']}]});
 lift.bind((x,z)=>stop(x,0,z,1.57,2.56,.12));
 return lift;
}

