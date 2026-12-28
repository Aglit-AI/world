// UC Berkeley Library, August 2026 guide. Page coordinates below are diagram
// pixels at 100.8 dpi. Register on the paired lifts relative to F3's main
// south threshold, never the separate cafe entrance. Draft only, no live travel.
// map-ref: cal-moffitt-lower
// Official sheets inspected 2026-12-27. F3 p.3 main threshold (475,685),
// lift pair (573,433). No rotation. Estimated metres per pixel below.
const guide='https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf';
const building='campus-slot-29';
const frame={unit:'m',origin:'F3 south main entrance midpoint',xScale:1,
  west:'-x',north:'-z',width:61,depth:47,estimated:true,planOnly:true};
const round=n=>Math.round(n*100)/100;
function sheet(id,y,cx,cz,scale,draw){
  const page=Number(id);
  const meta={building,floor:id,source:guide+'#page='+id,page,
    estimated:true,planOnly:true,trainingEligible:false};
  const rooms=[],features=[];
  const x=u=>round(6.61+(u-cx)*.0675/scale);
  const z=v=>round(-20.41+(v-cz)*.081/scale);
  function room(key,name,left,top,right,bottom,kind='room',note=''){
    rooms.push({...meta,id:'f'+id+'-'+key,name,kind,x:x(left),z:z(top),
      w:round(x(right)-x(left)),d:round(z(bottom)-z(top)),note});
  }
  function mark(key,kind,name,u,v,note){
    features.push({...meta,id:'f'+id+'-'+key,kind,name,x:x(u),z:z(v),
      outdoors:false,to:[],note});
  }
  draw(room,mark);
  const lower=id==='1';
  // The guide shows east mouths and a west return. Snap the two symbols
  // to one well. Lane order, guard heights, risers and clearances inferred.
  const to=lower?'2':'1';
  const stop={...meta,id:'f'+id+'-central',kind:'stairs',name:'Central stairs · F1–F2',
    x:-11.37,z:lower?-18.3:-15.95,outdoors:false,to:[to],note:central,
    well:{x:-16.2,z:-19.7,w:4.83,d:5.15},inferred:true};
  if(lower)stop.flights=[{to,runs:[
    [-11.37,-18.3,-14.6,-18.3,2.1,2.02,12],
    [-14.6,-15.95,-11.37,-15.95,2.1,2.02,12]
  ],landing:{after:1,x:-16.2,z:-19.7,w:1.6,d:5.15,y:y+2.02}}];
  features.unshift(stop);
  // Keep both approaches clear. Walls are [centre x,z,width,depth,height].
  // Never span the east opening of the active lane with a guard.
  function hall(key,l,t,r,b,wallSegments=[]){
    rooms.push({...meta,id:'f'+id+'-'+key,name:'',kind:'hall',x:l,z:t,
      w:round(r-l),d:round(b-t),wallSegments,inferred:true});
  }
  const north=lower?z(438):z(434),south=lower?z(503):z(519);
  hall('north',lower?x(240):x(115),lower?z(421):z(412),lower?x(628):x(599),north,
    [[-13.785,-19.7,4.83,.1,1.12],[-16.2,-17.125,.1,5.15,1.12]]);
  hall('south',lower?x(240):x(115),south,lower?x(550):x(599),lower?z(520):z(536),
    [[-13.785,-14.55,4.83,.1,1.12]]);
  hall('approach',-11.37,north,lower?x(468):x(356),south,
    [[-11.37,lower?-15.95:-18.3,.1,2.3,1.12]]);
  if(lower)hall('west',x(331),north,-16.2,south);
  // F2 p.2 solid square in the study area. Extent and height estimated.
  if(!lower)hall('column-bay',x(391),z(536),x(432),z(662),
    [[x(411.5),z(584.5),2.39,2.86,4.04]]);
  return {...meta,id,y,revision:2,frame:{...frame},floorLabel:'F'+id+' · Moffitt',
    rooms,features,doors:[],furniture:[],excerpt:true};
}
const classroomAccess='Classrooms 101–106 require the separate entrance on F3. No connection from the F1 study area.';
const liftLimit='Lift symbol only. Stops, access and step-free continuity unverified.';
const stairLimit='Stair symbol only. Destinations and access unverified.';
const central='The guide identifies this stair between F1 and F2 only.';

