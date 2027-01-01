import {addLibrary} from '../../../../../berkeley/koshlandPlan.js';
import {addCourtPlan} from '../../../../../berkeley/vlsbCourt.js';
// Public portions of three handmade visits. The plans follow the installed
// geometry, not the full campus buildings. All distances are game metres.
import {mooreLift,mining,atrium,northLandings,towerFit,fossilStations} from './campusVisitFit.js';
const sources={
  moore:'https://bioeng.berkeley.edu/wp-content/uploads/BEP_HMMB2017.pdf',
  'wallace-atrium':'https://bds.berkeley.edu/sites/bds.berkeley.edu/files/pdf/VLSB_BEP-2019.pdf#page=32',
  'cal-sather-north':'https://visit.berkeley.edu/campus-attractions/campanile'
};
const sides=[-1,1];
const area=(x,z,w,d,kind='hall',name='',key)=>({x,z,w,d,kind,name,key});
const pin=(id,kind,x,z,name='',key,to=[])=>({id,kind,x,z,name,key,to,estimated:true});
const exit=(z=0)=>({...pin('outside','exit',0,z),outdoors:true});
const stair=(id,x,z,...to)=>pin(id,'stairs',x,z,'',null,to);
function floor(building,id,y,rooms,doors,features,furniture=[]){
  return {building,id:String(id),revision:1,y,rooms,doors,features,furniture,
    links:[...new Set(features.flatMap(f=>f.to))],estimated:true,excerpt:true,trainingEligible:false,
    frame:{origin:building==='cal-sather-north'?'tower axis':'public threshold',unit:'m'},source:sources[building]};
}
function moore(i){
  const {h,r,lead,side,interval,pitch,rear,inner,outer,limit}=mining;
  const back=lead+2*r,rooms=[],features=[],doors=[],furniture=[];
  const {id,face,z,end,levels}=mooreLift,level=String(i+2);
  const source=sources.moore+'#page='+(17+i);
  // The lower level covers the public lift landing only. Its exit through
  // the west wing is outside this measured lobby excerpt.
  const start=i<0?back+rear:back;
  rooms.push(area(face,start,h-face,end-start,'hall','West lift lobby'));
  doors.push([face,z,0,1.56]);
  features.push({...pin(id,'lift',face,z,'West elevator',null,levels.filter(k=>k!==level)),
    liftAxis:'x',liftDir:1,shaftClear:true,source});
  function sheet(){
    return {...floor('moore',level,interval*i,rooms,doors,features,furniture),
      revision:6,source,floorLabel:'Level '+level+' · '+(i<0?'West lift lobby':i?'Moore galleries':'Moore Lobby')};
  }
  if(i<0)return sheet();
  // BEP HMMB 2017, pp.17–19. Fit public circulation to the lobby and
  // the surveyed outer walls. Keep the two courts and the upper void clear.
  const turn=back+rear;
  function wing(x,z,w,d,name,key){
    rooms.push({...area(x,z,w,d,'hall',name,'museum.moore.'+key),wing:true});
  }
  rooms.push(area(-h,back,h-face,rear,'hall','East landing','museum.moore.eastLanding'));
  doors.push([-(face+h)/2,back,h-face,0]);
  for(const s of sides){
    const name=s>0?'West passage':'East passage',key=s>0?'west':'east';
    // The two gallery doorways lead through rooms to the rear passages.
    // Room boundaries and furniture are fitted estimates, not surveyed.
    const axis=lead+r;
    const outerWall=mining.wingWidth[+(s>0)];
    const study={...area(s>0?h:-outerWall,mining.studyFront,outerWall-h,back-mining.studyFront,'room',
      s>0?'West study room':'East study room','museum.moore.'+key+'Study'),wing:true,study:true};
    rooms.push(study);
    doors.push([s*h,axis,0,2.04],[s*20.2,back,2.8,0]);
    furniture.push([s*16.48,10.16,3.16,1.38]);
    wing(s>0?h:-21.6,back,21.6-h,rear,name,key);
    wing(s>0?18.8:-21.6,turn,2.8,38-turn,name,key);
    doors.push([s*h,back+rear/2,0,rear],[s*20.2,turn,2.8,0]);
    // Classroom bays share their inner wall with the passage. Keep
    // the access aisle on the same axis all the way to the rear rooms.
    wing(s>0?18.8:-21.6,40.7,2.8,17.2,name,key);
    doors.push([s*20.2,40.7,2.8,0]);
    for(const [j,end] of mining.classEnds.entries()){
      const start=mining.classEnds[j-1]??back;
      const room={...area(s>0?21.6:-outerWall,start,outerWall-21.6,end-start,
        'room',s>0?'West classroom':'East classroom'),wing:true,classroom:true};
      rooms.push(room);
      doors.push([s*21.6,start+2,0,2]);
      furniture.push([s*23.85,end-2,2.5,.85]);
    }
    // The uppermost level stops at the central void.
    wing(s>0?(i===2?7:0):-21.6,38,i===2?14.6:21.6,2.7,'North passage','north');
    doors.push([s*20.2,38,2.8,0]);
    if(i===2)continue;
    wing(s>0?4.8:-7.4,19.4,2.6,18.6,'Court gallery','court');
    doors.push([s*6.1,38,2.6,0],[s*6.1,19.4,2.6,0]);
    if(!i){
      wing(s>0?4.8:-7.4,40.7,2.6,14.5,'North hall','rear');
      doors.push([s*6.1,40.7,2.6,0],[s*6.1,55.2,2.6,0]);
    }
  }
  if(i<2){
    wing(-7.4,16.9,14.8,2.5,'South passage','south');
    doors.push([0,39.35,0,2.7]);
  }
  if(!i){
    wing(-inner,back,2*inner,16.9-back,'Under the stairs','underStairs');
    doors.push([0,back,2*inner,0],[0,16.9,2*inner,0]);
  }
  if(!i)wing(-7.4,55.2,14.8,2.7,'North landing','landing');

  doors.push([(face+h)/2,back,h-face,0]);
  if(!i){
    rooms.push(area(-1.2,0,2.4,lead),area(-h,lead,h*2,2*r,'room','Moore Lobby','museum.mooreRoom'));
    doors.push([0,0,2.4,0],[0,lead,2.4,0]);
    features.push({...exit(),name:'Mining Circle · Level 2',source},pin('moore-vaults','art',4.8,lead+r-.38,'Guastavino Vaults','art.moore-vaults.name'),
      pin('moore-galleries','art',-4.8,lead+r-.18,'Moore Lobby Galleries','art.moore-galleries.name'));
  }else{
    for(const s of sides){
      rooms.push(area(-h,s<0?lead:lead+r+side,2*h,r-side,'hall',s<0?'South gallery':'North gallery'),
        area(s<0?-h:10.5,lead+r-side,h-10.5,2*side));
    }
  }
  if(i){
    rooms.push(area(-inner,back,2*inner,rear));
    doors.push([0,back,2*inner,0]);
    features.push({...stair('moore-down',0,back+rear/2,String(i+1)),
      name:'Down to Level '+(i+1),source,connectionId:'moore'});
  }
  for(const s of sides){
    for(const a of [-1.5,-.5,.5,1.5])furniture.push([a*pitch,lead+r+s*side,.29,.29]);
    rooms.push(area(s<0?-outer:inner,back,outer-inner,rear,'stairs'));
    if(i===2)continue;
    rooms.push(area(s<0?-limit:outer,back,limit-outer,rear));
    doors.push([s*(outer+8.97)/2,back,8.97-outer,0]);
    features.push({...stair('moore-up/'+s,s*(limit+outer)/2,back+rear/2,String(i+3)),
      name:(s<0?'East':'West')+' stair · Up to Level '+(i+3),source,connectionId:'moore'});
  }
  return sheet();
}
function wallace(i){
  const {opening:o,lead,h,r,storey,lowerEnd,run,half,start,arc,breadth}=atrium;
  const center=lead+r,rooms=[],doors=[],features=[],furniture=[];
  const lower=lead-lowerEnd,upper=lower-run;
  // F2 wraps around the east court and returns to the south balcony.
  // Keep a single floor so both ways back to the north door stay visible.
  const sheet=(id,y)=>({...floor('wallace-atrium',id,y,rooms,doors,features,furniture),revision:id===1?4:3,
    source:sources['wallace-atrium'].split('#')[0]+'#page='+(31+id)});
  if(i<2)rooms.push(area(-1.2,upper,2.4,run,'stairs'));
  if(i===1){
    rooms.push(area(-1.2,0,2.4,upper,'hall','North entrance','museum.north'));
    doors.push([0,0,2.4,0],[0,upper,2.4,0]);
    features.push({...exit(),name:'North entrance'},
      {...stair('north-stair',0,northLandings.upper,'1'),name:'Wallace Atrium'});
  }
  if(!i){
    rooms.push(area(-1.2,lower,2.4,lowerEnd,'hall','Atrium approach'));
    doors.push([0,lower,2.4,0],[0,lead,2.4,0]);
    features.push({...stair('north-stair',0,northLandings.lower,'2'),name:'North entrance'},
      pin('north-hall','passage',0,lead-.92,'To Wallace Atrium'));
    const {osborn,wallace}=fossilStations;
    rooms.push(area(o-h,lead,2*h,2*r,'room','Wallace Atrium','museum.wallaceRoom'));
    furniture.push([o+1.14,center,4.61,2.25]);
    features.push(pin('ucmp-osborn','specimen',o-osborn[0],center-osborn[1],'Osborn · T. rex','museum.osborn'),
      pin('ucmp-wallace','specimen',o-wallace[0],center-wallace[1],'Wallace · Pteranodon','museum.wallace'));
  }else{
    // A stepped approximation of the elliptical well. The contacts in
    // wallaceAtrium use the continuous rim rather than the map segments.
    for(const s of sides){
      rooms.push(area(o-h,s<0?lead:center+4.41,2*h,r-4.41));
      for(let j=-3;j<3;j++){
        const t=(j+.5)/3,edge=6.94*Math.sqrt(1-t*t);
        rooms.push(area(s<0?o-h:o+edge,center+j*1.47,h-edge,1.47));
      }
    }
  }
  // Flat returns join the curved tread ends to the oval balcony rim.
  // The top balcony only has the arrival on the positive model-x side.
  if(i)for(const side of i===1?[-1,1]:[1]){
    rooms.push(area(o+(side>0?-7.04:half),center-start-breadth,7.04-half,2*breadth));
  }
  for(let j=0;j<8;j++){
    const x=half*(2*(j+.5)/8-1);
    rooms.push(area(o+x-half/8,center-start+arc*(1-(x/half)**2)-breadth,half/4,2*breadth,'stairs'));
  }
  if(i<2)features.push({...stair('oval-up',o+half,center-start,String(i+2)),connectionId:'oval',name:'Atrium balcony'});
  if(i)features.push({...stair('oval-down',o-half,center-start,String(i)),connectionId:'oval',name:i===1?'Fossil hall':'Atrium balcony'});
  for(const s of sides)for(const z of [-5.9,0,5.9])furniture.push([o+s*8.14,center-z,.87,.87]);
  const plan=sheet(i+1,storey*i);
  return i===1?addCourtPlan(plan):plan;
}

