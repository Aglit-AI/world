import {coverAt} from './cover.js';
import {Matrix4,Vector3,InstancedMesh,CircleGeometry,MeshStandardMaterial} from 'three';
import {box as solid,round} from '../../../mechanics/climb/solids.js';
import {LANTERN} from '../../../characters/look/palette.js';
import {handmade,preserved} from './handmade.js';

// The Bund, west bank of the Huangpu. OpenFreeMap 20261227, z14
// 13720–13721/6694, © OpenStreetMap contributors, relation 2142077.
// Use the pedestrian polygon's river edge. The existing plaza owns the
// paving and grade. Rail profile, fittings and seat spacing are estimates.
const bank=[
  [31.241233,121.486312],[31.240747,121.486285],[31.240284,121.486269],
  [31.239449,121.486323],[31.238738,121.486425],[31.238082,121.486607],
  [31.237463,121.486865],[31.236766,121.487208],[31.236234,121.487503],
  [31.235376,121.488066],
  // North approach to Jinling East Road ferry. End before the turn
  // onto pier 1600337002. Keep the ticket queue and gangways clear.
  [31.234890,121.488442],[31.234770,121.488549]
];

export function installBund(data,frame,key,column){
  if(column===13720)riverFronts(data,frame);
  if(column===13721)binjiang(data,frame,key);
  const points=bank.map(p=>frame.position(...p));
  // Local +X runs south along the walk. +Z points inland.
  function mount(x,z,yaw,width,id,draw){
    // Assign each fixture once, even where both vector tiles have a buffer.
    if(Math.floor(frame.ox+x/frame.span)!==column)return;
    const k=key(x,z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    // The street map consumes the same footprint as the contact.
    const c=Math.cos(yaw),s=Math.sin(yaw),half=width/2,depth=draw===seat ? .31 : draw===magnolia ? .235 : .23;
    const ring=[[-half,-depth],[half,-depth],[half,depth],[-half,depth]].map(
      ([u,v])=>[x+c*u+s*v,z-s*u+c*v]);
    const end=draw===rail&&id===lastPanel;
    data.cells.get(k).sites.push({...handmade,end,kind:'monument',id:'shanghai-bund-'+id,x,z,yaw,width,depth,ring,draw});
  }
  let lastPanel;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i];
    const length=Math.hypot(a-x,b-z),yaw=Math.atan2(z-b,a-x);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const count=Math.ceil(length/2.65),width=length/count;
    if(i===points.length-1)lastPanel=i+'-'+(count-1);
    for(let j=0;j<count;j++){
      const u=(j+.5)*width;
      mount(x+c*u+s*.72,z-s*u+c*.72,yaw,width,i+'-'+j,rail);
    }
    // Fixed surveyed bank segments either side of the Bund arrival.
    // Keep the viewing axis open. Offsets measured south from each bend.
    const stations=[null,null,[14,39],[14,40,67],[18,45,68],[20,47],[10,37,64]];
    for(const u of stations[i]||[]){
      if(u+2>=length)continue;
      mount(x+c*u+s*1.68,z-s*u+c*1.68,yaw,.47,'magnolia-'+i+'-'+u,magnolia);
    }
    // The service lane pinches the walk here. Place the waiting seats
    // on the wider inland apron, away from footway 407795780.
    if(i===points.length-1){
      const [east,south]=frame.position(31.234820,121.488210);
      for(const side of [-1,1]){
        mount(east+side*c*1.9,south-side*s*1.9,yaw,2.78,'jinling-seat-'+side,seat);
      }
      break;
    }
    if(i===points.length-2)continue;
    // Keep the promenade centre and the gaps between seat groups open.
    for(let j=0;j<2;j++){
      const u=length*.5+(j-.5)*3.2;
      mount(x+c*u+s*12,z-s*u+c*12,yaw,2.78,i+'-seat-'+j,seat);
    }
  }
}

