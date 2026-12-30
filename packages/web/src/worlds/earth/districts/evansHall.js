// map-ref: cal-evans-west
// Local plan x north, z east, metres from the fitted 5-west stair sill.
// MGSA 2026 edition https://math.berkeley.edu/~mgsa/officedraw/main.html?year=2026
// North left, east up. Approximately (528-px,365-py)*.0594 + (0,18.79)
// using the fitted 55.96 x 40.11 shell. Check: south lift face at px743.
// Public circulation and teaching spaces. No occupancy data. Inspected 2026-12-28.
// https://www.openstreetmap.org/relation/6411209 (2024) counts 11 levels.
import * as T from 'three';
import {box as solid,createStore,createSolids,doorLeaf} from '../../../mechanics/climb/solids.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {installLifts} from './libraryLifts.js';
import {G} from '../../../core.js';
import {evansFaces,evansLevels,westCourtFace,moveWestPair,upperEntries,upperMotion} from './fittedHall.js';

const access='https://odac.berkeley.edu/wayfinding/campus-buildings/evans-hall';
const building='campus-slot-5',revision=462;
const ids=['G','1','2','3','4','5','6','7','8','9','10'];
const cream=0xe0ddd1,steel=0x454744,oak=0x996748,porcelain=0xf2f0e8;
// October 1981 Berkeley Campus Space Plan II.1.3–6 (PDF pp 15–18),
// reconciled with ODAC, Statistics, Economics and Math room listings.
// Fit to the mounted cores. Bounds and open door positions are estimates.
// MGSA Office Draw supplies numbers and adjacency only. Generic work
// areas represent those bays without identities or real access claims.
function teachingPlan(f,n){
  const {west,east,side,bay,wing}=evansFaces();
  const names={'611':'Peixotto Room','938':'MUSA lounge','970':'Math reception','1011':'Jerzy Neyman room','1015':'Math lounge'};
  function space(id,x,z,X,Z,door,glass='',lobby=false){
    const w=X-x,d=Z-z;
    f.rooms.push({id:f.id+'-space-'+id,x,z,w,d,kind:'room',number:lobby?null:id,name:lobby?id:'Evans '+id+(names[id]?' · '+names[id]:''),
      estimated:true,door,glass,lobby});
    {
      // The corridor-facing lobby edge is open over its full width.
      const gap=lobby?(door==='N'||door==='S'?d:w):1.6;
      f.doors.push(door==='N'||door==='S'?[door==='N'?X:x,z+d/2,0,gap]:
        [x+w/2,door==='E'?Z:z,gap,0]);
    }
  }
  if(!n){
    // ODAC explicitly lists Window for 03/05/07/09. The fitted west
    // podium owns the return, pane and jambs. Keep the room-side guard.
    f.glazingLines=[];
    for(const sign of [-1,1])for(const centre of [5.44,7.53,11.52,13.53]){
      const a=sign*centre;
      f.glazingLines.push([a-.425,west,a+.425,west]);
    }
    space('03',-2.5*bay,west,-1.5*bay,6,'E','W');
    space('05',-1.5*bay,west,-3.8,6,'E','W');
    space('07',3.8,west,1.5*bay,6,'E','W');
    space('09',1.5*bay,west,2.5*bay,6,'E','W');
    // Two auditoria and five classrooms between the banks.
    space('10',0,8,12,20,'W');
    for(const [i,id] of ['06','04','02'].entries())space(id,-9,8+i*4,0,12+i*4,'S');
    space('60',3,22,14,30,'E');
    space('70',-4,22,3,30,'E');
    space('72',-9,22,-4,30,'E');
    // ODAC lists no windows here. Keep earth-side walls inboard of the
    // fitted shell, independently of the upper storeys' paired glazing.
    for(const [i,id] of ['31','35','39','41','45','47'].entries())
      space(id,22,6+26*i/6,side-.2,6+26*(i+1)/6,'S');
    for(const [i,id] of ['75','71','65','61','55','51'].entries())
      space(id,-22+44*i/6,32,-22+44*(i+1)/6,east-.2,'W');
    for(const [i,id] of ['87','85','81'].entries())
      space(id,-side+.2,17+i*5,-22,22+i*5,'N');
  }
  if(n===1){
    // Room 100, historical configuration only. UC Berkeley Space Plan
    // II.1.3-6 (1981). Partitions and desk positions are estimates.
    f.revision=revision*100+1;
    f.glazingLines=[];
    function library(key,label,x,z,X,Z,door,glass='',centres=[],pitch=0){
      space('100-'+key,x,z,X,Z,door,glass);
      const r=f.rooms.at(-1);
      r.library=key;
      r.number='100';
      r.name='Former Math Library · '+label;
      // fittedHall.expand uses .74 of each non-entry lower bay.
      // Project the real aperture along the room edge. Only the fitted
      // shell supplies the panes, ribs, jambs and transoms.
      for(const c of centres){
        const h=pitch*.37;
        if(glass==='W'||glass==='E'){
          const v=glass==='W'?z:Z;
          f.glazingLines.push([c-h,v,c+h,v]);
        }else{
          const u=glass==='S'?x:X;
          f.glazingLines.push([u,c-h,u,c+h]);
        }
      }
    }
    library('service','100 · Circulation',-9,8,14,17,'E');
    library('stacks','Stacks',-9,20,14,30,'W');
    // Keep the centre bay on each face for the existing entrances.
    // Align room ends with concrete piers rather than cutting a pane.
    for(const s of [-1,1]){
      const a=s<0?-3.5*bay:.5*bay,b=a+3*bay;
      const long=[1,2,3].map(i=>s*i*bay);
      library('west'+s,'West reading room',a,west,b,6,'E','W',long,bay);
      library('east'+s,'East reading room',a,32,b,east,'W','E',long,bay);
      const [l,r,pitch]=wing,start=s<0?l-2*pitch:r;
      const short=[start+.5*pitch,start+1.5*pitch];
      library('north'+s,'North study',22,start,side,start+2*pitch,'S','N',short,pitch);
      library('south'+s,'South study',-side,start,-22,start+2*pitch,'N','S',short,pitch);
    }
    for(const {face,x,z} of upperEntries()){
      if(face===1)space('East lobby',-bay/2,32,bay/2,z,'W','E',true);
      else if(face===2)space('North lobby',22,wing[0],x,wing[1],'S','N',true);
      else space('South lobby',x,wing[0],-22,wing[1],'N','S',true);
      f.doors.push([x,z,face===1?2.4:0,face===1?0:2.4]);
      (f.doorIds??=[])[f.doors.length-1]=building+'-upper-'+face+'-sill';
    }
  }
  if(n===2)space('North landing',22,wing[0],side,wing[1],'S','N',true);
  if(n===3){
    space('330',-9,8,-1,17,'E');
    space('332',-1,8,7,17,'E');
    space('334',7,8,14,17,'E');
    // Space Plan II.1.5, PDF p17. The second teaching row opens
    // onto the same cross hall, not into the east perimeter rooms.
    space('340',-9,20,-1,28,'W');
    space('342',-1,20,7,28,'W');
    space('344',7,20,14,28,'W');
  }
  // CDSS Rediscovering Texts as Data and Data 100 FA19 list 458.
  if(n===4)space('458',4,25,14,30,'E');
  if(n===5)space('597',-side,wing[0]-2*wing[2],-22,wing[1]-2*wing[2],'N','S');
  if(n===6){
    space('611',-bay,west,bay,6,'E','W');
    space('639',22,wing[0],side,wing[1],'S','N');
    space('648',22,wing[0]+2*wing[2],side,wing[1]+2*wing[2],'S','N');
  }
  // MGSA sheets read north to south across the page. All fourteen
  // standard units per long face meet either a pier or a central divider.
  // At the short ends omit corners and the undivided N3 window.
  const study=(...args)=>{
    space(...args);
    f.rooms.at(-1).study=true;
  };
  // Berkeley Campus Space Plan, II.1.4–6 (Oct 1981), north at left.
  // https://digicoll.lib.berkeley.edu/record/265181/files/berkeley_space_plan_v2_2.pdf#page=16
  // West offices, not general classrooms. Historical room numbers and
  // adjacency, no names. Fit door centres to the standing corridor. The
  // shell supplies the only glazing and returns between the paired lights.
  if(n>=2&&n<=6){
    f.glazingLines=[];
    const half=.65*bay/2;
    for(let i=-3;i<=3;i++){
      const a=i*bay;
      f.glazingLines.push([a-half,west,a-.105,west],[a+.105,west,a+half,west]);
    }
    // Infer the east office band from the paired facade and F7/F8.
    // Preserve the cross hall and the shell's own dividers and panes.
    f.revision=revision*100+26;
    for(let j=-3;j<=3;j++){
      const a=j*bay;
      f.glazingLines.push([a-half,east,a-.105,east],[a+.105,east,a+half,east]);
      for(const side of [-1,1]){
        const k=(j+3)*2+(side>0?1:0);
        study('east-'+k,a+(side-1)*bay/4,32,a+(side+1)*bay/4,east,'W','E');
        const office=f.rooms.at(-1);
        office.eastFit=k+n;
        office.number=null;
        office.name=['East office','East study','East workroom'][office.eastFit%3];
      }
    }
    const row=[
      [227,225,223,221,219,217,215,213,211,209,207,205,203,201],
      [327,325,323,321,319,317,315,313,311,309,307,305,303,301],
      [427,425,423,421,419,417,415,413,411,409,405,405,403,401],
      [527,525,523,523,519,517,515,513,511,509,507,505,503,501],
      [627,625,623,623,619,611,611,611,611,609,607,605,603,601]
    ][n-2];
    for(let i=0;i<row.length;){
      const id=row[i],hi=(7-i)*bay/2;
      do{i++}while(row[i]===id);
      // The previously authored Peixotto Room already covers -bay to +bay.
      if(id!==611)study(String(id),(7-i)*bay/2,west,hi,6,'E','W');
    }
  }
  if(n>=7){
    if(n<10){
      // Transcribed in sheet order, including the jump over 777.
      const eastRow=[
        [753,755,757,759,761,763,765,767,769,771,773,775,779,781],
        [853,855,857,859,861,863,865,867,869,871,873,875,877,879],
        [951,953,955,957,959,961,963,965,967,969,971,973,975,977]
      ][n-7];
      for(let i=0;i<14;i++){
        const a=(6-i)*bay/2,b=(7-i)*bay/2;
        study(String(n*100+27-2*i),a,west,b,6,'E','W');
        const id=eastRow[i];
        if(id!==959&&id!==961)study(String(id),a,32,b,east,'W','E');
      }
    }else{
      // Ten wider offices. Snap partitions to the nearest half-bay.
      const numbers=[1053,1055,1057,1061,1063,1065,1067,1071,1073,1075];
      numbers.forEach((id,i)=>{
        const cut=j=>(7-Math.round(14*j/10))*bay/2;
        study(String(id),cut(i+1),32,cut(i),east,'W','E');
      });
      study('1032',2*bay,west,3.5*bay,9.85,'E','W');
    }
    // z increases east. A seminar bay takes two half windows.
    const north=[[739,741,743,745],[839,841,843,845],[939,939,941,943],[1039,1041,1043,1045]];
    const south=[[796,795,794,793,791,789],[895,893,891,891,889,887],
      [993,991,989,989,987,985],[1095,1093,1091,1089,1087,1085]];
    const cut=i=>wing[0]+i*wing[2]/2;
    north[n-7].forEach((id,i)=>{
      if(id!==939)study(String(id),22,cut(i),side,cut(i+1),'S','N');
    });
    south[n-7].forEach((id,i)=>{
      if(id===989&&i===2)study('989',-side,cut(0),-22,cut(2),'N','S');
      if(id!==891&&id!==989)study(String(id),-side,cut(i-2),-22,cut(i-1),'N','S');
    });
  }
  if(n===7){
    // MGSA east up. Rooms 720 and 762 open on opposite ring
    // corridors. Room 730 faces the same cross hall as 736.
    study('710',-9,8,-6,11.5,'W');
    study('712',-6,8,0,11.5,'W');
    study('714',0,8,3,11.5,'W');
    study('716',3,8,6,11.5,'W');
    space('720',6,8,11.2,11.5,'W');
    study('724',11.2,8,14,11.5,'W');
    study('744',5.46,11.5,14,17,'E');
    space('730',-9,11.5,-4.28,17,'E');
    study('770',-9,26.7,-6,30,'E');
    study('768',-6,26.7,0,30,'E');
    study('766',0,26.7,3,30,'E');
    study('764',3,26.7,6,30,'E');
    space('762',6,26.7,11.2,30,'E');
    study('756',11.2,26.7,14,30,'E');
    space('732',-9,19,-4.28,26.7,'W');
    space('740',-4.28,19,5.46,26.7,'W');
    space('748',5.46,19,14,26.7,'W');
    space('736',-4.28,11.5,5.46,17,'E');
  }
  if(n===8){
    space('891',-side,wing[0],-22,wing[1],'N','S');
    // Two back-to-back clusters, doors facing the ring and cross hall.
    const row=(ids,z,Z,door)=>{
      const cut=i=>-9+i*23/ids.length;
      ids.forEach((id,i)=>study(String(id),cut(i),z,cut(i+1),Z,door));
    };
    row([810,812,814,816,818,820,822,824],8,12,'W');
    row([838,836,834,832,830,828,826],12,16,'E');
    row([840,842,844,846,848,850,852,854],19,24.4,'W');
    row([870,868,866,864,862,860,858,856],24.4,30,'E');
  }
  if(n===9){
    space('939',22,wing[0],side,wing[1],'S','N');
    // MGSA 9, 959 and 961 meet on the structural pier. Their other
    // ends align with the paired E4 and E5 window dividers.
    space('959',bay/2,32,bay,east,'W','E');
    space('961',0,32,bay/2,east,'W','E');
    study('958',5.46,26,14,30,'E');
    [968,966,964,962].forEach((id,i)=>study(String(id),-5.6+i*2.765,26,-5.6+(i+1)*2.765,30,'E'));
    space('938',9.55,11.5,14,16,'E');
    // Public counter only. No access through to staff work areas.
    space('970',-9,22,-5.6,26,'W');
  }
  if(n===10){
    // The Neyman seminar room is immediately south of the commons.
    // The divider lands on the central metal bar of W6.
    space('1011',-3*bay,west,-bay,9.85,'E','W');
    space('1015',-bay,west,2*bay,9.85,'E','W');
  }
}

