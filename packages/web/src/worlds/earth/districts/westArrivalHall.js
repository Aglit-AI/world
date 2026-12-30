import * as T from 'three';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';

// One shared matte detail tile. Positions and UVs are in local metres.
let grain;
function finish(){
 if(grain)return grain;
 const pixels=new Uint8Array(64*64*4);
 for(let i=0;i<4096;i++){
  const x=i%64,y=i>>6,n=250-((x*41+y*29+x*y*5)%9);
  pixels.set([n,n,n,255],i*4);
 }
 grain=new T.DataTexture(pixels,64,64);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;
 grain.generateMipmaps=true;grain.needsUpdate=true;
 return grain;
}
export function arrivalHall(origin,floor,site,yaw,row){
 const [name,,,id,h,D,n,trim,basis]=row;
 const lobby=id==='cal-weill-north',ag=id==='cal-giannini-main',classic=id==='cal-hilgard-east';
 const group=new T.Group(),kit=miniature(),store=createStore(),seats=[],parts=[];
 const [x,z]=site(0),Y=origin.y+floor;
 group.name=name+' · estimated arrival';
 group.position.set(origin.x+x,Y,origin.z+z);group.rotation.y=yaw;
 const start=3.6,run=n*.34,rise=n*.16,H=3.55+rise;
 const level=u=>n?rise*Math.max(0,Math.min(1,(-u-start)/run)):0;
 const wall=lobby?0xd3d5ce:classic?0xead6b8:0xefe2c9,stone=lobby?0x8c9795:0xb79d80;
 const brass=0xbe9450,ink=0x333b38;
 const part=(key,col,u,y,v,w,t,d,solid=false)=>{
  kit.box(col,u,y,v,w,t,d);
  parts.push({id:id+'/arrival/'+key+'-'+parts.length,glass:false,collision:solid||'decorative'});
  if(!solid)return;
  const [a,b]=site(u,v);
  store.add(box(a+origin.x,b+origin.z,w/2,d/2,yaw,Y+y-t/2,Y+y+t/2,
    solid==='climb'?'thing':'smooth',{noGrip:solid!=='climb'}));
 };
 group.userData.plan={id,room:'arrival',revision:'r4',basis,confidence:1,estimated:true,
  trainingEligible:false,frame:'+x outward from sill, +z lateral',next:'Confirm clear width, first landing and bench positions',parts};
 const slab=(a,b,y)=>part('landing',stone,-(a+b)/2,y-.08,0,b-a,.16,2*h);
 // https://dac.berkeley.edu/wayfinding/campus-buildings/weill-hall
 // North entrance photograph (Life Sciences Addition), year unknown.
 // Confidence 2: dark mat inside a level sill. Confidence 1: dimensions,
 // joints and colour. Inset every piece at y=0, with no overlay or lip.
 if(lobby){
  const edge=1.25,lip=.18,end=2.28;
  slab(0,lip,0);
  for(const side of [-1,1]){
   part('landing',stone,-(lip+end)/2,-.08,side*(h+edge)/2,end-lip,.16,h-edge);
  }
  for(let i=0;i<5;i++){
   const pitch=(end-lip)/5;
   part('entry-mat',i%2?0x393d3b:0x343938,-lip-(i+.5)*pitch,-.08,0,pitch,.16,2*edge);
  }
  slab(end,D,0);
 }else slab(0,n?start:D,0);
 if(n)slab(start+run,D,rise);
 part('ceiling',wall,-D/2,H+.06,0,D,.12,2*h,'wall');
 part('end',wall,-D,H/2,0,.16,H,2*h,'wall');
 for(const side of [-1,1]){
  part('side',wall,-D/2,H/2,side*h,D,H,.16,'wall');
  part('front',wall,-.08,H/2,side*(h+1.2)/2,.16,H,h-1.2,'wall');
  for(const [a,b,y] of n?[[0,start,0],[start+run,D,rise]]:[[0,D,0]]){
   part('dado',trim,-(a+b)/2,y+.48,side*(h-.105),b-a,.96,.06);
   part('cap',brass,-(a+b)/2,y+.98,side*(h-.13),b-a,.04,.06);
  }
  // Clear the rear pier and keep the seat line ahead of the backrest.
  const u=-D+2.1,v=side*(h-.86);
  part('seat',trim,u,rise+.405,v,2,.11,.55,'climb');
  part('back',trim,u,rise+.72,v+side*.25,2,.57,.08,'back');
  for(const k of [-1,1])part('leg',ink,u+k*.77,rise+.18,v,.12,.36,.48);
  seats.push({x:u,y:rise,z:v-side*.13,centerZ:v,yaw:side===1?Math.PI:0,width:2,height:.46});
  // UC Berkeley DAC, undated, confidence 2 for entrance context only:
  // https://dac.berkeley.edu/giannini-hall
  // https://dac.berkeley.edu/hilgard-hall
  // https://dac.berkeley.edu/wellman-hall
  // Grade 1 estimates: retain the r5 split landing, run and rise. Carry
  // a continuous grip on posts seated on the actual tread tops.
  if(n){
   const v=side*1.64;
   for(let k=0;k<n;k++){
    const a=-start-(k+.5)*.34;
    part('post',trim,a,level(a)+.5,v,.065,1,.065);
    for(const offset of [-.115,.115]){
     const length=1-offset*.16/.34;
     part('baluster',ink,a+offset,level(a)+length/2,v,.022,length,.022);
    }
    // Keep the uninterrupted collision envelope between the posts.
    const [px,pz]=site(a,v);
    store.add(box(origin.x+px,origin.z+pz,.17,.045,yaw,Y+level(a)-.05,Y+level(a)+1.03,'smooth',{noGrip:true}));
   }
   kit.rod(brass,[-start,1,v],[-start-run,1+rise,v],.035);
   parts.push({id:id+'/arrival/rail-'+side,glass:false,collision:'guard'});
  }
 }
 part('lintel',wall,-.08,(H+2.76)/2,0,.16,H-2.76,2.4,'wall');
 for(let k=0;k<n;k++){
  const u=-start-(k+.5)*.34,top=level(u);
  // Closed risers bear down to slab datum. Inlay the leading 40 mm
  // instead of layering a second face over the walking surface.
  part('step',stone,u,(top-.16)/2-.02,0,.34,top+.12,2*h);
  part('tread',stone,u-.02,top-.02,0,.30,.04,2*h);
  part('nosing',brass,u+.15,top-.02,0,.04,.04,2*h);
 }
 for(let j=0;j<3;j++){
  const u=-1.6-j*(D-3.2)/2;
  part('beam',lobby?stone:trim,u,H-.12,0,.21,.24,2*h);
  for(const side of [-1,1]){
   const v=side*(h-.28),y=level(u);
   part('pier',classic?wall:stone,u,(H+y)/2,v,.36,H-y,.38,'wall');
   part('capital',trim,u,H-.36,v,.52,.22,.54);
  }
  if(lobby)kit.rod(0xfff2cf,[u,H-.32,0],[u,H-.25,0],.46);
  else{
   part('stem',ink,u,H-.39,0,.04,.3,.04);
   part('pendant',0xffdf9b,u,H-.6,0,.42,.26,.42);
   part('rim',brass,u,H-.74,0,.46,.04,.46);
  }
  const light=new T.PointLight(lobby?0xfff7e7:0xffdfad,9,6);
  light.position.set(u,H-.8,0);group.add(light);
  parts.push({id:id+'/arrival/light-'+j,glass:null,collision:'none'});
 }
 // End-wall relief, no invented signage or collection labels.
 for(let k=-4;k<=4;k++){
  const height=ag?1.9-.24*Math.abs(k):classic?1.62:lobby?.8:1.2+.29*Math.cos(k);
  part('relief',k%2?trim:brass,-D+.13,rise+1.68,k*.36,.07,height,lobby?.3:.12);
 }
 const mesh=kit.mesh(group),g=mesh.geometry,p=g.attributes.position,m=g.attributes.normal;
 const uv=[];
 for(let i=0;i<p.count;i++){
  const a=Math.abs(m.getX(i)),b=Math.abs(m.getY(i)),c=Math.abs(m.getZ(i));
  uv.push(a>c?p.getZ(i):p.getX(i),b>Math.max(a,c)?(a>c?p.getX(i):p.getZ(i)):p.getY(i));
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mesh.material.map=finish();mesh.material.emissive.setHex(0x12100d);
 // The active room replaces the outdoor solids. Keep its climb contact
 // on the same two visible landings and run used by floorAt, including
 // the upper landing. Never extend a full-width slab into the street.
 const threshold=(u,v)=>ag&&u>0&&u<=1.1&&Math.abs(v)<=1.2;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const uAt=(a,b)=>(a-group.position.x)*c-(b-group.position.z)*s;
 if(n){
  const [a,b]=site(-D/2,0);
  store.add(box(origin.x+a,origin.z+b,D/2,h,yaw,Y-.16,Y+rise,'smooth',{
   noGrip:true,sampleTop:(px,pz)=>Y+level(uAt(px,pz))
  }));
  if(ag){
   const [a,b]=site(.55,0);
   store.add(box(origin.x+a,origin.z+b,.55,1.2,yaw,Y-.16,Y,'smooth',{noGrip:true}));
  }
  group.userData.plan.revision='r5';
  for(const part of parts)if(/\/(landing|step)-/.test(part.id))part.collision='continuous';
 }
 // Map coordinates run from the entry toward the rear. A split landing
 // stays on this floor. Never switch storeys from horizontal position.
 const rooms=[{kind:'hall',x:-h,z:0,w:2*h,d:D}];
 if(n){
  Object.assign(rooms[0],{id:id+'/arrival',name:name+' · estimated arrival'});
  rooms.push({id:id+'/arrival/stairs',kind:'stairs',name:'Interior steps',x:-1.64,z:start,w:3.28,d:run});
 }
 const plans=[{id:'1',y:0,rooms,doors:[[0,0,2.4,0]],
  furniture:seats.map(s=>[s.centerZ,-s.x,.55,s.width])}];
 if(n)Object.assign(plans[0],{building:id,revision:'r5',estimated:true,planOnly:true,confidence:1,floorLabel:'F1'});
 return {group,seats,store,solids:createSolids([store]),floor,
  sweepEntry:!!n,
  // After crossing the opening, resume the normal exterior solver.
  exitLanding:(a,b,px,pz)=>uAt(a,b)>=0&&uAt(px,pz)>0,
  mapAt(u,v){
   if((u>0&&!threshold(u,v))||u< -D||Math.abs(v)>h)return;
   return {name:group.name,room:name,id:'1',plans,x:v,z:Math.max(0,-u),outline:true};
  },
  floorAt:u=>floor+level(u),
  extendsRoom:threshold,
  dispose(){group.removeFromParent();g.dispose();mesh.material.dispose();group.traverse(o=>{if(o.isPointLight)o.dispose()})}};
}