function rail({x,z,yaw,width:w,depth,end},ground,{box},store,offset){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  const metal='#435562',silver='#b7c3c5';
  function bar(u,h,width,height,depth,tone){
    box(x+c*u,y+h,z-s*u,width,height,depth,yaw,tone);
  }
  bar(0,.015,w+.025,.39,.46,'#837f78');
  bar(0,.22,w+.02,.09,.52,'#c8beb1');
  bar(0,1.13,w+.035,.085,.095,silver);
  for(const h of [.36,.98])bar(0,h,w,.055,.06,metal);
  for(let j=1;j<12;j++)bar((j/12-.5)*w,.67,.032,.61,.035,metal);
  bar(-w/2,.67,.13,.91,.14,metal);
  bar(-w/2,1.13,.16,.115,.17,silver);
  if(end){
    // Finish the exposed end inside its existing contact and map ring.
    bar(w/2-.11,.67,.20,.96,.24,metal);
    bar(w/2-.11,1.13,.22,.10,.26,silver);
    bar(w/2-.11,.86,.21,.065,.25,'#ccaa6b');
  }
  store?.add(solid(x+offset.x,z+offset.z,w/2,depth,yaw,y+offset.y-.18,y+offset.y+1.18,'wall'));
}

function seat({x,z,yaw,width:w,depth},ground,{box,parent,addBench},store,offset){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  for(const u of [-1.1,1.1]){
    box(x+c*u,y+.18,z-s*u,.25,.49,.59,yaw,'#88827c');
  }
  // Bronze end straps and recessed stone feet stay within the seat solid.
  for(const side of [-1,1]){
    const u=side*(w/2-.035);
    box(x+c*u,y+.391,z-s*u,.061,.15,.618,yaw,'#695038');
    box(x+c*side*1.1,y+.046,z-s*side*1.1,.31,.092,.612,yaw,'#504b47');
  }
  box(x,y+.36,z,w,.09,.59,yaw,'#494442');
  for(let j=-2;j<=2;j++){
    const v=j*.124;
    box(x+s*v,y+.436,z+c*v,w,.064,.113,yaw,j%2?'#995c3d':'#ae704b');
  }
  box(x-s*.28,y+.316,z-c*.28,w-.4,.027,.022,yaw,LANTERN);
  store?.add(solid(x+offset.x,z+offset.z,w/2,depth,yaw,y+offset.y-.07,y+offset.y+.468,'thing'));
  // The shared bench interaction faces local +Z. Face the river.
  if(addBench&&offset){
    const matrix=new Matrix4().makeRotationY(yaw+Math.PI);
    matrix.scale(new Vector3(1,.9,1)).setPosition(x,y,z);
    addBench(parent,matrix,offset);
  }
}

// OpenFreeMap 20261227, 14/13720/6694, © OpenStreetMap contributors.
// Feature 23809960 groups unrelated buildings. Match both ends of the
// river elevation, in either winding. Never replace a shell or a door.
const fronts=[
  ['hsbc',[31.238353,121.485626],[31.237610,121.485733],26,4.65],
  ['customs',[31.238788,121.485534],[31.238463,121.485577],26,4.05],
  ['communications',[31.239187,121.485534],[31.238981,121.485566],26,3.65],
  // OpenFreeMap 20261227 feature 1784058740, separate outer rings.
  ['hankou-south',[31.239417,121.485486],[31.239210,121.485518],19,3.65],
  ['russo-chinese',[31.239770,121.485411],[31.239463,121.485475],19,4.05],
  // North of Hankou Road, from south to north: features 38987380,
  // 56640420 and 23809960. These ids also occur on other parts.
  ['taiwan-bank',[31.240036,121.485389],[31.239875,121.485422],22,5.55],
  ['daily-news',[31.240233,121.485352],[31.240077,121.485389],37,3.65],
  ['chartered',[31.240545,121.485304],[31.240279,121.485330],26,4.05],
  ['dial',[31.238678,121.485534],[31.238610,121.485545],37,0]
];
function reserved(h){
  return !h||preserved(h)||h.hidden||h.planOnly||h.lift||h.campusArt||h.model||
    h.reviewedShell||h.edited||h.inferred||h.entryId||h.profile||(h.coverageTier!=null&&h.coverageTier<=2);
}
function riverFronts(data,frame){
  for(const [role,north,south,height,pitch] of fronts){
    const a=frame.position(...north),b=frame.position(...south);
    const near=([x,z],p)=>Math.hypot(x-p[0],z-p[1])<1.35;
    const matches=[];
    for(const part of data.cells.values())for(const h of part.houses){
      if(reserved(h)||h.height!==height)continue;
      const r=h.rim[0];
      for(let i=0;i<r.length;i++){
        const p=r[i],q=r[(i+1)%r.length];
        if(near(p,a)&&near(q,b))matches.push({h,part,p,q});
        else if(near(q,a)&&near(p,b))matches.push({h,part,p:q,q:p});
      }
    }
    if(matches.length!==1)continue;
    const {h,part,p,q}=matches[0],id='shanghai-bund-front-'+role;
    if(part.sites.some(s=>s.id===id))continue;
    part.sites.push({...handmade,id,kind:'monument',x:h.x,z:h.z,role,pitch,p,q,
      current:()=>part.houses.find(row=>row.rim===h.rim),draw:riverElevation});
  }
}