function sheet(n,y){
  // G-6: ODAC access anchors and the October 1981 historical survey.
  // 7-10: UC Berkeley MGSA sheet by floor, 2026 edition, drawing date unknown.
  const id=ids[n],top=n===10;
  const f={building,id,revision,y,floorLabel:n?'F'+n:'Ground',
    source:n<7?access:'https://math.berkeley.edu/~mgsa/officedraw/data/evans'+n+'.png',
    estimated:true,trainingEligible:false,excerpt:true,rooms:[],features:[],doors:[],furniture:[]};
  const rect=(x,z,w,d,name='',kind='hall')=>f.rooms.push({id:id+'-'+f.rooms.length,x,z,w,d,name,kind});
  if(!n){
    rect(-3.8,0,7.6,6,'West lobby');
    f.doors.push([0,0,2.4,0]);
    (f.doorIds??=[])[f.doors.length-1]=building+'-west-sill';
  }
  // Top floor turns inward on the west. The ninth and tenth omit the
  // through passage at the court. No deck over that opening.
  // Keep the 13 cm lining clear of the light-well rim at z=12.04.
  const west=top?9.85:6;
  rect(-22,west,44,2);
  rect(-22,30,44,2);
  rect(-22,west+2,2,28-west);
  rect(20,west+2,2,28-west);
  rect(-13,west+2,4,28-west,'South elevator lobby');
  rect(14,16,6,4,'North elevator lobby');
  if(n&&n<9)rect(-9,n===8?16:17,23,n===7?2:3);
  if(!n){
    rect(-9,20,23,2);
    rect(12,16,2,4);
  }
  teachingPlan(f,n);
  // Turn beside the north shafts (x=14..20), then enter the lobby from the side.
  if(top)rect(12,west+2,2,18-(west+2));
  if(n===9){
    rect(-9,16,3.4,6);
    rect(9.55,16,4.45,4,'North elevator lobby');
  }
  for(const [bank,centers] of [['north',[15.5,18.5]],['south',[15.5,18.5,21.5]]]){
    for(const [i,c] of centers.entries()){
      const north=bank==='north';
      f.features.push({id:bank+'-'+i,kind:'lift',name:(north?'North':'South')+' elevator '+(i+1),
        x:north?c:-13,z:north?16:c,to:ids.filter(j=>j!==id),liftDir:north?1:-1,shaftClear:true,estimated:true});
    }
  }
  for(const [i,name] of ["Men's restroom","Women's restroom"].entries()){
    const z=13.6+i*5;
    rect(-20,z,4.4,5,name,'restroom');
    f.features.push({id:'wc-'+i,kind:'restroom',name,x:-18,z:z+2.5,estimated:true});
    f.doors.push([-20,z+1,0,1.4]);
  }
  return f;
}

