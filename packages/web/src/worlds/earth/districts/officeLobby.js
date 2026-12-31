import {roomContains} from '../../../maps/submaps/access.js';
// Playable reception spaces in the game. The façades supply the real sill,
// address and glass dimensions. Third Street shares the exterior frame.
import * as T from 'three';
import {t} from '../../../i18n.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {installLifts} from './libraryLifts.js';
import {Group,PointLight} from 'three';
import {G,emit} from '../../../core.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';

export function officePair(parent,entry,floor,third){
  const twin=entry.officeTwin,half=twin?.half??entry.half??(third ? .96:1.15),height=twin?.height??(third?3.105:3.37);
  const axes=twin?[0,twin.v]:[0];
  const frame=third?'#384449':'#bcd1d5',pull=third?'#ccb495':'#fff0cf';
  const pair=new Group();
  pair.position.set(entry.x,floor,entry.z);
  pair.rotation.y=entry.normal-Math.PI/2;
  pair.name=entry.id+' entrance';
  for(const axis of axes)for(const sign of [-1,1]){
    const hinge=new Group(),kit=miniature(),glass=miniature();
    hinge.position.z=axis+sign*half;
    pair.add(hinge);
    const mid=-sign*half/2;
    for(const edge of [-1,1]){
      kit.box(frame,0,height/2,mid+edge*(half/2-.027),.09,height,.05);
      kit.box(frame,0,height/2+edge*(height/2-.051),mid,.09,.1,half-.006);
      const handle=-sign*(half-(twin? .08:.16));
      kit.box(twin?'#d6d4cf':pull,edge*.14,twin?height/2:1.14,handle,.045,twin?height-.26:.85,.045);
      for(const y of [.77,1.51])kit.box(frame,edge*.075,y,handle,.15,.04,.04);
    }
    if(twin){
      kit.box('#918f8c',0,.16,mid,.096,.17,half-.1);
      kit.box('#cedbdb',0,1.03,mid,.032,.06,half-.1);
    }
    const mesh=kit.mesh(hinge);
    mesh.userData.detailTier=1;
    glass.surface(1,1,(u,v)=>[0,(twin? .245:.1)+(height-(twin? .345:.2))*v,mid+(u-.5)*(half-.1),'#92b9c4'],false);
    const pane=sheet(glass,hinge,[{id:(axis?twin.id:entry.id)+'/leaf/'+sign,glass:true,lightSource:false,
      first:0,count:6,collision:'moving-leaf',estimated:true}]);
    pane.userData.glazing.evidence=entry.id;
    pane.userData.detailTier=1;
  }
  // Visible through the fixed lites even with no pilot visit. The district
  // owns this mesh alongside the two hinges. A visit owns only its contacts.
  const fitted=entry.furnish?entry.furnish(pair,entry,half):entry.shopName?shopRoom(pair,entry,half):third?thirdRooms(pair,entry,half):foundryReception(pair,half,height,axes);
  parent.add(pair);
  {
    const covers=G.sys.rainCovers??=new Map();
    covers.set(pair,[{x:-4,z:twin?-1:0,w:8,t:twin?10:8,bottom:-.12,top:3.75}]);
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);
      covers.delete(pair);
    });
  }
  // Bind each mounted pair to its own room. Re-streaming the block cannot
  // redirect the old room's release callback to a new pair.
  const owner={entry,floor,fitted};
  const campus=entry.campus;
  if(campus){
    campus.owners.set(entry.id,owner);
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);
      if(campus.owners.get(entry.id)===owner)campus.owners.delete(entry.id);
    });
  }
  owner.room=origin=>{
    const {x,z,normal}=entry,nx=Math.sin(normal),nz=Math.cos(normal);
    const site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
    return reception(origin,floor,site,normal-Math.PI/2,pair,half,height,third,fitted,axes);
  };
  const {campus:privateLinks,...door}=entry;
  return {...door,length:2*half,officeLobby:true,officeLevels:fitted.officeLevels,y:floor,glazedEntry:true,
    createLobby(origin){
      const own=owner.room(origin);
      const other=campus?.owners.get(fitted.north?'sf-third-1515':'sf-third-1455');
      return other&&fitted.links.length?connectOffices(owner,other,origin,own,other.room(origin)):own;
    }};
}

// Both office mounts retain the same shell, doors and fitted contacts.
// Transform queries through the live wall axes, never the player's pose.
function connectOffices(mine,other,origin,own,peer){
  const {entry:a,floor}=mine,{entry:b}=other;
  const ua=Math.sin(a.normal),va=Math.cos(a.normal),ub=Math.sin(b.normal),vb=Math.cos(b.normal);
  const remote=(u,v)=>{
    const x=a.x-b.x+ua*u-va*v,z=a.z-b.z+va*u+ua*v;
    return [x*ub+z*vb,z*ub-x*vb];
  };
  const spans=mine.fitted.links;
  const base=origin.y+floor;
  const store=createStore();
  for(const q of own.store.all)store.add(q);
  for(const q of peer.store.all)store.add(q);
  const bridgeName=t('third.bridge','Skybridge');
  const validPeer=(u,v,h)=>(peer.extendsRoom(u,v,h)||u<=0&&peer.contains(u,v,h))&&h<base+peer.totalHeight;
  const across=(u,v,h)=>spans.find(p=>h>=base+p.y-.3&&h<base+p.y+3.65&&
    (roomContains(p.room,v,-u)||roomContains(p.room,v+.16,-u)||roomContains(p.room,v-.16,-u)||
      roomContains(p.room,v,-u+.16)||roomContains(p.room,v,-u-.16)));
  let near=0,last=performance.now();
  // Seat poses are local to each street entrance. A bridge crossing
  // retains the original visit and therefore its seat registration frame.
  const seats=[...own.seats,...peer.seats.map(seat=>{
    const dx=b.x-a.x+ub*seat.x-vb*seat.z,dz=b.z-a.z+vb*seat.x+ub*seat.z;
    return {...seat,x:dx*ua+dz*va,z:dz*ua-dx*va,yaw:seat.yaw+b.normal-a.normal};
  })];
  return {...own,seats,store,solids:createSolids([store]),totalHeight:Math.max(own.totalHeight,peer.totalHeight),
    bindShopDoor(place){
      const a=own.bindShopDoor(place),b=peer.bindShopDoor(place);
      return ()=>{a();b()};
    },
    contains(u,v){return own.contains(u,v)&&G.player.pos.y<base+own.totalHeight},
    extendsRoom(u,v,h=G.player.pos.y){
      if(own.extendsRoom(u,v,h)||across(u,v,h))return true;
      const [r,s]=remote(u,v);
      return validPeer(r,s,h)||r>0&&r<1.1&&peer.sillDistance(s)<1.1&&h<base+2.76;
    },
    supportedWalk(u,v,h){
      return Math.abs(base-floor+this.floorAt(u,v,h)-h)<.24;
    },
    floorAt(u,v,h=G.player.pos.y){
      const link=across(u,v,h);
      if(link)return floor+link.y;
      const [r,s]=remote(u,v);
      return validPeer(r,s,h)?peer.floorAt(r,s,h):own.floorAt(u,v,h);
    },
    track(u,v,h,inside){
      const [r,s]=remote(u,v),there=validPeer(r,s,h);
      this.openAir=there?peer.underSky(r,s,h):own.underSky(u,v,h);
      own.track(u,v,h,inside&&!there);peer.track(r,s,h,inside&&there);
      const now=performance.now(),dt=Math.min(70,now-last)/380;
      last=now;
      const next=Math.max(0,Math.min(1,near+(Math.hypot(r,peer.sillDistance(s))<3.7&&h<base+2?dt:-dt)));
      if(next!==near){near=next;peer.setEntranceProgress(near*near*(3-2*near))}
    },
    roomName(u,v,h){
      if(across(u,v,h))return bridgeName;
      const [r,s]=remote(u,v);
      return validPeer(r,s,h)?peer.roomName(r,s,h):own.roomName(u,v,h);
    },
    mapAt(u,v,h){
      const [r,s]=remote(u,v);
      if(validPeer(r,s,h))return {...peer.mapAt(r,s,h),planAngle:Math.PI-b.normal};
      const map=own.mapAt(u,v,h);
      return across(u,v,h)?{...map,room:bridgeName}:map;
    },
    dispose(){peer.setEntranceProgress(0);peer.dispose();own.dispose()}};
}