function riverElevation({current,p,q,role,pitch},ground,{box,quad,tri,parent},store,offset){
  const h=current();
  if(reserved(h))return;
  const datum=h.anchor||h;
  let grade=ground(datum.x,datum.z);
  for(const [x,z] of datum.supportPoints||[]){
    const y=ground(x,z);
    if(Number.isFinite(y))grade=Math.max(grade,y);
  }
  if(!Number.isFinite(grade))return;
  const dx=q[0]-p[0],dz=q[1]-p[1],length=Math.hypot(dx,dz);
  const c=dx/length,s=-dz/length,yaw=Math.atan2(s,c);
  const X=(p[0]+q[0])/2,Z=(p[1]+q[1])/2;
  const at=(u,y,v)=>[X+c*u+s*v,grade+y,Z-s*u+c*v];
  const block=(u,y,v,w,t,d,color)=>box(...at(u,y,v),w,t,d,yaw,color);
  const ash=role==='communications'?'#9f978c':'#c0b39e',stone='#e0d3bc',joint='#766e64',bronze='#3d514d';
  const top=h.height;
  if(role!=='dial'){
    // As in units.js residence, divide the actual frontage after the
    // corner returns. Only the outer heads and parapet get relief here.
    const count=Math.round((length-.75)/pitch),bay=(length-.75)/count;
    block(0,top-.46,-.12,length,.18,.34,joint);
    block(0,top-.23,-.25,length,.26,.62,stone);
    block(0,top+.22,.13,length,.64,.42,ash);
    block(0,top+.58,.13,length,.13,.58,stone);
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*bay;
      block(u,top-.67,-.17,bay*.69,.18,.42,ash);
      for(const side of [-1,1]){
        const a=u+side*bay*.33;
        block(a,top-.73,-.18,.24,.52,.38,stone);
        block(a,top-.48,-.28,.34,.13,.41,ash);
      }
      if(i%2===0)block(u,top+.24,-.1,bay*.68,.25,.09,joint);
    }
    if(store)store.add(solid(X+offset.x,Z+offset.z,length/2,.29,yaw,
      grade+top-.48+offset.y,grade+top+.645+offset.y,'wall'));
    // Along the next block keep the lower facade, glass and portals
    // entirely with the shell. Fit only the roof-edge masonry here.
    function course(u,v,lo,hi,w,d,color){
      block(u,top+(lo+hi)/2,v,w,hi-lo,d,color);
      if(store){
        const [x,y,z]=at(u,top+lo,v);
        store.add(solid(x+offset.x,z+offset.z,w/2,d/2,yaw,
          y+offset.y,y+offset.y+hi-lo,'roof'));
      }
    }
    if(role==='hankou-south'||role==='russo-chinese'){
      const classical=role==='russo-chinese';
      // Return the cap at each end. Stop short of the neighbour and
      // carry the bay divisions up through the relief panels.
      for(const sign of [-1,1]){
        const a=sign*(length/2-1.1);
        course(a,1.46,0,.76,.57,2.04,ash);
        course(a,1.46,.76,.89,.69,2.16,stone);
      }
      for(let i=0;i<=count;i++){
        const a=(i-count/2)*bay;
        block(a,top-.57,-.29,.42,.83,.35,stone);
        block(a,top-.92,-.24,.56,.13,.44,ash);
        if(classical){
          for(const side of [-1,1]){
            block(a+.28*side,top-.64,-.39,.15,.21,.22,stone);
          }
        }
      }
      if(classical){
        // Pier, recessed balusters and a continuous coping.
        for(let i=0;i<count;i++){
          const a=(i+.5-count/2)*bay;
          for(let j=-3;j<=3;j++)block(a+j*bay/8,top+.92,.14,.105,.56,.15,stone);
        }
        for(let i=0;i<=count;i++)block((i-count/2)*bay,top+.92,.13,.38,.56,.39,ash);
        block(0,top+1.26,.13,length,.14,.52,stone);
        if(store){
          const [x,y,z]=at(0,top+.645,.13);
          store.add(solid(x+offset.x,z+offset.z,length/2,.26,yaw,y+offset.y,y+.685+offset.y,'wall'));
        }
      }else{
        for(const sign of [-1,1]){
          const a=sign*(length/2-1.1);
          course(a,.18,.645,1.07,1.28,.5,ash);
          course(a,.18,1.07,1.16,1.36,.56,stone);
        }
      }
      return;
    }
    if(role==='taiwan-bank'){
      // Four regularly spaced capital heads. Keep the actual shafts
      // and all openings below the frieze with the existing renderer.
      for(let j=0;j<=count;j++){
        const u=(j-count/2)*bay;
        block(u,top-.79,-.24,.73,.49,.54,ash);
        block(u,top-.57,-.35,.97,.16,.67,stone);
        block(u,top-.88,-.52,.42,.09,.05,joint);
        for(const side of [-1,1]){
          block(u+side*.24,top-.78,-.52,.066,.27,.06,joint);
          block(u+side*.17,top-.66,-.52,.17,.06,.06,joint);
        }
      }
      course(0,.24,.645,.825,length-.2,.78,ash);
      course(0,.24,.825,.95,length,.88,stone);
      return;
    }
    if(role==='daily-news'){
      // Paired pavilions and an open central colonnade. Separate
      // column contacts leave the air between them traversable.
      const reach=length*.29,w=length*.225;
      for(const sign of [-1,1]){
        const a=sign*reach;
        course(a,3.4,0,.52,w+.36,w+.36,ash);
        course(a,3.4,.52,3.62,w,w,joint);
        for(const side of [-1,1]){
          block(a+side*(w/2-.22),top+2.07,3.4-w/2,.45,3.1,.35,stone);
          block(a+side*(w/2-.22),top+2.07,3.4+w/2,.45,3.1,.35,stone);
          block(a+side*w/2,top+2.07,3.4,.16,3.1,.45,ash);
        }
        for(let i=0;i<7;i++)block(a,top+.95+i*.36,3.35-w/2,w-.94,.11,.22,bronze);
        course(a,3.4,3.62,3.82,w+.22,w+.22,ash);
        course(a,3.4,3.82,4.16,w+.58,w+.58,stone);
        course(a,3.4,4.16,4.51,w-.28,w-.28,ash);
        course(a,3.4,4.51,4.67,w-.52,w-.52,bronze);
      }
      const gap=2*reach-w;
      for(const ratio of [-.4,-.135,.135,.4]){
        const a=gap*ratio;
        course(a,1.82,0,.38,.64,.64,ash);
        course(a,1.82,.38,2.64,.39,.39,stone);
        course(a,1.82,2.64,2.85,.62,.62,ash);
      }
      course(0,1.82,2.85,3.17,gap,.79,stone);
      course(0,1.82,3.17,3.29,gap,.87,bronze);
      return;
    }
    if(role==='chartered'){
      // Projecting end bays framing a recessed, metal-capped centre.
      const run=length-2*bay;
      course(0,.32,.645,.92,run,.46,ash);
      course(0,.32,.92,1.03,run,.54,bronze);
      for(const sign of [-1,1]){
        const a=sign*(length-bay)/2;
        course(a,.19,.645,1.31,bay,.61,stone);
        course(a,.19,1.31,1.45,bay+.14,.76,ash);
        block(a,top+1.02,-.134,bay*.72,.29,.06,joint);
      }
      for(let j=0;j<count*4;j++){
        block((j+.5-count*2)*bay/4,top-.44,-.48,.21,.25,.26,stone);
      }
      return;
    }
    if(role==='hsbc'||role==='customs'){
      // Relief on the river side only. Keep the ground storey open and
      // put the shafts on bay divisions, clear of the window centres.
      const span=(role==='hsbc'?6:4)-count%2;
      const width=(span+1)*bay;
      for(let j=0;j<=span;j++){
        const u=(j-span/2)*bay;
        block(u,5.65,-.52,1.42,.52,1.19,ash);
        block(u,6.07,-.56,1.23,.32,1.24,stone);
        block(u,14,-.49,.96,15.54,1.08,stone);
        for(const side of [-1,1])block(u+side*.37,14,-1.04,.095,15.54,.12,ash);
        block(u,21.95,-.55,1.22,.36,1.24,ash);
        block(u,22.31,-.57,1.58,.36,1.38,stone);
      }
      block(0,5.18,-.54,width,.42,1.43,stone);
      block(0,22.64,-.59,width,.32,1.54,joint);
      block(0,22.98,-.61,width+.38,.36,1.65,stone);
      course(0,.38,.64,1.86,width,.88,ash);
      course(0,.38,1.86,2.17,width+.54,1.23,stone);
      for(let i=-span;i<=span;i++){
        block(i*bay/2,top+1.25,-.11,bay*.39,.71,.14,joint);
        block(i*bay/2,top+1.25,-.19,bay*.33,.56,.09,stone);
      }
    }
    if(role!=='hsbc')return;
    // Ribbed metal cupola on an inset stone drum. The curved bands
    // share one profile with the stepped roof contacts.
    const center=at(0,0,21);
    const rings=[[26,12],[30,12],[30.4,12.65],[31,12.65],[31.4,11.1],
      [36,11.1],[36.5,11.7],[37,11.7],[38,10.8],[41,10.2],[44,8.7],[46,6.6],[47.5,3.6],[48,0]];
    const point=([y,r],i)=>at(r*Math.cos(i*Math.PI/16),y,21+r*Math.sin(i*Math.PI/16));
    for(let j=1;j<rings.length;j++){
      const lo=rings[j-1],hi=rings[j];
      for(let i=0;i<32;i++){
        const color=j<8?(j===5&&i%2?joint:j===3?stone:ash):i%2?'#47736c':'#527e74';
        const a=point(lo,i),b=point(hi,i),d=point(lo,i+1);
        if(hi[1])quad(a,b,point(hi,i+1),d,color);
        else tri(a,b,d,color);
      }
      if(store)store.add(round(center[0]+offset.x,center[2]+offset.z,(lo[1]+hi[1])/2,
        grade+lo[0]+offset.y,grade+hi[0]+offset.y,'roof'));
    }
    return;
  }
  // Extend only the mapped 37 m central shaft, never the four 33 m turrets.
  // The clockmaker gives 5.3 m per dial. Overall height follows Shanghai's
  // 2025 account. Intermediate setbacks are inferred.
  const center=at(0,0,length/2);
  function course(lo,hi,w,color){
    block(0,(lo+hi)/2,length/2,w,hi-lo,w,color);
    if(store)store.add(solid(center[0]+offset.x,center[2]+offset.z,w/2,w/2,yaw,
      grade+lo+offset.y,grade+hi+offset.y,'roof'));
  }
  course(37,51,7.35,ash);
  course(51,52,8.25,stone);
  course(52,61,7.1,ash);
  course(61,61.6,8.1,joint);
  course(61.6,62.2,8.5,stone);
  course(62.2,69.5,7.38,ash);
  course(69.5,70.2,8.15,stone);
  course(70.2,74.7,6.4,joint);
  course(74.7,75.3,7.2,stone);
  course(75.3,76.5,5.7,bronze);
  course(76.5,77.8,4.3,bronze);
  course(77.8,79.2,2.3,bronze);
  const faces=new InstancedMesh(new CircleGeometry(2.65,40),dialGlass,4);
  for(let k=0;k<4;k++){
    const angle=yaw+k*Math.PI/2,C=Math.cos(angle),S=Math.sin(angle);
    const spot=(u,y,v)=>[center[0]+C*u+S*v,grade+y,center[2]-S*u+C*v];
    const detail=(u,y,v,w,t,d,color)=>box(...spot(u,y,v),w,t,d,angle,color);
    for(const side of [-1,1]){
      detail(side*3.26,49,3.69,.48,24,.38,stone);
      detail(side*3.26,65.85,3.72,.42,7.2,.38,stone);
    }
    for(let i=-2;i<=2;i++){
      detail(i*1.14,56.5,3.61,.34,8.95,.32,stone);
      detail(i*1.14,72.45,3.26,.43,4.5,.39,ash);
    }
    const dial=(r,i,v)=>spot(r*Math.sin(i*Math.PI/24),65.85+r*Math.cos(i*Math.PI/24),v);
    for(let i=0;i<48;i++){
      quad(dial(2.62,i,3.82),dial(2.62,i+1,3.82),dial(2.88,i+1,3.82),dial(2.88,i,3.82),bronze);
      if(i%4===0)quad(dial(2.05,i-.31,3.84),dial(2.05,i+.31,3.84),
        dial(2.54,i+.31,3.84),dial(2.54,i-.31,3.84),bronze);
    }
    faces.setMatrixAt(k,new Matrix4().makeRotationY(angle).setPosition(...spot(0,65.85,3.79)));
    detail(0,65.85,3.86,.24,.24,.13,bronze);
    for(const [i,r] of [[40,1.55],[8,2.1]])
      tri(dial(.13,i-12,3.87),dial(.13,i+12,3.87),dial(r,i,3.87),bronze);
  }
  faces.name='shanghai-bund-clock-glass';
  parent.add(faces);
}

