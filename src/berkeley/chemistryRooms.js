import * as T from 'three';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {handmade} from './handmade.js';
import {wallDetail} from './wallDetail.js';

// Adapted from Chemistry, chem-walk-1.
// Only the public arrival bay fits the pilot's single streamed aperture.
// No laboratory, bridge, library, party-wall connection or upper-floor access.
const designs=new Map([
  ['Gilman Hall',[38,7,12,4.3,0xe3d9bc,0x624333,'Period panel gallery','East sill and view inward from plaque']],
  ['Hildebrand Hall',[36,5,11,3.2,0xeee5cd,0x393634,'Lower display hall','Lower door bank and display spacing']],
  ['Latimer Hall',[18,7.2,10.5,4.6,0xedd6b9,0xa44d30,'North lobby screen and pendants','North grade and stair landing']],
  ['Lewis Hall',[35,7.4,10,4.1,0xdaceb5,0x704632,'Pilastered lecture foyer','Accessible door and waiting area']],
  ['Pimentel Hall',[20,10,11,3.9,0xe7ccad,0xaa513e,'West lecture approach and writing boards','West landing and seat rows']],
  ['Stanley Hall',[48,12,15,7.6,0xd5d3cb,0xac6833,'West light court with vertical timber fins','Ramp sill and atrium height']],
  ['Tan Hall',[19,8.3,12,4.2,0xe4decf,0x476569,'Gridded seminar alcove','North approach and pier spacing']]
]);
export function chemistryEntry(b,door,site,depth,half){
  const spec=designs.get(b.name);
  if(!spec||!door.primary)return;
  const [,w,d,h]=spec;
  // The reviewed Latimer wall projects beyond the original survey ring.
  if(door.chemReveal){
    const rimSite=site;
    site=(u,v=0)=>rimSite(u+door.chemReveal,v);
  }
  const ceiling=Math.min(h,b.height-.5);
  depth=Math.min(depth,d);
  half=Math.min(half,w/2);
  return {name:b.name,site,depth,half,ceiling,yaw:door.normal-Math.PI/2,outward:door.normal,
    offset:.8,radius:1,exit:'Outside',inferred:true,doorType:door.doorType??'unknown',
    create(origin,floor,site,yaw){
      const room=arrival(origin,floor,site,yaw,b.name,spec,depth,half,ceiling);
      // Bind the physical owner at mount. The pilot can reuse its inferred
      // venue for another hall. Only the artist can move the leaf and its
      // matching contact together. The pilot handles timing and reversals.
      if(typeof door.setEntranceProgress==='function')
        room.setEntranceProgress=door.setEntranceProgress.bind(door);
      return room;
    }};
}
function arrival(origin,floor,site,yaw,name,spec,D,B,H){
  const [slot,,,,stone,trim,basis,next]=spec,room='campus-slot-'+slot+'/arrival';
  const group=new T.Group(),store=createStore(),kit=miniature(),seats=[],parts=[],furniture=[];
  const [x,z]=site(0),Y=origin.y+floor,revision='chem-dev-2';
  group.position.set(origin.x+x,Y,origin.z+z);
  group.rotation.y=yaw;
  group.name=name+' · Estimated public arrival';
  const estimate={revision,estimated:true,confidence:1,trainingEligible:false,verifiedArea:0,basis,next};
  Object.assign(group.userData,handmade,estimate,{room,parts});
  // Local +X faces outside. Map coordinates use right and inward distances.
  function piece(id,color,u,y,v,w,h,d,block=false,prop=false){
    kit.box(color,u,y,v,w,h,d);
    parts.push({...estimate,id:room+'/'+id,center:[u,y,v],size:[w,h,d]});
    if(!block)return;
    const [a,c]=site(u,v);
    store.add(box(origin.x+a,origin.z+c,w/2,d/2,yaw,Y+y-h/2,Y+y+h/2,'smooth',{noGrip:true}));
    if(prop)furniture.push([v,-u,d,w]);
  }
  const oak=0xaf7648,ink=0x323438,cream=0xfff3db;
  piece('terrazzo',0xcabfae,-D/2,-.08,0,D,.16,2*B);
  piece('ceiling',cream,-D/2,H+.08,0,D,.16,2*B,true);
  piece('rear',stone,-D-.1,H/2,0,.2,H,2*B,true);
  piece('lintel',stone,.1,(H+2.76)/2,0,.2,H-2.76,2.4,true);
  for(const s of [-1,1]){
    piece('return'+s,stone,.1,H/2,s*(B+1.2)/2,.2,H,B-1.2,true);
    piece('wall'+s,stone,-D/2,H/2,s*(B+.1),D,H,.2,true);
    piece('base'+s,trim,-D/2,.11,s*(B-.025),D,.22,.05);
    const u=-D*.61,v=s*(B-.51),len=Math.min(2.45,D*.32);
    piece('seat'+s,slot===20?0x80878b:oak,u,.43,v,len,.12,.64,true,true);
    piece('back'+s,trim,u,.71,v+s*.28,len,.55,.1,true);
    for(const i of [-1,1]){
      piece('leg'+s+'/'+i,ink,u+i*len*.38,.185,v,.09,.37,.5,true);
      seats.push({x:u+i*len*.24,y:0,z:v,yaw:s===1?Math.PI:0,width:len*.46,height:.49});
    }
    for(let j=0;j<3;j++){
      const a=-D*(j+.5)/3;
      if(slot===18)piece('stem'+s+'/'+j,ink,a,H-.32,s*B*.53,.035,.64,.035);
      piece('lamp'+s+'/'+j,0xfffbe8,a,H-(slot===18?.65:.055),s*B*.53,slot===18?.48:1.24,.1,.38);
    }
    if(slot===35||slot===19){
      const a=-D*.28;
      piece('pier'+s,trim,a,H/2,s*(B-.17),.42,H,.34,true,true);
      piece('capital'+s,cream,a,H-.31,s*(B-.23),.66,.23,.46);
    }
  }
  const count=slot===48?17:slot===18?11:slot===20?2:slot===38?6:4;
  const pitch=(2*B-.6)/count;
  for(let i=0;i<count;i++){
    const v=(i-(count-1)/2)*pitch;
    if(slot===48||slot===18){
      piece('fin'+i,i%3?oak:trim,-D+.12,H*.48,v,.24,H*.96,.09,true);
    }else{
      const board=slot===20||slot===36;
      piece('frame'+i,trim,-D+.045,1.55,v,.09,2.12,pitch-.05,true);
      piece('panel'+i,board?0x304743:slot===38?oak:stone,-D+.106,1.55,v,.04,1.91,pitch-.16);
      if(slot===36)for(let j=0;j<3;j++)piece('display'+i+'/'+j,cream,-D+.14,1.04+j*.5,v,.04,.35,pitch*.57);
    }
  }
  if([19,20,35].includes(slot)){
    const len=Math.min(B*1.2,4);
    piece('table',oak,-D+.96,.78,0,.81,.12,len,true,true);
    for(const s of [-1,1])piece('pedestal'+s,trim,-D+.96,.36,s*len*.35,.52,.72,.21,true);
  }
  const mesh=kit.mesh(group),{position:p,normal:n}=mesh.geometry.attributes,uv=[];
  for(let i=0;i<p.count;i++)uv.push((Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/2,
    (Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i))/2);
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.material.map=wallDetail();
  mesh.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= 0.79+0.42*texture2D(map,vMapUv).r;');
  };
  mesh.material.emissive.setHex(0xfff4dc);
  mesh.material.emissiveIntensity=.1;
  const id='G',plans=[{building:'campus-slot-'+slot,id,y:0,...estimate,
    frame:{origin:'streamed sill',unit:'m',x:'along frontage',z:'inward'},
    rooms:[{name:basis,x:-B,z:0,w:2*B,d:D,kind:'hall'}],doors:[[0,0,2.4,0]],links:[],furniture}];
  // This ID identifies the aperture only. The shell owns its panes and
  // contacts, including Stanley’s already parked pair. A primary map pin
  // alone supplies neither a moving panel nor an optical measurement.
  const chemistryDoor={id:room,authored:true};
  return {group,store,floor,seats,chemistryDoor,solids:createSolids([store]),
    mapAt:(u,v)=>({id,plans,x:v,z:-u,name,room:basis}),
    dispose(){group.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()}};
}