// Plan x follows the frontage, z runs into the building. The fitted rooms,
// stairs and map share metres from the original exterior hinge assembly.
// RMW's MB2 dining floor and coffee lobby, SHoP's MB1 vertical module.
// Furniture, tenant subdivisions and oven design are interpretive.
// The tenant owns its own permanent fixtures, map and contacts.
// Suite layouts inferred from the leasing area and storefront photos.
function shopRoom(parent,entry,half){
  const tea=entry.id==='sf-plentea',name=entry.shopName,kit=miniature(),blocks=[];
  const left=entry.left,right=entry.right,w=right-left,mid=(left+right)/2,d=entry.depth;
  const oak='#c6996b',milk='#faf3de',green='#34554e',ink='#293437',stone='#e4ded1';
  const v=(c,x,y,z,a,b,r)=>kit.box(c,-z,y,x,r,b,a);
  const block=(c,x,y,z,a,b,r)=>{
    if(c)v(c,x,y+b/2,z,a,b,r);
    blocks.push([-z,y+b/2,x,r,b,a,'smooth']);
  };
  const round=(c,x,y,z,h,r)=>kit.rod(c,[-z,y,x],[-z,y+h,x],r);
  const source=entry.bakery?'https://www.theinfatuation.com/san-francisco/reviews/neighbor-bakehouse':entry.unit?'https://rmw.com/projects/uber-hq/':tea?'https://plenteaus.net/':'https://www.cityfeet.com/cont/listing/1455-1515-3rd-st-san-francisco-ca-94158/cs34612320';
  const floor={id:'G',floorLabel:'G',building:entry.id,y:0,revision:1,source,estimated:true,
    rooms:[],doors:[[0,0,half*2,0]],glazingLines:[[left,0,-half,0],[half,0,right,0]],
    features:[{id:entry.id,kind:'exit',name:entry.street??'Third Street',x:0,z:0,publicEntry:true,outdoors:true,to:[]}],
    footprints:[],furniture:[],obstacles:[],windows:[]};
  const room=(id,label,x,z,width,depth)=>floor.rooms.push({id,name:label,x,z,w:width,d:depth,kind:'room'});
  const desk=(id,name,x,z)=>floor.features.push({id,name,kind:'desk',x,z,to:[]});
  const ceiling=entry.unit?3.85:tea?4.14:4.68;
  block(entry.unit&&!entry.bakery?null:stone,mid,-.16,d/2,w,.16,d);
  block(milk,mid,ceiling,d/2,w,.15,d);
  for(const side of [left,right]){
    block(tea&&side===left?null:milk,side,0,d/2,.105,ceiling,d);
    const edge=Math.sign(side)*half;
    block(null,(side+edge)/2,0,.04,Math.abs(side-edge),ceiling,.08);
  }
  block(tea?green:milk,mid,0,d,w,ceiling,.12);
  for(const x of [left+.57,right-.57])for(let z=1;z<d;z+=2.25){
    round(ink,x,ceiling-.11,z,.11,.13);
    round('#fff5be',x,ceiling-.12,z,.02,.106);
  }
  const storage=t('third.storage','Storage'),wc=t('third.restroom','Restrooms');
  const menus=[];
  if(entry.unit){
    room('front',name,left,0,w,d);
    const accent=entry.tint,bar=d-1.52,span=w-1.55;
    block(accent,mid,0,bar,span,.9,.68);
    v(oak,mid,.94,bar,span+.08,.08,.76);
    desk('counter',t('third.counter','Counter'),mid,bar);
    for(const x of [left+.35,right-.35]){
      block(ink,x,0,1.85,.46,1.34,1.62);
      for(let k=0;k<3;k++){
        v(oak,x,.58+k*.4,1.85,.52,.05,1.64);
        for(let j=0;j<5;j++)v([accent,milk,green,oak][(j+k)%4],x,.74+k*.4,1.25+j*.29,.29,.28,.2);
      }
    }
    const food=entry.bakery;
    const product=food?t('third.pastry','Croissants · Savory pastries · Morning buns'):[
      t('third.ceramic','Stoneware cups and small bowls'),
      t('third.prints','Pocket notebooks and art prints'),
      t('third.herbs','Potted herbs and succulents'),
      t('third.teaCase','Loose tea and ceramic canisters')
    ][entry.display??0];
    menus.push({id:entry.id+'/display',x:mid,z:bar-.46,y:0,title:name,dish:product,
      prompt:t('third.inspect','Look at display')});
    const panes=miniature();
    panes.surface(1,1,(u,v)=>[.35-bar,1+.55*v,mid+span*(u-.5),'#add4d1'],false);
    sheet(panes,parent,[{id:entry.id+'/case',first:0,count:6,glass:true,lightSource:false,estimated:true}]);
    for(let i=0;i<2;i++){
      const y=1+i*.28;
      v(milk,mid,y,bar,span,.034,.64);
      const count=Math.floor(span/.4);
      for(let j=0;j<count;j++){
        const x=mid+((j+.5)/count-.5)*span;
        if(food){
          for(let k=-2;k<=2;k++)kit.bead(k===0?'#da9046':'#b96b33',-bar+.02*k*k,y+.095,x+k*.062,.126-.014*Math.abs(k),.091-.014*Math.abs(k),.052);
          if(i)round('#643a2b',x,bar,y+.177,.016,.043);
        }else if(entry.display===1){
          for(let k=0;k<3;k++)v(k===1?milk:accent,x,y+.044+k*.056,bar,.3,.046,.39);
        }else if(entry.display===2){
          round(oak,x,bar,y+.02,.1,.105);
          for(const s of [-1,0,1])kit.bead(s?green:'#769148',-bar,y+.16,x+.066*s,.05,.069,.05);
        }else if(entry.display===3){
          round(accent,x,bar,y+.02,.18,.108);
          round('#d5aa60',x,bar,y+.2,.025,.118);
          v(milk,x,y+.108,bar-.106,.105,.076,.014);
        }else{
          round(i?accent:oak,x,bar,y+.02,.14,.13);
          round(ink,x,bar,y+.16,.006,.102);
        }
      }
    }
    v(ink,mid,1.58,bar,span,.05,.72);
    for(const x of [mid-span/2,mid+span/2])v(ink,x,1.29,bar-.35,.04,.59,.04);
    if(food){
      for(const x of [left+1.1,right-1.1]){
        block(ink,x,0,d-.39,1.5,2.3,.71);
        for(let j=0;j<3;j++){
          v('#734529',x,.56+j*.64,d-.768,1.22,.4,.06);
          v(stone,x,.81+j*.64,d-.84,1.24,.047,.08);
        }
      }
    }
  }else if(tea){
    const order=t('third.order','Order kiosks'),pickup=t('third.pickup','Tea counter');
    room('entry',order,left,0,w,5);room('bar',pickup,left,5,w,6);
    room('tables',t('third.lounge','Lounge'),left,11,w,d-14);
    room('wc',wc,left,d-3,w,3);
    for(const z of [2.4,3.8]){
      const x=right-.4;
      block(oak,x,0,z,.68,.86,1);
      v(ink,x,1.17,z,.09,.63,.47);
      v(milk,x-.05,1.17,z,.025,.57,.416);
      for(let k=0;k<4;k++)v(k===3?green:'#d8b175',x-.067,1.36-k*.126,z,.01,.08,.32);
      desk('order-'+z,order,x,z);
    }
    block(green,right-.42,0,7.98,.75,1,5.5);
    v(milk,right-.42,1.03,7.98,.9,.08,5.58);
    desk('pickup',pickup,right-.84,7);
    for(let j=0;j<34;j++)v(oak,right-.808,.53,5.32+j*.16,.04,.86,.06);
    for(const z of [6,7.1,8.2,9.3]){
      round(ink,right-.26,1.07,z,.58,.2);round(oak,right-.26,1.65,z,.05,.21);
      round('#dab886',right-.64,1.07,z,.226,.081);round(ink,right-.64,1.297,z,.026,.082);
      for(let k=0;k<4;k++)round('#482c25',right-.71,1.087,z-.042+.026*k,.026,.012);
    }
    for(const z of [11.8,13.6,15.4]){
      block(green,left+.34,0,z,.58,.46,1.55);
      block(oak,left+1,.7,z,.75,.075,.88);round(ink,left+1,0,z,.7,.06);
    }
    block(stone,right-.21,0,d-3.55,.41,ceiling,.46);
    block(milk,right-.98,0,d-3,1.96,ceiling,.1);
    floor.doors.push([left+.62,d-3,1.14,0]);
    block(milk,right-.57,0,d-.52,.75,.5,.79);
    block(milk,left+.375,0,d-1,.6,.86,1);
  }else{
    // Independently listed 1R-02. Retain the available retail shell.
    room('retail',name,left,0,w,d-2.65);room('stock',storage,left,d-2.65,w,2.65);
    for(const a of [left,right]){
      const s=Math.sign(a);
      block(stone,(a+s*.79)/2,0,d-2.65,Math.abs(a)-.79,ceiling,.12);
      for(const z of [2.2,4.9,d-1.2]){
        block(oak,a-s*.29,0,z,.5,2.08,1.9);
        for(let j=0;j<5;j++)v(milk,a-s*.56,.25+j*.405,z,.11,.05,1.9);
      }
    }
    floor.doors.push([0,d-2.65,1.58,0]);
    block(oak,2.1,0,4.65,2.46,.94,.81);
    v(stone,2.1,.98,4.65,2.59,.09,.93);
    desk('counter',t('third.counter','Counter'),2.1,4.65);
  }
  kit.mesh(parent).userData.detailTier=1;
  return {blocks,menus,visit(base,floorY){
    const label=(x,z)=>floor.rooms.find(r=>z>=r.z&&z<=r.z+r.d)?.name??name;
    return {dimensions:{depth:d,half:Math.max(-left,right),ceiling},totalHeight:ceiling,
      contains:(u,v)=>u>=-d&&v>=left&&v<=right,sillDistance:Math.abs,
      floorAt:()=>floorY,roomName:(u,v)=>name+' · '+label(v,-u),
      mapAt:(u,v)=>({name,plans:[floor],id:'G',x:v,z:-u,room:label(v,-u),outline:true})};
  }};
}