// Bake direct spill in plan coordinates once per hall mount. Each floor has
// its own padded patch. A lamp never paints past its room into another bay.
function bayLighting(plans){
  const rooms=plans.flatMap(f=>f.rooms),density=4,cols=4;
  const left=Math.floor(Math.min(...rooms.map(r=>r.x)))-2;
  const near=Math.floor(Math.min(...rooms.map(r=>r.z)))-2;
  const w=(Math.ceil(Math.max(...rooms.map(r=>r.x+r.w)))+2-left)*density;
  const d=(Math.ceil(Math.max(...rooms.map(r=>r.z+r.d)))+2-near)*density;
  const width=cols*w,height=Math.ceil(plans.length/cols)*d;
  const pixels=new Uint8Array(width*height);
  const atlas=new T.DataTexture(pixels,width,height,T.RedFormat);
  atlas.minFilter=atlas.magFilter=T.LinearFilter;
  atlas.needsUpdate=true;
  const patches=plans.map((f,i)=>[i%cols*w-left*density,Math.floor(i/cols)*d-near*density]);
  const scale=new T.Vector2(density/width,density/height);
  const coverage=plans.map(f=>({floor:f.id,count:0}));
  function add(f,r,x,y,z){
    const level=plans.indexOf(f),[u,v]=patches[level];
    coverage[level].count++;
    // Cosine falloff for a downward panel over a horizontal receiver.
    // Combine overlapping pools with bounded headroom, including at turns.
    const h2=(y-f.y)**2;
    const x0=Math.ceil(Math.max(r.x,x-6)*density-.5),x1=Math.min(r.x+r.w,x+6)*density-.5;
    const z0=Math.ceil(Math.max(r.z,z-6)*density-.5),z1=Math.min(r.z+r.d,z+6)*density-.5;
    for(let j=z0;j<z1;j++){
      const dz=((j+.5)/density-z)**2;
      for(let i=x0;i<x1;i++){
        const radius2=dz+((i+.5)/density-x)**2;
        if(radius2>36)continue;
        const falloff=h2/(h2+1.45*radius2);
        const k=(v+j)*width+u+i;
        pixels[k]+=Math.round((255-pixels[k])*.81*falloff*falloff);
      }
    }
  }
  function bind(mesh,rows){
    // The centre of a slab sits .12 m below its walkable top. Choose
    // the patch per instance so even tall wall faces stay on one floor.
    const offsets=new Float32Array(rows.length*2);
    rows.forEach(([matrix],i)=>{
      let level=plans.length-1;
      while(level>0&&plans[level].y>matrix.elements[13]+.14)level--;
      const [u,v]=patches[level];
      offsets[2*i]=u/width;offsets[2*i+1]=v/height;
    });
    mesh.geometry.setAttribute('bayOrigin',new T.InstancedBufferAttribute(offsets,2));
    const mat=mesh.material,finish=mat.onBeforeCompile;
    mat.onBeforeCompile=(shader,renderer)=>{
      finish.call(mat,shader,renderer);
      shader.uniforms.evansSpill={value:atlas};
      shader.uniforms.evansScale={value:scale};
      shader.vertexShader=`
        attribute vec2 bayOrigin;
        uniform vec2 evansScale;
        varying vec3 vEvansBay;
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 bayP=(instanceMatrix*vec4(position,1.)).xyz;
        vec3 bayN=normalize(mat3(instanceMatrix)*normal);
        vEvansBay=vec3(bayOrigin+(bayP.xz+.14*bayN.xz)*evansScale,
                       clamp(.52+.52*bayN.y,0.,1.));
      `);
      // Add warm irradiance before Three's material response. Down-facing
      // ceilings and undersides receive none. Keep the finish UVs untouched.
      shader.fragmentShader=`
        uniform sampler2D evansSpill;
        varying vec3 vEvansBay;
      `+shader.fragmentShader.replace('#include <lights_fragment_end>',`
        #if defined( RE_IndirectDiffuse )
          irradiance+=vec3(1.52,1.36,1.12)*vEvansBay.z*texture2D(evansSpill,vEvansBay.xy).r;
        #endif
        #include <lights_fragment_end>
      `);
    };
  }
  return {add,bind,report:{coverage,width,height},dispose:()=>atlas.dispose()};
}

