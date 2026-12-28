// Berkeley public arrivals. Coordinates in district metres. Match a drawn
// entrance, never the nearest map pin. Local +X faces back out of the door.
import * as T from 'three';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
const sites=[
 ['Evans Hall',-20.8,-168.6,'5-west','#795842','#2d4947','grid'],
 ['McCone Hall',-155.2,-192.7,'56-south','#9e724b','#456359','strata'],
 ['Earl F. Cheit Hall',304.55,33.55,'120-court','#925535','#2e4f69','case'],
 ['Chou Hall (North Academic Building)',320.75,-22.35,'94-court','#b47a46','#464444','fins'],
 ['Campbell Hall',65.52,-121.03,'15-north','#a35534','#233351','orbit'],
 ['Physics North & Physics South',23.9,-67.5,'16-north','#906042','#365861','wave'],
 ['Physics North & Physics South',103.7,-38.8,'16-south','#885332','#5c4855','spectrum']
];
const tiles=new Map();
function finish(kind){
  if(tiles.has(kind))return tiles.get(kind);
  const data=new Uint8Array(32*32*4);
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const p=i*Math.PI/16,q=j*Math.PI/16;
    const l=kind==='oak'?240+9*Math.cos(q*7+Math.sin(p)+.4*Math.sin(3*p)):
      i===0||j===0?211:247+4*Math.cos(5*p+7*q);
    data.set([l,l,l,255],4*(32*j+i));
  }
  const t=new T.DataTexture(data,32,32);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.needsUpdate=true;tiles.set(kind,t);return t;
}
export function eastArrival(origin,floor,site,yaw,name,depth,width,H){
  const [x,z]=site(0);
  const match=sites.find(([n,a,b])=>(name===n||n.length>28&&name===n.slice(0,27)+'…')&&Math.hypot(x-a,z-b)<.85);
  if(!match||width<5||depth<5||H<3)return;
  const [title,,,key,wood,accent,motif]=match;
  const id='campus-slot-'+key,revision='arrival-1',half=width/2,y=origin.y+floor;
  const group=new T.Group(),store=createStore(),seats=[],furniture=[],parts=[];
  group.position.set(origin.x+x,y,origin.z+z);group.rotation.y=yaw;
  group.name=title+' · '+key;
  const kits={oak:miniature(),tile:miniature(),plain:miniature()};
  const cream='#ece6d7',metal='#3c4444',gold='#d5ab62';
  function part(tag,c,u,h,v,w,t,d,type){
    const k=c===wood?'oak':tag==='floor'?'tile':'plain';
    kits[k].box(c,u,h,v,w,t,d);
    parts.push({id:id+'/'+tag,bounds:[u,h,v,w,t,d],finish:k,confidence:1,trainingEligible:false});
    if(!type)return;
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+h-t/2,y+h+t/2,type,{noGrip:type!=='thing'}));
    if(type==='thing')furniture.push([v,-u,d,w]);
  }
  const split=depth*.43,span=half-1.5;
  part('floor','#d7cdbb',-depth/2,-.08,0,depth,.16,width);
  part('ceiling',cream,-depth/2,H+.08,0,depth,.16,width,'smooth');
  part('end',accent,-depth-.09,H/2,0,.18,H,width,'wall');
  for(const s of [-1,1]){
    part('lining'+s,cream,-depth/2,H/2,s*(half+.08),depth,H,.16,'wall');
    part('return'+s,cream,.08,H/2,s*(half+1.2)/2,.16,H,half-1.2,'wall');
    part('pier'+s,wood,-split,H/2,s*(half-span/2),.18,H,span,'wall');
    part('rail'+s,wood,-depth/2,.72,s*(half-.035),depth,.095,.07);
    part('light'+s,'#fff5d8',-depth/2,H-.045,s*1.04,depth-.7,.09,.19);
    part('inlay'+s,gold,-depth/2,.003,s*1.16,depth,.006,.026);
  }
  part('head',metal,.08,(H+2.76)/2,0,.16,H-2.76,2.4,'wall');
  part('lintel',wood,-split,H-.14,0,.18,.28,3,'wall');
  const u=-(depth+split)/2,v=half-.43,len=Math.min(3,depth-split-.85);
  part('bench',wood,u,.23,v,len,.46,.55,'thing');
  for(let j=-2;j<=2;j++)part('slat'+j,gold,u,.462,v+j*.102,len,.004,.009);
  seats.push({x:u,y:0,z:v,yaw:Math.PI,width:len,height:.46});
  part('console',wood,u,.44,-v,len,.88,.53,'thing');
  part('rim',metal,u,.85,-v,len+.01,.04,.54);
  // Original abstract reliefs, not reproductions of campus exhibits.
  const A=-depth+.055;
  if(motif==='orbit'){
    for(let i=0;i<3;i++)kits.plain.hoop(gold,A,1.55,0,.37+.31*i,0,Math.PI/2,0);
    kits.plain.bead(cream,A+.04,1.55,0,.2);
  }else for(let i=-8;i<=8;i++){
    const a=i*.18;
    if(motif==='strata')part('layer'+i,i%2?cream:gold,A,1.55+i*.076,Math.sin(i)*.12, .09,.055,2.7-Math.abs(a)*.5);
    if(motif==='wave')part('pulse'+i,cream,A,1.56+.52*Math.sin(a*4),a,.09,.17,.11);
    if(motif==='spectrum')part('band'+i,['#dc9870',gold,'#a2cad1'][Math.abs(i)%3],A,1.5,a,.09,1.6,.025+.01*Math.abs(i));
    if(motif==='grid'&&i%2===0){
      part('row'+i,cream,A,1.55+i*.108,0,.07,.012,2.9);
      part('col'+i,cream,A,1.55,a,.07,1.75,.012);
    }
    if(motif==='case'&&i%4===0)part('panel'+i,i===0?gold:cream,A,1.55,a,.09,1.16,.59);
    if(motif==='fins')part('fin'+i,wood,A,1.57,a,.11,1.6+.43*Math.cos(a*3),.075);
  }
  const meshes=[];
  for(const [kind,k] of Object.entries(kits)){
    const m=k.mesh(group);meshes.push(m);
    if(kind==='plain')continue;
    const g=m.geometry,{position:p,normal:n}=g.attributes,uv=[];
    for(let i=0;i<p.count;i++)uv.push(Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),
      Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));m.material.map=finish(kind);
  }
  const lamp=new T.PointLight(0xffebc9,11,Math.max(7,depth*.7));
  lamp.position.set(-depth*.56,H-.24,0);group.add(lamp);
  const rooms=[{id:id+'/entry',name:'Entry',kind:'hall',x:-half,z:0,w:width,d:split},
    {id:id+'/gallery',name:'Gallery',kind:'room',x:-half,z:split,w:width,d:depth-split}];
  const plans=[{building:id,revision,id:'entry',rooms,doors:[[0,0,2.4,0],[0,split,3,0]],furniture}];
  group.userData.estimate={id,revision,confidence:1,trainingEligible:false,rooms,parts,motif};
  // Only these two fitted arrivals have reviewed framed door glass.
  // Keep travel, access and streaming on the original inferred venue.
  const glazedEntryId=key==='5-west'||key==='56-south'?id:undefined;
  return {group,store,floor,seats,glazedEntryId,solids:createSolids([store]),mapAt(a,b,h){
    if(Math.abs(h-y)>2.8||a>0||a< -depth||Math.abs(b)>half)return;
    return {plans,id:'entry',x:b,z:-a,name:title,room:rooms[Number(-a>=split)].name,planAngle:Math.PI/2-yaw,outline:true};
  },dispose(){group.removeFromParent();for(const m of meshes){m.geometry.dispose();m.material.dispose()}}};
}