const dialGlass=new MeshStandardMaterial({color:0xfff3cf,roughness:.48,
  transparent:true,opacity:.77,depthWrite:false});

// West-bank viewing walk. Fit magnolia standards to the outer furniture
// strip, leaving the middle of the promenade and the seat line free.
// Profile adapted from streetLight's traditional upright. Only the cores
// use the common light batch. The metal petals remain unlit geometry.
function magnolia({x,z,yaw,width,depth},ground,{box,quad},store,offset){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  const point=(a,h,b=0)=>[x+c*a+s*b,y+h,z-s*a+c*b];
  const block=(a,h,w,t,d,color)=>box(...point(a,h),w,t,d,yaw,color);
  const iron='#304246',rim='#ac8854',verdigris='#46605e';
  block(0,.075,width,.29,2*depth,'#898278');
  block(0,.26,.41,.1,.41,rim);
  block(0,.56,.31,.52,.31,iron);
  block(0,.85,.35,.085,.35,verdigris);
  block(0,2.48,.202,3.22,.202,iron);
  for(const h of [.94,3.22,3.74,4.03])block(0,h,.22,.085,.22,rim);
  function blossom(a,h,r){
    block(a,h,.23,.21,.23,iron);
    block(a,h+.16,.26,.20,.26,rim);
    block(a,h+.43,r*1.18,.53,r*1.18,LANTERN);
    for(let j=0;j<8;j++){
      const angle=Math.PI*j/4;
      const petal=(theta,reach,v)=>point(a+Math.cos(theta)*reach,h+v,Math.sin(theta)*reach);
      const A=petal(angle-.39,.1,.12),B=petal(angle+.39,.1,.12);
      const C=petal(angle+.19,r,j%2 ? .42 : .57),D=petal(angle-.19,r,j%2 ? .42 : .57);
      quad(A,D,C,B,j%2?iron:verdigris);
      quad(A,B,C,D,rim);
    }
  }
  blossom(0,4.1,.36);
  for(const side of [-1,1]){
    block(side*.48,3.44,1.04,.20,.205,iron);
    for(let j=0;j<4;j++)block(side*(.16+j*.21),3.09+.1*j,.25,.13,.1,verdigris);
    block(side*.94,3.56,.205,.3,.205,iron);
    blossom(side*.94,3.72,.29);
  }
  if(store){
    store.add(solid(x+offset.x,z+offset.z,width/2,depth,yaw,y+offset.y-.07,y+offset.y+.88,'thing'));
    store.add(solid(x+offset.x,z+offset.z,.101,.101,yaw,y+offset.y+.88,y+offset.y+4.8,'thing'));
    store.add(solid(x+offset.x,z+offset.z,1.19,.18,yaw,y+offset.y+3.02,y+offset.y+4.42,'thing'));
  }
}

