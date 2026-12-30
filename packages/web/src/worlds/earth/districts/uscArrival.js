// Public arrival areas only. Metric estimates registered at the active door.
// USC Trojan Event Services, Fact Sheet p42, BAEx-17 and BA-91.
// USC Libraries self-guided tour p4, ARG DML 121 study p2 (2017).
import * as T from 'three';
import {miniature} from './miniatures.js';
import {createStore,createSolids,box} from '../../../mechanics/climb/solids.js';
import {t} from '../../../i18n.js';
import {referenceRoom} from './dohenyReferenceRoom.js';
import {bovardDirectory,bovardFoot} from './uscBovardPlans.js';
import {uscDirectory} from './uscFloorDirectory.js';
import {dohenyDirectory} from './uscDohenyPlans.js';
import {compactOpening,dohenyLifts,openDohenyLobby} from './dohenyLifts.js';
import {G} from '../../../core.js';
import {handmade} from './handmade.js';

// Shared subtle matte finish, one repeat per metre. Decorative stained
// panels are opaque studies pending matched interior and exterior positions.
let matte;
function finish(){
  if(matte)return matte;
  const data=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const u=(i%64)*Math.PI/32,v=Math.floor(i/64)*Math.PI/32;
    const shade=247+4*Math.cos(17*u+4*Math.sin(v))*Math.sin(13*v+2*Math.cos(u));
    data.set([shade,shade,shade,255],i*4);
  }
  matte=new T.DataTexture(data,64,64);
  matte.wrapS=matte.wrapT=T.RepeatWrapping;
  matte.generateMipmaps=true;matte.minFilter=T.LinearMipmapLinearFilter;
  matte.magFilter=T.LinearFilter;matte.needsUpdate=true;
  return matte;
}

// BA-91 shows luminous recessed ceiling faces in the lobby. Positions
// and count are estimates. Use the same centres to light the lining.
function bovardLighting(group,lining,high,branches){
  const revision='usc-bovard-lobby-2',groupId='usc-bovard/1/lobby';
  const locations=[];
  for(const d of [7,9,11])for(const side of [-1,1])
    // Retain the original bay ID, but clear the lintel at 8.99–9.81 m.
    locations.push({id:groupId+'/'+d+(side<0?'-left':'-right'),x:d===9?-8.55:-d,z:2*side});
  if(branches)for(const side of [-1,1])for(const d of [7,11])
    locations.push({id:groupId+(side<0?'/north-':'/south-')+d,x:-d,z:6.75*side});
  function batch(face){
    const radius=face?.145:.195;
    const geometry=new T.CylinderGeometry(radius,radius,face?.012:.045,16);
    const material=new T.MeshLambertMaterial({color:face?0xffedcd:0x645347});
    if(face)material.emissive.setHex(0xffdda3);
    const mesh=new T.InstancedMesh(geometry,material,locations.length);
    const slot=face?'diffuser':'housing';
    mesh.name=groupId+'/'+slot;
    const h=high-(face?.288:.258);
    mesh.userData.components=locations.map(({x,z,id},i)=>{
      mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,h,z));
      return {id:id+'/'+slot,revision,instance:i,glass:face?null:false,lightSource:face,
        ...(face?{light:{kind:'downlight',position:[x,h,z],floorId:'1',
          color:'#ffdda3',control:'room',groupId}}:{})};
    });
    mesh.instanceMatrix.needsUpdate=true;
    group.add(mesh);
    return mesh;
  }
  const trim=batch(false),faces=batch(true);
  const centers=faces.userData.components.map(c=>new T.Vector3(...c.light.position));
  const power={value:1};
  lining.material.customProgramCacheKey=()=>revision+'-'+centers.length;
  lining.material.onBeforeCompile=shader=>{
    const pass='varying vec3 bovardP,bovardN;\n';
    shader.uniforms.bovardPower=power;
    shader.uniforms.bovardLamps={value:centers};
    shader.vertexShader=pass+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n bovardP=position; bovardN=normal;');
    shader.fragmentShader=pass+`
      uniform float bovardPower;
      uniform vec3 bovardLamps[${centers.length}];
      bool blockedBovard(vec3 from,vec3 delta,float depth){
        if(abs(delta.x)<.0001)return false;
        float s=(-depth-from.x)/delta.x;
        if(s<=0. || s>=1.)return false;
        vec3 pt=from+s*delta;
        float v=abs(pt.z);
        if(depth<7.)return pt.y>3.25 || v<.4 || v>2.95;
        if(v>5.98 && v<7.52)return pt.y>3.02;
        return pt.y>3.5 || v<.43 || v>3.62;
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float illum=0.;
      for(int k=0;k<${centers.length};k++){
        vec3 lamp=bovardLamps[k],ray=lamp-bovardP;
        if(ray.y<=0. || dot(ray,ray)>95.)continue;
        if(blockedBovard(bovardP,ray,6.2)||blockedBovard(bovardP,ray,9.4))continue;
        if(min(-lamp.x,-bovardP.x)<9.4 && (abs(lamp.z)>4.4||abs(bovardP.z)>4.4)
          && abs(ray.z)>1.55 && max(-lamp.x,-bovardP.x)<9.4)continue;
        float r2=max(.1,dot(ray,ray));
        illum+=max(dot(bovardN,ray),0.)*ray.y*6.5/(r2*(1.+r2));
      }
      outgoingLight+=diffuseColor.rgb*vec3(1.,.73,.42)*bovardPower*illum;
      #include <opaque_fragment>
    `);
  };
  const update=()=>{
    const night=T.MathUtils.clamp(G.env?.night??0,0,1);
    faces.material.emissiveIntensity=T.MathUtils.lerp(.48,1.42,night);
    power.value=T.MathUtils.lerp(.64,1,night);
  };
  update();
  return {update,dispose(){
    for(const mesh of [trim,faces]){
      mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();
    }
  }};
}

