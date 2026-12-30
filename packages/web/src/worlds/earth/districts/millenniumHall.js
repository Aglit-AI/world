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
import {G} from '../../../core.js';
import {box as solid} from '../../../mechanics/climb/solids.js';

// Same centre portal only. No measured record for a patio exit.
// SCALA+MANA IMG-2443, guest-side BEL12632-2, OpenTable 70000361.
// Keep safe panel states across block remounts without retaining actors.
const hallPoses=new WeakMap();
export function millenniumHall(x,z,base,grade,{parent,box,addBench},store,offset,bay=7.8){
  // Local x south, local z west. Depth is positive east into the building.
  const id='millennium-hall-rink',name='Millennium Hall',yaw=-Math.PI/2;
  const half=1.5*bay-.35,depth=8.45,leaf=1.2,floor=grade+.07,head=base-1.65-floor;
  const door={x,z,y:floor,normal:yaw,length:2*leaf,primary:true};
  const plan={building:id,id:'1',floorLabel:'Rink level',y:0,estimated:true,partial:true,
    source:'https://www.millenniumhallchicago.com/',revision:3,mapOrigin:'generated-collision',
    rooms:[{id:'front',kind:'hall',x:-half,z:-depth,w:2*half,d:depth,name}],
    features:[{id:id+'-rink',kind:'exit',name:'McCormick Tribune Plaza',publicEntry:true,
      outdoors:true,x:0,z:0,to:[]}],doors:[[0,0,leaf*2,0]],windows:[],footprints:[],furniture:[]};
  const plans=[plan],obstacles=[],sides=[-1,1];
  plan.glazingLines=[];
  for(const k of sides){
    plan.glazingLines.push([k*1.3,0,k*(bay/2-.35),0],[k*(bay/2+.35),0,k*half,0]);
  }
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
  // SCALA+MANA, Millennium Hall. One open dining floor beneath the
  // existing roof, wood entry soffit and glazed rink frontage.
  // https://scalamana.com/millennium-hall
  // https://www.millenniumhallevents.com/millennium-hall-restaurant
  // Ground remains level below the first 8.45 m of the plaza. The roof
  // is the existing paving. Its underside stays above the door transom.
  block(0,depth/2,-.11,2*half,depth,.22,0x948779);
  block(0,-.85,-.067,3.8,1.7,.134,0xada595);
  block(0,depth/2,head+.1,2*half,depth,.2,steel);
  contact(0,depth/2,head,2*half,depth,base-floor-head,'roof');
  for(let j=1;j<8;j++){
    block(0,j,.002,2*half-.16,.014,.004,0x75685e);
    block(0,j,head-.07,2*half-.16,.11,.14,steel);
  }
  for(let j=-12;j<=12;j++){
    block(j*.9,depth/2,.003,.013,depth,.006,0x75685e);
    block(j*.18,1.08,head-.18,.116,1.94,.08,oak);
  }
  fixture(0,depth,2*half,.16,head,green);
  for(const k of sides){
    fixture(k*half,depth/2,.15,depth,head,0x9c6549);
    if(k<0){
      const seat=k*(half-.62),seatD=4.12;
      // Channel-backed dining banquette. Location and dimensions estimated.
      contact(seat,seatD,0,.58,1.74,.52);
      for(const j of sides)block(seat,seatD+j*.67,.207,.47,.11,.414,steel);
      for(let i=-2;i<=2;i++)block(seat+i*.112,seatD,.45,.108,1.74,.072,oak);
      block(seat,seatD,.503,.58,1.74,.034,0x545554);
      for(let j=-5;j<=5;j++)block(seat+k*.245,seatD+j*.158,.75,.09,.149,.46,0x444643);
      // Shallow plaster arcades above the north banquette, BEL12632-2.
      for(let i=0;i<4;i++){
        const d=1.24+i*1.96;
        contact(-half+.111,d,0,.072,1.85,3.02);
        block(-half+.10,d,1.51,.05,1.85,3.02,0xd5cbb9);
        block(-half+.136,d,1.49,.022,1.43,1.12,0x8f887e);
        for(let j=-8;j<=8;j++){
          const u=j*.084,h=Math.sqrt(.715**2-u*u);
          block(-half+.136,d+u,2.05+h/2,.022,.084,h,0x8f887e);
        }
      }
      contact(seat+k*.245,seatD,.52,.09,1.74,.46);
      if(offset){
        const access={get inside(){
          const player=G.player,p=player?.pos;
          if(!p||Math.abs(p.y-offset.y-floor)>.23||Math.abs(p.x-offset.x-x-seatD)>.81)return false;
          const ahead=k*(seat-(p.z-offset.z-z));
          if(player.seat?.bench&&Math.abs(ahead)<.2)return true;
          const radius=player.shape?.r??.4;
          return ahead>=.29+radius&&ahead<=Math.min(1.5,Math.abs(seat)-bay-.775-radius);
        }};
        addBench(parent,new T.Matrix4().makeRotationY(yaw-k*Math.PI/2).scale(
          new T.Vector3(1.74/2.78,1,1)).setPosition(x+seatD,floor,z+seat),offset,access);
      }
    }else for(let j=0;j<18;j++)block(k*(half-.095),.38+j*.45,1.12,.04,.05,2.24,oak);
    // Same fixed lights as the plaza mesh. Piers are wider and deeper
    // than the mullions. The only moving opening remains in the centre.
    const inner=bay/2-.35;
    contact(k*(inner+leaf)/2,0,0,inner-leaf,.19,head);
    contact(k*bay,0,0,bay-.7,.17,head);
    contact(k*bay/2,-.11,0,.7,.63,head);
    block(k*1.25,0,head/2,.1,.19,head,steel);
    block(k*1.7,0,.11,.8,.14,.22,green);
    for(const a of [k*2.36,k*bay]){
      const centre=4.12;
      fixture(a,centre,1.44,.78,.77,green);
      block(a,centre,.8,1.55,.85,.06,oak);
      for(const end of sides){
        const d=centre+end*1.87;
        // Both seats face the table. Aisles enter each place setting
        // from either short end, without crossing the tabletop.
        contact(a,d,0,1.78,.54,.52);
        for(const j of sides)block(a+j*.68,d,.207,.115,.41,.414,steel);
        block(a,d,.444,1.78,.52,.06,oak);
        block(a,d,.497,1.78,.54,.046,0x804632);
        if(offset){
          const access={get inside(){
            const player=G.player,p=player?.pos;
            if(!p||Math.abs(p.y-offset.y-floor)>.19)return false;
            const across=p.z-offset.z-z,deep=p.x-offset.x-x;
            const ahead=(d-deep)*end;
            if(Math.abs(across-a)>.82||deep<=0||deep>=depth||Math.abs(across)>=half)return false;
            if(player.seat?.bench&&Math.abs(ahead)<.28)return true;
            const r=player.shape?.r??.4;
            return ahead>=.27+r-.01&&ahead<=1.87-.425-r+.01;
          }};
          addBench(parent,new T.Matrix4().makeRotationY(yaw+(end<0?Math.PI:0)).scale(
            new T.Vector3(1.78/2.78,1,1)).setPosition(x+d,floor,z+a),offset,access);
        }
      }
      for(const u of [-.37,.37]){
        block(a+u,centre,.845,.28,.28,.03,cream);
        block(a+u,centre,.9,.09,.09,.08,steel);
      }
      for(const d of [1.52,centre,6.64]){
        block(a,d,head-.375,.03,.03,.75,steel);
        block(a,d,head-.734,.092,.092,.078,steel);
      }
    }
    // Rear service wall and brushed metal reveals, clear of the
    // continuous cross aisle behind the outer tables.
    for(let j=0;j<7;j++){
      const a=k*(3.52+j*1.16);
      block(a,depth-.104,1.58,1.146,.048,3.16,j%2?green:0x245853);
      block(a,depth-.145,1.58,.031,.034,3.16,0xabb3ae);
    }
    contact(k*7.01,depth-.121,0,8.12,.082,3.16);
    fixture(k*2.1,8.15,1.52,.44,1.04,oak);
  }
  fixture(0,6.97,2.68,.76,1.04,green);
  block(0,6.97,1.08,2.77,.84,.08,oak);
  for(let j=-8;j<=8;j++)block(j*.15,6.57,.52,.055,.045,.98,oak);
  // Close the former sub-diameter slot below the bottle shelving.
  fixture(0,7.86,2.68,1.02,1.04,green);
  for(const y of [1.41,1.98,2.55]){
    contact(0,8.18,y-.034,5.68,.34,.068);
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
  // One local volume on the rink-level root. The roof walk and
  // exterior threshold remain outside the dining room's cover.
  let covers;
  function releaseRain(){
    parent.removeEventListener('removed',releaseRain);
    root.removeEventListener('removed',releaseRain);
    covers?.delete(root);
    covers=undefined;
  }
  if(store&&offset){
    covers=G.sys.rainCovers??=new Map();
    covers.set(root,[{x:0,z:-depth/2,w:2*half,t:depth,bottom:-.2,top:head+.2}]);
    parent.addEventListener('removed',releaseRain);
    root.addEventListener('removed',releaseRain);
  }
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
  // A static original night city motif for the documented video wall.
  // Keep the display behind the clear dining aisle and away from the door.
  const panel=document.createElement('canvas');
  panel.width=768;panel.height=128;
  const ctx=panel.getContext('2d');
  const dusk=ctx.createLinearGradient(0,0,0,128);
  dusk.addColorStop(0,'#143352');dusk.addColorStop(.72,'#d87b56');dusk.addColorStop(1,'#345873');
  ctx.fillStyle=dusk;ctx.fillRect(0,0,768,128);
  for(let n=0;n<48;n++){
    const x=n*16,h=17+Math.floor(42*Math.sin(n*3.82)**2)+(n===13||n===37?38:0);
    ctx.fillStyle='#132938';ctx.fillRect(x,106-h,15,h);
    if(n===13||n===37)for(const i of [3,11])ctx.fillRect(x+i,90-h,1,16);
    ctx.fillStyle='#ffdb9e';
    for(let j=5;j<h;j+=6)for(let u=2;u<14;u+=4)if((n+j+u)%5<2)ctx.fillRect(x+u,106-j,2,2);
    ctx.fillStyle='#f9c57a';ctx.fillRect(x,110+n%7,6,1);
  }
  const videoMap=new T.CanvasTexture(panel);
  videoMap.colorSpace=T.SRGBColorSpace;
  const video=new T.MeshBasicMaterial({map:videoMap});
  const display=new T.Mesh(new T.PlaneGeometry(6.9,1.15),video);
  display.position.set(7.01,2.13,-(depth-.21));
  display.userData.lightSource=true;root.add(display);
  display.geometry.addEventListener('dispose',()=>{video.dispose();videoMap.dispose()});
  block(7.01,depth-.185,2.13,7,.046,1.25,steel);
  contact(7.01,depth-.185,1.505,7,.046,1.25);
  const fixed=obstacles.length,leaves=[];
  // Shallow enamel bell shades with warm diffusers in the same positions.
  const shades=new T.InstancedMesh(new T.CylinderGeometry(.088,.267,.17,20,1,true),frame,12);
  const lenses=new T.InstancedMesh(new T.CylinderGeometry(.251,.251,.022,20),glow,12);
  let slot=0;
  const transom=part(root,0,0,(head+2.87)/2,2.4,.035,head-2.87,glass);
  for(const k of sides){
    part(root,k*1.695,0,(head+.22)/2,.79,.035,head-.22,glass);
    const group=new T.Group();
    group.position.x=k*leaf;root.add(group);
    part(group,-k*.6,0,1.38,1.08,.03,2.58,glass);
    for(const a of [.03,1.17])part(group,-k*a,0,1.38,.06,.075,2.76,frame);
    for(const y of [.045,1.03,2.715])part(group,-k*.6,0,y,1.08,.075,.09,frame);
    for(const a of [k*2.36,k*bay]){
      for(const d of [1.52,4.12,6.64]){
        shades.setMatrixAt(slot,new T.Matrix4().makeTranslation(a,head-.852,-d));
        lenses.setMatrixAt(slot++,new T.Matrix4().makeTranslation(a,head-.931,-d));
      }
      const pool=new T.PointLight(0xffda99,25,8,2);
      pool.position.set(a,head-1.01,-4.12);root.add(pool);
    }

    const hit=store?.add(solid(offset.x+x,offset.z+z+k*leaf,.6,.038,yaw,
      offset.y+floor,offset.y+floor+2.76,'wall',{noGrip:true,sweepRadius:2.6}));
    leaves.push({k,group,hit,index:leaves.length});
  }
  lenses.userData.lightSource=true;
  root.add(shades,lenses);
  const actor=G.player,opened=(store&&actor&&hallPoses.get(actor))||[0,0];
  if(store&&actor)hallPoses.set(actor,opened);
  function visitor(){
    const p=G.player?.pos;
    if(!offset||!p)return;
    const y=p.y-offset.y-floor;
    if(y+.16>=2.76||y+1.85<=0)return;
    return {a:p.z-offset.z-z,v:x+offset.x-p.x,r:G.player.shape?.r??.4};
  }
  // Hinge coordinates: u along the closed leaf, v outward toward the rink.
  function clear(k,body,from,to){
    const u=leaf-k*body.a,v=body.v;
    const lo=Math.min(from,to)*Math.PI/2,hi=Math.max(from,to)*Math.PI/2;
    const bearing=Math.atan2(v,u);
    if(from!==to&&bearing>=lo&&bearing<=hi)return Math.hypot(u,v)>leaf+body.r+.043;
    function edgeClear(t){
      const c=Math.cos(t),s=Math.sin(t),along=u*c+v*s,across=v*c-u*s;
      if(from!==to)return Math.hypot(across,Math.max(0,-along,along-leaf))>body.r+.043;
      const side=Math.max(0,Math.abs(across)-.038);
      const end=Math.max(0,-along,along-leaf);
      return Math.hypot(end,side)+1e-7>=body.r;
    }
    return edgeClear(lo)&&edgeClear(hi);
  }
  const atMount=visitor();
  for(const {k,index} of leaves){
    if(!atMount||clear(k,atMount,opened[index],opened[index]))continue;
    const safe=[0,1,-1].find(t=>clear(k,atMount,t,t));
    if(safe!=null)opened[index]=safe;
  }
  let last=performance.now();
  function pose(){
    obstacles.length=fixed;
    for(const {k,group,hit,index} of leaves){
      const angle=group.rotation.y=k*opened[index]*Math.PI/2;
      const c=Math.cos(angle),s=Math.sin(angle),a=k*(leaf-.6*c),v=k*.6*s;
      if(hit)Object.assign(hit,{x:offset.x+x-v,z:offset.z+z+a,c:Math.cos(yaw+angle),s:Math.sin(yaw+angle)});
      obstacles.push([a,0,v,leaf*c+.076*Math.abs(s),2.76,leaf*Math.abs(s)+.076*c]);
    }
  }
  function update(){
    const now=performance.now(),dt=Math.min(100,now-last);
    if(dt<3)return;
    last=now;
    const body=visitor(),near=body&&Math.abs(body.v)<3.7&&Math.abs(body.a)<2.4;
    let moved=false;
    for(const {k,index} of leaves){
      const from=opened[index],to=near?(from<0?-1:1):0;
      if(from===to||body&&!clear(k,body,from,to))continue;
      opened[index]=from+Math.max(-dt*.004,Math.min(dt*.004,to-from));
      moved=true;
    }
    if(moved)pose();
  }
  pose();transom.onBeforeRender=update;
  function release(){
    cube.removeEventListener('dispose',release);
    releaseRain();
    shades.geometry.dispose();lenses.geometry.dispose();shades.dispose();lenses.dispose();
    glass.dispose();frame.dispose();glow.dispose();
  }
  cube.addEventListener('dispose',release);
  function reviewObstacles(){
    if(leaves.some(p=>!p.hit))return obstacles;
    return obstacles.slice(0,fixed).concat(leaves.map(({k,index})=>[k*leaf,0,opened[index]<0 ? -.6 : .6,.076,2.76,leaf]));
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