export function evansHall(origin,floor,site,yaw){
  const [a,b]=site(0),base=origin.y+floor;
  const group=new T.Group(),root=new T.Group(),store=createStore(),seats=[];
  group.position.set(origin.x+a,base,origin.z+b);group.rotation.y=yaw;
  group.name='Evans Hall · 5-west';root.rotation.y=-Math.PI/2;group.add(root);
  const heights=evansLevels(floor-7.29),first=heights[1];
  const plans=heights.map((y,i)=>sheet(i,y));
  const spill=bayLighting(plans);
  function fixture(f,r,x,y,z,w,h,d){
    box(x,y,z,w,h,d,0xfff6da,'lamp');
    spill.add(f,r,x,y,z);
  }
  const batches=new Map(),pose=new T.Object3D();
  function box(x,y,z,w,h,d,color,finish='stone',rx=0,rz=0){
    pose.rotation.set(rx,0,rz);pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    if(!batches.has(finish))batches.set(finish,[]);
    batches.get(finish).push([pose.matrix.clone(),color]);
  }
  function stop(x,y,z,w,h,d,kind='smooth'){
    const [u,v]=site(-z,x);
    return store.add(solid(origin.x+u,origin.z+v,d/2,w/2,yaw,base+y,base+y+h,kind,{noGrip:true}));
  }
  function wall(x,y,z,w,h,d,color=cream){
    box(x,y+h/2,z,w,h,d,color);return stop(x,y,z,w,h,d);
  }
  function slab(x,y,z,w,d){
    box(x,y-.12,z,w,.24,d,0xbbb6a9,'tile');
  }
  const turns=[];
  // Each stair is an open well with two return runs and a half landing.
  // Axis is across the pair, t is distance away from the floor lobby.
  function stair(key,last,at,north=false){
    const point=(s,t)=>north?[at+s,20+t]:[-13-t,at+s];
    const size=(w,d)=>north?[w,d]:[d,w];
    const [cx,cz]=point(1.8,3);
    const [w,d]=size(3.6,6);
    for(let n=0;n<=last;n++){
      const f=plans[n],next=plans[n+1],y=f.y;
      const [x,z]=point(1.8,0);
      const p={id:key,kind:'stairs',name:key+' stairs',x,z,estimated:true,
        to:[ids[n-1],n<last&&ids[n+1]].filter(Boolean),flights:[]};
      f.features.push(p);
      f.rooms.push({id:key,x:cx-w/2,z:cz-d/2,w,d,kind:'stairs',name:p.name});
      const h=(next?.y??y+3.75)-y;
      const panel=(s,t,u,v,lo,height,color)=>{const [i,j]=point(s,t),[W,D]=size(u,v);wall(i,lo,j,W,height,D,color)};
      for(const side of [0,3.6])panel(side,3,.12,6,y,h);
      panel(1.8,6,3.6,.12,y,h);
      if(!n||n===last)panel(n? .9:2.7,0,1.8,.1,y,1.08,steel);
      if(n===last){box(cx,y+3.3,cz,w,.16,d,cream);break}
      // The uphill deck can sit two flights higher than the old deck.
      // Stack a second return in the same well, with the intermediate
      // landing inside the shaft so the lower corridor stays clear.
      if(!n&&h>6.2){
        const rise=h/4,steps=Math.ceil(rise/.18),runs=[];
        const landing=(t,length,height)=>{
          const [x,z]=point(1.8,t),[w,d]=size(3.6,length);
          slab(x,height,z,w,d);
          turns.push({x,z,w,d,y:height});
        };
        for(let k=0;k<4;k++){
          const s=k%2?2.7:.9;
          const start=[0,4.45,1.55,4.45][k],end=[4.45,1.55,4.45,0][k];
          runs.push([...point(s,start),...point(s,end),1.8,rise,steps]);
          const [u,v]=point(k%2?3.46:.14,(start+end)/2);
          const [w,d]=size(.065,Math.hypot(end-start,rise));
          const angle=Math.atan(rise/(end-start));
          box(u,y+(k+.5)*rise+.98,v,w,.07,d,steel,'stone',north?-angle:0,north?0:-angle);
        }
        p.flights.push({to:next.id,runs});
        landing(5.225,1.55,y+rise);
        landing(.775,1.55,y+2*rise);
        landing(5.225,1.55,y+3*rise);
        panel(1.8,3,.1,2.9,y,h,cream);
        panel(1.8,0,3.6,.1,y+2*rise,1.08,steel);
        continue;
      }
      const rise=h/2,steps=Math.max(12,Math.ceil(rise/.185));
      p.flights.push({to:next.id,runs:[
        [...point(.9,0),...point(.9,4),1.8,rise,steps],
        [...point(2.7,4),...point(2.7,0),1.8,rise,steps]]});
      const [i,j]=point(1.8,5),[W,D]=size(3.6,2);
      slab(i,y+rise,j,W,D);
      turns.push({x:i,z:j,w:W,d:D,y:y+rise});
      // Closed centre stringer and wall-mounted handrails.
      panel(1.8,2,.1,4,y,h,cream);
      for(const s of [.14,3.46]){
        const angle=(s<1?-1:1)*Math.atan2(rise,4);
        const [a,b]=point(s,2),[w,d]=size(.065,Math.hypot(4,rise));
        box(a,y+rise*(s<1?.5:1.5)+.98,b,w,.07,d,steel,'stone',north?angle:0,north?0:angle);
        for(const t of [.3,1.5,2.7,3.9]){
          const [u,v]=point(s,t),top=y+rise*(s<1?t/4:2-t/4);
          box(u,top+.95,v,north?.28:.055,.06,north?.055:.28,steel);
        }
      }
    }
  }
  stair('North',10,16,true);
  stair('South west',9,9);
  stair('South east',8,25);
  const circulation=buildCirculation(plans,{slab,wall});
  const banks=[];
  for(const south of [false,true]){
    const frame=new T.Group();root.add(frame);
    if(south)frame.rotation.y=-Math.PI/2;
    const coords=(x,z)=>south?[-z,x]:[x,z];
    const adapt=fn=>(x,y,z,w,h,d,c)=>{
      const [u,v]=coords(x,z);return fn(u,y,v,south?d:w,h,south?w:d,c);
    };
    const liftBanks=plans[0].features.filter(p=>p.kind==='lift'&&p.id.startsWith(south?'south':'north'))
      .map(p=>({id:p.id,name:p.name,levels:ids,dir:p.liftDir,xs:[south?p.z:p.x],z:south?-p.x:p.z,
        labels:Object.fromEntries(plans.map(f=>[f.id,f.floorLabel]))}));
    const lift=installLifts({T,root:frame,box:adapt(box),wall:adapt(wall),zone:()=>{},base,plans,liftBanks,iron:steel});
    lift.bind((x,z)=>adapt(stop)(x,0,z,1.57,2.56,.12));
    banks.push(lift);
  }

  // Subtract shared boundaries from each corridor perimeter, including
  // the full shaft and stair mouths. Never draw a slab through a shaft.
  // Like the floor slabs, overhead finishes are horizontal surfaces. A
  // full-room foot obstacle here catches the last step into the next lobby.
  function ceiling(x,y,z,w,d){
    box(x,y+.06,z,w,.12,d,cream);
  }
  // Hall rectangles meet end to end. Give each straight stretch one
  // continuous contact and one baseboard, keeping all positive door gaps.
  const court=westCourtFace();
  const topWest=plans.at(-1).rooms[0];
  const liningKey=(along,edge)=>(along?'z':'x')+edge.toFixed(4);
  function finishLining(lines,y,H){
    for(const {along,edge,spans} of lines.values()){
      spans.sort((a,b)=>a[0]-b[0]);
      for(let i=0;i<spans.length;i++){
        let [a,b]=spans[i];
        while(i+1<spans.length&&spans[i+1][0]<=b+1e-6)b=Math.max(b,spans[++i][1]);
        const c=(a+b)/2,l=b-a;
        const [x,z,w,d]=along?[c,edge,l,.13]:[edge,c,.13,l];
        if(y===plans.at(-1).y&&along&&edge===topWest.z+topWest.d&&a<=court.left&&b>=court.right){
          // The fitted court already has a full wall with five openings.
          // Return the lining to that wall, keeping one continuous guard
          // at the skirting and no second layer behind the glass.
          stop(x,y,z,w,H,d);
          const back=z+d/2,depth=court.z-back,mid=back+depth/2;
          const {left,right}=court;
          box((a+left)/2,y+H/2,z,left-a,H,d,cream);
          box((right+b)/2,y+H/2,z,b-right,H,d,cream);
          for(const side of [left-.065,right+.065])
            box(side,y+H/2,mid,.13,H,depth,cream);
          box((left+right)/2,y+.095,mid+.003,right-left,.19,depth-.006,steel);
          box((left+right)/2,y+H-.06,(z+court.z)/2,right-left,.12,court.z-z,cream);
        }else wall(x,y,z,w,H,d);
        box(x,y+.095,z,along?w:w+.012,.19,along?d+.012:d,steel);
      }
    }
  }
  function lining(f,r,neighbors,H,lines){
    const {x,z,w,d}=r,y=f.y;
    ceiling(x+w/2,y+H,z+d/2,w,d);
    for(const along of [true,false])for(const far of [false,true]){
      const edge=along?z+(far?d:0):x+(far?w:0);
      const start=along?x:z,end=start+(along?w:d);
      const gaps=[];
      for(const q of neighbors){
        const boundary=along?q.z+(far?0:q.d):q.x+(far?0:q.w);
        if(Math.abs(boundary-edge)>.001)continue;
        const a=along?q.x:q.z;
        gaps.push([a,a+(along?q.w:q.d)]);
      }
      if(along&&edge===0){
        // The shell supplies both sidelights and transom. The pilot owns
        // the central leaves and jambs out to 1.5 m in the local store.
        gaps.push([-2.53,2.53]);
        for(const sign of [-1,1])stop(sign*2.015,y,0,1.03,H,.13);
      }
      const segment=(a,b)=>{
        if(b-a<.005)return;
        const key=liningKey(along,edge);
        if(!lines.has(key))lines.set(key,{along,edge,spans:[]});
        lines.get(key).spans.push([a,b]);
      };
      let from=start;
      for(const [a,b] of gaps.sort((a,b)=>a[0]-b[0])){
        if(a>=end||b<=from)continue;
        segment(from,a);from=Math.max(from,b);
      }
      segment(from,end);
    }
    const n=Math.max(1,Math.floor(Math.max(w,d)/4));
    for(let i=0;i<n;i++){
      const u=x+w*(w>d?(i+.5)/n:.5),v=z+d*(d>w?(i+.5)/n:.5);
      box(u,y+H-.035,v,.68,.07,.68,steel);
      fixture(f,r,u,y+H-.075,v,.59,.018,.59);
    }
  }
  function classroom(f,r,H,lines){
    const {x,z,w,d,glass,door,lobby}=r,y=f.y,cx=x+w/2,cz=z+d/2;
    slab(cx,y,cz,w,d);
    circulation.made.push({id:f.id,x,z,w,d,y});
    ceiling(cx,y+H,cz,w,d);
    // Hall lining already subtracts the whole shared edge. Restore just
    // the two jamb runs. Adjacent rooms share one merged contact.
    for(const side of ['W','E','S','N']){
      const along=side==='W'||side==='E';
      const edge=along?(side==='W'?z:z+d):(side==='S'?x:x+w);
      const mid=along?cx:cz,len=along?w:d;
      const dims=(m,l,t)=>along?[m,edge,l,t]:[edge,m,t,l];
      if(side===glass){
        const [a,b,W,D]=dims(mid,len,.1);
        if(lobby&&f.id==='1'){
          const width=(len-2.4)/2;
          for(const sign of [-1,1]){
            const [i,j,U,V]=dims(mid+sign*(1.2+width/2),width,.1);
            stop(i,y,j,U,H,V);
          }
          stop(a,y+2.76,b,along?2.4:.1,H-2.76,along?.1:2.4);
          continue;
        }
        stop(a,y,b,W,H,D);
        // The lower north pane continues below this landing. Close the
        // deep recess at the slab and make the contact edge visible.
        if(lobby&&side==='N'){
          const reach=evansFaces().northReveal;
          slab(a+reach/2,y,b,reach,D*.74);
          box(a,y+.085,b,.12,.17,D,steel);
        }
        continue;
      }
      const key=liningKey(along,edge);
      if(!lines.has(key))lines.set(key,{along,edge,spans:[]});
      const {spans}=lines.get(key);
      if(side!==door){spans.push([mid-len/2,mid+len/2]);continue}
      if(lobby)continue;
      // The casing owns the reveal. Stop plaster and skirting at its
      // outer edge so neither can share the exposed wood face at ±.8.
      const clear=.8,jamb=.08,outer=clear+jamb,head=2.35;
      spans.push([mid-len/2,mid-outer],[mid+outer,mid+len/2]);
      const [a,b,W,D]=dims(mid,2*outer,.13);
      wall(a,y+head+.1,b,W,H-head-.1,D);
      for(const s of [-1,1]){
        const [i,j,u,v]=dims(mid+s*(clear+jamb/2),jamb,.18);
        box(i,y+head/2,j,u,head,v,oak,'wood');
        stop(i,y,j,u,head,v);
      }
      const [,,hw,hd]=dims(mid,2*outer,.18);
      box(a,y+head+.05,b,hw,.1,hd,oak,'wood');
      stop(a,y+head,b,hw,.1,hd);
    }
    const nx=Math.ceil(w/5),nz=Math.ceil(d/5);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const a=x+w*(i+.5)/nx,b=z+d*(j+.5)/nz;
      box(a,y+H-.04,b,1.18,.08,.46,steel);
      fixture(f,r,a,y+H-.09,b,1.1,.023,.39);
    }
    // Furniture positions are estimated. Use the same local seats,
    // plan obstacles and physical contacts as the west lobby.
    function furnishing(a,b,W,D,h,ink,seat=false){
      box(a,y+h-.045,b,W,.09,D,ink,'wood');
      box(a,y+(h-.09)/2,b,W*.76,h-.09,D*.88,steel);
      stop(a,y,b,W,h,D,'thing');
      f.furniture.push([a,b,W,D]);
      if(seat)seats.push({x:-b,y,z:a,yaw:W>D?-Math.PI/2:0,width:Math.max(W,D),height:h});
    }
    if(r.library){
      // Plan +x north and +z east become +Z and -X in the seat frame.
      const long=glass==='W'||glass==='E';
      function table(a,b,along){
        furnishing(a,b,along?.92:1.55,along?1.55:.92,.75,oak);
        for(const s of [-1,1]){
          const i=along?a+s*.99:a,j=along?b:b+s*.99;
          furnishing(i,j,.48,.48,.46,0x4a645a);
          box(i+(along?s*.21:0),y+.645,j+(along?0:s*.21),
            along?.06:.48,.37,along?.48:.06,oak,'wood');
          seats.push({x:-j,y,z:i,yaw:along?(s>0?Math.PI:0):s*Math.PI/2,width:.48,height:.46});
        }
        box(a,y+.78,b,.26,.06,.34,0x465169);
        box(a+.01,y+.82,b,.23,.02,.31,porcelain);
      }
      if(glass){
        // Opposite the door leave a central turning space, including
        // the four shorter end bays. No casework across the windows.
        for(const s of [-1,1]){
          if(long)for(const step of [3.1,7])table(cx+s*step,cz,true);
          else table(cx,cz+s*3,false);
        }
        return;
      }
      if(r.library==='service'){
        furnishing(-3.2,14.9,6.1,.82,.98,oak);
        for(const a of [-5,-2]){
          box(a,y+1.08,14.9,.12,.2,.12,steel);
          box(a,y+1.32,14.9,.59,.35,.085,steel);
          box(a,y+1.32,14.95,.53,.3,.02,0x254355);
        }
        for(const a of [-5,.1,6.5,11])table(a,10.7,true);
        for(const a of [6.5,11])table(a,14.4,true);
        return;
      }
      // Straight 2.5 m+ central aisle. Short runs preserve transverse
      // paths at both ends. Clustered spines stay in existing batches.
      for(const s of [-1,1])for(let k=0;k<4;k++){
        const a=cx+s*(2.1+k*2.55);
        stop(a,y,cz,.62,2.08,5.9,'thing');
        f.furniture.push([a,cz,.62,5.9]);
        box(a,y+1.04,cz,.07,2.08,5.9,steel);
        for(const side of [-1,1])box(a,y+1.04,cz+side*2.915,.62,2.08,.07,oak,'wood');
        for(let i=0;i<6;i++){
          const h=y+.105+i*.39;
          box(a,h,cz,.62,.05,5.76,oak,'wood');
          if(i===5)break;
          for(let j=0;j<6;j++){
            const colour=[0x596a51,0x8b5041,0x3f5265,0xa98557][(i+k+j+(s>0?1:0))%4];
            box(a,h+.17,cz-2.4+j*.96,.54,.29,.92,colour);
          }
        }
      }
      return;
    }
    if(f.id==='G'&&['03','05','07','09'].includes(r.number)){
      // West teaching corridor. Use the room's mapped number on the
      // corridor side only. The two inboard plaques flank the lobby.
      const plaque=cx+(cx<0?1:-1)*1.21;
      box(plaque,y+1.52,z+d+.078,.44,.29,.026,steel);
      const strokes={'0':'abcdef','3':'abcdg','5':'acdfg','7':'abc','9':'abcdfg'};
      for(const [i,digit] of [...r.number].entries()){
        const a=plaque+(i-.5)*.165;
        for(const key of strokes[digit]){
          const k='agdbcef'.indexOf(key),vertical=k>=3;
          const u=vertical?(k<5?.052:-.052):0;
          const h=vertical?([3,6].includes(k)?.05:-.05):.10*(1-k);
          box(a+u,y+1.52+h,z+d+.094,vertical?.018:.122,vertical?.082:.018,.006,porcelain);
        }
      }
      // Estimated teaching layout. Leave the whole doorway axis open
      // between rows and keep all four west reveals clear of tall storage.
      // Finish the eight room-side masonry openings. Keep the reveal
      // clear to the original exterior frame. Stay within the wall guard.
      for(const [lo,,hi] of f.glazingLines){
        if(lo<x||hi>x+w)continue;
        const mid=(lo+hi)/2,span=hi-lo+.11;
        box(mid,y+1.202,z+.024,span+.12,.056,.048,0xb6afa2);
        for(const side of [-1,1])
          box(mid+side*(span/2+.021),y+2.085,z+.013,.042,1.71,.026,0x857d70);
        box(mid,y+2.961,z+.013,span+.084,.042,.026,0x857d70);
      }
      const ink=['03','09'].includes(r.number)?0x395468:0x48635b;
      box(x+.105,y+1.62,cz,.065,1.42,d-1.1,steel);
      box(x+.146,y+1.62,cz,.022,1.32,d-1.2,0x324b44);
      box(x+.176,y+.91,cz,.19,.05,d-1.1,oak,'wood');
      // Projecting tray included in the contact and floor plan.
      stop(x+.17,y,cz,.21,.94,d-1.1,'thing');
      f.furniture.push([x+.17,cz,.21,d-1.1]);
      // Two runs face plan south. Seat positions use parent coordinates.
      for(const sign of [-1,1]){
        const desk=cx+sign*1.55-.32,chair=desk+.65;
        const run=d-2.64;
        // Keep the original tabletop, plan footprint and contact. Three
        // trestles leave knee space and clear views under the continuous top.
        box(desk,y+.71,cz,.52,.09,run,oak,'wood');
        for(const k of [-1,0,1]){
          const b=cz+k*(run/2-.09);
          box(desk,y+.028,b,.47,.056,.07,steel);
          for(const side of [-1,1])box(desk+side*.18,y+.3605,b,.045,.609,.052,steel);
        }
        stop(desk,y,cz,.52,.755,run,'thing');
        f.furniture.push([desk,cz,.52,run]);
        for(const j of [-1,0,1]){
          const b=cz+j*run/3;
          furnishing(chair,b,.46,.51,.47,ink);
          box(chair+.22,y+.71,b,.065,.51,.51,ink);
          stop(chair+.22,y+.47,b,.065,.495,.51,'thing');
          seats.push({x:-b,y,z:chair,yaw:Math.PI,width:.51,height:.47});
        }
        box(desk,y+.775,cz+sign*run/3,.29,.04,.36,ink);
        // Pin boards face the narrow west lights on the solid returns
        // either side of the door. No invented room signage or content.
        const a=cx+sign*(w/4+.44),u=w/2-1.14;
        box(a,y+1.66,z+d-.112,u,1.15,.065,oak,'wood');
        box(a,y+1.66,z+d-.151,u-.09,1.06,.02,ink);
      }
      return;
    }
    if(lobby){
      // Along a solid return, clear of the glazing and centre path.
      if(door==='S'||door==='N')furnishing(cx,z+.49,2.12,.54,.46,oak,true);
      else furnishing(x+.49,cz,.54,2.12,.46,oak,true);
      return;
    }
    // F3 east-west teaching pair. See Space Plan II.1.5 and
    // https://www.stat.berkeley.edu/~bartlett/courses/153-fall2005/
    // Classroom 330 versus computing lab 342. Estimated movable places,
    // not a capacity survey. Keep the door's 1.6 m centre aisle clear.
    if(f.id==='3'&&['330','332','334','340','342','344'].includes(r.number)){
      const lab=door==='W',dir=lab?-1:1;
      const depth=t=>lab?z+d-t:z+t;
      const front=(u,t,h,W,D,H,c,finish)=>box(cx+u,y+h,depth(t),W,H,D,c,finish);
      // Anodized track, panel seam, tray and chalk. Above the skirting.
      front(0,.10,1.65,5.36,.06,1.48,steel);
      for(const s of [-1,1])front(s*1.32,.142,1.65,2.62,.024,1.38,lab?0xd2d9d6:0x304540);
      front(0,.19,.938,5.34,.18,.046,oak,'wood');
      front(-1.86,.2,.974,.16,.023,.023,porcelain);
      front(1.18,.2,1.0,.21,.085,.078,0x595652);
      const ink=lab?0x344f63:0x526357;
      for(let row=0;row<3;row++)for(const s of [-1,1])for(const u of [1.35,2.52]){
        const a=s*u,t=2.04+row*(d-3.68)/2,desk=t-.36,chair=t+.36;
        // Both contacts and plan footprints include the full projections.
        const obstacle=(b,W,D,h)=>{
          stop(cx+a,y,depth(b),W,h,D,'thing');
          f.furniture.push([cx+a,depth(b),W,D]);
        };
        front(a,desk,.734,.96,.54,.064,0xb58c60,'wood');
        for(const side of [-1,1]){
          front(a+side*.397,desk,.35,.046,.41,.7,steel);
          front(a+side*.176,chair,.208,.04,.35,.416,steel);
        }
        front(a,chair,.438,.49,.46,.07,ink);
        front(a,chair+.218,.675,.465,.054,.45,ink);
        obstacle(desk,.96,.54,.766);
        obstacle(chair,.49,.49,.9);
        seats.push({x:-depth(chair),y,z:cx+a,yaw:dir*Math.PI/2,width:.49,height:.473});
        if(lab){
          front(a,desk-.1,.887,.09,.065,.242,steel);
          front(a,desk-.1,1.141,.566,.058,.344,steel);
          front(a,desk-.063,1.141,.52,.016,.3,0x203849);
          front(a,desk+.123,.78,.398,.145,.028,0x45464a);
        }else if((row+u>3.3)&&s<0){
          front(a,desk,.783,.225,.29,.034,0x743e34,'wood');
          front(a,desk,.804,.212,.277,.008,porcelain);
        }
      }
      return;
    }
    if(r.number==='611'){
      for(const a of [x+.68,cx+1.85]){
        furnishing(a,cz,.58,2.55,.46,0x43695a,true);
        furnishing(a+1.21,cz,.8,2.38,.75,oak);
        box(a+1.21,y+.774,cz+.45,.33,.048,.24,0x6a3941);
      }
      return;
    }
    if(r.study){
      // Keep the first 1.45 m free to turn in from the corridor.
      // Desk and chair face the side partition, never the outer glass.
      const across=door==='E'||door==='W',dir=door==='E'||door==='N'?-1:1;
      const at=(a,b,U,V)=>across?[x+a,cz+dir*b,U,V]:[cx+dir*b,z+a,V,U];
      const ink=[0x526955,0x485976,0x764d40][(r.eastFit??Number(r.number))%3];
      function part(a,b,U,V,h,t,c){
        const [i,j,W,D]=at(a,b,U,V);
        box(i,y+h,j,W,t,D,c);
      }
      const reach=(across?d:w)/2-1.15;
      furnishing(...at(.48,reach,.76,1.7),.75,oak);
      const [a,b,W,D]=at(1.34,reach,.49,.49);
      furnishing(a,b,W,D,.465,ink);
      seats.push({x:-b,y,z:a,yaw:across?Math.PI:Math.PI/2,width:.49,height:.465});
      part(.29,reach,.075,.6,1.12,.38,steel);
      part(.34,reach,.025,.54,1.12,.32,0x253849);
      part(.29,reach,.09,.08,.84,.18,steel);
      part(.63,reach,.18,.44,.769,.038,steel);
      part(.49,reach+.6,.38,.25,.8,.1,ink);
      part(.49,reach+.6,.33,.21,.862,.024,porcelain);
      part(.1,reach,.06,1.45,1.83,.52,0xc3b299);
      part(.14,reach-.39,.025,.24,1.82,.31,porcelain);
      if(r.eastFit!=null){
        // A low file pedestal or open bookcase on the opposite partition.
        // Start past the entry turn and keep both the aisle and light clear.
        const style=r.eastFit%3;
        const h=[.79,1.18,.92][style],u=w-.31,v=reach-.46;
        const [i,j,U,V]=at(u,v,.44,1.24);
        stop(i,y,j,U,h,V,'thing');
        f.furniture.push([i,j,U,V]);
        part(u,v,.44,1.24,h-.025,.05,oak);
        part(u+.016,v,.408,1.22,.04,.08,steel);
        if(style===1){
          for(const s of [-1,1])part(u,v+s*.59,.44,.06,.605,1.05,oak);
          part(u,v,.44,1.12,.59,.04,oak);
          for(let t=0;t<2;t++)for(let k=0;k<4;k++)
            part(u+.03,v-.4+k*.233,.31,.204,(t?.61:.08)+.18,.36,
              [ink,0x91754e,0x465169,0x6c483d][(k+t)%4]);
        }else{
          const pitch=(h-.13)/3;
          for(let k=0;k<3;k++){
            const level=.08+(k+.5)*pitch;
            part(u+.02,v,.4,1.22,level,pitch-.012,style?ink:steel);
            part(u-.2,v,.04,.26,level+.04,.026,porcelain);
          }
        }
      }
      return;
    }
    if(r.number==='970'){
      furnishing(cx,z+2.68,w-.23,.68,1.04,oak);
      box(cx,y+.77,z+2.36,w-.32,.5,.07,cream);
      return;
    }
    if(r.number==='938'){
      // https://math.berkeley.edu/~musa/office — lending shelves,
      // microwave, printer and a sitting area. Leave the approach clear.
      furnishing(x+.48,cz,.58,2.3,.46,0x486358,true);
      furnishing(x+w-.52,cz,.72,2.45,.88,oak);
      for(const sign of [-1,1]){
        box(x+w-.53,y+1.09,cz+sign*.61,.55,.42,.73,porcelain);
        box(x+w-.812,y+1.09,cz+sign*.61,.03,.29,.55,sign<0?steel:0x263339);
      }
      stop(cx,y,z+.31,2.52,2.12,.44);
      f.furniture.push([cx,z+.31,2.52,.44]);
      for(const side of [-1,1])box(cx+side*1.23,y+1.06,z+.31,.06,2.12,.44,oak,'wood');
      for(let j=0;j<=5;j++){
        box(cx,y+.08+j*.4,z+.31,2.42,.05,.44,oak,'wood');
        if(j<5)for(let k=0;k<18;k++){
          const h=.22+.02*((k+j)%5);
          box(cx-1.1+k*.128,y+.105+j*.4+h/2,z+.31,.115,h,.31,
            [0x4f6266,0x774939,0x968159,0x324467][(k+j)%4]);
        }
      }
      return;
    }
    if(r.number==='959'||r.number==='961'){
      // A narrow seminar bay with the aisle beside the table. Neither
      // board nor seat backs cross the east window reveal.
      furnishing(x+.49,cz+.38,.46,2.25,.46,oak,true);
      furnishing(x+1.17,cz+.38,.72,2.32,.76,oak);
      box(x+w-.108,y+1.58,cz,.07,1.22,2.48,porcelain);
      box(x+w-.163,y+.94,cz,.18,.055,2.48,steel);
      return;
    }
    // Rows parallel to the centre aisle, with a clear path from the door
    // to the opposite wall. Keep the board on masonry beside the opening.
    const along=door==='E'||door==='W';
    const at=(a,b,u,v)=>along?[x+a,z+b,u,v]:[x+b,z+a,v,u];
    const span=along?w:d,depth=along?d:w;
    const board=(a,h,u,v,t,c)=>{
      const [i,j,W,D]=at(a,depth/2,u,v);
      box(i,y+h,j,W,t,D,c);
    };
    const length=Math.min(5,depth-1);
    board(.094,1.67,.05,length,1.4,steel);
    board(.125,1.67,.02,length-.1,1.3,['732','748','762','1015'].includes(r.number)?0xd6e6e4:0x354341);
    board(.175,.97,.19,length,.05,oak);
    const rows=Math.max(1,Math.floor((span/2-.76)/1.6));
    const step=(span/2-.76)/rows,blocks=depth>7?2:1;
    const run=(depth-2.6-(blocks-1)*1.3)/blocks;
    for(let i=0;i<rows;i++)for(const s of [-1,1])for(let j=0;j<blocks;j++){
      const p=span/2+s*(.76+step*(i+.5)),q=1.3+run/2+j*(run+1.3);
      const [a,b,W,D]=at(p+.29,q,.46,run);
      const [u,v,A,B]=at(p-.31,q,.42,run);
      box(a,y+.43,b,W,.08,D,oak,'wood');
      box(a,y+.2,b,W*.7,.4,D*.7,steel);
      box(u,y+.74,v,A,.07,B,oak,'wood');
      box(u,y+.36,v,A*.48,.72,B*.9,steel);
      if(['340','342','344','458'].includes(r.number)){
        const stations=Math.max(1,Math.floor(run/1.18));
        for(let k=0;k<stations;k++){
          const dz=run*((k+.5)/stations-.5);
          box(u,y+.89,v+dz,.055,.26,.09,steel);
          box(u,y+1.16,v+dz,.068,.37,.62,steel);
          box(u+.04,y+1.16,v+dz,.015,.315,.56,0x253745);
          box(u+.135,y+.798,v+dz,.14,.025,.41,0x393d40);
        }
      }
      stop(a,y,b,W,.47,D,'thing');
      stop(u,y,v,A,.78,B,'thing');
      f.furniture.push([a,b,W,D],[u,v,A,B]);
      seats.push({x:-b,y,z:a,yaw:along?Math.PI:Math.PI/2,width:run,height:.47});
    }
  }
  function washroom(f,r,H){
    const {z}=r,y=f.y;
    slab(-17.8,y,z+2.5,4.4,5);
    ceiling(-17.8,y+H,z+2.5,4.4,5);
    const part=(x,v,w,d,h=H,c=cream)=>wall(x,y,z+v,w,h,d,c);
    part(-20,.15,.12,.3);part(-20,3.35,.12,3.3);
    part(-15.6,2.5,.1,5);
    if(z<15)part(-17.8,0,4.4,.1);
    part(-17.8,5,4.4,.1);
    part(-18.6,.87,.1,1.74,2.2);
    part(-16.72,2.5,2.2,.07,2,0x8b9a98);
    for(const v of [1.25,3.75]){
      part(-17.77,v+.77,.08,.94,2,0x8b9a98);
      part(-16.25,v,.76,.48,.43,porcelain);
      box(-15.88,y+.65,z+v,.26,.55,.51,porcelain);
      box(-16.34,y+.445,z+v,.42,.018,.3,0xadbcbf);
      box(-16.52,y+.79,z+v-1.16,1.35,.055,.12,steel);
      f.furniture.push([-16.25,z+v,.76,.48]);
    }
    part(-19.55,4,.7,1.6,.84,porcelain);
    box(-19.54,y+.85,z+4,.42,.035,.64,0x9cacae);
    box(-19.79,y+.96,z+4,.06,.25,.06,steel);
    box(-19.68,y+1.08,z+4,.26,.05,.05,steel);
    box(-19.91,y+1.57,z+4,.055,.81,1.24,0xb4c4c6);
    fixture(f,r,-18,y+H-.045,z+2.5,.6,.09,1.2);
    f.furniture.push([-19.55,z+4,.7,1.6]);
  }
  for(const [n,f] of plans.entries()){
    const H=(n===10?3.7:plans[n+1].y-f.y)-.32;
    const lines=new Map();
    const neighbors=[...f.rooms,{x:-15.55,z:14,w:2.55,d:9},{x:14,z:13.45,w:6,d:2.55}];
    for(const r of f.rooms){
      if(r.kind==='hall')lining(f,r,neighbors,H,lines);
      if(r.kind==='room')classroom(f,r,H,lines);
      if(r.kind==='restroom')washroom(f,r,H);
    }
    finishLining(lines,f.y,H);
    if(n)continue;
    for(const sign of [-1,1]){
      const x=sign*3.29;
      // Continuous benches face the centre aisle. Seat coordinates are
      // in the unrotated parent group, not the plan's drawing frame.
      for(const z of [2,4])box(x,.21,z,.53,.42,.12,steel);
      for(let i=-2;i<=2;i++)box(x+i*.115,.435,3,.104,.07,2.7,oak,'wood');
      box(x+sign*.265,.73,3,.09,.48,2.7,oak,'wood');
      stop(x,0,3,.62,.97,2.7,'thing');
      seats.push({x:-3,y:0,z:x,yaw:sign>0?Math.PI:0,width:2.7,height:.47});
      f.furniture.push([x,3,.62,2.7]);
    }
  }
  // World-scale procedural surface detail shared by each finish. The
  // instanced transforms carry the physical repeat size across slabs.
  for(const [kind,rows] of batches){
    const lamp=kind==='lamp';
    const mat=lamp?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:kind==='wood'?.56:kind==='tile'?.68:.88});
    if(!lamp){
      const bytes=new Uint8Array(64*64*4);
      for(let i=0;i<4096;i++){
        const x=i%64,z=i>>6;
        // Periodic oak grain and mineral flecks, with a narrow bevel
        // on each 61 cm tile. Avoid the old repeating diagonal noise.
        const hash=Math.imul(i+1,0x9e3779b1),grain=((hash^(hash>>>15))&255)/255;
        const u=x*Math.PI/32,v=z*Math.PI/32;
        const tone=kind==='tile'?(!x||!z?187:x===1||z===1?252:
          grain<.04?215:236+grain*16+2*Math.sin(3*u+v)):
          kind==='wood'?227+11*Math.cos(6*u+Math.sin(v))+5*Math.cos(17*u+2*Math.sin(v))+grain*10:
          241+grain*10+2*Math.sin(2*u+Math.sin(3*v));
        bytes.set([tone,tone,tone,255],4*i);
      }
      const tex=new T.DataTexture(bytes,64,64);
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
      tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
      mat.map=tex;
      mat.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec3 ev=(instanceMatrix*vec4(position,1.)).xyz;
          vMapUv=(abs(normal.y)>.5?ev.xz:abs(normal.x)>.5?ev.zy:ev.xy)/.61;
        `);
      };
    }
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,rows.length);
    rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
    mesh.userData={id:'evans-'+kind,revision,glass:false,lightSource:lamp,estimated:true};
    if(lamp)mesh.userData.bakedLighting=spill.report;
    else spill.bind(mesh,rows);
    root.add(mesh);
  }
  const [north,south]=banks;
  const liftStops=()=>[...north.stops(),...south.stops().map(p=>({...p,x:-p.z,z:p.x,axis:'x',dir:1}))];
  const closest=y=>plans.reduce((a,b)=>Math.abs(b.y-y)<Math.abs(a.y-y)?b:a);
  const covers=(r,x,z)=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d;
  function surface(x,z,y){
    const car=north.surface(x,z,undefined,y)??south.surface(z,-x,undefined,y);
    if(car!=null)return car;
    const path=circulation.surface(x,z,y);
    if(path!=null)return path;
    for(const t of turns)if(Math.abs(x-t.x)<=t.w/2&&Math.abs(z-t.z)<=t.d/2&&Math.abs(t.y-y)<1.4)return t.y;
    return closest(y).y;
  }
  // The exterior keeps its own pair even while the interior is parked.
  // Build matching contacts once in the resident visit store.
  const westLeaves=Array.from({length:2},()=>doorLeaf(store,group.position.x,base,group.position.z,yaw));
  moveWestPair(null,0,westLeaves);
  const entries=upperEntries().map(({face,x,z,turn})=>{
    const [i,j]=site(-z,x),angle=yaw+turn;
    const leaves=Array.from({length:2},()=>doorLeaf(store,origin.x+i,base+first,origin.z+j,angle));
    upperMotion(null,face,0,leaves);
    return {face,x,z,leaves,c:Math.cos(turn),s:Math.sin(turn),travel:0};
  });
  let lastUpdate=performance.now();
  function atSill(u,v,h,reach){
    if(Math.abs(h-base-first)>1.4)return false;
    return entries.some(e=>{
      const along=(u+e.z)*e.c-(v-e.x)*e.s;
      return along>=-.6&&along<=reach&&Math.abs((u+e.z)*e.s+(v-e.x)*e.c)<1.2;
    });
  }
  group.userData.estimate={id:building,revision,confidence:1,trainingEligible:false};
  return {group,store,seats,floor,solids:createSolids([store]),glazedEntryId:'campus-slot-5-west',
    sweepEntry:true,westTravel:0,
    exitLanding(x,z,X,Z){
      // Return to exterior collision only in the open throat. The
      // exterior still owns both jambs and both moving contacts.
      const h=G.player.pos.y;
      const near=(a,b)=>atSill((a-this.x)*this.c-(b-this.z)*this.s,
        (a-this.x)*this.s+(b-this.z)*this.c,h,1.1);
      return near(x,z)&&near(X,Z);
    },
    retain(){return entries.some(e=>e.travel>0)},
    setEntranceProgress(t){
      if(!t){
        for(const e of entries){
          e.travel=0;
          upperMotion(this.venue.source,e.face,0,e.leaves);
        }
      }
      if(this.venue.evansLanding&&t>0)return;
      this.westTravel=t;
      this.westHold=!!t;
      moveWestPair(this.venue.source,t,westLeaves);
    },
    dimensions:{portico:true,depth:32.15,half:22.15,ceiling:first-.32,glazedEntry:true,ordinaryShell:false},
    totalHeight:plans.at(-1).y+3.7,
    contains:(u,v)=>u>=-32.15&&Math.abs(v)<=(u> -5.85?3.95:22.15),
    // localSource supplies height. The walking sweep and map threshold
    // also query without it. Never project a perimeter room onto other floors.
    extendsRoom(u,v,h=G.player.pos.y){
      if(u>=0||u>=-32.15&&Math.abs(v)<=(u> -5.85?3.95:22.15))return false;
      return closest(h-base).rooms.some(r=>r.kind==='room'&&covers(r,v,-u));
    },
    floorAt:(u,v,h)=>floor+surface(v,-u,h-base),
    track(u,v,h,inside){
      // The pilot holds visit travel at 1 throughout an indoor visit.
      // Only during that plateau, close beyond the lobby and reverse
      // on return. The outer approach and disconnect own all other frames.
      if(inside&&this.travel===1){
        const range=this.westHold?3.65:2.8;
        this.westHold=h-base<2.76&&u*u+v*v<range*range;
        const step=Math.max(0,Math.min(80,performance.now()-this.tick))/350;
        const t=Math.max(0,Math.min(1,this.westTravel+(this.westHold?step:-step)));
        if(t!==this.westTravel){
          this.westTravel=t;
          moveWestPair(this.venue.source,t*t*(3-2*t),westLeaves);
        }
      }
      const now=performance.now(),step=Math.min(80,now-lastUpdate)/350;
      lastUpdate=now;
      for(const e of entries){
        const dx=u+e.z,dz=v-e.x;
        const near=Math.abs(h-base-first)<1.65&&Math.abs(dx*e.s+dz*e.c)<2.65&&
          Math.abs(dx*e.c-dz*e.s)<3.6;
        const t=Math.max(0,Math.min(1,e.travel+(near?step:-step)));
        if(t===e.travel)continue;
        e.travel=t;
        upperMotion(this.venue.source,e.face,t*t*(3-2*t),e.leaves);
      }
      north.tick(v,-u,h-base,inside);
      south.tick(-u,-v,h-base,inside);
    },
    roomName(u,v,h=G.player.pos.y){
      const f=closest(h-base);
      return f.rooms.find(q=>covers(q,v,-u))?.name||'Evans Hall · '+f.floorLabel;
    },
    mapAt(u,v,h){
      const x=v,z=-u;
      const f=north.ridingFrom(x,z)??south.ridingFrom(z,-x)??closest(h-base);
      const r=f.rooms.find(q=>covers(q,x,z));
      // Keep map travel out of closed rooms and the unbuilt court.
      const riding=north.ridingFrom(x,z)??south.ridingFrom(z,-x);
      if(!r&&!riding&&north.surface(x,z,undefined,h-base)==null&&
        south.surface(z,-x,undefined,h-base)==null&&z>0)return;
      return {plans,id:f.id,x,z,name:'Evans Hall',room:r?.name||f.floorLabel,
        planAngle:Math.PI/2-yaw,outline:true,circulation,liftStops};
    },
    dispose(){
      for(const e of entries)upperMotion(this.venue?.source,e.face,0);
      spill.dispose();
      north.dispose();south.dispose();group.removeFromParent();
      root.traverse(m=>{
        if(!m.isMesh)return;
        m.dispose?.();m.geometry.dispose();m.material.map?.dispose();m.material.dispose();
      });
    }};
}
