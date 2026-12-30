import {mallDoors,mallFront} from './nmnhSouth.js';
import {handmade} from './handmade.js';
// Entrance bays for the reconstructed galleries. Keep doors visible even
// where the streamed neighborhood has only a coarse or missing footprint.
import * as T from 'three';
import {miniature} from './miniatures.js';
import {box,round,createStore} from '../../../mechanics/climb/solids.js';
export function museumApproach(venue,origin,ground){
  const paris=venue.gallery.gallery==='denon',group=new T.Group(),store=createStore();
  const [x,z]=venue.site(0),datum=ground(x,z,true),normal=venue.outward;
  const court=venue.gallery.mallCourt;
  const toe=court&&venue.site(court.stairEnd);
  const low=toe?ground(...toe,true):datum;
  // OSM 910631351 fixes the run only. Estimated 16 risers on level ground.
  // Preserve a higher existing sill when the terrain already contains the rise.
  const y=court?Math.max(datum,low+2.48):datum;
  let courtSurface,gradeCurrent;
  group.position.set(origin.x+x,origin.y+y,origin.z+z);
  group.rotation.y=normal;
  group.name=venue.name;Object.assign(group.userData,handmade,{entrance:venue.id});
  const kit=miniature(),{box:slab,rod,bead}=kit;
  const warm=paris?0xe5d7bb:0xe0ddd6,white=paris?0xffefcc:0xf8f6e8;
  const shade=paris?0xbcae96:0xb6b4ae,glass=0x42576a,roof=paris?0x485565:0x729086;
  function block(u,v,w,d,h){
    const [a,b]=venue.site(v,-u);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,normal,origin.y+y-1,origin.y+y+h,'wall'));
  }
  // Register the same column centres as the visible portico. The square
  // plinth and capital must not make the entire round shaft a square wall.
  function column(u,v,r,base,foot,head,top){
    const [a,b]=venue.site(v,-u),px=origin.x+a,pz=origin.z+b,floor=origin.y+y;
    store.add(box(px,pz,base/2,base/2,normal,floor,floor+foot));
    store.add(round(px,pz,r,floor+foot,floor+head));
    store.add(box(px,pz,base/2,base/2,normal,floor+head,floor+top));
  }
  const width=paris?36:54,mid=paris?-6:11,depth=paris?29:22,top=paris?14.2:13.2;
  const south=court&&mallFront(group,slab,warm,white,shade);
  for(const k of [-1,1]){
    const edge=mid+k*width*.5,w=Math.abs(edge)-1.2,at=(edge+k*1.2)/2;
    if(!south)slab(warm,at,top/2-.5,-.12,w,top+1,.66);
    slab(shade,at,.13,.25,w,.28,.32);
    block(at,-.12,w,.66,top);
    slab(warm,edge,top/2-1,-depth/2,.6,top+2,depth);
    block(edge,-depth/2,.6,depth,top);
    if(!south)for(let i=1;i<=7;i++)slab(shade,at,.51*i,.213,w,.024,.024);
  }
  slab(warm,mid,top/2-.5,-depth,width,top+1,.6);
  block(mid,-depth,width,.6,top);
  slab(white,mid,top,-depth/2,width+.88,.44,depth+.9);
  slab(warm,0,(top+2.76)/2,-.12,2.41,top-2.76,.66);
  for(const h of [4.36,top-1.4,top-.7,top-.21])slab(white,mid,h,.38,width+.66,.21,.54);
  for(const k of [-1,1]){
    if(!south)for(let j=0;j<5;j++){
      const a=k*(2.05+j*3.46);
      if(Math.abs(a-mid)>width/2-.84||Math.abs(a)<2.5)continue;
      for(const h of [2.16,7.14,10.47]){
        slab(shade,a,h,.305,1.87,2.74,.21);
        slab(glass,a,h,.431,1.58,2.43,.08);
        slab(white,a,h,.51,.082,2.43,.08);
        for(const v of [-.56,.45])slab(white,a,h+v,.51,1.58,.05,.08);
        slab(white,a,h+1.48,.48,2.2,.21,.65);
      }
    }
    slab(white,1.48*k,1.48,.24,.51,3,.82);
  }
  if(paris){
    // Voussoirs, a recessed fanlight and the slate roof over the court.
    for(let n=0;n<23;n++){
      const a=Math.PI*(n+.5)/23;
      slab(n===11?white:warm,1.5*Math.cos(a),2.88+1.5*Math.sin(a),.64,
        n===11?.82:.49,.203,.27,0,0,a);
      rod(shade,[0,2.88,.36],[1.24*Math.cos(a),2.88+1.24*Math.sin(a),.36],.03);
    }
    for(const k of [-1,1])for(const a of [2.35,3.33]){
      column(a*k,1.06,.37,.96,.52,5.18,5.63);
      rod(white,[a*k,.32,1.06],[a*k,5.55,1.06],.37);
      for(const y of [.19,.42,5.28,5.53])slab(warm,k*a,y,1.06,.96,.2,.96);
      for(let i=-2;i<=2;i++)bead(white,k*a+i*.14,5.41,1.48,.094,.14,.095);
    }
    slab(white,0,5.75,.85,8.35,.32,2.04);
    slab(roof,mid,top+1,-3.38,width,1.32,7.59,-.36);
    for(let i=-4;i<=4;i++){
      const a=mid+i*3.7;
      slab(warm,a,top+1,-1.46,1.5,1.93,1.86);
      slab(glass,a,top+1,-.51,1.12,1.42,.12);
      slab(roof,a,top+2.03,-1.43,1.77,.27,2.29);
    }
  }else{
    // Six fluted columns with leaf capitals, pediment and copper drum.
    // Same threshold as the atlas wall and the plan exit. Keep the existing
    // six bays. Estimate a setback so the feet stay on the upper landing.
    const {landingEnd,stairEnd,base,axes}=court;
    const halfFlight=Math.max(...axes)+base/2,run=stairEnd-landingEnd;
    const rise=y-low,count=Math.max(16,Math.ceil(rise/.17)),going=run/count;
    const nx=Math.sin(normal),nz=Math.cos(normal);
    const depthBelow=Math.max(rise,y-datum)+.45;
    slab(warm,0,-depthBelow/2,landingEnd/2,2*halfFlight,depthBelow,landingEnd);
    // Midpoint sampling keeps the rendered treads within half a riser of
    // the continuous walk plane. No individual step boxes to snag a foot.
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,h=depthBelow-rise*t;
      slab(white,0,h/2-depthBelow,landingEnd+run*t,2*halfFlight,h,going);
    }
    for(const side of [-1,1]){
      const edge=side*(halfFlight+.16);
      slab(warm,edge,.14-depthBelow/2,landingEnd/2,.32,depthBelow+.28,landingEnd);
      const [a,b]=venue.site(landingEnd/2,-edge);
      store.add(box(origin.x+a,origin.z+b,.16,landingEnd/2,normal,
        origin.y+y-depthBelow,origin.y+y+.28,'wall'));
    }
    gradeCurrent=()=>Math.abs(ground(x,z,true)-datum)<.22&&Math.abs(ground(...toe,true)-low)<.22;
    courtSurface=(px,pz)=>{
      const dx=px-group.position.x,dz=pz-group.position.z;
      const out=dx*nx+dz*nz;
      if(out<0||out>stairEnd||Math.abs(dx*nz-dz*nx)>halfFlight)return;
      if(out<=landingEnd)return y;
      const t=(out-landingEnd)/run;
      const level=y-rise*t;
      // Ease the final tread into the local path crossfall.
      if(out<=stairEnd-going)return level;
      return level+(ground(px-origin.x,pz-origin.z,true)-low)*(1-(stairEnd-out)/going);
    };
    const row=landingEnd-base/2-.10;
    for(const x of axes){
      column(x,row,.741,base,.49,9.82,10.76);
      rod(warm,[x,.34,row],[x,10.64,row],.71);
      for(let j=0;j<=12;j++){
        const u=Math.cos(Math.PI*j/12),v=Math.sin(Math.PI*j/12);
        rod(white,[x+u*.69,.57,row+v*.69],[x+u*.69,9.89,row+v*.69],.051);
        bead(white,x+u*.78,10.21,row+v*.78,.123,.38,.134);
      }
      for(const y of [.14,.37,9.94,10.64])slab(white,x,y,row,base,.24,base);
    }
    slab(warm,0,11.46,2.29,26.58,1.43,4.53);
    for(const h of [10.8,12.14])slab(white,0,h,2.29,27.16,.22,5.06);
    // NMNH south front. Photo proportions fitted to the existing portico,
    // not surveyed heights. https://www.oberlin.edu/sites/default/files/content/news/image/smithsonian_natural_history_0.jpg
    // Keep the lunette open above the room's roof. Three glazed lights.
    const spring=13.72,arch=6.25,peak=22.35;
    slab(white,0,12.94,3.46,27,1.56,2.04);
    const half=13.35,shoulder=peak-5.84;
    for(const sign of [-1,1]){
      const r=arch+.42;
      slab(warm,sign*(half+r)/2,(spring+shoulder)/2,3.46,half-r,shoulder-spring,2);
      slab(white,sign*half/2,(peak+shoulder)/2,3.5,14.86,.44,2.7,0,0,-sign*Math.atan2(5.84,half));
      slab(warm,sign*2.18,spring+2.97,3.65,.64,5.95,1.52);
    }
    // Gable spandrel with curved lower boundary, facing the Mall.
    kit.surface(64,1,(u,v)=>{
      const x=(1-2*u)*half,base=Math.max(shoulder,spring+Math.sqrt(Math.max(0,(arch+.42)**2-x*x)));
      return [x,base+(peak-5.84*Math.abs(x)/half-base)*v,4.46,warm];
    },false);
    for(let n=0;n<36;n++){
      const a=(n+.5)*Math.PI/36,x=Math.cos(a),y=Math.sin(a);
      slab(n%3?white:warm,x*(arch+.26),spring+y*(arch+.26),3.69,.59,.57,1.91,0,0,a);
    }
    // Fill the side spandrels below the cornice up to the arch.
    for(const side of [-1,1])kit.surface(20,1,(u,v)=>{
      const y=u*(shoulder-spring),x=Math.sqrt((arch+.42)**2-y*y);
      return [side*(x+(arch+.42-x)*(side>0?v:1-v)),spring+y,4.46,warm];
    },false);
    for(let i=-7;i<=7;i++){
      const h=Math.sqrt(arch**2-(i*.79)**2);
      slab(shade,i*.79,spring+h/2,3.19,.064,h,.12);
    }
    // Broad recessed drum and shallow segmented copper cap.
    const profile=[[0,12.8],[11.7,12.8],[11.7,21.1],[12.02,21.1],[12.02,21.66],
      [11.68,21.66],[11.68,22.18],[12.04,22.18],[12.04,22.53],[11.43,22.53],
      [10.78,23.72],[9.54,25.24],[7.82,26.69],[5.8,27.88],[3.44,28.66],[1.68,28.93],[1.68,29.38],[0,29.38]];
    kit.surface(64,profile.length-1,(u,v)=>{
      const [r,h]=profile[Math.round(v*(profile.length-1))],a=u*2*Math.PI;
      return [r*Math.cos(a),h,r*Math.sin(a)-12,h<21?warm:h<22.53?white:h>29?shade:0x98876b];
    });
    for(let n=0;n<32;n++){
      const a=n*Math.PI/16;
      const point=([r,h])=>[r*Math.cos(a),h,r*Math.sin(a)-12];
      for(let k=9;k<15;k++)rod(0x786e5b,point(profile[k]),point(profile[k+1]),.039);
    }
  }
  const wall=kit.mesh(group);
  if(!paris){
    const pane=new T.Mesh(new T.CircleGeometry(6.25,48,0,Math.PI),
      new T.MeshPhongMaterial({color:0x516671,side:T.DoubleSide,transparent:true,opacity:.76,depthWrite:false,shininess:18}));
    pane.position.set(0,13.72,3.13);
    pane.userData.components=[{id:'deep-time/south/lunette',glass:true,lightSource:false,estimated:true}];
    group.add(pane);
    wall.geometry.addEventListener('dispose',()=>{pane.geometry.dispose();pane.material.dispose()});
  }
  if(south)return {store,group,y,courtY:y,courtSurface,gradeCurrent,...mallDoors(venue,group,store,wall,south)};
  const shut=miniature();
  // Denon court only.
  const oak=0x563624,brass=0xc1a15e;
  shut.box(oak,0,2.824,.29,2.6,.128,1.02);
  for(const k of [-1,1]){
    shut.box(oak,k*1.25,1.38,.29,.10,2.76,1.02);
    for(const edge of [.065,1.135])shut.box(oak,k*edge,1.37,0,.13,2.74,.086);
    shut.box(oak,k*.6,.685,0,.94,1.37,.092);
    shut.box(oak,k*.6,2.662,0,.94,.156,.092);
    // Opaque distance proxy only. The live upper light moves with the
    // leaf and must have no second panel behind it.
    shut.box(glass,k*.6,1.977,0,.94,1.214,.012);
    shut.box(brass,k*.6,1.37,0,.96,.027,.101);
    shut.box(brass,k*.16,1.13,0,.05,.34,.14);
  }
  const leaf=shut.mesh(group);
  Object.assign(leaf.userData,{id:venue.gallery.gallery+'/entry/distant',glass:false,lightSource:false,trainingEligible:false});
  const gate=store.add(box(origin.x+x,origin.z+z,1.2,.06,normal,origin.y+y-.5,origin.y+y+2.76,'smooth',{noGrip:true}));
  const pass=()=>false,opaque=wall.material;
  function passable(value){gate.footprint=value?pass:null}
  function showRoom(value,windows){
    leaf.visible=!value;
    passable(false);
    if(wall.material!==opaque){wall.material.dispose();wall.material=opaque}
    if(value&&windows){
      wall.material=opaque.clone();
      windows.apply(wall.material);
    }
  }
  return {store,group,y,courtY:court?y:undefined,courtSurface,gradeCurrent,showRoom,passable,dispose(){
    showRoom(false);
    group.removeFromParent();
    for(const mesh of [leaf,wall]){mesh.geometry.dispose();mesh.material.dispose()}
  }};
}
