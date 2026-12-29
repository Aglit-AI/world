// Playable reception spaces in the game. The façades supply the real sill,
// address and glass dimensions. No private floors or tenant layouts.
import {Group} from 'three';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';

export function officePair(parent,entry,floor,third){
  const half=third ? .96:1.15,height=third?3.105:3.37;
  const frame=third?'#384449':'#bcd1d5',pull=third?'#ccb495':'#fff0cf';
  const pair=new Group();
  pair.position.set(entry.x,floor,entry.z);
  pair.rotation.y=entry.normal-Math.PI/2;
  pair.name=entry.id+' entrance';
  for(const sign of [-1,1]){
    const hinge=new Group(),kit=miniature(),glass=miniature();
    hinge.position.z=sign*half;
    pair.add(hinge);
    const mid=-sign*half/2;
    for(const edge of [-1,1]){
      kit.box(frame,0,height/2,mid+edge*(half/2-.027),.09,height,.05);
      kit.box(frame,0,height/2+edge*(height/2-.051),mid,.09,.1,half-.006);
      const handle=-sign*(half-.16);
      kit.box(pull,edge*.14,1.14,handle,.045,.85,.045);
      for(const y of [.77,1.51])kit.box(frame,edge*.075,y,handle,.15,.04,.04);
    }
    const mesh=kit.mesh(hinge);
    mesh.userData.detailTier=1;
    glass.surface(1,1,(u,v)=>[0,height/2+(height-.2)*(v-.5),mid+(u-.5)*(half-.1),'#92b9c4'],false);
    const pane=sheet(glass,hinge,[{id:entry.id+'/leaf/'+sign,glass:true,lightSource:false,
      first:0,count:6,collision:'moving-leaf',estimated:true}]);
    pane.userData.glazing.evidence=entry.id;
    pane.userData.detailTier=1;
  }
  // Visible through the fixed lites even with no pilot visit. The district
  // owns this mesh alongside the two hinges. A visit owns only its contacts.
  const fitted=third?fitReception(pair,half,height,true):null;
  parent.add(pair);
  // Bind each mounted pair to its own room. Re-streaming the block cannot
  // redirect the old room's release callback to a new pair.
  return {...entry,length:2*half,officeLobby:true,y:floor,glazedEntry:true,
    createLobby:(origin,y,site,yaw)=>reception(origin,y,site,yaw,pair,half,height,third,fitted)};
}

function fitReception(group,half,height,third){
  const kit=miniature(),blocks=[];
  const wood=third?'#aa744d':'#6c473b',stone=third?'#dfd8c9':'#bebcb7';
  const accent=third?'#236f68':'#984936',ink='#28373e',cream='#fff0d3';
  function piece(color,u,y,v,w,h,d){
    if(color)kit.box(color,u,y,v,w,h,d);
    blocks.push([u,y,v,w,h,d]);
  }
  const H=3.75;
  kit.box(stone,-4,-.06,0,8,.12,8);
  piece(cream,-4,H+.06,0,8,.12,8);
  piece(wood,-8,H/2,0,.16,H,8);
  for(const s of [-1,1]){
    piece(stone,-4,H/2,s*4,8,H,.16);
    piece(third?null:ink,-.08,H/2,s*(4+half)/2,.14,H,4-half);
    for(let j=0;j<4;j++)kit.box(cream,-1-j*1.9,H-.045,s*1.75,1.38,.08,.18);
  }
  piece(third?null:ink,-.08,(H+height)/2,0,.14,H-height,2*half);
  // Fluted back wall, inlaid relief of the bay, reception counter and bench.
  for(let j=-22;j<=22;j++)kit.box(wood,-7.88,1.87,j*.17,.09,3.74,.075);
  if(!third)kit.box(ink,-7.79,2.14,0,.09,1.68,4.44);
  if(!third)for(let j=-18;j<=18;j++){
    const h=.49+.22*Math.cos(j*.35)+.14*Math.sin(j*.74);
    kit.box(j%4?accent:cream,-7.72,1.57+h/2,j*.11,.06,h,.09);
  }
  piece(wood,-5.7,.51,.52,.93,1.02,3.4);
  piece(cream,-5.7,1.06,.52,1.02,.08,3.54);
  kit.box(ink,-5.7,1.28,1.21,.09,.36,.6);
  piece(wood,-3,.23,-3.37,2.78,.46,.85);
  kit.box(accent,-3,.54,-3.37,2.76,.16,.82);
  kit.box(accent,-3,.82,-3.74,2.77,.58,.16);
  for(const u of [-6.65,-2.1]){
    piece(ink,u,.34,3.25,.68,.68,.68);
    for(let i=0;i<9;i++)kit.box(i%2?'#477652':'#659461',u+.24*Math.cos(i*2),.96+i*.045,
      3.25+.24*Math.sin(i*2),.12,.65+i*.09,.13);
  }
  return {mesh:kit.mesh(group),blocks};
}