// Shared with the cut in the projecting Third Street soffit.
export const diningBay={x:.6,z:-14.5*.3048,width:11.2};
function thirdRooms(parent,entry,half){
  const north=entry.id==='sf-third-1455',building=entry.id;
  const name=north?'1455 Third':'1515 Third';
  // Project the shell into the entrance frame. The retail setback is
  // only a ground-floor boundary. Upstairs the glazing follows the lot.
  const c=Math.cos(entry.normal),s=Math.sin(entry.normal);
  const outline=entry.campus?.[north?'north':'south']?.map(([x,z])=>
    [(z-entry.z)*s-(x-entry.x)*c,-(x-entry.x)*s-(z-entry.z)*c]);
  const xs=outline?.map(p=>p[0]),zs=outline?.map(p=>p[1]);
  const L=xs?Math.min(...xs):north?-53:-10;
  const R=xs?Math.max(...xs):north?entry.corner:entry.campus?.southEdge??66;
  const D=zs?Math.max(...zs):north?29.8:40.5;
  const front=north?0:diningBay.z;
  const groundLeft=north?L:-6.75;
  const returnX=entry.campus?.storefrontTurn??12.1;
  const recess=5*.3048;
  const levels=Array.from({length:north?11:6},(_,i)=>i?5.005+(i-1)*4.3688:0);
  const links=(entry.campus?.links??[]).map(q=>{
    const ring=q.ring.map(([a,b])=>{
      const dx=a-entry.x,dz=b-entry.z;
      return [dz*s-dx*c,-dx*s-dz*c];
    });
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const x=Math.min(...xs),z=Math.min(...zs);
    const room={x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,visitRings:[ring]};
    return {i:q.i,y:levels[q.i],ring,room};
  });
  const plant=levels.length;
  levels.push(north?48.693:27.025,north?53.925:32.525);
  const H=levels.at(-1)+4.1;
  const terrace=t('third.terrace','Terrace'),air=t('third.air','Air handling');
  const pumps=t('third.pumps','Pumps'),power=t('third.power','Electrical room'),solar=t('third.solar','Solar array');
  const floorId=i=>i===plant?'M':i===plant+1?'R':i?'F'+(i+1):'G';
  const kit=miniature(),bulbs=miniature(),blocks=[],fixtures=[],seats=[];
  const boxes=[],pose=new T.Object3D(),color=new T.Color();
  // Repeated furniture uses one unit cube, instance transforms and tints.
  const addBox=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>boxes.push([c,x,y,z,w,h,d,rx,ry,rz]);
  function mountBoxes(){
    const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length);
    boxes.forEach(([c,x,y,z,w,h,d,rx,ry,rz],i)=>{
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);
      pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);batch.setColorAt(i,color.set(c));
    });
    boxes.length=0;
    batch.userData.detailTier=1;batch.receiveShadow=true;parent.add(batch);
  }
  const oak='#ce9964',walnut='#86593c',cream='#f3ead7',steel='#2e383e',blue='#284f68',tile='#c3c0b8';
  const lobby=t('third.lobby','Lobby'),cafe=t('third.cafe','Cafeteria'),office=t('third.office','Office');
  const library=t('third.library','Library'),meeting=t('third.meeting','Meeting room'),stairs=t('third.stairs','Stairs');
  const coffee=t('third.coffee','Coffee bar'),oven=t('third.oven','Pizza oven'),events=t('third.events','Auditorium');
  const kitchen=t('third.kitchen','Kitchen'),lounge=t('third.lounge','Lounge'),wc=t('third.restroom','Restrooms');
  const plans=levels.map((y,i)=>({building,id:floorId(i),floorLabel:floorId(i),revision:7,
    y,estimated:true,partial:true,source:'https://rmw.com/projects/uber-hq/',rooms:[],doors:[],features:[],
    footprints:[],furniture:[],windows:[],glazingLines:[],obstacles:[]}));
  // For static furniture, include broad level tops with no authored
  // body. Skip trim, carpet, signage, rotating parts and decorative rods.
  const draw=(c,x,y,z,w,h,d)=>{
    addBox(c,-z,y,x,d,h,w);
    if(h>=.05&&h<=.32&&Math.min(w,d)>=.45&&w*d>=.34)
      blocks.push([-z,y,x,d,h,w,'floor']);
  };
  const rod=(c,x,y,z,X,Y,Z,r)=>kit.rod(c,[-z,y,x],[-Z,Y,X],r);
  function solid(c,x,y,z,w,h,d,kind='smooth'){
    if(c)addBox(c,-z,y+h/2,x,d,h,w);
    blocks.push([-z,y+h/2,x,d,h,w,kind]);
  }
  function lamp(f,x,z,drop=.85){
    const top=levels[plans.indexOf(f)+1]??H,y=top-drop-.23;
    rod(steel,x,y,z,x,top-.12,z,.018);
    bulbs.bead('#fff1cd',-z,y,x,.2,.19,.2);
    fixtures.push({id:building+'/pendant/'+fixtures.length,position:[-z,y,x],floor:f.id,
      glass:false,lightSource:true,scope:'indoor',kind:'lamp',color:'#fff1cd',control:'always',estimated:true});
  }
  function table(f,x,z,work){
    const y=f.y;
    if(work){
      const tone=['#667c83','#8b8979','#617976','#897675'][Math.abs(Math.floor(x+z))%4];
      draw(tone,x,y+.007,z,4.7,.014,3.72);
      draw('#b0b4a6',x,y+.017,z+1.64,4.7,.01,.056);
      draw(oak,x,y+.93,z,2.76,.29,.065);
      draw(cream,x+1.22,y+.9,z-.27,.19,.24,.19);
      for(let i=-1;i<=1;i++)rod('#3d7558',x+1.22,y+.98,z-.27,x+1.22+i*.11,y+1.16+.07*(1-Math.abs(i)),z-.29,.04);
    }
    solid(oak,x,y+.71,z,2.8,.075,1);
    for(const s of [-1,1]){
      draw(steel,x+s*1.16,y+.36,z,.08,.72,.84);
      for(const a of [-.68,.68]){
        draw(blue,x+a,y+.45,z+s*.86,.48,.1,.48);
        draw(steel,x+a,y+.63,z+s*1.07,.48,.49,.07);
        rod(steel,x+a,y,z+s*.86,x+a,y+.43,z+s*.86,.055);
        if(work&&s===1){
          draw(steel,x+a,y+1.12,z,.62,.38,.06);
          for(let k=0;k<3;k++)draw(k===1?cream:blue,x+a-.06,y+1.18-k*.065,z-.042,.32-k*.065,.018,.009);
          draw('#82acba',x+a,y+1.12,z-.032,.55,.31,.012);
          draw(steel,x+a,y+.87,z,.09,.19,.13);
          draw(cream,x+a,y+.8,z-.32,.45,.026,.14);
        }
      }
    }
    solid(null,x,y,z,2.8,.71,1);
    f.footprints.push({kind:'furniture',points:[[x-1.4,z-.5],[x+1.4,z-.5],[x+1.4,z+.5],[x-1.4,z+.5]]});
  }
  function counter(f,x,z,w){
    solid(walnut,x,f.y,z,w,1,1);
    draw(cream,x,f.y+1.04,z,w+.12,.08,1.12);
    for(let j=.12;j<w;j+=.19)draw(oak,x-w/2+j,f.y+.52,z-.51,.075,.87,.04);
  }
  function hearth(f,x,z){
    const y=f.y;
    f.features.push({id:building+'-pizza',name:oven,kind:'desk',x,z,to:[]});
    solid(null,x,y,z,2.75,1.08,2);
    draw('#24282a',x,y+.53,z+.23,2.71,1.04,1.52);
    for(const side of [-1,1]){
      draw(steel,x+side*1.22,y+.51,z,.31,1.02,2);
      draw('#bc7a48',x+side*1.22,y+.52,z-1.01,.06,.9,.045);
    }
    for(const h of [.1,.95])draw(steel,x,y+h,z,2.75,.16,2.04);
    for(let row=0;row<3;row++)for(let j=0;j<8-row%2;j++){
      const a=x-.87+.244*j+.113*(row%2),b=y+.3+.229*row,c=z-.96+.056*Math.cos(j*4+row);
      rod(j%2?walnut:'#805039',a,b,c,a,b,c+.64,.126);
      rod(j%3?oak:'#b37b4d',a,b,c-.019,a,b,c,.095);
      rod(walnut,a+.018,b,c-.022,a+.018,b,c-.019,.033);
    }
    // Sage tile splashback and a pass shelf behind the pizza station.
    solid('#405c59',x+1.5,y,z+1.74,8.6,3.9,.15);
    for(let j=0;j<27;j++)for(let k=0;k<8;k++)
      draw(['#55776e','#63857b','#719083'][(j+k*2)%3],x-2.61+j*.317,y+1.28+k*.33,z+1.65,.305,.317,.05);
    for(const h of [1.84,2.44]){
      draw(walnut,x+3.46,y+h,z+1.39,3.92,.076,.53);
      for(let j=0;j<6;j++){
        const a=x+1.94+j*.6;
        rod(j%2?cream:blue,a,y+h+.04,z+1.34,a,y+h+.28,z+1.34,.12);
        rod(oak,a,y+h+.28,z+1.34,a,y+h+.31,z+1.34,.13);
      }
    }
    draw('#e3cbb0',x,y+1.1,z,3,.14,2.42);
    solid(null,x,y+1.12,z,2.7,1.42,2);
    // Segmented clay shell, recessed firebox and a radial firebrick arch.
    kit.surface(36,12,(u,v)=>{
      const a=2*Math.PI*u,r=1.38*Math.cos(v*1.57);
      return [-z+r*Math.cos(a),y+1.16+1.45*Math.sin(v*1.57),x+r*Math.sin(a),
        Math.round(v*12)%3?'#b25134':'#ca7144'];
    });
    rod('#695b50',x,y+2.35,z,x,y+4.23,z,.23);
    for(const h of [2.62,3.76])rod(steel,x,y+h,z,x,y+h+.08,z,.27);
    for(let j=0;j<19;j++){
      const a=Math.PI*(j+.5)/19;
      addBox(j%3?'#edb370':'#ffce93',1.43-z,y+1.17+.74*Math.sin(a),x+.74*Math.cos(a),
        .45,.115,.27,-a);
    }
    for(let j=-14;j<=14;j++){
      const h=Math.sqrt(.61**2-(j*.042)**2);
      draw('#371d1a',x+j*.042,y+1.17+h/2,z-1.51,.044,h,.045);
    }
    draw('#eed6af',x,y+1.115,z-1.32,1.97,.115,.88);
    for(let j=0;j<9;j++){
      const a=x-.39+.095*j;
      const rise=.12+.25*Math.sin(j*2)**2;
      kit.rod('#db5324',[1.55-z,y+1.17,a],[1.55-z,y+1.17+rise,a+.045],.065,true);
      bulbs.bead('#ffbd37',1.602-z,y+1.19+rise*.25,a,.02,rise*.31,.042);
    }
    fixtures.push({id:building+'/fire',floor:f.id,position:[1.55-z,y+1.31,x],glass:false,
      lightSource:true,kind:'fire',scope:'indoor',control:'always',color:'#ff913f',estimated:true});
    const light=new PointLight('#ff862c',6,3.4,2);
    light.position.set(1.9-z,y+1.4,x);parent.add(light);
    rod(oak,x-1.66,y+.05,z-1.4,x-1.68,y+1.83,z-.91,.032);
    draw('#b8c1bb',x-1.68,y+1.97,z-.9,.41,.45,.038);
    counter(f,x+4,z-1,3.5);
    for(const a of [3.1,4.5]){
      rod('#b66832',x+a,y+1.08,z-1,x+a,y+1.13,z-1,.4);
      rod('#ffcd71',x+a,y+1.13,z-1,x+a,y+1.145,z-1,.354);
      for(let k=0;k<7;k++){
        const b=x+a+.238*Math.cos(k*6.28/7),c=z-1+.238*Math.sin(k*6.28/7);
        rod('#b53f2d',b,y+1.145,c,b,y+1.157,c,.057);
        rod('#f6e6c2',b*.59+(x+a)*.41,y+1.147,c*.59+(z-1)*.41,b*.59+(x+a)*.41,y+1.16,c*.59+(z-1)*.41,.048);
      }
    }
  }
  const welcome=t('third.welcome','Visitor check-in'),overlook=t('third.overlook','Dining overlook');
  const checkIns=[],menus=[];
  function receptionDesks(f){
    const white='#fffefa';
    f.rooms.push({id:'welcome',name:welcome,x:-8,z:3.3,w:11.9,d:3.6,kind:'room'});
    const stations=north?[-7.45,-2.18,2.65]:[-5.39,-2.4,2.78];
    for(const x of entry.officeTwin?[entry.officeTwin.v,0]:[0]){
      draw('#383e40',x,.007,1.27,2.08,.014,2.18);
      for(let k=0;k<17;k++)draw('#565958',x,.016,.28+k*.124,2.02,.005,.024);
    }
    // One small static sign, facing both queues. No per-frame text work.
    const center=stations[1];
    draw(steel,center,2.45,4.77,2.38,.63,.085);
    for(const x of [center-.9,center+.9])draw(steel,x,2.97,4.77,.018,.45,.018);
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');
      canvas.width=768;canvas.height=192;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#f6f3eb';ctx.fillRect(0,0,768,192);
      ctx.textAlign='center';ctx.fillStyle='#182221';
      ctx.font='bold 55px sans-serif';ctx.fillText('OpenAI',384,71);
      ctx.font='59px sans-serif';ctx.fillText(welcome,384,151,718);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const sign=new T.Mesh(new T.PlaneGeometry(2.32,.58),new T.MeshBasicMaterial({map}));
      sign.material.addEventListener('dispose',()=>map.dispose());
      sign.position.set(-4.722,2.45,center);sign.rotation.y=Math.PI/2;
      parent.add(sign);
    }
    for(const [j,x] of stations.entries()){
      const z=4.95;
      solid('#edece6',x,.08,z,1.94,.87,.78);
      draw(steel,x,.045,z,1.74,.09,.63);
      draw(white,x,.985,z,2.14,.09,.95);
      draw(white,x,.53,z-.405,2.06,.89,.06);
      draw('#ceb699',x,.24,z-.439,2.06,.022,.015);
      for(const side of [-1,1])draw(white,x+side, .53,z,.07,.9,.83);
      // Badge printer, stack of passes and a freestanding terminal.
      draw(steel,x+.21,1.052,z,.32,.044,.18);
      draw(steel,x+.21,1.19,z,.049,.27,.044);
      draw('#25343b',x+.21,1.37,z,.62,.38,.06);
      checkIns.push({x,z:z-.57,id:building+'/check-in/'+j,prompt:welcome});
      draw('#edf6f4',x+.21,1.37,z-.032,.58,.34,.008);
      draw('#35796b',x+.21,1.29,z-.038,.28,.065,.006);
      for(const h of [1.4,1.45])draw('#687f80',x+.21,h,z-.038,.38,.013,.006);
      draw('#93ebbd',x-.49,1.19,z-.155,.038,.018,.015);
      draw('#98c5c8',x+.21,1.37,z+.032,.58,.34,.008);
      draw('#42494a',x-.6,1.145,z,.38,.23,.3);
      draw(steel,x-.6,1.12,z-.155,.23,.028,.014);
      // The printer feeds a physical pass into its tray on check-in.
      const badge=new T.Mesh(new T.BoxGeometry(.16,.014,.2),new T.MeshLambertMaterial({color:'#fff8dd'}));
      badge.position.set(.23-z,1.12,x-.6);
      badge.visible=false;
      parent.add(badge);
      checkIns[j].badge=badge;
      for(let k=0;k<3;k++)draw(k===2?'#6cb3aa':white,x+.77,1.045+k*.026,z-.23,.21,.024,.135);
      f.features.push({id:'check-'+j,name:welcome,kind:'desk',x,z,to:[]});
    }
    for(const x of north?[-8.66,-6.25,-3.43,-1,3.85]:[-6.56,-4.23,-3.65,-1.12,3.93]){
      for(const z of [2.36,4.08]){
        rod(steel,x,0,z,x,.052,z,.165);
        rod(steel,x,.052,z,x,.936,z,.032);
        rod('#becaca',x,.88,z,x,.965,z,.056);
      }
      solid(steel,x,.82,3.22,.042,.066,1.72);
    }
    if(!north){
      // MB2 reception spine, overhead ribbons and a gallery of paper notes.
      const x=10.9,z=7.35;
      solid('#cbc9c0',x,0,z,12.19,1.02,.83);
      draw(white,x,1.054,z,12.27,.068,.93);
      draw('#968b79',x,.14,z-.42,12.1,.025,.016);
      for(const side of [-1,1])draw('#978f81',x+2.03*side,.55,z-.419,.012,.92,.015);
      solid('#2a3535',x,0,z+1.95,12.2,4.65,.17);
      for(let k=0;k<32;k++){
        const a=x-5.8+k*.375;
        const tone=['#aec9c6','#f1d6a1','#e6b19a','#bdb5d8'][k%4];
        draw(tone,a,3.62,z+1.85,.049,2,.036);
        draw(tone,a,4.58,5.56,.049,.048,7.42);
        for(let j=0;j<4;j++){
          const y=1.26+j*.32+.054*Math.sin(k*7+j);
          draw(j%2?white:tone,a,y,z+1.846,.264,.238,.018);
          for(let n=0;n<3;n++)draw('#77766f',a,y+.052-n*.048,z+1.834,.16-.017*((k+j+n)%4),.009,.006);
        }
      }
    }
    for(const x of stations){
      draw('#c29c69',x,3.98,5,.056,1.66,.056);
      draw(steel,x,3.15,5,1.88,.07,.21);
      draw(white,x,3.105,5,1.8,.028,.175);
    }
  }
  const overlookBay=north?{x:-6.5,z:2,width:8}:diningBay;
  function skyTable(f){
    const {x:left,z:edge,width}=overlookBay,panels=Math.round(width/1.6);
    const cx=left+width/2,cz=edge+2.7;
    const glass=miniature(),parts=[],y=f.y;
    for(let j=0;j<panels;j++)for(let k=0;k<3;k++){
      const x=left+1.6*j,z=edge+k*1.8;
      parts.push({id:building+'/overlook/'+j+'/'+k,first:parts.length*6,count:6,collision:'floor',glass:true,lightSource:false,estimated:true});
      glass.surface(1,1,(u,v)=>[-z-v*1.8,y,x+1.6*u,'#96c9d1'],false);
    }
    solid(null,cx,y-.15,cz,width,.15,5.4,'floor');
    sheet(glass,parent,parts).userData.glazing.evidence=building;
    for(let j=0;j<=panels;j++)draw(steel,left+1.6*j,y-.075,cz,.053,.15,5.4);
    for(let k=0;k<=3;k++)draw(steel,cx,y-.075,edge+k*1.8,width,.15,.056);
    if(!north)for(const x of [left,left+width])draw('#936244',x,y-.39,cz,.09,.48,5.4);
    // Black communal table. Keep a continuous glass walking band on
    // all four sides, with sightlines between the individual chairs.
    const ink='#131619',rim='#363a3e',china='#fff5de';
    const halfLength=north?2.09:3.6;
    solid(ink,cx,y+.721,cz,2*halfLength,.079,1.22);
    draw(rim,cx,y+.709,cz,2*halfLength-.09,.025,1.15);
    for(const x of north?[cx-1.32,cx+1.32]:[cx-2.7,cx,cx+2.7]){
      solid(ink,x,y,cz,.16,.71,.85);
      draw(rim,x,y+.024,cz,.64,.048,.98);
    }
    function chair(x,z,a){
      const dx=Math.sin(a),dz=Math.cos(a);
      const part=(color,h,forward,w,t,d,side=0)=>addBox(color,-z-forward*dz+side*dx,y+h,x+forward*dx+side*dz,d,t,w,0,a);
      part('#383e3c',.44,0,.51,.09,.49);
      part(ink,.683,-.224,.5,.39,.05);
      part('#7c644c',.886,-.224,.5,.018,.055);
      for(const s of [-.19,.19])for(const f of [-.17,.17])part(ink,.2,f,.036,.4,.036,s);
      solid(null,x,y,z,.47,.485,.47);
      seats.push({x:-z,z:x,y,yaw:a-Math.PI/2,width:.54,height:.485});
      const px=x+dx*.71,pz=z+dz*.71;
      rod(china,px,y+.802,pz,px,y+.827,pz,.17);
      kit.bead('#c47a38',-pz,y+.867,px,.084,.046,.108);
      const mx=px+.263*dz,mz=pz-.263*dx;
      rod('#95b7a4',mx,y+.801,mz,mx,y+.92,mz,.053);
      rod('#51352c',mx,y+.92,mz,mx,y+.923,mz,.046);
    }
    for(const s of [-1,1]){
      for(const d of north?[-1.46,-.5,.5,1.46]:[-3,-2,-1,0,1,2,3])chair(cx+d,cz+s*1.02,s>0?Math.PI:0);
      chair(cx+(halfLength+.43)*s,cz,-s*Math.PI/2);
    }
    for(const x of [cx-1,cx,cx+1]){
      rod('#717667',x,y+.801,cz,x,y+.95,cz,.083);
      for(const k of [-1,0,1])rod('#4b7257',x,y+.95,cz,x+k*.07,y+1.11-.05*Math.abs(k),cz+.034*k,.024);
    }
    f.footprints.push({points:[[cx-halfLength,cz-.61],[cx+halfLength,cz-.61],[cx+halfLength,cz+.61],[cx-halfLength,cz+.61]],kind:'fixture'});
    f.rooms.push({id:'overlook',name:overlook,x:left,z:edge,w:width,d:5.4,kind:'room'});
  }
  function dining(f){
    const y=f.y;
    hearth(f,3.8,21);
    // Interpreted rotating menus. Keep a cross-aisle between the
    // service fronts and the first row of cafe tables.
    const stalls=[
      [25,t('third.ramen','Japan · Ramen'),t('third.miso','Miso ramen with sweet corn and scallions'),'#294259'],
      [34,t('third.tacos','Mexico · Tacos'),t('third.poblano','Roasted poblano tacos with lime and salsa verde'),'#975032'],
      [43,t('third.dal','India · Dal'),t('third.lentils','Red lentil dal with cumin rice and warm naan'),'#af6c26'],
      [52,t('third.mezze','Lebanon · Mezze'),t('third.hummus','Hummus, tabbouleh, olives and freshly baked pita'),'#476453']
    ];
    for(const [i,[x,title,dish,tint]] of stalls.entries()){
      const z=1.85,id='menu-'+i;
      f.features.push({id,name:title,x,z,kind:'desk',to:[]});
      menus.push({id:building+'/'+id,x,z:z+.56,y,title,dish});
      counter(f,x,z,5.8);
      solid(tint,x,y,-.65,5.8,2.18,.18);
      draw(steel,x,y+2.31,z,5.92,.16,.88);
      for(const side of [-1,1])draw(steel,x+side*2.72,y+1.67,z-.35,.07,1.22,.07);
      if(typeof document!=='undefined'){
        const canvas=document.createElement('canvas');canvas.width=768;canvas.height=96;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle=tint;ctx.fillRect(0,0,768,96);ctx.fillStyle=cream;
        ctx.font='bold 56px sans-serif';ctx.textAlign='center';ctx.fillText(title,384,68,733);
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
        const sign=new T.Mesh(new T.PlaneGeometry(4.8,.6),new T.MeshBasicMaterial({map}));
        sign.material.addEventListener('dispose',()=>map.dispose());
        sign.rotation.y=-Math.PI/2;sign.position.set(-z-.46,y+2.38,x);parent.add(sign);
      }
      if(i===1)draw(steel,x,y+1.12,z,4.9,.08,.83);
      for(let j=-2;j<=2;j++){
        const a=x+j*.99,h=y+(i===1?1.16:1.08);
        const depth=[.27,.035,.33,.12][i];
        rod([cream,'#f1c178','#b47a4b',cream][i],a,h,z,a,h+depth,z,.34);
        if(i===2)draw(steel,a,h+.2,z,.87,.045,.08);
        rod(['#ae683c','#65763d','#e1a03e','#e2c28f'][i],a,h+depth,z,a,h+depth+.016,z,.3);
        for(let k=-1;k<=1;k++)kit.bead(k?'#658146':'#cd6033',-z+.06*k,h+depth+.05,a+k*.124,.071,.048,.076);
        if(!i)for(const d of [-.03,.03])rod(oak,a+d,h+.24,z,a+.24+d,h+.58,z-.14,.013);
      }
    }
    // Island between the window table and oak banquettes. Keep the
    // cross aisle clear from the lift all the way to the glazed edge.
    const bar=9.8,line=4.85;
    counter(f,bar,line,6);
    f.features.push({id:'serving',name:cafe,kind:'desk',x:bar,z:line,to:[]});
    f.footprints.push({kind:'fixture',points:[[bar-3,line-.5],[bar+3,line-.5],
      [bar+3,line+.5],[bar-3,line+.5]]});
    for(const dx of [-2.6,2.6]){
      lamp(f,bar+dx,line,1.76);
      for(let k=0;k<8;k++)rod('#faf7f0',bar+dx,y+1.08+k*.031,line,bar+dx,y+1.106+k*.031,line,.224);
    }
    const dishes=['#68834d','#d28a3f','#f0d29c','#ba5040','#7d9852'];
    dishes.forEach((tone,j)=>{
      const x=bar+(j-2)*.87;
      draw('#757d7d',x,y+1.115,line,.79,.066,.66);
      draw('#333d3d',x,y+1.15,line,.72,.016,.6);
      for(let i=0;i<12;i++)kit.bead(tone,-line+(i%3-1)*.17,y+1.17+.016*Math.cos(i+j),
        x+(Math.floor(i/3)-1.5)*.16,.099,.075,.096);
    });
    for(const x of [bar-2.2,bar+2.2])rod(steel,x,y+1.08,line+.29,x,y+1.77,line+.29,.026);
    draw(steel,bar,y+1.78,line+.29,4.45,.044,.063);
    const guard=miniature();
    guard.surface(1,1,(u,v)=>[-line-.28,y+1.35+.41*v,bar-2.2+4.4*u,'#afdad9'],false);
    sheet(guard,parent,[{id:building+'/buffet',first:0,count:6,glass:true,lightSource:false,estimated:true}]);
    for(const z of [9,18,27]){
      for(let j=0;j<22;j++){
        const a=Math.PI*(j+.5)/22,x=17+3.6*Math.cos(a),b=z+3.6*Math.sin(a);
        addBox(oak,-b,y+.5,x,.34,1,.54,0,-a,0);
        addBox(blue,-z-3.16*Math.sin(a),y+.42,17+3.16*Math.cos(a),.64,.16,.51,0,-a,0);
        if(j%2===0)solid(null,x,y,b,.55,1,.54);
        if(j%3===0)for(let k=-2;k<=2;k++){
          const c=j+k*.63;
          kit.bead(k%2?'#548047':'#759456',-b+.19*Math.cos(c),y+1.27+.09*Math.sin(k),x+.26*Math.sin(c),.135,.3,.092,c);
        }
        if(j%2===0)for(let k=-1;k<=1;k++)
          rod(k?'#4a7851':'#7a9a4c',x,y+.99,b,x+k*.18,y+1.3+.19*Math.sin(j),b+.14,.065);
      }
      for(const x of [15.4,18.6]){
        solid(null,x,y,z+.75,1.14,.79,1.14);
        rod(steel,x,y,z+.75,x,y+.72,z+.75,.09);
        rod(cream,x,y+.72,z+.75,x,y+.8,z+.75,.76);
        lamp(f,x,z+.75,1.47);
      }
      for(let j=0;j<56;j++){
        const x=12+j*.19,b=z+1.1*Math.sin(j*.11);
        draw(cream,x,y+3.58,b,.05,.51,1.55);
      }
    }
    for(const x of [26,33,40,47,54,61])for(const z of [6,13,20,27])table(f,x,z,false);
  }
  const liftName=t('third.lift','Elevator'),service=t('third.service','Building services');
  const copy=t('third.copy','Print room'),wellness=t('third.wellness','Wellness room');
  const lab=t('third.lab','Workshop'),storage=t('third.storage','Storage');
  const forum=t('third.forum','Forum');
  const focus=t('third.focus','Focus room'),studio=t('third.studio','Studio'),garden=t('third.garden','Solarium');
  const ids=plans.map(f=>f.id),turns=[];
  // Register each horizontal panel at the same time it is drawn.
  // A stair run already has its own ramp support in buildCirculation.
  const tread=(x,y,z,w,d)=>addBox(tile,-z,y-.09,x,d,.18,w);
  const slab=(x,y,z,w,d)=>solid(tile,x,y-.18,z,w,.18,d,'floor');
  const wall=(x,y,z,w,h,d,c=cream)=>solid(c,x,y,z,w,h,d);
  const A=north?L+1:10,B=north?-9:R-1;
  function fitSuite(f,x,z,w,d,title,n){
    const y=f.y,h=(levels[plans.indexOf(f)+1]??H)-y,mid=x+w/2;
    f.rooms.push({id:'suite-'+n,name:title,x,z,w,d,kind:'room'});
    wall(x,y,z+d/2,.12,h,d);
    wall(mid,y,z+d,w,h,.13);
    if(n===5)wall(x+w,y,z+d/2,.12,h,d);
    for(const s of [-1,1])wall(mid+s*(w+1.8)/4,y,z,(w-1.8)/2,h,.13,s>0?oak:cream);
    draw(steel,mid,y+2.59,z,1.83,.12,.17);
    draw(cream,mid,y+(h+2.65)/2,z,1.82,h-2.65,.13);
    f.doors.push([mid,z,1.8,0]);
    lamp(f,mid,z+d/2);
    if(title===wc){
      for(const s of [-1,1]){
        solid(cream,mid+s*w*.27,y,z+d-1.1,.66,.48,.83);
        draw(tile,mid+s*w*.27,y+.77,z+d-.77,.67,.64,.26);
        wall(mid+s*w*.14,y,z+d-1.24,.09,2.05,2.48);
        solid(tile,mid+s*(w/2-.45),y,z+1.4,.72,.84,1.7);
      }
    }else if(title===service||title===storage||title===copy||title===kitchen){
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const a=mid+s*(w/2-.8),b=z+1.2+j*1.46;
        solid(steel,a,y,b,1,2.1,1.26);
        for(let k=0;k<5;k++)draw(tile,a-s*.51,y+.35+k*.34,b,.06,.06,1.1);
      }
      if(title===kitchen){
        counter(f,mid,z+d-1.4,2.7);
        if(f.id==='F3'){
          f.rooms.at(-1).name='Bon Appétit · '+kitchen;
          for(let k=-1;k<=1;k++)rod(steel,mid+k*.68,y+1.06,z+d-1.4,mid+k*.68,y+1.35,z+d-1.4,.24);
        }
      }
    }else if(title===wellness||title===lounge){
      solid(blue,mid,y,z+d-1.15,w-1.2,.46,.95);
      draw(oak,mid,y+.77,z+d-.72,w-1.2,.72,.14);
      rod(steel,mid,y,z+2.6,mid,y+.58,z+2.6,.08);
      rod(cream,mid,y+.58,z+2.6,mid,y+.64,z+2.6,.76);
    }else{
      table(f,mid,z+2.6,title===lab||title===studio||title===focus);
      if(title===library||title===focus){
        solid(walnut,mid,y,z+d-.39,w-.45,2.72,.52);
        for(let j=0;j<6;j++)for(let k=0;k<12;k++)
          draw([blue,cream,oak,'#8c4232'][(j+k)%4],x+.6+k*(w-1.2)/11,y+.29+.4*j,z+d-.71,(w-1.3)/12,.3,.15);
      }else{
        draw(steel,mid,y+1.63,z+d-.12,2.9,1.64,.12);
        draw('#72989d',mid,y+1.63,z+d-.2,2.76,1.5,.04);
      }
    }
  }
  function plantFloor(f,roof){
    const y=f.y;
    const range=north?[-49,-32,-15]:[12,30,48];
    const room=(id,name,x,z,w,d)=>f.rooms.push({id,name,x,z,w,d,kind:'room'});
    const barrier=(x,z,w,d,h,c)=>solid(c,x,y,z,w,h,d);
    const label=(id,name,x,z)=>f.features.push({id,name,kind:'desk',x,z,to:[]});
    if(roof){
      // Under the open sky, only the landing pavilion has a ceiling.
      slab(-1.8,y+3.9,10.6,10.6,10.4);
      for(const x of [-7,3.4])barrier(x,10.6,.16,10,3.85,steel);
      barrier(-1.8,15.6,10.55,.15,3.85,steel);
      for(const x of [-4.2,.6])barrier(x,5.6,2.6,.16,3.85,oak);
      barrier(-6.25,5.6,1.5,.16,3.85,oak);barrier(2.65,5.6,1.5,.16,3.85,oak);
      draw(steel,-1.8,y+3.35,5.6,2.3,.8,.18);
      f.doors.push([-1.8,5.6,2.2,0]);
      for(const x of [L,R])barrier(x,D/2,.14,D,1.14,steel);
      for(const z of [0,D])barrier((L+R)/2,z,R-L,.14,1.14,steel);
      for(const [i,x] of range.entries()){
        barrier(x,7,10,.15,2.7,walnut);
        for(let j=-4;j<=4;j++)draw(oak,x+j,y+2.82,10,.12,.17,6);
        for(const a of [x-4.9,x+4.9])barrier(a,12.9,.18,.18,2.8,walnut);
        draw(walnut,x,y+2.73,12.9,10,.16,.17);
        table(f,x,10,false);
        for(const z of [3,16]){
          barrier(x,z,8,1,.6,walnut);
          for(let k=-8;k<=8;k++){
            const a=x+k*.44;
            kit.bead(k%2?'#548460':'#769956',-z,y+.88,a,.44,.32+.08*Math.cos(k),.43);
          }
        }
        room('pergola-'+i,terrace,x-5,6,10,8);
      }
      for(const x of range)for(const shift of [-2.5,2.5]){
        const a=x+shift,z=D-6;
        barrier(a,z,4.3,3.8,.24,steel);
        for(let k=0;k<6;k++)draw(k%2?'#426884':'#375a76',a-1.75+k*.7,y+.27,z,.66,.06,3.65);
      }
      room('solar',solar,L+1,D-9,R-L-2,8);
      room('deck',terrace,L,0,R-L,D);
      return;
    }
    // Clear central aisle between the service bays and the return headers.
    const names=[air,pumps,power];
    for(const [i,x] of range.entries()){
      const z=10;
      room('bay-'+i,names[i],x-6,4,12,13);
      label('plant-'+i,names[i],x,6);
      for(const a of [x-6,x+6])barrier(a,10,.12,12,3.75,steel);
      for(const a of [x-3.65,x+3.65])barrier(a,4,4.7,.12,3.75,'#a1aba9');
      f.doors.push([x,4,2.6,0]);
      for(const a of [x-3.4,x+3.4]){
        barrier(a,z,3,6,.22,steel);
        if(i===0){
          solid('#8a9da2',a,y+.22,z,2.84,2.4,5.86);
          for(let k=0;k<12;k++)draw(steel,a,y+.65+k*.135,z-2.98,2.4,.06,.12);
          draw('#aabbbf',a,y+3.36,z,1.9,1.46,2.25);
          draw('#839597',a,y+3.85,z+4,1.9,.5,8.1);
        }else if(i===1){
          for(const b of [8.6,11.5]){
            rod('#578c90',a,y+.22,b,a,y+2.62,b,.98);
            for(const h of [.32,2.51])rod(steel,a,y+h,b,a,y+h+.11,b,1.04);
            rod('#b86b3c',a,y+2.62,b,a,y+3.6,b,.19);
          }
          solid(null,a,y+.22,z,2.1,2.48,5.1);
          rod('#b86b3c',a,y+3.6,8.6,a,y+3.6,18,.19);
        }else for(let k=0;k<4;k++){
          const b=7.8+1.48*k;
          solid('#859294',a,y+.22,b,2.35,2.2,1.42);
          draw(steel,a,y+1.71,b-.73,1.27,.51,.05);
          draw('#96d7b2',a,y+1.7,b-.77,.36,.19,.05);
        }
      }
      lamp(f,x,8);lamp(f,x,15);
    }
    for(let i=0;i<3;i++)rod([steel,'#bb713d','#508693'][i],L+1,y+3.9,18+i*.6,R-1,y+3.9,18+i*.6,.17);
    room('service',service,L,0,R-L,D);
  }

  for(const [i,f] of plans.entries()){
    const y=f.y,next=levels[i+1],h=(next??H)-y;
    const auditorium=!north&&i===5,food=!north&&i===1,main=auditorium?forum:food?cafe:i===0?lobby:office;
    const room=(id,name,x,z,w,d,kind='room')=>f.rooms.push({id,name,x,z,w,d,kind});
    const status=(id,name,x,z)=>f.features.push({id,name,x,z,kind:'desk',to:[]});
    // Stack a return stair and lift on a single core. No horizontal face
    // crosses the cabin or either run, even between distant floors.
    const edge=i?front:0,left=i?L:groundLeft;
    function plate(y){
      function fill(a,b,z,Z){
        if(b>a&&Z>z)slab((a+b)/2,y,(z+Z)/2,b-a,Z-z);
      }
      if(i===1){
        const {x,z,width}=overlookBay;
        fill(left,R,edge,z);
        fill(left,R,z+5.4,9);
        fill(left,x,z,z+5.4);
        fill(x+width,R,z,z+5.4);
        skyTable(f);
      }else fill(left,R,edge,9);
      if(!i&&!north)fill(returnX,R,-recess,0);
      if(!i&&north){
        slab((left+R)/2,y,16.65,R-left,3.3);
        slab((L-5.4)/2,y,(D+18.3)/2,-5.4-L,D-18.3);
        wall((R-5.4)/2,y,18.3,R+5.4,h,.1,null);
        wall(-5.4,y,(D+18.3)/2,.1,h,D-18.3,null);
      }else slab((left+R)/2,y,(D+15)/2,R-left,D-15);
      slab((left-6.6)/2,y,12,-6.6-left,6);
      slab(-5.1,y,13.275,3,3.45);
      slab((R+3)/2,y,12,R-3,6);
      slab(1.5,y,13.8,3,2.4);
      slab(1.5,y,12.075,3,1.05);
    }
    plate(y);
    if(!i)slab(-1.8,0,12,3.6,6);
    if(next){
    // Register the clear perimeter as collision only. Glass belongs to the shell.
    const perimeter=(x,y,z,w,h,d)=>wall(x,y,z,w,h,d,null);
    f.glazingLines.push([left,edge,left,D],[left,D,R,D]);
    const link=links.find(p=>p.i===i);
    if(link){
      const {ring}=link;
      f.rooms.push({...link.room,id:'bridge',name:t('third.bridge','Skybridge'),kind:'passage'});
      const ends=north?[ring[0][0],ring[1][0]]:[ring[2][1],ring[3][1]];
      const lo=Math.min(...ends),hi=Math.max(...ends),middle=(lo+hi)/2;
      f.doors.push(north?[middle,0,hi-lo,0]:[R,middle,0,hi-lo]);
      for(const [a,b] of [[0,3],[1,2]])f.glazingLines.push([...ring[a],...ring[b]]);
      if(north){
        f.glazingLines.push([L,0,lo,0],[hi,0,R,0]);
        perimeter((L+lo)/2,y,.05,lo-L,h,.1);
        perimeter((hi+R)/2,y,.05,R-hi,h,.1);
      }else{
        f.glazingLines.push([R,edge,R,lo],[R,hi,R,D]);
        if(lo>edge)perimeter(R,y,(edge+lo)/2,.16,h,lo-edge);
        perimeter(R,y,(D+hi)/2,.16,h,D-hi);
      }
    }
    perimeter(left,y,(D+edge)/2,.16,h,D-edge);
    const endEdge=!north&&!i?-recess:edge;
    if(north||!link)perimeter(R,y,(D+endEdge)/2,.16,h,D-endEdge);
    perimeter((left+R)/2,y,D,R-left,h,.16);
    if(i&&!(north&&link))perimeter((left+R)/2,y,edge+.05,R-left,h,.1);
    if(!i){
      let start=left;
      for(const axis of entry.officeTwin?[entry.officeTwin.v,0]:[0]){
        wall((start+axis-half)/2,0,.06,axis-half-start,h,.12,null);
        wall(axis,3.105,.06,2*half,h-3.105,.12,null);
        f.features.push({id:axis?entry.officeTwin.id:building,kind:'exit',name:north?'Pierpoint Lane':'Third Street',x:axis,z:0,outdoors:true,publicEntry:true,to:[]});
        f.doors.push([axis,0,half*2,0]);
        f.glazingLines.push([start,0,axis-half,0]);
        start=axis+half;
      }
      if(!north){
        perimeter(returnX,y,-recess/2,.12,h,recess);
        perimeter((returnX+R)/2,y,-recess,R-returnX,h,.12);
        f.glazingLines.push([start,0,returnX,0],[returnX,0,returnX,-recess],[returnX,-recess,R,-recess]);
        room('frontage',lobby,returnX,-recess,R-returnX,recess);
      }else f.glazingLines.push([start,0,R,0]);
    }
    if(i&&!(north&&link))f.glazingLines.push([left,edge,R,edge]);
    if(north||!link)f.glazingLines.push([R,endEdge,R,D]);
    }
    room('stair',stairs,-3.6,9,3.6,6,'stairs');
    const stair={id:building+'-stairs',kind:'stairs',name:stairs,x:-1.8,z:9,
      to:[ids[i-1],ids[i+1]].filter(Boolean),flights:[]};
    f.features.push(stair,{id:building+'-lift',kind:'lift',name:liftName,x:1.5,z:9,
      liftDir:-1,shaftClear:true,to:ids.filter(id=>id!==f.id)});
    f.features.push({id:building+'-lift-east',kind:'lift',name:liftName,x:-5.1,z:9,
      liftDir:-1,shaftClear:true,to:ids.filter(id=>id!==f.id)});
    for(const x of [-3.6,0])wall(x,y,12,.11,h,6,oak);
    wall(-1.8,y,15,3.6,h,.1,oak);
    wall(-1.8,y,11.1,.1,h,4.2,steel);
    if(!i||!next)wall(!i?-.9:-2.7,y,9,1.8,1.05,.1,steel);
    if(next){
      const rise=h/2;
      stair.flights.push({to:ids[i+1],runs:[[-2.7,9,-2.7,13.2,1.8,rise],[-.9,13.2,-.9,9,1.8,rise]]});
      slab(-1.8,y+rise,14.1,3.6,1.8);
      turns.push(y+rise);
      for(const x of [-3.43,-.17]){
        rod(oak,x,y+.96+(x<-1?0:h),9,x,y+.96+rise,13.2,.053);
      }
    }
    if(i>=plant){plantFloor(f,i>plant);continue}
    const suiteNames=!i?[service,storage,lab,wc,copy,meeting]:food?[kitchen,storage,wc,kitchen,wellness,lounge]:
      [meeting,i%2?library:lab,wc,i%3?wellness:copy,i%2?studio:focus,i%2?lounge:library];
    if(i===2)suiteNames[1]=kitchen;
    for(let n=0;n<6;n++)fitSuite(f,A+n*(B-A)/6,D-6.4,(B-A)/6,6.25,suiteNames[n],n);
    if(!i){
      if(!north){
        // Keep adjacent tenants independent even when the office is active.
        for(const [x,z,w,d] of entry.shops??[]){
          solid(null,x+w/2,0,z+d/2,w,3.86,d);
          f.footprints.push({kind:'fixture',points:[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]});
        }
      }
      room('coffee',coffee,north?-17:9,0,8,8);
      const x=north?-13:13;
      counter(f,x,5,6);status('bar',coffee,x,5);
      draw(steel,x,1.37,5,1.22,.57,.64);
      for(let k=0;k<6;k++)rod(cream,x+1+.22*k,1.08,4.83,x+1+.22*k,1.22,4.83,.078);
      receptionDesks(f);
      const bench=north?-10:6.5;
      solid(blue,bench,0,3.7,.85,.51,3.6);
      draw(oak,bench+.39,.81,3.7,.12,.76,3.6);
      seats.push({x:-3.7,y:0,z:bench,yaw:Math.PI,width:3.25,height:.51});
      const x0=north?-49:27;
      if(!north)for(let k=0;k<31;k++){
        const a=k*.068-.9;
        draw(k%3?steel:'#abaea1',21-3*Math.cos(a),2,9+7*Math.sin(a),.19,3.98,.21);
      }
      const shift=north?0:4;
      room('events',events,x0,1+shift,20,16);
      solid(walnut,x0+10,0,3+shift,14,.32,3);
      draw(steel,x0+10,2.06,1.36+shift,8,3.32,.14);
      for(let k=0;k<5;k++)for(const s of [-1,1]){
        const a=x0+10+s*4,z=6+shift+k*1.95;
        solid(blue,a,0,z,5.9,.47,.65);
        draw(walnut,a,.71,z+.29,5.9,.55,.09);
      }
      for(const a of north?[-23,-18,-12]:[19,52,59])for(const z of [10,15,20])table(f,a,z,false);
    }else if(food){
      room('pizza',oven,1,17,10,6);
      dining(f);
    }else if(auditorium){
      room('gathering',lounge,4,1,15,28);
      room('stage',forum,20,1,29,29);
      room('winter',garden,50,1,15,29);
      counter(f,10,8,9);counter(f,11,13,4);
      solid(walnut,34,y,26,21,.29,5);
      draw(steel,34,y+2.1,28,14,3,.23);
      draw('#89b2b5',34,y+2.1,27.86,13.4,2.66,.04);
      for(const x of [20,48]){
        for(let j=0;j<9;j++)wall(x,y,3+j*3,.14,h,.14,steel);
        for(const z of [4,14,24])solid(oak,x,y,z,.3,.83,6);
      }
      for(let j=0;j<9;j++)for(const a of [25,34,43])for(let k=-2;k<=2;k++){
        const x=a+k*1.27,z=5+j*1.88;
        solid(j%2?blue:'#435b58',x,y+.39,z,.75,.12,.58);
        draw(walnut,x,y+.72,z-.27,.74,.56,.1);
        draw(steel,x,y+.2,z,.22,.4,.22);
      }
      for(let j=0;j<5;j++){
        table(f,55,4+j*5,false);
        solid(oak,62,y,4+j*5,2,.79,3.7);
        for(let k=-5;k<=5;k++)rod(k%2?'#456e57':'#91a364',62,y+.79,4+j*5+k*.26,
          62+Math.sin(k)*.65,y+1.52+.46*Math.cos(k),4+j*5+k*.27,.14);
      }
    }else{
      const a=north?-6:4;
      room('solarium',garden,a-1.55,16,3.1,5.2);
      solid(oak,a,y,20.4,3,.64,1);
      for(let j=-5;j<=5;j++)rod(j%2?'#3f7653':'#679658',a+j*.24,y+.64,20.4,
        a+j*.26,y+1.35+.3*Math.sin(j),20.4+.23*Math.cos(j),.085);
      solid(blue,a,y,19.55,3,.46,.68);
      const cols=north?[-48,-41,-34,-27,-20,-13]:[8,16,24,32,40,48,56,63];
      for(const x of cols)for(const z of north?[5,11,17]:[5,12,19,26]){
        if((cols.indexOf(x)+i)%5===0&&z===5){
          counter(f,x,z,3.7);
          draw(steel,x,1.36+y,z,.88,.56,.55);
          status('coffee-'+x,coffee,x,z);
        }else if((cols.indexOf(x)+2*i)%4===1&&z>10){
          solid(i%2?blue:'#7d6255',x,y,z,3,.48,.8);
          draw(oak,x,y+.74,z+.35,3,.58,.12);
          rod(steel,x,y,z-1.4,x,y+.56,z-1.4,.1);
          rod(cream,x,y+.56,z-1.4,x,y+.64,z-1.4,.62);
        }else table(f,x,z,true);
      }
    }
    // Exposed services, transverse beams and the open team porches.
    for(const z of north?[7.9,19.4]:[7.9,16,23,29.5]){
      draw('#d5d2c9',(A+B)/2,y+h-.38,z,B-A,.44,.36);
      rod('#b0b8b6',A,y+h-.62,z+.56,B,y+h-.62,z+.56,.16);
      for(let x=A+2;x<B;x+=5)draw(steel,x,y+h-.45,z+.56,.065,.68,.42);
    }
    if(i&&!food&&!auditorium){
      for(let x=A+1.5;x<B-1;x+=15){
        const z=north?8.25:15.45;
        solid(steel,x,y,z,.52,h,.52);
        draw(walnut,x,y+1.06,z,.56,2.12,.56);
        draw('#d0b285',x,y+2.2,z,.58,.13,.58);
        solid(oak,x+1.4,y,z,2.22,.74,.66);
        for(let j=0;j<10;j++){
          const a=x+.45+j*.21;
          rod(j%2?'#4c7055':'#73995b',a,y+.74,z,a+.14*Math.sin(j),y+1.16+.17*Math.cos(j),z+.13*Math.sin(j),.085);
        }
        solid(blue,x+1.4,y,z-.69,2.22,.44,.7);
      }
    }
    // Keep the primary walking line clear on both sides of the central core.
    for(let x=L+4;x<R-2;x+=8)for(let z=3;z<D-6;z+=9)lamp(f,x,z);
    if(!i&&north){
      room('main',main,L,0,R-L,18.3);
      room('rear',main,L,18.3,-5.4-L,D-18.3);
    }else room('main',main,left,edge,R-left,D-edge);
  }
  const circulation=buildCirculation(plans,{slab:tread,wall,covered:(_,r)=>r.id==='bridge'});
  const shaft=new T.Group();
  shaft.rotation.y=-Math.PI/2;parent.add(shaft);
  const lift=installLifts({T,root:shaft,base:0,plans,zone(){},wall,
    box:(x,y,z,w,h,d,c)=>draw(c,x,y,z,w,h,d),
    liftBanks:[{id:building+'-lift',name:liftName,xs:[1.5,-5.1],z:9,dir:-1,levels:ids}]});
  mountBoxes();
  const mesh=kit.mesh(parent),strip=bulbs.mesh(parent);
  mesh.userData.detailTier=strip.userData.detailTier=1;
  strip.material.emissive.set('#ffe3b7');strip.material.emissiveIntensity=.76;
  strip.userData.lightSource=true;strip.userData.components=fixtures;
  const light=new PointLight('#fff1dc',21,8,2);
  light.position.set(-3.6,3.4,0);parent.add(light);
  const closest=y=>plans.reduce((a,b)=>Math.abs(b.y-y)<Math.abs(a.y-y)?b:a);
  const label=(f,x,z)=>f.rooms.find(r=>roomContains(r,x,z))?.name??name;
  // Each street door can preload its own contact index. Only the active
  // visit owns the moving gates, even if another entrance loads later.
  let activeGates;
  function visit(base,floor,contact){
    // Contact strips follow each glass side. Use one set for both
    // entrances. The clipped floor never supports feet over open air.
    if(north)for(const {ring,room,y} of links){
      for(const [a,b] of [[0,3],[1,2]]){
        const [x,z]=ring[a],[X,Z]=ring[b];
        contact(-(z+Z)/2,y+1.9,(x+X)/2,Math.hypot(X-x,Z-z),3.8,.15,'smooth',Math.atan2(X-x,Z-z));
      }
      const {x,z,w,d}=room;
      contact(-z-d/2,y-.09,x+w/2,d,.18,w,'floor',0,room);
      contact(-z-d/2,y+3.76,x+w/2,d,.16,w,'smooth',0,room);
    }
    const bind=lift.prepareBind((x,z)=>contact(-z,1.28,x,.12,2.56,1.57),base);
    return {dimensions:{depth:D,half:Math.max(-L,R),ceiling:H},totalHeight:H,seats,roofExit:true,
      extendsRoom:(u,v,h=G.player.pos.y)=>!north&&h<base+H&&u>=0&&v<=R&&
        (h>=base+levels[1]-.22?u<=-front&&v>=L:u<=recess&&v>=returnX),
      contains:(u,v,h=G.player.pos.y)=>v>=(h<base+4.7?groundLeft:L)&&v<=R&&u>=-D&&!(north&&v> -5.4&&u< -18.3&&h<base+4.7),sillDistance:v=>entry.officeTwin?Math.min(Math.abs(v),Math.abs(v-entry.officeTwin.v)):Math.abs(v),
      floorAt(u,v,h=base){
        const y=h-base,z=-u;
        const car=lift.surface(v,z,undefined,y);
        if(car!=null)return floor+car;
        if(v>=-3.6&&v<=0&&z>=13.2&&z<=15){
          const turn=turns.find(a=>Math.abs(a-y)<1.4);
          if(turn!=null)return floor+turn;
        }
        const ramp=circulation.surface(v,z,y);
        if(ramp!=null)return floor+ramp;
        // Falling or jumping must not snap to the next storey halfway up.
        for(let i=levels.length-1;i>0;i--)if(levels[i]<=y+.18)return floor+levels[i];
        return floor;
      },
      track(u,v,h,inside){
        this.openAir=this.underSky(u,v,h);
        if(activeGates!==bind){bind();activeGates=bind}
        lift.tick(v,-u,h-base,inside);
      },
      underSky(u,v,h){return h>=base+levels.at(-1)-.15&&(v< -7||v>3.4||-u<5.6||-u>15.6)},
      roomName(u,v,h=base){const f=closest(h-base);return name+' · '+f.floorLabel+' · '+label(f,v,-u)},
      mapAt(u,v,h){
        const f=lift.ridingFrom(v,-u)??closest(h-base);
        return {name,plans,id:f.id,x:v,z:-u,room:label(f,v,-u),outline:true,circulation,liftStops:lift.stops};
      }};
  }
  return {blocks,mesh,visit,lift,links,north,checkIns,menus,officeLevels:Object.fromEntries(plans.map(f=>[f.id,f.y]))};
}

