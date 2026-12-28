// map-ref: millennium-hall-rink
// 11 N Michigan Ave, Chicago. Rink level beneath Grainger Plaza, 2026-12-28.
// https://www.millenniumhallchicago.com/ current public name and level
// https://www.millenniumhallchicago.com/private-events indoor dining
// https://www.opentable.com/r/millennium-hall-restaurant-chicago bar, dark ceiling
// https://www.chicago.gov/content/dam/city/depts/dca/MillenniumPark/map/mpmap.jpg
// https://cdn.choosechicago.com/uploads/2019/05/RP_MIL-PARK-SKATING-2.jpg-1800x1202.jpg
// Historic rink-facing fascia. Three front bays in OpenFreeMap 20261220
// 14/4204/6089, x623..631, y783..838. Retired Park Grill POI (625,810).
// Retain the original plaza owner and choose its middle bay by the POI.
// No as-built interior survey or current Street View. Modeled public entry,
// doors, host station, seating, dimensions and finishes are estimates.
// No skate room, side rooms, back of house or internal route to the roof.
import * as T from 'three';
import {G} from '../core.js';
import {box as solid} from '../climb/solids.js';

export function millenniumHall(x,z,base,grade,{parent,box,addBench},store,offset){
  // Local x south, local z west. Depth is positive east into the building.
  const id='millennium-hall-rink',name='Millennium Hall',yaw=-Math.PI/2;
  const half=3.55,depth=8.45,leaf=1.2,floor=grade+.07,head=base-1.65-floor;
  const door={x,z,y:floor,normal:yaw,length:2*leaf,primary:true};
  const plan={building:id,id:'1',floorLabel:'Rink level',y:0,estimated:true,partial:true,
    source:'https://www.millenniumhallchicago.com/',revision:1,mapOrigin:'generated-collision',
    rooms:[{id:'front',kind:'hall',x:-half,z:-depth,w:2*half,d:depth,name}],
    features:[{id:id+'-rink',kind:'exit',name:'McCormick Tribune Plaza',publicEntry:true,
      outdoors:true,x:0,z:0,to:[]}],doors:[[0,0,leaf*2,0]],windows:[],footprints:[],furniture:[]};
  const plans=[plan],obstacles=[],sides=[-1,1];
  const steel=0x283638,oak=0x99613d,cream=0xead9b1,green=0x214e49;
  const block=(a,d,y,w,t,h,c)=>box(x+d,floor+y,z+a,t,h,w,0,c,'windowFrame');
  function contact(a,d,y,w,t,h,kind='wall'){
    if(store)store.add(solid(offset.x+x+d,offset.z+z+a,t/2,w/2,0,
      offset.y+floor+y,offset.y+floor+y+h,kind,{noGrip:true}));
    if(y>=1.86||y+h<=.12)return;
    obstacles.push([a,y,-d,w,h,t]);
    const l=Math.max(-half,a-w/2),r=Math.min(half,a+w/2),
      u=Math.max(-depth,-d-t/2),v=Math.min(0,-d+t/2);
    if(l<r&&u<v)plan.footprints.push({kind:h>1.8?'partition':'furniture',points:[[l,u],[r,u],[r,v],[l,v]]});
  }
  function fixture(a,d,w,t,h,c){
    block(a,d,h/2,w,t,h,c);
    contact(a,d,0,w,t,h);
  }
  // Ground remains level below the first 8.45 m of the plaza. The roof
  // is the existing paving. Its underside stays above the door transom.
  block(0,depth/2,-.11,2*half,depth,.22,0x948779);
  block(0,-.85,-.067,3.8,1.7,.134,0xada595);
  block(0,depth/2,head+.1,2*half,depth,.2,steel);
  contact(0,depth/2,head,2*half,depth,base-floor-head,'roof');
  for(let j=1;j<8;j++){
    block(0,j,.002,7.08,.014,.004,0x75685e);
    block(0,j,head-.07,7.08,.11,.14,steel);
    block(j*.9-3.6,depth/2,.003,.013,depth,.006,0x75685e);
  }
  fixture(0,depth,2*half,.16,head,green);
  for(const k of sides){
    fixture(k*half,depth/2,.15,depth,head,0x9c6549);
    for(let j=0;j<18;j++)block(k*3.46,.38+j*.45,1.12,.05,.05,2.24,oak);
    // Original side panes remain in their frames. Include the two new
    // sidelights and jambs in the same continuous collision span.
    contact(k*(half+leaf)/2,0,0,half-leaf,.18,head);
    block(k*1.25,0,head/2,.1,.19,head,steel);
    block(k*1.7,0,.11,.8,.14,.22,green);
    const a=k*2.36;
    fixture(a,4.12,1.44,.78,.77,green);
    block(a,4.12,.8,1.55,.85,.06,oak);
    for(const d of [3.17,5.07]){
      fixture(a,d,1.78,.54,.52,oak);
      if(offset)addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(
        new T.Vector3(1.78/2.78,1,1)).setPosition(x+d,floor,z+a),offset);
    }
    for(const u of [-.37,.37]){
      block(a+u,4.12,.845,.28,.28,.03,cream);
      block(a+u,4.12,.9,.09,.09,.08,steel);
    }
    for(const d of [1.52,4.12,6.64]){
      block(a,d,head-.4,.03,.03,.8,steel);
      block(a,d,head-.82,.46,.46,.14,steel);
    }
  }
  fixture(0,6.97,2.68,.76,1.04,green);
  block(0,6.97,1.08,2.77,.84,.08,oak);
  for(let j=-8;j<=8;j++)block(j*.15,6.57,.52,.055,.045,.98,oak);
  for(const y of [1.41,1.98,2.55]){
    block(0,8.18,y,5.68,.34,.068,oak);
    for(let j=-12;j<=12;j++){
      const h=.22+.045*((j+12)%4);
      block(j*.207,8.18,y+.035+h/2,.103,.103,h,[green,0xc18943,steel][(j+12)%3]);
      block(j*.207,8.18,y+.08+h,.046,.046,.09,cream);
    }
  }
  block(0,0,2.815,2.4,.17,.11,steel);
  contact(0,0,2.76,2.4,.17,head-2.76);
  const root=new T.Group();
  root.name=name;root.position.set(x,floor,z);root.rotation.y=yaw;parent.add(root);
  // Interpretive fascia in the original name band, above the
  // canopy. Local +Z is outward, so the lettering reads from the rink.
  const lettering=document.createElement('canvas');
  lettering.width=1024;lettering.height=96;
  const ink=lettering.getContext('2d');
  ink.fillStyle='#214e49';ink.font='bold 74px Georgia, serif';
  ink.textAlign='center';ink.textBaseline='middle';
  ink.fillText('MILLENNIUM HALL',512,51,994);
  const texture=new T.CanvasTexture(lettering);
  texture.colorSpace=T.SRGBColorSpace;
  const label=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
  const sign=new T.Mesh(new T.PlaneGeometry(5.2,.49),label);
  sign.position.set(0,base-floor-1.08,.285);
  sign.geometry.addEventListener('dispose',()=>{texture.dispose();label.dispose()});
  root.add(sign);
  const cube=new T.BoxGeometry();
  const glass=new T.MeshPhongMaterial({color:0x9ebfc1,opacity:.24,transparent:true,depthWrite:false,shininess:78});
  const frame=new T.MeshStandardMaterial({color:steel,roughness:.36});
  const glow=new T.MeshBasicMaterial({color:0xffdf9c});
  function part(owner,a,d,y,w,t,h,mat){
    const mesh=new T.Mesh(cube,mat);
    mesh.scale.set(w,h,t);mesh.position.set(a,y,-d);
    mesh.userData.glass=mat===glass;mesh.userData.lightSource=mat===glow;
    owner.add(mesh);return mesh;
  }
  const fixed=obstacles.length,leaves=[];
  const transom=part(root,0,0,(head+2.87)/2,2.4,.035,head-2.87,glass);
  for(const k of sides){
    part(root,k*1.695,0,(head+.22)/2,.79,.035,head-.22,glass);
    const group=new T.Group();
    group.position.x=k*leaf;root.add(group);
    part(group,-k*.6,0,1.38,1.08,.03,2.58,glass);
    for(const a of [.03,1.17])part(group,-k*a,0,1.38,.06,.075,2.76,frame);
    for(const y of [.045,1.03,2.715])part(group,-k*.6,0,y,1.08,.075,.09,frame);
    for(const d of [1.52,4.12,6.64])part(root,k*2.36,d,head-.92,.37,.37,.07,glow);
    const light=new T.PointLight(0xffda99,29,8,2);
    light.position.set(k*1.72,head-1.05,-4.12);root.add(light);
    const hit=store?.add(solid(offset.x+x,offset.z+z+k*leaf,.6,.038,yaw,
      offset.y+floor,offset.y+floor+2.76,'wall',{noGrip:true,sweepRadius:2.6}));
    leaves.push({k,group,hit});
  }
  function near(){
    const p=G.player?.pos;
    return p&&offset&&Math.abs(p.x-offset.x-x)<3.7&&Math.abs(p.z-offset.z-z)<2.4&&
      Math.abs(p.y-offset.y-floor)<2.25?1:0;
  }
  let open=near(),last=performance.now();
  function pose(){
    obstacles.length=fixed;
    for(const {k,group,hit} of leaves){
      const angle=group.rotation.y=k*open*Math.PI/2;
      const c=Math.cos(angle),s=Math.sin(angle),a=k*(leaf-.6*c),v=k*.6*s;
      if(hit)Object.assign(hit,{x:offset.x+x-v,z:offset.z+z+a,c:Math.cos(yaw+angle),s:Math.sin(yaw+angle)});
      obstacles.push([a,0,v,leaf*c+.076*Math.abs(s),2.76,leaf*Math.abs(s)+.076*c]);
    }
  }
  function update(){
    const now=performance.now(),dt=Math.min(100,now-last);
    if(dt<3)return;
    last=now;
    const target=near();
    if(target===open)return;
    open+=Math.max(-dt*.004,Math.min(dt*.004,target-open));
    pose();
  }
  pose();transom.onBeforeRender=update;
  function release(){
    cube.removeEventListener('dispose',release);
    glass.dispose();frame.dispose();glow.dispose();
  }
  cube.addEventListener('dispose',release);
  function reviewObstacles(){
    if(leaves.some(p=>!p.hit))return obstacles;
    return obstacles.slice(0,fixed).concat(sides.map(k=>[k*leaf,0,.6,.076,2.76,leaf]));
  }
  return {name,door,entryId:id+'-rink',tickEntry:update,
    lowerAt(px,pz){
      const d=px-x,a=pz-z;
      if(d< -4||d>depth+.38||Math.abs(a)>half+.4)return;
      update();
      // Never use the roof as a low ceiling step, or drop an upper walker
      // into the restaurant. Keep a probe margin behind the physical walls.
      if(!offset||!G.player?.pos||G.player.pos.y-offset.y>=base-1.95)return;
      if(d>=-.31||d>=-1.7&&Math.abs(a)<=1.9)return floor;
    },
    mapAt(px,pz,y){
      const d=px-x,a=pz-z;
      if(d<=.025||d>depth||Math.abs(a)>half||y<-.55||y>2.88)return;
      update();
      return {name,id:'1',room:name,plans,x:a,z:-d,planAngle:-yaw,outline:true,obstacles,reviewObstacles};
    }};
}