function reception(origin,floor,site,yaw,pair,half,height,third,fitted){
  const group=new Group(),store=createStore();
  const [x,z]=site(0),base=origin.y+floor;
  group.position.set(origin.x+x,base,origin.z+z);
  group.rotation.y=yaw;
  group.name=pair.name+' · Lobby';
  const {mesh,blocks}=fitted??fitReception(group,half,height,false);
  for(const [u,y,v,w,h,d] of blocks){
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,base+y-h/2,base+y+h/2,'smooth'));
  }
  let travel=0;
  const contacts=[-1,1].map(()=>store.add(box(group.position.x,group.position.z,.047,half/2,
    yaw,base,base+height,'smooth',{noGrip:true,sweepRadius:2.6})));
  function setEntranceProgress(t){
    travel=t;
    contacts.forEach((q,i)=>{
      const sign=i?1:-1,angle=sign*t*Math.PI/2;
      pair.children[i].rotation.y=angle;
      q.c=Math.cos(yaw+angle);q.s=Math.sin(yaw+angle);
      const [a,b]=site(-sign*Math.sin(angle)*half/2,sign*half*(1-Math.cos(angle)/2));
      q.x=origin.x+a;q.z=origin.z+b;
    });
  }
  // Initialize collision without disturbing another active visit.
  contacts.forEach((q,i)=>{
    const [a,b]=site(0,(i?1:-1)*half/2);
    q.x=origin.x+a;q.z=origin.z+b;
  });
  return {group,store,floor,roomName:()=>third?'1515 Third · Lobby':'500 Howard · Lobby',
    ...(third?thirdMap(base,half,height,blocks,()=>travel):{}),
    solids:createSolids([store]),floorAt:()=>floor,sweepEntry:true,
    setEntranceProgress,bindShopDoor:()=>()=>setEntranceProgress(0),
    dispose(){group.removeFromParent();if(!fitted){mesh.geometry.dispose();mesh.material.dispose()}}};
}

// One inferred game room only. Ground entry and opaque address panel
// follow laneElevation. No tenant circulation inferred from older photos.
function thirdMap(base,half,height,blocks,travel){
  const plans=[{building:'sf-third-1515',id:'G',floorLabel:'G',revision:1,y:0,
    estimated:true,partial:true,source:'https://rmw.com/projects/uber-hq/',
    rooms:[{id:'reception',name:'Lobby',kind:'room',x:-4,z:0,w:8,d:8}],
    features:[{id:'sf-third-1515',kind:'exit',name:'Third Street',x:0,z:0,
      outdoors:true,publicEntry:true,to:[]}],
    doors:[[0,0,2*half,0]],footprints:[],furniture:[],
    windows:[[-3.14,0,1.72,0],[-(1.1+half)/2,0,1.1-half,0],[(4+half)/2,0,4-half,0]]}];
  const fixed=blocks.map(([u,y,v,w,h,d])=>[v,y-h/2,-u,d,h,w]);
  function obstacles(t){
    const rows=fixed.slice(),c=Math.cos(t*Math.PI/2),s=Math.sin(t*Math.PI/2),step=half/8;
    for(const side of [-1,1])for(let i=0;i<8;i++){
      const r=(i+.5)*step;
      rows.push([side*(half-r*c),0,r*s,c*step+s*.094,height,s*step+c*.094]);
    }
    return rows;
  }
  return {seats:[{x:-3,y:0,z:-3.25,yaw:0,width:2.76,height:.62}],
    mapAt(u,v,y){
    if(u>0||u< -8||Math.abs(v)>4||y<base-.15||y>=base+3.75)return;
    return {name:'1515 Third',plans,id:'G',room:'Lobby',x:v,z:-u,
      obstacles:obstacles(travel()),reviewObstacles:()=>obstacles(1)};
  }};
}