// Foundry Square IV's photographed lobby, fitted to the existing game bay.
// Manager gallery 191749469 and 192140270. Furniture offsets estimated.
// u points outside, v follows the glazing. The facade owns every pane.
function foundryReception(group,half,height,axes){
  const dual=axes.length===2,low=dual?-6:-4,span=4-low,mid=(4+low)/2;
  const kit=miniature(),lights=miniature(),blocks=[],seats=[],H=3.75;
  const metal='#afb6b7',ink='#40444a',warm='#fff2cf';
  const contact=(x,y,z,w,h,d)=>blocks.push([x,y,z,w,h,d]);
  // Stone joints and the flush entrance mat are part of the slab itself.
  for(let i=0;i<8;i++)for(let j=low+4;j<8;j++){
    const mat=i<2&&axes.some(axis=>Math.abs(j-3.5-axis)<2);
    kit.box(mat?'#34353b':(i+j)%2?'#56504c':'#5b5551',-i-.5,-.06,j-3.5,1,.12,1);
  }
  kit.box('#e8e2d7',-4,H+.06,mid,8,.12,span);
  contact(-4,H+.06,mid,8,.12,span);
  kit.box('#bebfb0',-7.99,H/2,mid,.14,H,span-.16);
  contact(-7.99,H/2,mid,.14,H,span-.16);
  for(const side of [-1,1]){
    const wall=side<0?low:4;
    kit.box(side<0?'#814431':'#d7d1c5',-4,H/2,wall,8,H,.16);
    contact(-4,H/2,wall,8,H,.16);
    // Suspended louvres, slim carriers and warm pendant lights.
    for(let i=0;i<11;i++)kit.box('#727372',-4,3.58,side*(1.59+i*.105),6.8,.065,.056);
    for(let i=0;i<4;i++){
      const x=-1.55-i*1.63,z=side*1.34;
      kit.box(ink,x,3.63,side*2.12,.06,.06,1.72);
      kit.rod(ink,[x,H,z],[x,3.17,z],.015);
      kit.box(metal,x,3.18,z,.32,.1,.32);
      lights.box(warm,x,3.116,z,.29,.03,.29);
    }
  }
  let start=low;
  for(const v of axes.slice().reverse()){
    contact(-.045,H/2,(start+v-half)/2,.09,H,v-half-start);
    contact(-.045,(H+height)/2,v,.09,H-height,2*half);
    start=v+half;
  }
  contact(-.045,H/2,(start+4)/2,.09,H,4-start);
  for(let j=0;j<8;j++)for(let k=0;k<3;k++)
    kit.box(j%2?'#96503a':'#904b38',-j-.5,.625+k*1.25,low+.098,.989,1.236,.036);
  // Brushed metal curved desk with a recessed plinth and narrow top.
  const desk=-2.37;
  for(let i=0;i<7;i++){
    const x=desk+(i-3)*.32,front=-1.47-.058*(i-3)**2,d=front+2.95,z=front-d/2;
    kit.box(ink,x,.1,z,.32,.2,d-.09);
    kit.box(i%2?'#b2b6ba':'#bec0c1',x,.61,z,.32,.82,d-.04);
    kit.box('#e9e5dc',x,1.055,z,.32,.07,d);
    contact(x,.545,z,.32,1.09,d);
  }
  kit.box(ink,desk,1.19,-2.24,.08,.2,.08);
  kit.box(ink,desk,1.38,-2.24,.47,.28,.05);
  contact(desk,1.305,-2.24,.47,.43,.08);
  // Four red lounge chairs flank the pedestal table on green carpet.
  // Centre the loose seating between the two through paths.
  const table=dual?-2.04:-2.21;
  kit.box('#536445',-5.77,.009,table,3.24,.018,3.27);
  for(const side of [-1,1])for(const x of [-6.47,-5.07]){
    const z=table+side*(dual?1.07:1.20);
    kit.box(ink,x,.12,z,.55,.2,.55);
    kit.box('#b01d39',x,.31,z,.92,.21,.84);
    kit.box('#dd2544',x,.456,z,.85,.1,.72);
    kit.box('#c41b37',x,.655,z+side*.35,.92,.52,.14);
    contact(x,.253,z,.92,.506,.84);
    contact(x,.71,z+side*.35,.92,.409,.14);
    seats.push({x,y:0,z:z-side*.09,yaw:side<0?0:Math.PI,width:.85,height:.506});
  }
  kit.rod(metal,[-5.77,.02,table],[-5.77,.46,table],.065);
  kit.rod('#efebe3',[-5.77,.46,table],[-5.77,.51,table],.44);
  contact(-5.77,.255,table,.88,.51,.88);
  const strip=lights.mesh(group);
  strip.material.emissive.set(warm);strip.material.emissiveIntensity=1.2;
  strip.userData.lightSource=true;strip.userData.detailTier=1;
  strip.userData.components=[-1,1].flatMap(side=>[0,1,2,3].map(i=>({
    id:'sf-foundry-iv/lobby/'+side+'/'+i,glass:false,lightSource:true,scope:'indoor',
    kind:'lamp',control:'always',color:warm,position:[-1.55-i*1.63,3.116,side*1.34],estimated:true
  })));
  return {mesh:kit.mesh(group),blocks,seats,mid,span,low};
}