export const lowerPlans=[
  // F1 · UC Berkeley Library 08.2026, moff-allfloors.pdf#page=1
  // Testing, study and classroom wing. Paired lifts (687,430), scale 1.
  sheet('1',-8.08,687,430,1,(room,mark)=>{
    room('quiet','Quiet Study',226,268,442,421);
    room('quiet-ne','',443,388,628,421);
    room('quiet-w','',240,438,331,503);
    room('quiet-e','',468,438,628,503);
    room('quiet-s','',226,520,442,589);
    room('quiet-se','',442,520,550,550);
    room('quiet-sw','',337,589,442,632);
    room('175','Computer-Based Testing Facility 175',550,254,765,385,'room','Proctored exams.');
    room('151','Reflection Room 151',226,590,336,672);
    room('145','Classroom 145',550,553,766,689);
    // The guide groups 101–106 but shows no separate room 105.
    for(const [number,l,t,r,b] of [[106,819,336,902,421],[102,903,336,983,443],
      [104,789,440,879,498],[103,818,531,902,605],[101,903,488,983,605]]){
      room(number,'Classroom '+number,l,t,r,b,'room',classroomAccess);
    }
    mark('main','stairs','Main stairs',696,504,stairLimit);
    mark('east','stairs','East stairs',749,489,stairLimit);
    mark('wing','stairs','Classroom wing stairs',1011,470,classroomAccess+' '+stairLimit);
    mark('lifts','lift','Elevators',687,430,liftLimit);
    mark('wing-lift','lift','Classroom wing elevator',808,568,classroomAccess+' '+liftLimit);
  }),
  // F2 · UC Berkeley Library 08.2026, moff-allfloors.pdf#page=2
  // Studios, booths, column and F1 link. Lifts (638,428), scale 1.16.
  sheet('2',-4.04,638,428,1.16,(room,mark)=>{
    room('261','Maker Studio 261',115,239,225,409);
    room('265','Learning Studio 265',226,246,349,369);
    room('267','Discovery Hub 267',249,369,326,412);
    room('271','Scholar in Residence 271',474,380,523,411);
    room('273','Scholar in Residence 273',523,380,567,411);
    room('study','Study and Collaborate',115,536,391,662);
    room('study-east','',432,536,568,662);
    room('study-sw','',115,662,225,708);
    room('study-w','',148,434,245,519);
    room('study-e','',356,434,568,519);
    for(const [row,letters,left,top,pitch] of [['north','DCBA',353,381,30],
      ['south','KJIHGFEDCBA',278,695,27]]){
      [...letters].forEach((letter,i)=>{
        const u=left+i*pitch;
        room(row+'-'+letter,'Study booth '+letter,u,top,u+pitch,top+29);
      });
    }
    mark('main','stairs','Main stairs',644,512,stairLimit);
    mark('east','stairs','East stairs',705,495,stairLimit);
    mark('wing','stairs','East wing stairs',1007,473,stairLimit);
    mark('lifts','lift','Elevators',638,428,liftLimit);
    mark('wing-lift','lift','East wing elevator',772,585,liftLimit);
    mark('water','service','Water-refill station',579,390,'North of the elevators.');
    mark('wc-n','service','Women’s restroom',649,378,'North core.');
    mark('wc-s','service','Men’s restroom',661,557,'South core.');
    mark('wc-ne','service','Men’s restroom',780,463,'East core.');
    mark('wc-se','service','Women’s restroom',780,511,'East core.');
  })
];

import {buildCirculation} from '../submaps/buildCirculation.js';