// Facing the Bund, Binjiang Park through the museum's north lawn.
// OpenFreeMap 20261227, z14/13721/6694, © OpenStreetMap contributors.
// Inferred canopy centres in grass 129809213 and 7445392202. Metres
// north, then east from the arrival. Gaps retain the pier walks,
// museum sightline and mapped paths. Never move a surveyed trunk.
const pockets=[
  [-157, 563],
  [-150, 557],
  [-143, 563],
  [-136, 545],
  [-129, 536],
  [-122, 542],
  [-115, 533, 548, 557],
  [-108, 539],
  [-101, 560],
  [-94, 530, 539, 548],
  [-87, 557],
  [-80, 539],
  [-66, 515],
  [-59, 524],
  [-52, 509],
  [-38, 506],
  [-31, 491],
  [-24, 506],
  [-17, 491],
  [4, 479],
  [11, 461, 470, 485],
  [18, 446, 455, 476],
  [25, 461, 470, 482],
  [32, 440, 455, 476],
  [39, 446, 461, 470],
  [46, 437, 452],
  [53, 443],
  [67, 434, 443, 452],
  [74, 458],
  [81, 431, 440, 449],
  [88, 455],
  [95, 428, 437, 446],
  [102, 452],
  [109, 428, 437, 446],
  [123, 428, 437, 446],
  [137, 428, 437],
  [151, 428, 437],
  [165, 431, 440],
  [200, 476, 485],
  [207, 440, 491, 500],
  [214, 479, 506],
  [221, 485, 494],
  [228, 449],
  [235, 443, 482, 491],
  [242, 449]
];
function binjiang(data,frame,key){
  if(!data.mask?.grid||!data.treeFits)return;
  for(const [north,...row] of pockets)for(const east of row){
    const [x,z]=frame.position(31.23885+north/111320,121.486322+east/95200);
    const u=frame.ox+x/frame.span-13721,v=frame.oz+z/frame.span-6694;
    if(u<0||u>=1||v<0||v>=1||coverAt(data.mask,u,v)!=='grass'||data.mask.paving?.(x,z))continue;
    // Same round-canopy proportions as the authored outdoor groves.
    const tall=(east+2*north)%3!==0;
    const height=(tall?10.6:7.2)+Math.abs(north+east)%6*.43;
    const spread=.48+height*.034;
    if(!data.treeFits(x,z,4))continue;
    let taken=false;
    for(const a of [-6,6])for(const b of [-6,6]){
      const cell=data.cells.get(key(x+a,z+b));
      if(cell?.trees.some(([m,n])=>(m-x)**2+(n-z)**2<36))taken=true;
    }
    if(taken)continue;
    const k=key(x,z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    data.cells.get(k).trees.push([x,z,'wood',{kind:tall?'tree_round_b':'tree_round_a',
      spread,rise:height/(tall?9.18:7.02),footwayRadius:.75*spread+.2,
      tint:tall?'#48683c':'#658445'}]);
  }
}