function reception(origin,floor,site,yaw,pair,half,height,third,fitted,axes){
  const group=new Group(),store=createStore();
  const [x,z]=site(0),base=origin.y+floor;
  group.position.set(origin.x+x,base,origin.z+z);
  group.rotation.y=yaw;
  group.name=pair.name+' · Lobby';
  const {blocks}=fitted;
  function contact(u,y,v,w,h,d,kind='smooth',angle=0,region){
    const [a,b]=site(u,v);
    const q=box(origin.x+a,origin.z+b,w/2,d/2,yaw+angle,base+y-h/2,base+y+h/2,kind,{noGrip:true,fixedDeck:kind==='floor'});
    if(region){
      const c=q.c,s=q.s;
      q.footprint=(X,Z)=>roomContains(region,v+(X-q.x)*s+(Z-q.z)*c,-u-(X-q.x)*c+(Z-q.z)*s);
      // footprint() first rejects against world-aligned extents.
      const rx=Math.abs(c)*q.hx+Math.abs(s)*q.hz,rz=Math.abs(s)*q.hx+Math.abs(c)*q.hz;
      q.hx=rx;q.hz=rz;q.c=1;q.s=0;
    }
    return store.add(q);
  }
  for(const block of blocks)contact(...block);
  if(!third)contact(-4,-.06,fitted.mid??0,8,.12,fitted.span??8,'floor');
  let travel=0;
  const contacts=axes.flatMap(axis=>[-1,1].map(sign=>{
    const [a,b]=site(0,axis+sign*half/2);
    return store.add(box(origin.x+a,origin.z+b,.047,half/2,
      yaw,base,base+height,'smooth',{noGrip:true,sweepRadius:2.6}));
  }));
  function setEntranceProgress(t){
    travel=t;
    contacts.forEach((q,i)=>{
      const sign=i%2?1:-1,angle=sign*t*Math.PI/2;
      pair.children[i].rotation.y=angle;
      pair.children[i].updateMatrix();
      q.c=Math.cos(yaw+angle);q.s=Math.sin(yaw+angle);
      const [a,b]=site(-sign*Math.sin(angle)*half/2,axes[i>>1]+sign*half*(1-Math.cos(angle)/2));
      q.x=origin.x+a;q.z=origin.z+b;
    });
  }

  return {group,store,floor,roomName:()=>third?'1515 Third · Lobby':'500 Howard · Lobby',
    ...(!third&&officeMap(base,half,height,blocks,()=>travel,fitted.seats,axes,fitted.low)),
    ...(axes.length===2?{
      contains:(u,v)=>v>=fitted.low-.1&&v<=4.1,
      sillDistance:v=>Math.min(Math.abs(v),Math.abs(v-axes[1]))
    }:{}),
    solids:createSolids([store]),floorAt:()=>floor,sweepEntry:true,
    ...fitted.visit?.(base,floor,contact),
    setEntranceProgress,bindShopDoor(place){
      const posts=(fitted.checkIns??[]).map(desk=>{
        const [x,z]=site(-desk.z,desk.x);
        return {id:desk.id,kind:'desk',label:'OpenAI',prompt:desk.prompt,
          x:origin.x+x,y:base,z:origin.z+z,radius:.34,
          get enabled(){return !!place.inside&&Math.abs(G.player.pos.y-base)<1.25},
          use(){
            const pass=t('third.pass','Visitor pass');
            for(const post of posts)if(post.kind==='desk')post.prompt=pass;
            for(const station of fitted.checkIns)station.badge.visible=station===desk;
            emit('toast',{kind:'info',text:fitted.north?
              t('third.northPass','OpenAI visitor pass · 1455 Third. Take the elevator to F4 or F6 for the skybridges.'):
              t('third.southPass','OpenAI visitor pass · 1515 Third. The black table is on the glass floor by the F2 street windows.')});
            return true;
          }};
      });
      for(const menu of fitted.menus??[]){
        const [x,z]=site(-menu.z,menu.x);
        posts.push({id:menu.id,kind:'menu',label:menu.title,prompt:menu.prompt??t('third.menu','Read menu'),
          x:origin.x+x,y:base+menu.y,z:origin.z+z,radius:menu.prompt ? .32 : 1.35,
          get enabled(){return !!place.inside&&Math.abs(G.player.pos.y-this.y)<1.25},
          use(){emit('toast',{kind:'info',text:menu.title+' · '+menu.dish});return true}});
      }
      G.interactables.push(...posts);
      return ()=>{
        for(const station of fitted.checkIns??[])station.badge.visible=false;
        for(const post of posts){
          const i=G.interactables.indexOf(post);
          if(i>=0)G.interactables.splice(i,1);
          if(G.focus===post)G.focus=null;
        }
        setEntranceProgress(0);
      };
    },
    dispose(){fitted.lift?.dispose();group.removeFromParent()}};
}

