// 2101 VLSB. North-door frame, metres. Estimated registration, not a survey.
// https://guides.lib.berkeley.edu/Bioscience-Tour (plan revised 2018-08-20)
// F2 of VLSB is the library's entry level. Its mezzanines are NOT VLSB F3.
import {atrium} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';
export const librarySource='https://libapps.s3.amazonaws.com/accounts/20577/images/biosplan.png';
export const mouth=atrium.opening-atrium.h,axis=atrium.lead+atrium.r,clear=3.6;
export const ids=['2','LM','UM'],rise=3.38;
// https://guides.lib.berkeley.edu/Bioscience-Tour · public stations on the east wall,
// quiet carrels behind compact stacks, two LM group rooms. Fit, finishes and seat
// positions estimated. Positive z is south, measured from the public north door.
export const publicPCs={x:-22.63,z:41.7,count:9,pitch:1.02};
export const carrels={x:-62.5,z:34,count:5,pitch:1.64};
export const groupBays=[43.775,46.525],groupFront=-58.9,groupClear=1.38;
export const stationZ=(row,i)=>row.z+(i-(row.count-1)/2)*row.pitch;
export const lift={x:-47,z:32.7,id:'koshland-lift',dir:1};
export const stairs=[['north',27.4,21.8],['south',40.5,46.1]];
export const name='Marian Koshland Bioscience Library';
export function addLibrary(decks){
 const entry=decks.find(p=>p.id==='2');
 entry.sources=[entry.source,librarySource];
 entry.revision=17;
 entry.floorLabel='F2 · Atrium, courtyard & Koshland Library';
 const plans=[entry,...ids.slice(1).map((id,i)=>({
  id,building:entry.building,revision:17,y:entry.y+(i+1)*rise,estimated:true,excerpt:true,
  trainingEligible:false,floorLabel:(i?'Upper':'Lower')+' mezzanine · Koshland',
  source:librarySource,rooms:[],features:[],doors:[],furniture:[],frame:entry.frame
 }))];
 for(const [i,f] of plans.entries()){
  const hall=(x,z,w,d,label='')=>f.rooms.push({x,z,w,d,kind:'hall',name:label,koshland:true});
  const door=(...d)=>f.doors.push(d);
  function mark(id,kind,name,x,z,to=[],other={}){
   f.features.push({id,kind,name,x,z,to,estimated:true,koshland:true,...other});
  }
  if(!i){
   hall(-22,axis-3,22+mouth,6,'2101 · Library entrance');
   hall(-36,10,14,48,name);
   hall(-50,20,14,27.9,'Library stacks');
   // Keep the same open stair wells as the mezzanines. A base slab
   // beneath the first flight would win the nearest-surface query.
   hall(-53,20,3,1.8);
   hall(-53,27.4,3,13.1);
   hall(-53,46.1,3,1.8);
   door(mouth,axis,0,clear);
   for(const side of [-1,1])door(-22,axis+side*1.46,0,1.24);
   f.furniture.push([-19,axis,1.66,2.3],[-22,axis,.15,1.68],
    [-26.6,axis,1.7,4.69],[-26.6,40.6,1.7,2.72],[-31.7,50.55,1.28,4.44],
    [-27.8,50.55,1.28,4.44],[-25.5,24.5,1.28,4.44],[-59,axis,1.28,4.44],[-55.95,axis,1.28,4.44]);
   for(const side of [-1,1])for(let n=0;n<5;n++){
    f.furniture.push([-32,axis+side*(3.6+n*1.61),5.3,.51],[-41.25,axis+side*(5.98+n*1.65),6.7,.51]);
   }
   door(-36,axis,0,27.9);
   for(const x of [-50,-53]){
    door(x,axis,0,13.1);
    for(const z of [20.9,47])door(x,z,0,1.8);
   }
   mark('bio-entry','passage','2101 · '+name,mouth,axis);
   mark('bio-return','passage','Return to Wallace Atrium',-17.15,axis);
   mark('bio-skull','specimen','Triceratops · Adult and baby',-19,axis,[],{key:'museum.koshlandSkulls'});
   mark('bio-desk','service','Circulation & reserves',-24.4,axis);
   mark('bio-reference','service','Reference desk',-24.8,40);
   mark('bio-computers','computer','Research computers',-30,49);
   for(const row of [publicPCs,carrels]){
    const dir=row===publicPCs?-1:1;
    f.furniture.push([row.x,row.z,.76,row.count*row.pitch]);
    for(let j=0;j<row.count;j++)f.furniture.push([row.x+dir*.8,stationZ(row,j),.44,.46]);
   }
   mark('bio-public','computer','Public research computers',-24.4,42.72);
   mark('bio-carrels','study','Quiet carrels',-60.95,34);
   door(-26.15,30.6,2.3,0);
   door(-38,axis,0,6.16);
   for(const side of [-1,1])f.furniture.push([-42.8,axis+side*1.36,.98,1.36],[-39.68,axis+side*2.54,1.9,.82]);
   for(const x of [-33.96,-30.45])f.furniture.push([x,55.36,1.92,.88]);
   f.furniture.push([-24.06,51.24,1.92,.88]);
   mark('bio-training','passage','Library training room',-26,28.14);
   mark('bio-print','printer','Printing & scanning',-41,34);
   mark('bio-compact','passage','Compact shelving',-56.1,29.95);
   mark('bio-journals','passage','New books & journals',-24,53);
   for(const z of [25.5,42.4])mark('bio-pc-'+z,'computer','Full access computer',-47.24,z);
  }else{
   hall(-53,27.4,3,13.1,'Catwalk');
   hall(-50,30.15,4.5,7.7,'Lift landing');
   door(-53,33.95,0,13.1);door(-50,33.95,0,7.7);
   for(const z of [20,46.1]){
    hall(-53,z,3,1.8);
    door(-53,z+.9,0,1.8);
   }
  }
  if(i){
   for(let n=0;n<8;n++)f.furniture.push([-59.1,28.1+n*1.67,5.6,.51]);
  }else for(const z of [21,46.9])for(let j=0;j<3;j++)
   f.furniture.push([-59.1,z+(z>34?-1:1)*j*1.64,4.6,.51]);
  if(!i)for(const z of [26.8,27.47,28.14,28.81])f.furniture.push([-59.1,z,4.6,.56]);
  if(i===1){
   // Lower mezzanine south corner, two rooms opening to shared study.
   // The opposing conference room is not included in the visit.
   hall(-63,25.5,10,16.9,'RC601 – SB196');
   hall(-60.4,20,7.4,5.5,'Study area');
   hall(groupFront,42.4,-53-groupFront,5.5,'Study area');
   for(const z of [25.5,42.4])door(-54.15,z,2.3,0);
   for(const z of groupBays){
    hall(-63,z-1.375,groupFront+63,2.75,'Group study');
    door(groupFront,z,0,groupClear);
    f.furniture.push([-61.36,z,1.84,.84]);
    mark('bio-study-'+z,'study','Group study',groupFront-.77,z);
   }
   f.furniture.push([-57.42,22.75,2.8,.96],[-56.76,45.2,2.8,.96]);
  }else hall(-63,20,10,27.9,i?'SB197 – Z':'Study atrium');
  if(i===2)for(const z of [22.5,44.75])f.furniture.push([-56.85,z,2.36,.88]);
  mark(lift.id,'lift','Library elevator',lift.x,lift.z,ids.filter(id=>id!==f.id),{liftDir:1,shaftClear:true});
  for(const [side,a,b] of stairs){
   const sign=Math.sign(b-a),key='bio-'+side,label=side==='north'?'North':'South';
   if(i<2){
    f.rooms.push({x:-52.7,z:Math.min(a,b),w:2.4,d:5.6,kind:'stairs',name:'',koshland:true});
    mark(key+'-'+i,'stairs',label+' stairs · '+(i?'Upper':'Lower')+' mezzanine',-51.5,a-sign*.58,[ids[i+1]],
     {flights:[{to:ids[i+1],runs:[[-51.5,a,-51.5,b,2.4,rise,20]]}]});
    door(-51.5,a,2.4,0);
   }
   if(i){
    mark(key+'-'+(i-1),'stairs',label+' stairs · '+(i===1?'Entry floor':'Lower mezzanine'),-51.5,b+sign*.65,[ids[i-1]]);
    door(-51.5,b,2.4,0);
   }
  }
 }
 for(const f of plans)f.links=[...new Set(f.features.flatMap(p=>p.to||[]))];
 return [...decks,...plans.slice(1)];
}