export function uscArrival(origin,floor,site,yaw,bovard,extended=false,reading=false,branches=false,stepped=false,house=null){
  let reference;
  const pendants=[];
  const group=new T.Group(),kit=miniature(),store=createStore(),obstacles=[],furniture=[];
  const [x,z]=site(0),y=origin.y+floor;
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  const building=bovard?'usc-bovard':'usc-doheny',revision=bovard?(branches?'usc-bovard-11':'usc-bovard-11-core'):reading?'usc-doheny-14':extended?'usc-doheny-14-hall':'usc-doheny-14-entry';
  group.name=building;
  Object.assign(group.userData,handmade,{revision,estimated:true,trainingEligible:false});
  const half=bovard?4.4:4,depth=bovard?(branches?12.7:12):extended?19:13,high=bovard?5.4:7;
  const stone='#e0c095',cream='#ffebcd',wood='#693320',bronze='#493128',brick='#ab5239',gold='#ce9e4b';
  // x across the entrance, d measured inward; same axes on both maps.
  function part(color,a,h,d,w,t,l,solid=false,target=kit){
    target.box(color,-d,h,a,l,t,w);
    if(!solid)return;
    const [X,Z]=site(-d,a);
    store.add(box(origin.x+X,origin.z+Z,l/2,w/2,yaw,y+h-t/2,y+h+t/2,'smooth',{noGrip:true}));
    // guideIndoor evaluates heights relative to the map floor. The
    // physical collider above stays in world coordinates.
    obstacles.push([a,h-t/2-grade(d),d,w,t,l]);
  }
  const landing=bovard?0:1.44;
  const lower=bovard?6.2:extended?3:2.2,upper=bovard?6.2:extended?6.2:5.4;
  const grade=d=>bovard?0:landing*Math.max(0,Math.min(1,(d-lower)/(upper-lower)));
  const span=2*half;
  part(bovard?'#994a35':stone,0,-.09,depth/2,span,.18,depth);
  part(cream,0,high+.09,depth/2,span,.18,depth,true);
  part(cream,0,high/2,depth-.09,span,high,.18,true);
  for(const side of [-1,1]){
    if(extended){
      // USC tour p4, 2800px sheet crop (410,1840). Main threshold
      // (299,535); transverse passage between y=373 and y=280.
      part(stone,side*(half-.09),high/2,5,.18,high,10,true);
      part(stone,side*(half-.09),high/2,(15.2+depth)/2,.18,high,depth-15.2,true);
    }else if(!bovard&&side===1){
      const {start,end}=compactOpening;
      part(stone,half-.09,high/2,start/2,.18,high,start,true);
      part(stone,half-.09,high/2,(depth+end)/2,.18,high,depth-end,true);
    }else{
      const length=branches?9.4:depth;
      part(bovard?brick:stone,side*(half-.09),high/2,length/2,.18,high,length,true);
    }
    part(stone,side*(half+1.2)/2,high/2,.09,half-1.2,high,.18,true);
    for(let d=1;d<depth;d+=2.5){
      if(!bovard&&!extended&&side===1&&d>=compactOpening.start&&d<=compactOpening.end)continue;
      if((extended&&d>9.7&&d<15.5)||(branches&&d>9.4))continue;
      part(stone,side*(half-.26),high/2,d,.25,high,.38,true);
      part(cream,side*(half-.29),high-.46,d,.38,.28,.55);
    }
  }
  part(stone,0,(high+2.76)/2,.09,2.4,high-2.76,.18,true);
  for(let d=1;d<depth;d+=2){
    part(wood,0,high-.12,d,span,.22,.16);
    if(bovard)continue;
    for(const s of [-1,1]){
      part(bronze,2*s,high-.32,d,.06,.48,.06);
      pendants.push(new T.Vector3(-d,high-.61,2*s));
      part(gold,2*s,high-.76,d,.6,.06,.6);
    }
  }
  const rooms=[],features=[],doors=[[0,0,2.4,0]];
  function zone(name,start,end,kind='hall'){
    rooms.push({name,kind,x:-half,z:start,w:span,d:end-start});
  }
  function mark(id,kind,name,x,z,planOnly=false){
    features.push({id:building+'-'+id,kind,name,x,z,estimated:true,to:[],planOnly});
  }
  // One operable public threshold. Its indoor icon points back out.
  // Only the tower model has the exterior stair assembly.
  const front=bovard?[t('usc.entry','Main entrance'),'Trousdale Parkway',
    stepped?t('floor.stairs','Stairs'):''].filter(Boolean).join(' · '):
      t('usc.entry','Main entrance')+' · Alumni Park · '+t('floor.stairs','Stairs');
  mark('front','exit',front,0,bovard?.6:0);
  if(bovard)Object.assign(features[0],{publicEntry:true,approach:stepped?'stairs':null,stepFree:stepped?false:null});
  else Object.assign(features[0],{publicEntry:true,approach:'stairs',stepFree:false,
    source:'https://libraries.usc.edu/sites/default/files/2021-09/Doheny%20Memorial%20Library%20self-guided%20tour%20brochure.pdf#page=4'});
  features[0].outdoors=true;
  if(bovard){
    zone(t('usc.vestibule','Vestibule'),0,lower);
    zone(t('usc.lobby','Lobby'),lower,depth);
    // Brick paving, two interlocking squares and central medallion.
    for(let i=0;i<2;i++)kit.box(i?stone:cream,-3.1,.012+i*.009,0,3.1,.018,3.1,0,i*Math.PI/4,0);
    for(let i=0;i<8;i++)kit.box(bronze,-3.1,.035,0,1.4,.018,.32,0,i*Math.PI/8,0);
    for(let d=.4;d<lower;d+=.24)for(const s of [-1,1])part('#c57856',s*3.25,.008,d,1.9,.012,.018);
    // Two clear passages with a central pier, same gaps in the plan.
    for(const a of [-3.75,0,3.75])part(brick,a,high/2,lower,a?1.3:.5,high,.4,true);
    part(stone,0,4.45,lower,span,1.9,.45,true);
    for(const s of [-1,1]){
      doors.push([s*1.675,lower,2.55,0]);
      for(const a of [.33,3.02])part(wood,s*a,1.68,lower,.14,3.36,.52,true);
      part(wood,s*1.675,3.35,lower,2.85,.2,.52);
      part(cream,s*4.17,2.3,7.8,.14,4.6,3.2);
      for(const d of [7.1,8.45]){
        part(wood,s*4.06,1.7,d,.1,1.45,1);
        part('#823433',s*3.99,1.7,d,.04,1.24,.82);
      }
      // The rear control wall is not a public entrance.
      part(wood,s*2.55,.54,depth-.21,2,1.08,.06);
    }
    // Fact Sheet p42: keep the cross lobby clear. The second central
    // pier separates the two through openings into the rear lobby.
    const rear=9.4;
    rooms[1].d=rear-lower;
    zone(t('usc.rearLobby','Main lobby'),rear,depth);
    part(brick,0,high/2,rear,.86,high,.82,true);
    for(const s of [-1,1]){
      part(brick,s*4.01,high/2,rear,.78,high,.82,true);
      doors.push([s*2.025,rear,3.19,0]);
    }
    part(stone,0,4.45,rear,span,1.9,.82,true);
    if(branches)for(const s of [-1,1]){
      // Fact sheet p42. Continue the cross lobby to the paired side
      // vestibules. Stop at their closed outer leaves and stair partitions.
      const south=s>0;
      function bay(label,a,b,near,far){
        const w=b-a,l=far-near,x=s*(a+b)/2,z=(near+far)/2;
        const room={x:south?a:-b,z:near,w,d:l,kind:'hall',name:label};
        rooms.push(room);
        part('#994a35',x,-.09,z,w,.18,l);
        part(cream,x,high+.09,z,w,.18,l,true);
        for(let d=near+.28;d<far;d+=.48)part('#c47855',x,.006,d,w,.012,.022);
        return room;
      }
      function partition(a,d,w,l){
        part(cream,s*a,high/2,d,w,high,l,true);
        part(wood,s*a,.16,d,w+.02,.32,l+.02);
      }
      bay(south?t('usc.southLobby','South lobby'):t('usc.northLobby','North lobby'),4.4,10.5,rear,depth);
      const vestibule=south?t('usc.southVest','South vestibule'):t('usc.northVest','North vestibule');
      const vestibuleRoom=bay(vestibule,5.8,7.7,4.5,rear);
      if(house)partition(4.9,depth-.09,1,.18);
      else partition(7.45,depth-.09,6.1,.18);
      partition(10.41,11.05,.18,3.3);
      partition(5.1,9.49,1.4,.18);
      partition(9.1,9.49,2.8,.18);
      partition(5.89,6.95,.18,4.9);
      // Keep the vestibule open to the foot of the lower flight.
      // Close at the riser until section heights and landings are known.
      const {across,depth:axis,width}=bovardFoot;
      const near=axis-width/2,far=axis+width/2,end=across+.18;
      partition(7.61,(4.5+near)/2,.18,near-4.5);
      partition(7.61,(far+rear)/2,.18,rear-far);
      // The little recess is part of the vestibule. Its centre is
      // inside avatar clearance of the terminal wall, so never expose
      // a second named destination beside the plan-only stair pin.
      const recess=bay('',7.7,end,near,far);
      recess.locationLabel=vestibule;
      recess.closedBoundary={id:building+(south?'-south-stair':'-north-stair'),
        x:s*across,z:axis,passable:false,planOnly:true};
      for(const d of [near-.09,far+.09])partition((7.7+end)/2,d,end-7.7,.18);
      if(house)delete recess.closedBoundary;
      else partition(across+.09,axis,.18,width);
      doors.push([s*7.7,axis,0,width]);
      partition(6.75,4.59,1.9,.18);
      for(const leaf of [-1,1])part(wood,s*(6.75+leaf*.375),1.33,4.73,.735,2.66,.1,true);
      part(wood,s*6.75,4.21,rear,1.9,2.38,.28,true);
      doors.push([s*4.4,11.165,0,2.71],[s*6.75,rear,1.54,0]);
      // Keep the fixed leaves out of the entrance and exit directories.
      // Preserve the boundary ID for review without emitting a passage.
      vestibuleRoom.closedBoundary={id:building+(south?'-south-outer':'-north-outer'),
        x:s*6.75,z:4.78,passable:false,planOnly:true,name:t('usc.closedDoor','Closed side door')};
    }
    // The stage and the control booths are not walkable from this segment.

  }else{
    // The main door already has one public marker. Preserve its
    // location label without a duplicate room target under the exit.
    zone('',0,lower);
    rooms[0].locationLabel=t('usc.entry','Main entrance');
    zone('',lower,upper,'stairs');
    zone(t('usc.pavilion','Entrance Pavilion'),upper,depth);
    // p4: the pavilion stair is continuous across both zone seams.
    // Match the rendered wall returns and projecting pilasters at each
    // landing instead of drawing solid lines across the public walk.
    for(const d of [lower,upper]){
      const atPier=Math.abs(d-1-2.5*Math.round((d-1)/2.5))<=.19;
      doors.push([0,d,span-2*(atPier?.385:.18),0]);
    }
    for(let i=1;i<=9;i++){
      const run=(upper-lower)/9,h=landing*i/9;
      part(cream,0,h/2,lower+(i-.5)*run,span,h,run+.002);
      part('#ab8e67',0,h-.035,lower+(i-1)*run,span,.07,.04);
    }
    part(stone,0,landing/2,(upper+depth)/2,span,landing,depth-upper);
    // End the cut course at the rear wall's inside face. Retain
    // the same grout and alternating finish on shortened fallback plans.
    const rearFace=depth-.18;
    for(let start=upper;start<rearFace-.02;start+=1){
      const run=Math.min(1,rearFace-start);
      for(let i=-3;i<=3;i++)
        part((i+Math.round(start+.5))%2?cream:'#ceb48b',i,landing+.008,
          start+run/2,.98,.016,run-.02);
    }
    for(const side of [-1,1]){
      for(let i=-2;i<=2;i++){
        part(bronze,side*3.78,4.4,8.5+i*.52,.08,2.8,.5);
        for(let j=0;j<5;j++)part(['#577484','#d5a453','#714038'][(i+j+3)%3],side*3.72,3.34+j*.53,8.5+i*.52,.04,.46,.43);
      }
    }
    const desk=extended?18.1:11.42;
    part(wood,0,landing+.53,desk,5.4,1.06,1,true);
    part(gold,0,landing+1.08,desk,5.5,.07,1.08,true);
    for(let i=-5;i<=5;i++)part('#985432',i*.47,landing+.5,desk-.52,.38,.82,.06);
    furniture.push([0,desk,5.5,1.08]);
    // OSM 442277394 is outside on the park approach. This is the
    // separate indoor flight on the F1 plan, never a link to G.
    mark('pavilion','stairs',t('usc.pavilion','Entrance Pavilion')+' · F1',0,(lower+upper)/2);
    mark('circulation','service',t('usc.circulation','Circulation'),0,desk-1.42);
    if(extended){
      const rise=high-landing,mid=landing+rise/2;
      function aisle(name,x,z,w,d){
        rooms.push({name,kind:'hall',x,z,w,d});
        part(stone,x+w/2,landing-.09,z+d/2,w,.18,d);
        part(cream,x+w/2,high+.09,z+d/2,w,.18,d,true);
        for(let a=x+.5;a<x+w-.4;a++)for(let b=z+.5;b<z+d-.4;b++)
          part((Math.round(a+b)%2)?cream:'#ceb48b',a,landing+.008,b,.98,.016,.98);
      }
      function wall(a,d,w,l){
        part(stone,a,mid,d,w,rise,l,true);
        part(wood,a,landing+.14,d,w+.025,.28,l+.025);
      }
      aisle(t('usc.westPassage','Treasure Room approach'),-20.4,10,16.4,5.2);
      aisle(t('usc.eastPassage','Hall of Honor approach'),4,10,10.8,5.2);
      aisle(t('usc.honor','Hall of Honor · Top Drawer Society'),5,15.2,9.8,6.6);
      // Both crossings run between the same 18 cm wall returns. The
      // reference doorway is farther down the western passage.
      doors.push([-4,12.6,0,4.84],[4,12.6,0,4.84],[9.9,15.2,9.44,0]);
      wall(-12.2,10.09,16.4,.18);
      if(reading){
        wall(-9.7,15.11,11.4,.18);
        reference=referenceRoom({group,part,rooms,doors,features,furniture,landing,wall,aisle,finish});
      }else wall(-12.2,15.11,16.4,.18);
      wall(-20.31,12.6,.18,5.2);
      openDohenyLobby(wall);wall(4.5,15.11,1,.18);
      wall(14.71,15.9,.18,11.8);wall(5.09,18.5,.18,6.6);
      wall(9.9,21.71,9.8,.18);
      // Fixed leaves indicate a documented destination outside the draft.
      // Do not register an exit or guide through an unbuilt space.
      function closed(a,d){
        for(const s of [-1,1]){
          part(wood,a,landing+1.31,d+s*.44,.08,2.62,.86,true);
          part(gold,a+.055,landing+1.1,d+s*.13,.06,.37,.06);
        }
      }
      closed(-20.17,12.8);
      // The published room remains in the plan-only directory. A
      // second entrance glyph here would imply a working connection.
      const approach=rooms.find(r=>r.x===-20.4&&r.z===10);
      if(approach)approach.closedBoundary={id:'usc-doheny-treasure',x:-20.13,z:12.8,
        name:t('usc.treasure','Treasure Room'),planOnly:true,passable:false};

    }
  }
  const id='1',live={building,revision,id,y:0,rooms,features,doors,furniture,links:[],
    estimated:true,trainingEligible:false,source:bovard?
      'https://trojanevents.usc.edu/wp-content/uploads/2022/09/Fact-Sheet-PDF.pdf#page=42':
      'https://libraries.usc.edu/sites/default/files/2021-09/Doheny%20Memorial%20Library%20self-guided%20tour%20brochure.pdf#page=4'};
  const plans=bovard?bovardDirectory(live,house?null:obstacles):uscDirectory(live,dohenyDirectory(live));
  const audience=house?.({part,plans,base:y});
  // USC Libraries tour p4, Hall of Honor side. See map-ref: usc-doheny-lifts.
  const attachLifts=bovard?null:dohenyLifts({group,plans,part,store,site,origin,yaw,
    base:y,landing,extended,obstacles});
  if(!bovard){
    // The p4 main entrance is the first aperture. Bind the F1 action
    // after the lift lobby appends its internal seams and cabin doors.
    const main=plans.find(f=>f.id==='1');
    const entry=main.features.find(f=>f.id==='usc-doheny-front');
    if(entry&&main.doors[0]===doors[0]){
      entry.entryId=entry.id;
      main.doorIds=main.doors.map((_,i)=>i===0?entry.id:(main.doorIds?.[i]??null));
    }
  }
  const mesh=kit.mesh(group);
  const {position,normal}=mesh.geometry.attributes,uv=[];
  for(let i=0;i<position.count;i++){
    const top=Math.abs(normal.getY(i))>.5,end=Math.abs(normal.getX(i))>.5;
    uv.push(end?position.getZ(i):position.getX(i),top?position.getZ(i):position.getY(i));
  }
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.material.map=finish();
  mesh.userData.glazing={id:building+'/arrival/lining',revision,glass:false,lightSource:false};
  group.userData.doorType='unknown';
  // USC Libraries, Doheny Memorial Library History, rotunda above
  // the stairs. Existing pendant spacing and photometry are estimates.
  // Illuminate the pavilion lining only. No global lights in adjacent rooms.
  let lamps;
  if(pendants.length){
    const id='usc-doheny/1/pavilion';
    lamps=new T.InstancedMesh(new T.BoxGeometry(.56,.24,.56),
      new T.MeshLambertMaterial({color:0xffdfa0,emissive:0xffd49a,emissiveIntensity:.82}),pendants.length);
    lamps.name=id+'/pendants';
    lamps.userData.components=pendants.map((v,i)=>{
      lamps.setMatrixAt(i,new T.Matrix4().makeTranslation(v.x,v.y,v.z));
      return {id:id+'/'+(-v.x)+(v.z<0?'-left':'-right'),instance:i,revision,estimated:true,
        glass:null,lightSource:true,light:{kind:'downlight',position:v.toArray(),
          floorId:'1',color:'#ffd49a',control:'room',groupId:id}};
    });
    lamps.instanceMatrix.needsUpdate=true;
    group.add(lamps);
    mesh.material.customProgramCacheKey=()=>'usc-dml-pendants-1-'+pendants.length;
    mesh.material.onBeforeCompile=shader=>{
      const pass='varying vec3 dmlP,dmlN;\n';
      shader.uniforms.dmlLights={value:pendants};
      shader.vertexShader=pass+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n dmlP=position; dmlN=normal;');
      shader.fragmentShader=pass+`
        uniform vec3 dmlLights[${pendants.length}];
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(abs(dmlP.z)<=4. && dmlP.x<=0. && dmlP.y<6.39){
          float warm=0.;
          for(int i=0;i<${pendants.length};i++){
            vec3 ray=dmlLights[i]-dmlP;
            float r2=dot(ray,ray);
            float fade=1.-smoothstep(25.,64.,r2);
            warm+=fade*max(dot(dmlN,ray),0.)*ray.y*2.6/((1.+r2)*(1.+r2));
          }
          outgoingLight+=diffuseColor.rgb*vec3(1.,.75,.46)*warm;
        }
        #include <opaque_fragment>
      `);
    };
  }
  const lobby=bovard?bovardLighting(group,mesh,high,branches):null;
  // The USC access sheet identifies a separate automatic door facing
  // Childs Way. It does not give an indoor landing or a traversable link.
  const orientation=audience?'Trousdale Parkway · Estimated public seating and stairs':bovard?(stepped
    ?t('usc.bovardEntry','Trousdale Parkway at top. The game entrance has stairs. Only the F1 lobby area is playable.')
    :t('usc.bovardCore','Trousdale Parkway at top. Only the F1 lobby area is playable. Step-free access is unverified.'))
    :t('usc.dohenyAccess',
    'Alumni Park at top. Steps on the approach and inside the pavilion. The automatic door facing Childs Way is outside the playable area.');
  // A directory patch may abut a live hallway. The guide paints all
  // room rectangles first, so exclude the reference-only F1 regions.
  if(!bovard)for(const r of plans.find(p=>p.id==='1').rooms)if(r.planOnly){
    obstacles.push([r.x+r.w/2,0,r.z+r.d/2,r.w,2,r.d]);
    // The mini displays the first segment only. Keep the warning on
    // that segment for closed rooms and for reduced-footprint fallbacks.
    const parts=r.name.split(' · ');
    const status=parts.pop();
    parts[0]+=' ('+status+')';
    r.name=parts.join(' · ');
  }
  const name=bovard?'Bovard Auditorium':'Doheny Memorial Library';
  const at=(u,v)=>rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d);
  const arrival={group,store,floor,update:lobby?.update??reference?.update,solids:createSolids([store]),floorAt:(u,v,feet=y)=>floor+(audience?audience.at(v,-u,feet):grade(-u)),
    // Keep the main terrain clip at the pavilion. The connected wing
    // has its own footprint outside that rectangle, excluding the court.
    extendsRoom:reading?(u,v)=>-u>=20.2&&-u<=64&&v>=-25.6&&v<=-11:undefined,
    contains:audience?(u,v)=>audience.within(v,-u):extended||branches?(u,v)=>!!at(u,v):undefined,
    mapAt(u,v,feet=y){
      if(audience){
        const f=audience.deck(feet),r=f.rooms.findLast(a=>v>=a.x&&v<=a.x+a.w&&-u>=a.z&&-u<=a.z+a.d)
        return {plans,id:f.id,x:v,z:-u,name,orientation,room:r?.name||f.floorLabel,planAngle:Math.PI/2-yaw,outline:true,obstacles,circulation:audience.circulation,
          stairGuide:(site,goal,end,points)=>audience.stairGuide(site,goal,end,points,feet)}
      }
      const room=at(u,v);
      if(room)return {plans,id,x:v,z:-u,name,orientation,room:room.name||room.locationLabel||t('floor.stairs','Stairs'),planAngle:Math.PI/2-yaw,outline:true,obstacles};
    },
    dispose(){lamps?.dispose();lamps?.geometry.dispose();lamps?.material.dispose();reference?.dispose();lobby?.dispose();group.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()}
  };
  return attachLifts?attachLifts(arrival,orientation):arrival;
}