// Only the playable arrival bay. No implied access to tenant floors.
function officeMap(base,half,height,blocks,travel,chairs,axes,low=-4){
  const building=chairs?'sf-foundry-iv':'sf-third-1515';
  const plans=[{building,id:'G',floorLabel:'G',revision:axes.length===2?3:2,y:0,
    estimated:true,partial:true,source:chairs?
      'https://500howard.buildingengines.com/geofire/BDPW?conid=2520978593&id_client_site_rel=0&id_site=145755250':
      'https://rmw.com/projects/uber-hq/',
    rooms:[{id:'reception',name:'Lobby',kind:'room',x:low,z:0,w:4-low,d:8}],
    features:[{id:building,kind:'exit',name:chairs?'Foundry Square':'Third Street',x:0,z:0,
      outdoors:true,publicEntry:true,to:[]}],
    doors:[[0,0,2*half,0]],footprints:[],furniture:[],
    windows:[]}]; // The map's fixed z=-1 window strip is outside this room.
  if(chairs){
    const f=plans[0];
    f.glazingLines=[[half,0,4,0]];
    if(axes.length===2){
      const x=axes[1];
      f.glazingLines.push([low,0,x-half,0],[x+half,0,-half,0]);
      f.features.push({...f.features[0],id:building+'-return',x});
      f.doors.push([x,0,half*2,0]);
    }else f.glazingLines.push([low,0,-half,0]);
    plans[0].features.push({id:'desk',kind:'desk',name:'Reception',x:-.8,z:2.37,to:[]},
      {id:'lounge',kind:'seat',name:'Lounge',x:-.08,z:5.77,to:[]});
  }
  const fixed=blocks.map(([u,y,v,w,h,d])=>[v,y-h/2,-u,d,h,w]);
  // One footprint per furniture base. The counter top and cushion
  // occupy the same map area as their supports.
  for(const [x,y,z,w,h,d] of fixed){
    if(y>.001||h>1.2)continue;
    const a=w/2,b=d/2;
    plans[0].footprints.push({kind:'furniture',points:[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]]});
  }
  function obstacles(t){
    const rows=fixed.slice(),c=Math.cos(t*Math.PI/2),s=Math.sin(t*Math.PI/2),step=half/8;
    for(const axis of axes)for(const side of [-1,1])for(let i=0;i<8;i++){
      const r=(i+.5)*step;
      rows.push([axis+side*(half-r*c),0,r*s,c*step+s*.094,height,s*step+c*.094]);
    }
    return rows;
  }
  return {seats:chairs??[{x:-3,y:0,z:-3.075,yaw:0,width:2.76,height:.62}],
    mapAt(u,v,y){
    if(u>0||u< -8||v<low||v>4||y<base-.15||y>=base+3.75)return;
    return {name:chairs?'Anthropic':'1515 Third',plans,id:'G',room:'Lobby',x:v,z:-u,
      obstacles:obstacles(travel()),reviewObstacles:()=>obstacles(1)};
  }};
}
