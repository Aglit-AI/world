import {interiorRuns,fitSpan} from './interiorBounds.js';
import * as T from 'three';
import {roomFinish} from '../../worlds/earth/districts/roomFinish.js';
import {box,createSolids,createStore} from '../../mechanics/climb/solids.js';
import {miniature} from '../../worlds/earth/districts/miniatures.js';
import {installLifts} from '../../worlds/earth/districts/libraryLifts.js';
import {defaultLiftBanks} from '../../maps/submaps/liftReview.js';
import {streetWindows} from '../../worlds/earth/districts/inferredRoom.js';

// Illustrative floor plate. Local x runs along the facade, z into the
// building. Reject a shaft or suite if any exterior or courtyard edge
// enters its clearance rectangle, even when all four corners are inside.
export function fitPlate(rim,site){
  const [a,b]=site(0),[c,d]=site(1),nx=c-a,nz=d-b;
  const rings=rim.map(r=>r.map(([x,z])=>new T.Vector2((z-b)*nx-(x-a)*nz,(a-x)*nx+(b-z)*nz)));
  const edges=[];
  for(const ring of rings){
    if(ring.length<3)return;
    for(let i=0;i<ring.length;i++){
      const p=ring[i],q=ring[(i+1)%ring.length];
      if(p.distanceToSquared(q)>.000001)edges.push([p.x,p.y,q.x,q.y]);
    }
  }
  if(!edges.length||edges.length>320)return;
  const entry=edges.find(([x,z,u,v])=>Math.max(Math.abs(z),Math.abs(v))<.035&&Math.min(x,u)<-1.24&&Math.max(x,u)>1.24);
  if(!entry)return;
  const bounds=new T.Box2().setFromPoints(rings[0]);
  const {min,max}=bounds;
  if(!Number.isFinite(min.x+min.y+max.x+max.y)||max.x-min.x>180||max.y-min.y>180)return;
  function inside(x,z){
    let yes=false;
    for(const [a,b,c,d] of edges)if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes;
    return yes;
  }
  function fits(x,z,w,h){
    if(!inside(x,z))return false;
    for(const [a,b,c,d] of edges){
      if(Math.max(a,c)<=x-w/2||Math.min(a,c)>=x+w/2||
         Math.max(b,d)<=z-h/2||Math.min(b,d)>=z+h/2)continue;
      if(Math.abs((x-a)*(d-b)-(z-b)*(c-a))*2<=w*Math.abs(d-b)+h*Math.abs(c-a))return false;
    }
    return true;
  }
  if(!fits(0,1.04,2.44,1.94))return;
  // Preserve a continuous path from the entrance to the lift landing.
  let shaft;
  for(const x of [3.1,-3.1,0]){
    for(const z of [3.25,5.8,8.5,2.25]){
      if(fits(x,z+.47,3.35,4.55)&&fits(x/2,z/2,Math.abs(x)+1.44,z-.18)){
        shaft={x,z};break;
      }
    }
    if(shaft)break;
  }
  return {rings,edges,entry,inside,fits,shaft,min,max};
}