// UC Berkeley Library, August 2026 moff-allfloors.pdf pp.1–2.
// F1 Quiet Study, F2 Study and Collaborate + south edge of Maker Studio 261.
// Only assemble under the main-library root. No side effects from loading maps.
// Render rows follow libraryWing. The caller owns batching and world transforms.
export function buildMoffittLower({parts,sign,fullPlate=false}){
  const [one,two]=lowerPlans;
  const stop=f=>f.features.find(p=>p.id==='f'+f.id+'-central');
  const {well,flights:[flight]}=stop(one), {landing,runs}=flight;
  const {x:L,z:N}=well,R=round(L+well.w),S=round(N+well.d);
  const y1=one.y,y2=two.y,rise=y2-y1;
  const ink=0x243d47,oak=0xc99762,paper=0xeee8da,stone=0xbdb7aa;
  let serial=0;
  function box(key,x,y,z,w,h,d,color,kind='trim',rz=0){
    parts.push(['moffitt/lower/'+key+'/'+serial++,x,y,z,w,h,d,color,kind,false,0,rz]);
  }
  const wall=(key,x,y,z,w,h,d,c=paper)=>box(key,x,y+h/2,z,w,h,d,c,'solid');
  const get=(f,key)=>f.rooms.find(r=>r.id==='f'+f.id+'-'+key);
  const right=r=>round(r.x+r.w),bottom=r=>round(r.z+r.d);
  const maker=get(two,'261'),mx=maker.x+maker.w*41/110,mz=bottom(maker);
  // Only the short white opening near sheet pixel 156 is supported. Stop at
  // the sill. No studio interior, credential gate, classroom or lift route.
  const threshold={x:mx,z:mz,width:1.45,room:'261',estimated:true};
  const decks=[];
  function band(f,l,r,n,s){
    decks.push({floor:f.id,x:l,z:n,w:round(r-l),d:round(s-n),kind:'hall'});
  }
  for(const f of lowerPlans){
    const first=f===one,n=get(f,'north'),s=get(f,'south');
    const west=n.x,east=first?right(get(f,'quiet-e')):right(get(f,'study-e'));
    // Clip the entire shaft from both decks. The blue areas and the white
    // aisles share a single surface, without duplicate approach slabs.
    band(f,west,east,n.z,N);
    band(f,west,L,N,S);
    band(f,R,east,N,S);
    band(f,west,east,S,bottom(s));
    if(first){
      const q=get(f,'quiet'),se=get(f,'quiet-se'),sw=get(f,'quiet-sw');
      band(f,q.x,right(q),q.z,n.z);
      band(f,right(q),east,get(f,'quiet-ne').z,n.z);
      band(f,q.x,right(se),bottom(s),bottom(se));
      band(f,q.x,right(q),bottom(se),sw.z);
      band(f,sw.x,right(sw),sw.z,bottom(sw));
    }else{
      const a=get(f,'study'),b=get(f,'study-sw');
      band(f,west,east,bottom(s),bottom(a));
      band(f,west,right(b),bottom(a),bottom(b));
    }
  }
  // Temporary construction records only. Never publish these as map floors
  // or enable travel on the original plan-only records.
  const construction=lowerPlans.map(f=>({id:f.id,y:f.y,
    rooms:decks.filter(d=>d.floor===f.id),
    features:[{...stop(f),planOnly:false}]}));
  const circulation=buildCirculation(construction,{
    slab(x,y,z,w,d){
      const tread=w<.5;
      if(fullPlate&&!tread)return;
      box(tread?'tread':'deck',x,y-.09,z,w,.18,d,tread?stone:y===y1?0x849b9d:0xb6a58d,'walk');
    },
    wall:(x,y,z,w,h,d)=>wall('partition',x,y,z,w,h,d),
    trim(x,y,z,dx){box('nosing',x-Math.sign(dx)*.114,y+.003,z,.034,.006,2.08,ink)}
  });
  box('turn',landing.x+landing.w/2,landing.y-.09,landing.z+landing.d/2,
    landing.w,.18,landing.d,stone,'walk');
  // The two flights share an open west landing. Stop the spine at its edge.
  const spine=(runs[0][1]+runs[1][1])/2;
  for(const z of [N,S])wall('stringer',(L+R)/2,y1,z,well.w,rise+1.1,.1,ink);
  wall('west-return',L,y1,spine,.1,rise+1.1,well.d,ink);
  wall('spine',(landing.x+landing.w+R)/2,y1,spine,R-landing.x-landing.w,rise+1.1,.1,ink);
  for(const [i,[x,z,X,,width,h]] of runs.entries()){
    const base=i?landing.y:y1;
    for(const side of [-1,1]){
      for(const t of [.08,.5,.92])box('rail-post',x+(X-x)*t,base+t*h+.465,z+side*(width/2-.08),.05,.93,.05,ink);
      box('handrail',(x+X)/2,base+h/2+.93,z+side*(width/2-.08),
      Math.hypot(X-x,h),.075,.08,oak,'trim',Math.atan(h/(X-x)));
    }
    // Keep the opposite deck closed, leaving the lane mouth and headroom free.
    wall('mouth-guard',R,i?y1:y2,z,.1,i?rise-.45:1.1,2.25,ink);
    sign?.(i?'F1   ↓   QUIET STUDY':'F2   ↑   MAKER STUDIO',R+.07,(i?y2:y1)+2.55,z,Math.PI/2,2);
  }
  const [cx,cz,cw,cd,ch]=get(two,'column-bay').wallSegments[0];
  wall('column',cx,y2,cz,cw,ch-.2,cd,stone);
  // Close only exposed edges of the study excerpt. Subtract adjacent bands
  // so neither the corridors nor the stair mouths acquire a cross-wall.
  if(!fullPlate)for(const a of decks){
    const y=a.floor==='1'?y1:y2;
    for(const vertical of [true,false])for(const high of [true,false]){
      const lo=b=>vertical?b.z:b.x,hi=b=>vertical?bottom(b):right(b);
      const edge=(b,end)=>vertical?(end?right(b):b.x):(end?bottom(b):b.z);
      const k=edge(a,high);
      let spans=[[lo(a),hi(a)]];
      function omit(l,r){
        spans=spans.flatMap(([u,v])=>[[u,Math.min(l,v)],[Math.max(r,u),v]].filter(([p,q])=>q-p>.001));
      }
      for(const b of decks)if(a.floor===b.floor&&edge(b,!high)===k)omit(lo(b),hi(b));
      if(vertical&&(k===R||k===L))omit(N,S);
      if(!vertical&&(k===N||k===S))omit(L,R);
      if(y===y2&&!vertical&&k===get(two,'north').z)omit(mx-threshold.width/2,mx+threshold.width/2);
      for(const [l,r] of spans){
        const x=vertical?k:(l+r)/2,z=vertical?(l+r)/2:k,w=vertical ? .1:r-l,d=vertical?r-l:.1;
        wall('edge',x,y,z,w,rise-.18,d);
        box('base',x,y+.1,z,w+.025,.2,d+.025,ink);
      }
    }
  }
  const apron=get(two,'north').z-mz;
  // In the full building the studio and its door share the mapped bay.
  if(!fullPlate){
  box('sill',mx,y2-.045,mz+apron/2,threshold.width,.09,apron,oak,'walk');
  wall('studio-limit',mx,y2,mz-.05,threshold.width,rise-.18,.1,ink);
  for(const dx of [-1,1])wall('jamb',mx+dx*threshold.width/2,y2,mz+apron/2,.1,rise-.18,apron+.1,oak);
  box('lintel',mx,y2+3.16,mz+apron/2,1.54,1.4,apron,oak);
  sign?.('261   MAKER STUDIO',mx,y2+2.74,mz+apron+.02,0,1.9);
  // Capital Strategies renovation views web03–05 inform the pale ceiling,
  // warm worktops and colored upholstery. Layout and all finishes inferred.
  for(const d of decks)box('soffit',d.x+d.w/2,d.floor==='1'?y2-.24:-.24,
    d.z+d.d/2,d.w,.1,d.d,paper);
  box('well-cap',(L+R)/2,-.24,spine,well.w,.1,well.d,paper);
  }
  const furniture=[];
  function table(y,x,z,quiet){
    const w=quiet?1.65:2.5,d=quiet ? .85:1.05;
    const fabric=quiet?0x365967:0xab5843;
    furniture.push({floor:y===y1?'1':'2',x,z,w,d,estimated:true});
    wall('top',x,y+.69,z,w,.075,d,oak);
    for(const side of [-1,1]){
      wall('trestle',x+side*(w/2-.18),y,z,.075,.69,d-.18,ink);
      for(const dx of quiet?[0]:[-.64,.64]){
        const p=x+dx,q=z+side*(d/2+.41);
        wall('stool',p,y,q,.48,.46,.48,fabric);
        wall('back',p,y+.46,q+side*.2,.48,.46,.075,fabric);
      }
    }
    if(quiet)box('privacy',x,y+.97,z,w-.08,.41,.045,0x526d73);
    box('pendant',x,y+3.48,z,w,.09,.27,ink);
    box('diffuser',x,y+3.42,z,w-.08,.035,.23,0xffedca,'emitter');
  }
  for(const x of [-22,-18,-14])for(const z of [-30.7,-25.3])table(y1,x,z,true);
  for(const x of [-21,-4,0])table(y1,x,-17.15,true);
  for(const x of [-20,-6,0])table(y2,x,-17.1,false);
  for(const x of [-21,-15,-10,.1])table(y2,x,-9.45,false);
  if(!fullPlate)sign?.('F1   QUIET STUDY',-17,y1+2.4,get(one,'quiet').z+.07,0,3);
  if(!fullPlate)sign?.('F2   STUDY + COLLABORATE',-12,y2+2.4,bottom(get(two,'study'))-.07,Math.PI,3.8);
  function surface(x,z,feet){
    if(!Number.isFinite(feet))return;
    if(x>=L&&x<=right(landing)&&z>=N&&z<=S&&Math.abs(feet-landing.y)<1.5)return landing.y;
    if(Math.abs(x-mx)<=threshold.width/2&&z>=mz&&z<=mz+apron&&Math.abs(feet-y2)<1.5)return y2;
    return circulation.surface(x,z,feet);
  }
  return {surface,issues:circulation.issues,threshold,furniture,well,landing};
}