// Plan axes run across the north threshold and into the tower. The model
// uses the fitted survey rim. These half-spans are rounded to 1 cm.
function tower(){
  const {deck,landing,opening,lip,half,end,turn,cabX}=towerFit;
  const site='cal-sather-north',w=5.29,d=5.13,front=end;
  const lift=to=>({...pin('sather-lift','lift',cabX,front,'',null,[to]),liftDir:-1});
  const lobby=floor(site,'G',0,[area(-3.72,-d,7.44,d+front),area(cabX-1.01,front,2.02,2.03)],
    [[0,-d,2.4,0],[cabX,front,2.02,0]],[exit(-d),lift('landing'),pin('counter','service',-2.89,4-d)],
    [[-2.89,4-d,1.56,2.96],[2.65,3.7-d,.94,2.93]]);
  const stairwell=floor(site,'landing',landing,[area(-half,end,half,2.03),area(-half,-turn,half*2,turn-end),
    area(-half,-end,half,end*2,'stairs'),area(0,-end,half,end*2,'stairs')],
    [[cabX,front,half,0]],[lift('G'),stair('sather-38',cabX,end-.48,'deck')]);
  const rooms=[area(-opening,-d,opening*2,lip+d),area(-opening,end,opening*2,d-end),
    area(0,lip,opening,end-lip,'stairs')],posts=[];
  posts.push([...towerFit.playingCabin]);
  for(const s of sides){
    rooms.push(area(s<0?-w:opening,-d,w-opening,2*d));
    for(const k of sides)posts.push([s*(w+2.98)/2,k*(d+2.98)/2,w-2.98,d-2.98]);
  }
  const terrace=floor(site,'deck',deck,rooms,[[.86,end,opening,0]],
    [stair('sather-38',-cabX,end-.48,'landing'),pin('carillon','art',0,-3.5,'Carillon','tower.carillon')],posts);
  return [lobby,{...stairwell,floorLabel:'Lift landing',floorKey:'tower.landing'},
    {...terrace,floorLabel:'Observation deck',floorKey:'tower.deck'}];
}
export const campusGalleryPlans=[...[0,1,2,-1].map(moore),...addLibrary([0,1,2].map(wallace)),...tower()];