export function floorBuilding(origin,floor,site,yaw,name,source,door,residential,resident=false){
  const plate=fitPlate(source.rim,site);
  if(!plate)return;
  const {rings,edges,entry,inside,fits,min,max}=plate;
  const height=Math.min(source.height,(source.eave??floor+source.height)-floor);
  if(!Number.isFinite(height)||height<3.02)return;
  const desired=Math.round(source.levels||source.drawnLevels||height/(residential?3.15:3.55));
  const count=plate.shaft||door.visualOnly?Math.max(1,Math.min(48,desired,Math.floor((height-.1)/3.10001))):1;
  const shaft=count>1&&!door.visualOnly?plate.shaft:null;
  const rise=Math.min(4.8,(height-.1)/count),clear=rise-.1,total=count*rise;
  const [a,b]=site(0),base=origin.y+floor;
  const group=new T.Group(),root=new T.Group(),level=new T.Group();
  group.position.set(origin.x+a,base,origin.z+b);
  group.rotation.y=yaw;
  root.rotation.y=-Math.PI/2;
  group.add(root);root.add(level);
  group.name=name+' · Estimated floors';
  group.userData.estimate={source:'footprint',estimated:true,trainingEligible:false};
  const store=createStore(),kit=miniature(),fixed=miniature(),rooms=[],furniture=[],doors=[];
  const oak='#885739',paint='#d8c6ab',cream='#eee4ce',iron='#36434b';
  const accent=['#426359','#755052','#425874','#96543a'][(source.seed>>>4)%4];
  function solid(x,z,w,h,lo=0,top=total,angle=0){
    if(door.visualOnly)return;
    const [X,Z]=site(-z,x);
    return store.add(box(origin.x+X,origin.z+Z,w/2,h/2,yaw-Math.PI/2+angle,base+lo,base+top,'smooth',{noGrip:true}));
  }
  const shape=new T.Shape(rings[0]);
  for(const hole of rings.slice(1))shape.holes.push(new T.Path(hole));
  if(shaft){
    const {x,z}=shaft;
    shape.holes.push(new T.Path([[-1.38,0],[1.38,0],[1.38,2.47],[-1.38,2.47]].map(([u,v])=>new T.Vector2(x+u,z+v))));
  }
  const deck=new T.ShapeGeometry(shape);
  if(!deck.index?.count){deck.dispose();return}
  deck.rotateX(Math.PI/2);
  for(const [y,color] of [[.005,residential?'#b99372':'#959791'],[clear,cream]]){
    const mesh=new T.Mesh(deck,new T.MeshLambertMaterial({side:T.DoubleSide,color}));
    roomFinish(mesh.material,y===clear?'paint':residential?'wood':'tile');
    mesh.position.y=y;level.add(mesh);
  }
  const left=Math.min(entry[0],entry[2]),right=Math.max(entry[0],entry[2]);
  const openings=[];
  for(const p of door.streetPanes||[]){
    const lo=Math.max(.22,p.lo-floor),hi=Math.min(clear-.08,p.hi-floor);
    if(!(hi-lo>.45&&p.width>.4&&Math.abs(p.v)-p.width/2>1.35&&
       p.v-p.width/2>left+.05&&p.v+p.width/2<right-.05))continue;
    openings.push({...p,lo,hi,rail:p.rail==null?null:p.rail-floor});
    if(openings.length===12)break;
  }
  // Inside-facing wall sheets terminate on the actual boundary. They
  // have no exterior face that can turn the building white from outside.
  const lining=[];
  function wall(x,z,u,v,lo=0,hi=clear){
    if(door.shellGlass||hi<=lo||Math.hypot(x-u,z-v)<.01)return;
    const len=Math.hypot(x-u,z-v),dx=(z-v)/len*.025,dz=(u-x)/len*.025;
    const sign=inside((x+u)/2+dx,(z+v)/2+dz)?1:-1;
    interiorRuns(edges,inside,x+dx*sign,z+dz*sign,u+dx*sign,v+dz*sign,(a,b,c,d)=>{
      const p=[a,lo,b],q=[c,lo,d],r=[c,hi,d],s=[a,hi,b];
      lining.push(...(sign===1?[...p,...q,...r,...p,...r,...s]:[...p,...r,...q,...p,...s,...r]));
    });
  }
  for(const edge of edges){
    if(edge===entry)continue;
    const [x,z,u,v]=edge;
    wall(x,z,u,v);
    solid((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.105,0,total,-Math.atan2(v-z,u-x));
  }
  const gaps=[...openings,{v:0,width:2.4,lo:0,hi:2.76}].sort((p,q)=>p.v-q.v);
  let last=left;
  for(const p of gaps){
    const start=p.v-p.width/2,end=p.v+p.width/2;
    if(start>last)wall(last,0,start,0);
    wall(start,0,end,0,0,p.lo);
    wall(start,0,end,0,p.hi);
    last=end;
  }
  wall(last,0,right,0);
  for(const [lo,hi] of [[left,-1.2],[1.2,right]])solid((lo+hi)/2,0,hi-lo,.13);
  solid(0,0,2.4,.13,2.76);
  if(lining.length){
    const liningGeometry=new T.BufferGeometry();
    liningGeometry.setAttribute('position',new T.Float32BufferAttribute(lining,3));
    liningGeometry.computeVertexNormals();
    level.add(new T.Mesh(liningGeometry,roomFinish(new T.MeshLambertMaterial({color:cream,emissive:0x29231c}),'paint')));
  }
  const upper=new T.Group();level.add(upper);
  if(count>1&&!door.shellGlass){
    const close=miniature();
    for(const p of gaps){
      const x=fitSpan(p.v,p.width,left,right);
      if(x===null||!fits(x,.055,p.width,.04))continue;
      close.box(p.lo?'#637f90':cream,x,(p.lo+p.hi)/2,.055,p.width,p.hi-p.lo,.04);
    }
    roomFinish(close.mesh(upper).material);
  }
  upper.visible=false;
  const windows=!door.shellGlass&&openings.length?streetWindows(group,openings,'floor/'+a.toFixed(2)+'/'+b.toFixed(2)):null;
  // Reserve a two metre spine and cross passages. A suite is only
  // placed if its walls and the path around it fit a single solid plate.
  function partition(x,z,w,d){
    kit.box(paint,x,clear/2,z,w,clear,d);
    kit.box(oak,x,.095,z,w+.025,.19,d+.025);
    solid(x,z,w,d);
  }
  function item(x,z,w,d,h,color){
    kit.box(color,x,h/2,z,w,h,d);
    furniture.push([x,z,w,d]);
    solid(x,z,w,d);
  }
  function suite(x,z,w,d,s){
    const front=x-s*w/2,back=x+s*w/2;
    partition(back,z,.12,d);
    for(const t of [-1,1]){
      partition(x,z+t*d/2,w,.12);
      partition(front,z+t*(d+1.48)/4,.12,(d-1.48)/2);
      kit.box(oak,front,1.1,z+t*.74,.18,2.2,.065);
    }
    kit.box(oak,front,2.22,z,.18,.1,1.55);
    doors.push([front,z,0,1.48]);
    rooms.push({x:x-w/2,z:z-d/2,w,d,kind:residential?'room':'office'});
    // A bed, a bedside cabinet and a worktop along the far wall.
    const bx=back-s*1.19,bz=z-d/2+.95;
    if(residential){
      item(bx,bz,2.03,1.42,.39,oak);
      kit.box(cream,bx,.47,bz,2,.16,1.39);
      kit.box(accent,bx-s*.29,.56,bz,1.36,.06,1.39);
      kit.box('#fbf2de',bx+s*.73,.6,bz,.4,.12,1.12);
    }else item(bx,bz,1.85,.88,.77,oak);
    item(back-s*.47,z+d/2-.98,.68,1.68,.83,oak);
    kit.box(iron,back-s*.45,1.13,z+d/2-.98,.095,.57,.86);
    item(front+s*.59,z+d/2-.52,.84,.74,1.7,accent);
    kit.box(cream,x,clear-.06,z,.86,.08,.55);
  }
  // Adapt module width to the remaining span on each side, retaining
  // access even where a courtyard interrupts an entire row.
  for(const s of [-1,1]){
    const span=s>0?max.x:-min.x;
    const cols=Math.max(1,Math.floor((span-1.08)/5.9));
    const w=Math.min(6.5,(span-1.08)/cols-1.35);
    if(w<3.45)continue;
    const rows=Math.max(1,Math.floor((max.y-min.y)/6.1));
    const d=Math.min(6.2,(max.y-min.y)/rows-1.62);
    if(d<3.9)continue;
    for(let j=0;j<rows&&rooms.length<48;j++)for(let i=0;i<cols&&rooms.length<48;i++){
      const x=s*(1.18+w/2+i*(w+1.35)),z=min.y+.81+d/2+j*(d+1.62);
      if(shaft&&Math.abs(x-shaft.x)<w/2+2.8&&Math.abs(z-shaft.z)<d/2+3.7)continue;
      if(shaft&&s*shaft.x>0&&Math.abs(x)<w/2+Math.abs(shaft.x)+.9&&z-d/2<shaft.z)continue;
      if(fits(x,z,w+.58,d+.66))suite(x,z,w,d,s);
    }
  }
  // A narrow building can have one row opening onto a side passage
  // beyond the lift, instead of two rows either side of a central hall.
  if(!rooms.length){
    const start=shaft?shaft.z+4.05:1.75;
    const rows=Math.max(1,Math.floor((max.y-start)/5.75));
    const d=Math.min(6.1,(max.y-start)/rows-1.05);
    const w=Math.min(6.2,max.x-min.x-2.35);
    if(w>=3.45&&d>=3.9)for(let i=0;i<rows;i++){
      const z=start+.5+d/2+i*(d+1.05);
      for(const s of [-1,1]){
        const x=(s<0?min.x:max.x)-s*(w/2+.37);
        if(fits(x,z,w+.55,d+.6)&&fits(x-s*(w/2+.85),z,1.36,d)){
          suite(x,z,w,d,s);break;
        }
      }
    }
  }
  const stops=Array.from({length:count},(_,i)=>({id:String(i+1),y:i*rise}));
  let lift;
  if(shaft){
    const wall=(x,y,z,w,h,d,color)=>{
      const size=Math.min(h,total-y);
      if(size<=0)return;
      fixed.box(color,x,y+size/2,z,w,size,d);
      solid(x,z,w,d,y,y+size);
    };
    // Use the standard bank checks for every level. The same cutout
    // passes through the floor and ceiling meshes at every landing.
    for(const stop of stops)stop.features=[{id:'estimated-lift',kind:'lift',name:'Estimated floors',
      x:shaft.x,z:shaft.z,liftDir:-1,shaftClear:true,estimated:true}];
    const liftBanks=defaultLiftBanks(stops);
    // The review lists floors from top to bottom. Start the cabin at
    // the entrance so a tall building never makes a visitor wait for it.
    for(const bank of liftBanks)bank.levels.reverse();
    lift=installLifts({T,root,base,plans:stops,liftBanks,wall,box:fixed.boxAt,
      zone(){},plaque(){}});
    lift.bind((x,z)=>solid(x,z,1.62,.14));
    roomFinish(fixed.mesh(root).material);
  }
  // Compact or irregular landings still get a clear mail and seat area.
  for(const s of [-1,1]){
    const x=s*1.95;
    if(!fits(x,1.65,1.1,2.65)||shaft&&Math.abs(x-shaft.x)<2.6)continue;
    if(rooms.some(r=>x>r.x-.55&&x<r.x+r.w+.55&&r.z<3&&r.z+r.d>0))continue;
    item(x,1.66,.59,1.62,.46,accent);
    kit.box(oak,x+s*.25,.73,1.66,.09,.55,1.62);
  }
  if(!furniture.length){
    for(const s of [-1,1]){
      if(!fits(s*1.88,1.17,.6,1.26)||shaft&&Math.abs(s*1.88-shaft.x)<1.86)continue;
      item(s*1.88,1.17,.45,1.12,1.08,oak);
      for(let i=0;i<3;i++)kit.box(iron,s*1.64,.47+i*.22,1.17,.035,.12,.94);
    }
  }
  if(fits(0,1.4,1.12,.53))kit.box(cream,0,clear-.06,1.4,1.12,.08,.53);
  roomFinish(kit.mesh(level).material);
  // Share each mesh across identical floors. The lift and stair core are
  // already fixed in building space, and only the active floor owns the UI.
  if(door.shellGlass&&count>1&&resident){
    const transform=new T.Matrix4();
    for(const mesh of [...level.children]){
      if(!mesh.isMesh)continue;
      const batch=new T.InstancedMesh(mesh.geometry,mesh.material,count);
      batch.receiveShadow=mesh.receiveShadow;
      mesh.updateMatrix();
      for(let i=0;i<count;i++)
        batch.setMatrixAt(i,transform.makeTranslation(0,stops[i].y,0).multiply(mesh.matrix));
      level.remove(mesh);
      root.add(batch);
    }
  }
  const at=y=>Math.max(0,Math.min(count-1,Math.floor((y-base+.24)/rise)));
  const slabY=(u,v,y)=>lift?.surface(v,-u,null,y-base)??stops[at(y)].y;
  function show(i){
    level.position.y=stops[i].y;
    upper.visible=i>0;
  }
  // Only rasterize the map on demand. Even/odd crossing pairs preserve
  // courtyard holes and recessed wings instead of painting the full bounds.
  let strips;
  function mapBands(){
    if(strips)return strips;
    strips=[];
    const n=Math.ceil(max.y-min.y),d=(max.y-min.y)/n;
    for(let j=0;j<n;j++){
      const z=min.y+(j+.5)*d,hits=[];
      for(const [x,a,u,b] of edges)if((a>z)!==(b>z))hits.push(x+(z-a)*(u-x)/(b-a));
      hits.sort((a,b)=>a-b);
      for(let k=1;k<hits.length;k+=2){
        const x=hits[k-1],w=hits[k]-x;
        const last=strips.findLast(r=>Math.abs(r.x-x)<.01&&Math.abs(r.w-w)<.01&&Math.abs(r.z+r.d-z+d/2)<.01);
        if(last)last.d+=d;
        else if(w>.02)strips.push({x,z:z-d/2,w,d,kind:'hall'});
      }
    }
    return strips;
  }
  const extent={left:min.x,right:max.x,near:min.y,far:max.y};
  return {group,store,solids:createSolids([store]),floor,windows,sweepEntry:true,totalHeight:total,
    furniture,extent,mapBands,suites:rooms,suiteDoors:doors,liftStops:lift?.stops,
    extendsRoom:(u,v)=>inside(v,-u),contains:(u,v)=>inside(v,-u)||u>-.08&&Math.abs(v)<1.2,
    floorAt:(u,v,y)=>floor+slabY(u,v,y),
    track(u,v,y,within){
      lift?.tick(v,-u,y-base,within);
      show(at(y));
    },
    cameraLimit(u,v,y,du,dv,dy,distance){
      if(dy<=0)return distance;
      const top=base+slabY(u,v,y-1.4)+clear-.16;
      return Math.min(distance,Math.max(.35,(top-y)/dy));
    },
    mapAt(u,v,y){return {id:stops[at(y)].id,x:v,z:-u}},
    roomName(u,v,y){return name+' · Estimated floor '+(at(y)+1)+' of '+count},
    park(){show(0)},
    dispose(){
      lift?.dispose();windows?.dispose();
      group.removeFromParent();
      const geometries=new Set(),materials=new Set();
      group.traverse(mesh=>{
        if(!mesh.isMesh||mesh.name==='Glass'||mesh.name==='Window joinery')return;
        if(mesh.isInstancedMesh)mesh.dispose();
        geometries.add(mesh.geometry);materials.add(mesh.material);
      });
      for(const geo of geometries)geo.dispose();
      for(const mat of materials)mat.dispose();
    }};
}
